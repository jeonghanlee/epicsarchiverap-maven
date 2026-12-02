/* T1 and T5 checks of the Distribution tab on the packaged appliance: real mouse and keyboard in Chromium against the
   generated signals of AnalyzerFixtureData, with the numbers compared with step3-oracle.json (NumPy and SciPy over the same
   samples). Results go to AA_RUN_DIR/step3-results.json; the exit status is 1 when a check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { tabAlert } = require('../tab-alert.cjs');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const oracle = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'step3-oracle.json'), 'utf8'));
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 400)}`);
};
const iso = (secs) => new Date(secs * 1000).toISOString();
// A number shown by the page against the exact one: within half a unit of its last shown digit (or a relative 0.6 percent for an exponent form).
const numberOf = (text) => Number(/^[-+]?[\d.]+(?:e[-+]?\d+)?/i.exec(text.replace('−', '-').trim())[0]);
const closeText = (text, expected) => {
    const clean = text.replace('−', '-').trim();
    const value = numberOf(clean);
    const exponent = /e[-+]?\d+/i.test(clean.split(' ')[0]);
    const decimals = (/^[-+]?\d+\.(\d+)/.exec(clean.split(' ')[0]) || [, ''])[1].length;
    const tolerance = exponent ? Math.abs(expected) * 6e-3 : 0.5 * 10 ** -decimals + 1e-9 * Math.abs(expected);
    return Math.abs(value - expected) <= tolerance;
};
const ROWS = { Samples: 'n', Minimum: 'min', Maximum: 'max', Mean: 'mean', Median: 'median', 'Standard deviation': 'sd', Skewness: 'skewness', 'Excess kurtosis': 'kurtosis',
    'Standard error of the mean': 'seMean', 'Standard error of the standard deviation': 'seSd', '5th percentile': 'p5', '25th percentile': 'p25', '75th percentile': 'p75', '95th percentile': 'p95' };

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version() };
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1500 }, timezoneId: oracle.zone });
        const page = await context.newPage();
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error' && !/404|Failed to load resource/.test(message.text())) errors.push('console: ' + message.text()); });
        const requests = [];
        page.on('request', (request) => { if (request.url().includes('/data/getData.json')) requests.push(request.url()); });
        const host = page.locator('#distributionHost');
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((pv) => `pv=${encodeURIComponent(pv)}`).join('&')}&from=${iso(from)}&to=${iso(to)}${extra}`;
        const settled = async () => {
            await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 90000 });
            await page.waitForTimeout(500);
        };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const statistics = () => host.locator('.dist-summary tbody tr').evaluateAll((rows) => Object.fromEntries(rows.map((r) => [r.querySelector('th').textContent, r.querySelector('td').textContent])));
        const counts = () => host.locator('.dist-bar').evaluateAll((bars) => bars.map((b) => Number(b.dataset.count)));
        const choose = async (label, value) => { await host.getByLabel(label, { exact: true }).selectOption(value); await page.waitForTimeout(250); };
        const agreesWith = (table, expected) => Object.entries(ROWS).every(([row, key]) => table[row] !== undefined && closeText(table[row], expected[key]));
        const sum = (list) => list.reduce((a, b) => a + b, 0);

        // The tab opens from the address on the raw samples of the generated normal signal.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo, '&interval=raw&view=distribution');
        check('open: view=distribution shows the Distribution tab as selected and the Trend panel hidden',
            (await page.locator('#distributionTab').getAttribute('aria-selected')) === 'true' && await page.locator('#distributionPanel').isVisible() && !(await page.locator('#trendPanel').isVisible()));
        const rawTable = await statistics();
        check('raw samples: the statistics agree with NumPy and SciPy within their shown digits', agreesWith(rawTable, oracle.normalRaw.summary), { rawTable, expected: oracle.normalRaw.summary });
        check('raw samples: the count is the 60,480 generated samples', rawTable.Samples === String(oracle.normalRaw.summary.n));
        const sturges = await counts();
        check('histogram (Sturges): the bins and their counts equal the NumPy histogram of the same edges', JSON.stringify(sturges) === JSON.stringify(oracle.normalRaw.sturges.counts) && sum(sturges) === oracle.normalRaw.summary.n, { bins: sturges.length });
        const source = await host.locator('.dist-source').textContent();
        check('the dataset is named: its samples, its source, the range and that a count is not time at a value', /60480 samples \(raw samples\)/.test(source) && /not time spent at a value/.test(source), source.slice(0, 200));

        requests.length = 0;
        for (const [rule, key] of [['scott', 'scott'], ['freedman', 'freedman']]) {
            await choose('Bin rule', rule);
            const got = await counts();
            check(`bin rule ${rule}: the bins equal the NumPy histogram of that many equal bins`, JSON.stringify(got) === JSON.stringify(oracle.normalRaw[key].counts), { bins: got.length, expected: oracle.normalRaw[key].bins });
        }
        await choose('Bin rule', 'count');
        const bins = host.getByLabel('Number of bins', { exact: true });
        await bins.fill('40');
        await bins.press('Enter');
        await bins.dispatchEvent('change');
        await page.waitForTimeout(250);
        const forty = await counts();
        check('bin count 40: forty equal bins with the NumPy counts', JSON.stringify(forty) === JSON.stringify(oracle.normalRaw.count40.counts), { bins: forty.length });

        await choose('Normalization', 'density');
        const heights = await host.locator('.dist-bar').evaluateAll((bars) => bars.map((b) => Number(b.getAttribute('height'))));
        const tallest = forty.indexOf(Math.max(...forty));
        check('density normalization: the heights keep the proportions of the counts and the axis says density',
            heights.every((h, i) => Math.abs(h / heights[tallest] - forty[i] / forty[tallest]) < 1e-6) && /Density per V/.test(await host.locator('svg[data-chart-canvas]').textContent()));
        await host.getByLabel('Kernel density', { exact: true }).check();
        await page.waitForTimeout(250);
        check('kernel density: the curve is drawn over the bars', (await host.locator('.dist-kde').count()) === 1);
        await choose('Normalization', 'count');
        await host.getByLabel('Kernel density', { exact: true }).uncheck();

        const bar = host.locator('.dist-bar').nth(20);
        const box = await bar.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(250);
        const tip = await page.locator('.canvas-tip').first().textContent();
        check('hover: a bar shows the interval and the count of its samples', tip.includes(`Samples: ${forty[20]}`), tip);

        await choose('Distribution view', 'box');
        const boxData = await host.locator('.dist-box').evaluate((el) => ({ q1: Number(el.dataset.q1), median: Number(el.dataset.median), q3: Number(el.dataset.q3), outliers: Number(el.dataset.outliers) }));
        check('box plot: the quartiles, the median and the number of values beyond the whiskers equal the NumPy values',
            Math.abs(boxData.q1 - oracle.normalRaw.box.q1) < 1e-9 && Math.abs(boxData.median - oracle.normalRaw.box.median) < 1e-9 && Math.abs(boxData.q3 - oracle.normalRaw.box.q3) < 1e-9
            && boxData.outliers === oracle.normalRaw.box.outliers && (await host.locator('.dist-outlier').count()) === oracle.normalRaw.box.outliers, { boxData, expected: oracle.normalRaw.box });

        const beyondText = async () => host.locator('.dist-beyond .note').first().textContent();
        check('beyond 3 standard deviations: the count equals the NumPy count', (await beyondText()).startsWith(`${oracle.normalRaw.beyond3} of ${oracle.normalRaw.summary.n} samples`), await beyondText());
        const k = host.getByLabel('Standard deviations for the values beyond', { exact: true });
        await k.fill('2');
        await k.dispatchEvent('change');
        await page.waitForTimeout(250);
        check('beyond 2 standard deviations: the count follows the setting and at most 20 are listed',
            (await beyondText()).startsWith(`${oracle.normalRaw.beyond2} of ${oracle.normalRaw.summary.n} samples`) && (await host.locator('.dist-beyond tbody tr').count()) === 20);
        await k.fill('3');
        await k.dispatchEvent('change');

        check('changing the rule, the bins, the normalization, the view and k retrieved nothing', requests.length === 0, requests.length);

        // The default dataset: the means over 864 seconds that the page resolves for seven days.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo, '&view=distribution');
        const autoTable = await statistics();
        check('means: the statistics agree with NumPy and SciPy over the same retrieved means', agreesWith(autoTable, oracle.normalAuto.summary), { autoTable, expected: oracle.normalAuto.summary });
        const autoSource = await host.locator('.dist-source').textContent();
        check('means: the page says they are means over 864 s and describe the means', /700 samples \(means over 864 s\)/.test(autoSource) && /describe the means, not the stored samples/.test(autoSource), autoSource.slice(0, 220));
        check('means: the bins and their counts equal the NumPy histogram', JSON.stringify(await counts()) === JSON.stringify(oracle.normalAuto.sturges.counts), { bins: (await counts()).length });

        // Trend and Distribution share the selection; the numbers belong to the selected range, not to the displayed window.
        const before = await statistics();
        await page.locator('#trendTab').click();
        await page.waitForSelector('#trend-chart svg[data-chart-canvas]');
        check('Trend: the tab switches back, the panel shows and the address says view=trend',
            await page.locator('#trendPanel').isVisible() && !(await page.locator('#distributionPanel').isVisible()) && /view=trend/.test(await page.evaluate(() => location.search)));
        await page.locator('#timeControls').getByRole('button', { name: /^Earlier/ }).click();
        await settled();
        await page.locator('#distributionTab').click();
        await page.waitForTimeout(400);
        check('after moving the displayed window earlier the Distribution numbers are those of the selected range, unchanged',
            JSON.stringify(await statistics()) === JSON.stringify(before) && /view=distribution/.test(await page.evaluate(() => location.search)));
        await page.reload();
        await settled();
        check('reload: the address restores the Distribution tab and its numbers', (await page.locator('#distributionTab').getAttribute('aria-selected')) === 'true' && JSON.stringify(await statistics()) === JSON.stringify(before));

        // Keyboard: the tab, the controls and the information card.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await page.locator('#distributionTab').focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(400);
        check('keyboard: Enter on the Distribution tab shows it', await page.locator('#distributionPanel').isVisible());
        let reached = false;
        for (let i = 0; i < 20 && !reached; i += 1) {
            await page.keyboard.press('Tab');
            reached = (await page.evaluate(() => document.activeElement.getAttribute('aria-label'))) === 'Distribution signal';
        }
        check('keyboard: Tab reaches the signal control of the tab', reached);
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(300);
        check('keyboard: the arrow key on the view control changes the view', (await host.locator('.dist-box').count()) === 1);
        await host.getByRole('button', { name: /About Distribution/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        check('the information card names the dataset and counts, with In short first',
            /^Distribution:/.test(await card.locator('h4').textContent()) && (await card.locator('dt').first().textContent()) === 'In short' && (await card.locator('dt').count()) >= 6 && (await card.locator('dt').allTextContents()).includes('Settings') && /from 1 to 1000/.test(await card.textContent()));
        await page.keyboard.press('Escape');
        check('Escape closes the card', (await page.locator('#infoCard').count()) === 0);

        // Patterns and the map of the generated pattern signal, in the zone of the browser.
        await open(['SR:GEN:PATTERN'], oracle.patternFrom, oracle.patternTo, '&interval=raw&view=distribution');
        await choose('Distribution view', 'hour');
        const hourPoints = await host.locator('.dist-point').evaluateAll((points) => points.map((p) => ({ key: Number(p.dataset.key), n: Number(p.dataset.n), mean: Number(p.dataset.mean) })));
        check('pattern by hour: 24 points whose counts and means equal the NumPy means by hour in the zone',
            hourPoints.length === 24 && hourPoints.every((p) => p.n === oracle.patternHour[p.key].n && Math.abs(p.mean - oracle.patternHour[p.key].mean) < 1e-9), hourPoints.slice(0, 3));
        await choose('Distribution view', 'weekday');
        const dayPoints = await host.locator('.dist-point').evaluateAll((points) => points.map((p) => ({ key: Number(p.dataset.key), n: Number(p.dataset.n), mean: Number(p.dataset.mean) })));
        check('pattern by weekday: 7 points whose counts and means equal the NumPy means by weekday, Monday first',
            dayPoints.length === 7 && dayPoints.every((p) => p.n === oracle.patternWeekday[p.key].n && Math.abs(p.mean - oracle.patternWeekday[p.key].mean) < 1e-9));
        check('the weekend of the generated pattern lies lower than the weekdays', dayPoints[5].mean < dayPoints[1].mean - 2 && dayPoints[6].mean < dayPoints[2].mean - 2);
        await choose('Distribution view', 'heatmap');
        const cells = await host.locator('.dist-cell').evaluateAll((list) => list.map((c) => Number(c.dataset.count)).sort((a, b) => a - b));
        check('time and value map: the cells and their counts equal the NumPy cells and add up to the samples',
            JSON.stringify(cells) === JSON.stringify(oracle.heatmap.counts) && sum(cells) === oracle.patternSummary.n, { cells: cells.length, expected: oracle.heatmap.cells });

        // Input checks: a result is refused with its reason and no stale numbers stay.
        const refused = async (label, pvs, from, to, extra, pattern) => {
            await open(pvs, from, to, extra);
            const text = await host.locator('p.note[role="status"]').textContent();
            const plotted = await host.locator('.dist-bar, .dist-box, .dist-point, .dist-cell').count();
            const numbers = await host.locator('.dist-summary tr').count();
            check(`input check: ${label}`, pattern.test(text) && plotted === 0 && numbers === 0, { text, plotted, numbers });
        };
        await refused('a range with no samples is refused', ['SR:GEN:NORMAL'], 1577836800, 1577837400, '&view=distribution', /holds no samples/);
        await refused('a string signal is refused with its reason', ['SR:OP:MESSAGE'], oracle.normalFrom, oracle.normalTo, '&view=distribution', /no numeric scalar samples|could not be read|holds no samples/);
        await open(['SR:GEN:PATTERN'], oracle.patternShortFrom, oracle.patternShortTo, '&interval=raw&view=distribution');
        await host.getByLabel('Distribution view', { exact: true }).selectOption('hour');
        await page.waitForTimeout(300);
        const shortText = await host.locator('p.note[role="status"]').textContent();
        check('input check: thirty minutes cover one hour and the pattern by hour is refused with the reason', /covers 1 hour of the day; a pattern needs at least 2/.test(shortText) && (await host.locator('.dist-point').count()) === 0, shortText);
        await choose('Distribution view', 'histogram');
        check('input check: the same thirty minutes still give a histogram', (await host.locator('.dist-bar').count()) > 0);

        // Invalid settings keep the last valid one and say why.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo, '&interval=raw&view=distribution');
        await choose('Bin rule', 'count');
        const binsInput = host.getByLabel('Number of bins', { exact: true });
        for (const text of ['0', '1001', '1.5']) {
            await binsInput.fill(text);
            await binsInput.dispatchEvent('change');
            const message = await tabAlert(host).textContent();
            check(`invalid bins "${text}": refused with the range, the last valid number kept`, /whole number of bins from 1 to 1000/.test(message) && (await binsInput.inputValue()) === '20', message);
        }
        const kInput = host.getByLabel('Standard deviations for the values beyond', { exact: true });
        await kInput.fill('0.1');
        await kInput.dispatchEvent('change');
        check('invalid k: refused with the range, the last valid value kept', /from 0.5 to 20/.test(await tabAlert(host).textContent()) && (await kInput.inputValue()) === '3');

        // A new range or a removed signal leaves no old result.
        await page.locator('#fromTime').evaluate((el) => { el.value = '2020-01-01T00:00:00.000'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
        await page.locator('#toTime').evaluate((el) => { el.value = '2020-01-01T00:10:00.000'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
        await page.locator('#spanForm').getByRole('button', { name: 'Show' }).click();
        await settled();
        check('a new range with no samples leaves no plot and no numbers of the earlier range',
            (await host.locator('.dist-bar').count()) === 0 && (await host.locator('.dist-summary tr').count()) === 0 && /holds no samples/.test(await host.locator('p.note[role="status"]').textContent()));
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo, '&view=distribution');
        await page.locator('#chips').getByRole('button', { name: 'Remove' }).first().click();
        await page.waitForTimeout(400);
        check('removing the signal leaves the invitation to select one', /Select archived signals to see their distribution/.test(await host.locator('p.note[role="status"]').textContent()) && (await host.locator('.dist-bar').count()) === 0);

        // Two signals: the control chooses the signal, each shows its own dataset.
        await open(['SR:GEN:NORMAL', 'SR:GEN:SINE'], oracle.normalFrom, oracle.normalTo, '&interval=raw&view=distribution');
        const first = (await statistics()).Mean;
        await host.getByLabel('Distribution signal', { exact: true }).selectOption('SR:GEN:SINE');
        await page.waitForTimeout(300);
        const second = (await statistics()).Mean;
        check('two signals: the control chooses the signal and the numbers follow it', first !== second && /^9\.99|^10\.0/.test(first) && Math.abs(parseFloat(second)) < 0.01, { first, second });

        // Widths: no page-wide overflow and the plot inside its box.
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 1500 });
            await page.waitForTimeout(500);
            const fits = await page.evaluate(() => {
                const svg = document.querySelector('#distributionHost svg[data-chart-canvas]');
                const hostBox = document.getElementById('distributionHost').getBoundingClientRect();
                return { overflow: document.documentElement.scrollWidth <= window.innerWidth, svg: svg ? svg.getBoundingClientRect().right <= hostBox.right + 1 : false };
            });
            check(`width ${width}: no page-wide horizontal overflow and the plot inside its box`, fits.overflow && fits.svg, fits);
            const overlapsIn = (selector) => page.evaluate((sel) => {
                const svg = document.querySelector(sel);
                const boxes = svg ? [...svg.querySelectorAll('text.axis')].map((t) => { const b = t.getBoundingClientRect(); return { text: t.textContent, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }).filter((b) => b.right > b.left) : [];
                const pairs = [];
                for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
                    const a = boxes[i], b = boxes[j];
                    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) pairs.push([a.text, b.text]);
                }
                return { texts: boxes.length, pairs };
            }, selector);
            const labelsOverlap = await overlapsIn('#distributionHost svg[data-chart-canvas]');
            check(`width ${width}: no two labels of the plot overlap (tick labels and axis names)`, labelsOverlap.texts >= 3 && labelsOverlap.pairs.length === 0, labelsOverlap);
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step3-distribution-1440.png'), fullPage: true });
            if (width === 320) await page.screenshot({ path: path.join(RUN_DIR, 'step3-distribution-320.png'), fullPage: true });
        }
    } finally {
        await browser.close();
    }
    const summary = { ...meta, finished: new Date().toISOString(), checks: results, passed: results.length - failed, failed, errors };
    fs.writeFileSync(path.join(RUN_DIR, 'step3-results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    for (const error of errors) console.log('  [ERR] ' + error);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log('  [ABORT] ' + (error.stack || error.message));
    fs.writeFileSync(path.join(RUN_DIR, 'step3-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
