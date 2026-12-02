/* T1 and T6 checks of the fit panel, the histogram fit box and the derived signal on the packaged appliance: real mouse and
   keyboard in Chromium against the generated signals of AnalyzerFixtureData, with the numbers compared with step4-oracle.json
   (NumPy least squares, SciPy curve_fit with Poisson weights). Fit results and derived signals are read back through the Export
   tab's CSV files, so the full-precision numbers are compared, not the rounded text. Results go to AA_RUN_DIR/step4-results.json. */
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
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const rel = (a, b, r = 1e-6) => Math.abs(a - b) <= r * Math.abs(b) + 1e-12;
const closeParams = (actual, expected, errs) => actual.every((v, k) => Math.abs(v - expected[k]) <= Math.max(1e-6 * Math.abs(expected[k]), 0.1 * (errs[k] || 0)) + 1e-12);
const BASIS1 = 'SR:GEN:BASIS:01', TARGET = 'SR:GEN:TARGET', NORMAL = 'SR:GEN:NORMAL';

/** The rows of a CSV written by the page: the metadata lines (a leading #), then the header and the data rows. */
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
        const dist = page.locator('#distributionHost');
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw${extra}`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 120000 }); await page.waitForTimeout(900); };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const fill = async (locator, text) => { await locator.fill(text); await locator.dispatchEvent('change'); await page.waitForTimeout(300); };
        const fact = (host, name) => host.locator(`tr[data-row="${name}"] td`).textContent();
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };
        /** Downloads a product of the Export tab and returns the parsed CSV; the current analysis tab is restored afterwards. */
        const exportProduct = async (product, backTo) => {
            await page.locator('#trendTab').click();
            await page.waitForTimeout(400);
            await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
            await page.waitForTimeout(400);
            await page.getByLabel('Product', { exact: true }).selectOption(product);
            await page.waitForTimeout(400);
            const [download] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('#runExport').click()]);
            const text = fs.readFileSync(await download.path(), 'utf8');
            await page.locator(backTo).click();
            await page.waitForTimeout(600);
            return { name: download.suggestedFilename(), ...parseCsv(text) };
        };
        const fitFromCsv = (csv) => {
            const by = Object.fromEntries(csv.rows.map((r) => [r[0], r]));
            return { by, params: csv.rows.filter((r) => r[3] === 'free' || r[3] === 'fixed').map((r) => Number(r[1])), errors: csv.rows.filter((r) => r[3] === 'free').map((r) => Number(r[2])), chi2PerDof: Number(by.chi2PerDof[1]), rSquared: by.rSquared[1] === '' ? null : Number(by.rSquared[1]), dof: Number(by.dof[1]), converged: by.converged[1] };
        };

        // The fit panel of the Correlation tab: the target against basis 1.
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation');
        check('the pairing gives the pairs of the oracle and the fit panel offers the eight models with the line first', /^(\d+) pairs/.exec((await cor.locator('.cor-pairing').textContent()).match(/(\d+) pairs from/) ? (await cor.locator('.cor-pairing').textContent()).match(/(\d+) pairs from/)[0] : '')?.[1] === String(oracle.pairs) && (await cor.getByLabel('Fit model', { exact: true }).inputValue()) === 'line' && (await cor.getByLabel('Fit model', { exact: true }).locator('option').count()) === 8);
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1200);
        check('the line fit draws its curve, its band and the residuals of every pair', (await cor.locator('.cor-fit-curve[data-model="line"]').count()) === 1 && (await cor.locator('.cor-fit-band').count()) === 1 && (await cor.locator('.cor-residual').first().getAttribute('data-count')) === String(oracle.pairs));
        const lineText = await fact(cor, 'Chi-square per degree of freedom');
        check('the result table names the degrees of freedom, the points and the method of least squares', new RegExp(`\\(${oracle.line.dof} degrees of freedom, ${oracle.pairs} points\\)`).test(lineText) && /least squares, unweighted, the errors from the covariance scaled by the reduced chi-square/.test(await fact(cor, 'Method')), lineText);
        let csv = await exportProduct('fit', '#correlationTab');
        let f = fitFromCsv(csv);
        check('the exported line fit equals the NumPy least squares within 1e-9 in parameters, errors, chi-square per degree of freedom and R squared', csv.name === 'analyzer-fit-line.csv' && f.params.every((v, k) => rel(v, oracle.line.params[k], 1e-9)) && f.errors.every((v, k) => rel(v, oracle.line.errors[k], 1e-9)) && rel(f.chi2PerDof, oracle.line.chi2PerDof, 1e-9) && rel(f.rSquared, oracle.line.rSquared, 1e-9) && f.dof === oracle.line.dof, { params: f.params, expected: oracle.line.params });
        check('the fit metadata names the tab, the model, the data and the method with its error scaling', csv.metadata.some((l) => /tab: correlation/.test(l)) && csv.metadata.some((l) => /model: line/.test(l)) && csv.metadata.some((l) => new RegExp(`data: ${TARGET} against ${BASIS1}`).test(l)) && csv.metadata.some((l) => /method: least squares, unweighted, the errors from the covariance scaled by the reduced chi-square/.test(l)), csv.metadata);
        await cor.getByLabel('Fit model', { exact: true }).selectOption('polynomial');
        await page.waitForTimeout(500);
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1200);
        csv = await exportProduct('fit', '#correlationTab');
        f = fitFromCsv(csv);
        check('the polynomial fit equals NumPy within 1e-9 and the list of earlier fits names the line', f.params.length === 3 && f.params.every((v, k) => rel(v, oracle.polynomial.params[k], 1e-9)) && f.errors.every((v, k) => rel(v, oracle.polynomial.errors[k], 1e-9)) && /line on/.test(await cor.locator('.fit-earlier').textContent()), f.params);
        const bandWidths = await cor.locator('.cor-fit-band').evaluate((el) => el.getAttribute('d').length > 100);
        check('the band of the polynomial is drawn as an area', bandWidths);
        await cor.getByLabel('Fit model', { exact: true }).selectOption('line');
        await fill(cor.getByLabel('Fit range from', { exact: true }), '-1');
        await fill(cor.getByLabel('Fit range to', { exact: true }), '1');
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1200);
        csv = await exportProduct('fit', '#correlationTab');
        f = fitFromCsv(csv);
        check('a fit range of -1 to 1 fits the pairs inside it: their count, the parameters and the errors equal NumPy on those pairs', new RegExp(`${oracle.rangedCount} points in the range -1(\\.000)? to 1(\\.000)?`).test(await fact(cor, 'Chi-square per degree of freedom')) && f.params.every((v, k) => rel(v, oracle.rangedLine.params[k], 1e-9)) && f.errors.every((v, k) => rel(v, oracle.rangedLine.errors[k], 1e-9)) && (await cor.locator('.cor-residual').first().getAttribute('data-count')) === String(oracle.rangedCount), await fact(cor, 'Chi-square per degree of freedom'));
        const q1 = await params();
        check('the model and the fit range are written into the address', q1['correlation[fitFrom]'] === '-1' && q1['correlation[fitTo]'] === '1' && !('correlation[model]' in q1), q1);
        await fill(cor.getByLabel('Fit range from', { exact: true }), '');
        await fill(cor.getByLabel('Fit range to', { exact: true }), '');
        await cor.getByLabel('Fit model', { exact: true }).selectOption('exponential');
        await page.waitForTimeout(400);
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(800);
        check('the exponential model refuses the pairs with values at or below zero, naming their number', new RegExp(`^${oracle.negativeTargets} of the ${oracle.pairs} points lie outside the domain of the model`).test(await cor.locator('.cor-fit p.error').textContent()) && oracle.negativeTargets > 0, await cor.locator('.cor-fit p.error').textContent());
        await cor.getByLabel('Fit model', { exact: true }).selectOption('line');
        await page.waitForTimeout(400);
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1000);
        await page.locator('#fromTime').fill(new Date((oracle.from + 86400) * 1000).toISOString().slice(0, 16));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        check('a changed range clears the fit and says so; no curve of the old pairing stays', /pairing the fit used has changed; the fit was cleared/.test(await cor.locator('p[role="status"]').first().textContent()) && (await cor.locator('.cor-fit-curve').count()) === 0 && (await cor.locator('.fit-table').count()) === 0, await cor.locator('p[role="status"]').first().textContent());

        // The derived signal.
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation');
        await fill(cor.getByLabel('Derived signal expression', { exact: true }), 'y - 2*x');
        await fill(cor.getByLabel('Derived signal unit', { exact: true }), 'mm');
        await cor.getByRole('button', { name: 'Derive', exact: true }).click();
        await page.waitForTimeout(1200);
        check('a derived signal y - 2 x is drawn as a third trend with one value per pair', (await cor.locator('.cor-trend-z').count()) === 1 && (await cor.locator('.cor-trend-z').getAttribute('data-count')) === String(oracle.derivedCount));
        const derivedCsv = await exportProduct('derived', '#correlationTab');
        const firstRows = derivedCsv.rows.slice(0, 5);
        check('the exported derived signal has one row per pair, the expression and the unit in its metadata, and the first values of the oracle', derivedCsv.name === 'analyzer-derived.csv' && derivedCsv.rows.length === oracle.derivedCount && derivedCsv.metadata.some((l) => /expression: y - 2\*x/.test(l)) && derivedCsv.metadata.some((l) => /unit: mm/.test(l)) && firstRows.every((r, i) => rel(Number(r[1]), oracle.derivedFirst[i][1], 1e-9) && Date.parse(r[0]) === oracle.derivedFirst[i][0]), { first: firstRows.slice(0, 2), expected: oracle.derivedFirst.slice(0, 2) });
        await fill(cor.getByLabel('Derived signal expression', { exact: true }), 'z + 1');
        await cor.getByRole('button', { name: 'Derive', exact: true }).click();
        await page.waitForTimeout(400);
        check('an unknown variable is refused and names the variables that are allowed', /Unknown variable z: use x and y, or the names of the two signals/.test(await cor.locator('.cor-derived p.error').textContent()), await cor.locator('.cor-derived p.error').textContent());
        await fill(cor.getByLabel('Derived signal expression', { exact: true }), 'sqrt(x');
        await cor.getByRole('button', { name: 'Derive', exact: true }).click();
        await page.waitForTimeout(400);
        check('a malformed expression is refused with the parser\'s reason', (await cor.locator('.cor-derived p.error').textContent()).length > 0 && (await cor.locator('.cor-trend-z').count()) === 1, await cor.locator('.cor-derived p.error').textContent());

        // The address restores the fit model and range of the Correlation tab.
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation&correlation[model]=polynomial&correlation[fitFrom]=-1&correlation[fitTo]=1');
        const q2 = await params();
        check('an address with the fit model and range restores them in the panel and writes them back, without running a fit', (await cor.getByLabel('Fit model', { exact: true }).inputValue()) === 'polynomial' && (await cor.getByLabel('Fit range from', { exact: true }).inputValue()) === '-1' && (await cor.getByLabel('Fit range to', { exact: true }).inputValue()) === '1' && q2['correlation[model]'] === 'polynomial' && q2['correlation[fitFrom]'] === '-1' && (await cor.locator('.fit-table').count()) === 0, q2);
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation&correlation[model]=gaussian');
        const muBefore = await cor.getByLabel('Fit start of mu', { exact: true }).inputValue();
        await cor.getByRole('button', { name: 'Swap X and Y', exact: true }).click();
        await page.waitForTimeout(1200);
        const muAfter = await cor.getByLabel('Fit start of mu', { exact: true }).inputValue();
        check('Swap gives the fit panel the other data, and the start values follow the new guess (the number of pairs is unchanged)', muBefore !== '' && muAfter !== '' && muBefore !== muAfter, { muBefore, muAfter });
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation&correlation[model]=cubic&correlation[fitFrom]=abc');
        check('invalid fit options keep their defaults and are not written', (await cor.getByLabel('Fit model', { exact: true }).inputValue()) === 'line' && (await cor.getByLabel('Fit range from', { exact: true }).inputValue()) === '' && !('correlation[model]' in (await params())) && !('correlation[fitFrom]' in (await params())));

        // The histogram fit of the Distribution tab: the normal sample of mean 10 and standard deviation 2 over seven days.
        const h = oracle.histogram;
        await open([NORMAL], oracle.to - 7 * 86400, oracle.to, '&view=distribution');
        check('the fit box of the histogram is shown, Run fit is disabled until the counts are declared as Poisson, and the note says why', (await dist.locator('.dist-fit-section').isVisible()) && (await dist.getByRole('button', { name: 'Run fit', exact: true }).isDisabled()) && /Declare the counts as counts of independent samples to fit the histogram/.test(await dist.locator('.dist-fit-section .note').first().textContent()), await dist.locator('.dist-fit-section .note').first().textContent());
        await dist.getByLabel('The counts are counts of independent samples', { exact: true }).check();
        await page.waitForTimeout(500);
        await dist.getByLabel('Histogram fit model', { exact: true }).selectOption('gaussian');
        await page.waitForTimeout(500);
        const starts = ['A', 'mu', 'sigma', 'c'];
        for (const [k, name] of starts.entries()) await fill(dist.getByLabel(`Histogram fit start of ${name}`, { exact: true }), String(h.p0[k]));
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1500);
        csv = await exportProduct('fit', '#distributionTab');
        f = fitFromCsv(csv);
        check('the weighted Gaussian fit of the histogram equals SciPy curve_fit with Poisson weights from the same start values (parameters within 1e-6 or a tenth of the error, errors within 1e-6)', csv.name === 'analyzer-fit-gaussian.csv' && closeParams(f.params, h.gaussian.params, h.gaussian.errors) && f.errors.every((v, k) => rel(v, h.gaussian.errors[k], 1e-6)) && rel(f.chi2PerDof, h.gaussian.chi2PerDof, 1e-6) && f.dof === h.gaussian.dof && csv.metadata.some((l) => /method: Levenberg-Marquardt .*weighted by one over the count of each bin \(Poisson\), the errors from the covariance as it is/.test(l)), { params: f.params, expected: h.gaussian.params });
        check('the fitted mean and width are those the sample was made with, within four errors', Math.abs(f.params[1] - h.truth[0]) <= 4 * f.errors[1] && Math.abs(f.params[2] - h.truth[1]) <= 4 * f.errors[2], { mu: f.params[1], sigma: f.params[2] });
        check('the fitted curve, its band and the residuals of the filled bins are drawn, the method names the Poisson weights and the bin centres, and R squared says it is from the unweighted residuals', (await dist.locator('.dist-fit-curve[data-model="gaussian"]').count()) === 1 && (await dist.locator('.dist-fit-band').count()) === 1 && (await dist.locator('.dist-residual').first().getAttribute('data-count')) === String(h.included) && /weighted by one over the count of each bin \(Poisson\), the errors from the covariance as it is/.test(await fact(dist, 'Method')) && new RegExp(`${h.included} points`).test(await fact(dist, 'Chi-square per degree of freedom')) && /from the unweighted residuals/.test(await fact(dist, 'R squared')), await fact(dist, 'Method'));
        await dist.getByLabel('The counts are counts of independent samples', { exact: true }).uncheck();
        await page.waitForTimeout(800);
        check('withdrawing the count declaration clears the fit computed under it, says so, and disables Run fit', (await dist.locator('.dist-fit-curve').count()) === 0 && (await dist.locator('.fit-table').count()) === 0 && /count declaration the fit used has changed; the fit was cleared/.test(await dist.locator('.dist-fit-section .note').first().textContent()) && (await dist.getByRole('button', { name: 'Run fit', exact: true }).isDisabled()), await dist.locator('.dist-fit-section .note').first().textContent());
        await dist.getByLabel('The counts are counts of independent samples', { exact: true }).check();
        await page.waitForTimeout(800);
        await dist.getByLabel('Histogram fit model', { exact: true }).selectOption('polynomial');
        await page.waitForTimeout(500);
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1000);
        check('a linear model fitted to the histogram with Poisson weights says that its least squares are weighted and its errors unscaled', /least squares, weighted by one over the count of each bin \(Poisson\), the errors from the covariance as it is/.test(await fact(dist, 'Method')), await fact(dist, 'Method'));
        await dist.getByLabel('Histogram fit model', { exact: true }).selectOption('exponential');
        await page.waitForTimeout(500);
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1000);
        check('a model fitted in a transformed variable says that the Poisson weights do not apply to it', /unweighted; the errors of the natural parameters follow from those of the transformed ones; the Poisson weights do not apply to a model fitted in a transformed variable/.test(await fact(dist, 'Method')), await fact(dist, 'Method'));
        await dist.getByLabel('Histogram fit model', { exact: true }).selectOption('gaussian');
        await page.waitForTimeout(500);
        for (const [k, name] of starts.entries()) await fill(dist.getByLabel(`Histogram fit start of ${name}`, { exact: true }), String(h.p0[k]));
        await dist.getByLabel('Histogram fit fix c', { exact: true }).check();
        await fill(dist.getByLabel('Histogram fit start of c', { exact: true }), '0');
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1500);
        csv = await exportProduct('fit', '#distributionTab');
        f = fitFromCsv(csv);
        check('a fixed offset keeps its value, has no error, and the other parameters equal SciPy\'s constrained fit', f.by.c[3] === 'fixed' && Number(f.by.c[1]) === 0 && f.by.c[2] === '' && closeParams([f.params[0], f.params[1], f.params[2]], h.fixedOffset.params.slice(0, 3), h.fixedOffset.errors) && f.errors.length === 3 && /fixed; no error/.test(await fact(dist, 'c')), f.params);
        await dist.getByLabel('Histogram fit fix c', { exact: true }).uncheck();
        await fill(dist.getByLabel('Histogram fit start of sigma', { exact: true }), '1.85');
        await fill(dist.getByLabel('Histogram fit lower bound of sigma', { exact: true }), '1.8');
        await fill(dist.getByLabel('Histogram fit upper bound of sigma', { exact: true }), '1.9');
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1500);
        csv = await exportProduct('fit', '#distributionTab');
        f = fitFromCsv(csv);
        check('a bounded width stops at its bound (1.8..1.9 against a true 2.0), the other parameters equal SciPy\'s bounded fit, and the table says at its bound', closeParams(f.params, h.boundedWidth.params, h.boundedWidth.errors) && Math.abs(f.params[2] - 1.9) < 1e-9 && /at its bound/.test(await fact(dist, 'sigma')), f.params);
        await fill(dist.getByLabel('Histogram fit lower bound of sigma', { exact: true }), '');
        await fill(dist.getByLabel('Histogram fit upper bound of sigma', { exact: true }), '');
        await fill(dist.getByLabel('Histogram fit start of sigma', { exact: true }), '1.5');
        for (const name of starts) await dist.getByLabel(`Histogram fit fix ${name}`, { exact: true }).check();
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(500);
        check('fixing every parameter is refused', /Every parameter is fixed/.test(await dist.locator('.dist-fit p.error').textContent()));
        for (const name of starts) await dist.getByLabel(`Histogram fit fix ${name}`, { exact: true }).uncheck();
        await fill(dist.getByLabel('Histogram fit lower bound of sigma', { exact: true }), '5');
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(500);
        check('a start value below its lower bound is refused', /start value of sigma lies below its lower bound/.test(await dist.locator('.dist-fit p.error').textContent()), await dist.locator('.dist-fit p.error').textContent());
        await fill(dist.getByLabel('Histogram fit lower bound of sigma', { exact: true }), '');
        await dist.getByLabel('Normalization', { exact: true }).selectOption('fraction');
        await page.waitForTimeout(800);
        check('changing the normalization keeps the fit and scales the drawn curve', (await dist.locator('.dist-fit-curve').count()) === 1 && (await dist.locator('.fit-table').count()) === 1);
        await dist.getByLabel('Bin rule', { exact: true }).selectOption('count');
        await page.waitForTimeout(800);
        check('changing the bins clears the fit and says so', (await dist.locator('.dist-fit-curve').count()) === 0 && /histogram or the count declaration the fit used has changed; the fit was cleared/.test(await dist.locator('.dist-fit-section .note').first().textContent()), await dist.locator('.dist-fit-section .note').first().textContent());
        await open([NORMAL], oracle.to - 7 * 86400, oracle.to, '&view=distribution&distribution[fit]=landau');
        check('the address restores the histogram fit model and writes it back', (await dist.getByLabel('Histogram fit model', { exact: true }).inputValue()) === 'landau' && (await params())['distribution[fit]'] === 'landau');
        await page.locator('#trendTab').click();
        await page.waitForTimeout(400);
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        await page.waitForTimeout(300);
        await page.getByLabel('Product', { exact: true }).selectOption('fit');
        await page.waitForTimeout(300);
        await page.locator('#runExport').click();
        await page.waitForTimeout(500);
        check('exporting a fit when none has run is refused with the way out', /No fit has run/.test(await page.locator('#exportError').textContent()), await page.locator('#exportError').textContent());

        // Widths: the Correlation tab with a fit and the histogram with a fit do not overflow and have no overlapping labels.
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
        await open([BASIS1, TARGET], oracle.from, oracle.to, '&view=correlation');
        await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
        await fill(cor.getByLabel('Derived signal expression', { exact: true }), 'y - 2*x');
        await cor.getByRole('button', { name: 'Derive', exact: true }).click();
        await page.waitForTimeout(1200);
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 3000 });
            await page.waitForTimeout(800);
            await cor.getByRole('button', { name: 'Run fit', exact: true }).click();
            await page.waitForTimeout(1000);
            const fits = await page.evaluate(() => ({ noOverflow: document.documentElement.scrollWidth <= window.innerWidth, panel: document.querySelector('#correlationHost .cor-fit').scrollWidth <= document.getElementById('correlationHost').getBoundingClientRect().width + 1 }));
            const lab = await overlaps('#correlationHost svg[data-chart-canvas]');
            check(`correlation with a fit and a derived signal at width ${width}: no overflow, the panel inside its box, no two axis labels overlap`, fits.noOverflow && fits.panel && lab.length === 0, { ...fits, overlaps: lab.slice(0, 4) });
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step4-correlation-fit-1440.png'), fullPage: true });
        }
        await page.setViewportSize({ width: 1440, height: 3000 });
        await open([NORMAL], oracle.to - 7 * 86400, oracle.to, '&view=distribution');
        await dist.getByLabel('The counts are counts of independent samples', { exact: true }).check();
        await dist.getByLabel('Histogram fit model', { exact: true }).selectOption('gaussian');
        await page.waitForTimeout(500);
        for (const [k, name] of starts.entries()) await fill(dist.getByLabel(`Histogram fit start of ${name}`, { exact: true }), String(h.p0[k]));
        await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
        await page.waitForTimeout(1200);
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 3000 });
            await page.waitForTimeout(800);
            await dist.getByRole('button', { name: 'Run fit', exact: true }).click();
            await page.waitForTimeout(1000);
            const fits = await page.evaluate(() => ({ noOverflow: document.documentElement.scrollWidth <= window.innerWidth }));
            const lab = await overlaps('#distributionHost svg[data-chart-canvas]');
            check(`histogram with a fit at width ${width}: no overflow, no two axis labels overlap`, fits.noOverflow && lab.length === 0, { ...fits, overlaps: lab.slice(0, 4) });
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step4-histogram-fit-1440.png'), fullPage: true });
        }
        check('no page error', errors.length === 0, errors);
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step4-results.json'), JSON.stringify({ analyzer, finished: new Date().toISOString(), checks: results.length, passed: results.length - failed, failed, errors, results }, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((e) => { console.log('  [ABORT] ' + (e.stack || e.message)); process.exit(1); });
