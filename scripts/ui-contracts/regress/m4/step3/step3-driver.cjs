/* T1 and T6 checks of the Correlation tab on the packaged appliance: real mouse and keyboard in Chromium against the generated
   signals of AnalyzerFixtureData (the pair of correlation 0.8, the sine against the slow signal of a different rate, the target
   against a basis signal), with the numbers compared with step3-oracle.json (the same pairing rule written in NumPy, SciPy's
   correlations). Served datasets at the HTTP boundary give the cases the fixture does not hold (a constant signal, signals without
   overlap). Results go to AA_RUN_DIR/step3-results.json; the exit status is 1 when a check fails or the page errs. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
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
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const rel = (a, b, r = 1e-4) => Math.abs(a - b) <= r * Math.abs(b) + 1e-15;
const A = 'SR:GEN:CORR:A', B = 'SR:GEN:CORR:B', SINE = 'SR:GEN:SINE', SLOW = 'SR:GEN:SLOW', TARGET = 'SR:GEN:TARGET', BASIS1 = 'SR:GEN:BASIS:01', MESSAGE = 'SR:OP:MESSAGE';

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
        const host = page.locator('#correlationHost');
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw&view=correlation${extra}`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 120000 }); await page.waitForTimeout(900); };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const choose = async (label, value) => { await host.getByLabel(label, { exact: true }).selectOption(value); await page.waitForTimeout(700); };
        const fact = async (name) => (await host.locator(`tr[data-row="${name}"] td`).textContent()).trim();
        const pairing = () => host.locator('.cor-pairing').textContent();
        const status = () => host.locator('p[role="status"]').first().textContent();
        const number = (text, re) => Number(re.exec(text)[1]);
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };

        // The pair of correlation 0.8 over three days: 25,920 samples each at the same times.
        await open([A, B], oracle.from, oracle.to);
        const c = oracle.corr;
        const p1 = await pairing();
        check('the pairing line names the rule, the counts of pairs and samples, the exclusions and the overlap', new RegExp(`${c.pairs} pairs from ${c.countX} samples of X and ${c.countY} of Y \\(the slower signal has ${c.slower}\\); ${c.excludedX} of X and ${c.excludedY} of Y left out`).test(p1) && /not older than 5 median spacings \(X every 10 s, Y every 10 s\)/.test(p1) && /Overlap .* to .* UTC/.test(p1), p1.slice(0, 300));
        check('the pairs row and the samples row equal the oracle', (await fact('Pairs')).startsWith(`${c.pairs} at the union`) && (await fact('Samples')) === `X ${c.countX}, Y ${c.countY}; the slower signal has ${c.slower}`);
        check("Pearson's r equals SciPy within 1e-4 of its text and the p-value is written", rel(number(await fact('Pearson r'), /^(-?[\d.]+)/), c.pearson, 1e-4) && /p (below|\d)/.test(await fact('Pearson r')), await fact('Pearson r'));
        check("Spearman's rho equals SciPy within 1e-4 of its text", rel(number(await fact('Spearman rho'), /^(-?[\d.]+)/), c.spearman, 1e-4), await fact('Spearman rho'));
        check('the cross-correlation over 10 lags peaks at the lag of the oracle with its value', new RegExp(`largest \\|r\\| ${c.bestCross.toFixed(4)} at a lag of ${c.bestLag} pairs`).test(await fact('Cross-correlation')), await fact('Cross-correlation'));
        check('one point per pair, the two projections and the two trends with their sample counts are drawn', (await host.locator('.cor-point').count()) === c.pairs && (await host.locator('.cor-projection').count()) === 2 && (await host.locator('.cor-trend').count()) === 2 && (await host.locator('.cor-trend-x').getAttribute('data-count')) === String(c.countX));
        const dataRequests = [];
        page.on('request', (r) => { if (r.url().includes('/data/getData.json')) dataRequests.push(r.url()); });
        await host.getByLabel('Swap X and Y', { exact: true }).click();
        await page.waitForTimeout(800);
        check('Swap exchanges X and Y, keeps the correlation and retrieves nothing', (await host.getByLabel('Correlation signal X', { exact: true }).inputValue()) === B && (await host.getByLabel('Correlation signal Y', { exact: true }).inputValue()) === A && rel(number(await fact('Pearson r'), /^(-?[\d.]+)/), c.pearson, 1e-4) && dataRequests.length === 0);
        await host.getByLabel('Swap X and Y', { exact: true }).click();
        await page.waitForTimeout(800);
        await choose('Correlation view', 'profile');
        const means = await host.locator('.cor-profile-mean').evaluateAll((nodes) => nodes.map((n) => Number(n.getAttribute('cy'))));
        check('the profile draws the mean of Y in each of the 10 bins of X with its error bars', (await host.locator('.cor-profile').getAttribute('data-bins')) === String(c.profile.filter((b) => b.count > 0).length) && means.length === c.profile.filter((b) => b.count > 0).length && (await host.locator('.cor-profile-bar').count()) > 0, means.length);
        await choose('Correlation view', 'density');
        check('the density contour draws contours and no points', (await host.locator('.cor-contour').count()) > 0 && (await host.locator('.cor-point').count()) === 0);
        await choose('Correlation view', 'scatter');
        await host.getByLabel('Colour by time', { exact: true }).check();
        await page.waitForTimeout(700);
        const fills = await host.locator('.cor-point').evaluateAll((nodes) => new Set(nodes.filter((_, i) => i % 13 === 0).map((n) => n.getAttribute('fill'))).size);
        check('colour by time paints the points in many colours; size and transparency follow the controls', fills > 50 && (await host.locator('.cor-point').first().getAttribute('r')) === '2' && (await host.locator('.cor-point').first().getAttribute('fill-opacity')) === '0.6', fills);
        await choose('Point size', '4');
        await choose('Point transparency', '0.3');
        check('a size of 4 and a transparency of 0.3 reach the points', (await host.locator('.cor-point').first().getAttribute('r')) === '4' && (await host.locator('.cor-point').first().getAttribute('fill-opacity')) === '0.3');
        await host.getByLabel('Colour by time', { exact: true }).uncheck();
        await choose('Point size', '2');
        await choose('Point transparency', '0.6');
        // The rectangle selection: a drag over the whole plot selects every pair and reads the same correlation.
        await host.getByLabel('Select pairs', { exact: true }).check();
        await page.waitForTimeout(700);
        const box = await host.locator('.cor-main svg').boundingBox();
        const scale = box.width / Number((await host.locator('.cor-main svg').getAttribute('viewBox')).split(' ')[2]);
        await page.mouse.move(box.x + 86 * scale, box.y + 38 * scale);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width - 26 * scale, box.y + (360 - 62) * scale, { steps: 10 });
        await page.mouse.up();
        await page.waitForTimeout(700);
        const sel = await host.locator('.cor-selection').textContent();
        check('a rectangle over the whole plot selects every pair and reads the correlation of the selection', new RegExp(`^Selection: ${c.pairs} of ${c.pairs} pairs`).test(sel) && rel(number(sel, /Pearson r (-?[\d.]+)/), c.pearson, 1e-4), sel.slice(0, 200));
        await page.mouse.move(box.x + 86 * scale, box.y + 38 * scale);
        await page.mouse.down();
        await page.mouse.move(box.x + 86 * scale + box.width / 3, box.y + 38 * scale + box.height / 3, { steps: 6 });
        await page.mouse.up();
        await page.waitForTimeout(700);
        const sel2 = await host.locator('.cor-selection').textContent();
        const selected = await host.locator('.cor-point.cor-selected').count();
        check('a smaller rectangle selects a part of the pairs, marks them and counts them', number(sel2, /^Selection: (\d+) of/) === selected && selected > 0 && selected < c.pairs, { selected, sel2: sel2.slice(0, 120) });
        await host.getByLabel('Select pairs', { exact: true }).uncheck();

        // Two rates: the sine every 10 s against the slow signal every 60 s.
        await open([SINE, SLOW], oracle.from, oracle.to);
        const r = oracle.rates;
        check('two rates: the pairs stand at the union of the sample times, the slower signal has 4,320 samples and the exclusions equal the oracle', new RegExp(`${r.pairs} pairs from ${r.countX} samples of X and ${r.countY} of Y \\(the slower signal has ${r.slower}\\); ${r.excludedX} of X and ${r.excludedY} of Y left out`).test(await pairing()) && /X every 10 s, Y every 60 s/.test(await pairing()), (await pairing()).slice(0, 260));
        check("two rates: Pearson's r of the paired values equals SciPy on the same pairing", rel(number(await fact('Pearson r'), /^(-?[\d.]+)/), r.pearson, 1e-4), await fact('Pearson r'));
        await choose('Lags for the cross-correlation', '0');
        check('no lags: the cross-correlation row is left out', (await host.locator('tr[data-row="Cross-correlation"]').count()) === 0);
        await choose('Lags for the cross-correlation', '20');
        check('20 lags: the row says lags to 20 pairs', /lags to 20 pairs/.test(await fact('Cross-correlation')));

        // The target against its first basis signal: a positive correlation the oracle gives.
        await open([BASIS1, TARGET], oracle.from, oracle.to);
        check("the target against basis 1: Pearson's r equals SciPy and is positive", rel(number(await fact('Pearson r'), /^(-?[\d.]+)/), oracle.target.pearson, 1e-4) && oracle.target.pearson > 0.5, await fact('Pearson r'));

        // The address carries the options.
        await open([SINE, SLOW, TARGET], oracle.from, oracle.to, `&correlation[x]=${encodeURIComponent(SLOW)}&correlation[y]=${encodeURIComponent(TARGET)}&correlation[view]=profile&correlation[size]=3&correlation[time]=true&correlation[lags]=20`);
        const q = await params();
        check('an address with correlation options restores them in the controls and writes them back', (await host.getByLabel('Correlation signal X', { exact: true }).inputValue()) === SLOW && (await host.getByLabel('Correlation signal Y', { exact: true }).inputValue()) === TARGET && (await host.getByLabel('Correlation view', { exact: true }).inputValue()) === 'profile' && (await host.getByLabel('Point size', { exact: true }).inputValue()) === '3' && (await host.getByLabel('Colour by time', { exact: true }).isChecked()) && q['correlation[x]'] === SLOW && q['correlation[y]'] === TARGET && q['correlation[view]'] === 'profile' && q['correlation[size]'] === '3' && q['correlation[time]'] === 'true' && q['correlation[lags]'] === '20', q);
        await open([SINE, SLOW], oracle.from, oracle.to, '&correlation[view]=cube&correlation[size]=9&correlation[x]=NOT%3AA%3APV');
        const q2 = await params();
        check('invalid correlation options keep their defaults and are not written back', (await host.getByLabel('Correlation view', { exact: true }).inputValue()) === 'scatter' && (await host.getByLabel('Point size', { exact: true }).inputValue()) === '2' && (await host.getByLabel('Correlation signal X', { exact: true }).inputValue()) === SINE && !Object.keys(q2).some((k) => k.startsWith('correlation[')), q2);
        await choose('Correlation view', 'density');
        check('choosing the density view writes correlation[view]=density', (await params())['correlation[view]'] === 'density');

        // Refusals (T6).
        await open([SINE], oracle.from, oracle.to);
        check('one signal: the tab asks for two and draws nothing', /Select two archived signals to correlate/.test(await status()) && (await host.locator('.cor-point').count()) === 0, await status());
        await open([SINE, SLOW], oracle.from, oracle.to);
        await choose('Correlation signal Y', SINE);
        check('the same signal as X and Y is refused', /X and Y are the same signal/.test(await status()) && (await host.locator('.cor-point').count()) === 0, await status());
        const now = Math.floor(Date.now() / 1000);
        await open([SINE, MESSAGE], now - 600, now);
        check('a string signal is refused as having no numeric scalar samples', /no numeric scalar samples/.test(await status()) && (await host.locator('.cor-point').count()) === 0, await status());
        await open([SINE, SLOW], oracle.smallFrom, oracle.smallTo);
        check('a range of 15 s gives two pairs, which the correlation refuses with the least number of pairs', /^2 pairs; a correlation needs at least 3/.test(await status()) && /2 pairs from 2 samples of X and 1 of Y/.test(await pairing()) && (await host.locator('.cor-point').count()) === 0, await status());
        await open([SINE, SLOW], oracle.from - 20 * 86400, oracle.from - 19 * 86400);
        check('a range with no samples is refused', /holds no samples/.test(await status()) && (await host.locator('.cor-point').count()) === 0, await status());
        // A constant Y and signals without overlap, served at the HTTP boundary.
        const serve = (byName) => page.route('**/data/getData.json**', (route) => {
            const url = new URL(route.request().url());
            const pv = url.searchParams.get('pv');
            const samples = byName[pv];
            if (!samples) return route.continue();
            return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ meta: { name: pv, EGU: 'V', PREC: '3' }, data: samples }]) });
        });
        const flat = Array.from({ length: 200 }, (_, i) => ({ secs: oracle.from + i * 60, nanos: 0, val: 7, severity: 0, status: 0 }));
        await serve({ [SLOW]: flat });
        await open([SINE, SLOW], oracle.from, oracle.to);
        check('a constant Y gives pairs but no correlation, with the reason', /not defined: Y does not vary/.test(await fact('Pearson r')) && (await host.locator('.cor-point').count()) > 0, await fact('Pearson r'));
        await page.unroute('**/data/getData.json**');
        const early = Array.from({ length: 100 }, (_, i) => ({ secs: oracle.from + i * 60, nanos: 0, val: Math.sin(i), severity: 0, status: 0 }));
        const late = Array.from({ length: 100 }, (_, i) => ({ secs: oracle.to - 7200 + i * 60, nanos: 0, val: Math.cos(i), severity: 0, status: 0 }));
        await serve({ [SINE]: early, [SLOW]: late });
        await open([SINE, SLOW], oracle.from, oracle.to);
        check('two signals that share no time are refused with their spans', /share no time: X covers .* and Y covers /.test(await status()) && (await host.locator('.cor-point').count()) === 0, await status());
        await page.unroute('**/data/getData.json**');
        // A changed range shows the numbers of the new range.
        await open([A, B], oracle.from, oracle.to);
        const before = await fact('Pairs');
        await page.locator('#fromTime').fill(new Date((oracle.from + 86400) * 1000).toISOString().slice(0, 16));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        check('a shorter selected range shows the pairs of the new range only', before.startsWith(`${c.pairs} at`) && (await fact('Pairs')).startsWith('17280 at'), await fact('Pairs'));

        // The information card and the keyboard order.
        await open([A, B], oracle.from, oracle.to);
        await page.getByRole('button', { name: /About Correlation/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        const titles = await card.locator('dt').allTextContents();
        check('the information card says how the pairing and the numbers are made', /^Correlation:/.test(await card.locator('h4').textContent()) && titles[0] === 'In short' && ['Pairing', 'Scatter plot', 'Profile and density contour', 'Correlation', 'Cross-correlation', 'Trends'].every((t) => titles.includes(t)), titles);
        await page.keyboard.press('Escape');
        await host.getByLabel('Correlation signal X', { exact: true }).focus();
        const order = [];
        for (let i = 0; i < 9; i += 1) { order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 24))); await page.keyboard.press('Tab'); }
        check('keyboard: the tab order follows the controls', order.slice(0, 7).join('|') === 'Correlation signal X|Correlation unit of X|Correlation signal Y|Correlation unit of Y|Swap X and Y|Correlation view|Point size', order);

        // Widths: no overflow and no overlapping axis labels in the three views.
        const overlaps = (selector) => page.evaluate((sel) => {
            const pairs = [];
            [...document.querySelectorAll(sel)].forEach((svg, k) => {
                const texts = [...svg.querySelectorAll('text.axis')];
                const boxes = texts.map((t) => t.getBoundingClientRect());
                for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
                    const a = boxes[i], b = boxes[j];
                    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) pairs.push(`${k}:${texts[i].textContent}|${texts[j].textContent}`);
                }
            });
            return pairs;
        }, selector);
        for (const view of ['scatter', 'profile', 'density']) {
            for (const width of [1440, 720, 320]) {
                await page.setViewportSize({ width, height: 2600 });
                await page.waitForTimeout(700);
                await choose('Correlation view', view);
                const fits = await page.evaluate(() => ({ noOverflow: document.documentElement.scrollWidth <= window.innerWidth, table: document.querySelector('#correlationHost .cor-numbers').scrollWidth <= document.getElementById('correlationHost').getBoundingClientRect().width + 1 }));
                const lab = await overlaps('#correlationHost svg[data-chart-canvas]');
                check(`${view} at width ${width}: no page-wide overflow, the numbers inside their box, no two axis labels overlap`, fits.noOverflow && fits.table && lab.length === 0, { ...fits, overlaps: lab.slice(0, 4) });
                if (view === 'scatter' && width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step3-correlation-1440.png'), fullPage: true });
                if (view === 'scatter' && width === 320) await page.screenshot({ path: path.join(RUN_DIR, 'step3-correlation-320.png'), fullPage: true });
            }
            await page.setViewportSize({ width: 1440, height: 2600 });
        }
        check('no page error', errors.length === 0, errors);
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step3-results.json'), JSON.stringify({ analyzer, finished: new Date().toISOString(), checks: results.length, passed: results.length - failed, failed, errors, results }, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((e) => { console.log('  [ABORT] ' + (e.stack || e.message)); process.exit(1); });
