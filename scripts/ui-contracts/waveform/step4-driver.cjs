/* Contract of the Difference, Spectrum and Peaks views of the Waveform tab (step 4, written anew; see test-contract-step4.md in this folder): 64 checks
   in 10 claim groups on the packaged appliance, driven in Chromium. The expected values come from expect4.json (expect4.pl: Perl for the
   difference and the spectra, ROOT for the peaks and the background), never from the page. Each group opens its own page; a wait has a bound; an
   action that cannot complete is recorded for its group, whose remaining checks do not run, while the other groups go on. Writes
   RUN_DIR/contract4-results.json and prints a line per check and the verdict. CONTRACT_GROUPS (for example G1,G2) runs a subset for a rehearsal; a
   subset gives no verdict. Environment: AA_MGMT_URL, AA_RUN_DIR, PLAYWRIGHT_CORE, CHROME_PATH. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const CHROME = process.env.CHROME_PATH;
const RUN_DIR = process.env.AA_RUN_DIR;
const MGMT = process.env.AA_MGMT_URL;
const WAIT = 90000;
const SELECTED = process.env.CONTRACT_GROUPS ? new Set(process.env.CONTRACT_GROUPS.split(',').map((s) => s.trim())) : null;
const END = Number(fs.readFileSync(path.join(RUN_DIR, 'window-end.txt'), 'utf8').trim());
const E = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'expect4.json'), 'utf8'));
const iso = (s) => new Date(s * 1000).toISOString();
const stampOf = (secs) => new Date(secs * 1000).toISOString().slice(0, 19).replace('T', ' ');
const frameTime = (i) => END - 3600 + 10 * i;
const stamp = (i) => stampOf(frameTime(i));
const W = 'SR:GEN:WAVE', WX = 'SR:GEN:WAVE:X', WFS = 'SR:GEN:WAVE:FS';
const LAST = 358;
const WINDOWS = ['rectangular', 'hann', 'hamming', 'blackman'];

const IDS = ['D1.none', 'D1.tooltip0', 'D1.tooltip400', 'D1.tooltip2047', 'D1.summary', 'D1.kept', 'D1.length',
    ...WINDOWS.flatMap((w) => [`D2.table.${w}`, `D3.${w}`, `D2.tooltips.${w}`]),
    'D4.none', 'D4.pvFirstHalf', 'D4.pvSecondHalf', 'D4.pvRequest', 'D4.axisEnd', 'D4.typedEqualsPvFirstHalf',
    'D5.zero', 'D5.negative', 'D5.text', 'D5.corrected', 'D5.arrayPv', 'D5.constant', 'D5.retry',
    'D2.table.rectangular1000', 'D2.tooltips.rectangular1000', 'D2.logFloor',
    'D6.default.last', 'D7.default.last', 'D6.marks', 'D6.sigma4.last', 'D6.nobackground.last', 'D6.default.first', 'D7.default.first',
    'D8.20-falling', 'D8.10-rising', 'D8.1023-falling',
    'D9.sigma0.9', 'D9.sigma102.3', 'D9.threshold0', 'D9.threshold100', 'D9.window0', 'D9.iterations0', 'D9.iterations1024', 'D9.sigma1', 'D9.sigma102.2',
    'D9.threshold99.9', 'D9.iterations1023', 'D9.short.background', 'D9.short.nobackground',
    'D10.frame', 'D10.signal', 'D10.range', 'D10.sigma', 'D10.fs', 'D.errors'];

const results = [];
const incomplete = [];
const errors = [];
const check = (id, name, pass, expected, actual) => {
    results.push({ id, name, pass: Boolean(pass), expected, actual });
    console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${id} ${name}`);
    if (!pass) console.log(`    Expected : ${JSON.stringify(expected)?.slice(0, 500)}\n    Actual   : ${JSON.stringify(actual)?.slice(0, 700)}`);
};
const group = async (name, fn) => {
    if (SELECTED && !SELECTED.has(name.split(' ')[0])) return;
    try { await fn(); } catch (problem) { const why = String(problem.message || problem).split('\n')[0]; incomplete.push(`group ${name} stopped: ${why}`); console.log(`  [INCOMPLETE] ${name}: ${why}`); }
};
const number = (text) => { const m = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(String(text)); return m ? Number(m[0]) : NaN; };
// The page prints 6 significant digits: relative 1e-5, and an absolute floor of 1e-9 times the scale (the largest absolute value of the array).
const near = (got, want, scale = 1) => Number.isFinite(got) && Math.abs(got - want) <= Math.max(1e-5 * Math.abs(want), 1e-9 * scale);
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const maxAbs = (values) => values.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const retrievalBody = (pv, frames) => [{ meta: { name: pv, EGU: '' }, data: frames.map(([secs, val]) => ({ secs, nanos: 0, val, severity: 0, status: 0 })) }];

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    let context = null;
    let page = null;
    let requests = [];
    const host = () => page.locator('#waveformHost');
    const label = (text) => (text === 'Frame of the range' ? host().locator('input[aria-label="Frame of the range"]') : host().getByLabel(text, { exact: true }));
    const waveParams = (given) => Object.entries(given).map(([k, v]) => `&${encodeURIComponent(`waveform[${k}]`)}=${encodeURIComponent(v)}`).join('');
    const addressOf = (pvs, given = {}, from = END - 3600, to = END) => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw&view=waveform${waveParams(given)}`;
    // The tab has drawn its answer when a note or a message other than the wait message stands in it; the outcome (a drawing or a refusal) does not decide the wait.
    const ready = async (bound = WAIT) => {
        await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: bound });
        await page.waitForFunction(() => { const h = document.getElementById('waveformHost'); const note = h.querySelector('.wave-frame-note')?.textContent || ''; const message = h.querySelector('.wave-message')?.textContent || ''; return note !== '' || (message !== '' && !/^Reading the/.test(message)); }, null, { timeout: bound });
    };
    const open = async (pvs, given = {}, opts = {}) => {
        if (context) await context.close();
        context = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 2400 }, timezoneId: opts.zone || 'UTC' });
        page = await context.newPage();
        requests = [];
        page.on('request', (r) => requests.push(decodeURIComponent(r.url())));
        page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`); });
        if (opts.route) await opts.route(page);
        await page.goto(addressOf(pvs, given, opts.from, opts.to));
        if (!opts.noWait) await ready();
    };
    const text = async (selector) => (await host().locator(selector).first().textContent().catch(() => '')) || '';
    const note = () => text('.wave-frame-note');
    const message = () => text('.wave-message');
    const errorText = () => text('.error');
    const rows = async (aria) => page.evaluate((a) => Object.fromEntries([...document.querySelectorAll(`#waveformHost table[aria-label="${a}"] tr[data-row]`)].map((tr) => [tr.getAttribute('data-row'), tr.querySelector('td').textContent])), aria);
    const snap = () => page.evaluate(() => document.getElementById('waveformHost').innerText);
    // A step is complete when the text of the tab differs from the text before it and then stays the same for three reads; the bound ends the wait, not the run.
    const settle = async (before = null, bound = 4000) => {
        const stop = Date.now() + bound;
        if (before !== null) while (Date.now() < stop && (await snap()) === before) await page.waitForTimeout(100);
        let last = null;
        let same = 0;
        const end = Date.now() + bound;
        while (same < 3 && Date.now() < end) { const now = await snap(); same = now === last ? same + 1 : 0; last = now; await page.waitForTimeout(150); }
    };
    const choose = async (aria, value) => { const before = await snap(); await label(aria).selectOption(value, { timeout: 10000 }); await settle(before); };
    const typeInto = async (aria, value) => { const before = await snap(); await label(aria).fill(value, { timeout: 10000 }); await label(aria).press('Tab'); await settle(before); };
    const press = async (aria, key) => { const before = await snap(); await label(aria).focus(); await page.keyboard.press(key); await settle(before); };
    const click = async (aria) => { const before = await snap(); await label(aria).click({ timeout: 10000 }); await settle(before); };
    const planePresent = () => page.evaluate(() => document.querySelectorAll('#waveformHost .wave-plot svg path.wave-line').length > 0);
    const readReference = async (typed) => {
        const before = await snap();
        await label('Reference at or before the time').fill(typed, { timeout: 10000 });
        await host().getByRole('button', { name: 'Read reference' }).click({ timeout: 10000 });
        await settle(before);
    };
    const toFirstFrame = async () => {
        await press('Frame of the range', 'Home');
        await page.waitForFunction((s) => (document.querySelector('#waveformHost .wave-frame-note')?.textContent || '').includes(`, ${s}, `), stamp(0), { timeout: 10000 }).catch(() => {});
        await settle();
    };
    const planeOf = () => page.evaluate(() => { const svg = document.querySelector('#waveformHost .wave-plot svg'); const r = svg.getBoundingClientRect(); const w = Number(svg.getAttribute('width')) || r.width; return { left: r.left, top: r.top, width: r.width, height: r.height, svgWidth: w, svgHeight: Number(svg.getAttribute('height')) || r.height }; });
    // Hover at the plot x position px (in the units of the svg) and read the tooltip.
    const hoverAt = async (px) => {
        const p = await planeOf();
        const x = Math.round(p.left + (px * p.width) / p.svgWidth);
        const y = Math.round(p.top + (140 * p.height) / p.svgHeight);
        await page.mouse.move(x - 5, y);
        await page.mouse.move(x, y);
        await page.waitForFunction(() => { const t = document.querySelector('#waveformHost .canvas-tip'); return t && !t.hidden; }, null, { timeout: 5000 }).catch(() => {});
        return page.evaluate(() => { const t = document.querySelector('#waveformHost .canvas-tip'); return t && !t.hidden ? { title: t.querySelector('b')?.textContent || '', rows: [...t.querySelectorAll('div')].map((d) => d.textContent) } : null; });
    };
    const MARGIN_LEFT = 84, MARGIN_RIGHT = 24;
    const pxOfLinear = async (value, low, high) => { const p = await planeOf(); return MARGIN_LEFT + ((value - low) / (high - low)) * (p.svgWidth - MARGIN_LEFT - MARGIN_RIGHT); };
    // The tooltip of the array view names an element; one pixel holds about 1.6 elements, so the element named, within 2 of the one aimed at, decides the expected value.
    const elementTip = async (element, values, scale) => {
        const tip = await hoverAt(await pxOfLinear(element, 0, 2047));
        const k = tip ? number(tip.title) : NaN;
        const ok = Boolean(tip) && /^Element \d+$/.test(tip.title) && Math.abs(k - element) <= 2 && tip.rows.length === 2 && number(tip.rows[0]) === k && /^Value: /.test(tip.rows[1]) && near(number(tip.rows[1]), values[k], scale);
        return { ok, aimed: element, named: k, tip, expected: values[k] };
    };
    // The tooltip of the spectrum names a frequency of a bin; the bin named, within 2 bins of the one aimed at, decides the expected density.
    const spectrumTip = async (frequency, spectrum) => {
        const tip = await hoverAt(await pxOfLinear(frequency, 0, spectrum.fs / 2));
        const f = tip ? number(tip.title) : NaN;
        const k = Math.round(f / spectrum.binWidth);
        const ok = Boolean(tip) && /^\S+ Hz$/.test(tip.title) && near(f, k * spectrum.binWidth, spectrum.fs / 2) && Math.abs(f - frequency) <= 2 * spectrum.binWidth && tip.rows.length === 1
            && /^Density: /.test(tip.rows[0]) && near(number(tip.rows[0]), spectrum.density[k], maxAbs(spectrum.density));
        return { ok, aimed: frequency, named: f, bin: k, tip, expected: spectrum.density[k] };
    };
    // The table of the spectrum against the expected peak of the bin the page names (the sine lies midway between bins 100 and 101).
    // The table appears after the sampling frequency PV was read; the table itself is the positive sign that the spectrum has drawn.
    const tableReady = (aria) => page.waitForSelector(`#waveformHost table[aria-label="${aria}"] tr[data-row]`, { timeout: 20000 }).catch(() => {});
    const spectrumTable = async (spectrum) => {
        await tableReady('Spectrum of the frame');
        const t = await rows('Spectrum of the frame');
        const named = /\(bin (\S+) Hz\)/.exec(t['Peak frequency'] || '');
        const k = named ? Math.round(Number(named[1]) / spectrum.binWidth) : NaN;
        const peak = spectrum.peakAt[String(k)];
        const bad = [];
        if (!peak) bad.push(['bin', t['Peak frequency'], 'bin 100 or 101']);
        else {
            if (t['Transform length'] !== String(spectrum.nfft)) bad.push(['Transform length', t['Transform length'], spectrum.nfft]);
            if (!near(number(t['Bin width']), spectrum.binWidth)) bad.push(['Bin width', t['Bin width'], spectrum.binWidth]);
            if (!near(number(t['Peak density']), peak.density, maxAbs(spectrum.density))) bad.push(['Peak density', t['Peak density'], peak.density]);
            if (peak.width === null ? !/not defined/.test(t['Peak width'] || '') : !near(number(t['Peak width']), peak.width)) bad.push(['Peak width', t['Peak width'], peak.width]);
            if (!near(number(t['Peak frequency']), peak.frequency)) bad.push(['Peak frequency', t['Peak frequency'], peak.frequency]);
        }
        return { table: t, bin: k, peak, bad, message: await message() };
    };
    const xTickLabels = () => page.evaluate(() => {
        const svg = document.querySelector('#waveformHost .wave-plot svg');
        const box = svg.getBoundingClientRect();
        const height = Number(svg.getAttribute('height')) || box.height;
        return [...svg.querySelectorAll('text')].filter((t) => /^-?[\d.]+(e[+-]?\d+)?$/.test(t.textContent) && t.getBoundingClientRect().top > box.top + (height - 60) + 2).map((t) => t.textContent);
    });

    const diffTable = async () => rows('Summary values of the difference');
    const diffDiffers = (table, d, frameStamp) => {
        const bad = [];
        const s = d.summary;
        const scale = maxAbs(d.values);
        if (table.Reference !== stampOf(E.frames.times['0'])) bad.push(['Reference', table.Reference, stampOf(E.frames.times['0'])]);
        if (table.Frame !== frameStamp) bad.push(['Frame', table.Frame, frameStamp]);
        const at = (key, value, element) => { const m = /^(\S+) V at element (\d+)$/.exec(table[key] || ''); if (!m || !near(Number(m[1]), value, scale) || Number(m[2]) !== element) bad.push([key, table[key], `${value} at element ${element}`]); };
        at('Maximum', s.max, s.maxAt);
        at('Minimum', s.min, s.minAt);
        for (const [key, value] of [['Mean', s.mean], ['RMS', s.rms], ['Sum', s.sum]]) if (!near(number(table[key]), value, scale)) bad.push([key, table[key], value]);
        return bad;
    };

    // ---- G1: the difference from a reference.
    await group('G1 difference', async () => {
        const typed = iso(END - 3597).slice(0, 19);
        await open([W], { view: 'difference' });
        const none = await message();
        const wantedNone = 'Type the time of the reference frame and read it; the difference is the frame in view minus that frame.';
        check('D1.none', 'without a reference the tab asks for one and draws nothing', none === wantedNone && !(await planePresent()), { message: wantedNone, plot: false }, { message: none, plot: await planePresent() });
        await readReference(typed);
        const d358 = E.difference[String(LAST)];
        for (const [id, element] of [['D1.tooltip0', 0], ['D1.tooltip400', 400], ['D1.tooltip2047', 2047]]) {
            const r = await elementTip(element, d358.values, maxAbs(d358.values));
            check(id, `the tooltip near element ${element} names an element within 2 and shows the frame in view minus the reference there`, r.ok, { aimed: element, value: r.expected }, { named: r.named, tip: r.tip, error: await errorText() });
        }
        const table = await diffTable();
        const bad = diffDiffers(table, d358, stamp(LAST));
        check('D1.summary', 'the summary values of the difference (frame 358 minus the frame at the typed time) equal the computed ones', bad.length === 0, d358.summary, { table, differences: bad });
        await click('Previous frame');
        const kept = await diffTable();
        const badKept = diffDiffers(kept, E.difference['356'], stamp(356));
        check('D1.kept', 'the reference is kept while the frame moves: the difference is that of the frame before', badKept.length === 0, E.difference['356'].summary, { table: kept, differences: badKept });
        let served = 0;
        const refFrom = new Date((END - 3597) * 1000).toISOString();
        const refTo = new Date((END - 3597) * 1000 + 1).toISOString();
        const short = async (pg) => {
            await pg.route(/getData\.json/, async (route) => {
                const url = decodeURIComponent(route.request().url());
                if (!url.includes(`getData.json?pv=${W}&from=${refFrom}&to=${refTo}`)) { await route.continue(); return; }
                served += 1;
                await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(retrievalBody(W, [[END - 3600, Array.from({ length: 1000 }, (_, k) => k % 7)]])) });
            });
        };
        await open([W], { view: 'difference' }, { route: short });
        await readReference(typed);
        const refused = await message();
        const wantedLength = 'The reference frame has 1000 elements and the frame in view has 2048; a difference needs one length.';
        check('D1.length', 'a reference of another length is refused with both lengths and no difference is drawn', served >= 1 && refused === wantedLength && !(await planePresent()), { served: '1 or more', message: wantedLength, plot: false }, { served, message: refused, plot: await planePresent() });
    });

    // ---- G2: the spectrum at 2048 Hz with each window.
    await group('G2 spectrum windows', async () => {
        for (const w of WINDOWS) {
            const s = E.spectrum[`f358-2048-${w}`];
            await open([W], { view: 'spectrum', fs: '2048', window: w });
            const selected = await label('Spectrum window').inputValue();
            if (selected !== w) throw new Error(`the window select holds ${selected}, not ${w}`);
            const t = await spectrumTable(s);
            check(`D2.table.${w}`, `the spectrum table with the ${w} window: transform length, bin width, peak density and width as the expected values`, t.bad.length === 0, { nfft: s.nfft, binWidth: s.binWidth, peak: t.peak }, { table: t.table, differences: t.bad });
            const peakText = t.table['Peak frequency'] || '';
            const near100 = Number.isFinite(number(peakText)) && Math.abs(number(peakText) - 100.5) <= s.binWidth;
            check(`D3.${w}`, `the peak frequency with the ${w} window equals the expected one and lies within one bin of 100.5 Hz`, t.peak !== undefined && near(number(peakText), t.peak.frequency) && near100, { frequency: t.peak?.frequency, within: '100.5 +- 1 bin' }, peakText);
            const tips = [];
            for (const f of [0, 50, s.peak.binFrequency, 500, s.fs / 2]) tips.push(await spectrumTip(f, s));
            check(`D2.tooltips.${w}`, `the tooltip at 0, 50, the peak bin, 500 Hz and fs / 2 gives the expected density of the bin it names (${w})`, tips.every((r) => r.ok), tips.map((r) => ({ aimed: r.aimed, density: r.expected })), tips.map((r) => ({ aimed: r.aimed, named: r.named, bin: r.bin, tip: r.tip })));
        }
    });

    // ---- G3: where the sampling frequency comes from.
    await group('G3 sampling frequency source', async () => {
        await open([W], { view: 'spectrum' });
        const none = await message();
        const wantedNone = 'Type the sampling frequency within the array, in Hz, or choose a PV of the sampling frequency; the rate at which the archive stored the array is not that frequency.';
        check('D4.none', 'without a sampling frequency the spectrum asks for it and draws nothing', none === wantedNone && !(await planePresent()), { message: wantedNone, plot: false }, { message: none, plot: await planePresent() });
        const viaPv = { view: 'spectrum', fsSource: 'pv', fsPv: WFS };
        await open([W, WFS], viaPv);
        await toFirstFrame();
        const first = await spectrumTable(E.spectrum['f0-2048-hann']);
        const firstRow = first.table['Sampling frequency'] || '';
        check('D4.pvFirstHalf', 'the first frame takes 2048 Hz from the PV at its time and its spectrum is the expected one', firstRow === `2048.00 Hz (${WFS} at the time of the frame)` && first.bad.length === 0, { fs: `2048.00 Hz (${WFS} at the time of the frame)`, peak: first.peak }, { table: first.table, differences: first.bad, message: first.message });
        const typedFirst = await (async () => { await open([W], { view: 'spectrum', fs: '2048' }); await toFirstFrame(); return rows('Spectrum of the frame'); })();
        const sameKeys = ['Transform length', 'Bin width', 'Peak frequency', 'Peak width', 'Peak density'];
        check('D4.typedEqualsPvFirstHalf', 'in the first half the PV and 2048 typed give the same spectrum', sameKeys.every((k) => first.table[k] !== undefined && typedFirst[k] === first.table[k]), sameKeys.map((k) => first.table[k]), sameKeys.map((k) => typedFirst[k]));
        await open([W, WFS], viaPv);
        const second = await spectrumTable(E.spectrum['f358-1024-hann']);
        const secondRow = second.table['Sampling frequency'] || '';
        check('D4.pvSecondHalf', 'the last frame takes the value of the PV at its time, 1024 Hz, and its spectrum is the expected one at that frequency', secondRow === `1024.00 Hz (${WFS} at the time of the frame)` && second.bad.length === 0, { fs: `1024.00 Hz (${WFS} at the time of the frame)`, peak: second.peak }, { table: second.table, differences: second.bad, message: second.message });
        const frameFrom = iso(frameTime(LAST));
        const frameTo = new Date(frameTime(LAST) * 1000 + 1).toISOString();
        // The page also reads the PV over the whole range as a signal of the address; the read of the role is the one of 1 ms at the time of the frame.
        const asked = requests.filter((u) => u.includes(`getData.json?pv=${WFS}&`) && u.includes(`&from=${frameFrom}&`));
        const wantedRequest = `${retrieval}/data/getData.json?pv=${WFS}&from=${frameFrom}&to=${frameTo}`;
        check('D4.pvRequest', 'the PV of the role was read once at the time of the frame', asked.length === 1 && asked[0] === wantedRequest, [wantedRequest], requests.filter((u) => u.includes(`getData.json?pv=${WFS}&`)));
        const ticks = (await xTickLabels()).map(Number);
        const last = ticks[ticks.length - 1];
        const step = ticks.length > 1 ? last - ticks[ticks.length - 2] : NaN;
        check('D4.axisEnd', 'the frequency axis reaches toward fs / 2 = 512 Hz, not half the event rate of the archive', ticks.length > 1 && last <= 512 && last > 512 - step, `last tick L with 512 - d < L <= 512`, { ticks });
    });

    // ---- G4: a sampling frequency that cannot be used.
    const REFUSED_FS = 'The sampling frequency is not a positive number of Hz.';
    const afterPvRead = () => page.waitForFunction(() => !/^Reading the sampling frequency/.test(document.querySelector('#waveformHost .wave-message')?.textContent || 'Reading the sampling frequency'), null, { timeout: 20000 }).catch(() => {});
    await group('G4 sampling frequency refusals', async () => {
        for (const [id, typed] of [['D5.zero', '0'], ['D5.negative', '-2048'], ['D5.text', 'abc']]) {
            await open([W], { view: 'spectrum', fs: '2048' });
            const before = await planePresent();
            await typeInto('Sampling frequency', typed);
            const m = await message();
            check(id, `a sampling frequency of ${typed} is refused and the spectrum drawn before it is gone`, before && m === REFUSED_FS && !(await planePresent()), { before: true, message: REFUSED_FS, plot: false }, { before, message: m, plot: await planePresent() });
        }
        // The check refuses the value itself, so it does not depend on the page the checks above left.
        await open([W], { view: 'spectrum', fs: '2048' });
        await typeInto('Sampling frequency', 'abc');
        const refusedFirst = await message();
        await typeInto('Sampling frequency', '2048');
        const corrected = await spectrumTable(E.spectrum['f358-2048-hann']);
        check('D5.corrected', 'a corrected sampling frequency (2048 after abc) draws the spectrum again, the expected one', refusedFirst === REFUSED_FS && (await planePresent()) && corrected.bad.length === 0, { refused: REFUSED_FS, plot: true, peak: corrected.peak }, { refusedFirst, table: corrected.table, differences: corrected.bad, message: corrected.message });
        await open([W, WX], { view: 'spectrum', fsSource: 'pv', fsPv: WX }, { noWait: true });
        await ready();
        await afterPvRead();
        const arrayMessage = await message();
        const wantedArray = `${WX} is an array, not one number; the sampling frequency is one number of Hz.`;
        check('D5.arrayPv', 'an array PV in the role of the sampling frequency is refused', arrayMessage === wantedArray && !(await planePresent()), { message: wantedArray, plot: false }, { message: arrayMessage, plot: await planePresent() });
        let zeroed = 0;
        const zeros = async (pg) => {
            await pg.route(/getData\.json/, async (route) => {
                const url = decodeURIComponent(route.request().url());
                if (!url.includes(`getData.json?pv=${W}&from=${iso(END - 3600)}&to=${iso(END)}`)) { await route.continue(); return; }
                zeroed += 1;
                await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(retrievalBody(W, [[END - 3600, new Array(2048).fill(0)], [END - 3590, new Array(2048).fill(0)]])) });
            });
        };
        await open([W], { view: 'spectrum', fs: '2048' }, { route: zeros });
        const flat = await message();
        const wantedFlat = 'The frame has no power above 0 Hz: a constant array has no spectrum to show.';
        check('D5.constant', 'a frame without power above 0 Hz (all zeros) is refused with the reason and no spectrum is drawn', zeroed >= 1 && flat === wantedFlat && !(await planePresent()), { served: '1 or more', message: wantedFlat, plot: false }, { served: zeroed, message: flat, plot: await planePresent() });
        let failedOnce = 0;
        const frameFrom = iso(frameTime(LAST));
        const failFirst = async (pg) => {
            await pg.route(/getData\.json/, async (route) => {
                const url = decodeURIComponent(route.request().url());
                if (!url.includes(`getData.json?pv=${WFS}&from=${frameFrom}&`) || failedOnce > 0) { await route.continue(); return; }
                failedOnce += 1;
                await route.fulfill({ status: 500, contentType: 'text/plain', body: 'failed' });
            });
        };
        await open([W, WFS], { view: 'spectrum', fsSource: 'pv', fsPv: WFS }, { route: failFirst, noWait: true });
        await ready();
        await afterPvRead();
        const failedMessage = await message();
        const failedPlot = await planePresent();
        await choose('Sampling frequency from', 'typed');
        await choose('Sampling frequency from', 'pv');
        const again = await spectrumTable(E.spectrum['f358-1024-hann']);
        const readsOfPv = requests.filter((u) => u.includes(`getData.json?pv=${WFS}&from=${frameFrom}&`));
        check('D5.retry', 'a failed read of the PV of the sampling frequency is read anew when the typed source and the PV are chosen again', failedOnce === 1 && failedMessage === 'Internal Server Error (HTTP 500)' && !failedPlot && readsOfPv.length === 2 && again.bad.length === 0,
            { failed: 'Internal Server Error (HTTP 500)', reads: 2, peak: again.peak }, { failedOnce, failedMessage, failedPlot, reads: readsOfPv.length, table: again.table, differences: again.bad });
    });

    // ---- G5: another typed frequency, and the floor of the logarithmic axis.
    await group('G5 typed 1000 Hz', async () => {
        const s = E.spectrum['f358-1000-rectangular'];
        await open([W], { view: 'spectrum', fs: '1000', window: 'rectangular' });
        const t = await spectrumTable(s);
        check('D2.table.rectangular1000', 'the spectrum table with the rectangular window at 1000 Hz typed: transform length, bin width, peak density and width as the expected values', t.bad.length === 0, { nfft: s.nfft, binWidth: s.binWidth, peak: t.peak }, { table: t.table, differences: t.bad });
        const tips = [];
        for (const f of [0, 50, s.peak.binFrequency, 250, s.fs / 2]) tips.push(await spectrumTip(f, s));
        check('D2.tooltips.rectangular1000', 'the tooltip at 0, 50, the peak bin, 250 Hz and fs / 2 gives the expected density of the bin it names (rectangular, 1000 Hz typed)', tips.every((r) => r.ok), tips.map((r) => ({ aimed: r.aimed, density: r.expected })), tips.map((r) => ({ aimed: r.aimed, named: r.named, bin: r.bin, tip: r.tip })));
        if ((await label('Spectrum scale').inputValue()) !== 'log') await choose('Spectrum scale', 'log');
        const labels = await page.evaluate(() => {
            const svg = document.querySelector('#waveformHost .wave-plot svg');
            const box = svg.getBoundingClientRect();
            return [...svg.querySelectorAll('text')].filter((x) => x.getBoundingClientRect().right < box.left + 84).map((x) => x.textContent);
        });
        const ticks = labels.map((x) => number(x.replace('−', '-'))).filter((v) => Number.isFinite(v) && v > 0);
        const floor = Math.max(...s.density) * 1e-12;
        const lowest = Math.min(...ticks);
        check('D2.logFloor', 'in the logarithmic scale the axis reaches no lower than 1e-12 of the highest density (rectangular, 1000 Hz typed) and its lowest tick is within ten times it', ticks.length > 0 && lowest >= floor * (1 - 1e-6) && lowest < floor * 10, { floor, 'lowest tick': 'from the floor to ten times it' }, { labels, lowest });
    });

    // ---- Peaks: reading the table and the marks of the Peaks view.
    const peakRows = () => page.evaluate(() => [...document.querySelectorAll('#waveformHost table[aria-label="Peaks of the frame"] tr[data-row]')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent)));
    const tableThere = () => page.evaluate(() => Boolean(document.querySelector('#waveformHost table[aria-label="Peaks of the frame"]')));
    // The columns are: position, nearest element, the array value there (headed Height), the width at half of the height above the background.
    const comparePeaks = (rowsRead, expected, what) => {
        const bad = [];
        if (rowsRead.length !== expected.count) bad.push(['count', rowsRead.length, expected.count]);
        for (let i = 0; i < Math.min(rowsRead.length, expected.peaks.length) && bad.length < 6; i += 1) {
            const [position, element, value, width] = rowsRead[i];
            const p = expected.peaks[i];
            if (what === 'positions') {
                if (!near(number(position), p.position)) bad.push([i + 1, 'position', position, p.position]);
                if (element !== String(p.element)) bad.push([i + 1, 'element', element, p.element]);
                if (!near(number(value), p.value)) bad.push([i + 1, 'value', value, p.value]);
            } else if (p.width === null ? !/not defined/.test(width) : !near(number(width), p.width)) bad.push([i + 1, 'width', width, p.width]);
        }
        return bad;
    };
    const setCheckbox = async (aria, on) => { const before = await snap(); await (on ? label(aria).check({ timeout: 10000 }) : label(aria).uncheck({ timeout: 10000 })); await settle(before); };
    const peaksOpen = async (given = {}, opts = {}) => { await open([W], { view: 'peaks', ...given }, opts); await page.waitForSelector('#waveformHost table[aria-label="Peaks of the frame"]', { timeout: 20000 }).catch(() => {}); };
    const centreOf = (index) => page.evaluate((i) => { const c = document.querySelectorAll('#waveformHost .wave-plot svg circle.wave-peak')[i]; if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, index);
    const tipAtPoint = async (point) => {
        await page.mouse.move(point.x - 3, point.y);
        await page.mouse.move(point.x, point.y);
        await page.waitForFunction(() => { const t = document.querySelector('#waveformHost .canvas-tip'); return t && !t.hidden; }, null, { timeout: 5000 }).catch(() => {});
        return page.evaluate(() => { const t = document.querySelector('#waveformHost .canvas-tip'); return t && !t.hidden ? { title: t.querySelector('b')?.textContent || '', rows: [...t.querySelectorAll('div')].map((d) => d.textContent) } : null; });
    };

    // ---- G6: the peaks of the frame in view.
    await group('G6 peaks', async () => {
        const last = E.peaks['f358-default'];
        await peaksOpen();
        const rowsLast = await peakRows();
        const badLast = comparePeaks(rowsLast, last, 'positions');
        check('D6.default.last', `the peaks of the last frame with the default settings equal ROOT: ${last.count} in the order of ROOT`, badLast.length === 0, { count: last.count, first: last.peaks.slice(0, 3) }, { count: rowsLast.length, first: rowsLast.slice(0, 3), differences: badLast, message: await message() });
        const badWidth = comparePeaks(rowsLast, last, 'widths');
        check('D7.default.last', 'the widths of those peaks equal the second method (the crossings at half of the height above ROOT\'s background)', badWidth.length === 0, last.peaks.slice(0, 5).map((p) => p.width), { widths: rowsLast.slice(0, 5).map((r) => r[3]), differences: badWidth });
        const marks = await page.evaluate(() => [...document.querySelectorAll('#waveformHost .wave-plot svg circle.wave-peak')].map((c) => c.getAttribute('data-element')));
        const tips = [];
        for (let i = 0; i < 3; i += 1) { const c = await centreOf(i); const tip = c ? await tipAtPoint(c) : null; const k = tip ? number(tip.title) : NaN; tips.push({ mark: last.peaks[i].element, named: k, ok: Boolean(tip) && /^Element \d+$/.test(tip.title) && Math.abs(k - last.peaks[i].element) <= 1 }); }
        check('D6.marks', 'each peak is marked on the drawing, and the tooltip at each of the first three marks names an element within 1 of the mark', marks.length === last.count && sameList(marks, last.peaks.map((p) => String(p.element))) && tips.every((t) => t.ok), { marks: last.count, elements: last.peaks.slice(0, 3).map((p) => p.element) }, { marks: marks.length, first: marks.slice(0, 3), tips });
        await peaksOpen({ sigma: '4' });
        const s4 = E.peaks['f358-sigma4'];
        const badS4 = comparePeaks(await peakRows(), s4, 'positions');
        check('D6.sigma4.last', `with sigma 4 the peaks equal ROOT (${s4.count})`, badS4.length === 0, { count: s4.count, first: s4.peaks.slice(0, 3) }, { differences: badS4, message: await message() });
        await peaksOpen();
        await setCheckbox('Remove the background in the search', false);
        const nb = E.peaks['f358-nobackground'];
        const badNb = comparePeaks(await peakRows(), nb, 'positions');
        check('D6.nobackground.last', `without the background removal in the search the peaks equal ROOT (${nb.count})`, badNb.length === 0, { count: nb.count, first: nb.peaks.slice(0, 3) }, { differences: badNb, message: await message() });
        await peaksOpen();
        await toFirstFrame();
        const first = E.peaks['f0-default'];
        const rowsFirst = await peakRows();
        const badFirst = comparePeaks(rowsFirst, first, 'positions');
        check('D6.default.first', `the peaks of the first frame equal ROOT (${first.count})`, badFirst.length === 0, { count: first.count, first: first.peaks.slice(0, 3) }, { count: rowsFirst.length, differences: badFirst, note: await note() });
        const badFirstWidth = comparePeaks(rowsFirst, first, 'widths');
        check('D7.default.first', 'the widths of the peaks of the first frame equal the second method', badFirstWidth.length === 0, first.peaks.slice(0, 5).map((p) => p.width), { widths: rowsFirst.slice(0, 5).map((r) => r[3]), differences: badFirstWidth });
    });

    // ---- G7: the background and the array minus it.
    await group('G7 background', async () => {
        for (const [label7, iterations, direction] of [['20-falling', 20, 'decreasing'], ['10-rising', 10, 'increasing'], ['1023-falling', 1023, 'decreasing']]) {
            const b = E.background[label7];
            const scale = maxAbs(b.values);
            const seen = [];
            let allOk = true;
            for (const view of ['array', 'subtracted']) {
                await peaksOpen({ peakView: view, backgroundIterations: String(iterations), backgroundDirection: direction });
                for (const element of [5, 600, 1024, 2040]) {
                    const tip = await hoverAt(await pxOfLinear(element, 0, 2047));
                    const k = tip ? number(tip.title) : NaN;
                    const ok = Boolean(tip) && /^Element \d+$/.test(tip.title) && Math.abs(k - element) <= 2 && tip.rows.length === 3 && /^Value: /.test(tip.rows[0]) && /^Background: /.test(tip.rows[1]) && /^Minus background: /.test(tip.rows[2])
                        && near(number(tip.rows[0]), b.values[k], scale) && near(number(tip.rows[1]), b.background[k], scale) && near(number(tip.rows[2]), b.above[k], scale);
                    if (!ok) allOk = false;
                    seen.push({ view, aimed: element, named: k, tip, expected: { value: b.values[k], background: b.background[k], above: b.above[k] } });
                }
            }
            check(`D8.${label7}`, `the background (${iterations} iterations, ${direction}) and the array minus it equal ROOT at four elements, in both views`, allOk, { elements: [5, 600, 1024, 2040] }, seen);
        }
    });

    // ---- G8: the limits of the settings of the search.
    await group('G8 limits', async () => {
        const refusals = [
            ['D9.sigma0.9', { sigma: '0.9' }, 'The sigma of the searched peaks is 1 or more.', 'Peak sigma 0.9 is refused before any search'],
            ['D9.sigma102.3', { sigma: '102.3' }, 'The sigma of the searched peaks is too large.', 'Peak sigma 102.3 is refused before any search'],
            ['D9.threshold0', { threshold: '0' }, 'The threshold is a percent of the highest value of the spectrum, above 0 and below 100.', 'Peak threshold 0 is refused before any search'],
            ['D9.threshold100', { threshold: '100' }, 'The threshold is a percent of the highest value of the spectrum, above 0 and below 100.', 'Peak threshold 100 is refused before any search'],
            ['D9.window0', { averageWindow: '0' }, 'The averaging window of the Markov smoothing is a whole number, 1 or more.', 'Markov window 0 is refused before any search'],
            ['D9.iterations0', { backgroundIterations: '0' }, 'The number of iterations of the background is a whole number, 1 or more.', 'Background iterations 0 is refused before any search'],
            ['D9.iterations1024', { backgroundIterations: '1024' }, 'The array has 2048 elements and a clipping of 1024 iterations needs at least 2049; give fewer iterations.', 'Background iterations 1024 is refused: 2049 elements are needed'],
        ];
        for (const [id, given, wanted, name] of refusals) {
            await open([W], { view: 'peaks', ...given });
            const m = await message();
            check(id, name, m === wanted && !(await tableThere()), { message: wanted, table: false }, { message: m, table: await tableThere() });
        }
        const accepted = [
            ['D9.sigma1', { sigma: '1' }, 'f358-sigma1', 'Peak sigma 1 is accepted and gives the peaks of ROOT'],
            ['D9.sigma102.2', { sigma: '102.2' }, 'f358-sigma102.2', 'Peak sigma 102.2 is accepted and gives the peaks of ROOT'],
            ['D9.threshold99.9', { threshold: '99.9' }, 'f358-threshold99.9', 'Peak threshold 99.9 is accepted and gives the peaks of ROOT'],
            ['D9.iterations1023', { backgroundIterations: '1023' }, 'f358-default', 'Background iterations 1023 is accepted and lists the peaks of ROOT'],
        ];
        for (const [id, given, key, name] of accepted) {
            await peaksOpen(given);
            const m = await message();
            const read = await peakRows();
            const bad = comparePeaks(read, E.peaks[key], 'positions');
            check(id, `${name} (${E.peaks[key].count})`, m === '' && (await tableThere()) && bad.length === 0, { message: '', count: E.peaks[key].count }, { message: m, count: read.length, differences: bad });
        }
        const short = async (pg) => {
            await pg.route(/getData\.json/, async (route) => {
                const url = decodeURIComponent(route.request().url());
                if (!url.includes(`getData.json?pv=${W}&from=${iso(END - 3600)}&to=${iso(END)}`)) { await route.continue(); return; }
                await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(retrievalBody(W, [[END - 3600, [0, 1, 2, 5, 9, 5, 2, 1, 0, 1, 2, 3, 2, 1, 0, 0]], [END - 3590, [0, 1, 2, 5, 9, 5, 2, 1, 0, 1, 2, 3, 2, 1, 0, 0]]])) });
            });
        };
        await open([W], { view: 'peaks' }, { route: short });
        const m = await message();
        const wanted = 'The array has 16 elements and the background of a sigma of 2 needs at least 29; give a smaller sigma or no background.';
        check('D9.short.background', 'a 16-element array with the background removal on is refused: 29 elements are needed', m === wanted && !(await tableThere()), { message: wanted, table: false }, { message: m, table: await tableThere() });
        await open([W], { view: 'peaks', backgroundIterations: '7' }, { route: short });
        await setCheckbox('Remove the background in the search', false);
        const m2 = await message();
        check('D9.short.nobackground', 'the same array without the background removal and with 7 background iterations (the most 16 elements allow) is searched', m2 === '' && (await tableThere()), { message: '', table: true }, { message: m2, table: await tableThere() });
    });

    // ---- G9: a change of input leaves nothing of the earlier result.
    await group('G9 change of input', async () => {
        const rowsText = (list) => list.map((r) => r.join('|'));
        await peaksOpen();
        const before = await peakRows();
        await click('Previous frame');
        const afterFrame = await peakRows();
        const badFrame = comparePeaks(afterFrame, E.peaks['f356-default'], 'positions');
        check('D10.frame', 'a change of frame shows the peaks of the new frame (ROOT, frame 356)', badFrame.length === 0 && !sameList(rowsText(before), rowsText(afterFrame)), { count: E.peaks['f356-default'].count, first: E.peaks['f356-default'].peaks.slice(0, 3) }, { count: afterFrame.length, differences: badFrame, note: await note() });
        await open([W, WX], { view: 'peaks' });
        await page.waitForSelector('#waveformHost table[aria-label="Peaks of the frame"]', { timeout: 20000 }).catch(() => {});
        const wave = await peakRows();
        await choose('Waveform signal', WX);
        const axisRows = await peakRows();
        const badAxis = comparePeaks(axisRows, E.peaks['axis-default'], 'positions');
        const leftOver = axisRows.filter((r) => wave.some((w) => w[0] === r[0] && w[1] === r[1] && w[2] === r[2]));
        check('D10.signal', 'a change of signal leaves no peak of the earlier signal and shows those of ROOT for the new one', badAxis.length === 0 && leftOver.length === 0 && wave.length > 0, { count: E.peaks['axis-default'].count, none: 'of the earlier rows' }, { count: axisRows.length, differences: badAxis, leftOver, note: await note() });
        await peaksOpen();
        const wholeRange = await peakRows();
        const toText = iso(END - 1795).slice(0, 23);
        const stored = await page.locator('#toTime').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return el.value; }, toText);
        const beforeRange = await snap();
        await page.locator('#spanForm button[type=submit]').first().click();
        await page.waitForFunction((s) => (document.querySelector('#waveformHost .wave-frame-note')?.textContent || '').includes(`, ${s}, `), stamp(180), { timeout: 30000 }).catch(() => {});
        await settle(beforeRange);
        const shorter = await peakRows();
        const badRange = comparePeaks(shorter, E.peaks['f180-default'], 'positions');
        check('D10.range', 'a change of range shows the peaks of ROOT of the last frame of the new range, which differ from those of the earlier range', badRange.length === 0 && !sameList(rowsText(wholeRange), rowsText(shorter)), { frame: stamp(180), count: E.peaks['f180-default'].count, first: E.peaks['f180-default'].peaks.slice(0, 3) }, { stored, note: await note(), count: shorter.length, differences: badRange });
        await peaksOpen();
        const sigma2 = await peakRows();
        await typeInto('Peak sigma', '4');
        const sigma4 = await peakRows();
        const badSigma = comparePeaks(sigma4, E.peaks['f358-sigma4'], 'positions');
        check('D10.sigma', 'a change of sigma shows the peaks of ROOT for that sigma', badSigma.length === 0 && !sameList(rowsText(sigma2), rowsText(sigma4)), { count: E.peaks['f358-sigma4'].count, first: E.peaks['f358-sigma4'].peaks.slice(0, 3) }, { count: sigma4.length, differences: badSigma });
        await open([W], { view: 'spectrum', fs: '2048' });
        const at2048 = await spectrumTable(E.spectrum['f358-2048-hann']);
        await typeInto('Sampling frequency', '1024');
        const at1024 = await spectrumTable(E.spectrum['f358-1024-hann']);
        check('D10.fs', 'a change of the sampling frequency shows the spectrum at the new frequency (the expected one)', at2048.bad.length === 0 && at1024.bad.length === 0 && at1024.table['Peak frequency'] !== at2048.table['Peak frequency'], { at2048: E.spectrum['f358-2048-hann'].peak.frequency, at1024: E.spectrum['f358-1024-hann'].peak.frequency }, { at2048: at2048.table['Peak frequency'], at1024: at1024.table['Peak frequency'], differences: [...at2048.bad, ...at1024.bad] });
    });

    check('D.errors', 'no page error and no console error in the whole run, except console errors that name a 404 or a failed resource load', errors.length === 0, [], errors);
    await browser.close();
    const ran = new Set(results.map((r) => r.id));
    const missing = IDS.filter((id) => !ran.has(id));
    const failed = results.filter((r) => !r.pass).length;
    const verdict = SELECTED ? 'Subset' : failed ? 'Failed' : missing.length || incomplete.length ? 'Incomplete' : 'Passed';
    fs.writeFileSync(path.join(RUN_DIR, 'contract4-results.json'), JSON.stringify({ verdict, declared: IDS.length, ran: results.length, failed, missing: SELECTED ? [] : missing, incomplete, errors, results }, null, 1));
    console.log(`declared ${IDS.length}, ran ${results.length}, failed ${failed}, not run ${SELECTED ? 'subset' : missing.join(' ') || 'none'}, incomplete ${incomplete.length}`);
    console.log(`VERDICT ${verdict}`);
    process.exit(verdict === 'Passed' || verdict === 'Subset' ? (failed || incomplete.length ? 1 : 0) : 1);
})();
