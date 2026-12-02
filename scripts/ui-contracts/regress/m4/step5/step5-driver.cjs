/* T3 and T6 checks of the Dependency tab on the packaged appliance: real mouse and keyboard in Chromium against the generated
   signals of AnalyzerFixtureData, with every number compared with step5-oracle.json (NumPy and SciPy over the means the server
   returned for the same requests). The exact values are read from the data attributes of the tables of the page. A signal served
   from the HTTP boundary (a constant, a few intervals, a multiple of another) stands for the inputs the fixture cannot make.
   Results go to AA_RUN_DIR/step5-results.json. */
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
const rel = (a, b, r = 1e-9) => Math.abs(a - b) <= r * Math.abs(b) + 1e-12;
const BASIS = Array.from({ length: 16 }, (_, k) => `SR:GEN:BASIS:${String(k + 1).padStart(2, '0')}`);
const TARGET = 'SR:GEN:TARGET', CORRA = 'SR:GEN:CORR:A', CORRB = 'SR:GEN:CORR:B', SLOW = 'SR:GEN:SLOW', NORMAL = 'SR:GEN:NORMAL', MESSAGE = 'SR:OP:MESSAGE';
const FIVE = [TARGET, ...BASIS.slice(0, 4)];
const TWENTY = [...BASIS, TARGET, CORRA, CORRB, SLOW];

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
        const dep = page.locator('#dependencyHost');
        const address = (pvs, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(oracle.from)}&to=${iso(oracle.to)}&interval=PT600S&view=dependency${extra}`;
        const pageSettled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 180000 }); };
        const depSettled = async () => {
            await page.waitForFunction(() => {
                const host = document.getElementById('dependencyHost');
                const status = host.querySelector('[role="status"]');
                return status && !/Loading the means/.test(status.textContent) && (status.textContent.length > 0 || host.querySelector('.dep-body').children.length > 0);
            }, null, { timeout: 180000 });
            await page.waitForTimeout(500);
        };
        const open = async (pvs, extra) => { await page.goto(address(pvs, extra)); await pageSettled(); await depSettled(); };
        const choose = async (label, value) => { await dep.getByLabel(label, { exact: true }).selectOption(value); await depSettled(); };
        const message = () => dep.locator('[role="status"]').first().textContent();
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };
        const fact = (name) => dep.locator(`.dep-summary tr[data-row="${name}"] td`).textContent();
        const tableNumbers = (selector) => page.evaluate((sel) => [...document.querySelectorAll(sel + ' tbody tr')].map((tr) => ({ name: tr.querySelector('th').textContent, r: [...tr.querySelectorAll('td')].map((td) => Number(td.dataset.r)) })), selector);
        const rows = (selector) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((tr) => ({ ...tr.dataset })), selector);
        const matrixMatches = (table, o, order) => table.length === order.length && table.every((row, i) => row.name === o.names[order[i]] && row.r.every((v, j) => rel(v, o.corr[order[i]][order[j]])));

        // The tab is available and its summary names the common interval, the alignment and the coverage.
        await open(FIVE);
        const five = oracle.five;
        check('the Dependency tab is available with three signals and shows the correlation matrix first', (await page.locator('#dependencyTab').getAttribute('aria-disabled')) === null && (await dep.getByLabel('Dependency view', { exact: true }).inputValue()) === 'matrix' && (await dep.locator('.dep-heatmap').count()) === 1);
        const align = /(\d+) of (\d+) intervals used, (\d+) dropped/.exec(await fact('Alignment'));
        check('the summary names the interval, the intervals used of those in any signal and the dropped, as the oracle aligns them', /means over 600 s; 5 signals/.test(await fact('Interval')) && align && +align[1] === five.common && +align[2] === five.union && +align[3] === five.dropped, { text: await fact('Alignment'), oracle: [five.common, five.union, five.dropped] });
        const shares = await rows('.dep-coverage tbody tr');
        check('the coverage table lists each signal with the number of its intervals', shares.length === 5 && (await dep.locator('.dep-coverage tbody tr').first().locator('td').first().textContent()) === String(five.counts[0]));
        let table = await tableNumbers('.dep-table');
        check('the matrix numbers equal NumPy to 1e-9 and its rows follow the leaf order of the SciPy average linkage', matrixMatches(table, five, five.order), { order: five.order, names: table.map((t) => t.name) });
        check('the dendrogram has one merge fewer than signals, and the heatmap one cell per pair with a button for each off-diagonal one', (await dep.locator('path.dep-dendrogram').count()) === 4 && (await dep.locator('.dep-cell').count()) === 25 && (await dep.locator('.dep-cell[role="button"]').count()) === 20);
        const condition = Number(/^([0-9.e+-]+)/.exec(await fact('Condition number'))[1]);
        check('the condition number equals np.linalg.cond of the correlation matrix', rel(condition, five.condition, 2e-3), { page: condition, oracle: five.condition });

        await choose('Dependency view', 'mutual');
        table = await tableNumbers('.dep-table');
        check('the mutual information matrix equals the NumPy binned estimate of every pair to 1e-9, with the entropy on the diagonal, in the order of the clustering', table.length === 5 && table.every((row, i) => row.name === five.names[five.order[i]] && row.r.every((v, j) => rel(v, five.miMatrix[five.order[i]][five.order[j]], 1e-9))) && (await dep.locator('.dep-cell[role="button"]').count()) === 20 && /not cause/.test(await dep.locator('.dep-body > p.note:not(.dep-readout)').textContent()));
        await choose('Dependency view', 'matrix');

        // A cell opens the Correlation tab with the two signals of the cell and the same range; keyboard and hover.
        const cell = dep.locator('.dep-cell[role="button"]').nth(3);
        const [cx, cy] = [await cell.getAttribute('data-x'), await cell.getAttribute('data-y')];
        await cell.hover();
        check('hovering a cell reads its value and the signals of its row and column', new RegExp(`${cy.replace(/[:]/g, ':')} against ${cx}: -?[0-9.]+`).test(await dep.locator('.dep-readout').textContent()), await dep.locator('.dep-readout').textContent());
        await cell.click();
        await page.waitForTimeout(1500);
        const q = await params();
        check('a selected cell opens the Correlation tab with the same range and its two signals as X and Y', q.view === 'correlation' && q['correlation[x]'] !== undefined && (await page.locator('#correlationPanel').isVisible()) && (await page.getByLabel('Correlation signal X', { exact: true }).inputValue()) === cx && (await page.getByLabel('Correlation signal Y', { exact: true }).inputValue()) === cy && q.from === iso(oracle.from), { cx, cy, q });
        await page.locator('#dependencyTab').click();
        await depSettled();
        const first = dep.locator('.dep-cell[role="button"][tabindex="0"]');
        await first.focus();
        const before = [await first.getAttribute('data-x'), await first.getAttribute('data-y')];
        await page.keyboard.press('ArrowRight');
        const focused = await page.evaluate(() => { const e = document.activeElement; return { x: e.dataset.x, y: e.dataset.y, tab: e.getAttribute('tabindex') }; });
        check('the arrow keys move the focus from cell to cell with one tab stop, skipping the diagonal', focused.tab === '0' && (focused.x !== before[0] || focused.y !== before[1]) && (await dep.locator('.dep-cell[role="button"][tabindex="0"]').count()) === 1, { before, focused });
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1200);
        check('Enter on a focused cell opens the Correlation tab', (await params()).view === 'correlation' && (await page.getByLabel('Correlation signal X', { exact: true }).inputValue()) === focused.x);
        await page.locator('#dependencyTab').click();
        await depSettled();

        // The ranking: mutual information with the target, in the order of the oracle.
        await choose('Dependency view', 'ranking');
        let rank = await rows('.dep-ranking tbody tr');
        check('the ranking lists the other signals by mutual information in the order of the oracle, each value equal to the NumPy binned estimate', rank.length === 4 && rank.map((r) => r.signal).join() === five.rank.join() && rank.every((r) => rel(Number(r.mi), five.mi[r.signal], 1e-9)), { page: rank.map((r) => r.signal), oracle: five.rank });
        const rankText = await dep.locator('.dep-ranking').textContent();
        check('the ranking says that it is association and not cause, names the bins, and shows Pearson and Spearman', /not cause/.test(await dep.locator('.dep-body > p.note').textContent()) && /16 equal-width bins/.test(await dep.locator('.dep-body > p.note').textContent()) && new RegExp(five.pearson[five.rank[0]].toFixed(4).replace('-', '-?')).test(rankText) && new RegExp(Math.abs(five.spearman[five.rank[0]]).toFixed(4)).test(rankText));
        await choose('Dependency target signal', BASIS[0]);
        rank = await rows('.dep-ranking tbody tr');
        const fb = oracle.fiveB1;
        check('choosing another target ranks the others against it, and the address carries the target', rank.map((r) => r.signal).join() === fb.rank.join() && rank.every((r) => rel(Number(r.mi), fb.mi[r.signal], 1e-9)) && (await params())['dependency[target]'] === BASIS[0] && (await params())['dependency[view]'] === 'ranking');
        await choose('Dependency target signal', TARGET);

        // The scatter plot matrix: the target and the five signals most associated with it.
        await choose('Dependency view', 'scatter');
        const panels = await rows('.dep-panel');
        const named = new Set(panels.map((p) => p.x));
        check('the scatter plot matrix has a panel per pair of the target and its most associated signals, with their points', panels.length === 25 && [...named].sort().join() === [TARGET, ...five.rank.slice(0, 4)].sort().join() && panels.filter((p) => p.count).every((p) => Number(p.count) <= 300 && Number(p.count) > 100), { named: [...named] });

        // The partial correlation.
        await choose('Dependency view', 'partial');
        table = await tableNumbers('.dep-table');
        check('the partial correlation equals the inverse-matrix formula of NumPy to 1e-9, in the order of the clustering', table.length === 5 && table.every((row, i) => row.name === five.names[five.order[i]] && row.r.every((v, j) => rel(v, five.partial[five.order[i]][five.order[j]], 1e-9) || Math.abs(v - five.partial[five.order[i]][five.order[j]]) < 1e-9)));

        // The multiple regression recovers the coefficients the target was made with, and equals NumPy.
        await choose('Dependency view', 'regression');
        let terms = await rows('.dep-regression tbody tr');
        const reg = five.regression;
        const truth = { 'SR:GEN:BASIS:01': 2.0, 'SR:GEN:BASIS:02': -1.5, 'SR:GEN:BASIS:03': 0.5, 'SR:GEN:BASIS:04': 0.0 };
        check('the regression coefficients, errors and standardised coefficients equal NumPy to 1e-9', terms.length === 5 && terms.every((t, k) => rel(Number(t.coefficient), reg.params[k]) && rel(Number(t.error), reg.errors[k]) && (k === 0 || rel(Number(t.standardised), reg.standardised[k - 1]))));
        check('each coefficient lies within four standard errors of the value the target was made with', terms.slice(1).every((t, k) => Math.abs(Number(t.coefficient) - truth[reg.predictors[k]]) <= 4 * Number(t.error)) && Math.abs(Number(terms[0].coefficient) - 5) <= 4 * Number(terms[0].error), terms.map((t) => [t.term, t.coefficient, t.error]));
        const fitRows = await rows('.dep-fit tbody tr');
        check('R squared and the chi-square per degree of freedom equal NumPy, and the residuals of every common interval are drawn', rel(Number(fitRows[0].value), reg.rSquared) && rel(Number(fitRows[1].value), reg.chi2PerDof) && /degrees of freedom/.test(await dep.locator('.dep-fit').textContent()) && (await dep.locator('.dep-residual').first().getAttribute('data-count')) === String(five.common));
        check('the regression says that a fit is not a cause and that consecutive means are not independent', /not a cause/.test(await dep.locator('.dep-body > p.note').textContent()) && /not independent/.test(await dep.locator('.dep-body > p.note').textContent()));

        // The principal components.
        await choose('Dependency view', 'pca');
        const comps = await rows('.dep-pca tbody tr');
        const loads = await page.evaluate(() => [...document.querySelectorAll('.dep-loadings tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => Number(td.dataset.v))));
        check('the eigenvalues and shares equal NumPy, add up to the number of signals, and the components are the unit vectors of NumPy', comps.length === 5 && comps.every((c, k) => rel(Number(c.eigenvalue), five.pca.eigenvalues[k], 1e-8) && rel(Number(c.share), five.pca.share[k], 1e-8)) && Math.abs(comps.reduce((s, c) => s + Number(c.eigenvalue), 0) - 5) < 1e-9 && loads.every((v, k) => v.every((x, j) => Math.abs(x - five.pca.components[k][j]) < 1e-8)), comps.map((c) => c.eigenvalue));

        check('the components beyond the independent directions of the signals carry a variance at the level of the added noise (three generating signals and one independent: one component is left)', Number(comps[4].eigenvalue) < 0.01 && Number(comps[3].eigenvalue) > 0.5, comps.map((c) => Number(c.eigenvalue).toFixed(4)));

        // Removing signals from the selection recomputes at once, and no number of the larger selection stays.
        await choose('Dependency view', 'matrix');
        await page.getByRole('button', { name: `Remove ${BASIS[3]}`, exact: true }).click();
        await depSettled();
        table = await tableNumbers('.dep-table');
        check('removing a signal recomputes the matrix of the four that are left, without the removed one', table.length === 4 && !table.some((t) => t.name === BASIS[3]) && /4 signals/.test(await fact('Interval')) && (await dep.locator('.dep-coverage tbody tr').count()) === 4);
        await page.getByRole('button', { name: `Remove ${BASIS[2]}`, exact: true }).click();
        await depSettled();
        check('with three signals left the matrix has three rows', (await tableNumbers('.dep-table')).length === 3);
        await page.getByRole('button', { name: `Remove ${BASIS[1]}`, exact: true }).click();
        await depSettled();
        check('with two signals left the tab says so and keeps no matrix, table or summary of the larger selection', /2 selected\./.test(await message()) && (await dep.locator('.dep-table, .dep-heatmap, .dep-coverage').count()) === 0 && (await dep.locator('.dep-summary').textContent()) === '');

        // Twenty signals: the matrix, the ranking, the scatter plot matrix, the regression on nineteen signals.
        await open(TWENTY);
        const tw = oracle.twenty;
        const alignTw = /(\d+) of (\d+) intervals used, (\d+) dropped/.exec(await fact('Alignment'));
        check('twenty signals give the alignment of the oracle (the slower signal sets the intervals), and a heatmap of 400 cells', alignTw && +alignTw[1] === tw.common && +alignTw[2] === tw.union && +alignTw[3] === tw.dropped && (await dep.locator('.dep-cell').count()) === 400 && (await dep.locator('path.dep-dendrogram').count()) === 19, { text: await fact('Alignment'), oracle: [tw.common, tw.union, tw.dropped] });
        const heat = await dep.locator('.dep-heatmap').boundingBox();
        const tabBox = await page.locator('#dependencyTab').boundingBox();
        check('with twenty signals the matrix still starts within 500 px under the tab, the coverage of each signal being a closed list that opens', heat.y - tabBox.y < 500 && (await dep.locator('details.dep-coverage-box').getAttribute('open')) === null && (await dep.locator('details.dep-coverage-box summary').textContent()).startsWith('Coverage of each signal'), { offset: heat.y - tabBox.y });
        await dep.locator('details.dep-coverage-box summary').click();
        check('opening the coverage list shows one row for each of the twenty signals', (await dep.locator('.dep-coverage tbody tr:visible').count()) === 20);
        await dep.locator('details.dep-coverage-box summary').click();
        table = await tableNumbers('.dep-table');
        check('the 20 by 20 matrix equals NumPy to 1e-9 in the leaf order of the SciPy average linkage', matrixMatches(table, tw, tw.order), { order: tw.order });
        const condTw = Number(/^([0-9.e+-]+)/.exec(await fact('Condition number'))[1]);
        check('the condition number of the twenty signals equals np.linalg.cond', rel(condTw, tw.condition, 2e-3), { page: condTw, oracle: tw.condition });
        await choose('Dependency view', 'mutual');
        table = await tableNumbers('.dep-table');
        check('the 20 by 20 mutual information matrix equals NumPy to 1e-9 in the order of the clustering', table.length === 20 && table.every((row, i) => row.name === tw.names[tw.order[i]] && row.r.every((v, j) => rel(v, tw.miMatrix[tw.order[i]][tw.order[j]], 1e-9))));
        await choose('Dependency view', 'ranking');
        await choose('Dependency target signal', TARGET);
        rank = await rows('.dep-ranking tbody tr');
        check('the ranking of the nineteen others equals the oracle in order and value', rank.length === 19 && rank.map((r) => r.signal).join() === tw.rank.join() && rank.every((r) => rel(Number(r.mi), tw.mi[r.signal], 1e-9)));
        await choose('Dependency view', 'scatter');
        check('the scatter plot matrix keeps to the target and five signals', (await dep.locator('.dep-panel').count()) === 36 && /the 5 of the other 19 signals most associated/.test(await dep.locator('.dep-body > p.note').textContent()));
        await choose('Dependency view', 'regression');
        terms = await rows('.dep-regression tbody tr');
        const rg = tw.regression;
        check('the regression on nineteen signals equals NumPy to 1e-9 in coefficients and errors', terms.length === 20 && terms.every((t, k) => rel(Number(t.coefficient), rg.params[k], 1e-8) && rel(Number(t.error), rg.errors[k], 1e-8)), { dof: rg.dof });
        const bad = terms.slice(1).filter((t, k) => { const want = { 'SR:GEN:BASIS:01': 2, 'SR:GEN:BASIS:02': -1.5, 'SR:GEN:BASIS:03': 0.5 }[rg.predictors[k]] ?? 0; return Math.abs(Number(t.coefficient) - want) > 4 * Number(t.error); }).map((t) => t.term);
        check('every coefficient of the regression on nineteen signals lies within four standard errors of the value the target was made with', bad.length === 0, bad);
        await choose('Dependency view', 'pca');
        check('the twenty eigenvalues equal NumPy', (await rows('.dep-pca tbody tr')).every((c, k) => rel(Number(c.eigenvalue), tw.pca.eigenvalues[k], 1e-7) || Math.abs(Number(c.eigenvalue) - tw.pca.eigenvalues[k]) < 1e-9));

        // The interval: a chosen interval of 60 s changes the means, the alignment and the matrix; the address carries it.
        await choose('Dependency view', 'matrix');
        await choose('Dependency interval', '60');
        const t60 = oracle.twenty60;
        table = await tableNumbers('.dep-table');
        const align60 = /(\d+) of (\d+) intervals used, (\d+) dropped/.exec(await fact('Alignment'));
        check('a chosen interval of 60 s gives the means, the alignment and the matrix of the oracle for that interval, and the address carries it', /means over 60 s/.test(await fact('Interval')) && align60 && +align60[1] === t60.common && +align60[3] === t60.dropped && matrixMatches(table, t60, t60.order) && (await params())['dependency[interval]'] === '60', { oracle: [t60.common, t60.union, t60.dropped], text: await fact('Alignment') });

        await choose('Dependency view', 'ranking');
        rank = await rows('.dep-ranking tbody tr');
        check('at 60 s the ranking equals the oracle, and the two signals that carry the most of the target rank among the first three', rank.length === 19 && rank.map((r) => r.signal).join() === t60.rank.join() && rank.every((r) => rel(Number(r.mi), t60.mi[r.signal], 1e-9)) && ['SR:GEN:BASIS:01', 'SR:GEN:BASIS:02'].every((n) => rank.slice(0, 3).map((r) => r.signal).includes(n)), rank.slice(0, 4).map((r) => [r.signal, r.mi]));

        // The page shows raw samples: the tab averages them over the automatic interval and says so.
        await page.goto(address(FIVE).replace('interval=PT600S', 'interval=raw'));
        await pageSettled();
        await depSettled();
        check('with raw samples on the page the tab averages over the automatic interval of the range and says so', /means over 371 s/.test(await fact('Interval')) && /the page shows raw samples/.test(await fact('Interval')), await fact('Interval'));

        // Input checks.
        await open([TARGET, BASIS[0]]);
        check('two signals are refused with the range asked for and no matrix or number', /Select three to twenty archived signals for the Dependency tab; 2 selected\./.test(await message()) && (await dep.locator('.dep-table').count()) === 0 && (await dep.locator('.dep-heatmap').count()) === 0, await message());
        await open([...TWENTY, NORMAL]);
        check('twenty-one signals are refused, naming how many to remove', /21 signals are selected; the Dependency tab takes at most 20\. Remove 1 of them\./.test(await message()) && (await dep.locator('.dep-heatmap').count()) === 0, await message());
        await open([TARGET, BASIS[0], BASIS[1], MESSAGE]);
        check('a signal without numeric means is named and the analysis is refused with no stale number', new RegExp(`${MESSAGE}`).test(await message()) && (await dep.locator('.dep-table').count()) === 0 && (await dep.locator('.dep-heatmap').count()) === 0, await message());

        await page.goto(address(FIVE, '&dependency[interval]=10').replace(`from=${iso(oracle.from)}`, `from=${iso(oracle.to - 30 * 86400)}`));
        await pageSettled();
        await depSettled();
        check('a range of 30 days at 10 s holds too many intervals: refused with their number before any means are retrieved, naming the way out', /The range holds 259200 intervals of 10 s; the Dependency tab takes at most 100000 per signal\. Choose a longer interval or a shorter range\./.test(await message()) && (await dep.locator('.dep-table, .dep-heatmap').count()) === 0, await message());
        const mean = async (route, mutate) => {
            const response = await route.fetch();
            const body = await response.json();
            mutate(body, route.request().url());
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
        };
        const pvOf = (url) => new URL(url).searchParams.get('pv');
        // A retrieval that fails is named, and a change of the view tries it again.
        let broken = true;
        await page.route('**/getData.json*', (route) => (pvOf(route.request().url()) === `meanSample_600(${BASIS[2]})` && broken ? route.fulfill({ status: 500, contentType: 'text/plain', body: 'broken' }) : route.continue()));
        await open(FIVE);
        check('a signal whose means cannot be read is named with the reason, and no matrix of the others is drawn', new RegExp(`The means of ${BASIS[2]} \\(.*\\) could not be read; the Dependency tab needs every signal\\. Change the view or the interval to try again\\.`).test(await message()) && (await dep.locator('.dep-table, .dep-heatmap').count()) === 0, await message());
        broken = false;
        await choose('Dependency view', 'ranking');
        check('changing the view tries the retrieval again and the analysis then runs', (await dep.locator('.dep-ranking').count()) === 1, await message());
        await page.unroute('**/getData.json*');
        // A constant signal (served from the HTTP boundary).
        await page.route('**/getData.json*', (route) => (pvOf(route.request().url()) === `meanSample_600(${TARGET})` ? mean(route, (body) => { for (const s of body[0].data) s.val = 3; }) : route.continue()));
        await open(FIVE);
        check('a signal that does not vary over the common intervals is named and the analysis is refused', new RegExp(`${TARGET} does not vary over the ${five.common} common intervals`).test(await message()) && (await dep.locator('.dep-table').count()) === 0, await message());
        await page.unroute('**/getData.json*');
        // Too few common intervals: one signal keeps five of its intervals.
        await page.route('**/getData.json*', (route) => (pvOf(route.request().url()) === `meanSample_600(${BASIS[1]})` ? mean(route, (body) => { body[0].data = body[0].data.slice(0, 5); }) : route.continue()));
        await open(FIVE);
        check('too few common intervals are refused with the count and the way out, and the coverage names the thin signal', new RegExp(`5 of ${five.union} intervals hold every signal; the Dependency tab needs at least 10`).test(await message()) && /Coverage/.test(await dep.locator('.dep-summary').textContent()) && new RegExp(BASIS[1]).test(await fact('Coverage')) && (await dep.locator('.dep-table').count()) === 0, await message());
        await page.unroute('**/getData.json*');
        // A signal that is exactly twice another: the matrix shows, the partial correlation and the regression are refused naming the pair.
        await page.route('**/getData.json*', async (route) => {
            if (pvOf(route.request().url()) !== `meanSample_600(${BASIS[1]})`) return route.continue();
            const other = new URL(route.request().url());
            other.searchParams.set('pv', `meanSample_600(${BASIS[0]})`);
            const twin = await context.request.get(other.toString());
            const body = await twin.json();
            for (const s of body[0].data) s.val *= 2;
            return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
        });
        await open(FIVE);
        check('signals that are multiples of each other still give the matrix, with an infinite or very large condition number named', (await dep.locator('.dep-heatmap').count()) === 1 && /infinite|e\+1\d|[0-9]{7,}/.test(await fact('Condition number')) && /unreliable/.test(await fact('Condition number')), await fact('Condition number'));
        await choose('Dependency view', 'partial');
        check('the partial correlation of signals that move together is refused, naming the pair', new RegExp(`${BASIS[0]} and ${BASIS[1]} \\(r 1\\.0000\\)`).test(await message()) && (await dep.locator('.dep-table').count()) === 0, await message());
        await choose('Dependency view', 'regression');
        check('the regression on signals that move together is refused, naming the pair', new RegExp(`${BASIS[0]} and ${BASIS[1]} \\(r 1\\.0000\\)`).test(await message()) && (await dep.locator('.dep-regression').count()) === 0, await message());
        await page.unroute('**/getData.json*');

        // The address: the options restore and are written back; invalid ones keep their defaults; defaults are not written.
        await open(FIVE, `&dependency[view]=ranking&dependency[target]=${encodeURIComponent(BASIS[1])}&dependency[interval]=60`);
        const q2 = await params();
        check('an address with the Dependency options restores the view, the target and the interval and writes them back', (await dep.getByLabel('Dependency view', { exact: true }).inputValue()) === 'ranking' && (await dep.getByLabel('Dependency target signal', { exact: true }).inputValue()) === BASIS[1] && /means over 60 s/.test(await fact('Interval')) && q2['dependency[view]'] === 'ranking' && q2['dependency[target]'] === BASIS[1] && q2['dependency[interval]'] === '60', q2);
        await open(FIVE, '&dependency[view]=cube&dependency[target]=NOPE&dependency[interval]=7');
        const q3 = await params();
        check('invalid Dependency options keep their defaults and are not written', (await dep.getByLabel('Dependency view', { exact: true }).inputValue()) === 'matrix' && (await dep.getByLabel('Dependency interval', { exact: true }).inputValue()) === 'auto' && !Object.keys(q3).some((k) => k.startsWith('dependency[')), q3);
        await open(FIVE);
        check('a plain address writes no Dependency option', !Object.keys(await params()).some((k) => k.startsWith('dependency[')));

        // The information card, the tab order and the widths.
        await page.getByRole('button', { name: /About Dependency/ }).click();
        const cardBox = page.locator('#infoCard');
        await cardBox.waitFor();
        const card = await cardBox.textContent();
        check('the information card says what the matrix, the ranking and the conditioning mean, with In short first', /Dependency: what do the matrix and its numbers say\?/.test(card) && /In short/.test(card) && /It is association; it does not say which signal drives which/.test(card) && /Conditioning/.test(card), card.slice(0, 200));
        await page.keyboard.press('Escape');
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 3000 });
            await page.waitForTimeout(700);
            await open(TWENTY);
            const fits = await page.evaluate(() => ({ noOverflow: document.documentElement.scrollWidth <= window.innerWidth, wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1 && !e.closest('.dep-heatmap-wrap, .dep-table-wrap, #analysisTabs')).slice(0, 4).map((e) => { const chain = []; for (let n = e; n && n !== document.body && chain.length < 5; n = n.parentElement) chain.push(`${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${n.className && typeof n.className === 'string' ? '.' + n.className.split(' ')[0] : ''}`); return `${chain.join(' < ')} right ${Math.round(e.getBoundingClientRect().right)} ${e.textContent.slice(0, 20)}`; }), wrapScrolls: document.querySelector('.dep-heatmap-wrap').scrollWidth >= document.querySelector('.dep-heatmap-wrap').clientWidth }));
            check(`the twenty-signal matrix at width ${width}: the page does not overflow and the matrix scrolls inside its own box`, fits.noOverflow && fits.wrapScrolls, fits);
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step5-matrix-1440.png'), fullPage: true });
            await choose('Dependency view', 'regression');
            const fits2 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
            check(`the regression of nineteen signals at width ${width} does not overflow the page`, fits2);
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step5-regression-1440.png'), fullPage: true });
            await choose('Dependency view', 'scatter');
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step5-scatter-1440.png'), fullPage: true });
        }
        check('no page error was raised', errors.length === 0, errors);
    } catch (error) {
        failed += 1;
        console.log('  [ABORT] ' + (error && error.stack ? error.stack : error));
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step5-results.json'), JSON.stringify({ results, errors }, null, 1));
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})();
