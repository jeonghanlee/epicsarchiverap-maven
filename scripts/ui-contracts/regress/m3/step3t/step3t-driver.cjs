/* T1 and T5 checks of the Trend additions (rate of change, slow trend, limits, threshold) on the packaged appliance: real mouse and
   keyboard in Chromium against the generated signals of AnalyzerFixtureData, with the numbers compared with step3t-oracle.json
   (NumPy and SciPy over the same samples). Results go to AA_RUN_DIR/step3t-results.json; the exit status is 1 when a check fails
   or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { tabAlert } = require('../tab-alert.cjs');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const oracle = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'step3t-oracle.json'), 'utf8'));
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 500)}`);
};
const iso = (secs) => new Date(secs * 1000).toISOString();
const relClose = (a, b, rel = 1e-9, floor = 1e-15) => Math.abs(a - b) <= rel * Math.abs(b) + floor;
const numberOf = (text) => Number(/[-+]?\d+\.?\d*(?:e[-+]?\d+)?/i.exec(text.replace('−', '-'))[0]);
// A shown number against the exact one: within half a unit of its last shown digit (a relative 0.6 percent for the exponent form).
const closeText = (text, expected) => {
    const clean = text.replace('−', '-').trim().split(' ')[0];
    const exponent = /e[-+]?\d+/i.test(clean);
    const decimals = (/^[-+]?\d+\.(\d+)/.exec(clean) || [, ''])[1].length;
    const tolerance = exponent ? Math.abs(expected) * 6e-3 : 0.5 * 10 ** -decimals + 1e-9 * Math.abs(expected);
    return Math.abs(Number(clean) - expected) <= tolerance;
};

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version() };
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1800 }, timezoneId: 'America/Los_Angeles' });
        const page = await context.newPage();
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error' && !/404|Failed to load resource/.test(message.text())) errors.push('console: ' + message.text()); });
        const dataRequests = [];
        const metadataRequests = [];
        page.on('request', (request) => {
            if (request.url().includes('/data/getData.json')) dataRequests.push(request.url());
            if (request.url().includes('/bpl/getMetadata')) metadataRequests.push(request.url());
        });
        const host = page.locator('#trendTools2');
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((pv) => `pv=${encodeURIComponent(pv)}`).join('&')}&from=${new Date(from * 1000).toISOString()}&to=${new Date(to * 1000).toISOString()}&interval=raw${extra}`;
        const settled = async () => {
            await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 90000 });
            await page.waitForTimeout(600);
        };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const toggle = async (label, on = true) => {
            const box = host.getByLabel(label, { exact: true });
            if ((await box.isChecked()) !== on) await box.setChecked(on);
            await page.waitForTimeout(500);
        };
        const rows = () => host.locator('.trend-table tbody tr').evaluateAll((trs) => trs.map((tr) => {
            const cells = [...tr.children].map((c) => c.textContent);
            return { field: tr.dataset.field, name: cells[0], value: cells[2], side: cells[3], time: cells[4], share: cells[5] };
        }));
        const lines = () => page.locator('#charts svg[data-chart-canvas] .trend-level').evaluateAll((els) => els.map((e) => ({ field: e.dataset.field, value: Number(e.dataset.value), y: Number(e.getAttribute('y1')) })));
        const notes = () => host.locator('.trend-note').allTextContents();
        const status = () => host.locator('p[role="status"]').textContent();
        const fitLine = () => page.locator('#charts svg[data-chart-canvas] .trend-fit').evaluateAll((els) => els.map((e) => ({ slope: Number(e.dataset.slope), intercept: Number(e.dataset.intercept) })));
        const ratePath = () => host.locator('.trend-rate').evaluateAll((els) => els.map((e) => ({ count: Number(e.dataset.count), min: Number(e.dataset.min), max: Number(e.dataset.max) })));
        const typeThreshold = async (text, side) => {
            const input = host.getByLabel('Threshold value', { exact: true });
            await input.fill(text);
            await input.dispatchEvent('change');
            if (side) await host.getByLabel('Threshold side', { exact: true }).selectOption(side);
            await page.waitForTimeout(500);
        };
        const rowAgrees = (row, expected, valueText) => row && row.time === expected.text && row.share === expected.share && (valueText === undefined || closeText(row.value, valueText));
        const fitFrom = (text) => {
            const m = /Slow trend of (\S+): (\S+) V\/h \((\S+) V\/day\), standard error (\S+) V\/h, r squared ([\d.]+), from (\d+) samples/.exec(text);
            return m ? { name: m[1], perHour: m[2], perDay: m[3], error: m[4], r2: Number(m[5]), n: Number(m[6]) } : null;
        };
        const fitAgrees = (shown, expected) => shown && closeText(shown.perHour, expected.perHour) && closeText(shown.perDay, expected.perDay) && closeText(shown.error, expected.errorPerHour)
            && Math.abs(shown.r2 - expected.rSquared) <= 6e-5 && shown.n === expected.n;
        const wait = (ms) => page.waitForTimeout(ms);

        // The limits of the generated normal signal, read from getMetadata, with the time beyond each.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        check('before any tool is chosen the page says what to choose and draws no line', /Choose a rate of change/.test(await status()) && (await lines()).length === 0 && (await rows()).length === 0);
        await toggle('Limits');
        const limitRows = await rows();
        const expectedOrder = ['HIHI', 'HIGH', 'LOW', 'LOLO', 'LOPR', 'HOPR'];
        const expectedValues = { HIHI: 16, HIGH: 14, LOW: 6, LOLO: 4, LOPR: 0, HOPR: 20 };
        check('limits: the six limits of the PV are listed in order with their values', JSON.stringify(limitRows.map((r) => r.field)) === JSON.stringify(expectedOrder)
            && limitRows.every((r) => closeText(r.value, expectedValues[r.field])), limitRows.map((r) => [r.field, r.value]));
        check('limits: the time beyond each equals the NumPy clipped sum, as text and as a share',
            limitRows.every((r) => rowAgrees(r, oracle.normalLimits[r.field])), { shown: limitRows.map((r) => [r.field, r.time, r.share]), expected: Object.entries(oracle.normalLimits).map(([k, v]) => [k, v.text, v.share]) });
        const drawn = await lines();
        check('limits: a line of each limit is drawn at its value, higher values higher on the chart', drawn.length === 6 && drawn.every((l) => l.value === expectedValues[l.field])
            && [...drawn].sort((a, b) => a.value - b.value).every((l, i, all) => i === 0 || l.y < all[i - 1].y), drawn);
        const observedNote = (await notes()).join(' ');
        check('limits: the observed time and the window are stated', /Observed time: 6 d 23 h|Observed time: 7 d/.test(observedNote) && /Window 2026-/.test(observedNote), observedNote.slice(0, 300));
        check('limits: the metadata was asked once', metadataRequests.length === 1, metadataRequests.length);

        // The threshold typed by the user.
        dataRequests.length = 0;
        await typeThreshold('11', 'above');
        let thresholdRow = (await rows()).find((r) => r.field === 'threshold');
        check('threshold 11 above: the time beyond equals the NumPy value', rowAgrees(thresholdRow, oracle.normalThreshold.above11, 11), { thresholdRow, expected: oracle.normalThreshold.above11 });
        check('threshold: a line is drawn at the typed value', (await lines()).some((l) => l.field === 'threshold' && l.value === 11));
        await typeThreshold('9', 'below');
        thresholdRow = (await rows()).find((r) => r.field === 'threshold');
        check('threshold 9 below: the time beyond equals the NumPy value', rowAgrees(thresholdRow, oracle.normalThreshold.below9, 9) && thresholdRow.side === 'below', { thresholdRow, expected: oracle.normalThreshold.below9 });
        await typeThreshold('10', 'above');
        thresholdRow = (await rows()).find((r) => r.field === 'threshold');
        check('threshold 10 above: the time beyond equals the NumPy value', rowAgrees(thresholdRow, oracle.normalThreshold.above10, 10), { thresholdRow, expected: oracle.normalThreshold.above10 });
        const bad = host.getByLabel('Threshold value', { exact: true });
        await bad.fill('abc');
        await bad.dispatchEvent('change');
        await wait(300);
        check('threshold "abc" is refused with its reason and the last valid value stays', /Enter a finite number/.test(await tabAlert(host).textContent()) && (await bad.inputValue()) === '10'
            && (await lines()).some((l) => l.field === 'threshold' && l.value === 10));
        await typeThreshold('');
        check('an empty threshold removes its row and its line', !(await rows()).some((r) => r.field === 'threshold') && !(await lines()).some((l) => l.field === 'threshold') && (await tabAlert(host).textContent()) === '');
        check('changing the threshold and the limits retrieved no samples again', dataRequests.length === 0, dataRequests.length);

        // The slow trend.
        await toggle('Limits', false);
        check('limits off: no limit line and no row', (await lines()).length === 0 && (await rows()).length === 0);
        await toggle('Slow trend');
        const shown = fitFrom((await notes()).join(' '));
        check('slow trend: the slope per hour and per day, its error, r squared and the count equal SciPy linregress', fitAgrees(shown, oracle.normalFit), { shown, expected: oracle.normalFit });
        const fl = await fitLine();
        check('slow trend: one line is drawn with the slope and the intercept of SciPy', fl.length === 1 && relClose(fl[0].slope, oracle.normalFit.slope, 1e-9, 1e-15) && relClose(fl[0].intercept, oracle.normalFit.intercept, 1e-9, 1e-12), { fl, expected: oracle.normalFit });
        check('slow trend of a normal sample with no trend: r squared is near zero and the slope within four standard errors of zero', oracle.normalFit.rSquared < 0.01 && Math.abs(oracle.normalFit.slope) <= 4 * oracle.normalFit.slopeError);

        // A window inside the data: the tools follow the window.
        await open(['SR:GEN:NORMAL'], oracle.subFrom, oracle.subTo);
        await toggle('Slow trend');
        await typeThreshold('11', 'above');
        const subShown = fitFrom((await notes()).join(' '));
        check('a sub-window: the slow trend equals SciPy over the samples of that window', fitAgrees(subShown, oracle.subFit), { subShown, expected: oracle.subFit });
        const subRow = (await rows()).find((r) => r.field === 'threshold');
        check('a sub-window: the time beyond a threshold equals the NumPy value of that window', rowAgrees(subRow, oracle.subThreshold, 11), { subRow, expected: oracle.subThreshold });

        // The rate of change and the limits of the sine, whose period and amplitude are known.
        await open(['SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        await toggle('Rate of change');
        const rate = (await ratePath())[0];
        check('rate of change: its count, minimum and maximum equal the NumPy differences over the time steps', rate && rate.count === oracle.sineRates.count && relClose(rate.min, oracle.sineRates.min, 1e-9, 1e-15) && relClose(rate.max, oracle.sineRates.max, 1e-9, 1e-15), { rate, expected: oracle.sineRates });
        const omega = 1.5 * 2 * Math.PI / 600;
        check('rate of change of the known sine: the largest rate is amplitude times angular frequency within 0.5 percent', rate && Math.abs(rate.max - omega) <= 0.005 * omega && Math.abs(rate.min + omega) <= 0.005 * omega, { max: rate && rate.max, omega });
        const plotBox = await host.locator('.trend-rate-plot svg[data-chart-canvas]').boundingBox();
        await page.mouse.move(plotBox.x + plotBox.width * 0.5, plotBox.y + plotBox.height * 0.5);
        await wait(300);
        check('rate of change: the hover names the rate with its unit', /Rate of change: .* V\/s/.test(await page.locator('.trend-rate-plot').innerText()) || /Rate of change: .* V\/s/.test(await page.locator('body').innerText()));
        check('rate of change: the plot says the unit per second', /V\/s/.test(await host.locator('.trend-rate-plot').innerText()));
        await toggle('Limits');
        const sineRows = await rows();
        const sineOrder = sineRows.map((r) => r.field);
        check('the sine has the limits it was given and only those: HIGH, LOW and a display range', JSON.stringify(sineOrder) === JSON.stringify(['HIGH', 'LOW', 'LOPR', 'HOPR']), sineOrder);
        check('the sine: the time beyond each limit equals the NumPy value', sineRows.every((r) => rowAgrees(r, oracle.sineLimits[r.field])), { sineRows, expected: oracle.sineLimits });
        await toggle('Slow trend');
        const sineShown = fitFrom((await notes()).join(' '));
        check('the sine: the slow trend equals SciPy (a sine over whole periods has almost no slope)', fitAgrees(sineShown, oracle.sineFit) && oracle.sineFit.rSquared < 1e-3, { sineShown, expected: oracle.sineFit });
        await open(['SR:GEN:PATTERN'], oracle.patternFrom, oracle.patternTo);
        await toggle('Limits');
        const patternRows = await rows();
        check('the pattern signal has a display range only: two rows equal to the NumPy values', JSON.stringify(patternRows.map((r) => r.field)) === JSON.stringify(['LOPR', 'HOPR']) && patternRows.every((r) => rowAgrees(r, oracle.patternLimits[r.field])), { patternRows, expected: oracle.patternLimits });

        // A PV with part of its limits, and a PV with none, on recent samples.
        const nowSecs = Math.floor(Date.now() / 1000);
        await open(['SR:BEAM:CURRENT'], nowSecs - 150, nowSecs + 5);
        await toggle('Limits');
        const beamRows = await rows();
        check('beam current: only the two lower limits it has, and no display range', JSON.stringify(beamRows.map((r) => r.field)) === JSON.stringify(['LOW', 'LOLO']) && closeText(beamRows[0].value, 490) && closeText(beamRows[1].value, 450), beamRows);
        await open(['SR:BPM:01:X'], nowSecs - 150, nowSecs + 5);
        await toggle('Limits');
        const noneText = (await notes()).join(' ');
        check('a PV with no limits: the tool says so and draws none', /This PV has no limits set/.test(noneText) && (await lines()).length === 0 && (await rows()).length === 0, noneText.slice(0, 200));

        // Input checks (T5): too few samples, no samples, a string signal, nothing chosen.
        await open(['SR:GEN:SINE'], oracle.tinyFrom, oracle.tinyTo1);
        await toggle('Slow trend');
        await toggle('Rate of change');
        const t1 = (await notes()).join(' ');
        check('one sample: the slow trend is refused with its reason, the rate too, and no line or plot is drawn', /at least 3 samples/.test(t1) && /at least 2 samples/.test(await host.locator('.trend-rate-plot').innerText())
            && (await fitLine()).length === 0 && (await ratePath()).length === 0, { t1 });
        await open(['SR:GEN:SINE'], oracle.tinyFrom, oracle.tinyTo2);
        await toggle('Slow trend');
        await toggle('Rate of change');
        check('two samples: the slow trend is still refused and the rate gives one value', /at least 3 samples/.test((await notes()).join(' ')) && (await fitLine()).length === 0 && (await ratePath())[0]?.count === 1);
        await open(['SR:GEN:SINE'], oracle.sineFrom - 40 * 86400, oracle.sineFrom - 39 * 86400);
        await toggle('Slow trend');
        await toggle('Limits');
        check('a window with no samples: the page says so and shows no line, no row and no plot', /holds no samples/.test(await status()) && (await lines()).length === 0 && (await rows()).length === 0 && (await ratePath()).length === 0, await status());
        await open(['SR:OP:MESSAGE'], oracle.sineFrom, oracle.sineTo);
        await toggle('Slow trend');
        check('a string signal: refused with a reason and no line or number', /no numeric scalar samples|holds no samples/.test(await status()) && (await fitLine()).length === 0 && (await notes()).length === 0, await status());

        // Two signals: the control chooses the signal.
        await open(['SR:GEN:NORMAL', 'SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        await toggle('Slow trend');
        await host.getByLabel('Trend tools signal', { exact: true }).selectOption('SR:GEN:SINE');
        await wait(500);
        check('two signals: the control chooses the signal and the numbers are those of that signal', /Slow trend of SR:GEN:SINE:/.test((await notes()).join(' ')));
        await host.getByLabel('Trend tools signal', { exact: true }).selectOption('SR:GEN:NORMAL');
        await wait(500);
        check('two signals: choosing the other signal gives its own numbers', /Slow trend of SR:GEN:NORMAL:/.test((await notes()).join(' ')));

        // The findings of the third-person review of step 3: the dataset is named, text typed survives a render, a hidden signal
        // shows no line, and a failed request for the limits is asked again.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await toggle('Limits');
        const rawDataset = await host.locator('.trend-dataset').textContent();
        check('raw samples: the dataset line names the raw samples and carries no warning about means', /60480 samples \(raw samples\)/.test(rawDataset) && !/means/.test(rawDataset), rawDataset);
        await page.goto(`${analyzer}?pv=SR%3AGEN%3ANORMAL&from=${iso(oracle.normalFrom)}&to=${iso(oracle.normalTo)}`);
        await settled();
        await toggle('Limits');
        const meansDataset = await host.locator('.trend-dataset').textContent();
        const meanRows = await rows();
        check('the default interval: the dataset line names the means over 864 s and warns that a short excursion is not seen, and says how to count the stored samples',
            /means over 864 s/.test(meansDataset) && /not seen/.test(meansDataset) && /lower or higher/.test(meansDataset) && /Choose Raw samples under Options, Interval/.test(meansDataset), meansDataset);
        check('the default interval: the means never reach the limits that the raw samples do, which is what the warning is for', meanRows.find((r) => r.field === 'HIGH')?.time === '0 s' && oracle.normalLimits.HIGH.beyond > 0, { means: meanRows.find((r) => r.field === 'HIGH'), raw: oracle.normalLimits.HIGH.text });
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await page.route('**/bpl/getMetadata**', async (route) => { await new Promise((r) => setTimeout(r, 3000)); await route.continue(); });
        await host.getByLabel('Limits', { exact: true }).setChecked(true);
        const typedField = host.getByLabel('Threshold value', { exact: true });
        await typedField.focus();
        await page.keyboard.type('12');
        await wait(4500);
        check('text typed in the threshold field and not yet entered stays while the limits arrive', (await typedField.inputValue()) === '12' && (await rows()).length === 6, await typedField.inputValue());
        await typedField.dispatchEvent('change');
        await wait(500);
        check('entering the typed threshold then draws its line', (await lines()).some((l) => l.field === 'threshold' && l.value === 12));
        await page.unroute('**/bpl/getMetadata**');
        await open(['SR:GEN:NORMAL', 'SR:GEN:SINE'], oracle.sineFrom, oracle.sineTo);
        await toggle('Limits');
        await page.locator('#charts').getByText('SR:GEN:NORMAL').first().click();
        await wait(700);
        check('a signal hidden in the legend: its lines go, its rows go and the page says why', (await lines()).length === 0 && (await rows()).length === 0 && /hidden in the legend/.test(await status()), await status());
        await page.locator('#charts').getByText('SR:GEN:NORMAL').first().click();
        await wait(700);
        check('shown again: the lines and the rows return', (await lines()).length === 6 && (await rows()).length === 6);
        await page.route('**/bpl/getMetadata**', (route) => route.abort());
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await toggle('Limits');
        check('limits that could not be read: the page says so, says how to ask again, and draws none', /could not be read/.test((await notes()).join(' ')) && /Switch Limits off and on to ask again/.test((await notes()).join(' ')) && (await lines()).length === 0);
        await page.unroute('**/bpl/getMetadata**');
        await toggle('Limits', false);
        await toggle('Limits', true);
        check('switching the limits on again asks again after a failed request and draws them', (await rows()).length === 6 && (await lines()).length === 6);

        // A window whose values do not vary: the answer of the retrieval is replaced at the HTTP boundary by five equal samples; the page, its
        // routines and its texts are the real path. SciPy gives the correlation 0 for this case, the page says that r squared is not defined.
        await page.route('**/data/getData.json**', async (route) => {
            const data = [0, 10, 20, 30, 40].map((d) => ({ secs: oracle.sineFrom + d, nanos: 0, val: 3, severity: 0, status: 0 }));
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ meta: { name: 'SR:GEN:SINE', EGU: 'V', PREC: '3' }, data }]) });
        });
        await open(['SR:GEN:SINE'], oracle.sineFrom, oracle.sineFrom + 60);
        await toggle('Slow trend');
        await toggle('Rate of change');
        const flatNote = (await notes()).join(' ');
        const flatLine = await fitLine();
        const flatRate = await ratePath();
        check('values that do not vary: the slope is 0 and the page says that r squared is not defined, not 1.0000', /Slow trend of SR:GEN:SINE: 0 V\/h/.test(flatNote) && /r squared not defined \(the values do not vary\)/.test(flatNote) && !/r squared 1\.0000/.test(flatNote), flatNote);
        check('values that do not vary: the line has the slope 0 and the rate is 0 at every step', flatLine.length === 1 && flatLine[0].slope === 0 && flatRate[0]?.count === 4 && flatRate[0].min === 0 && flatRate[0].max === 0, { flatLine, flatRate });
        await page.unroute('**/data/getData.json**');

        // Keyboard and the information card.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await host.getByLabel('Limits', { exact: true }).focus();
        await page.keyboard.press('Space');
        await wait(500);
        check('keyboard: Space on the Limits control shows the limits', (await rows()).length === 6);
        await host.getByRole('button', { name: /About Trend tools/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        check('the information card names what the lines and numbers use, with In short first', /^Trend tools:/.test(await card.locator('h4').textContent()) && (await card.locator('dt').first().textContent()) === 'In short' && (await card.locator('dt').count()) >= 5 && /applies on Enter or when you leave the field/.test(await card.textContent()) && /switch Limits off and on/.test(await card.textContent()) && (await card.locator('dt').allTextContents()).includes('Hidden signals'));
        await page.keyboard.press('Escape');
        check('Escape closes the card', (await page.locator('#infoCard').count()) === 0);

        // The tools belong to the Trend: the Distribution tab does not show them, and the Trend shows them again.
        await page.locator('#distributionTab').click();
        await wait(400);
        check('the Distribution tab does not show the trend tools', !(await host.isVisible()));
        await page.locator('#trendTab').click();
        await wait(400);
        check('back on the Trend the tools and their rows are shown again', (await host.isVisible()) && (await rows()).length === 6);

        // Widths.
        await toggle('Rate of change');
        await toggle('Slow trend');
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 1800 });
            await wait(600);
            const fits = await page.evaluate(() => {
                const rate = document.querySelector('#trendTools2 .trend-rate-plot svg[data-chart-canvas]');
                const box = document.getElementById('trendTools2').getBoundingClientRect();
                return { noOverflow: document.documentElement.scrollWidth <= window.innerWidth, rate: rate ? rate.getBoundingClientRect().right <= box.right + 1 : false };
            });
            check(`width ${width}: no page-wide horizontal overflow and the rate plot inside its box`, fits.noOverflow && fits.rate, fits);
            const labels = await page.evaluate(() => {
                const svg = document.querySelector('#trendTools2 .trend-rate-plot svg[data-chart-canvas]');
                const texts = [...svg.querySelectorAll('text.axis')].filter((t) => Number(t.getAttribute('y')) > svg.viewBox.baseVal.height - 12 && t.getAttribute('text-anchor') !== 'middle' || /^\d\d-\d\d /.test(t.textContent));
                const boxes = texts.map((t) => { const b = t.getBoundingClientRect(); return { text: t.textContent, left: b.left, right: b.right }; }).sort((a, b) => a.left - b.left);
                const overlaps = boxes.filter((b, i) => i > 0 && b.left < boxes[i - 1].right - 0.5).length;
                return { count: boxes.length, overlaps, texts: boxes.map((b) => b.text) };
            });
            check(`width ${width}: the time labels of the rate plot do not overlap and the axis name is whole`, labels.count >= 2 && labels.overlaps === 0, labels);
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step3t-trend-1440.png'), fullPage: true });
            if (width === 320) await page.screenshot({ path: path.join(RUN_DIR, 'step3t-trend-320.png'), fullPage: true });
        }
    } finally {
        await browser.close();
    }
    const summary = { ...meta, finished: new Date().toISOString(), checks: results, passed: results.length - failed, failed, errors };
    fs.writeFileSync(path.join(RUN_DIR, 'step3t-results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    for (const error of errors) console.log('  [ERR] ' + error);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log('  [ABORT] ' + (error.stack || error.message));
    fs.writeFileSync(path.join(RUN_DIR, 'step3t-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
