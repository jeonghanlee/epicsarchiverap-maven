/* Contract of the Waveform tab (M5 step 3, written anew; see test-contract.md in this folder): 106 checks in 24 claim groups on the packaged
   appliance, driven in Chromium. The expected values come from expect3.json and the queries of expect3.pl (NumPy-free Perl over the files
   the fixture generator wrote), never from the page. Each group opens its own page; a wait has a bound; an action that cannot complete is
   recorded for its group, whose remaining checks do not run, while the other groups go on. Writes RUN_DIR/contract3-results.json and
   prints a line per check and the verdict. Environment: AA_MGMT_URL, AA_RUN_DIR, REPO, CONTRACT_DIR, PLAYWRIGHT_CORE, CHROME_PATH. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const CHROME = process.env.CHROME_PATH;
const RUN_DIR = process.env.AA_RUN_DIR;
const MGMT = process.env.AA_MGMT_URL;
const CONTRACT_DIR = process.env.CONTRACT_DIR;
const WAIT = 90000;
const END = Number(fs.readFileSync(path.join(RUN_DIR, 'window-end.txt'), 'utf8').trim());
const E = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'expect3.json'), 'utf8'));
const iso = (s) => new Date(s * 1000).toISOString();
const frameTime = (i) => END - 3600 + 10 * i;
const stampOf = (secs, hours = 0) => new Date((secs + 3600 * hours) * 1000).toISOString().slice(0, 19).replace('T', ' ');
const stamp = (i) => E.stamps[String(i)];
const W = 'SR:GEN:WAVE', WX = 'SR:GEN:WAVE:X', I = 'SR:GEN:IMAGE', F = 'SR:GEN:FRAME', N = 'SR:GEN:NORMAL';
const LAST = 358;
const typeinfo = (kind) => JSON.parse(fs.readFileSync(path.join(RUN_DIR, `typeinfo-${kind}.json`), 'utf8'));

const IDS = ['C1', 'C2.note', 'C2.noBound', 'C19.metaOnce', 'C19.noArrayRecords', 'C19.scalarAsked', 'C5.e0', 'C5.max', 'C5.e2047', 'C8.last', 'C6.previous', 'C8.previous', 'C6.next', 'C6.home',
    'C8.first', 'C6.prevDisabled', 'C6.end', 'C6.nextDisabled', 'C6.arrowLeft', 'C7.between', 'C7.typedNote', 'C7.betweenValues', 'C7.betweenRequest', 'C7.exact', 'C7.exactValues',
    'C7.beforeFirst', 'C7.badTime', 'C6.typedEnd', 'C6.typedNext', 'C6.typedPrevious', 'C6.noGrowth', 'C9.max', 'C9.hoverFirst', 'C9.hoverLast', 'C9.hoverHighest', 'C9.hoverLowest',
    'C9.maxAt', 'C9.min', 'C9.mean', 'C9.rms', 'C9.sum', 'C9.centre', 'C9.width', 'C10.legend5', 'C10.colours', 'C10.lineData', 'C10.zero', 'C10.twentyOne', 'C10.one', 'C10.twenty',
    'C10.typed', 'C11.scale', 'C11.colours', 'C11.readout', 'C11.labels', 'C12.typed', 'C12.typedLabel', 'C12.companionLast', 'C12.companionFirst', 'C13.stepZero', 'C14.stepZero',
    'C13.startText', 'C14.startText', 'C13.axisLength', 'C14.axisLength', 'C13.axisDecreasing', 'C13.uneven', 'C13.unevenArray', 'C13.lengthsNote', 'C13.lengthsHeatmap',
    'C13.lengthsOverlay', 'C14.lengthsArray', 'C15.signal', 'C15.range', 'C3.last', 'C3.first', 'C15.axis', 'C16.scalar', 'C16.image', 'C17.request', 'C17.values', 'C17.hover',
    'C18.image', 'C18.camera', 'C18.refused', 'C18.stopped', 'C18.card', 'C4', 'C19.distribution', 'C19.distributionMeta', 'C22.order', 'C22.enter', 'C22.space', 'C22.arrows',
    'C22.focusVisible', 'C23.open', 'C23.escape', 'C23.enter', 'C23.click', 'C20.values', 'C20.array', 'C20.heatmap', 'C20.overlay', 'C24.note', 'C24.typed', 'C20.errors'];
const results = [];
const incomplete = [];
const errors = [];
const check = (id, name, pass, expected, actual) => {
    results.push({ id, name, pass: Boolean(pass), expected, actual });
    console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${id} ${name}`);
    if (!pass) console.log(`    Expected : ${JSON.stringify(expected)?.slice(0, 500)}\n    Actual   : ${JSON.stringify(actual)?.slice(0, 700)}`);
};
const group = async (name, fn) => {
    try { await fn(); } catch (problem) { const why = String(problem.message || problem).split('\n')[0]; incomplete.push(`group ${name} stopped: ${why}`); console.log(`  [INCOMPLETE] ${name}: ${why}`); }
};
const number = (text) => { const m = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(String(text)); return m ? Number(m[0]) : NaN; };
const near = (got, want, scale = 14) => Number.isFinite(got) && Math.abs(got - want) <= Math.max(1e-5 * Math.abs(want), 1e-9 * scale);
const query = (request) => {
    const r = spawnSync('perl', [path.join(CONTRACT_DIR, 'waveform', 'expect3.pl'), 'query'], { input: JSON.stringify({ run: RUN_DIR, ...request }), maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`expect3.pl query failed: ${String(r.stderr).trim()}`);
    return JSON.parse(String(r.stdout));
};
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);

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
    const addressOf = (pvs, given = {}, from = END - 3600, to = END, view = 'waveform') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw&view=${view}${waveParams(given)}`;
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
        await page.goto(opts.address || addressOf(pvs, given, opts.from, opts.to, opts.view));
        if (!opts.noWait) await ready();
    };
    const text = async (selector) => (await host().locator(selector).first().textContent().catch(() => '')) || '';
    const note = () => text('.wave-frame-note');
    const message = () => text('.wave-message');
    const errorText = () => text('.error');
    const rows = async (aria) => page.evaluate((a) => Object.fromEntries([...document.querySelectorAll(`#waveformHost table[aria-label="${a}"] tr[data-row]`)].map((tr) => [tr.getAttribute('data-row'), tr.querySelector('td').textContent])), aria);
    const settle = async (before = null, bound = 4000) => {
        const snapshot = () => page.evaluate(() => document.getElementById('waveformHost').innerText);
        const stop = Date.now() + bound;
        if (before !== null) while (Date.now() < stop && (await snapshot()) === before) await page.waitForTimeout(100);
        let last = null;
        let same = 0;
        while (same < 3 && Date.now() < Date.now() + bound) { const now = await snapshot(); same = now === last ? same + 1 : 0; last = now; await page.waitForTimeout(150); }
    };
    const snap = () => page.evaluate(() => document.getElementById('waveformHost').innerText);
    const choose = async (aria, value) => { const before = await snap(); await label(aria).selectOption(value, { timeout: 10000 }); await settle(before); };
    const typeInto = async (aria, value) => { const before = await snap(); await label(aria).fill(value, { timeout: 10000 }); await label(aria).press('Tab'); await settle(before); };
    const press = async (aria, key) => { const before = await snap(); await label(aria).focus(); await page.keyboard.press(key); await settle(before); };
    const click = async (aria) => { const before = await snap(); await label(aria).click({ timeout: 10000 }); await settle(before); };
    const goTo = async (typed) => { const before = await snap(); await label('Frame at or before the time').fill(typed); await host().getByRole('button', { name: 'Go to time' }).click(); await settle(before); };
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
    const frameIndexOfNote = (n) => { const m = /^Frame (\d+) of (\d+)/.exec(n); return m ? { at: Number(m[1]), of: Number(m[2]) } : null; };
    const noteIs = (n, at, of, stampText) => n.startsWith(`Frame ${at} of ${of}${/read at the typed time/.test(n.slice(0, 60 + 5)) ? ', read at the typed time' : ''}, ${stampText}, `);
    const SUMMARY_UNIT = 'V';
    // Compares the table of summary values with a NumPy summary; returns the differences.
    const summaryDiff = (table, s, stampText, unit = SUMMARY_UNIT, length = 2048) => {
        const bad = [];
        const u = unit ? ` ${unit}` : '';
        if (table.Elements !== String(length)) bad.push(['Elements', table.Elements, length]);
        if (table.Time !== stampText) bad.push(['Time', table.Time, stampText]);
        const at = (key, value, element) => { const m = new RegExp(`^(\\S+)${u} at element (\\d+)$`).exec(table[key] || ''); if (!m || !near(Number(m[1]), value, Math.abs(s.max) + Math.abs(s.min)) || Number(m[2]) !== element) bad.push([key, table[key], value, element]); };
        at('Maximum', s.max, s.maxAt);
        at('Minimum', s.min, s.minAt);
        for (const [key, value] of [['Mean', s.mean], ['RMS', s.rms], ['Sum', s.sum]]) if (!near(number(table[key]), value, Math.abs(s.max) + Math.abs(s.min))) bad.push([key, table[key], value]);
        if (!/^element /.test(table.Centre || '') || !near(number(table.Centre), s.centre, 2048)) bad.push(['Centre', table.Centre, s.centre]);
        if (s.width === null ? !/not defined/.test(table['Half-maximum width'] || '') : !near(number(table['Half-maximum width']), s.width, 2048)) bad.push(['Half-maximum width', table['Half-maximum width'], s.width]);
        return bad;
    };
    const valuesView = async (given = {}) => open([W], { view: 'values', ...given });
    const lineY = (d) => [...d.matchAll(/[ML]\s*(-?[\d.e+-]+)[ ,]\s*(-?[\d.e+-]+)/g)].map((m) => Number(m[2]));

    // ---- C1, C2: the request, the note.
    await group('C1 C2 request and note', async () => {
        await open([W]);
        const wanted = `${retrieval}/data/getData.json?pv=${W}&from=${iso(END - 3600)}&to=${iso(END)}`;
        const frames = requests.filter((u) => /\/data\/getData\.json/.test(u) && u.includes(`pv=${W}&`));
        check('C1', `one frames request, for ${W}`, frames.length === 1 && frames[0] === wanted, [wanted], frames);
        const n = await note();
        const expectedNote = `Frame 180 of 180, ${stamp(LAST)}, 2048 elements. Showing one frame in 2 (server step 1, page step 2).`;
        check('C2.note', 'the note names frame 180 of 180, its time and one frame in 2', n === expectedNote, expectedNote, n);
        check('C2.noBound', 'the bound of elements is not named when the page did not thin by elements', !/2,304,000|held/.test(n), 'no bound sentence', n);
    });

    // ---- C19: what the tab asks.
    await group('C19 requests', async () => {
        await open([N, W, WX, I], { signal: W });
        const meta = requests.filter((u) => /getMetadata\?pv=SR:GEN:WAVE$/.test(u));
        check('C19.metaOnce', 'the metadata of the wave is asked once', meta.length === 1, 1, meta);
        const arrayRecords = requests.filter((u) => /\/data\/getData\.json/.test(u) && (u.includes(`pv=${I}&`) || u.includes(`pv=${WX}&`) || u.includes(`pv=${I}:`)));
        check('C19.noArrayRecords', 'no records of the image or of the axis array are asked', arrayRecords.length === 0, 'none', arrayRecords);
        const scalar = requests.filter((u) => /\/data\/getData\.json/.test(u) && u.includes(`pv=${N}&`));
        check('C19.scalarAsked', 'the records of the scalar are asked in the same page (positive control)', scalar.length >= 1, '1 or more', scalar);
    });

    // ---- C5: hover on the array.
    await group('C5 hover', async () => {
        await open([W]);
        const named = [];
        for (const [id, element] of [['C5.e0', 0], ['C5.max', 397], ['C5.e2047', 2047]]) {
            const px = await pxOfLinear(element, 0, 2047);
            const tip = await hoverAt(px);
            const k = tip ? number(tip.title) : NaN;
            const values = E.values[String(LAST)];
            const ok = tip && /^Element \d+$/.test(tip.title) && Math.abs(k - element) <= 2 && tip.rows.length === 2 && number(tip.rows[0]) === k && /^Value: /.test(tip.rows[1]) && near(number(tip.rows[1]), values[k]);
            named.push({ id, element, tip });
            check(id, `the tooltip near element ${element} names an element and its archived value`, ok, { element: `${element} +-2`, value: values[k] }, tip);
        }
    });

    // ---- C8 and C6: the frame in view and its summary.
    await group('C8 summaries and C6 moves', async () => {
        const tableAt = async (given, move) => { await valuesView(given); if (move) await move(); return { table: await rows('Summary values of the frame'), n: await note() }; };
        let r = await tableAt({}, null);
        check('C8.last', 'the summary values of frame 358 equal NumPy', summaryDiff(r.table, E.summaries['358'], stamp(358)).length === 0, E.summaries['358'], { table: r.table, differences: summaryDiff(r.table, E.summaries['358'], stamp(358)) });
        r = await tableAt({}, () => click('Previous frame'));
        check('C8.previous', 'the summary values of frame 356 equal NumPy', summaryDiff(r.table, E.summaries['356'], stamp(356)).length === 0, E.summaries['356'], { table: r.table, differences: summaryDiff(r.table, E.summaries['356'], stamp(356)) });
        r = await tableAt({}, () => press('Frame of the range', 'Home'));
        check('C8.first', 'the summary values of frame 0 equal NumPy', summaryDiff(r.table, E.summaries['0'], stamp(0)).length === 0, E.summaries['0'], { table: r.table, differences: summaryDiff(r.table, E.summaries['0'], stamp(0)) });
    });
    await group('C6 moves', async () => {
        // Each check opens the frame it starts from through the address, not through the control under test.
        const at = (i) => ({ frame: iso(frameTime(i)) });
        const disabled = (aria) => label(aria).isDisabled();
        await open([W], at(358));
        await click('Previous frame');
        let n = await note();
        check('C6.previous', 'Previous shows the frame before', noteIs(n, 179, 180, stamp(356)), `Frame 179 of 180, ${stamp(356)}`, n);
        await open([W], at(356));
        await click('Next frame');
        n = await note();
        check('C6.next', 'Next returns to the last frame', noteIs(n, 180, 180, stamp(358)), `Frame 180 of 180, ${stamp(358)}`, n);
        await open([W], at(358));
        await press('Frame of the range', 'Home');
        n = await note();
        check('C6.home', 'Home on the slider shows the first frame', noteIs(n, 1, 180, stamp(0)), `Frame 1 of 180, ${stamp(0)}`, n);
        await open([W], at(0));
        const pd = { previous: await disabled('Previous frame'), next: await disabled('Next frame') };
        check('C6.prevDisabled', 'Previous is disabled on the first frame and Next is not', pd.previous === true && pd.next === false, { previous: true, next: false }, pd);
        await open([W], at(100));
        await press('Frame of the range', 'End');
        n = await note();
        check('C6.end', 'End on the slider shows the last frame', noteIs(n, 180, 180, stamp(358)), `Frame 180 of 180, ${stamp(358)}`, n);
        await open([W], at(358));
        const nd = { previous: await disabled('Previous frame'), next: await disabled('Next frame') };
        check('C6.nextDisabled', 'Next is disabled on the last frame and Previous is not', nd.next === true && nd.previous === false, { previous: false, next: true }, nd);
        await open([W], at(358));
        await press('Frame of the range', 'ArrowLeft');
        n = await note();
        check('C6.arrowLeft', 'the left arrow on the slider moves one frame back', noteIs(n, 179, 180, stamp(356)), `Frame 179 of 180, ${stamp(356)}`, n);
    });

    // ---- C7 and the typed moves of C6: a frame read at a typed time.
    const typedAt = (secs) => stampOf(secs).replace(' ', 'T');
    await group('C7 typed time', async () => {
        const typed = frameTime(11) + 3;
        await open([W]);
        await goTo(typedAt(typed));
        const n = await note();
        check('C7.between', 'a time 3 s after frame 11, which the page left out, reads frame 11 and places it as frame 7 of 181', noteIs(n, 7, 181, stamp(11)) && /read at the typed time/.test(n), `Frame 7 of 181, read at the typed time, ${stamp(11)}`, n);
        check('C7.typedNote', 'while the typed frame is in view the note says the heatmap and the series draw the 180 frames of the range', /The heatmap and the series draw the 180 frames of the range\./.test(n), 'draw the 180 frames of the range', n);
        await choose('Waveform view', 'values');
        const table = await rows('Summary values of the frame');
        check('C7.betweenValues', 'the summary values of frame 11 equal NumPy', summaryDiff(table, E.summaries['11'], stamp(11)).length === 0, E.summaries['11'], { table, differences: summaryDiff(table, E.summaries['11'], stamp(11)) });
        const wanted = `${retrieval}/data/getData.json?pv=${W}&from=${iso(typed)}&to=${iso(typed + 0.001)}`;
        check('C7.betweenRequest', 'the frame was read from the archive at the typed time', requests.includes(wanted), wanted, requests.filter((u) => /getData/.test(u)));
        await open([W]);
        await goTo(typedAt(frameTime(20)));
        const exact = await note();
        check('C7.exact', 'a time equal to the time of frame 20 moves to it as frame 11 of 180 and the note adds nothing on the range', noteIs(exact, 11, 180, stamp(20)) && !/typed time/.test(exact), `Frame 11 of 180, ${stamp(20)}`, exact);
        await choose('Waveform view', 'values');
        const t20 = await rows('Summary values of the frame');
        check('C7.exactValues', 'the summary values of frame 20 equal NumPy', summaryDiff(t20, E.summaries['20'], stamp(20)).length === 0, E.summaries['20'], { table: t20, differences: summaryDiff(t20, E.summaries['20'], stamp(20)) });
        await open([W]);
        await goTo(typedAt(END - 7200));
        const before = await errorText();
        check('C7.beforeFirst', 'a time before the first stored frame has no frame', before === 'The archive holds no frame at or before that time.', 'The archive holds no frame at or before that time.', before);
        await open([W]);
        await goTo('not a time');
        const bad = await errorText();
        check('C7.badTime', 'a time that cannot be read is refused with the format', bad === 'Enter the time in the zone of the page as year-month-dayThour:minute:second, for example 2026-11-07T12:00:00.', 'the format sentence', bad);
    });
    await group('C6 typed moves', async () => {
        const typed = typedAt(frameTime(11) + 3);
        const start = async () => { await open([W]); await goTo(typed); };
        await start();
        await press('Frame of the range', 'End');
        let n = await note();
        check('C6.typedEnd', 'with a typed frame in view, End returns to the last frame of the range', noteIs(n, 180, 180, stamp(358)) && !/typed time/.test(n), `Frame 180 of 180, ${stamp(358)}`, n);
        await start();
        await click('Next frame');
        n = await note();
        check('C6.typedNext', 'Next after the typed frame shows the next frame of the range, frame 12', noteIs(n, 7, 180, stamp(12)), `Frame 7 of 180, ${stamp(12)}`, n);
        await start();
        await click('Previous frame');
        n = await note();
        check('C6.typedPrevious', 'Previous before the typed frame shows the frame of the range before it, frame 10', noteIs(n, 6, 180, stamp(10)), `Frame 6 of 180, ${stamp(10)}`, n);
        await start();
        await goTo(typedAt(frameTime(13) + 3));
        n = await note();
        check('C6.noGrowth', 'a second typed time replaces the first: frame 13 as frame 8 of 181', noteIs(n, 8, 181, stamp(13)) && /read at the typed time/.test(n), `Frame 8 of 181, read at the typed time, ${stamp(13)}`, n);
    });

    // ---- C9: one summary value over time.
    const SERIES = [['C9.max', 'max', 'Maximum'], ['C9.maxAt', 'maxAt', 'Position of the maximum'], ['C9.min', 'min', 'Minimum'], ['C9.mean', 'mean', 'Mean'], ['C9.rms', 'rms', 'RMS'],
        ['C9.sum', 'sum', 'Sum'], ['C9.centre', 'centre', 'Centre'], ['C9.width', 'width', 'Half-maximum width']];
    await group('C9 series', async () => {
        for (const [id, key, labelText] of SERIES) {
            await open([W], { view: 'series', value: key });
            const t = await rows(`${labelText} over the frames`);
            const s = E.series[key];
            const points = await page.evaluate(() => document.querySelector('#waveformHost path.wave-series')?.getAttribute('data-points'));
            const first = /^(\S+) at (.+)$/.exec(t.First || '');
            const last = /^(\S+) at (.+)$/.exec(t.Last || '');
            const ok = t['Frames read'] === '180' && t['Points drawn'] === String(s.points) && t['Not defined'] === String(s.undefined) && points === String(s.points)
                && first && near(Number(first[1]), s.first[1], Math.abs(s.highest) + Math.abs(s.lowest)) && first[2] === stampOf(s.first[0])
                && last && near(Number(last[1]), s.last[1], Math.abs(s.highest) + Math.abs(s.lowest)) && last[2] === stampOf(s.last[0])
                && near(number(t.Lowest), s.lowest, Math.abs(s.highest) + Math.abs(s.lowest)) && near(number(t.Highest), s.highest, Math.abs(s.highest) + Math.abs(s.lowest));
            check(id, `the series of ${labelText}: 180 points, 0 not defined, first, last, lowest and highest as NumPy`, ok, s, { table: t, points });
            if (key === 'max') {
                const s0 = s.first[0], s1 = s.last[0];
                const px = async (secs) => pxOfLinear(secs, s0, s1);
                for (const [hid, secs, value, nameText] of [['C9.hoverFirst', s.first[0], s.first[1], 'first'], ['C9.hoverLast', s.last[0], s.last[1], 'last'], ['C9.hoverHighest', s.highestAt, s.highest, 'highest'], ['C9.hoverLowest', s.lowestAt, s.lowest, 'lowest']]) {
                    const tip = await hoverAt(await px(secs));
                    const okTip = tip && tip.title === stampOf(secs) && tip.rows.length === 1 && /^Maximum: /.test(tip.rows[0]) && near(number(tip.rows[0]), value);
                    check(hid, `the tooltip near ${stampOf(secs)} names a frame of the series and its value (${nameText})`, okTip, { title: stampOf(secs), value }, tip);
                }
            }
        }
    });

    // ---- C10: the overlay.
    const legendOf = () => page.evaluate(() => [...document.querySelectorAll('#waveformHost ul.wave-legend li')].map((li) => li.textContent));
    const linesOf = () => page.evaluate(() => [...document.querySelectorAll('#waveformHost path.wave-line.wave-overlay, #waveformHost path.wave-line.wave-current')].map((p) => ({ frame: Number(p.getAttribute('data-frame')), time: Number(p.getAttribute('data-time')), stroke: getComputedStyle(p).stroke, d: p.getAttribute('d'), current: p.classList.contains('wave-current') })));
    const swatchesOf = () => page.evaluate(() => [...document.querySelectorAll('#waveformHost ul.wave-legend .wave-swatch')].map((s) => getComputedStyle(s).backgroundColor));
    const rgbOf = (text) => (/rgb\((\d+), (\d+), (\d+)\)/.exec(text) || []).slice(1).map(Number);
    const closeRgb = (a, b) => a.length === 3 && b.length === 3 && a.every((v, k) => Math.abs(v - b[k]) <= 1);
    // The lines of an overlay pass through the values of their frames at elements 400, 900 and 1500: y = a + b * value is fitted over all lines and every point must lie within 0.75 px of it.
    const lineFit = (lines, frameOf) => {
        const pairs = [];
        const report = [];
        for (const line of lines) {
            const y = lineY(line.d);
            const frame = frameOf(line.frame);
            if (y.length !== 2048) report.push({ frame, points: y.length });
            for (const k of [400, 900, 1500]) pairs.push([E.at[String(frame)][String(k)], y[k]]);
        }
        const n = pairs.length;
        const mx = pairs.reduce((s, p) => s + p[0], 0) / n, my = pairs.reduce((s, p) => s + p[1], 0) / n;
        const b = pairs.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pairs.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
        const a = my - b * mx;
        const worst = Math.max(...pairs.map((p) => Math.abs(p[1] - (a + b * p[0]))));
        return { ok: report.length === 0 && b < 0 && worst < 0.75, report, worst, slope: b, checked: n };
    };
    await group('C10 overlay', async () => {
        await open([W], { view: 'overlay' });
        await typeInto('Frames overlaid', '5');
        const lists = E.overlay['5'];
        const legend = await legendOf();
        const wantedLegend = lists.map((l) => l.map((f, k) => `${stamp(f)}${k === l.length - 1 ? ' (in view)' : ''}`));
        check('C10.legend5', 'the legend names the 5 frames in time order, the frame in view marked', wantedLegend.some((w) => sameList(w, legend)), wantedLegend, legend);
        const lines = await linesOf();
        const swatches = (await swatchesOf()).map(rgbOf);
        const fractions = [0, 1, 2, 3].map((k) => k / 4);
        const colours = query({ op: 'viridis', fractions });
        const strokes = lines.map((l) => rgbOf(l.stroke));
        const expectedColours = [...colours, [0, 0, 0]];
        check('C10.colours', 'each legend entry has the colour of its line, the frame in view black, the others from the viridis scale', strokes.length === 5 && strokes.every((c, k) => closeRgb(c, expectedColours[k])) && swatches.every((c, k) => closeRgb(c, strokes[k])), expectedColours, { lines: strokes, swatches });
        const lineOf = (navIndex) => E.kept[navIndex];
        const fit = lineFit(lines, lineOf);
        check('C10.lineData', 'each line passes through the values of its frame at elements 400, 900 and 1500', fit.ok && lines.every((l) => lists.some((list) => list.includes(lineOf(l.frame)))), { lines: 5, checked: 15 }, { fit, frames: lines.map((l) => lineOf(l.frame)) });
        for (const [id, value, name] of [['C10.zero', '0', 'a count of 0'], ['C10.twentyOne', '21', 'a count of 21']]) {
            const before = (await legendOf()).length;
            await typeInto('Frames overlaid', value);
            const err = await errorText();
            const after = (await legendOf()).length;
            check(id, `${name} is refused with the range 1 to 20 and the drawing stays`, err === 'Enter a whole number of frames from 1 to 20.' && after === before && (await label('Frames overlaid').inputValue()) === '5', { error: 'Enter a whole number of frames from 1 to 20.', legend: before }, { err, after });
        }
        await typeInto('Frames overlaid', '1');
        const one = await legendOf();
        check('C10.one', 'a count of 1 draws the frame in view alone', sameList(one, [`${stamp(358)} (in view)`]), [`${stamp(358)} (in view)`], one);
        await typeInto('Frames overlaid', '20');
        const twenty = await legendOf();
        const want20 = E.overlay['20'][0].map((f, k) => `${stamp(f)}${k === 19 ? ' (in view)' : ''}`);
        check('C10.twenty', 'a count of 20 draws the 20 frames', sameList(twenty, want20), want20, twenty);
        await open([W], { view: 'overlay', overlay: '5' });
        await goTo(typedAt(frameTime(11) + 3));
        const legendTyped = await legendOf();
        const linesTyped = await linesOf();
        const candidates = E.typed.candidates.map(stamp);
        const nav = E.typed.nav;
        const inView = legendTyped.filter((t) => / \(in view\)$/.test(t));
        const others = legendTyped.filter((t) => !/ \(in view\)$/.test(t));
        const blackLine = linesTyped.find((l) => l.current);
        const fitTyped = lineFit(linesTyped, (navIndex) => nav[navIndex]);
        const okTyped = legendTyped.length === 5 && inView.length === 1 && inView[0] === `${stamp(11)} (in view)` && others.every((t) => candidates.includes(t)) && [...legendTyped.map((t) => t.replace(' (in view)', ''))].every((t, k, a) => k === 0 || a[k - 1] < t)
            && blackLine && closeRgb(rgbOf(blackLine.stroke), [0, 0, 0]) && nav[blackLine.frame] === 11 && fitTyped.ok;
        check('C10.typed', 'with a frame read at a typed time in view, the overlay draws it in black among the evenly spaced frames, and each line is its frame', okTyped, { count: 5, inView: `${stamp(11)} (in view)`, candidates }, { legendTyped, fitTyped });
    });

    // ---- C11: the heatmap.
    await group('C11 heatmap', async () => {
        await open([W], { view: 'heatmap' });
        const readout0 = await text('.wave-readout');
        const min = E.heat.min, max = E.heat.max;
        const m = /^Colour: (\S+) V \(dark\) to (\S+) V \(bright\)\./.exec(readout0);
        check('C11.scale', 'the colour scale runs from the lowest to the highest value of the shown frames', m && near(Number(m[1]), min) && near(Number(m[2]), max), { min, max }, readout0);
        const dims = await page.evaluate(() => { const c = document.querySelector('#waveformHost canvas.wave-heat'); return { width: c.width, height: c.height, rows: Number(c.dataset.rows), columns: Number(c.dataset.columns) }; });
        const targets = [[10, 100], [40, 400], [77, 899], [100, 1500], [120, 1000], [160, 1900]].map(([position, element]) => ({ position, element }));
        const picks = query({ op: 'pixels', width: dims.width, height: dims.height, targets });
        const pixels = await page.evaluate((list) => { const c = document.querySelector('#waveformHost canvas.wave-heat'); const g = c.getContext('2d'); return list.map((p) => [...g.getImageData(p.column, p.row, 1, 1).data].slice(0, 3)); }, picks);
        const colourOk = picks.map((p, k) => p.allowed.some((a) => closeRgb(pixels[k], a)));
        check('C11.colours', 'six pixels have the viridis colour of the mean of the elements they cover and the frame they cover', dims.rows === 180 && dims.columns === 2048 && colourOk.every(Boolean), picks.map((p) => ({ frame: p.frame, element: p.elements, allowed: p.allowed })), { pixels, colourOk, dims });
        const readouts = [];
        for (const p of picks) {
            const rect = await page.evaluate(() => { const r = document.querySelector('#waveformHost canvas.wave-heat').getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; });
            const x = Math.round(rect.left + ((p.column + 0.5) / dims.width) * rect.width);
            const y = Math.round(rect.top + ((p.row + 0.5) / dims.height) * rect.height);
            await page.mouse.move(x - 3, y);
            await page.mouse.move(x, y);
            readouts.push(await text('.wave-readout'));
        }
        const readoutOk = readouts.map((t, k) => { const r = /^(.+), element (\d+): (\S+) V$/.exec(t); return r && r[1] === stamp(picks[k].frame) && picks[k].elements.some((e) => Math.abs(e - Number(r[2])) <= 2) && near(Number(r[3]), picks[k].rowValues[Number(r[2])]); });
        check('C11.readout', 'the readout at those pixels names the frame time, an element and its archived value', readoutOk.every(Boolean), picks.map((p) => ({ time: stamp(p.frame), elements: p.elements })), readouts);
        const outside = await page.evaluate(() => { const svg = document.querySelector('#waveformHost .wave-heatmap svg'); const b = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter((o) => o.r.left < b.left - 0.5 || o.r.right > b.right + 0.5 || o.r.top < b.top - 0.5 || o.r.bottom > b.bottom + 0.5).map((o) => o.t); });
        check('C11.labels', 'no axis label runs out of the drawing', outside.length === 0, [], outside);
    });

    // ---- C12: the axis.
    await group('C12 axis', async () => {
        await valuesView({ axis: 'typed', axisStart: '10', axisStep: '0.5', axisUnit: 'mm' });
        const t = await rows('Summary values of the frame');
        check('C12.typed', 'with a typed axis the maximum is also given at 10 + 0.5 N mm', /^\S+ V at element 397 \(208\.500 mm\)$/.test(t.Maximum || '') && near(number(t.Maximum), E.summaries['358'].max), '13.9221 V at element 397 (208.500 mm)', t.Maximum);
        await open([W], { axis: 'typed', axisStart: '10', axisStep: '0.5', axisUnit: 'mm' });
        const labels = await page.evaluate(() => [...document.querySelectorAll('#waveformHost .wave-plot svg text')].map((t) => t.textContent));
        check('C12.typedLabel', 'the axis title names the typed unit', labels.includes('Position / mm') && labels.includes('Value / V'), ['Position / mm', 'Value / V'], labels);
        await open([W, WX], { view: 'values', axis: 'companion', axisPv: WX });
        await page.waitForFunction(() => /\(/.test(document.querySelector('#waveformHost table tr[data-row="Maximum"] td')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
        const last = await rows('Summary values of the frame');
        check('C12.companionLast', 'the last frame takes the axis array stored at or before it (the second)', /\(199\.250\)$/.test(last.Maximum || '') && number(last.Maximum) > 0, `at element 397 (${E.axisAt.last.positionOfMax})`, last.Maximum);
        await open([W, WX], { view: 'values', axis: 'companion', axisPv: WX, frame: iso(frameTime(0)) });
        await page.waitForFunction(() => /\(/.test(document.querySelector('#waveformHost table tr[data-row="Maximum"] td')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
        const first = await rows('Summary values of the frame');
        check('C12.companionFirst', 'the first frame takes the axis array stored at or before it (the first)', /\(747\.000\)$/.test(first.Maximum || ''), `at element 1494 (${E.axisAt.first.positionOfMax})`, first.Maximum);
    });

    // ---- C13, C14: refusals and the return to a drawing.
    const planePresent = () => page.evaluate(() => document.querySelectorAll('#waveformHost .wave-plot svg path.wave-line').length > 0);
    const jsonRoute = (matcher, build) => async (pg) => { await pg.route(matcher, async (route) => { await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(build()) }); }); };
    const retrievalBody = (pv, frames) => [{ meta: { name: pv, EGU: '' }, data: frames.map(([secs, val]) => ({ secs, nanos: 0, val, severity: 0, status: 0 })) }];
    await group('C13 C14 typed axis', async () => {
        await open([W]);
        await choose('Waveform axis', 'typed');
        await typeInto('Axis step', '0');
        check('C13.stepZero', 'a step of 0 is refused with the reason and the drawing before it is gone', (await message()) === 'The step of the axis is not a nonzero number; type one or choose the element number.' && !(await planePresent()), 'the reason and no plot', { message: await message(), plot: await planePresent() });
        await typeInto('Axis step', '0.5');
        check('C14.stepZero', 'a step of 0.5 after it draws again', await planePresent(), 'a plot', await message());
        await typeInto('Axis start', 'abc');
        check('C13.startText', 'a start that is not a number is refused', (await message()) === 'The start of the axis is not a number; type one or choose the element number.', 'the reason', await message());
        await typeInto('Axis start', '10');
        check('C14.startText', 'a start of 10 after it draws again', await planePresent(), 'a plot', await message());
    });
    const axisArray = (length, make) => retrievalBody(WX, [[frameTime(0), Array.from({ length }, (_, k) => make(k))]]);
    const companionOpen = async (build) => {
        await open([W, WX], { axis: 'companion', axisPv: WX }, { route: jsonRoute((url) => decodeURIComponent(url.toString()).includes(`getData.json?pv=${WX}&`), build), noWait: true });
        await ready();
        await page.waitForTimeout(1500);
    };
    await group('C13 C14 companion axis', async () => {
        await companionOpen(() => axisArray(100, (k) => k));
        check('C13.axisLength', 'an axis array of another length is refused with both lengths and the drawing before it is gone', (await message()) === 'The axis array has 100 elements and the frame has 2048; an axis needs one value for each element.' && !(await planePresent()), 'both lengths', await message());
        await choose('Waveform axis', 'index');
        check('C14.axisLength', 'the element number after it draws again', await planePresent(), 'a plot', await message());
        await companionOpen(() => axisArray(2048, (k) => (k < 700 ? k : k - 2)));
        check('C13.axisDecreasing', 'an axis array that decreases is refused at its element', (await message()) === 'The axis array decreases at element 700; an axis must not decrease.', 'decreases at element 700', await message());
        await companionOpen(() => axisArray(2048, (k) => (k < 1000 ? k : 2 * k - 1000)));
        await choose('Waveform view', 'heatmap');
        check('C13.uneven', 'an axis that is not evenly spaced is refused for the heatmap', (await message()) === 'The axis is not evenly spaced, and the picture of time against element draws the elements evenly. Choose the element number or a typed step for this view.', 'the refusal', await message());
        await choose('Waveform view', 'array');
        check('C13.unevenArray', 'the same axis draws the array, which needs no even spacing', await planePresent(), 'a plot', await message());
    });
    await group('C13 C14 unequal lengths', async () => {
        const route = async (pg) => {
            await pg.route(new RegExp(`getData\\.json\\?pv=${W.replace(/:/g, '(%3A|:)')}&`), async (r) => {
                const real = await r.fetch();
                const body = await real.json();
                body[0].data[4].val = body[0].data[4].val.slice(0, 1000);
                await r.fulfill({ response: real, body: JSON.stringify(body) });
            });
        };
        await open([W], {}, { route });
        const n = await note();
        check('C13.lengthsNote', 'frames of unequal length are named in the note', / The frames have 2 different element counts \(2048, 1000\)\.$/.test(n), 'two counts named', n);
        await choose('Waveform view', 'heatmap');
        const heat = await message();
        check('C13.lengthsHeatmap', 'the heatmap of frames of unequal length is refused with the frame and the counts', heat === 'Frame 2 has 1000 elements and the first has 2048; the frames of one drawing need one length.', 'frame 2 has 1000 elements', heat);
        await choose('Waveform view', 'overlay');
        const overlay = await message();
        check('C13.lengthsOverlay', 'the overlay of frames of unequal length is refused', overlay === 'Frame 2 has 1000 elements and the first has 2048; the frames of one drawing need one length.', 'frame 2 has 1000 elements', overlay);
        await choose('Waveform view', 'array');
        check('C14.lengthsArray', 'the array view of one frame after it draws', await planePresent(), 'a plot', await message());
    });

    // ---- C15: a change leaves nothing of the earlier state.
    await group('C15 changes', async () => {
        await open([W, I], { view: 'values' });
        const beforeChange = await snap();
        await label('Waveform signal').selectOption(I);
        const atOnce = await page.evaluate(() => ({ table: document.querySelectorAll('#waveformHost table').length, note: document.querySelector('#waveformHost .wave-frame-note')?.textContent || '' }));
        await settle(beforeChange, 30000);
        await ready();
        const imageTable = await rows('Summary values of the frame');
        check('C15.signal', 'a change of signal clears the values of the wave at once and shows those of the image', atOnce.table === 0 && atOnce.note === '' && imageTable.Elements === '307200', { atOnce: { table: 0, note: '' }, elements: '307200' }, { atOnce, elements: imageTable.Elements });
        await open([W]);
        const fromText = iso(END - 300).slice(0, 23);
        const stored = await page.locator('#fromTime').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return el.value; }, fromText);
        if (stored === '' || !fromText.startsWith(stored)) throw new Error(`the From control kept '${stored}' for '${fromText}'`);
        await page.locator('#spanForm button[type=submit]').first().click();
        await page.waitForFunction(() => /Frame \d+ of 30,/.test(document.querySelector('#waveformHost .wave-frame-note')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
        const n = await note();
        check('C15.range', 'a change of range in the page reads the frames of the new range', noteIs(n, 30, 30, stamp(359)), `Frame 30 of 30, ${stamp(359)}`, n);
        await valuesView({ axis: 'typed', axisStart: '10', axisStep: '0.5', axisUnit: 'mm' });
        const typedMax = (await rows('Summary values of the frame')).Maximum;
        await choose('Waveform axis', 'index');
        const indexMax = (await rows('Summary values of the frame')).Maximum;
        check('C15.axis', 'a change of the axis back to the element number leaves no position of the earlier axis', /\(208\.500 mm\)/.test(typedMax) && /^\S+ V at element 397$/.test(indexMax), 'no parenthesis after the element', { typedMax, indexMax });
    });

    // ---- C3: the edges of the range.
    await group('C3 range edges', async () => {
        await open([W], {}, { from: END - 3595, to: END - 10 });
        const last = await note();
        check('C3.last', 'a frame at the end of the range is inside it', noteIs(last, 180, 180, stamp(359)), `Frame 180 of 180, ${stamp(359)}`, last);
        await open([W], { frame: iso(frameTime(1)) }, { from: END - 3595, to: END - 10 });
        const first = await note();
        check('C3.first', 'the frame before the start of the range is left out; the first is the next one', noteIs(first, 1, 180, stamp(1)), `Frame 1 of 180, ${stamp(1)}`, first);
    });

    // ---- C16, C17, C18: other arrays and the bounds.
    const elementsText = (n) => Number(n).toLocaleString('en-US');
    await group('C16 scalar and image', async () => {
        await open([N]);
        const storedType = typeinfo('normal').DBRType;
        const m = await message();
        check('C16.scalar', 'a scalar PV is refused with its stored type and nothing of the wave stays', m === `${N} is stored as ${storedType}, not as an array; the Waveform tab reads arrays. Use the Trend for a scalar.` && !(await planePresent()), `${N} is stored as ${storedType}, not as an array`, m);
        await open([I]);
        const n = await note();
        const per = Number(typeinfo('image').elementCount);
        const rate = Number(typeinfo('image').computedEventRate);
        const fits = Math.floor(2304000 / per);
        const step = Math.ceil(Math.ceil(rate * 3600) / fits);
        const served = Math.ceil(E.image.count / step);
        const prefix = `Frame ${served} of ${served}, ${stampOf(E.image.times[(served - 1) * step])}, ${per} elements. Showing one frame in ${step} (server step ${step}, page step 1).`;
        check('C16.image', 'the image is read as an array of 307200 elements, 3 frames, server step 9', n.startsWith(prefix) && n.includes(`${elementsText(served * per)} elements in ${served} frames`) && step === 9, prefix, n);
        check('C17.request', `the server was asked for nth_${step}(${I})`, requests.some((u) => u.includes(`pv=nth_${step}(${I})&`)), `nth_${step}(${I})`, requests.filter((u) => /getData/.test(u)));
        await open([I], { view: 'values' });
        const t = await rows('Summary values of the frame');
        const s = E.imageSummaries['18'];
        const bad = summaryDiff(t, s, stampOf(E.image.times[18]), 'count', per);
        check('C17.values', 'the summary values of image frame 18 equal NumPy, the maximum above 32767', bad.length === 0 && s.max > 32767, s, { table: t, differences: bad });
        await open([I]);
        const hovers = [];
        for (const element of [0, 153600, s.maxAt]) hovers.push({ element, tip: await hoverAt(await pxOfLinear(element, 0, per - 1)) });
        const named = hovers.map((h) => (h.tip ? number(h.tip.title) : NaN));
        const wanted = query({ op: 'imageAt', frame: 18, elements: named.filter(Number.isFinite) });
        const spread = Math.ceil(per / ((await planeOf()).svgWidth - 108)) + 1;
        const okHover = hovers.every((h, k) => h.tip && Number.isFinite(named[k]) && Math.abs(named[k] - h.element) <= spread && number(h.tip.rows[0]) === named[k] && near(number(h.tip.rows[1]), wanted[String(named[k])], 65535));
        check('C17.hover', 'the tooltip names an element of the image frame and its archived value, three places', okHover, hovers.map((h) => h.element), { hovers, wanted });
    });
    await group('C18 bounds', async () => {
        await open([I], {}, { from: END - 300, to: END });
        let n = await note();
        const per = 307200;
        const inside = E.image.times.filter((t) => t >= END - 300);
        const total = inside.length * per;
        const step = Math.ceil(total / 2304000);
        const kept = inside.filter((_, k) => k % step === 0);
        const imageNote = `Frame ${kept.length} of ${kept.length}, ${stampOf(kept[kept.length - 1])}, ${per} elements. Showing one frame in ${step} (server step 1, page step ${step}).`;
        check('C18.image', '10 image frames of 3,072,000 elements are thinned to 5 and the note names the bound', n.startsWith(imageNote) && n.includes(`the page reads at most 2,304,000 elements at a time; the frames read held ${elementsText(total)} elements in ${inside.length} frames`), imageNote, n);
        await open([F], {}, { from: END - 25, to: END });
        n = await note();
        const cameraPer = Number(typeinfo('frame').elementCount);
        const cameraFrames = [END - 20, END - 10];
        const cameraTotal = cameraFrames.length * cameraPer;
        const cameraStep = Math.ceil(cameraTotal / 2304000);
        const cameraNote = `Frame 1 of 1, ${stampOf(cameraFrames[0])}, ${cameraPer} elements. Showing one frame in ${cameraStep} (server step 1, page step ${cameraStep}).`;
        check('C18.camera', 'two camera frames of 4,608,000 elements are thinned to one and the note names the bound', n.startsWith(cameraNote) && n.includes(`the frames read held ${elementsText(cameraTotal)} elements in 2 frames`), cameraNote, n);
        const metaRoute = async (pg) => {
            await pg.route(/getMetadata\?pv=SR:GEN:WAVE$|getMetadata\?pv=SR%3AGEN%3AWAVE$/, async (r) => {
                const real = await r.fetch();
                const body = await real.json();
                body.elementCount = 2304001;
                await r.fulfill({ response: real, body: JSON.stringify(body) });
            });
        };
        await open([W], {}, { route: metaRoute });
        const refused = await message();
        const asked = requests.filter((u) => /getData\.json/.test(u) && u.includes(`pv=${W}&`));
        check('C18.refused', 'a frame of 2,304,001 elements is refused before any frames request, naming both numbers', refused === 'One frame of this array holds 2,304,001 elements, more than the 2,304,000 the page reads in one request to keep the browser responsive; the array cannot be read as frames.' && asked.length === 0, { message: 'both numbers', frameRequests: 0 }, { refused, asked });
        const limit = 2304000 * 20;
        const stopRoute = async (pg) => {
            await pg.route(new RegExp(`getData\\.json\\?pv=${W.replace(/:/g, '(%3A|:)')}&`), async (r) => { await r.fulfill({ status: 200, contentType: 'application/json', body: `[${' '.repeat(limit + 100000)}]` }); });
        };
        await open([W], {}, { route: stopRoute });
        const stopped = await message();
        const w = typeinfo('wave');
        const expectedFrames = Math.ceil(Number(w.computedEventRate) * 3600);
        const wantedStop = `The response passed ${(limit / 1048576).toFixed(0)} MB, more than 2,304,000 elements take, and was stopped to keep the browser responsive; choose a shorter range. The type information expected ${expectedFrames} frames of ${w.elementCount} elements.`;
        check('C18.stopped', 'a response beyond what 2,304,000 elements take is stopped, naming the bound', stopped === wantedStop, wantedStop, stopped);
        await open([W]);
        await label('About Waveform: how is an array read, and what do its numbers mean?').click();
        const card = await page.evaluate(() => document.getElementById('infoCard')?.textContent || '');
        check('C18.card', 'the (i) card states the bound and the three measured sizes', ['2,304,000', '737,280', '3,072,000', '4,608,000'].every((s) => card.includes(s)), ['2,304,000', '737,280', '3,072,000', '4,608,000'], card.slice(0, 400));
    });

    // ---- C4: a range without a frame.
    await group('C4 empty range', async () => {
        await open([W], {}, { from: END + 86400, to: END + 90000 });
        const m = await message();
        check('C4', 'a range without a frame says so and names the frame before it', m === `The selected range holds no frame of this array; the last frame before it is at ${stamp(359)}. Choose a range in which the array was stored.`, `last frame before it ${stamp(359)}`, m);
    });

    // ---- C19: the Distribution tab.
    await group('C19 distribution', async () => {
        await open([N, W, WX, I], {}, { address: `${addressOf([N, W, WX, I], { signal: W }, END - 3600, END, 'distribution')}&distribution%5Bsignal%5D=${encodeURIComponent(W)}`, noWait: true });
        await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: WAIT });
        await page.waitForTimeout(3000);
        const panel = await page.evaluate(() => document.getElementById('distributionPanel').innerText);
        const arrayRecords = requests.filter((u) => /\/data\/getData\.json/.test(u) && (u.includes(`pv=${W}&`) || u.includes(`pv=${WX}&`) || u.includes(`pv=${I}&`)));
        const scalar = requests.filter((u) => /\/data\/getData\.json/.test(u) && u.includes(`pv=${N}&`));
        check('C19.distribution', 'the Distribution tab says why the array has no result and asks for no records of it, the scalar asked', /the Distribution tab reads numeric scalars only/.test(panel) && arrayRecords.length === 0 && scalar.length >= 1, { says: 'the Distribution tab reads numeric scalars only', arrayRecords: 0, scalar: '1 or more' }, { panel, arrayRecords, scalar });
        const meta = requests.filter((u) => /getMetadata\?pv=SR:GEN:WAVE$/.test(u));
        check('C19.distributionMeta', 'the metadata of the wave is asked once on that page', meta.length === 1, 1, meta);
    });

    // ---- C22, C23: keyboard.
    await group('C22 keyboard', async () => {
        await open([W]);
        const shown = await page.evaluate(() => [...document.querySelectorAll('#waveformHost select, #waveformHost input, #waveformHost button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.disabled && getComputedStyle(e).visibility !== 'hidden'; })
            .map((e) => ({ label: e.getAttribute('aria-label') || e.textContent.trim(), top: Math.round(e.getBoundingClientRect().top / 8), left: e.getBoundingClientRect().left })).sort((a, b) => a.top - b.top || a.left - b.left).map((e) => e.label));
        await label('Waveform signal').focus();
        const reached = [await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim())];
        const styles = [];
        const focusOk = async () => page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return e.matches(':focus-visible') && ((s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none') ? null : { control: e.getAttribute('aria-label') || e.textContent.trim(), outline: s.outlineStyle, width: s.outlineWidth, shadow: s.boxShadow }; });
        for (let k = 0; k < shown.length - 1; k += 1) {
            await page.keyboard.press('Tab');
            reached.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()));
            const bad = await focusOk();
            if (bad) styles.push(bad);
        }
        const firstBad = await (async () => { await label('Waveform signal').focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); return focusOk(); })();
        if (firstBad) styles.push(firstBad);
        check('C22.order', 'Tab reaches the controls of the tab in the order they are shown', sameList(reached, shown), shown, reached);
        await open([W], { frame: iso(frameTime(100)) });
        await label('Previous frame').focus();
        await page.keyboard.press('Enter');
        await settle();
        let n = await note();
        check('C22.enter', 'Enter on Previous moves one frame back', noteIs(n, 50, 180, stamp(98)), `Frame 50 of 180, ${stamp(98)}`, n);
        await open([W], { frame: iso(frameTime(100)) });
        await label('Next frame').focus();
        await page.keyboard.press('Space');
        await settle();
        n = await note();
        check('C22.space', 'Space on Next moves one frame on', noteIs(n, 52, 180, stamp(102)), `Frame 52 of 180, ${stamp(102)}`, n);
        await open([W], { frame: iso(frameTime(100)) });
        await label('Frame of the range').focus();
        await page.keyboard.press('ArrowLeft');
        await settle();
        await page.keyboard.press('ArrowLeft');
        await settle();
        await page.keyboard.press('ArrowRight');
        await settle();
        n = await note();
        check('C22.arrows', 'two left arrows and one right arrow on the slider leave it one frame back', noteIs(n, 50, 180, stamp(98)), `Frame 50 of 180, ${stamp(98)}`, n);
        check('C22.focusVisible', 'every control reached by Tab shows where the focus is', styles.length === 0, { styles: [] }, { styles });
    });
    await group('C23 card', async () => {
        await open([W]);
        const infoLabel = 'About Waveform: how is an array read, and what do its numbers mean?';
        const cardOpen = () => page.evaluate(() => Boolean(document.getElementById('infoCard')));
        const active = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || '');
        await label(infoLabel).click();
        check('C23.open', 'a click on (i) opens the card', await cardOpen(), true, await cardOpen());
        await page.keyboard.press('Escape');
        check('C23.escape', 'Escape closes it and the focus returns to (i)', !(await cardOpen()) && (await active()) === infoLabel, { open: false, focus: infoLabel }, { open: await cardOpen(), focus: await active() });
        await page.keyboard.press('Enter');
        check('C23.enter', 'Enter on (i) opens it again', await cardOpen(), true, await cardOpen());
        await label(infoLabel).click();
        check('C23.click', 'a second click closes it', !(await cardOpen()), false, await cardOpen());
    });

    // ---- C20: no horizontal overflow at 320 px.
    await group('C20 narrow page', async () => {
        for (const [id, view] of [['C20.values', 'values'], ['C20.array', 'array'], ['C20.heatmap', 'heatmap'], ['C20.overlay', 'overlay']]) {
            await open([W], { view }, { viewport: { width: 320, height: 900 } });
            const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            await page.screenshot({ path: path.join(RUN_DIR, `c20-${view}-320.png`) });
            check(id, `no page-wide horizontal overflow at 320 px (${view})`, over <= 0, 0, over);
        }
    });

    // ---- C24: the zone of the page.
    await group('C24 zone', async () => {
        const zone = 'America/Los_Angeles';
        await open([W], {}, { zone });
        const n = await note();
        check('C24.note', `in ${zone} the note gives the frame time ${E.stampsLA[String(LAST)]}`, noteIs(n, 180, 180, E.stampsLA[String(LAST)]), E.stampsLA[String(LAST)], n);
        await goTo(`${E.stampsLA[String(11)].replace(' ', 'T').slice(0, 17)}${String(Number(E.stampsLA['11'].slice(17)) + 3).padStart(2, '0')}`);
        const t = await note();
        check('C24.typed', `a time typed in that zone reads frame 11 (${E.stampsLA['11']})`, noteIs(t, 7, 181, E.stampsLA['11']) && /read at the typed time/.test(t), `Frame 7 of 181, read at the typed time, ${E.stampsLA['11']}`, t);
    });

    check('C20.errors', 'no page error and no console error in the whole run', errors.length === 0, [], errors);
    await browser.close();
    const ran = new Set(results.map((r) => r.id));
    const missing = IDS.filter((id) => !ran.has(id));
    const failed = results.filter((r) => !r.pass).length;
    const verdict = failed ? 'Failed' : missing.length || incomplete.length ? 'Incomplete' : 'Passed';
    fs.writeFileSync(path.join(RUN_DIR, 'contract3-results.json'), JSON.stringify({ verdict, declared: IDS.length, ran: results.length, failed, missing, incomplete, errors, results }, null, 1));
    console.log(`declared ${IDS.length}, ran ${results.length}, failed ${failed}, not run ${missing.join(' ') || 'none'}, incomplete ${incomplete.length}`);
    console.log(`VERDICT ${verdict}`);
    process.exit(verdict === 'Passed' ? 0 : 1);
})();
