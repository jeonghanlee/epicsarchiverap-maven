/* T1 and T5 checks of the Compare tab on the packaged appliance: real mouse and keyboard in Chromium against the generated signals of
   AnalyzerFixtureData, with the numbers compared with step4-oracle.json (NumPy and SciPy over the same samples). Results go to
   AA_RUN_DIR/step4-results.json; the exit status is 1 when a check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { tabAlert } = require('../tab-alert.cjs');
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
// A datetime-local field keeps the shortest form: without seconds and milliseconds when both are zero.
const local = (s) => new Date(s * 1000).toISOString().slice(0, 19).replace(/:00$/, '');
const closeText = (text, expected) => {
    const clean = text.replace('−', '-').trim().split(' ')[0];
    // A mean that is zero by construction (a sine over whole periods) reads as noise of the order of 1e-17 on either side.
    if (Math.abs(expected) < 1e-9) return Math.abs(Number(clean)) < 1e-9;
    const exponent = /e[-+]?\d+/i.test(clean);
    const decimals = (/^[-+]?\d+\.(\d+)/.exec(clean) || [, ''])[1].length;
    const tolerance = exponent ? Math.abs(expected) * 6e-3 : 0.5 * 10 ** -decimals + 1e-9 * Math.abs(expected);
    return Math.abs(Number(clean) - expected) <= tolerance;
};
const rel = (a, b, r = 1e-4) => Math.abs(a - b) <= r * Math.abs(b) + 1e-12;
const pAgrees = (text, p) => (p < 0.001 ? /less than 0\.001/.test(text) : Math.abs(Number(/p-value (\d\.\d+)/.exec(text)[1]) - p) <= (p < 0.1 ? 6e-5 : 6e-4));

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 2400 }, timezoneId: 'UTC' });
        const page = await context.newPage();
        page.on('pageerror', (e) => { errors.push(e.message); console.log('  [PAGEERROR] ' + e.message); });
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
        const dataRequests = [];
        page.on('request', (r) => { if (r.url().includes('/data/getData.json')) dataRequests.push(r.url()); });
        const host = page.locator('#compareHost');
        const address = (pvs, from, to, extra = '&interval=raw') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}${extra}&view=compare`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 90000 }); await page.waitForTimeout(600); };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const run = async () => { await page.getByRole('button', { name: 'Run comparison' }).click(); await page.waitForTimeout(1500); if ((await host.locator('.cmp-table').count()) === 0) console.log('  [DEBUG] no result after the run: ' + JSON.stringify((await host.innerText()).slice(0, 500))); };
        const status = () => host.locator('p[role="status"]').first().textContent();
        const row = (name) => host.locator(`tr[data-row="${name}"] td`).allTextContents();
        const testText = async (m) => { await host.getByLabel('Comparison method', { exact: true }).selectOption(m); await page.waitForTimeout(300); return (await host.locator('.cmp-test-result, .cmp-test-refusal').first().textContent()); };
        const num = (text, re) => Number(re.exec(text)[1]);
        const tableAgrees = async (o) => {
            const n = await row('Samples'), mean = await row('Mean'), sd = await row('Standard deviation');
            const diffMean = mean[2] ?? '', diffSd = sd[2] ?? '';
            return Number(n[0]) === o.a.n && Number(n[1]) === o.b.n && closeText(mean[0], o.a.mean) && closeText(mean[1], o.b.mean) && closeText(sd[0], o.a.sd) && closeText(sd[1], o.b.sd)
                && closeText(diffMean.split('±')[0], o.meanDiff) && closeText(diffMean.split('±')[1], o.meanDiffError) && closeText(diffSd.split('±')[0], o.sdDiff) && closeText(diffSd.split('±')[1], o.sdDiffError);
        };
        const testsAgree = async (o) => {
            const out = {};
            const chi = await testText('chi2');
            out.chi2 = o.refusals.chi2 ? /fewer than 5 samples/.test(chi) : (rel(num(chi, /statistic ([\d.e+-]+)/), o.chi2.statistic) && num(chi, /(\d+) degrees/) === o.chi2.degrees && num(chi, /on (\d+) bins/) === o.chi2.bins && pAgrees(chi, o.chi2.p));
            const ks = await testText('ks');
            out.ks = rel(num(ks, /is ([\d.e+-]+),/), o.ks.statistic) && pAgrees(ks, o.ks.p) && /asymptotic/.test(ks);
            const ad = await testText('ad');
            const sig = o.ad.significance;
            out.ad = rel(num(ad, /statistic ([\d.e+-]+)/), o.ad.statistic) && (sig <= 0.001 + 1e-12 ? /not above 0\.001/.test(ad) : sig >= 0.25 - 1e-12 ? /not below 0\.25/.test(ad) : Math.abs(Number(/significance (\d\.\d+)/.exec(ad)[1]) - sig) <= 6e-4);
            return { out, chi, ks, ad };
        };

        // Two ranges of the normal sample: A the last 3.5 days, B proposed as the 3.5 days before it.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        check('open: view=compare shows the Compare tab selected, with range B proposed as the preceding range of the same duration',
            (await page.locator('#compareTab').getAttribute('aria-selected')) === 'true' && (await page.locator('#comparePanel').isVisible())
            && (await host.getByLabel('Range B from', { exact: true }).inputValue()) === local(oracle.end - 2 * 302400) && (await host.getByLabel('Range B to', { exact: true }).inputValue()) === local(oracle.end - 302400)
            && /proposed as the range of the same duration just before A/.test(await host.locator('.cmp-proposal').textContent()), { tab: await page.locator('#compareTab').getAttribute('aria-selected'), from: await host.getByLabel('Range B from', { exact: true }).inputValue(), to: await host.getByLabel('Range B to', { exact: true }).inputValue(), expected: [local(oracle.end - 2 * 302400), local(oracle.end - 302400)] });
        check('before the run: no result, and the page says what to do', /select Run comparison/.test(await status()) && (await host.locator('.cmp-table').count()) === 0);
        dataRequests.length = 0;
        await run();
        const s1 = oracle.normalRanges;
        check('two ranges of the normal sample: counts, means, spreads and their differences with errors equal NumPy', await tableAgrees(s1), { n: await row('Samples'), mean: await row('Mean') });
        const labels = await host.locator('.cmp-label').allTextContents();
        check('the labels name each side with its unit, its range and its source', labels.length === 2 && /^A: SR:GEN:NORMAL \(V\)/.test(labels[0]) && /^B: SR:GEN:NORMAL \(V\)/.test(labels[1]) && /raw samples/.test(labels[0]) && /raw samples/.test(labels[1]), labels);
        check('range B was retrieved at the resolution of A: one request for B', dataRequests.length === 1 && /from=/.test(dataRequests[0]), dataRequests.length);
        const trendCounts = await host.locator('.cmp-trend').evaluateAll((e) => e.map((x) => Number(x.dataset.count)));
        check('the two trends hold the samples inside their ranges', JSON.stringify(trendCounts) === JSON.stringify([s1.a.n, s1.b.n]), trendCounts);
        const barSums = await page.evaluate(() => ['a', 'b'].map((s) => [...document.querySelectorAll(`#compareHost .cmp-bar-${s}`)].reduce((t, e) => t + Number(e.dataset.count), 0)));
        check('the bars of the two distributions add up to the two sample counts', JSON.stringify(barSums) === JSON.stringify([s1.a.n, s1.b.n]), barSums);
        const t1 = await testsAgree(s1);
        check('three tests of two ranges of one distribution equal SciPy (chi-square, Kolmogorov-Smirnov, Anderson-Darling)', t1.out.chi2 && t1.out.ks && t1.out.ad, t1);
        check('the method select shows another test without retrieving anything', dataRequests.length === 1);
        check('a test result carries the independence caution', /treats the samples as independent/.test(await host.locator('.cmp-test').textContent()));

        // The weekend against the weekday before it: a known difference of 4 kW.
        await open(['SR:GEN:PATTERN'], oracle.patternFrom, oracle.patternTo);
        await run();
        const s2 = oracle.patternRanges;
        check('a weekend against a weekday: the numbers equal NumPy and the mean difference is -4 kW within 0.2', (await tableAgrees(s2)) && Math.abs(s2.meanDiff + 4) < 0.2, { diff: (await row('Mean'))[2] });
        const t2 = await testsAgree(s2);
        check('a weekend against a weekday: the three tests equal SciPy and tell the ranges apart (p less than 0.001)', t2.out.chi2 && t2.out.ks && t2.out.ad && /less than 0\.001/.test(t2.ks), t2);

        // Two signals.
        await open(['SR:GEN:NORMAL', 'SR:GEN:SINE'], oracle.signalsFrom, oracle.signalsTo);
        await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
        await page.waitForTimeout(300);
        check('two signals: B is the second signal and the range fields give way to the signal field', (await host.getByLabel('Compare signal B', { exact: true }).inputValue()) === 'SR:GEN:SINE' && !(await host.getByLabel('Range B from', { exact: true }).isVisible()));
        await run();
        const s3 = oracle.signals;
        const labels3 = await host.locator('.cmp-label').allTextContents();
        check('two signals: the numbers equal NumPy', await tableAgrees(s3) && /^A: SR:GEN:NORMAL/.test(labels3[0]) && /^B: SR:GEN:SINE/.test(labels3[1]), { n: await row('Samples') });
        const t3 = await testsAgree(s3);
        check('two signals: the three tests equal SciPy', t3.out.chi2 && t3.out.ks && t3.out.ad, t3);

        // Unlike units are not compared.
        await open(['SR:GEN:NORMAL', 'SR:GEN:PATTERN'], oracle.signalsFrom, oracle.signalsTo);
        await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
        await run();
        const nu = await row('Samples'), mu = await row('Mean');
        check('unlike units: the page says the units differ, and shows no overlay, no difference column and no test',
            /units differ/.test(await host.locator('.cmp-units').textContent()) && (await host.locator('.cmp-bar-a').count()) === 0 && (await host.locator('thead th').allTextContents()).join('|') === '|A|B'
            && /units differ/.test(await host.locator('.cmp-test-refusal').textContent()));
        check('unlike units: each signal keeps its own numbers, equal to NumPy', Number(nu[0]) === oracle.unlike.a.n && Number(nu[1]) === oracle.unlike.b.n && closeText(mu[0], oracle.unlike.a.mean) && closeText(mu[1], oracle.unlike.b.mean), { nu, mu });
        check('unlike units: the two trends are not drawn on one scale (each has its own axis unit)', (await page.locator('#compareHost .cmp-plot svg[data-chart-canvas]').count()) === 2);

        // Input checks.
        await open(['SR:GEN:SINE'], oracle.smallFrom, oracle.smallTo);
        await run();
        const s5 = oracle.small;
        const n5 = await row('Samples');
        check('six samples in A and five in B (B has the duration of A, 59 s): the numbers are shown and equal NumPy', Number(n5[0]) === s5.a.n && Number(n5[1]) === s5.b.n && s5.a.n === 6 && s5.b.n === 5 && await tableAgrees(s5), n5);
        const refused = [await testText('chi2'), await testText('ks'), await testText('ad')];
        check('six and five samples: every test is refused with the least number of samples and shows no p-value', refused.every((t) => /at least 8 samples/.test(t) && !/p-value/.test(t)), refused);
        await open(['SR:GEN:SINE'], oracle.mediumFrom, oracle.mediumTo);
        await run();
        const s6 = oracle.medium;
        const t6 = await testsAgree(s6);
        check('twenty samples in each range: the chi-square test is refused for sparse bins exactly when SciPy shows them sparse, and the other tests equal SciPy', t6.out.chi2 && t6.out.ks && t6.out.ad && (!s6.refusals.chi2 || /fewer than 5 samples/.test(t6.chi)), { sparse: s6.refusals.chi2 ?? null, cells: s6.cells, below5: s6.sparse, chi: t6.chi.slice(0, 200) });
        await open(['SR:GEN:NORMAL'], oracle.signalsFrom, oracle.signalsTo);
        await host.getByLabel('Range B from', { exact: true }).fill(local(oracle.end - 4 * 86400));
        await host.getByLabel('Range B from', { exact: true }).dispatchEvent('change');
        await host.getByLabel('Range B to', { exact: true }).fill(local(oracle.end - 2 * 86400));
        await host.getByLabel('Range B to', { exact: true }).dispatchEvent('change');
        await run();
        check('range B that overlaps A: refused with the reason and no result is shown', /overlaps range A/.test(await status()) && (await host.locator('.cmp-table').count()) === 0, await status());
        // The fill of a date and time field fires its own change event; a second one would see the restored, valid value.
        await host.getByLabel('Range B from', { exact: true }).fill(local(oracle.end));
        await page.waitForTimeout(300);
        check('range B that ends before it starts: refused with the reason and the last valid range stays in the fields', /start before its end/.test(await tabAlert(host).textContent())
            && (await host.getByLabel('Range B from', { exact: true }).inputValue()) === local(oracle.end - 4 * 86400),
            { alert: await tabAlert(host).textContent(), from: await host.getByLabel('Range B from', { exact: true }).inputValue(), expected: local(oracle.end - 4 * 86400) });

        // A result is cleared when what it used changes.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await run();
        const hadResult = (await host.locator('.cmp-table').count()) === 1;
        await page.locator('#fromTime').fill(local(oracle.end - 2 * 86400));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        check('a result is cleared when the selected range changes, and the page says to run again', hadResult && (await host.locator('.cmp-table').count()) === 0 && /has changed/.test(await status()) && /Run comparison/.test(await status()), await status());
        await page.locator('#fromTime').fill(local(oracle.normalFrom));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        check('the proposal of range B follows the new range A while B has not been edited', (await host.getByLabel('Range B to', { exact: true }).inputValue()) === local(oracle.normalFrom));
        await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
        await page.waitForTimeout(300);
        check('a signal comparison of one selected signal is refused with the reason', await (async () => { await run(); return /needs two selected signals/.test(await status()); })(), await status());

        // A comparison started and then the selected range changes while range B is on its way: the old result is not shown.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        const bFrom = iso(oracle.end - 2 * 302400);
        await page.route('**/data/getData.json**', async (route) => {
            if (route.request().url().includes(encodeURIComponent(bFrom))) await new Promise((r) => setTimeout(r, 4000));
            await route.continue();
        });
        await page.getByRole('button', { name: 'Run comparison' }).click();
        await page.waitForTimeout(600);
        const loading = await status();
        await page.locator('#fromTime').fill(local(oracle.end - 2 * 86400));
        await page.getByRole('button', { name: 'Show', exact: true }).click();
        await settled();
        await page.waitForTimeout(5000);
        check('the range changes while B is loading: no result of the old ranges is shown and the page says to run again', /Loading range B/.test(loading) && (await host.locator('.cmp-table').count()) === 0 && /changed while range B was loading/.test(await status()), { loading, status: await status() });
        await page.unroute('**/data/getData.json**');
        // A comparison given up by changing the mode while range B is on its way leaves no loading text.
        await open(['SR:GEN:NORMAL', 'SR:GEN:SINE'], oracle.normalFrom, oracle.normalTo);
        await page.route('**/data/getData.json**', async (route) => {
            if (route.request().url().includes(encodeURIComponent(bFrom))) await new Promise((r) => setTimeout(r, 4000));
            await route.continue();
        });
        await page.getByRole('button', { name: 'Run comparison' }).click();
        await page.waitForTimeout(600);
        const loadingBefore = await status();
        await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
        await page.waitForTimeout(5500);
        check('a comparison given up by changing the mode while B is loading: no loading text stays and no result appears', /Loading range B/.test(loadingBefore) && !/Loading range B/.test(await status()) && (await host.locator('.cmp-table').count()) === 0, { loadingBefore, after: await status() });
        await page.unroute('**/data/getData.json**');

        // A string signal on either side: over the generated range it holds no samples; over a recent range it holds string samples, which are not numeric.
        for (const [pvs, a, b] of [[['SR:GEN:NORMAL', 'SR:OP:MESSAGE'], 'SR:GEN:NORMAL', 'SR:OP:MESSAGE'], [['SR:OP:MESSAGE', 'SR:GEN:NORMAL'], 'SR:OP:MESSAGE', 'SR:GEN:NORMAL']]) {
            const side = a === 'SR:OP:MESSAGE' ? 'A' : 'B';
            await open(pvs, oracle.signalsFrom, oracle.signalsTo);
            await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
            await host.getByLabel('Compare signal A', { exact: true }).selectOption(a);
            await host.getByLabel('Compare signal B', { exact: true }).selectOption(b);
            await run();
            check(`a string signal as ${side} over a range without its samples: refused as holding no samples, with no result`, new RegExp(`signal ${side} holds no samples`).test(await status()) && (await host.locator('.cmp-table').count()) === 0, await status());
        }
        const recent = Math.floor(Date.now() / 1000);
        await open(['SR:OP:MESSAGE', 'SR:BEAM:CURRENT'], recent - 900, recent + 5);
        await host.getByLabel('Compare mode', { exact: true }).selectOption('signals');
        await run();
        check('a string signal as A over a range that holds its string samples: refused as having no numeric scalar samples, with no result', /signal A has no numeric scalar samples; the comparison reads numeric scalars only/.test(await status()) && (await host.locator('.cmp-table').count()) === 0, await status());

        // The default interval: both sides are means over the same number of seconds.
        await page.goto(`${analyzer}?pv=SR%3AGEN%3ANORMAL&from=${iso(oracle.normalFrom)}&to=${iso(oracle.normalTo)}&view=compare`);
        await settled();
        await run();
        const means = await host.locator('.cmp-label').allTextContents();
        const sec = means.map((t) => /means over (\d+) s/.exec(t)?.[1]);
        check('the default interval: both ranges are means over the same number of seconds and the page says that the numbers describe the means', sec[0] && sec[0] === sec[1] && /describe the means/.test(await host.locator('.cmp-source').textContent()), { sec, labels: means });

        // The Distribution tab over a range that starts inside the data counts the samples inside the range only.
        await page.goto(`${analyzer}?pv=SR%3AGEN%3ANORMAL&from=${iso(oracle.distributionFrom)}&to=${iso(oracle.distributionTo)}&interval=raw&view=distribution`);
        await settled();
        const dn = Number((await page.locator('#distributionHost .dist-summary tr', { hasText: 'Samples' }).locator('td').first().textContent()).trim());
        const summaryN = await page.evaluate(() => { const heads = [...document.querySelectorAll('#summary thead th')].map((h) => h.textContent.trim()); const at = heads.indexOf('Samples'); const cells = [...document.querySelector('#summary tbody tr').children]; return Number(cells[at].textContent.trim()); });
        check('Distribution over a range inside the data: its sample count equals that of the samples inside the range and the Summary of the page', dn === oracle.distributionInside.n && dn === summaryN, { dn, summaryN, expected: oracle.distributionInside.n });

        // A range that starts between two samples: the retrieval also returns the last record before it, which is not a sample of the range.
        await page.goto(`${analyzer}?pv=SR%3AGEN%3ANORMAL&from=${iso(oracle.unalignedFrom)}&to=${iso(oracle.distributionTo)}&interval=raw&view=distribution`);
        await settled();
        const returned = await page.evaluate(async ([a, b]) => { const q = new URLSearchParams({ pv: 'SR:GEN:NORMAL', from: a, to: b }); const body = await (await fetch(`../../data/getData.json?${q}`)).json(); return body[0].data.length; }, [iso(oracle.unalignedFrom), iso(oracle.distributionTo)]);
        const un = Number((await page.locator('#distributionHost .dist-summary tr', { hasText: 'Samples' }).locator('td').first().textContent()).trim());
        check('a range that starts between two samples: the retrieval returns the record before it, and the Distribution counts the samples inside the range only', returned === oracle.unalignedReturned && un === oracle.unalignedInside, { returned, expectedReturned: oracle.unalignedReturned, distribution: un, expectedInside: oracle.unalignedInside });

        // The information card, the keyboard and the widths.
        await open(['SR:GEN:NORMAL'], oracle.normalFrom, oracle.normalTo);
        await page.getByRole('button', { name: /About Compare/ }).click();
        const card = page.locator('#infoCard');
        await card.waitFor();
        const titles = await card.locator('dt').allTextContents();
        check('the information card says what is compared, with In short first, and names the tests, the independence and the means', /^Compare:/.test(await card.locator('h4').textContent()) && titles[0] === 'In short' && ['Ranges and signals', 'Tests', 'Means'].every((t) => titles.includes(t)) && /independent samples/.test(await card.textContent()), titles);
        await page.keyboard.press('Escape');
        check('Escape closes the card', (await page.locator('#infoCard').count()) === 0);
        await host.getByLabel('Compare mode', { exact: true }).focus();
        const order = [];
        // A date and time field has one tab stop for each of its parts, so the labels are listed once each, in order.
        for (let i = 0; i < 24; i += 1) { const label = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 24)); if (order[order.length - 1] !== label) order.push(label); await page.keyboard.press('Tab'); }
        check('keyboard: the tab order follows the controls', order[0] === 'Compare mode' && order.indexOf('Compare signal A') === 1 && order.indexOf('Range B from') === 2 && order.indexOf('Range B to') === 3 && order.indexOf('Comparison method') === 4 && order.indexOf('Run comparison') === 5, order);
        await run();
        for (const width of [1440, 720, 320]) {
            await page.setViewportSize({ width, height: 2400 });
            await page.waitForTimeout(700);
            await run();
            const fits = await page.evaluate(() => {
                const plots = [...document.querySelectorAll('#compareHost .cmp-plot')].map((e) => e.getBoundingClientRect());
                const host = document.getElementById('compareHost').getBoundingClientRect();
                return { noOverflow: document.documentElement.scrollWidth <= window.innerWidth, inside: plots.every((r) => r.right <= host.right + 1), stacked: plots.length === 2 && plots[1].top >= plots[0].bottom - 1, side: plots.length === 2 && plots[1].left > plots[0].left + 50 };
            });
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
            const tableBox = await page.evaluate(() => { const b = document.querySelector('#compareHost .cmp-table-box'); return { scroll: b.scrollWidth, client: b.clientWidth }; });
            check(`width ${width}: the numbers table fits its box without sideways scrolling`, tableBox.scroll <= tableBox.client + 1, tableBox);
            const dist = await overlaps('#compareHost .cmp-distribution svg[data-chart-canvas]');
            check(`width ${width}: no two labels of the distribution plot overlap (tick labels and axis names)`, dist.texts >= 3 && dist.pairs.length === 0, dist);
            check(`width ${width}: no page-wide horizontal overflow, the plots inside their box, ${width >= 720 ? 'side by side' : 'stacked'}`, fits.noOverflow && fits.inside && (width >= 720 ? fits.side : fits.stacked), fits);
            if (width === 1440) await page.screenshot({ path: path.join(RUN_DIR, 'step4-compare-1440.png'), fullPage: true });
            if (width === 320) await page.screenshot({ path: path.join(RUN_DIR, 'step4-compare-320.png'), fullPage: true });
        }
    } finally {
        await browser.close();
    }
    const summary = { analyzer, finished: new Date().toISOString(), checks: results, passed: results.length - failed, failed, errors };
    fs.writeFileSync(path.join(RUN_DIR, 'step4-results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    for (const e of errors) console.log('  [ERR] ' + e);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log('  [ABORT] ' + (error.stack || error.message));
    fs.writeFileSync(path.join(RUN_DIR, 'step4-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
