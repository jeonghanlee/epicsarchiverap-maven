/* T1 checks of the Analyzer plot tools on the packaged appliance: real mouse, wheel, keyboard and touch input in
   Chromium against archived fixture data, counting the retrieval requests each gesture makes. Results go to
   AA_RUN_DIR/t1-results.json; the exit status is 1 when a check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const PVS = ['SR:BEAM:CURRENT', 'SR:RF:CAV1:TEMP'];
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
};

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    const results_meta = { analyzer, started: new Date().toISOString(), chromium: browser.version() };
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
        const page = await context.newPage();
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
        const requests = [];
        page.on('request', (request) => { if (request.url().includes('/data/getData.json')) requests.push(request.url()); });
        const count = () => requests.length;
        const to = new Date();
        const from = new Date(to.getTime() - 120000);
        const address = `${analyzer}?${PVS.map((pv) => `pv=${encodeURIComponent(pv)}`).join('&')}&from=${from.toISOString()}&to=${to.toISOString()}`;
        // The retrieval's metrics map is a plain HashMap shared by concurrent requests; a request can fail with 500
        // (RetrievalState.updateRetrievalMetrics). That server defect is outside these checks: a failed first load is
        // reloaded once and the retry is recorded.
        const loaded = () => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent);
        let serverRetries = 0;
        await page.goto(address);
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        if ((await page.locator('#message').textContent()) !== '2 signals retrieved.') {
            serverRetries += 1;
            errors.length = 0;
            requests.length = 0;
            await page.reload();
            await page.waitForFunction(() => document.getElementById('message').textContent === '2 signals retrieved.', null, { timeout: 60000 });
        }
        results_meta.serverRetries = serverRetries;
        await page.waitForSelector('#trend-chart svg[data-chart-canvas]');
        check('open: two signals retrieved with one request each', count() === 2, { requests: count(), serverRetries });
        const toolbar = page.locator('#trendTools .chart-toolbar');
        const radio = (label) => toolbar.getByRole('radio', { name: label, exact: true });
        const button = (label) => toolbar.getByRole('button', { name: label, exact: true });
        const svg = '#trend-chart svg[data-chart-canvas]';
        const svgPoint = async (x, y) => page.locator(svg).first().evaluate((element, pair) => {
            const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM());
            return [point.x, point.y];
        }, [x, y]);
        const plotBox = async () => page.locator(`${svg} clipPath rect`).evaluate((rect) => ({
            x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const drag = async (fromPoint, toPoint) => {
            const a = await svgPoint(...fromPoint), b = await svgPoint(...toPoint);
            await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 10 }); await page.mouse.up();
        };
        const settled = async () => { await page.waitForTimeout(400); await page.waitForFunction(() => /signals retrieved|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 30000 }); };
        const activeRange = () => page.locator('#activeRange').textContent();
        const address_of = () => page.evaluate(() => window.location.search);
        const brushHidden = () => page.locator('#trend-chart .brush-layer .selection').evaluate((rect) => getComputedStyle(rect).display === 'none').catch(() => true);

        check('open: Select is the active drag tool without a drag option in the address', await radio('Select').getAttribute('aria-checked') === 'true');
        check('open: the Pan and Box zoom alternatives are present', await radio('Pan').count() === 1 && await radio('Box zoom').count() === 1);
        const range0 = await activeRange();

        // Select: candidate region, no retrieval; Apply sets the selected range and retrieves once per PV.
        let box = await plotBox();
        let before = count();
        await drag([box.x + box.w * 0.25, box.y + box.h / 2], [box.x + box.w * 0.55, box.y + box.h / 2]);
        await page.waitForTimeout(300);
        check('select: a drag marks a candidate region and retrieves nothing', !(await brushHidden()) && count() === before && await activeRange() === range0);
        check('select: Apply selection is enabled, the address is unchanged', await button('Apply selection').isEnabled() && !(await address_of()).includes('selectedfrom'));
        before = count();
        await button('Apply selection').click();
        await settled();
        check('select: Apply retrieves one batch for the new selected range', count() - before === 2 && await activeRange() !== range0, { requests: count() - before });
        const rangeSelected = await activeRange();
        const stripSelected = await page.locator('#timeControls .strip-window').textContent();
        check('select: Undo is empty after the new dataset', await button('Undo').isDisabled());

        // Pan: nothing during the gesture, one batch at its end.
        await radio('Pan').click();
        box = await plotBox();
        before = count();
        const a = await svgPoint(box.x + box.w * 0.6, box.y + box.h / 2), b = await svgPoint(box.x + box.w * 0.3, box.y + box.h / 2);
        await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 12 });
        await page.waitForTimeout(150);
        const during = count() - before;
        const liveStrip = await page.locator('#timeControls .strip-window').textContent();
        await page.mouse.up();
        await settled();
        check('pan: no request while the pointer moves, one batch after it is released', during === 0 && count() - before === 2, { during, after: count() - before });
        check('pan: the window moved later and the strip followed the pointer during the gesture', await activeRange() !== rangeSelected && liveStrip !== stripSelected, { liveStrip, stripSelected });
        const rangePanned = await activeRange();

        // Undo, Redo, Reset: each asks the page once per PV and restores the recorded window.
        before = count();
        await button('Undo').click();
        await settled();
        check('undo: the window before the pan returns from the cache without a request', count() - before === 0 && await activeRange() === rangeSelected, { requests: count() - before });
        before = count();
        await button('Redo').click();
        await settled();
        check('redo: the panned window returns from the cache without a request', count() - before === 0 && await activeRange() === rangePanned, { requests: count() - before });
        before = count();
        await button('Reset').click();
        await settled();
        check('reset: the selected range returns from the cache without a request', count() - before === 0 && await activeRange() === rangeSelected, { requests: count() - before });

        // Box zoom: one batch for the drawn box.
        await radio('Box zoom').click();
        box = await plotBox();
        before = count();
        await drag([box.x + box.w * 0.3, box.y + 10], [box.x + box.w * 0.5, box.y + box.h - 10]);
        await settled();
        check('box zoom: one batch for the box, which is then cleared', count() - before === 2 && await brushHidden() && await activeRange() !== rangeSelected);
        await button('Reset').click();
        await settled();

        // Ctrl+wheel: nothing while off; one batch after the wheel settles when on; a plain wheel scrolls.
        box = await plotBox();
        const center = await svgPoint(box.x + box.w / 2, box.y + box.h / 2);
        before = count();
        await page.mouse.move(...center);
        await page.keyboard.down('Control'); await page.mouse.wheel(0, -240); await page.keyboard.up('Control');
        await page.waitForTimeout(500);
        check('wheel: Ctrl+wheel retrieves nothing while the toggle is off', count() === before);
        await toolbar.locator('[data-role="wheel"]').check();
        before = count();
        await page.mouse.move(...center);
        await page.keyboard.down('Control'); await page.mouse.wheel(0, -240); await page.mouse.wheel(0, -240); await page.keyboard.up('Control');
        await settled();
        check('wheel: two Ctrl+wheel ticks make one batch for a narrower window', count() - before === 2 && await activeRange() !== rangeSelected);
        before = count();
        const scrollBefore = await page.evaluate(() => window.scrollY);
        await page.mouse.wheel(0, 200);
        await page.waitForTimeout(400);
        check('wheel: a plain wheel scrolls the page and retrieves nothing', count() === before && (await page.evaluate(() => window.scrollY)) >= scrollBefore);
        await page.evaluate(() => window.scrollTo(0, 0));
        await button('Reset').click();
        await settled();

        // Cursors and pins: no retrieval, readings in the table, the keyboard moves a cursor.
        before = count();
        await toolbar.locator('[data-role="cursor-0"]').check();
        await page.waitForTimeout(100);
        check('cursor: a cursor appears with a readout row per signal and no request', await page.locator('#trend-chart .cursor-handle').count() === 1 && await page.locator('#trend-chart .chart-cursors tbody tr').count() === 2 && count() === before);
        const reading = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(1).textContent();
        check('cursor: the reading is a value at the time of an observation', / at \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(reading.trim()), { reading });
        const handle = await page.locator('#trend-chart .cursor-handle').boundingBox();
        await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
        await page.mouse.down(); await page.mouse.move(handle.x + 150, handle.y + handle.height / 2, { steps: 6 }); await page.mouse.up();
        await page.waitForTimeout(100);
        const readingMoved = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(1).textContent();
        check('cursor: a drag of the handle changes the reading and retrieves nothing', readingMoved !== reading && count() === before);
        await page.locator('#trend-chart .cursor-handle').focus();
        await page.keyboard.press('Shift+ArrowRight');
        const readingKeyed = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(1).textContent();
        check('cursor: Shift+ArrowRight moves it and keeps the focus on the handle', readingKeyed !== readingMoved && await page.evaluate(() => document.activeElement.classList.contains('cursor-handle')));
        await toolbar.locator('[data-role="cursor-1"]').check();
        await page.waitForTimeout(100);
        const difference = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(3).textContent();
        check('cursor: two cursors show a time difference', /\d s$/.test(difference.trim()), { difference });
        await button('Pin at cursor 1').click();
        check('pin: the toolbar pins the readings of cursor 1 for both signals', await page.locator('#trend-chart .pin').count() === 2 && await toolbar.locator('.tool-pins li').count() === 2);
        box = await plotBox();
        const spot = await svgPoint(box.x + box.w * 0.7, box.y + box.h * 0.5);
        await page.keyboard.down('Shift'); await page.mouse.click(...spot); await page.keyboard.up('Shift');
        check('pin: Shift+click pins the nearest sample and retrieves nothing', await page.locator('#trend-chart .pin').count() === 3 && count() === before);
        while (await toolbar.locator('.tool-pins button').count() > 0) await toolbar.locator('.tool-pins button').first().click();
        check('pin: Unpin removes every pin', await page.locator('#trend-chart .pin').count() === 0);
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        await toolbar.locator('[data-role="cursor-1"]').uncheck();

        // The value axis: a drag along it, then Undo, retrieve nothing; the ranges round-trip through the Axes panel.
        await radio('Select').click();
        box = await plotBox();
        before = count();
        await drag([box.x - 24, box.y + box.h * 0.3], [box.x - 24, box.y + box.h * 0.7]);
        await page.waitForTimeout(100);
        const rangesAfterDrag = await page.evaluate(() => [...new URLSearchParams(window.location.search).keys()].filter((k) => k.startsWith('axisMin[')).length);
        check('axis: a drag along the left axis fixes a range, written to the address, with no request', rangesAfterDrag === 1 && count() === before);
        await button('Undo').click();
        await page.waitForTimeout(100);
        check('axis: Undo returns to the automatic range with no request', await page.evaluate(() => [...new URLSearchParams(window.location.search).keys()].filter((k) => k.startsWith('axisMin[')).length) === 0 && count() === before);

        // Resize in the middle of a gesture: the page redraws on resize and the gesture still ends with one batch.
        await radio('Pan').click();
        box = await plotBox();
        before = count();
        const p1 = await svgPoint(box.x + box.w * 0.6, box.y + box.h / 2), p2 = await svgPoint(box.x + box.w * 0.4, box.y + box.h / 2);
        await page.mouse.move(...p1); await page.mouse.down(); await page.mouse.move(...p2, { steps: 6 });
        await page.setViewportSize({ width: 1200, height: 1100 });
        await page.waitForTimeout(400);
        await page.mouse.move(p2[0] - 40, p2[1], { steps: 4 }); await page.mouse.up();
        await settled();
        check('resize: a resize during a pan leaves one batch at the end and no error', count() - before === 2 && errors.length === 0, { requests: count() - before });
        await page.setViewportSize({ width: 1440, height: 1100 });
        await button('Reset').click();
        await settled();

        // Browser navigation: a reload keeps the selected range in the address and retrieves once per PV.
        before = count();
        await page.reload();
        await page.waitForFunction(() => document.getElementById('message').textContent === '2 signals retrieved.', null, { timeout: 60000 });
        check('reload: the page retrieves one batch and shows the same range', count() - before === 2 && await activeRange() === rangeSelected);
        await page.screenshot({ path: path.join(RUN_DIR, 't1-analyzer-1440.png'), fullPage: true });
        await page.setViewportSize({ width: 720, height: 1100 });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(RUN_DIR, 't1-analyzer-720.png'), fullPage: true });
        // Step 3a: the selected dataset (Summary) and the display dataset are distinct; the interval option and the
        // min-max band retrieve through the no-fill operators; a repeated request is a cache hit.
        check('data: the Summary table lists the selected dataset of both signals', await page.locator('#summary .chart-stats tbody tr').count() === 2 && (await page.locator('#summary .chart-stats-title').textContent()).startsWith('Summary'));
        check('data: the Visible range table is titled so', (await page.locator('#statistics .chart-stats-title').textContent()).startsWith('Visible range'));
        const noteAuto = await page.locator('#sourceNote').textContent();
        check('data: the source note names the display and the summary sources', /Display: /.test(noteAuto) && /Summary: /.test(noteAuto));
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        before = count();
        await page.locator('#retrievalOptions select').selectOption('raw');
        await settled();
        const rawUrls = requests.slice(before).map(decodeURIComponent);
        check('data: Raw samples retrieves one batch of raw requests', rawUrls.length === 2 && rawUrls.every((url) => !/Sample_/.test(url)) && /Display: raw samples/.test(await page.locator('#sourceNote').textContent()), { rawUrls: rawUrls.length });
        before = count();
        await page.locator('#retrievalOptions select').selectOption('seconds');
        await page.locator('#retrievalOptions input[type="number"]').fill('5');
        await page.locator('#retrievalOptions').getByRole('button', { name: 'Apply', exact: true }).click();
        await settled();
        const fiveUrls = requests.slice(before).map(decodeURIComponent);
        check('data: an interval of 5 s retrieves meanSample_5 once per signal', fiveUrls.length === 2 && fiveUrls.every((url) => url.includes('meanSample_5(')), { fiveUrls: fiveUrls.length });
        before = count();
        await page.locator('#retrievalOptions input[type="checkbox"]').check();
        await settled();
        const bandUrls = requests.slice(before).map(decodeURIComponent);
        check('data: the min-max band adds one minSample and one maxSample request per signal, the means come from the cache', bandUrls.length === 4 && bandUrls.filter((url) => url.includes('minSample_5(')).length === 2 && bandUrls.filter((url) => url.includes('maxSample_5(')).length === 2 && /min-max band/.test(await page.locator('#sourceNote').textContent()), { bandUrls: bandUrls.length });
        before = count();
        await page.locator('#retrievalOptions input[type="checkbox"]').uncheck();
        await settled();
        await page.locator('#retrievalOptions input[type="checkbox"]').check();
        await settled();
        check('data: repeating the same requests is answered from the cache', count() === before, { requests: count() - before });
        // With the band still on, raw samples retrieve no min or max, and the note says the band is not available.
        before = count();
        await page.locator('#retrievalOptions select').selectOption('raw');
        await settled();
        const rawBandUrls = requests.slice(before).map(decodeURIComponent);
        check('data: with the band on, Raw samples retrieves no min or max and the note says the band is not available', rawBandUrls.every((url) => !/Sample_/.test(url)) && /band is not available for raw samples/.test(await page.locator('#sourceNote').textContent()), { rawBandUrls: rawBandUrls.length });
        await page.locator('#retrievalOptions input[type="checkbox"]').uncheck();
        await page.locator('#retrievalOptions select').selectOption('auto');
        await settled();
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        // Step 3b to 3d: the display options, the signal settings and the axis settings through the panels.
        before = count();
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        await page.locator('#displayOptions').getByLabel('Split', { exact: true }).selectOption('unit');
        await page.waitForTimeout(200);
        check('display: Split by unit draws one panel per unit and retrieves nothing', await page.locator('#trend-chart .chart-panel').count() === 2 && count() === before);
        await page.locator('#displayOptions select').first().selectOption('table');
        await page.waitForTimeout(200);
        check('display: the legend as a table lists both signals with values', await page.locator('#trend-chart .legend-table tbody tr').count() === 2 && await page.locator('#trend-chart .legend-table thead th').count() === 5);
        await page.locator('#displayOptions').getByLabel('Names at the line ends').check();
        await page.waitForTimeout(200);
        check('display: line-end names appear when enabled', await page.locator('#trend-chart svg text.label').count() === 2);
        await page.locator('#displayOptions').getByLabel('Names at the line ends').uncheck();
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        const signalForm = page.locator('#signals form[data-pv="SR:BEAM:CURRENT"]');
        await signalForm.getByLabel('Display name of SR:BEAM:CURRENT').fill('Beam');
        await signalForm.getByLabel('Width of SR:BEAM:CURRENT').fill('3');
        await signalForm.getByLabel('Dash of SR:BEAM:CURRENT').selectOption('dot');
        await signalForm.getByLabel('Decimals of SR:BEAM:CURRENT').fill('2');
        await signalForm.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const beamLine = await page.locator('#trend-chart .chart-panel').first().locator('svg path.line.focus').first().evaluate((path) => ({ width: path.style.strokeWidth, dash: path.getAttribute('stroke-dasharray') }));
        check('signals: width, dash and the display name apply to the line and the legend', /^3(px)?$/.test(beamLine.width) && beamLine.dash === '2 3' && (await page.locator('#trend-chart .legend-table').textContent()).includes('Beam'), beamLine);
        // The decimals of the signal apply to its values: the four default columns of the legend table show two places.
        const beamCells = await page.locator('#trend-chart .legend-table tbody tr').first().locator('td.num').allTextContents();
        check('signals: the decimals of a signal apply to the values of the legend table', beamCells.length === 4 && beamCells.every((text) => /^-?\d+\.\d{2}$/.test(text)), { beamCells });
        await signalForm.getByLabel('Width of SR:BEAM:CURRENT').fill('40');
        await signalForm.getByRole('button', { name: 'Apply' }).click();
        check('signals: an invalid width is refused with an explanation and the line keeps its width', (await signalForm.locator('.error').textContent()).includes('0.5 to 10') && /^3(px)?$/.test(await page.locator('#trend-chart .chart-panel').first().locator('svg path.line.focus').first().evaluate((path) => path.style.strokeWidth)));
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Axes' }).click();
        const axisForm = page.locator('#axes form[data-unit="mA"]');
        await axisForm.getByLabel('Soft minimum mA', { exact: true }).fill('0');
        await axisForm.getByLabel('Label mA', { exact: true }).fill('Beam current');
        await axisForm.getByLabel('SI prefix mA', { exact: true }).check();
        await axisForm.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const mAPanel = page.locator('#trend-chart .chart-panel').first();
        const mATicks = await mAPanel.locator('svg text.axis').allTextContents();
        check('axes: the soft minimum, the label and the SI prefix apply to the mA axis', mATicks.includes('0') && (await mAPanel.locator('svg text.unit').allTextContents()).includes('Beam current'), { mATicks });
        before = count();
        await button('Undo').click();
        await page.waitForTimeout(200);
        check('axes: Undo takes the axis settings back without a request', !(await page.locator('#trend-chart .chart-panel').first().locator('svg text.unit').allTextContents()).includes('Beam current') && count() === before);
        await button('Redo').click();
        await page.waitForTimeout(200);
        await axisForm.getByLabel('Soft minimum mA', { exact: true }).fill('600');
        await axisForm.getByLabel('Soft maximum mA', { exact: true }).fill('500');
        await axisForm.getByRole('button', { name: 'Apply' }).click();
        check('axes: inverted soft bounds are refused with an explanation', (await page.locator('#axes form[data-unit="mA"] .error').textContent()).includes('Soft bounds'));
        // Typed values survive a rebuild of the panel caused by a change elsewhere.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        await signalForm.getByLabel('Decimals of SR:BEAM:CURRENT').fill('4');
        await toolbar.locator('[data-role="cursor-0"]').check();
        await page.waitForTimeout(200);
        check('signals: a value typed but not applied survives a change elsewhere on the page', await page.locator('#signals form[data-pv="SR:BEAM:CURRENT"]').getByLabel('Decimals of SR:BEAM:CURRENT').inputValue() === '4');
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        // A field that was not changed shows the current state after a change: Auto clears a fixed range from the form too.
        // The inverted soft bounds typed above are still in the form, so they go back to the applied values first.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Axes' }).click();
        const mAForm1 = page.locator('#axes form[data-unit="mA"]');
        await mAForm1.getByLabel('Soft minimum mA', { exact: true }).fill('0');
        await mAForm1.getByLabel('Soft maximum mA', { exact: true }).fill('');
        await mAForm1.getByLabel('Minimum mA', { exact: true }).fill('498');
        await mAForm1.getByLabel('Maximum mA', { exact: true }).fill('501');
        await mAForm1.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const fixedApplied = await page.evaluate(() => [...new URLSearchParams(window.location.search).entries()].filter(([k]) => k.startsWith('axisMin[') || k.startsWith('axisMax[')).map(([k, v]) => `${k}=${v}`));
        await page.locator('#axes form[data-unit="mA"]').getByRole('button', { name: 'Auto' }).click();
        await page.waitForTimeout(200);
        check('axes: Auto clears the fixed range from the form as well as the chart', fixedApplied.length === 2 && (await page.locator('#axes form[data-unit="mA"]').getByLabel('Minimum mA', { exact: true }).inputValue()) === '' && await page.evaluate(() => [...new URLSearchParams(window.location.search).keys()].filter((k) => k.startsWith('axisMin[')).length) === 0, { fixedApplied });
        // The SI prefix writes the prefix before the unit of a value.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Axes' }).click();
        const cForm = page.locator('#axes form[data-unit="C"]');
        await cForm.getByLabel('SI prefix C', { exact: true }).check();
        await cForm.getByRole('button', { name: 'Apply' }).click();
        await toolbar.locator('[data-role="cursor-0"]').check();
        await page.waitForTimeout(200);
        const cursorReading = await page.locator('#trend-chart .chart-cursors tbody tr').nth(1).locator('td').nth(1).textContent();
        check('axes: with the SI prefix the cursor reading keeps the unit after the value', /\d\s+[kmµ]?C at /.test(cursorReading), { cursorReading });
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        await cForm.getByLabel('SI prefix C', { exact: true }).uncheck();
        await cForm.getByRole('button', { name: 'Apply' }).click();
        // A log scale with an invalid fixed range, and the soft minimum of zero still applied to the unit, falls back to
        // the automatic domain without an error, and the page says why the soft bounds are not applied.
        const mAForm2 = page.locator('#axes form[data-unit="mA"]');
        await mAForm2.getByLabel('Scale mA', { exact: true }).selectOption('log');
        await mAForm2.getByLabel('Minimum mA', { exact: true }).fill('-1');
        await mAForm2.getByLabel('Maximum mA', { exact: true }).fill('600');
        await mAForm2.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const logTicks = await page.locator('#trend-chart .chart-panel').first().locator('svg text.axis').allTextContents();
        const scaleNote = await page.locator('#trend-chart').getByText('soft bounds are outside the log scale').count();
        check('axes: a log scale with a fixed range below zero and a soft minimum of zero keeps the automatic domain, explains the soft bounds and no error occurs', errors.length === 0 && scaleNote === 1 && logTicks.length > 1 && logTicks.every((text) => !/^[-\u2212]/.test(text) && text !== 'NaN'), { logTicks: logTicks.slice(0, 6), scaleNote });
        await mAForm2.getByLabel('Scale mA', { exact: true }).selectOption('');
        await mAForm2.getByRole('button', { name: 'Auto' }).click();
        await mAForm2.getByLabel('Minimum mA', { exact: true }).fill('');
        await mAForm2.getByLabel('Maximum mA', { exact: true }).fill('');
        await mAForm2.getByRole('button', { name: 'Apply' }).click();
        // The running average and the band share one window of samples.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        const chartOptions = page.locator('#chartOptions');
        await chartOptions.getByLabel('Running average', { exact: true }).check();
        await chartOptions.getByLabel('Standard deviation band', { exact: true }).check();
        const windowSelect = chartOptions.locator('label').filter({ hasText: /^Window / }).locator('select');
        const pathsAt = async (value) => { await windowSelect.selectOption(value); await page.waitForTimeout(200); return page.evaluate(() => ({ average: [...document.querySelectorAll('#trend-chart svg path.average')].map((p) => p.getAttribute('d')).join('|'), band: [...document.querySelectorAll('#trend-chart svg path.band')].map((p) => p.getAttribute('d')).join('|') })); };
        const at10 = await pathsAt('10'), at30 = await pathsAt('30'), at60 = await pathsAt('60');
        check('options: the running average and the band are drawn and both change with the one window of 10, 30 and 60 samples', at10.average && at10.band && at10.average !== at30.average && at30.average !== at60.average && at10.band !== at30.band && at30.band !== at60.band && await chartOptions.locator('select').count() === 4);
        await chartOptions.getByLabel('Running average', { exact: true }).uncheck();
        await chartOptions.getByLabel('Standard deviation band', { exact: true }).uncheck();
        // An empty range and a single-sample range.
        before = count();
        // The time fields read the browser's zone; the texts are built in the page from the instants.
        // A datetime-local field takes its text through the DOM, as the browser's own picker would set it.
        const setTime = (id, text) => page.locator(id).evaluate((element, value) => { element.value = value; element.dispatchEvent(new Event('input', { bubbles: true })); element.dispatchEvent(new Event('change', { bubbles: true })); }, text);
        const localInput = (ms) => page.evaluate((t) => { const d = new Date(t); const p = (n, w = 2) => String(n).padStart(w, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`; }, ms);
        await setTime('#fromTime', '2020-01-01T00:00:00.000');
        await setTime('#toTime', '2020-01-01T00:10:00.000');
        await page.locator('#spanForm').getByRole('button', { name: 'Show' }).click();
        await settled();
        check('data: an empty range shows no samples, Summary rows of zero and no error', (await page.locator('#message').textContent()).includes('retrieved') && (await page.locator('#summary .chart-stats tbody tr').first().locator('td').nth(1).textContent()) === '0' && errors.length === 0);
        const oneFrom = new Date(from.getTime() + 30000), oneTo = new Date(from.getTime() + 30999);
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        await page.locator('#retrievalOptions select').selectOption('raw');
        await setTime('#fromTime', await localInput(oneFrom.getTime()));
        await setTime('#toTime', await localInput(oneTo.getTime()));
        await page.locator('#spanForm').getByRole('button', { name: 'Show' }).click();
        await settled();
        const singleCount = await page.locator('#summary .chart-stats tbody tr').first().locator('td').nth(1).textContent();
        check('data: a one-second raw range counts at most one sample per signal without error', ['0', '1'].includes(singleCount.trim()) && errors.length === 0, { singleCount });
        await page.locator('#retrievalOptions select').selectOption('auto');
        await setTime('#fromTime', await localInput(from.getTime()));
        await setTime('#toTime', await localInput(to.getTime()));
        await page.locator('#spanForm').getByRole('button', { name: 'Show' }).click();
        await settled();
        // The information cards of the page's own calculations: Summary, Interval and the Export form each open a dialog
        // with its question as the title, In short as the first row and a link into the help page; Escape closes it.
        const cardOf = async (open) => {
            await open();
            const card = page.locator('#infoCard');
            await card.waitFor();
            const result = { title: await card.locator('h4').textContent(), first: await card.locator('dt').first().textContent(), rows: await card.locator('dt').count(), help: await card.locator('.foot a').getAttribute('href') };
            await page.keyboard.press('Escape');
            return result;
        };
        const summaryCard = await cardOf(() => page.locator('#summary .chart-stats-title button.info').click());
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        const intervalCard = await cardOf(() => page.locator('#retrievalOptions button.info').click());
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        const exportCard = await cardOf(() => page.locator('#exportForm button.info').click());
        const cards = [summaryCard, intervalCard, exportCard];
        check('cards: Summary, Interval and the Export form open a card with its question, In short first, several rows and a link into Help, closed by Escape',
            /^Summary:/.test(summaryCard.title) && /^Interval and band:/.test(intervalCard.title) && /^Export sources:/.test(exportCard.title)
            && cards.every((card) => card.first === 'In short' && card.rows >= 4 && /help\.html$/.test(card.help || '')) && (await page.locator('#infoCard').count()) === 0 && errors.length === 0, { cards });
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        await page.locator('#displayOptions').getByLabel('Split', { exact: true }).selectOption('none');
        await page.locator('#displayOptions select').first().selectOption('list');
        await page.waitForTimeout(200);
        check('display: back to one panel and the list legend', await page.locator('#trend-chart .chart-panel').count() === 1 && await page.locator('#trend-chart .legend').count() === 1);

        // T1 cases on the restored range. Pins keep their observation through a zoom out that changes the display
        // resolution (navigation only; the selected dataset is the same).
        const rangeRestored = await activeRange();
        await toolbar.locator('[data-role="cursor-0"]').check();
        await page.waitForTimeout(100);
        await button('Pin at cursor 1').click();
        const pinText = await toolbar.locator('.tool-pins li').first().textContent();
        await toolbar.locator('[data-role="wheel"]').check();
        box = await plotBox();
        await page.mouse.move(...(await svgPoint(box.x + box.w / 2, box.y + box.h / 2)));
        before = count();
        // One Ctrl+wheel tick widens the window about 28 times (D3 scales a Ctrl+wheel by ten): 120 s become about an hour.
        await page.keyboard.down('Control'); await page.mouse.wheel(0, 240); await page.keyboard.up('Control');
        await settled();
        const noteWider = await page.locator('#sourceNote').textContent();
        check('pin: the pinned readings keep their value and time through a zoom out that changes the display resolution', /Display: means over [2-9] s/.test(noteWider) && await page.locator('#trend-chart .pin').count() === 2 && await toolbar.locator('.tool-pins li').first().textContent() === pinText, { pinText, display: noteWider.slice(0, 28), requests: count() - before });
        while (await toolbar.locator('.tool-pins button').count() > 0) await toolbar.locator('.tool-pins button').first().click();
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        // Six more ticks would widen the window about 28 times each; it stops at ten years, and the display interval
        // is the one of that window.
        before = count();
        await page.mouse.move(...(await svgPoint(box.x + box.w / 2, box.y + box.h / 2)));
        await page.keyboard.down('Control');
        for (let tick = 0; tick < 6; tick += 1) await page.mouse.wheel(0, 240);
        await page.keyboard.up('Control');
        await settled();
        const noteCapped = await page.locator('#sourceNote').textContent();
        check('wheel: the zoom out stops at a window of ten years', /Display: means over 45082\d s/.test(noteCapped), { display: noteCapped.slice(0, 32), requests: count() - before });
        // A box zoom into the years before the archive gives a window without samples; Reset stays available and
        // returns to the selected range.
        await radio('Box zoom').click();
        box = await plotBox();
        before = count();
        await drag([box.x + box.w * 0.05, box.y + box.h * 0.3], [box.x + box.w * 0.1, box.y + box.h * 0.7]);
        await settled();
        const emptyMessage = await page.locator('#trend-chart').textContent();
        const resetEnabled = await button('Reset').isEnabled();
        if (resetEnabled) { await button('Reset').click(); await settled(); }
        check('reset: on a window without samples Reset stays enabled and returns to the selected range', /No supported numeric samples/.test(emptyMessage) && resetEnabled && await activeRange() === rangeRestored && await page.locator('#trend-chart .chart-panel').count() === 1, { resetEnabled, emptyMessage: emptyMessage.slice(0, 40), requests: count() - before });
        await radio('Select').click();
        // The axis policies through new display data: after Undo of a fixed range the soft axis follows the data of the
        // next window; a fixed range keeps its bounds through the next window.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Axes' }).click();
        const mAForm3 = page.locator('#axes form[data-unit="mA"]');
        await mAForm3.getByRole('button', { name: 'Auto' }).click();
        await page.waitForTimeout(200);
        await mAForm3.getByLabel('Scale mA', { exact: true }).selectOption('');
        await mAForm3.getByLabel('SI prefix mA', { exact: true }).uncheck();
        await mAForm3.getByLabel('Soft minimum mA', { exact: true }).fill('0');
        await mAForm3.getByLabel('Soft maximum mA', { exact: true }).fill('');
        await mAForm3.getByLabel('Minimum mA', { exact: true }).fill('');
        await mAForm3.getByLabel('Maximum mA', { exact: true }).fill('');
        await mAForm3.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        await mAForm3.getByLabel('Minimum mA', { exact: true }).fill('480');
        await mAForm3.getByLabel('Maximum mA', { exact: true }).fill('520');
        await mAForm3.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const yrangeCount = () => page.evaluate(() => [...new URLSearchParams(window.location.search).keys()].filter((k) => k.startsWith('axisMin[')).length);
        const fixedApplied2 = await yrangeCount();
        await button('Undo').click();
        await page.waitForTimeout(200);
        // The mA ticks: the numbers of the left axis (0 and the hundreds), apart from the C ticks near 35 and the times.
        const mATicksOf = async () => (await page.locator('#trend-chart .chart-panel').first().locator('svg text.axis').allTextContents()).filter((text) => /^-?\d+(\.\d+)?$/.test(text)).map(Number).filter((value) => value === 0 || value >= 100);
        const softUndone = { yrange: await yrangeCount(), ticks: await mATicksOf() };
        await radio('Pan').click();
        box = await plotBox();
        await drag([box.x + box.w * 0.6, box.y + box.h / 2], [box.x + box.w * 0.45, box.y + box.h / 2]);
        await settled();
        const softNext = { yrange: await yrangeCount(), ticks: await mATicksOf() };
        check('axes: after Undo of a fixed range the soft axis stays soft through the next window of display data', fixedApplied2 === 1 && softUndone.yrange === 0 && softUndone.ticks.includes(0) && softNext.yrange === 0 && softNext.ticks.includes(0), { softUndone, softNext });
        await mAForm3.getByLabel('Minimum mA', { exact: true }).fill('480');
        await mAForm3.getByLabel('Maximum mA', { exact: true }).fill('520');
        await mAForm3.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        box = await plotBox();
        await drag([box.x + box.w * 0.6, box.y + box.h / 2], [box.x + box.w * 0.45, box.y + box.h / 2]);
        await settled();
        const fixedNext = { yrange: await yrangeCount(), ticks: await mATicksOf() };
        check('axes: a fixed range keeps its bounds through the next window of display data', fixedNext.yrange === 1 && fixedNext.ticks.length > 1 && fixedNext.ticks.every((value) => value >= 480 && value <= 520), { fixedNext });
        await mAForm3.getByRole('button', { name: 'Auto' }).click();
        await radio('Select').click();
        // A cursor inside a gap reads unavailable; without the gap rule the earlier observation is read again.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        const beamForm = page.locator('#signals form[data-pv="SR:BEAM:CURRENT"]');
        await beamForm.getByLabel('Width of SR:BEAM:CURRENT').fill('3');
        await beamForm.getByLabel('Decimals of SR:BEAM:CURRENT').fill('2');
        await beamForm.getByLabel('Gap (s) of SR:BEAM:CURRENT').fill('0.5');
        await beamForm.getByRole('button', { name: 'Apply' }).click();
        await toolbar.locator('[data-role="cursor-0"]').check();
        await page.waitForTimeout(200);
        const gapReading = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(1).textContent();
        await beamForm.getByLabel('Gap (s) of SR:BEAM:CURRENT').fill('');
        await beamForm.getByRole('button', { name: 'Apply' }).click();
        await page.waitForTimeout(200);
        const heldReading = await page.locator('#trend-chart .chart-cursors tbody tr').first().locator('td').nth(1).textContent();
        check('cursor: inside a gap the reading is unavailable, and the earlier observation is read again without the gap rule', gapReading.trim() === 'unavailable' && / at \d{4}-/.test(heldReading), { gapReading, heldReading });
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        // Browse PVs keeps its simple form: a drag across the plot asks for that window once, a double-click returns.
        const browse = await context.newPage();
        browse.on('pageerror', (error) => errors.push('browse: ' + error.message));
        const browseRequests = [];
        browse.on('request', (request) => { if (request.url().includes('getData.json')) browseRequests.push(request.url()); });
        const browseQuery = new URLSearchParams({ from: String(from.getTime()), to: String(to.getTime()) });
        browseQuery.append('pv', PVS[0]);
        browseQuery.append('plot', PVS[0]);
        await browse.goto(`${MGMT}/ui/index.html#${browseQuery}`);
        await browse.locator('#openAnalyzer').waitFor({ state: 'visible', timeout: 60000 });
        try {
            await browse.waitForSelector('#chart svg[role="img"]', { timeout: 60000 });
        } catch (error) {
            await browse.screenshot({ path: path.join(RUN_DIR, 't1-browse-failed.png'), fullPage: true });
            fs.writeFileSync(path.join(RUN_DIR, 't1-browse-failed.html'), await browse.content());
            throw error;
        }
        await browse.waitForTimeout(1500);
        check('browse: the plotted PV page shows no toolbar', await browse.locator('.chart-toolbar').count() === 0);
        const bBox = await browse.locator('#chart svg[role="img"] clipPath rect').first().evaluate((rect) => ({
            x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const bPoint = async (x, y) => browse.locator('#chart svg[role="img"]').first().evaluate((element, pair) => {
            const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM());
            return [point.x, point.y];
        }, [x, y]);
        const bBefore = browseRequests.length;
        const b1 = await bPoint(bBox.x + bBox.w * 0.3, bBox.y + bBox.h / 2), b2 = await bPoint(bBox.x + bBox.w * 0.6, bBox.y + bBox.h / 2);
        await browse.mouse.move(...b1); await browse.mouse.down(); await browse.mouse.move(...b2, { steps: 10 }); await browse.mouse.up();
        await browse.waitForTimeout(1500);
        const backActive = await browse.locator('#chart .range-strip .strip-tool:not(.dim)').count();
        check('browse: a drag across the plot asks for that window once and lights Back', browseRequests.length - bBefore === 1 && backActive > 0, { requests: browseRequests.length - bBefore });
        const bCenter = await bPoint(bBox.x + bBox.w / 2, bBox.y + bBox.h / 2);
        await browse.mouse.move(...bCenter);
        await browse.waitForTimeout(150);
        check('browse: hovering the plot shows the shared tooltip with the value of the line', await browse.locator('#chart .tip').evaluate((tip) => !tip.hidden && /SR:BEAM:CURRENT|BEAM:CURRENT/.test(tip.textContent) && /mA/.test(tip.textContent)).catch(() => false));
        await browse.mouse.dblclick(...bCenter);
        await browse.waitForTimeout(1500);
        check('browse: a double-click returns to the selected range with one request', browseRequests.length - bBefore === 2);
        await browse.screenshot({ path: path.join(RUN_DIR, 't1-browse.png'), fullPage: true });
        await browse.close();
        await context.close();

        // Touch: one finger follows the tool, a pinch navigates, a second finger during a brush commits nothing.
        const touchContext = await browser.newContext({ viewport: { width: 1000, height: 1400 }, hasTouch: true, isMobile: false });
        const touchPage = await touchContext.newPage();
        // The drawing in view; a drawing kept hidden for a running touch gesture is marked aria-hidden.
        const visibleSvg = '#trend-chart svg[data-chart-canvas]:not([aria-hidden="true"])';
        touchPage.on('pageerror', (error) => errors.push('touch: ' + error.message));
        const touchRequests = [];
        touchPage.on('request', (request) => { if (request.url().includes('/data/getData.json')) touchRequests.push(request.url()); });
        await touchPage.goto(address);
        await touchPage.waitForFunction(() => document.getElementById('message').textContent === '2 signals retrieved.', null, { timeout: 60000 });
        const client = await touchContext.newCDPSession(touchPage);
        const touchPoint = async (x, y) => {
            // A redraw can replace the drawing while it is being scrolled into view; the point is then taken from the new one.
            for (let attempt = 0; attempt < 3; attempt += 1) {
                try { await touchPage.locator(visibleSvg).first().scrollIntoViewIfNeeded(); break; } catch (error) { if (attempt === 2) throw error; await touchPage.waitForTimeout(100); }
            }
            return touchPage.locator(visibleSvg).first().evaluate((element, pair) => {
            const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM());
            return { x: point.x, y: point.y };
        }, [x, y]); };
        const touch = (type, points) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p) => ({ x: p.x, y: p.y, radiusX: 4, radiusY: 4 })) });
        const tbox = await touchPage.locator(`${visibleSvg} clipPath rect`).evaluate((rect) => ({
            x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const touchRange0 = await touchPage.locator('#activeRange').textContent();
        let tBefore = touchRequests.length;
        const s1 = await touchPoint(tbox.x + tbox.w * 0.3, tbox.y + tbox.h / 2), s2 = await touchPoint(tbox.x + tbox.w * 0.6, tbox.y + tbox.h / 2);
        await touchPage.waitForFunction(() => document.querySelector('ul.mainmenu').dataset.ready === 'true', null, { timeout: 30000 });
        await touchPage.waitForTimeout(500);
        await touchPage.evaluate(() => { window.redraws = 0; window.resizes = 0; window.resizeSizes = []; window.addEventListener('resize', () => { window.resizes += 1; window.resizeSizes.push([window.innerWidth, window.innerHeight, window.visualViewport ? window.visualViewport.scale : null]); }); new MutationObserver(() => { window.redraws += 1; }).observe(document.getElementById('trend-chart'), { childList: true }); });
        await touchPage.screenshot({ path: path.join(RUN_DIR, 't1-touch-before.png'), fullPage: true });
        await touch('touchStart', [s1]);
        for (let i = 1; i <= 6; i += 1) await touch('touchMove', [{ x: s1.x + ((s2.x - s1.x) * i) / 6, y: s1.y }]);
        await touch('touchEnd', []);
        const selectedAt = async () => touchPage.locator('#trend-chart .brush-layer .selection').evaluate((rect) => getComputedStyle(rect).display !== 'none' && +rect.getAttribute('width') > 20).catch(() => false);
        const timeline = [await selectedAt(), await touchPage.evaluate(() => window.redraws)];
        await touchPage.waitForTimeout(100);
        timeline.push(await selectedAt(), await touchPage.evaluate(() => window.redraws));
        await touchPage.waitForTimeout(200);
        timeline.push(await selectedAt(), await touchPage.evaluate(() => window.redraws), await touchPage.evaluate(() => window.resizes), await touchPage.evaluate(() => JSON.stringify(window.resizeSizes)));
        const touchSelected = await touchPage.locator('#trend-chart .brush-layer .selection').evaluate((rect) => getComputedStyle(rect).display !== 'none' && +rect.getAttribute('width') > 20).catch(() => false);
        check('touch: one finger with Select marks a candidate region and retrieves nothing', touchSelected && touchRequests.length === tBefore && await touchPage.locator('#activeRange').textContent() === touchRange0, { touchSelected, requests: touchRequests.length - tBefore, message: await touchPage.locator('#message').textContent(), redraws: await touchPage.evaluate(() => window.redraws), timeline });
        await touchPage.screenshot({ path: path.join(RUN_DIR, 't1-touch-after-select.png'), fullPage: true });
        await touchPage.keyboard.press('Escape');
        // A brush starts with one finger; a second finger joins; the brush commits nothing and the pinch navigates.
        tBefore = touchRequests.length;
        // Both points of the pinch come from one reading of the drawing, after one scroll, so that they agree.
        const [f1, f2] = await touchPage.locator(visibleSvg).first().evaluate((element, pairs) => pairs.map((pair) => { const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM()); return { x: point.x, y: point.y }; }), [[tbox.x + tbox.w * 0.45, tbox.y + tbox.h / 2], [tbox.x + tbox.w * 0.55, tbox.y + tbox.h / 2]]);
        const pinchBox = await touchPage.locator(visibleSvg).first().evaluate((element) => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, viewport: window.innerHeight, scrollY: window.scrollY }; });
        await touchPage.evaluate(() => {
            window.pinchLog = [];
            window.pinchSvg = document.querySelector('#trend-chart svg[data-chart-canvas]');
            const host = document.getElementById('trend-chart');
            for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
                document.addEventListener(type, (event) => window.pinchLog.push([type, event.touches.length, event.target.nodeName, event.composedPath().includes(host), window.pinchSvg.isConnected, Boolean(host.querySelector('.chart-panel') && host.querySelector('.chart-panel').__zooming)]), true);
            }
            new MutationObserver((records) => window.pinchLog.push(['mutation', records.length, host.children.length])).observe(host, { childList: true });
        });
        const pinchState = (label) => touchPage.evaluate((l) => { const host = document.getElementById('trend-chart'); const panel = host.querySelector('.chart-panel'); return [l, { zooming: Boolean(panel && panel.__zooming), oldSvgConnected: window.pinchSvg.isConnected, svgs: host.querySelectorAll('svg[data-chart-canvas]').length, message: document.getElementById('message').textContent }]; }, label);
        const pinchTrace = [];
        await touch('touchStart', [f1]);
        await touch('touchMove', [{ x: f1.x - 10, y: f1.y }]);
        await touch('touchStart', [{ x: f1.x - 10, y: f1.y }, f2]);
        pinchTrace.push(await pinchState('second finger'));
        for (let i = 1; i <= 6; i += 1) { await touch('touchMove', [{ x: f1.x - 10 - 25 * i, y: f1.y }, { x: f2.x + 25 * i, y: f2.y }]); if (i <= 2) pinchTrace.push(await pinchState('move ' + i)); }
        await touch('touchEnd', [{ x: f2.x + 150, y: f2.y }]);
        pinchTrace.push(await pinchState('first end'));
        await touch('touchEnd', []);
        pinchTrace.push(await pinchState('second end'));
        await touchPage.waitForTimeout(400);
        await touchPage.waitForFunction(() => /signals retrieved|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 30000 });
        const pinched = await touchPage.locator('#activeRange').textContent();
        const brushAfterPinch = await touchPage.locator('#trend-chart .brush-layer .selection').evaluate((rect) => getComputedStyle(rect).display === 'none').catch(() => true);
        check('touch: a pinch narrows the window with one batch and the pending brush commits nothing', touchRequests.length - tBefore === 2 && pinched !== touchRange0 && brushAfterPinch && !(await touchPage.locator('#trendTools').getByRole('button', { name: 'Apply selection', exact: true }).isEnabled()), { requests: touchRequests.length - tBefore, f1, f2, pinchBox, pinchTrace, pinchLog: await touchPage.evaluate(() => window.pinchLog.slice(0, 40)) });
        // One finger with the Pan tool pans: nothing until the finger lifts, then one batch.
        await touchPage.locator('#trendTools .chart-toolbar').getByRole('radio', { name: 'Pan', exact: true }).click();
        await touchPage.waitForTimeout(200);
        const panRange0 = await touchPage.locator('#activeRange').textContent();
        tBefore = touchRequests.length;
        const g1 = await touchPoint(tbox.x + tbox.w * 0.6, tbox.y + tbox.h / 2);
        await touch('touchStart', [g1]);
        for (let i = 1; i <= 6; i += 1) await touch('touchMove', [{ x: g1.x - 20 * i, y: g1.y }]);
        const duringTouchPan = touchRequests.length - tBefore;
        await touch('touchEnd', []);
        await touchPage.waitForTimeout(400);
        await touchPage.waitForFunction(() => /signals retrieved|could not be read/.test(document.getElementById('message').textContent), null, { timeout: 30000 });
        check('touch: one finger with Pan moves the window with one batch after it lifts', duringTouchPan === 0 && touchRequests.length - tBefore === 2 && await touchPage.locator('#activeRange').textContent() !== panRange0, { during: duringTouchPan, after: touchRequests.length - tBefore });
        await touchPage.screenshot({ path: path.join(RUN_DIR, 't1-analyzer-touch.png'), fullPage: true });
        await touchContext.close();
    } finally {
        await browser.close();
    }
    const summary = { ...results_meta, finished: new Date().toISOString(), checks: results, passed: results.length - failed, failed, errors };
    fs.writeFileSync(path.join(RUN_DIR, 't1-results.json'), JSON.stringify(summary, null, 2) + '\n');
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    for (const error of errors) console.log('  [ERR] ' + error);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log('  [ABORT] ' + (error.stack || error.message));
    fs.writeFileSync(path.join(RUN_DIR, 't1-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
