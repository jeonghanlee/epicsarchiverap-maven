/* Checks of the Trend split by signal on the packaged appliance: ten archived fixture signals, each in its own canvas
   of a grid, driven with real mouse and keyboard input in Chromium, counting the retrieval requests; then the plot
   saved as SVG and the address of the grid, written and read back, validated against docs/analyzer-address.openapi.json. Results go to
   AA_RUN_DIR/grid-results.json; the exit status is 1 when a check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const { validateAddress } = require(path.join(__dirname, '..', 'address-validator.cjs'));

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const SPEC = JSON.parse(fs.readFileSync(path.join(process.env.REPO, 'docs/analyzer-address.openapi.json'), 'utf8'));
// The same ten names, in the same order, as grid-command.sh archives. POWER_1 and POWER_2 are the two signals of one
// unit (kW) with different magnitudes: one stays within a kilowatt of 120, the other swings between 102 and 118.
const PVS = ['SR:BPM:01:X', 'SR:BPM:01:Y', 'SR:BEAM:CURRENT', 'SR:BEAM:LIFETIME', 'SR:RF:CAV1:TEMP', 'SR:RF:CAV1:POWER', 'SR:RF:CAV2:TEMP',
    'SR:RF:CAV2:POWER', 'SR:VAC:01:PRESSURE', 'SR:TICK'];
const UNITS = ['mm', 'mm', 'mA', 'h', 'C', 'kW', 'C', 'kW', 'Torr', 'no unit'];
const POWER_1 = 5, POWER_2 = 7;
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 600)}`);
};

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version() };
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, acceptDownloads: true });
        const page = await context.newPage();
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
        const requests = [];
        page.on('request', (request) => { if (request.url().includes('/data/getData.json')) requests.push(request.url()); });
        const count = () => requests.length;
        const to = new Date();
        const from = new Date(to.getTime() - 120000);
        const query = (names, extra = '') => `${names.map((pv) => `pv=${encodeURIComponent(pv)}`).join('&')}&from=${from.toISOString()}&to=${to.toISOString()}${extra}`;
        const retrieved = (n) => page.waitForFunction((text) => document.getElementById('message').textContent === text, `${n} signals retrieved.`, { timeout: 60000 });
        const loaded = () => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent);
        const settled = async () => { await page.waitForTimeout(400); await page.waitForFunction(loaded, null, { timeout: 30000 }); await page.waitForTimeout(200); };
        // The retrieval can answer a first request of a batch with 500 (its metrics map is shared by concurrent requests);
        // that server defect is outside these checks: a failed first load is reloaded once and the retry is recorded.
        const open = async (names, extra = '') => {
            await page.goto(`${analyzer}?${query(names, extra).replace(/\[/g, '%5B').replace(/\]/g, '%5D')}`);
            await page.waitForFunction(loaded, null, { timeout: 60000 });
            if ((await page.locator('#message').textContent()) !== `${names.length} signals retrieved.`) {
                meta.serverRetries = (meta.serverRetries || 0) + 1;
                errors.length = 0;
                await page.reload();
                await retrieved(names.length);
            }
            await page.waitForSelector('#trend-chart svg[data-chart-canvas]');
            await page.waitForTimeout(300);
        };
        const toolbar = page.locator('#trendTools .chart-toolbar');
        const radio = (label) => toolbar.getByRole('radio', { name: label, exact: true });
        const button = (label) => toolbar.getByRole('button', { name: label, exact: true });
        const panels = page.locator('#trend-chart .chart-panel');
        const canvasOf = (index) => panels.nth(index).locator('svg[data-chart-canvas]');
        // A point of the drawing of a canvas in the coordinates of the window; the canvas is scrolled into the window first.
        const svgPoint = async (index, x, y) => {
            await canvasOf(index).scrollIntoViewIfNeeded();
            return canvasOf(index).evaluate((element, pair) => {
                const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM());
                return [point.x, point.y];
            }, [x, y]);
        };
        // Whether the time labels of every canvas stand apart from one another.
        const timesApart = () => page.locator('#trend-chart svg[data-chart-canvas]').evaluateAll((items) => items.every((svg) => {
            const boxes = [...svg.querySelectorAll('text.axis')].filter((text) => /^\d\d:\d\d(:\d\d)?$/.test(text.textContent))
                .map((text) => text.getBoundingClientRect()).sort((a, b) => a.left - b.left);
            return boxes.length >= 2 && boxes.every((box, index) => index === 0 || boxes[index - 1].right < box.left);
        }));
        const plotBox = (index) => canvasOf(index).locator('clipPath rect').evaluate((rect) => ({
            x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const isTime = (text) => /^\d\d:\d\d(:\d\d)?$/.test(text);
        const timeLabels = async (index) => (await canvasOf(index).locator('text.axis').allTextContents()).filter(isTime).join(' ');
        const valueTicks = async (index) => (await canvasOf(index).locator('text.axis:not(.caption):not(.unit)').allTextContents()).filter((text) => !isTime(text)).join(' ');
        const captions = () => page.locator('#trend-chart svg text.caption').allTextContents();
        const allTimes = async () => { const list = []; for (let i = 0; i < await panels.count(); i += 1) list.push(await timeLabels(i)); return list; };
        // The columns of the grid: the distinct left edges of the panels; and whether the page is wider than its window.
        const columns = () => panels.evaluateAll((items) => new Set(items.map((item) => Math.round(item.getBoundingClientRect().left))).size);
        const overflows = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        const params = async () => new URLSearchParams(await page.evaluate(() => window.location.search));
        const valid = async (name) => {
            const problems = validateAddress(SPEC, await page.evaluate(() => window.location.search));
            check(`address: ${name} writes only declared parameters with valid values in canonical order`, problems.length === 0, { problems });
        };
        const splitTo = async (value) => {
            await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
            await page.locator('#displayOptions').getByLabel('Split', { exact: true }).selectOption(value);
            await page.waitForTimeout(300);
        };

        // The overlaid view first, then the choice By signal: ten canvases, nothing retrieved.
        await open(PVS);
        check('open: ten signals retrieved with one request each, drawn in one canvas', count() === 10 && await panels.count() === 1, { requests: count(), panels: await panels.count() });
        let before = count();
        await splitTo('signal');
        const shown = await captions();
        check('grid: By signal draws ten canvases and retrieves nothing', await panels.count() === 10 && count() === before, { panels: await panels.count(), requests: count() - before });
        check('grid: each canvas is captioned with the name and the unit of its signal, in the order of the signals',
            shown.length === 10 && shown.every((text, index) => text === `${PVS[index]} (${UNITS[index]})`), { shown });
        const lines = [];
        for (let i = 0; i < 10; i += 1) lines.push(await canvasOf(i).locator('.plot-marks path.line').count());
        check('grid: each canvas draws the line of one signal and its own time labels, which stand apart', lines.every((n) => n >= 1) && await timesApart(), { lines, times: (await allTimes())[0] });
        check('grid: three columns in a window of 1440 px, without a page wider than the window', await columns() === 3 && !(await overflows()), { columns: await columns() });
        const autoTicks = [await valueTicks(POWER_1), await valueTicks(POWER_2)];
        check('range: the two signals of one unit have different automatic value ranges', autoTicks[0] !== autoTicks[1] && autoTicks.every((text) => text.length > 0), { autoTicks });

        // Pan on the first canvas: every canvas follows while the button is down, nothing is retrieved until it is released.
        await radio('Pan').click();
        let box = await plotBox(0);
        const timesBefore = await allTimes();
        before = count();
        const a = await svgPoint(0, box.x + box.w * 0.7, box.y + box.h / 2), b = await svgPoint(0, box.x + box.w * 0.3, box.y + box.h / 2);
        await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 12 });
        await page.waitForTimeout(200);
        const during = count() - before;
        const timesDuring = await allTimes();
        await page.mouse.up();
        await settled();
        const timesAfter = await allTimes();
        check('pan: during the drag on one canvas, before the button is released, every other canvas shows the moved time range and nothing is retrieved',
            during === 0 && timesDuring.every((text, index) => text !== timesBefore[index]) && new Set(timesDuring).size === 1, { during, before: timesBefore[5], live: timesDuring[5] });
        check('pan: the completed gesture retrieves one batch and every canvas shows the same time range', count() - before === 10 && new Set(timesAfter).size === 1 && timesAfter[0] !== timesBefore[0], { requests: count() - before });

        // Box zoom on another canvas: one batch, every canvas on the new range; Reset returns.
        await radio('Box zoom').click();
        box = await plotBox(4);
        before = count();
        const c = await svgPoint(4, box.x + box.w * 0.3, box.y + 12), d = await svgPoint(4, box.x + box.w * 0.6, box.y + box.h - 12);
        await page.mouse.move(...c); await page.mouse.down(); await page.mouse.move(...d, { steps: 10 }); await page.mouse.up();
        await settled();
        const timesZoomed = await allTimes();
        check('zoom: a box on one canvas retrieves one batch and moves the time range of every canvas', count() - before === 10 && new Set(timesZoomed).size === 1 && timesZoomed[0] !== timesAfter[0], { requests: count() - before });
        await button('Reset').click();
        await settled();

        // The two cursors on every canvas, one table; a pin on the canvas of its signal only.
        await radio('Select').click();
        before = count();
        await toolbar.locator('[data-role="cursor-0"]').check();
        await toolbar.locator('[data-role="cursor-1"]').check();
        await page.waitForTimeout(200);
        const cursorCounts = [];
        for (let i = 0; i < 10; i += 1) cursorCounts.push([await panels.nth(i).locator('.cursor-1').count(), await panels.nth(i).locator('.cursor-2').count()]);
        check('cursor: the two cursors show on every canvas, with one table of ten readings and no request',
            cursorCounts.every(([first, second]) => first === 1 && second === 1) && await page.locator('#trend-chart .chart-cursors').count() === 1
            && await page.locator('#trend-chart .chart-cursors tbody tr').count() === 10 && count() === before, { cursorCounts });
        box = await plotBox(2);
        const spot = await svgPoint(2, box.x + box.w * 0.7, box.y + box.h * 0.5);
        await page.keyboard.down('Shift'); await page.mouse.click(...spot); await page.keyboard.up('Shift');
        await page.waitForTimeout(200);
        const pinTexts = await toolbar.locator('.tool-pins li').allTextContents();
        check('pin: Shift+click on a canvas pins a sample of its signal, drawn on that canvas only, with no request',
            await page.locator('#trend-chart .pin').count() === 1 && await panels.nth(2).locator('.pin').count() === 1 && pinTexts.length === 1 && pinTexts[0].includes(PVS[2]) && count() === before, { pinTexts });
        while (await toolbar.locator('.tool-pins button').count() > 0) await toolbar.locator('.tool-pins button').first().click();
        await toolbar.locator('[data-role="cursor-0"]').uncheck();
        await toolbar.locator('[data-role="cursor-1"]').uncheck();

        // Hide through the legend: the canvas of the signal leaves the grid and comes back.
        before = count();
        await page.locator('#trend-chart .legend button').nth(4).click();
        await page.waitForTimeout(200);
        const hiddenCaptions = await captions();
        await page.locator('#trend-chart .legend button').nth(4).click();
        await page.waitForTimeout(200);
        check('hide: a hidden signal leaves the grid and returns when shown, with no request',
            hiddenCaptions.length === 9 && !hiddenCaptions.some((text) => text.startsWith(`${PVS[4]} `)) && await panels.count() === 10 && count() === before, { hiddenCaptions: hiddenCaptions.length });

        // The tooltip of one canvas, and a Trend tool: its line belongs to the canvas of its signal, not to the other canvas of the unit.
        box = await plotBox(3);
        await page.mouse.move(...await svgPoint(3, box.x + box.w * 0.5, box.y + box.h * 0.5));
        await page.waitForTimeout(200);
        const tipRows = await panels.nth(3).locator('.canvas-tip:not([hidden]) div').allTextContents();
        check('hover: the tooltip of a canvas reads the ten signals at the time under the pointer', tipRows.length === 10 && tipRows[3].startsWith(PVS[3]), { tipRows: tipRows.length });
        const tools = page.locator('#trendTools2');
        await tools.getByLabel('Trend tools signal', { exact: true }).selectOption(PVS[POWER_1]);
        await tools.getByLabel('Slow trend', { exact: true }).check();
        await settled();
        const fits = [];
        for (let i = 0; i < 10; i += 1) fits.push(await panels.nth(i).locator('.trend-fit').count());
        check('tools: the slow trend of a signal is drawn on the canvas of that signal only', fits[POWER_1] === 1 && fits.reduce((sum, n) => sum + n, 0) === 1, { fits });
        await tools.getByLabel('Slow trend', { exact: true }).uncheck();
        await settled();

        // A value range dragged on the axis of one signal is the range of its unit: both canvases of the unit take it.
        before = count();
        box = await plotBox(POWER_1);
        const e = await svgPoint(POWER_1, box.x - 24, box.y + box.h * 0.3), f = await svgPoint(POWER_1, box.x - 24, box.y + box.h * 0.7);
        await page.mouse.move(...e); await page.mouse.down(); await page.mouse.move(...f, { steps: 8 }); await page.mouse.up();
        await page.waitForTimeout(200);
        const fixedTicks = [await valueTicks(POWER_1), await valueTicks(POWER_2)];
        let p = await params();
        check('range: a range dragged on the axis of one signal holds for both canvases of its unit, is written for the unit and retrieves nothing',
            fixedTicks[0] === fixedTicks[1] && fixedTicks[0] !== autoTicks[0] && p.has('axisMin[kW]') && p.has('axisMax[kW]') && count() === before, { fixedTicks });
        await valid('the grid with a fixed range');
        await button('Undo').click();
        await page.waitForTimeout(200);
        const clearedTicks = [await valueTicks(POWER_1), await valueTicks(POWER_2)];
        p = await params();
        check('range: clearing it returns both canvases to their own automatic ranges', clearedTicks[0] === autoTicks[0] && clearedTicks[1] === autoTicks[1] && !p.has('axisMin[kW]') && count() === before, { clearedTicks });

        // The columns follow the width of the window.
        const layout = {};
        for (const width of [720, 320, 1440]) {
            await page.setViewportSize({ width, height: 1100 });
            await page.waitForTimeout(600);
            layout[width] = { columns: await columns(), panels: await panels.count(), overflow: await overflows(), timesApart: await timesApart() };
            if (width !== 1440) await page.screenshot({ path: path.join(RUN_DIR, `grid-${width}.png`), fullPage: true });
        }
        check('layout: two columns at 720 px and one at 320 px, ten canvases each, without a page wider than the window', layout[720].columns === 2 && layout[320].columns === 1
            && layout[720].panels === 10 && layout[320].panels === 10 && !layout[720].overflow && !layout[320].overflow && layout[720].timesApart && layout[320].timesApart, layout);
        check('layout: three columns again at 1440 px', layout[1440].columns === 3 && !layout[1440].overflow, layout[1440]);
        await page.screenshot({ path: path.join(RUN_DIR, 'grid-1440.png'), fullPage: true });
        // The Y projection: every canvas carries the histogram of its signal and the grid keeps its columns.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Options' }).click();
        await page.locator('#projection').check();
        await page.waitForTimeout(400);
        const bars = [];
        for (let i = 0; i < 10; i += 1) bars.push(await panels.nth(i).locator('rect.proj').count());
        check('projection: with the Y projection every canvas draws the histogram of its signal, in three columns, without a page wider than the window',
            bars.every((n) => n >= 1) && await columns() === 3 && !(await overflows()), { bars, columns: await columns() });
        await page.screenshot({ path: path.join(RUN_DIR, 'grid-projection.png'), fullPage: true });
        await page.locator('#projection').uncheck();
        await page.waitForTimeout(300);

        // Remove a signal: nine canvases.
        await page.locator('#chips').getByRole('button', { name: `Remove ${PVS[9]}` }).click();
        await settled();
        const left = await captions();
        check('remove: a removed signal leaves the grid', left.length === 9 && !left.some((text) => text.startsWith(`${PVS[9]} `)), { left: left.length });

        // The address of the grid, and a reload of it.
        p = await params();
        check('address: the grid is written as split=signal', p.get('split') === 'signal', { split: p.get('split') });
        await valid('the grid');
        const written = await page.evaluate(() => window.location.search);
        await page.reload();
        await retrieved(9);
        await page.waitForTimeout(300);
        check('address: a reload of the written address restores the grid and writes the same address', await panels.count() === 9 && (await page.evaluate(() => window.location.search)) === written, { panels: await panels.count() });

        // Plot as SVG of the grid: one document with the canvases one under another.
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        await page.locator('#exportForm').getByLabel('Product', { exact: true }).selectOption('svg');
        const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#runExport').click()]);
        const exported = fs.readFileSync(await download.path(), 'utf8');
        const tops = [...exported.matchAll(/<svg[^>]*\sy="([0-9.]+)"/g)].map((match) => Number(match[1]));
        check('export: Plot as SVG writes the nine canvases of the grid one under another in one document',
            tops.length === 9 && tops[0] === 0 && tops.every((top, index) => index === 0 || top > tops[index - 1]) && (exported.match(/class="axis caption"/g) || []).length === 9, { tops });

        // By unit and None draw as before, and changing the split retrieves nothing.
        before = count();
        await splitTo('unit');
        const byUnit = { panels: await panels.count(), captions: (await captions()).length, split: (await params()).get('split') };
        await splitTo('none');
        const none = { panels: await panels.count(), captions: (await captions()).length, split: (await params()).has('split') };
        check('split: By unit draws one panel for each of the six units and None one canvas, without captions, and neither retrieves',
            byUnit.panels === 6 && byUnit.captions === 0 && byUnit.split === 'unit' && none.panels === 1 && none.captions === 0 && none.split === false && count() === before, { byUnit, none });

        // Crafted addresses: the grid with other settings, no split, an invalid split.
        await open(PVS, `&split=signal&legend=table&width[${encodeURIComponent(PVS[0])}]=3`);
        p = await params();
        check('address: an address of the grid with other settings opens the grid with them and writes them back',
            await panels.count() === 10 && await page.locator('#trend-chart .legend-table tbody tr').count() === 10 && p.get('split') === 'signal' && p.get('legend') === 'table' && p.get(`width[${PVS[0]}]`) === '3', { panels: await panels.count() });
        await valid('a crafted address of the grid');
        await open(PVS);
        p = await params();
        check('address: an address without split opens the overlaid view', await panels.count() === 1 && !p.has('split'), { panels: await panels.count() });
        await valid('an address without split');
        await open(PVS, '&split=grid');
        p = await params();
        check('address: an invalid value of split falls back to the overlaid view and is not written back', await panels.count() === 1 && !p.has('split'), { panels: await panels.count(), split: p.get('split') });
        await valid('an address with an invalid split');

        meta.finished = new Date().toISOString();
        await context.close();
    } finally {
        await browser.close();
    }
    const summary = { ...meta, passed: results.length - failed, failed, errors, checks: results };
    fs.writeFileSync(path.join(RUN_DIR, 'grid-results.json'), JSON.stringify(summary, null, 2) + '\n');
    for (const error of errors) console.log(`  [ERR] ${error.slice(0, 300)}`);
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log(`  [ABORT] ${error.stack || error}`);
    fs.writeFileSync(path.join(RUN_DIR, 'grid-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
