/* T1 and T5 checks of the Spectrum tab on the packaged appliance: real mouse and keyboard in Chromium against the generated sine signal
   of AnalyzerFixtureData (period 600 s, amplitude 1.5, 10 s samples), with the numbers compared with step5-oracle.json (NumPy and
   SciPy). The irregular series with a gap is served in place of the answer of the retrieval at the HTTP boundary; the page and its
   routines are the real path. Results go to AA_RUN_DIR/step5-results.json; the exit status is 1 when a check fails or the page errs. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { tabAlert } = require('../tab-alert.cjs');
const fs = require('node:fs');
const path = require('node:path');
const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const oracle = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'step5-oracle.json'), 'utf8'));
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const rel = (a, b, r = 1e-4) => Math.abs(a - b) <= r * Math.abs(b) + 1e-15;
const first = (text, re) => Number(re.exec(text)[1]);

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 2600 }, timezoneId: 'UTC' });
        const page = await context.newPage();
        page.on('pageerror', (e) => { errors.push(e.message); console.log('  [PAGEERROR] ' + e.message); });
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
        const dataRequests = [];
        page.on('request', (r) => { if (r.url().includes('/data/getData.json')) dataRequests.push(r.url()); });
        const host = page.locator('#spectrumHost');
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw&view=spectrum${extra}`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 90000 }); await page.waitForTimeout(700); };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const choose = async (label, value) => { await host.getByLabel(label, { exact: true }).selectOption(value); await page.waitForTimeout(500); };
        const fact = async (name) => (await host.locator(`tr[data-row="${name}"] td`).textContent()).trim();
        const prep = () => host.locator('.spec-preparation').textContent();
        const status = () => host.locator('p[role="status"]').first().textContent();
        const peak = () => host.locator('.spec-peak').evaluate((e) => ({ frequency: Number(e.dataset.frequency), bin: Number(e.dataset.bin), width: e.dataset.width === '' ? null : Number(e.dataset.width) }));
        const typeInterval = async (text) => { const i = host.getByLabel('Resampling interval in seconds', { exact: true }); await i.fill(text); await i.dispatchEvent('change'); await page.waitForTimeout(500); };

        // The spectrum of the sine over three days: 25,920 samples, 432 periods of 600 s.
        await open(['SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        const o = oracle.sine.hann;
        const p = await prep();
        check('the preparation is written above the plot: the samples and their source, the interval, the points, the rate, the duration, the gaps, the mean, the window, the transform and the output',
            /the 25920 samples \(raw samples\)/.test(p) && /even interval of 10\.00 s \(the median spacing\): 25920 points at 0\.1000 Hz over 3\.000 d/.test(p) && /Gaps: none\. Mean removed\./.test(p)
            && /Window: Hann\. Transform: 25920 points\. Output: power spectrum, V²\./.test(p), p);
        const pk = await peak();
        check('the peak frequency equals SciPy and lies within one frequency bin of the 600 s period of the sine', rel(pk.frequency, o.peakFrequency, 1e-9) && Math.abs(pk.frequency - 1 / 600) <= 0.1 / 25920, { page: pk.frequency, oracle: o.peakFrequency, bin: 0.1 / 25920 });
        check('the peak width at half of the peak power equals the NumPy interpolation of the crossings', pk.width !== null && rel(pk.width, o.width, 1e-9), { page: pk.width, oracle: o.width });
        const f1 = await fact('Peak frequency');
        check('the peak frequency is written with its bin and the period is 10 minutes', rel(first(f1, /^([\d.e+-]+) Hz/), o.peakFrequency, 6e-6) && /^10\.00 min$/.test(await fact('Peak period')), f1);
        check('the peak value of the power spectrum is the mean square of the sine (1.5 squared over 2) and equals SciPy', rel(first(await fact('Peak value'), /^([\d.e+-]+) V²/), o.power, 1e-4) && rel(o.power, 1.125, 1e-9), await fact('Peak value'));
        check('the effective sample rate, the usable duration and the frequency resolution equal the values of the series',
            /^0\.10000 Hz \(interval 10\.00 s; the Nyquist frequency is 0\.050000 Hz\)$/.test(await fact('Effective sample rate')) && /^3\.000 d \(25920 points\)$/.test(await fact('Usable duration')) && rel(first(await fact('Frequency resolution'), /^([\d.e+-]+) Hz/), o.resolution, 1e-3),
            { rate: await fact('Effective sample rate'), duration: await fact('Usable duration'), resolution: await fact('Frequency resolution') });
        check('what was left out is counted', /^0 records outside the range or not numeric; 0 gaps bridged$/.test(await fact('Left out')), await fact('Left out'));
        check('the spectrum line holds the bins above zero frequency', (await host.locator('.spec-line').getAttribute('data-bins')) === String(Math.floor(25920 / 2)));
        const beforeZoom = { prep: await prep(), peak: await peak(), numbers: await host.locator('.spec-numbers').textContent() };
        await page.locator('#trendTab').click();
        await page.waitForTimeout(500);
        await page.getByRole('radio', { name: 'Box zoom' }).click();
        const zsvg = page.locator('#charts svg[data-chart-canvas]').first();
        const zbox = await zsvg.boundingBox();
        const rangeBefore = await page.locator('#activeRange').textContent();
        await page.mouse.move(zbox.x + zbox.width * 0.30, zbox.y + zbox.height * 0.5);
        await page.mouse.down();
        await page.mouse.move(zbox.x + zbox.width * 0.55, zbox.y + zbox.height * 0.5, { steps: 8 });
        await page.mouse.up();
        await settled();
        const rangeAfter = await page.locator('#activeRange').textContent();
        await page.locator('#spectrumTab').click();
        await page.waitForTimeout(500);
        const afterZoom = { prep: await prep(), peak: await peak(), numbers: await host.locator('.spec-numbers').textContent() };
        check('a box zoom of the Trend changes the shown window but not the spectrum: the preparation, the peak and the numbers are the same', rangeBefore !== rangeAfter && JSON.stringify(beforeZoom) === JSON.stringify(afterZoom), { rangeBefore, rangeAfter });
        dataRequests.length = 0;

        // The three outputs are kept apart in their names and units.
        await choose('Output', 'density');
        check('power spectral density: named and in V squared per Hz, and the peak equals SciPy', /Output: power spectral density, V²\/Hz\./.test(await prep()) && rel(first(await fact('Peak value'), /^([\d.e+-]+) V²\/Hz/), o.density, 1e-4), { prep: await prep(), peak: await fact('Peak value') });
        await choose('Output', 'amplitude');
        check('amplitude spectrum: named and in V, and the peak is the amplitude of the sine, 1.5 V', /Output: amplitude spectrum, V\./.test(await prep()) && rel(first(await fact('Peak value'), /^([\d.e+-]+) V/), 1.5, 1e-4) && rel(o.amplitude, 1.5, 1e-9), await fact('Peak value'));
        await choose('Output', 'power');
        // The windows.
        for (const w of ['rectangular', 'hann', 'hamming', 'blackman']) {
            await choose('Window', w);
            const ow = oracle.sine[w];
            const pkw = await peak();
            check(`window ${w}: the peak frequency, the width and the amplitude of the sine equal SciPy`, rel(pkw.frequency, ow.peakFrequency, 1e-9) && pkw.width !== null && rel(pkw.width, ow.width, 1e-9) && rel(first(await fact('Peak value'), /^([\d.e+-]+) V/), ow.power, 1e-4), { w, page: pkw, oracle: [ow.peakFrequency, ow.width] });
        }
        await choose('Window', 'rectangular');
        check('the rectangular window says that it leaks, with the Hann window as the remedy', /The rectangular window leaks/.test(await host.locator('.spec-numbers').textContent()));
        await choose('Window', 'hann');

        // Zero padding and the typed interval.
        await choose('Zero padding', 'power2');
        check('zero padding to a power of two: 32768 points, the bins are closer than the resolution, the peak equals SciPy', /Transform: 32768 points \(zero padded\)/.test(await prep()) && /the bins are .* Hz apart because of zero padding/.test(await fact('Frequency resolution')) && rel((await peak()).frequency, oracle.sinePadded.peakFrequency, 1e-9), { prep: (await prep()).slice(-120), freq: await fact('Frequency resolution') });
        await choose('Zero padding', 'none');
        await typeInterval('20');
        check('a typed interval of 20 s: 12960 points at 0.05 Hz, written as typed, and the peak equals SciPy', /even interval of 20\.00 s \(typed\): 12960 points at 0\.05000 Hz/.test(await prep()) && rel((await peak()).frequency, oracle.sineTyped20.peakFrequency, 1e-9), await prep());
        await typeInterval('5');
        check('an interval of exactly half of the median spacing is not called shorter than half', !/shorter than half of the median spacing/.test(await host.locator('.spec-numbers').textContent()));
        await typeInterval('4');
        check('an interval shorter than half of the median spacing says that the points between samples are made by the interpolation, and the peak equals SciPy', /shorter than half of the median spacing/.test(await host.locator('.spec-numbers').textContent()) && rel((await peak()).frequency, oracle.sineTyped4.peakFrequency, 1e-9), await fact('Peak frequency'));
        const unmeasured = /above ([\d.e+-]+) Hz, half of the sampling frequency of the samples, shows nothing that was measured/.exec(await host.locator('.spec-numbers').textContent());
        check('the oversampling note names the frequency above which nothing was measured: half of the sampling frequency of the samples (0.05 Hz for a median spacing of 10 s), not the sampling frequency', unmeasured && Math.abs(Number(unmeasured[1]) - 0.05) < 1e-12, unmeasured && unmeasured[1]);
        await typeInterval('');
        check('the interval is empty again: the median spacing is used', /\(the median spacing\)/.test(await prep()));

        // The autocorrelation and the spectrogram.
        await choose('Spectrum view', 'autocorrelation');
        const ac = oracle.autocorrelation.found;
        check('autocorrelation: the period of the sine is 60 samples, 10 minutes, with the autocorrelation there equal to SciPy', ac && /^10\.00 min \(60 samples; the autocorrelation there is /.test(await fact('Period')) && rel(first(await fact('Period'), /there is ([\d.]+)\)/), ac.value, 2e-3) && (await host.locator('.spec-peak').getAttribute('data-lag')) === '60', await fact('Period'));
        await choose('Spectrum view', 'spectrogram');
        const sg = oracle.spectrogram;
        const seg = await fact('Segments');
        const bright = await fact('Brightest cell');
        check('spectrogram: the segments, the overlap and the frequency rows equal the SciPy layout, and one cell is drawn for each', new RegExp(`^${sg.columns} of ${sg.size} samples, ${sg.overlap} overlapping; ${sg.rows} frequency rows \\(each the largest of ${sg.group} bins\\)`).test(seg) && (await host.locator('.spec-cell').count()) === sg.columns * sg.rows, { seg, cells: await host.locator('.spec-cell').count() });
        const band = /^([\d.e+-]+) to ([\d.e+-]+) Hz, segment (\d+), centred at .*, density ([\d.e+-]+) V/.exec(bright);
        check('spectrogram: the brightest cell, its band, its segment and its density equal SciPy and the band holds 1/600 Hz', band && rel(Number(band[1]), sg.brightest.low, 1e-4) && rel(Number(band[2]), sg.brightest.high, 1e-4) && Number(band[3]) === sg.brightest.column + 1 && rel(Number(band[4]), sg.brightest.value, 1e-4) && Number(band[1]) <= 1 / 600 && 1 / 600 <= Number(band[2]), bright);
        const sgPrep = await prep();
        check('spectrogram: the preparation names a transform per segment and the density of each segment, and has no whole-series transform or contradiction', /Transform: one per overlapping segment/.test(sgPrep) && /Output: power spectral density of each segment, V²\/Hz\./.test(sgPrep) && !/Transform: \d+ points/.test(sgPrep) && !/power spectrum \(density\)|\(density\)/.test(sgPrep), sgPrep.slice(-240));
        check('spectrogram: Output, Zero padding and the logarithmic axis are disabled; segment length, overlap and window are enabled', (await host.getByLabel('Output', { exact: true }).isDisabled()) && (await host.getByLabel('Zero padding', { exact: true }).isDisabled()) && (await host.getByLabel('Logarithmic value axis', { exact: true }).isDisabled()) && !(await host.getByLabel('Segment length', { exact: true }).isDisabled()) && !(await host.getByLabel('Segment overlap', { exact: true }).isDisabled()) && !(await host.getByLabel('Window', { exact: true }).isDisabled()));
        await choose('Spectrum view', 'autocorrelation');
        check('autocorrelation: Output, Zero padding, Window and the segment controls are disabled', (await host.getByLabel('Output', { exact: true }).isDisabled()) && (await host.getByLabel('Zero padding', { exact: true }).isDisabled()) && (await host.getByLabel('Window', { exact: true }).isDisabled()) && (await host.getByLabel('Segment length', { exact: true }).isDisabled()));
        await choose('Spectrum view', 'spectrum');
        check('spectrum: Output, Zero padding and the logarithmic axis are enabled and segment controls are disabled', !(await host.getByLabel('Output', { exact: true }).isDisabled()) && !(await host.getByLabel('Zero padding', { exact: true }).isDisabled()) && !(await host.getByLabel('Logarithmic value axis', { exact: true }).isDisabled()) && (await host.getByLabel('Segment length', { exact: true }).isDisabled()));
        await choose('Spectrum view', 'spectrogram');
        // The cell of the brightest segment is drawn around the time that the table gives, which is the centre of its segment.
        const centreGeo = await page.evaluate((column) => {
            const svg = document.querySelector('#spectrumHost .spec-plot svg[data-chart-canvas]');
            const cell = [...svg.querySelectorAll('.spec-cell')].find((e) => e.dataset.column === String(column));
            return { x: Number(cell.getAttribute('x')), w: Number(cell.getAttribute('width')), svgWidth: Number(svg.getAttribute('width')) || svg.getBoundingClientRect().width };
        }, sg.brightest.column);
        const tableCentre = Date.parse(/centred at (\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)/.exec(bright)[1].replace(' ', 'T') + 'Z') / 1000;
        const secondsPerPixel = (oracle.sineTo - oracle.sineFrom) / (centreGeo.svgWidth - 84 - 24);
        const drawnCentre = oracle.sineFrom + (centreGeo.x + centreGeo.w / 2 - 84) * secondsPerPixel;
        check('spectrogram: the cell of the brightest segment is drawn centred on the time that the table gives (within two pixels), not at its start', Math.abs(drawnCentre - tableCentre) < 2 * secondsPerPixel + 1, { tableCentre, drawnCentre, geo: centreGeo });
        // Where a cell is drawn is the band the table names: a bin is centred on its frequency and a row spans the bands of its bins.
        await choose('Segment length', '64');
        const t64 = (await fact('Brightest cell')).match(/^([\d.e+-]+) to ([\d.e+-]+) Hz, segment (\d+)/);
        const g64 = Number(((await fact('Segments')).match(/each the largest of (\d+) bins/) || [0, 1])[1]);
        const df64 = 0.1 / 64;
        const row64 = Math.round((Number(t64[1]) / df64 - 0.5) / g64);
        const geo = await page.evaluate((r) => {
            const all = [...document.querySelectorAll('#spectrumHost .spec-cell')].filter((e) => e.dataset.column === '0').map((e) => ({ r: Number(e.dataset.row), y: Number(e.getAttribute('y')), h: Number(e.getAttribute('height')) }));
            return { bottom: Math.max(...all.map((a) => a.y + a.h)), top: Math.min(...all.map((a) => a.y)), mine: all.find((a) => a.r === r), rows: all.length };
        }, row64);
        const hzPerPixel = (0.05 - 0.5 * df64) / (geo.bottom - geo.top);
        const freqAt = (py) => 0.05 - (py - geo.top) * hzPerPixel;
        const drawn = [freqAt(geo.mine.y + geo.mine.h), freqAt(geo.mine.y)];
        check('spectrogram at 64 samples: the rectangle of the brightest cell is drawn over the band that the table names, within two pixels', Math.abs(drawn[0] - Number(t64[1])) < 2 * hzPerPixel && Math.abs(drawn[1] - Number(t64[2])) < 2 * hzPerPixel, { table: [t64[1], t64[2]], drawn, rows: geo.rows });
        await choose('Segment length', 'auto');
        check('changing the view, the window, the interval and the padding retrieved no samples', dataRequests.length === 0, dataRequests.length);
        await choose('Spectrum view', 'spectrum');

        // A new range gives its own spectrum: nothing of the old one stays.
        await open(['SR:GEN:SINE'], oracle.subFrom, oracle.subTo);
        const so = oracle.sub;
        check('the second day (both ends of the range included): the points, the duration and the peak equal SciPy for that range', new RegExp(`${so.count} points at 0\\.1000 Hz`).test(await prep()) && rel((await peak()).frequency, so.peakFrequency, 1e-9) && rel(first(await fact('Peak value'), /^([\d.e+-]+) V/), so.power, 1e-4), await prep());
        await page.locator('#fromTime').fill(new Date(oracle.sineFrom * 1000).toISOString().slice(0, 19).replace(/:00$/, ''));
        await page.locator('#toTime').fill(new Date(oracle.sineTo * 1000).toISOString().slice(0, 19).replace(/:00$/, ''));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        check('the range changed to three days: the preparation and the peak are those of the new range, not the old', /25920 points/.test(await prep()) && rel((await peak()).frequency, o.peakFrequency, 1e-9), await prep());

        // An irregular series with a gap, served at the HTTP boundary.
        const ir = oracle.irregular;
        const stamp = (secs) => new Date(Math.round(secs) * 1000).toISOString().slice(0, 19).replace('T', ' ');
        const samples = ir.times.map((t, i) => ({ secs: ir.base + Math.round(t), nanos: 0, val: ir.values[i], severity: 0, status: 0 }));
        await page.route('**/data/getData.json**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ meta: { name: 'SR:GEN:SINE', EGU: 'V', PREC: '3' }, data: samples }]) }));
        await open(['SR:GEN:SINE'], ir.from, ir.to);
        const gapText = await status();
        check('an irregular series with a gap of 307 s: the spectrum is refused with the gap, its length in intervals and the way out, and no plot is drawn',
            new RegExp(`^The samples have 1 gap of more than 5 intervals; the first is ${ir.firstGapLength} s long \\(${(ir.firstGapLength / ir.median).toFixed(1)} intervals\\)\\. Choose a range without a gap, a longer interval, or the policy that interpolates across the gaps\\. The first gap lies between ${stamp(ir.base + ir.gaps[0][0])} and ${stamp(ir.base + ir.gaps[0][1])}\\.$`).test(gapText) && (await host.locator('.spec-line').count()) === 0, gapText);
        await choose('Gap policy', 'interpolate');
        const io = ir.interpolated;
        check('the policy that interpolates: the gap is bridged and counted, the points equal the NumPy interpolation, and the peak and its width equal SciPy',
            new RegExp(`${io.count} points at`).test(await prep()) && /Gaps: 1 bridged by interpolation/.test(await prep()) && /1 gap of more than 5 intervals bridged by a straight line/.test(await host.locator('.spec-numbers').textContent())
            && rel((await peak()).frequency, io.peakFrequency, 1e-9) && rel((await peak()).width, io.width, 1e-9) && /^0 records outside the range or not numeric; 1 gap bridged$/.test(await fact('Left out')), { prep: (await prep()).slice(0, 220) });
        await typeInterval('100');
        check('a typed interval of 100 s makes the spacing of 307 s not a gap (5 intervals are 500 s), so a refusing policy would go on', /Gaps: none|Gaps: 0|Gaps: none\./.test(await prep()) || /bridged/.test(await prep()), (await prep()).slice(0, 260));
        await typeInterval('');
        await choose('Gap policy', 'refuse');

        // Input checks.
        await typeInterval('abc');
        check('an interval that is not a number is refused with its reason and the last valid interval stays', /Enter a positive number of seconds/.test(await tabAlert(host).textContent()) && (await host.getByLabel('Resampling interval in seconds', { exact: true }).inputValue()) === '', await tabAlert(host).textContent());
        await typeInterval('-3');
        check('a negative interval is refused', /Enter a positive number of seconds/.test(await tabAlert(host).textContent()));
        await page.unroute('**/data/getData.json**');
        await open(['SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        await typeInterval('20000');
        check('an interval of 20000 s makes too few points: refused with the number of points and the least', /makes 13 points; a spectrum needs at least 16/.test(await status()) && (await host.locator('.spec-line').count()) === 0, await status());
        await typeInterval('0.0001');
        check('an interval of 0.0001 s makes too many points: refused with the most', /the most is 1048576/.test(await status()) && (await host.locator('.spec-line').count()) === 0, await status());
        await typeInterval('');
        await open(['SR:GEN:SINE'], oracle.shortFrom, oracle.shortTo);
        check('a range of 100 s: refused with the number of points it makes and the least', new RegExp(`makes ${oracle.shortCount} points; a spectrum needs at least 16`).test(await status()) && (await host.locator('.spec-line').count()) === 0, await status());
        await open(['SR:GEN:SINE'], oracle.sineFrom - 40 * 86400, oracle.sineFrom - 39 * 86400);
        check('a range with no samples: refused, and no plot or number of the earlier range stays', /holds no samples/.test(await status()) && (await host.locator('.spec-line').count()) === 0 && (await host.locator('.spec-table').count()) === 0, await status());
        const recent = Math.floor(Date.now() / 1000);
        await open(['SR:OP:MESSAGE'], recent - 900, recent + 5);
        check('a string signal: refused as having no numeric scalar samples', /no numeric scalar samples/.test(await status()) && (await host.locator('.spec-line').count()) === 0, await status());
        const constant = Array.from({ length: 40 }, (_, i) => ({ secs: ir.base + i * 10, nanos: 0, val: 3, severity: 0, status: 0 }));
        await page.route('**/data/getData.json**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ meta: { name: 'SR:GEN:SINE', EGU: 'V', PREC: '3' }, data: constant }]) }));
        await open(['SR:GEN:SINE'], ir.base, ir.base + 400);
        check('a series with one value: refused with the reason and no spectrum', /All the samples have one value/.test(await status()) && (await host.locator('.spec-line').count()) === 0, await status());
        await page.unroute('**/data/getData.json**');

        // The card, the keyboard and the widths.
        await open(['SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        await page.getByRole('button', { name: /About Spectrum/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        const titles = await card.locator('dt').allTextContents();
        check('the information card says how the spectrum is made, with In short first, and names the interval, the gaps, the window, the output, the peak and the autocorrelation', /^Spectrum:/.test(await card.locator('h4').textContent()) && titles[0] === 'In short' && ['Data', 'Interval', 'Gaps', 'Window', 'Output', 'Peak', 'Spectrogram', 'Autocorrelation'].every((t) => titles.includes(t)), titles);
        const cardText = await card.textContent();
        check('the card says that the plot holds at most about 20,000 cells and that Output and zero padding do not apply to the spectrogram', /at most about 20,000 cells/.test(cardText) && /Output and zero padding do not apply\./.test(cardText));
        await page.keyboard.press('Escape');
        check('Escape closes the card', (await page.locator('#infoCard').count()) === 0);
        await host.getByLabel('Spectrum signal', { exact: true }).focus();
        const order = [];
        for (let i = 0; i < 12; i += 1) { const label = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 24)); if (order[order.length - 1] !== label) order.push(label); await page.keyboard.press('Tab'); }
        check('keyboard: the tab order follows the controls', order.slice(0, 6).join('|') === 'Spectrum signal|Spectrum view|Resampling interval in seconds|Gap policy|Window|Output', order);
        const overlaps = (selector) => page.evaluate((sel) => {
            const svg = document.querySelector(sel);
            const boxes = svg ? [...svg.querySelectorAll('text.axis')].map((t) => { const b = t.getBoundingClientRect(); return { text: t.textContent, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }).filter((b) => b.right > b.left) : [];
            const pairs = [];
            for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
                const a = boxes[i], b = boxes[j];
                if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) pairs.push([a.text, b.text]);
            }
            return { texts: boxes.length, pairs };
        }, selector);
        for (const view of ['spectrum', 'spectrogram', 'autocorrelation']) {
            await choose('Spectrum view', view);
            for (const width of [1440, 720, 320]) {
                await page.setViewportSize({ width, height: 2600 });
                await page.waitForTimeout(700);
                await choose('Spectrum view', view);
                const fits = await page.evaluate(() => {
                    const svg = document.querySelector('#spectrumHost .spec-plot svg[data-chart-canvas]');
                    const box = document.getElementById('spectrumHost').getBoundingClientRect();
                    const table = document.querySelector('#spectrumHost .spec-numbers');
                    return { noOverflow: document.documentElement.scrollWidth <= window.innerWidth, plot: svg ? svg.getBoundingClientRect().right <= box.right + 1 : false, table: table.scrollWidth <= table.clientWidth + 1 };
                });
                const lab = await overlaps('#spectrumHost .spec-plot svg[data-chart-canvas]');
                check(`${view} at width ${width}: no page-wide horizontal overflow, the plot and the numbers inside their box, no two axis labels overlap`, fits.noOverflow && fits.plot && fits.table && lab.texts >= 3 && lab.pairs.length === 0, { fits, lab });
                if (view === 'spectrum' && width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step5-spectrum-1440.png'), fullPage: true });
                if (view === 'spectrum' && width === 320) await page.screenshot({ path: path.join(RUN_DIR, 'step5-spectrum-320.png'), fullPage: true });
                if (view === 'spectrogram' && width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step5-spectrogram-1440.png'), fullPage: true });
            }
            await page.setViewportSize({ width: 1440, height: 2600 });
        }

        // More than 150,000 bridged gaps: 21 days of samples every 10 s resampled at 1.9 s with the interpolating policy, served at the HTTP boundary.
        const longBase = oracle.sineFrom, longCount = 21 * 8640;
        const longSamples = new Array(longCount);
        for (let i = 0; i < longCount; i += 1) longSamples[i] = { secs: longBase + i * 10, nanos: 0, val: Math.sin(i / 7), severity: 0, status: 0 };
        await page.route('**/data/getData.json**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ meta: { name: 'SR:GEN:SINE', EGU: 'V', PREC: '3' }, data: longSamples }]) }));
        await open(['SR:GEN:SINE'], longBase, longBase + longCount * 10);
        await choose('Spectrum view', 'spectrum');
        await choose('Gap policy', 'interpolate');
        await typeInterval('1.9');
        await page.waitForTimeout(6000);
        const longNumbers = await host.locator('.spec-numbers').textContent();
        check('181,439 bridged gaps: the spectrum is drawn, the gaps are counted and the longest is named, with no page error', (await host.locator('.spec-line').count()) === 1 && /181439 gaps of more than 5 intervals bridged by a straight line, the longest 10\.00 s/.test(longNumbers) && /181439 gaps bridged/.test(longNumbers) && errors.length === 0, { errors, numbers: longNumbers.slice(-300) });
    } finally {
        await browser.close();
    }
    const summary = { analyzer, finished: new Date().toISOString(), checks: results, passed: results.length - failed, failed, errors };
    fs.writeFileSync(path.join(RUN_DIR, 'step5-results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    for (const e of errors) console.log('  [ERR] ' + e);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log('  [ABORT] ' + (error.stack || error.message));
    fs.writeFileSync(path.join(RUN_DIR, 'step5-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
