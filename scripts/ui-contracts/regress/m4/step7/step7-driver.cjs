/* T1, T2 and T6 checks of the change of unit in the Correlation tab on the packaged appliance: real mouse and keyboard in Chromium
   against the generated signals of AnalyzerFixtureData. X and Y can each be shown in another prefix of the same base unit as their
   engineering unit: the values are multiplied by a power of ten, and the pairs, the correlation, the fit and its parameters, the
   derived signal and the trends use them. The numbers are compared with the least squares of NumPy on the same pairs, scaled by the
   factors of the units (step4-oracle.json); the fit and the derived signal are read back through the CSV files of the Export tab.
   Results go to AA_RUN_DIR/step7-results.json. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const oracle = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'step4-oracle.json'), 'utf8'));
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 700)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const rel = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.abs(b) + 1e-12;
const BASIS1 = 'SR:GEN:BASIS:01', TARGET = 'SR:GEN:TARGET', CORRA = 'SR:GEN:CORR:A', CORRB = 'SR:GEN:CORR:B';

function parseCsv(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.length);
    const metadata = lines.filter((l) => l.startsWith('#'));
    const rows = lines.filter((l) => !l.startsWith('#')).map((l) => l.split(','));
    return { metadata, header: rows[0], rows: rows.slice(1) };
}

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 3000 }, timezoneId: 'UTC', acceptDownloads: true });
        const page = await context.newPage();
        page.on('pageerror', (e) => { errors.push(e.message); console.log('  [PAGEERROR] ' + e.message); });
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
        const cor = page.locator('#correlationHost');
        const address = (pvs, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(oracle.from)}&to=${iso(oracle.to)}&interval=raw&view=correlation${extra}`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 120000 }); await page.waitForTimeout(1200); };
        const open = async (pvs, extra) => { await page.goto(address(pvs, extra)); await settled(); };
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };
        const fact = (name) => cor.locator(`tr[data-row="${name}"] td`).textContent();
        const options = (label) => cor.getByLabel(label, { exact: true }).locator('option').evaluateAll((list) => list.map((o) => o.value));
        const exportProduct = async (product) => {
            await page.locator('#trendTab').click();
            await page.waitForTimeout(400);
            await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
            await page.waitForTimeout(400);
            await page.getByLabel('Product', { exact: true }).selectOption(product);
            await page.waitForTimeout(400);
            const [download] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('#runExport').click()]);
            const text = fs.readFileSync(await download.path(), 'utf8');
            await page.locator('#correlationTab').click();
            await page.waitForTimeout(600);
            return { name: download.suggestedFilename(), ...parseCsv(text) };
        };

        // The choices follow the unit of the signal.
        await open([BASIS1, TARGET]);
        const optX = await options('Correlation unit of X');
        check('a signal in mm offers its own unit as stored and the other prefixes of the metre, in ascending order', JSON.stringify(optX) === JSON.stringify(['', 'pm', 'nm', 'um', 'm', 'km']), optX);
        const asStored = { r: await fact('Pearson r'), pairing: await cor.locator('.cor-pairing').textContent() };
        await open([CORRA, CORRB]);
        const optV = await options('Correlation unit of X');
        check('a signal in V offers the prefixes of the volt and no unit of length', JSON.stringify(optV) === JSON.stringify(['', 'nV', 'uV', 'mV', 'kV', 'MV']), optV);

        // An address with the units: restored, written back, and the values converted.
        await open([BASIS1, TARGET], '&correlation[xUnit]=m&correlation[yUnit]=um');
        const q1 = await params();
        check('an address with the two units restores them in the controls and writes them back, and nothing else of the tool', (await cor.getByLabel('Correlation unit of X', { exact: true }).inputValue()) === 'm' && (await cor.getByLabel('Correlation unit of Y', { exact: true }).inputValue()) === 'um' && q1['correlation[xUnit]'] === 'm' && q1['correlation[yUnit]'] === 'um' && Object.keys(q1).filter((k) => k.startsWith('correlation[')).length === 2, q1);
        check('the pairs and the correlation are those of the stored units, since a change of unit multiplies the values by a constant', (await cor.locator('.cor-pairing').textContent()) === asStored.pairing && (await fact('Pearson r')) === asStored.r && new RegExp(`${oracle.pairs} pairs from`).test(await cor.locator('.cor-pairing').textContent()), await fact('Pearson r'));
        const labels = await cor.locator('.cor-plots svg text, .cor-trends svg text').allTextContents();
        check('the axes and the trends name the units shown', labels.some((t) => /SR:GEN:TARGET \(um\)/.test(t)) && labels.some((t) => /SR:GEN:BASIS:01 \(m\)/.test(t)) && !labels.some((t) => /\(mm\)/.test(t)), labels.filter((t) => /\(/.test(t)).slice(0, 5));

        // The fit parameters scale: y in um is 1000 y in mm, x in m is 0.001 x in mm, so the intercept is 1000 a and the slope 1e6 b.
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1500);
        const csv = await exportProduct('fit');
        const rows = Object.fromEntries(csv.rows.map((r) => [r[0], r]));
        const line = oracle.line;
        check('the fit of the converted pairs equals the NumPy least squares scaled by the factors of the units (the intercept by 1e3, the slope by 1e6, their errors alike, the chi-square per degree of freedom by 1e6, R squared unchanged)',
            rel(Number(rows.a[1]), line.params[0] * 1e3) && rel(Number(rows.b[1]), line.params[1] * 1e6) && rel(Number(rows.a[2]), line.errors[0] * 1e3) && rel(Number(rows.b[2]), line.errors[1] * 1e6)
            && rel(Number(rows.chi2PerDof[1]), line.chi2PerDof * 1e6) && rel(Number(rows.rSquared[1]), line.rSquared), { a: rows.a, b: rows.b });
        check('the exported fit names the unit of X and of Y', csv.metadata.some((l) => /unit of x: m$/.test(l)) && csv.metadata.some((l) => /unit of y: um$/.test(l)), csv.metadata);
        check('the table of the fit shows the intercept in the unit of Y', Math.abs(Number(/^(-?[0-9.]+)/.exec(await cor.locator('.fit-table tr[data-row="a"] td').textContent())[1]) - line.params[0] * 1e3) < 0.05, await cor.locator('.fit-table tr[data-row="a"] td').textContent());

        // The derived signal reads the converted values: y / 1000 - 2 x 1000 is y - 2 x of the stored units.
        await cor.getByLabel('Derived signal expression', { exact: true }).fill('y/1000 - 2*x*1000');
        await cor.getByLabel('Derived signal unit', { exact: true }).fill('mm');
        await cor.getByRole('button', { name: 'Derive', exact: true }).click();
        await page.waitForTimeout(1500);
        const derived = await exportProduct('derived');
        check('the derived signal of the converted values gives the values of the stored units, and names the units', derived.rows.length === oracle.derivedCount && derived.rows.slice(0, 5).every((r, i) => rel(Number(r[1]), oracle.derivedFirst[i][1])) && derived.metadata.some((l) => /unit of x: m$/.test(l)) && derived.metadata.some((l) => /unit of y: um$/.test(l)), { first: derived.rows.slice(0, 2), expected: oracle.derivedFirst.slice(0, 2) });

        // A change of unit clears the fit made in the other unit.
        await cor.getByLabel('Correlation unit of Y', { exact: true }).selectOption('');
        await page.waitForTimeout(1200);
        check('a change of the unit clears the fit made in the earlier unit and says so', (await cor.locator('.fit-table').count()) === 0 && (await cor.locator('.cor-fit-curve').count()) === 0 && /pairing the fit used has changed; the fit was cleared/.test(await cor.locator('p[role="status"]').first().textContent()), await cor.locator('p[role="status"]').first().textContent());
        check('the unit of Y set back to its own removes its field and leaves the unit of X', !('correlation[yUnit]' in (await params())) && (await params())['correlation[xUnit]'] === 'm');

        // Swap exchanges the units with the signals.
        await cor.getByLabel('Correlation unit of Y', { exact: true }).selectOption('km');
        await page.waitForTimeout(600);
        await cor.getByLabel('Swap X and Y', { exact: true }).click();
        await page.waitForTimeout(1200);
        const sw = await params();
        check('Swap exchanges the signals with the units they are shown in', (await cor.getByLabel('Correlation unit of X', { exact: true }).inputValue()) === 'km' && (await cor.getByLabel('Correlation unit of Y', { exact: true }).inputValue()) === 'm' && sw['correlation[xUnit]'] === 'km' && sw['correlation[yUnit]'] === 'm', sw);

        // Units that the signal does not offer are dropped, and the address is written again without them.
        await open([BASIS1, TARGET], '&correlation[xUnit]=kg&correlation[yUnit]=mV');
        await page.waitForTimeout(800);
        const q2 = await params();
        check('a unit that is not one of the signal (kg for a length, mV for a length) is dropped from the controls and from the address', (await cor.getByLabel('Correlation unit of X', { exact: true }).inputValue()) === '' && (await cor.getByLabel('Correlation unit of Y', { exact: true }).inputValue()) === '' && !Object.keys(q2).some((k) => /Unit/.test(k)), q2);
        await open([BASIS1, TARGET], '&correlation[xUnit]=not-a-unit&correlation[yUnit]=um%20m');
        check('a text that is not a unit is not read', !Object.keys(await params()).some((k) => /Unit/.test(k)), await params());
        await open([BASIS1, TARGET]);
        check('a plain address writes no unit field', !Object.keys(await params()).some((k) => /Unit/.test(k)));

        // The start values of an iterative model follow the unit, and the unit of the signal itself is the default, not a field.
        await open([BASIS1, TARGET], '&correlation[model]=gaussian');
        const muBefore = Number(await cor.getByLabel('Fit start of mu', { exact: true }).inputValue());
        await cor.getByLabel('Correlation unit of X', { exact: true }).selectOption('m');
        await page.waitForTimeout(800);
        const muAfter = Number(await cor.getByLabel('Fit start of mu', { exact: true }).inputValue());
        check('the start values of an iterative model follow the unit: the start of mu is 0.001 times its value when X is shown in m instead of mm', muBefore !== 0 && Math.abs(muAfter - muBefore * 0.001) <= 1e-4 * Math.abs(muBefore * 0.001) + 1e-9, { muBefore, muAfter });
        await open([BASIS1, TARGET], '&correlation[xUnit]=mm&correlation[yUnit]=mm');
        await page.waitForTimeout(800);
        check('the unit of the signal itself, written in the address, is the default and is not kept as a field', !Object.keys(await params()).some((k) => /Unit/.test(k)) && (await cor.getByLabel('Correlation unit of X', { exact: true }).inputValue()) === '', await params());

        // The information card and the narrow page.
        await page.getByRole('button', { name: /About Correlation/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        check('the information card names the change of unit and the units that offer none', /Unit/.test(await card.locator('dt').allTextContents().then((t) => t.join('|'))) && /offers no change/.test(await card.textContent()));
        await page.keyboard.press('Escape');
        await page.setViewportSize({ width: 320, height: 3000 });
        await page.waitForTimeout(800);
        check('at width 320 the unit controls do not overflow the page', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
        check('no page error was raised', errors.length === 0, errors);
    } catch (error) {
        failed += 1;
        console.log('  [ABORT] ' + (error && error.stack ? error.stack : error));
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step7-results.json'), JSON.stringify({ results, errors }, null, 1));
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})();
