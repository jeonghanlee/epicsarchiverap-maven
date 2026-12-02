/* T3 checks of the Analyzer Data and Export tabs on the packaged appliance: the page runs each product through real
   browser input, the driver keeps the JSON the page received from the retrieval, and the independent Python oracle
   rebuilds every CSV from that JSON and compares it. Results go to AA_RUN_DIR/t3-results.json; the exit status is 1
   when a check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const ORACLE = path.join(__dirname, 't3-oracle.py');
const PVS = ['SR:BEAM:CURRENT', 'SR:RF:CAV1:TEMP'];
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 400)}`);
};
const save = (name, content) => { const file = path.join(RUN_DIR, name); fs.writeFileSync(file, content); return file; };
const oracle = (args) => {
    try {
        return JSON.parse(execFileSync('python3', ['-I', ORACLE, ...args], { encoding: 'utf8' }));
    } catch (error) {
        const out = String(error.stdout || '').trim();
        try { return JSON.parse(out); } catch (ignored) { return { ok: false, mismatches: [out || String(error.message).slice(0, 300)] }; }
    }
};

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version() };
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
        const page = await context.newPage();
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
        // The JSON the page receives, by decoded URL (and the body of the one POST), for the oracle.
        const responses = new Map();
        const requests = [];
        page.on('request', (request) => { if (/\/data\/getData/.test(request.url())) requests.push(decodeURIComponent(request.url())); });
        page.on('response', async (response) => {
            const url = decodeURIComponent(response.url());
            if (!/\/data\/getData/.test(url) || response.status() !== 200) return;
            try {
                const text = await response.text();
                const key = response.request().method() === 'POST' ? `POST ${url} ${response.request().postData()}` : url;
                responses.set(key, text);
            } catch (error) { /* a response the page abandoned */ }
        });
        const downloads = [];
        page.on('download', (download) => downloads.push(download));
        const to = new Date(Date.now() - 5000);
        const from = new Date(to.getTime() - 120000);
        const address = `${analyzer}?${PVS.map((pv) => `pv=${encodeURIComponent(pv)}`).join('&')}&from=${from.toISOString()}&to=${to.toISOString()}`;
        const loaded = () => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent);
        let serverRetries = 0;
        await page.goto(address);
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        if ((await page.locator('#message').textContent()) !== '2 signals retrieved.') {
            serverRetries += 1;
            errors.length = 0;
            await page.reload();
            await page.waitForFunction(() => document.getElementById('message').textContent === '2 signals retrieved.', null, { timeout: 60000 });
        }
        meta.serverRetries = serverRetries;
        await page.waitForSelector('#trend-chart svg[data-chart-canvas]');
        const zone = await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
        meta.zone = zone;
        const settled = async () => { await page.waitForTimeout(300); await page.waitForFunction(loaded, null, { timeout: 30000 }); };
        const bodyOf = (pattern) => {
            const key = [...responses.keys()].find((url) => pattern.test(url));
            return key ? responses.get(key) : null;
        };
        const jsonFile = (name, text) => save(name, text);
        const fromIso = from.toISOString(), toIso = to.toISOString();
        const displayUrl = (pv) => new RegExp(`^(?!POST).*pv=meanSample_1\\(${pv.replace(/[:.]/g, '\\$&')}\\)&from=${fromIso}&to=${toIso}$`);
        const rawUrl = (pv, f, t) => new RegExp(`^(?!POST).*pv=${pv.replace(/[:.]/g, '\\$&')}&from=${f}&to=${t}$`);
        const opUrl = (op, pv, f, t) => new RegExp(`^(?!POST).*pv=${op}\\(${pv.replace(/[:.]/g, '\\$&')}\\)&from=${f}&to=${t}$`);
        const atTimeBody = (f) => bodyOf(new RegExp(`^POST .*getDataAtTime\\?at=${f}&searchPeriod=P1D `));

        // The Data tab lists the samples in view with their source fields.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Data' }).click();
        const dataRows = await page.locator('#dataSamples tbody tr').count();
        const firstTime = dataRows ? await page.locator('#dataSamples tbody tr').first().locator('td').nth(1).textContent() : '';
        const firstSeverity = dataRows ? await page.locator('#dataSamples tbody tr').first().locator('td').nth(3).textContent() : '';
        const displayDocs = PVS.map((pv) => bodyOf(displayUrl(pv)));
        const inView = displayDocs.reduce((sum, text) => sum + (text ? JSON.parse(text)[0].data.filter((s) => s.secs * 1000 + Math.floor((s.nanos || 0) / 1e6) >= from.getTime() && s.secs * 1000 + Math.floor((s.nanos || 0) / 1e6) <= to.getTime()).length : 0), 0);
        check('data: the Data tab lists the samples in view with ISO times and severity names', dataRows > 0 && dataRows === inView && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?[+-]\d{2}:\d{2}$/.test(firstTime.trim()) && ['NONE', 'MINOR', 'MAJOR', 'INVALID'].includes(firstSeverity.trim()), { dataRows, inView, firstTime, firstSeverity });
        check('export: nothing is exported and no observation is requested when the page opens', downloads.length === 0 && !requests.some((url) => url.includes('getDataAtTime')), { downloads: downloads.length });

        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        const form = page.locator('#exportForm');
        const choose = async (label, value) => { await form.getByLabel(label, { exact: true }).selectOption(value); };
        // A value is set through the DOM (a datetime-local input refuses fill with milliseconds) and the change event the form listens to is dispatched.
        const type = async (label, value) => form.getByLabel(label, { exact: true }).evaluate((element, text) => { element.value = text; element.dispatchEvent(new Event('input', { bubbles: true })); element.dispatchEvent(new Event('change', { bubbles: true })); }, value);
        const tick = async (label, on) => { const box = form.getByLabel(label, { exact: true }); if (on) await box.check(); else await box.uncheck(); };
        const run = page.locator('#runExport');
        // A product either downloads or explains why it did not; the explanation ends the wait and is thrown as the failure.
        const download = async (name) => {
            await page.evaluate(() => { document.getElementById('exportError').textContent = ''; });
            const explained = page.waitForFunction(() => document.getElementById('exportError').textContent.trim() !== '', null, { timeout: 30000 })
                .then(async () => { throw new Error(`export refused: ${await page.locator('#exportError').textContent()}`); });
            const arrived = page.waitForEvent('download', { timeout: 30000 });
            explained.catch(() => {});
            arrived.catch(() => {});
            await run.click();
            const item = await Promise.race([arrived, explained]);
            const file = path.join(RUN_DIR, name);
            await item.saveAs(file);
            await page.waitForTimeout(200);
            return file;
        };
        const exportError = () => page.locator('#exportError').textContent();

        // Raw samples, long, alarms, ISO times: compared with the JSON the page received.
        await choose('Product', 'data');
        await choose('Range', 'view');
        await choose('Source', 'raw');
        await choose('Layout', 'long');
        await tick('Severity and status', true);
        await choose('Values', 'source');
        await choose('Time', 'iso');
        const rawCsv = await download('t3-raw-long.csv');
        const rawDocs = PVS.map((pv) => bodyOf(rawUrl(pv, fromIso, toIso)));
        check('export: raw samples are retrieved once per PV for the range', rawDocs.every(Boolean), { urls: requests.filter((u) => /pv=SR:[A-Z:0-9]+&from/.test(u)).length });
        let verdict = oracle(['--case', 'raw', '--csv', rawCsv, '--from', fromIso, '--to', toIso, '--zone', zone, ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', jsonFile(`t3-raw-${i}.json`, rawDocs[i] || '[]')])]);
        check('export: the raw CSV matches the retrieval JSON row by row (time, value, severity, status)', verdict.ok && verdict.rows > 0, verdict);

        // The samples shown, over the shown range.
        await choose('Source', 'plot');
        const plotCsv = await download('t3-plot-long.csv');
        verdict = oracle(['--case', 'plot', '--csv', plotCsv, '--from', fromIso, '--to', toIso, '--zone', zone, ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', jsonFile(`t3-display-${i}.json`, displayDocs[i] || '[]')])]);
        check('export: the Plot CSV holds the displayed means and matches their JSON', verdict.ok && verdict.rows > 0, verdict);

        // Optimized bins: 10 bins over 120 s give an interval of 12 s; the effective interval and count are in the metadata.
        await choose('Source', 'optimized');
        await type('Bins', '10');
        const optCsv = await download('t3-optimized-long.csv');
        const means = PVS.map((pv) => bodyOf(opUrl('meanSample_12', pv, fromIso, toIso)));
        const mins = PVS.map((pv) => bodyOf(opUrl('minSample_12', pv, fromIso, toIso)));
        const maxs = PVS.map((pv) => bodyOf(opUrl('maxSample_12', pv, fromIso, toIso)));
        const optText = fs.readFileSync(optCsv, 'utf8');
        verdict = means.every(Boolean) && mins.every(Boolean) && maxs.every(Boolean)
            ? oracle(['--case', 'optimized', '--csv', optCsv, '--from', fromIso, '--to', toIso, '--zone', zone,
                ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', jsonFile(`t3-mean12-${i}.json`, means[i]), '--min', jsonFile(`t3-min12-${i}.json`, mins[i]), '--max', jsonFile(`t3-max12-${i}.json`, maxs[i])])])
            : { ok: false, mismatches: ['operator responses missing'] };
        check('export: optimized bins retrieve mean, min and max at the effective interval, the CSV names the mean column and matches them', verdict.ok && verdict.rows > 0 && /# requested bins: 10/.test(optText) && /# interval: 12 s/.test(optText) && /bins returned/.test(optText) && /^time,pv,mean,min,max/m.test(optText), { ...verdict, metadata: undefined });

        // Linear interpolation over the shown range: the preceding observation comes from getDataAtTime.
        await choose('Source', 'interpolated');
        await type('Step (s)', '1.5');
        await type('Gap (s)', '');
        const interCsv = await download('t3-interpolated-long.csv');
        const atTime = atTimeBody(fromIso);
        verdict = atTime
            ? oracle(['--case', 'interpolated', '--csv', interCsv, '--from', fromIso, '--to', toIso, '--zone', zone, '--step', '1.5', '--at-time', jsonFile('t3-attime-view.json', atTime),
                ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-raw-${i}.json`])])
            : { ok: false, mismatches: ['no getDataAtTime response'] };
        const interText = fs.readFileSync(interCsv, 'utf8');
        check('export: the interpolation uses the preceding observation from getDataAtTime and matches the oracle', verdict.ok && verdict.rows > 0 && /interpolated/.test(interText) && /# preceding observation: data\/getDataAtTime/.test(interText) && requests.filter((u) => u.includes('getDataAtTime')).length === 1, { ...verdict, metadata: undefined });

        // A typed range that starts before the archive, with a step that does not divide it, in the wide layout: no preceding
        // observation, no_bracket rows, no extra end row, two PVs on one grid.
        // The first stored sample of each PV, read over the last hour, places the range before the archive began.
        const hourAgo = new Date(from.getTime() - 3600000).toISOString();
        const startDocs = await Promise.all(PVS.map(async (pv) => (await page.request.get(`${retrieval}/data/getData.json?pv=${encodeURIComponent(pv)}&from=${hourAgo}&to=${toIso}`)).json()));
        const firstRawSecs = Math.min(...startDocs.map((doc) => doc[0].data[0].secs));
        const earlyFrom = new Date((firstRawSecs - 60) * 1000);
        const earlyTo = new Date(earlyFrom.getTime() + 120000);
        const localInput = (ms) => page.evaluate((t) => { const d = new Date(t); const p = (n, w = 2) => String(n).padStart(w, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`; }, ms);
        await choose('Range', 'custom');
        await type('Export from', await localInput(earlyFrom.getTime()));
        await type('Export to', await localInput(earlyTo.getTime()));
        await choose('Layout', 'wide');
        await type('Step (s)', '7');
        const wideCsv = await download('t3-interpolated-wide.csv');
        const earlyIso = earlyFrom.toISOString(), earlyToIso = earlyTo.toISOString();
        const earlyRaw = PVS.map((pv) => bodyOf(rawUrl(pv, earlyIso, earlyToIso)));
        const earlyAt = atTimeBody(earlyIso);
        verdict = earlyRaw.every(Boolean) && earlyAt
            ? oracle(['--case', 'interpolated', '--csv', wideCsv, '--from', earlyIso, '--to', earlyToIso, '--zone', zone, '--step', '7', '--layout', 'wide', '--at-time', jsonFile('t3-attime-early.json', earlyAt),
                ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', jsonFile(`t3-raw-early-${i}.json`, earlyRaw[i])])])
            : { ok: false, mismatches: ['early responses missing'] };
        const wideText = fs.readFileSync(wideCsv, 'utf8');
        const wideLines = wideText.split('\n').filter((line) => line && !line.startsWith('#'));
        check('export: a range before the archive gives no_bracket rows on one wide grid with no extra end row', verdict.ok && /no_bracket/.test(wideText) && wideLines.length - 1 === Math.floor(120 / 7) + 1 && /no preceding observation within the search period/.test(wideText), { ...verdict, metadata: undefined, rows: wideLines.length - 1 });

        // UNIX milliseconds, fixed decimals, the unit in the header, over the shown range of raw samples.
        await choose('Range', 'view');
        await choose('Source', 'raw');
        await choose('Layout', 'long');
        await choose('Values', 'fixed');
        await type('Decimal places', '3');
        await choose('Time', 'unixms');
        await tick('Unit in the header', true);
        const fixedCsv = await download('t3-raw-fixed-unixms.csv');
        verdict = oracle(['--case', 'raw', '--csv', fixedCsv, '--from', fromIso, '--to', toIso, '--zone', zone, '--time', 'unixms', '--format', 'fixed', '--precision', '3', '--units', '1', ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-raw-${i}.json`])]);
        check('export: UNIX milliseconds, fixed decimals and the unit column match the oracle', verdict.ok && verdict.rows > 0, verdict);
        await choose('Values', 'source');
        await choose('Time', 'iso');
        await tick('Unit in the header', false);

        // HTTP-boundary fixture: the raw response of SR:BEAM:CURRENT over a typed range is served with observations on
        // the grid, a conflicting duplicate, an invalid severity, a value that is not a number and a recorded disconnect;
        // the page interpolates it and the oracle reads the same served JSON.
        const base = JSON.parse(rawDocs[0]);
        const samples = base[0].data.filter((s) => s.secs * 1000 >= from.getTime() + 20000);
        const F = samples[0].secs + 1;
        const T = F + 20;
        const fixture = JSON.parse(JSON.stringify(base));
        fixture[0].data = base[0].data.filter((s) => s.secs < F + 40).map((s) => ({ ...s }));
        const at = (secs) => fixture[0].data.find((s) => s.secs === secs);
        for (const secs of [F, F + 1]) { const s = at(secs); if (s) s.nanos = 0; }
        const dup = at(F + 3);
        if (dup) fixture[0].data.splice(fixture[0].data.indexOf(dup) + 1, 0, { ...dup, val: dup.val + 1 });
        const invalidSeverity = at(F + 5); if (invalidSeverity) invalidSeverity.severity = 3;
        const notNumber = at(F + 7); if (notNumber) notNumber.val = null;
        const lost = at(F + 9); if (lost) lost.fields = { cnxlostepsecs: String(F + 8) };
        const fixtureText = JSON.stringify(fixture);
        const fIso = new Date(F * 1000).toISOString(), tIso = new Date(T * 1000).toISOString();
        await page.route((url) => decodeURIComponent(url.href).includes(`pv=SR:BEAM:CURRENT&from=${fIso}&to=${tIso}`), (route) => route.fulfill({ status: 200, contentType: 'application/json', body: fixtureText }));
        await choose('Range', 'custom');
        await type('Export from', await localInput(F * 1000));
        await type('Export to', await localInput(T * 1000));
        await choose('Source', 'interpolated');
        await type('Step (s)', '1');
        const fixtureCsv = await download('t3-interpolated-fixture.csv');
        await page.unroute((url) => decodeURIComponent(url.href).includes(`pv=SR:BEAM:CURRENT&from=${fIso}&to=${tIso}`));
        const fixtureAt = atTimeBody(fIso);
        const cavRaw = bodyOf(rawUrl(PVS[1], fIso, tIso));
        verdict = fixtureAt && cavRaw
            ? oracle(['--case', 'interpolated', '--csv', fixtureCsv, '--from', fIso, '--to', tIso, '--zone', zone, '--step', '1', '--at-time', jsonFile('t3-attime-fixture.json', fixtureAt),
                '--pv', PVS[0], '--json', jsonFile('t3-raw-fixture-served.json', fixtureText), '--pv', PVS[1], '--json', jsonFile('t3-raw-fixture-cav.json', cavRaw)])
            : { ok: false, mismatches: ['fixture responses missing'] };
        const fixtureCsvText = fs.readFileSync(fixtureCsv, 'utf8');
        const reasons = ['observed', 'conflicting_timestamp', 'invalid_input', 'gap', 'interpolated'].filter((word) => fixtureCsvText.includes(word));
        check('export: served observations on the grid, a conflicting duplicate, an invalid input and a disconnect give observed, conflicting_timestamp, invalid_input and gap rows that match the oracle', verdict.ok && reasons.length === 5, { ...verdict, metadata: undefined, reasons });

        // A gap setting narrower than the sample spacing of the slower PV turns its interpolated rows into gap rows.
        await type('Gap (s)', '2');
        await choose('Range', 'view');
        const gapCsv = await download('t3-interpolated-gap.csv');
        verdict = oracle(['--case', 'interpolated', '--csv', gapCsv, '--from', fromIso, '--to', toIso, '--zone', zone, '--step', '1', '--gap', '2', '--at-time', `${RUN_DIR}/t3-attime-view.json`,
            ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-raw-${i}.json`])]);
        const gapText = fs.readFileSync(gapCsv, 'utf8');
        check('export: an interpolation gap of 2 s leaves the 5 s PV with gap rows and matches the oracle', verdict.ok && /,missing,gap/.test(gapText), { ...verdict, metadata: undefined });
        await type('Gap (s)', '');

        // Refusals: an invalid step, a typed range outside the samples shown for the Plot source, invalid bins; nothing is downloaded.
        const before = downloads.length;
        await type('Step (s)', '1e-3');
        await run.click();
        await page.waitForTimeout(300);
        const stepError = await exportError();
        await type('Step (s)', '1');
        await choose('Source', 'plot');
        await choose('Range', 'custom');
        await type('Export from', await localInput(earlyFrom.getTime()));
        await type('Export to', await localInput(earlyTo.getTime()));
        await run.click();
        await page.waitForTimeout(300);
        const plotError = await exportError();
        await choose('Source', 'optimized');
        await choose('Range', 'view');
        await type('Bins', '0');
        await run.click();
        await page.waitForTimeout(300);
        const binsError = await exportError();
        await type('Bins', '10');
        await choose('Values', 'fixed');
        await type('Decimal places', '16');
        await run.click();
        await page.waitForTimeout(300);
        const precisionError = await exportError();
        await choose('Values', 'source');
        check('export: an invalid step, a Plot range outside the samples shown, invalid bins and invalid decimal places are refused with their reasons and nothing is downloaded', /nine fractional digits/.test(stepError) && /typed range lies outside/.test(plotError) && /Bins is a whole number/.test(binsError) && /Decimal places are a whole number/.test(precisionError) && downloads.length === before, { stepError, plotError, binsError, precisionError });
        // An invalid typed range falls back to the shown range with a note, and the export still runs.
        await choose('Source', 'raw');
        await choose('Range', 'custom');
        await type('Export from', await localInput(to.getTime()));
        await type('Export to', await localInput(from.getTime()));
        const fallbackCsv = await download('t3-raw-fallback.csv');
        verdict = oracle(['--case', 'raw', '--csv', fallbackCsv, '--from', fromIso, '--to', toIso, '--zone', zone, ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-raw-${i}.json`])]);
        check('export: a typed range with From after To falls back to the shown range with a note', verdict.ok && /shown range was used/.test(await exportError()), { note: await exportError() });
        await choose('Range', 'view');

        // The statistics CSV: Visible range and Summary, compared with the displayed means.
        await choose('Product', 'statistics');
        await choose('Statistics of', 'visible');
        const visibleCsv = await download('t3-statistics-visible.csv');
        verdict = oracle(['--case', 'statistics', '--csv', visibleCsv, '--from', fromIso, '--to', toIso, ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-display-${i}.json`])]);
        await choose('Statistics of', 'selected');
        const selectedCsv = await download('t3-statistics-selected.csv');
        const verdict2 = oracle(['--case', 'statistics', '--csv', selectedCsv, '--from', fromIso, '--to', toIso, ...PVS.flatMap((pv, i) => ['--pv', pv, '--json', `${RUN_DIR}/t3-display-${i}.json`])]);
        check('export: the Visible range and Summary statistics CSVs match an independent calculation over the same means', verdict.ok && verdict2.ok && /Visible range/.test(fs.readFileSync(visibleCsv, 'utf8')) && /Summary/.test(fs.readFileSync(selectedCsv, 'utf8')), { visible: verdict, selected: verdict2 });

        // The plot as SVG and PNG.
        await choose('Product', 'svg');
        const svgFile = await download('t3-plot.svg');
        const svgText = fs.readFileSync(svgFile, 'utf8');
        await choose('Product', 'png');
        const pngFile = await download('t3-plot.png');
        const png = fs.readFileSync(pngFile);
        const pngSize = png.length > 24 ? [png.readUInt32BE(16), png.readUInt32BE(20)] : [0, 0];
        check('export: the SVG holds the drawn lines with their styles as attributes and the PNG is a PNG image of twice the plot size', /^<svg/.test(svgText) && (svgText.match(/<path/g) || []).length >= 2 && /stroke="rgb\(/.test(svgText) && !/ style="/.test(svgText) && png.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && pngSize[0] > 1000 && pngSize[1] > 400, { svgBytes: svgText.length, paths: (svgText.match(/<path/g) || []).length, pngBytes: png.length, pngSize });

        // The address: Copy link writes the current address with every option to the clipboard.
        await choose('Product', 'link');
        await run.click();
        await page.waitForTimeout(300);
        const clipboard = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
        check('export: Copy link puts the address of this view on the clipboard', /Link copied/.test(await page.locator('#message').textContent()) && clipboard.includes('pv=SR') && clipboard.includes('from='), { clipboard: clipboard.slice(0, 80) });

        // The server products: links to the retrieval's own CSV and MAT, which answer.
        await choose('Product', 'serverCsv');
        await choose('Source', 'raw');
        await run.click();
        await page.waitForTimeout(300);
        const csvLinks = await page.locator('#exportLinks a').evaluateAll((anchors) => anchors.map((a) => a.href));
        const csvResponse = csvLinks.length ? await page.request.get(csvLinks[0]) : null;
        const csvBody = csvResponse ? await csvResponse.text() : '';
        await choose('Product', 'serverMat');
        await run.click();
        await page.waitForTimeout(300);
        const matLinks = await page.locator('#exportLinks a').evaluateAll((anchors) => anchors.map((a) => a.href));
        const matResponse = matLinks.length ? await page.request.get(matLinks[0]) : null;
        const matBody = matResponse ? await matResponse.body() : Buffer.alloc(0);
        check('export: the server CSV and MAT links answer with their own products', csvLinks.length === 2 && matLinks.length === 2 && csvResponse && csvResponse.status() === 200 && /text\/csv/.test(csvResponse.headers()['content-type'] || '') && csvBody.split('\n').filter(Boolean).length > 10 && matResponse && matResponse.status() === 200 && matBody.length > 100, { csvType: csvResponse && csvResponse.headers()['content-type'], csvLines: csvBody.split('\n').filter(Boolean).length, matType: matResponse && matResponse.headers()['content-type'], matBytes: matBody.length });
        await choose('Source', 'optimized');
        await type('Bins', '10');
        await run.click();
        await page.waitForTimeout(300);
        const opLinks = await page.locator('#exportLinks a').evaluateAll((anchors) => anchors.map((a) => decodeURIComponent(a.href)));
        check('export: optimized server links name the mean, min and max operators at the effective interval', opLinks.length === 6 && opLinks.filter((u) => u.includes('meanSample_12(')).length === 2 && opLinks.filter((u) => u.includes('minSample_12(')).length === 2 && opLinks.filter((u) => u.includes('maxSample_12(')).length === 2, { opLinks: opLinks.length });
        await choose('Source', 'interpolated');
        const disabled = await run.isDisabled();
        const note = await page.locator('#exportNote').textContent();
        check('export: a server product with an interpolated source is unavailable, the choices stay and the reason is shown', disabled && /does not produce/.test(note) && await form.getByLabel('Source', { exact: true }).inputValue() === 'interpolated', { note });

        meta.finished = new Date().toISOString();
        await page.screenshot({ path: path.join(RUN_DIR, 't3-export.png'), fullPage: true });
        await context.close();
    } finally {
        await browser.close();
    }
    const summary = { ...meta, passed: results.length - failed, failed, errors, checks: results };
    fs.writeFileSync(path.join(RUN_DIR, 't3-results.json'), JSON.stringify(summary, null, 2) + '\n');
    for (const error of errors) console.log(`  [ERR] ${error.slice(0, 300)}`);
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log(`  [ABORT] ${error.stack || error}`);
    fs.writeFileSync(path.join(RUN_DIR, 't3-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
