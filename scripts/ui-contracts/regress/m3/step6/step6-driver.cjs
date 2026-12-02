/* T1 and T5 checks of step 6 on the packaged appliance: the options of the Distribution, Compare and Spectrum tabs and of the Trend
   tools in the address. An address with options restores them in the controls and writes them back; a changed control writes the
   address; a default is not written; an invalid field keeps its default and is not written; a copied address opens the same
   controls. Real Chromium against the generated signals of AnalyzerFixtureData. Results go to AA_RUN_DIR/step6-results.json. */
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
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600)}`);
};
const iso = (s) => new Date(s * 1000).toISOString();
const NORMAL = 'SR:GEN:NORMAL', SINE = 'SR:GEN:SINE', PATTERN = 'SR:GEN:PATTERN';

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
        const address = (pvs, from, to, extra = '') => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw${extra}`;
        const settled = async () => { await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 90000 }); await page.waitForTimeout(700); };
        const open = async (pvs, from, to, extra) => { await page.goto(address(pvs, from, to, extra)); await settled(); };
        const params = async () => { const q = new URLSearchParams(await page.evaluate(() => window.location.search)); const o = {}; for (const [k, v] of q) o[k] = v; return o; };
        const toolKeys = async () => Object.keys(await params()).filter((k) => /^(distribution|trend|compare|spectrum)\[/.test(k)).sort();
        const value = async (label) => page.getByLabel(label, { exact: true }).inputValue();
        const checked = async (label) => page.getByLabel(label, { exact: true }).isChecked();
        const from = oracle.sineFrom, to = oracle.sineTo;

        // 1. Every option of the four tools in one address: the controls show them and the page writes them back, nothing else.
        const given = {
            'distribution[signal]': SINE, 'distribution[view]': 'box', 'distribution[rule]': 'count', 'distribution[bins]': '50', 'distribution[normalize]': 'fraction', 'distribution[kde]': 'true', 'distribution[sigma]': '2.5',
            'trend[signal]': SINE, 'trend[rate]': 'true', 'trend[fit]': 'true', 'trend[limits]': 'true', 'trend[threshold]': '12', 'trend[side]': 'below',
            'compare[mode]': 'signals', 'compare[a]': SINE, 'compare[b]': PATTERN, 'compare[method]': 'ks',
            'spectrum[signal]': SINE, 'spectrum[view]': 'spectrogram', 'spectrum[interval]': '20', 'spectrum[gaps]': 'interpolate', 'spectrum[window]': 'blackman', 'spectrum[output]': 'amplitude', 'spectrum[log]': 'false', 'spectrum[padding]': 'power2', 'spectrum[segment]': '256', 'spectrum[overlap]': '0.75',
        };
        const extra = '&view=distribution&' + Object.entries(given).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
        // Three PVs, so that signal B of the comparison (the pattern) differs from its default, the first PV other than A.
        await open([NORMAL, SINE, PATTERN], from, to, extra);
        const p1 = await params();
        const written = Object.fromEntries(Object.entries(p1).filter(([k]) => /^(distribution|trend|compare|spectrum)\[/.test(k)));
        check('an address with every option of the four tools writes them all back, each with the value given, and no other tool field', JSON.stringify(Object.entries(written).sort()) === JSON.stringify(Object.entries(given).sort()), { missing: Object.keys(given).filter((k) => !(k in written)), extra: Object.keys(written).filter((k) => !(k in given)), differing: Object.keys(given).filter((k) => k in written && written[k] !== given[k]) });
        check('the Distribution controls show the options of the address', (await value('Distribution signal')) === SINE && (await value('Distribution view')) === 'box' && (await value('Bin rule')) === 'count' && (await value('Number of bins')) === '50' && (await value('Normalization')) === 'fraction' && (await checked('Kernel density')) && (await value('Standard deviations for the values beyond')) === '2.5');
        check('the Distribution tab draws the box plot of the signal named', (await page.locator('#distributionPanel').isVisible()) && (await page.locator('#distributionHost svg[data-chart-canvas]').count()) === 1 && /Box plot|box/i.test(await page.locator('#distributionHost').textContent()));
        await page.locator('#trendTab').click();
        await page.waitForTimeout(800);
        check('the Trend tools show the options of the address: the signal, the three checks on, the threshold 12 below', (await value('Trend tools signal')) === SINE && (await checked('Rate of change')) && (await checked('Slow trend')) && (await checked('Limits')) && (await value('Threshold value')) === '12' && (await value('Threshold side')) === 'below');
        check('the Trend tools compute from the restored options: the rate plot and the time beyond the threshold are on the page', (await page.locator('#trendTools2 .trend-rate-plot svg').count()) === 1 && /beyond|below 12/i.test(await page.locator('#trendTools2').textContent()), (await page.locator('#trendTools2 .trend-numbers').textContent()).slice(0, 200));
        await page.locator('#compareTab').click();
        await page.waitForTimeout(800);
        check('the Compare controls show the options of the address: two signals, A the sine, B the pattern, Kolmogorov-Smirnov', (await value('Compare mode')) === 'signals' && (await value('Compare signal A')) === SINE && (await value('Compare signal B')) === PATTERN && (await value('Comparison method')) === 'ks');
        await page.locator('#spectrumTab').click();
        await page.waitForTimeout(1500);
        check('the Spectrum controls show the options of the address', (await value('Spectrum signal')) === SINE && (await value('Spectrum view')) === 'spectrogram' && (await value('Resampling interval in seconds')) === '20' && (await value('Gap policy')) === 'interpolate' && (await value('Window')) === 'blackman' && (await value('Output')) === 'amplitude' && !(await checked('Logarithmic value axis')) && (await value('Zero padding')) === 'power2' && (await value('Segment length')) === '256' && (await value('Segment overlap')) === '0.75');
        const prep = await page.locator('#spectrumHost .spec-preparation').textContent();
        check('the Spectrum view computes from the restored options: the preparation names the typed interval of 20 s and the Blackman window, and the spectrogram is drawn', /even interval of 20\.00 s \(typed\)/.test(prep) && /Window: Blackman/.test(prep) && (await page.locator('#spectrumHost .spec-cell').count()) > 0 && /256 samples, 192 overlapping/.test(await page.locator('#spectrumHost').textContent()), prep.slice(-200));
        check('the view of the address is kept beside the tool options', p1.view === 'distribution');

        // 2. A copied address opens the same controls: the written address itself, opened again.
        const copied = await page.evaluate(() => window.location.href);
        await page.goto(copied);
        await settled();
        await page.locator('#spectrumTab').click();
        await page.waitForTimeout(1200);
        check('the address the page wrote, opened again, restores the same Spectrum controls and writes the same tool fields', (await value('Window')) === 'blackman' && (await value('Segment overlap')) === '0.75' && (await value('Resampling interval in seconds')) === '20' && JSON.stringify(await toolKeys()) === JSON.stringify(Object.keys(given).sort()));

        // 3. Defaults are not written: a plain address has no tool field, whatever the tab.
        await open([NORMAL, SINE], from, to, '&view=spectrum');
        check('a plain address writes no tool field', (await toolKeys()).length === 0, await toolKeys());
        await page.locator('#distributionTab').click();
        await page.waitForTimeout(600);
        await page.locator('#compareTab').click();
        await page.waitForTimeout(600);
        check('visiting the tabs without changing an option writes no tool field', (await toolKeys()).length === 0, await toolKeys());

        // 4. A changed control writes its field; set back to the default, the field goes.
        await page.locator('#spectrumTab').click();
        await page.waitForTimeout(800);
        await page.getByLabel('Window', { exact: true }).selectOption('blackman');
        await page.waitForTimeout(500);
        check('choosing the Blackman window writes spectrum[window]=blackman', (await params())['spectrum[window]'] === 'blackman', await toolKeys());
        await page.getByLabel('Window', { exact: true }).selectOption('hann');
        await page.waitForTimeout(500);
        check('choosing the Hann window again removes the field', !('spectrum[window]' in (await params())), await toolKeys());
        const interval = page.getByLabel('Resampling interval in seconds', { exact: true });
        await interval.fill('20'); await interval.dispatchEvent('change'); await page.waitForTimeout(800);
        check('typing the interval 20 writes spectrum[interval]=20', (await params())['spectrum[interval]'] === '20');
        await interval.fill(''); await interval.dispatchEvent('change'); await page.waitForTimeout(800);
        check('an empty interval removes the field', !('spectrum[interval]' in (await params())));
        await page.getByLabel('Spectrum signal', { exact: true }).selectOption(SINE);
        await page.waitForTimeout(800);
        check('choosing the second signal writes spectrum[signal]; the first signal is the default and is not written', (await params())['spectrum[signal]'] === SINE);
        await page.locator('#distributionTab').click();
        await page.waitForTimeout(600);
        await page.getByLabel('Bin rule', { exact: true }).selectOption('count');
        await page.waitForTimeout(400);
        const bins = page.getByLabel('Number of bins', { exact: true });
        await bins.fill('50'); await bins.dispatchEvent('change'); await page.waitForTimeout(600);
        await page.getByLabel('Kernel density', { exact: true }).check();
        await page.waitForTimeout(600);
        check('the bin rule, the bins and the kernel density write distribution[rule]=count, distribution[bins]=50 and distribution[kde]=true', (await params())['distribution[rule]'] === 'count' && (await params())['distribution[bins]'] === '50' && (await params())['distribution[kde]'] === 'true');
        await page.locator('#trendTab').click();
        await page.waitForTimeout(600);
        const threshold = page.getByLabel('Threshold value', { exact: true });
        await threshold.fill('11'); await threshold.dispatchEvent('change'); await page.waitForTimeout(800);
        await page.getByLabel('Threshold side', { exact: true }).selectOption('below');
        await page.waitForTimeout(600);
        check('the threshold and its side write trend[threshold]=11 and trend[side]=below', (await params())['trend[threshold]'] === '11' && (await params())['trend[side]'] === 'below');
        await page.locator('#compareTab').click();
        await page.waitForTimeout(600);
        await page.getByLabel('Comparison method', { exact: true }).selectOption('ad');
        await page.waitForTimeout(600);
        check('the comparison method writes compare[method]=ad, and the proposed range B is not written', (await params())['compare[method]'] === 'ad' && !('compare[from]' in (await params())));
        const fromB = page.getByLabel('Range B from', { exact: true });
        const bStart = new Date((from - 7200) * 1000), bEnd = new Date((from - 3600) * 1000);
        // A datetime-local field keeps the shortest form: without seconds when they are zero.
        const local = (d) => d.toISOString().slice(0, 19).replace(/:00$/, '');
        await fromB.fill(local(bStart)); await fromB.dispatchEvent('change');
        const toB = page.getByLabel('Range B to', { exact: true });
        await toB.fill(local(bEnd)); await toB.dispatchEvent('change');
        await page.waitForTimeout(800);
        const p4 = await params();
        check('a range B set by hand writes compare[from] and compare[to] as the times given', p4['compare[from]'] === bStart.toISOString() && p4['compare[to]'] === bEnd.toISOString(), { from: p4['compare[from]'], to: p4['compare[to]'] });
        const href4 = await page.evaluate(() => window.location.href);
        await page.goto(href4);
        await settled();
        await page.locator('#compareTab').click();
        await page.waitForTimeout(800);
        check('opened again, range B of the address stays in the fields instead of the proposal', (await value('Range B from')).startsWith(bStart.toISOString().slice(0, 16)) && (await value('Range B to')).startsWith(bEnd.toISOString().slice(0, 16)), { from: await value('Range B from'), to: await value('Range B to') });

        // 5. Invalid fields keep their defaults and are not written; a signal that is not selected falls back to the first.
        const bad = '&view=spectrum&distribution[bins]=0&distribution[view]=pie&distribution[sigma]=99&trend[threshold]=abc&trend[side]=left&trend[rate]=yes&compare[a]=NOT%3AA%3APV&compare[method]=t&compare[from]=2026-11-01T00%3A00%3A00Z&spectrum[interval]=-5&spectrum[window]=kaiser&spectrum[segment]=100&spectrum[overlap]=0.9&spectrum[signal]=NOT%3AA%3APV';
        await open([NORMAL, SINE], from, to, bad);
        check('invalid fields of every tool are not written back', (await toolKeys()).length === 0, await toolKeys());
        check('the Spectrum controls keep their defaults for the invalid fields and the signal is the first PV', (await value('Spectrum signal')) === NORMAL && (await value('Resampling interval in seconds')) === '' && (await value('Window')) === 'hann' && (await value('Segment length')) === 'auto' && (await value('Segment overlap')) === '0.5');
        await page.locator('#distributionTab').click();
        await page.waitForTimeout(600);
        check('the Distribution controls keep their defaults for the invalid fields', (await value('Number of bins')) === '20' && (await value('Distribution view')) === 'histogram' && (await value('Standard deviations for the values beyond')) === '3');
        await page.locator('#trendTab').click();
        await page.waitForTimeout(600);
        check('the Trend tools keep their defaults for the invalid fields', (await value('Threshold value')) === '' && (await value('Threshold side')) === 'above' && !(await checked('Rate of change')));
        await page.locator('#compareTab').click();
        await page.waitForTimeout(600);
        check('the Compare controls keep their defaults: signal A the first PV, chi-square, and a from without a to leaves the proposal', (await value('Compare signal A')) === NORMAL && (await value('Comparison method')) === 'chi2' && !('compare[from]' in (await params())));

        // 6. The Export tab's address of this view carries the tool fields.
        await page.locator('#spectrumTab').click();
        await page.waitForTimeout(600);
        await page.getByLabel('Window', { exact: true }).selectOption('blackman');
        await page.waitForTimeout(600);
        const exportTab = page.locator('#analysisTabs, body').getByRole('tab', { name: 'Export' });
        if (await exportTab.count()) {
            await exportTab.first().click();
            await page.waitForTimeout(600);
        }
        const linkText = await page.evaluate(() => { const e = [...document.querySelectorAll('input, textarea, a')].find((x) => /spectrum%5Bwindow%5D=blackman|spectrum\[window\]=blackman/.test(x.value || x.href || '')); return e ? (e.value || e.href) : null; });
        check('the address of this view in the page (Copy link or the menu entry) carries spectrum[window]=blackman', linkText !== null, linkText && linkText.slice(0, 120));
        check('no page error', errors.length === 0, errors);
    } finally {
        await browser.close();
    }
    fs.writeFileSync(path.join(RUN_DIR, 'step6-results.json'), JSON.stringify({ analyzer, finished: new Date().toISOString(), checks: results.length, passed: results.length - failed, failed, errors, results }, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((e) => { console.log('  [ABORT] ' + (e.stack || e.message)); process.exit(1); });
