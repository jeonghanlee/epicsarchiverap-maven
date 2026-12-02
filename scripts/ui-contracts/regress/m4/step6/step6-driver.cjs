/* T1, T3 and T6 checks of step 6 on the packaged appliance: the options of the Correlation and Dependency tabs and the model of the
   histogram fit in the address. An address with options restores them in the controls and writes them back; a changed control writes
   the address; a default is not written; an invalid field keeps its default and is not written; a copied address opens the same
   controls; a fit never runs from the address, and the start values, the fixed parameters and the bounds are not carried by it.
   Real Chromium against the generated signals of AnalyzerFixtureData. Results go to AA_RUN_DIR/step6-results.json. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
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
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 700)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const TARGET = 'SR:GEN:TARGET', B1 = 'SR:GEN:BASIS:01', B2 = 'SR:GEN:BASIS:02', NORMAL = 'SR:GEN:NORMAL';
const TOOL = /^(distribution|trend|compare|spectrum|correlation|dependency)\[/;

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 3000 }, timezoneId: 'UTC' });
        const page = await context.newPage();
        page.on('pageerror', (e) => { errors.push(e.message); console.log('  [PAGEERROR] ' + e.message); });
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
        const address = (pvs, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(oracle.from)}&to=${iso(oracle.to)}&interval=PT600S${extra}`;
        const pageSettled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 180000 }); };
        const open = async (pvs, extra) => { await page.goto(address(pvs, extra)); await pageSettled(); await page.waitForTimeout(1500); };
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };
        const toolFields = async () => Object.fromEntries(Object.entries(await params()).filter(([k]) => TOOL.test(k)));
        const value = (label) => page.getByLabel(label, { exact: true }).inputValue();
        const checked = (label) => page.getByLabel(label, { exact: true }).isChecked();
        const query = (given) => Object.entries(given).map(([k, v]) => `&${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('');
        const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

        // 1. Every new option in one address: the controls show them and the page writes them back, nothing else.
        const given = {
            'correlation[x]': B1, 'correlation[y]': B2, 'correlation[view]': 'profile', 'correlation[size]': '3', 'correlation[opacity]': '0.3', 'correlation[time]': 'true',
            'correlation[lags]': '20', 'correlation[brush]': 'true', 'correlation[model]': 'polynomial', 'correlation[fitFrom]': '-1', 'correlation[fitTo]': '1',
            'dependency[target]': B1, 'dependency[view]': 'regression', 'dependency[interval]': '60',
            'distribution[signal]': NORMAL, 'distribution[fit]': 'gaussian',
        };
        await open([TARGET, B1, B2, NORMAL], '&view=correlation' + query(given));
        const written = await toolFields();
        check('an address with every option of the Correlation and Dependency tabs and the histogram fit model writes them all back with the value given, and no other tool field', same(written, given), { written, given });
        check('the Correlation controls show the options of the address', (await value('Correlation signal X')) === B1 && (await value('Correlation signal Y')) === B2 && (await value('Correlation view')) === 'profile' && (await value('Point size')) === '3' && (await value('Point transparency')) === '0.3' && (await checked('Colour by time')) && (await value('Lags for the cross-correlation')) === '20' && (await checked('Select pairs')), await value('Correlation view'));
        check('the fit panel shows the model and the range of the address and has run no fit', (await value('Fit model')) === 'polynomial' && (await value('Fit range from')) === '-1' && (await value('Fit range to')) === '1' && (await page.locator('#correlationHost .fit-table').count()) === 0);
        check('the Correlation tab draws the profile of the signals named', (await page.locator('#correlationPanel').isVisible()) && (await page.locator('#correlationHost .cor-profile-line').count()) === 1, await page.locator('#correlationHost .cor-pairing').textContent());
        check('the histogram fit model of the Distribution tab shows the model of the address', (await value('Histogram fit model')) === 'gaussian');
        await page.locator('#dependencyTab').click();
        await page.waitForFunction(() => document.querySelector('#dependencyHost .dep-regression'), null, { timeout: 120000 });
        check('the Dependency controls show the options of the address once the tab is shown', (await value('Dependency target signal')) === B1 && (await value('Dependency view')) === 'regression' && (await value('Dependency interval')) === '60');
        check('the Dependency tab computes from the restored options: the regression of basis 1 over means of 60 s', /means over 60 s/.test(await page.locator('#dependencyHost tr[data-row="Interval"] td').textContent()) && /Regression of SR:GEN:BASIS:01/.test(await page.locator('#dependencyHost .dep-body > p.note').first().textContent()));

        // 2. The address the page wrote opens the same controls and writes the same fields; visiting the tabs adds none.
        const copied = await page.evaluate(() => window.location.href);
        await page.goto(copied);
        await pageSettled();
        await page.waitForTimeout(1500);
        check('the address the page wrote, opened again, restores the same options and writes the same fields', same(await toolFields(), given) && (await value('Dependency view')) === 'regression' && (await value('Correlation view')) === 'profile' && (await value('Fit model')) === 'polynomial');

        // 3. A changed control writes its field and a value set back to its default removes it.
        await page.locator('#correlationTab').click();
        await page.waitForTimeout(800);
        await page.getByLabel('Correlation view', { exact: true }).selectOption('density');
        await page.waitForTimeout(500);
        check('choosing the density view writes it', (await params())['correlation[view]'] === 'density');
        await page.getByLabel('Correlation view', { exact: true }).selectOption('scatter');
        await page.getByLabel('Point size', { exact: true }).selectOption('2');
        await page.getByLabel('Point transparency', { exact: true }).selectOption('0.6');
        await page.getByLabel('Lags for the cross-correlation', { exact: true }).selectOption('10');
        await page.getByLabel('Colour by time', { exact: true }).uncheck();
        await page.getByLabel('Select pairs', { exact: true }).uncheck();
        await page.getByLabel('Fit model', { exact: true }).selectOption('line');
        await page.waitForTimeout(500);
        const rest = Object.keys(await toolFields()).filter((k) => k.startsWith('correlation[')).sort().join();
        check('a value set back to its default removes its field (the view, the size, the transparency, the lags, the two checks and the model)', rest === 'correlation[fitFrom],correlation[fitTo],correlation[x],correlation[y]', rest);
        await page.getByLabel('Swap X and Y', { exact: true }).click();
        await page.waitForTimeout(500);
        const swapped = await params();
        check('Swap writes the exchanged signals', swapped['correlation[x]'] === B2 && swapped['correlation[y]'] === B1, [swapped['correlation[x]'], swapped['correlation[y]']]);
        await page.locator('#dependencyTab').click();
        await page.waitForTimeout(1500);
        await page.getByLabel('Dependency view', { exact: true }).selectOption('matrix');
        await page.getByLabel('Dependency interval', { exact: true }).selectOption('auto');
        await page.waitForTimeout(1500);
        await page.getByLabel('Dependency view', { exact: true }).selectOption('matrix');
        const dep = Object.keys(await toolFields()).filter((k) => k.startsWith('dependency['));
        check('the Dependency view and interval set back to their defaults leave only the target', dep.join() === 'dependency[target]', dep);

        // 4. Invalid fields keep their defaults and are not written.
        const invalid = {
            'correlation[x]': 'SR:GEN:NOPE', 'correlation[view]': 'cube', 'correlation[size]': '9', 'correlation[opacity]': '2', 'correlation[time]': 'maybe', 'correlation[lags]': '7', 'correlation[brush]': 'yes',
            'correlation[model]': 'cubic', 'correlation[fitFrom]': 'abc', 'correlation[fitTo]': '',
            'dependency[target]': 'SR:GEN:NOPE', 'dependency[view]': 'cube', 'dependency[interval]': '7', 'distribution[fit]': 'spline',
        };
        await open([TARGET, B1, B2], '&view=correlation' + query(invalid));
        check('fourteen invalid fields keep their defaults in the controls', (await value('Correlation signal X')) === TARGET && (await value('Correlation view')) === 'scatter' && (await value('Point size')) === '2' && (await value('Point transparency')) === '0.6' && !(await checked('Colour by time')) && (await value('Lags for the cross-correlation')) === '10' && !(await checked('Select pairs')) && (await value('Fit model')) === 'line' && (await value('Fit range from')) === '' && (await value('Histogram fit model')) === 'line');
        await page.locator('#dependencyTab').click();
        await page.waitForTimeout(2500);
        check('and the Dependency controls, once the tab is shown, keep theirs', (await value('Dependency target signal')) === TARGET && (await value('Dependency view')) === 'matrix' && (await value('Dependency interval')) === 'auto');
        check('and are not written back', Object.keys(await toolFields()).length === 0, await toolFields());

        // 5. A plain address writes no tool field, and visiting every tab adds none.
        await open([TARGET, B1, B2]);
        for (const tab of ['#distributionTab', '#correlationTab', '#dependencyTab', '#spectrumTab', '#compareTab', '#trendTab']) { await page.locator(tab).click(); await page.waitForTimeout(700); }
        check('a plain address writes no tool field, nor does visiting the tabs', Object.keys(await toolFields()).length === 0, await toolFields());

        // 6. A fit runs from its button only, and the address carries neither start values nor fixed parameters nor bounds nor a result.
        await open([TARGET, B1, B2, NORMAL], '&view=distribution&distribution[signal]=SR:GEN:NORMAL&distribution[fit]=gaussian');
        await page.getByLabel('The counts are counts of independent samples', { exact: true }).check();
        await page.waitForTimeout(800);
        check('the address of a histogram fit model has run no fit', (await page.locator('#distributionHost .fit-table').count()) === 0 && (await page.locator('#distributionHost .dist-fit-curve').count()) === 0);
        await page.getByLabel('Histogram fit start of mu', { exact: true }).fill('10.5');
        await page.getByLabel('Histogram fit start of mu', { exact: true }).dispatchEvent('change');
        await page.getByLabel('Histogram fit fix c', { exact: true }).check();
        await page.getByLabel('Histogram fit lower bound of sigma', { exact: true }).fill('0.1');
        await page.getByLabel('Histogram fit lower bound of sigma', { exact: true }).dispatchEvent('change');
        await page.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1500);
        const fitFields = await toolFields();
        check('Run fit draws the fit, and the address still carries the model alone: no start value, no fixed flag, no bound, no result', (await page.locator('#distributionHost .dist-fit-curve').count()) === 1 && Object.keys(fitFields).filter((k) => /fit|start|fixed|lower|upper|bound/i.test(k)).join() === 'distribution[fit]' && Object.keys(await params()).every((k) => !/start|fixed|lower|upper|bound|chi2|result/i.test(k)), fitFields);
        check('no page error was raised', errors.length === 0, errors);
    } catch (error) {
        failed += 1;
        console.log('  [ABORT] ' + (error && error.stack ? error.stack : error));
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step6-results.json'), JSON.stringify({ results, errors }, null, 1));
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})();
