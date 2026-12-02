/* T4 checks of the Analyzer address on the packaged appliance: the page is opened with crafted addresses (a pvinfo
   call, a phase A address, selected and displayed ranges, special names and units, policies, pins, cursors, export
   choices) and the state it shows and the address it writes back are read; every written address is validated
   against docs/analyzer-address.openapi.json. Results go to AA_RUN_DIR/t4-results.json; the exit status is 1 when a
   check fails or the page reports an error. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');

const CHROME = process.env.CHROME_PATH;
const MGMT = process.env.AA_MGMT_URL;
const RUN_DIR = process.env.AA_RUN_DIR;
const SPEC = JSON.parse(fs.readFileSync(path.join(process.env.REPO, 'docs/analyzer-address.openapi.json'), 'utf8'));
const A = 'SR:BEAM:CURRENT', B = 'SR:RF:CAV1:TEMP', TICK = 'SR:TICK', ODD = 'SR:BPM[1]:X';
const results = [];
const errors = [];
let failed = 0;
const check = (name, condition, detail) => {
    results.push({ name, pass: Boolean(condition), detail: detail === undefined ? null : detail });
    if (!condition) failed += 1;
    console.log(`  [${condition ? 'OK' : 'FAIL'}] ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail).slice(0, 500)}`);
};

/* Validates a written query against the declaration: every key is a declared parameter (or a deepObject key of one),
   every value fits its schema (enum, pattern, number range, boolean, integer), and the order is pv first then code-point order. */
function validate(search) {
    const parameters = new URLSearchParams(search);
    const declared = SPEC.components.parameters;
    const schemas = SPEC.components.schemas;
    const resolve = (schema) => (schema && schema.$ref ? schemas[schema.$ref.split('/').pop()] : schema);
    const problems = [];
    const fits = (schema, value) => {
        schema = resolve(schema);
        if (!schema) return true;
        if (schema.oneOf) return schema.oneOf.some((option) => fits(option, value));
        if (schema.enum && !schema.enum.includes(schema.type === 'integer' ? Number(value) : value)) return false;
        if (schema.pattern && !new RegExp(schema.pattern).test(value)) return false;
        if (schema.type === 'boolean' && !['true', 'false'].includes(value)) return false;
        if (schema.type === 'integer' && !/^\d+$/.test(value)) return false;
        if (schema.type === 'number' && !Number.isFinite(Number(value))) return false;
        if (schema.minimum !== undefined && Number(value) < schema.minimum) return false;
        if (schema.maximum !== undefined && Number(value) > schema.maximum) return false;
        if (schema.exclusiveMinimum !== undefined && Number(value) <= schema.exclusiveMinimum) return false;
        if (schema.maxLength !== undefined && [...value].length > schema.maxLength) return false;
        return true;
    };
    for (const [key, value] of parameters) {
        const deep = /^([A-Za-z]+)\[(.*)\]$/.exec(key);
        const name = deep ? deep[1] : key;
        const parameter = declared[name];
        if (!parameter) { problems.push(`unknown ${key}`); continue; }
        if (deep && parameter.style !== 'deepObject') { problems.push(`${name} is not a deepObject`); continue; }
        if (!deep && parameter.style === 'deepObject') { problems.push(`${name} written without a key`); continue; }
        let schema = parameter.schema;
        if (deep) {
            const object = resolve(schema);
            schema = object.properties && object.properties[deep[2]] ? object.properties[deep[2]] : object.additionalProperties;
            if (object.properties && !object.properties[deep[2]]) { problems.push(`unknown field ${key}`); continue; }
        } else if (resolve(schema).type === 'array') {
            const items = resolve(schema).items;
            const values = parameter.explode === false ? value.split(',') : [value];
            for (const item of values) if (!fits(items, item)) problems.push(`${key}=${item}`);
            continue;
        }
        if (!fits(schema, value)) problems.push(`${key}=${value}`);
    }
    const keys = [...parameters.keys()];
    const pvCount = keys.filter((key) => key === 'pv').length;
    const rest = keys.slice(pvCount);
    if (keys.slice(0, pvCount).some((key) => key !== 'pv')) problems.push('pv not first');
    if (rest.some((key) => key === 'pv')) problems.push('pv after other keys');
    if (rest.join('\n') !== [...rest].sort().join('\n')) problems.push('not in code-point order');
    return problems;
}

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
        // A failed resource (the retrieval of a PV that is not archived answers 404) is the page's own report, not an error of the page.
        page.on('console', (message) => { if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push('console: ' + message.text()); });
        const requests = [];
        page.on('request', (request) => { if (/\/data\/getData/.test(request.url())) requests.push(decodeURIComponent(request.url())); });
        const downloads = [];
        page.on('download', (download) => downloads.push(download));
        const loaded = () => { const m = document.getElementById('message'); return Boolean(m) && /signals retrieved\.|could not be read|Select archived signals/.test(m.textContent); };
        // The brackets of a deepObject key are percent-encoded, as URLSearchParams writes them; raw: true leaves them raw, as encodeURI does.
        const open = async (query, raw = false) => {
            requests.length = 0;
            await page.goto(`${analyzer}?${raw ? query : query.replace(/\[/g, '%5B').replace(/\]/g, '%5D')}`);
            await page.waitForFunction(loaded, null, { timeout: 60000 });
            await page.waitForTimeout(300);
        };
        const search = () => page.evaluate(() => decodeURIComponent(window.location.search.slice(1)));
        const params = async () => new URLSearchParams(await page.evaluate(() => window.location.search));
        const valid = async (name) => {
            const problems = validate(await page.evaluate(() => window.location.search));
            check(`address: ${name} writes only declared parameters with valid values in canonical order`, problems.length === 0, { problems, address: (await search()).slice(0, 200) });
        };
        const toolbar = page.locator('#trendTools .chart-toolbar');
        const button = (label) => toolbar.getByRole('button', { name: label, exact: true });
        const now = new Date(Date.now() - 5000);
        const from = new Date(now.getTime() - 120000);
        const fromIso = from.toISOString(), toIso = now.toISOString();
        // The axis writes a negative tick with the minus sign (U+2212); the ticks of the mA axis are the hundreds and zero.
        const mATicks = async () => (await page.locator('#trend-chart .chart-panel').first().locator('svg text.axis').allTextContents()).map((text) => text.replace(/−/g, '-')).filter((text) => /^-?\d+(\.\d+)?$/.test(text)).map(Number).filter((value) => Math.abs(value) >= 100 || value === 0);

        // A pvinfo-style call: pv alone opens the last hour, and the page writes the full address back.
        await open(`pv=${encodeURIComponent(A)}`);
        let p = await params();
        const span = (new Date(p.get('to')) - new Date(p.get('from'))) / 1000;
        check('call: pv alone opens the last hour and the page writes from, to, view, tz and profile back', requests.length === 1 && Math.abs(span - 3600) < 5 && p.get('view') === 'trend' && p.get('tz') === 'browser' && p.get('profile') === 'default' && !p.has('selectedFrom') && p.get('sample') === 'PT6S', { span, sample: p.get('sample'), requests: requests.length });
        await valid('a pv-only call');
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(B)}`);
        check('call: two pv parameters open two series in that order', await page.locator('#trend-chart .legend button').allTextContents().then((names) => names.length === 2 && names[0].includes(A) && names[1].includes(B)));
        // A link built with encodeURI leaves the brackets of a PV name and of a key raw; the appliance's connector accepts them.
        const rawResponse = await page.goto(`${analyzer}?${encodeURI(`pv=${ODD}&pv=${A}&width[${A}]=3`)}`);
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        check('call: a link with raw brackets, as encodeURI writes a bracketed PV name and a per-target key, is accepted and read', rawResponse.status() === 200 && (await params()).getAll('pv').join() === `${ODD},${A}` && (await params()).get(`width[${A}]`) === '3', { status: rawResponse.status() });

        // A phase A address: the legacy range (last valid wins), the zone, the profile and the shape apply, and the range is rewritten as a pair.
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(B)}&from=${fromIso}&to=${toIso}&yrange=mA:490:510&yrange=mA:495:505&yrange=bad&tz=UTC&profile=default&shape=line&avg=1`);
        p = await params();
        const legacyTicks = await mATicks();
        check('legacy: a phase A address applies its last valid yrange, zone, profile and options and is rewritten with axisMin and axisMax', legacyTicks.length > 1 && legacyTicks.every((v) => v >= 495 && v <= 505) && p.get('axisMin[mA]') === '495' && p.get('axisMax[mA]') === '505' && !p.has('yrange') && p.get('tz') === 'UTC' && p.get('shape') === 'line' && p.get('avg') === '1' && /UTC/.test(await page.locator('#activeRange').textContent()), { legacyTicks, address: (await search()).slice(0, 160) });
        await valid('a phase A address');

        // The selected range differs from the displayed one: Summary keeps the selected dataset, display navigation never rewrites sample, Reset returns.
        const selectedFrom = new Date(from.getTime() - 60000).toISOString();
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&selectedFrom=${selectedFrom}&selectedTo=${toIso}&sample=PT1S&interval=PT5S`);
        const summaryCount = Number((await page.locator('#summary .chart-stats tbody tr').first().locator('td').nth(1).textContent()).trim());
        const visibleCount = Number((await page.locator('#statistics .chart-stats tbody tr').first().locator('td').nth(1).textContent()).trim());
        const noteBefore = await page.locator('#sourceNote').textContent();
        await button('Undo').isDisabled();
        const before = requests.length;
        await toolbar.getByRole('radio', { name: 'Pan', exact: true }).click();
        const svg = '#trend-chart svg[data-chart-canvas]';
        const box = await page.locator(`${svg} clipPath rect`).evaluate((rect) => ({ x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const svgPoint = (x, y) => page.locator(svg).first().evaluate((element, pair) => { const point = new DOMPoint(...pair).matrixTransform(element.getScreenCTM()); return [point.x, point.y]; }, [x, y]);
        const a = await svgPoint(box.x + box.w * 0.6, box.y + box.h / 2), b = await svgPoint(box.x + box.w * 0.4, box.y + box.h / 2);
        await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: 8 }); await page.mouse.up();
        await page.waitForTimeout(500); await page.waitForFunction(loaded, null, { timeout: 30000 });
        p = await params();
        const afterPan = { sample: p.get('sample'), selectedFrom: p.get('selectedFrom'), from: p.get('from') };
        await button('Reset').click();
        await page.waitForTimeout(500); await page.waitForFunction(loaded, null, { timeout: 30000 });
        p = await params();
        check('selection: a selected range wider than the display keeps its Summary, a pan rewrites the display only, Reset returns to the selected range', summaryCount > visibleCount && /Display: means over 5 s/.test(noteBefore) && /Summary: means over 1 s/.test(noteBefore) && afterPan.sample === 'PT1S' && afterPan.selectedFrom === selectedFrom && afterPan.from !== fromIso && p.get('from') === selectedFrom && !p.has('selectedFrom') && p.get('sample') === 'PT1S' && p.get('interval') === 'PT5S', { summaryCount, visibleCount, afterPan, after: { from: p.get('from'), interval: p.get('interval') } });
        await valid('a selected and displayed range');

        // Special names: a PV with brackets keeps its settings by its full name; an odd unit from a served metadata response and the empty unit keep their labels.
        const oddUnit = (url) => url.pathname.endsWith('/data/getData.json') && (decodeURIComponent(url.search).includes(`pv=${B}&from=${fromIso}`) || decodeURIComponent(url.search).includes(`(${B})&from=${fromIso}`));
        await page.route(oddUnit, async (route) => {
            try {
                const response = await route.fetch();
                const body = await response.json();
                if (body[0] && body[0].meta) body[0].meta.EGU = 'm A/s %';
                await route.fulfill({ response, body: JSON.stringify(body), headers: { ...response.headers(), 'content-type': 'application/json' } });
            } catch (error) {
                errors.push(`route: ${error.message}`);
                await route.continue();
            }
        });
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(B)}&pv=${encodeURIComponent(TICK)}&pv=${encodeURIComponent(ODD)}&from=${fromIso}&to=${toIso}`
            + `&name[${encodeURIComponent(ODD)}]=Orbit%20X&width[${encodeURIComponent(ODD)}]=3&axisLabel[${encodeURIComponent('m A/s %')}]=Odd%20unit&axisLabel[]=Ticks&axisPrefix[mA]=si`);
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Signals' }).click();
        const oddName = await page.locator(`#signals form[data-pv="${ODD}"]`).getByLabel(`Display name of ${ODD}`).inputValue();
        const unitLabels = await page.locator('#trend-chart svg text.unit').allTextContents();
        p = await params();
        check('names: a bracketed PV name, a unit with spaces, a slash and a percent sign, and the empty unit keep their settings by their full key', oddName === 'Orbit X' && unitLabels.includes('Odd unit') && unitLabels.includes('Ticks') && p.get(`name[${ODD}]`) === 'Orbit X' && p.get('width[' + ODD + ']') === '3' && p.get('axisLabel[m A/s %]') === 'Odd unit' && p.get('axisLabel[]') === 'Ticks' && p.get('axisPrefix[mA]') === 'si', { oddName, unitLabels, address: (await search()).slice(0, 240) });
        await valid('special names and units');
        await page.unroute(oddUnit);

        // Reorder, hide and removal: settings follow the name; a removed PV leaves the address with its settings.
        await open(`pv=${encodeURIComponent(B)}&pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&hide=${encodeURIComponent(A)}&hide=SR:OTHER&width[${encodeURIComponent(B)}]=2&width[SR:OTHER]=5&dash[${encodeURIComponent(A)}]=dot`);
        const legendNames = await page.locator('#trend-chart .legend button').allTextContents();
        const pressed = await page.locator('#trend-chart .legend button').evaluateAll((items) => items.map((item) => item.getAttribute('aria-pressed')));
        p = await params();
        const reorder = { legendNames, pressed, hide: p.getAll('hide'), widthB: p.get(`width[${B}]`), widthOther: p.has('width[SR:OTHER]'), dashA: p.get(`dash[${A}]`) };
        await page.locator('#chips').getByRole('button', { name: `Remove ${B}` }).click();
        await page.waitForTimeout(500); await page.waitForFunction(loaded, null, { timeout: 30000 });
        p = await params();
        check('order: pv order is the series order, hide and settings follow the name, an unselected name is dropped, and a removed PV leaves with its settings', legendNames[0].includes(B) && legendNames[1].includes(A) && pressed[1] === 'false' && reorder.hide.join() === A && reorder.widthB === '2' && !reorder.widthOther && reorder.dashA === 'dot' && p.getAll('pv').join() === A && !p.has(`width[${B}]`) && p.get(`dash[${A}]`) === 'dot', reorder);
        await valid('reorder, hide and removal');

        // Policies: soft bounds, a fixed pair from a Y drag and Undo back, a partial pair, a log scale with unsuitable bounds, zero centering, the symlog constant.
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(B)}&from=${fromIso}&to=${toIso}&axisSoftMin[mA]=0&axisMin[C]=30&axisSymlog[C]=2&axisScale[C]=symlog`);
        const softTicks = await mATicks();
        p = await params();
        const softAddress = { softMin: p.get('axisSoftMin[mA]'), minC: p.has('axisMin[C]'), symlogC: p.get('axisSymlog[C]'), scaleC: p.get('axisScale[C]') };
        await toolbar.getByRole('radio', { name: 'Select', exact: true }).click();
        const box2 = await page.locator(`${svg} clipPath rect`).evaluate((rect) => ({ x: +rect.getAttribute('x') + 3, y: +rect.getAttribute('y') + 3, w: +rect.getAttribute('width') - 6, h: +rect.getAttribute('height') - 6 }));
        const c = await svgPoint(box2.x - 24, box2.y + box2.h * 0.3), d = await svgPoint(box2.x - 24, box2.y + box2.h * 0.7);
        await page.mouse.move(...c); await page.mouse.down(); await page.mouse.move(...d, { steps: 8 }); await page.mouse.up();
        await page.waitForTimeout(300);
        p = await params();
        const fixedAddress = { min: p.has('axisMin[mA]'), max: p.has('axisMax[mA]'), softMin: p.has('axisSoftMin[mA]') };
        await button('Undo').click();
        await page.waitForTimeout(300);
        p = await params();
        const undone = { min: p.has('axisMin[mA]'), softMin: p.get('axisSoftMin[mA]') };
        check('policy: soft bounds are written as such, a Y drag writes a fixed pair and omits the soft bounds, Undo brings the soft bounds back, a partial pair is dropped and the symlog constant is kept', softTicks.includes(0) && softAddress.softMin === '0' && !softAddress.minC && softAddress.symlogC === '2' && softAddress.scaleC === 'symlog' && fixedAddress.min && fixedAddress.max && !fixedAddress.softMin && !undone.min && undone.softMin === '0', { softTicks, softAddress, fixedAddress, undone });
        await valid('axis policies');
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&axisScale[mA]=log&axisMin[mA]=-1&axisMax[mA]=600&axisZero[mA]=true`);
        p = await params();
        const logTicks = await mATicks();
        check('policy: a fixed pair unsuited to a log scale is dropped on reading and zero centering stays off a log axis', !p.has('axisMin[mA]') && p.get('axisScale[mA]') === 'log' && logTicks.every((v) => v > 0) && errors.length === 0, { logTicks, address: (await search()).slice(0, 160) });
        // A navigation unit none of the PVs has: the drawing navigates the time axis and, once every PV has answered, the address says so.
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&nav=y&navUnit=V`);
        const navText = await toolbar.locator('select').first().evaluate((select) => select.options[select.selectedIndex].textContent);
        p = await params();
        check('policy: a navigation unit no PV has falls back to the time axis and is not written back', /Time axis/.test(navText) && !p.has('nav') && !p.has('navUnit'), { navText, address: (await search()).slice(0, 120) });
        // Pins of a PV whose retrieval failed stay in the address as unavailable.
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(ODD)}&from=${fromIso}&to=${toIso}&pin=${encodeURIComponent(`${ODD}@${fromIso.replace('.000Z', 'Z')}`)}`);
        const oddPins = await toolbar.locator('.tool-pins li').allTextContents();
        p = await params();
        check('references: a pin of a PV whose retrieval failed is listed as unavailable and kept in the address', oddPins.length === 1 && /unavailable/.test(oddPins[0]) && p.getAll('pin').length === 1 && p.getAll('pin')[0].startsWith(`${ODD}@`), { oddPins, pins: p.getAll('pin') });
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&axisZero[mA]=true`);
        const zeroTicks = await mATicks();
        check('policy: zero centering gives a symmetric automatic axis', zeroTicks.length > 1 && Math.min(...zeroTicks) === -Math.max(...zeroTicks), { zeroTicks, address: (await search()).slice(0, 160), unitTexts: await page.locator('#trend-chart svg text.axis').allTextContents() });

        // Pins and cursors: an observation of the display dataset (means over 1 s on this window) is restored at its exact
        // nanoseconds, a time half a second later has no observation and is unavailable, nine fractional digits round-trip.
        const display = await (await page.request.get(`${retrieval}/data/getData.json?pv=${encodeURIComponent(`meanSample_1(${A})`)}&from=${fromIso}&to=${toIso}`)).json();
        const sample = display[0].data.find((s) => s.secs * 1000 > from.getTime() + 30000);
        const timeText = (secs, nanos) => `${new Date(secs * 1000).toISOString().slice(0, 19)}${nanos ? '.' + String(nanos).padStart(9, '0').replace(/0+$/, '') : ''}Z`;
        const exact = timeText(sample.secs, sample.nanos || 0);
        const off = timeText(sample.secs, (sample.nanos || 0) + 500000000 >= 1000000000 ? (sample.nanos || 0) - 500000000 : (sample.nanos || 0) + 500000000);
        // One nanosecond after the observation lies in the same millisecond: a distinct pin, unavailable.
        const nearby = timeText(sample.secs, (sample.nanos || 0) + 1);
        const cursorText = `${new Date(from.getTime() + 40000).toISOString().slice(0, 19)}.123456789Z`;
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&pin=${encodeURIComponent(`${A}@${exact}`)}&pin=${encodeURIComponent(`${A}@${off}`)}&pin=${encodeURIComponent(`${A}@${nearby}`)}&cursor1=${cursorText}`);
        await page.waitForTimeout(300);
        const pinItems = await toolbar.locator('.tool-pins li').allTextContents();
        const drawnPins = await page.locator('#trend-chart .pin').count();
        p = await params();
        const pinsAddress = p.getAll('pin');
        const cursorBefore = p.get('cursor1');
        const handle = await page.locator('#trend-chart .cursor-handle').boundingBox();
        await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
        await page.mouse.down(); await page.mouse.move(handle.x + 120, handle.y + handle.height / 2, { steps: 6 }); await page.mouse.up();
        await page.waitForTimeout(300);
        p = await params();
        check('references: a pin at an exact observation shows its value, pins at a time without an observation (one of them in the same millisecond) are unavailable and distinct, the cursor keeps its nine digits until it moves', pinItems.length === 3 && pinItems.filter((t) => /unavailable/.test(t)).length === 2 && pinItems.some((t) => /\d mA at/.test(t)) && drawnPins === 1 && pinsAddress.length === 3 && pinsAddress.includes(`${A}@${exact}`) && pinsAddress.includes(`${A}@${off}`) && pinsAddress.includes(`${A}@${nearby}`) && cursorBefore === cursorText && p.get('cursor1') !== cursorText && /\.\d{3}Z$/.test(p.get('cursor1')), { pinItems, drawnPins, pinsAddress, cursorBefore, cursorAfter: p.get('cursor1') });
        await valid('pins and cursors');

        // Export choices: restored, invalid fields fall back, nothing runs, an unavailable server combination keeps its choices.
        const customFrom = new Date(from.getTime() + 10000).toISOString(), customTo = new Date(from.getTime() + 50000).toISOString();
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&export[product]=data&export[source]=interpolated&export[step]=PT1.5S&export[gap]=PT2S&export[layout]=wide&export[values]=fixed&export[decimals]=3&export[time]=unixms&export[units]=true&export[alarms]=false&export[range]=custom&export[from]=${customFrom}&export[to]=${customTo}&export[bins]=0`);
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        const form = page.locator('#exportForm');
        const value = (label) => form.getByLabel(label, { exact: true }).inputValue();
        const restored = { source: await value('Source'), step: await value('Step (s)'), gap: await value('Gap (s)'), layout: await value('Layout'), values: await value('Values'), decimals: await value('Decimal places'), time: await value('Time'), units: await form.getByLabel('Unit in the header', { exact: true }).isChecked(), alarms: await form.getByLabel('Severity and status', { exact: true }).isChecked(), range: await value('Range'), from: await value('Export from') };
        p = await params();
        check('export: the choices are restored from the address, written back canonically, an invalid field keeps its default and nothing runs on load', restored.source === 'interpolated' && restored.step === '1.5' && restored.gap === '2' && restored.layout === 'wide' && restored.values === 'fixed' && restored.decimals === '3' && restored.time === 'unixms' && restored.units === true && restored.alarms === false && restored.range === 'custom' && restored.from !== '' && p.get('export[step]') === 'PT1.5S' && p.get('export[from]') === customFrom && !p.has('export[bins]') && downloads.length === 0 && !requests.some((u) => u.includes('getDataAtTime')), { restored, address: (await search()).slice(0, 300) });
        await valid('export choices');
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&export[product]=serverCsv&export[source]=interpolated&export[step]=1e-3`);
        await page.locator('#settingsTabs').getByRole('tab', { name: 'Export' }).click();
        check('export: an unavailable server combination keeps its choices with the action disabled, and an invalid step takes its default', await page.locator('#runExport').isDisabled() && await value('Product') === 'serverCsv' && await value('Source') === 'interpolated' && await value('Step (s)') === '1', { note: await page.locator('#exportNote').textContent() });

        // Copy, reload, Back and Forward, a second write: the same address, one batch, no inherited history.
        await open(`pv=${encodeURIComponent(A)}&pv=${encodeURIComponent(B)}&from=${fromIso}&to=${toIso}&legend=table&drag=pan&width[${encodeURIComponent(A)}]=3`);
        const first = await page.evaluate(() => window.location.search);
        const firstRequests = requests.length;
        await page.reload();
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        await page.waitForTimeout(300);
        const second = await page.evaluate(() => window.location.search);
        const reloadRequests = requests.length - firstRequests;
        const undoDisabled = await button('Undo').isDisabled();
        await page.goBack();
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        await page.waitForTimeout(300);
        const back = await page.evaluate(() => window.location.search);
        await page.goForward();
        await page.waitForFunction(loaded, null, { timeout: 60000 });
        await page.waitForTimeout(300);
        const forward = await page.evaluate(() => window.location.search);
        check('lifecycle: a reload writes the same address with one batch and no inherited history; Back and Forward restore the earlier and the later address', first === second && reloadRequests === 2 && undoDisabled && back.includes('serverCsv') && forward === first, { first: decodeURIComponent(first).slice(0, 200), reloadRequests, undoDisabled });

        // The profile preference: the stored profile applies without a profile parameter, and the parameter wins over it.
        await page.evaluate(() => window.localStorage.setItem('aa.chartProfile', 'mono'));
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}`);
        const storedProfile = await page.locator('select.chart-profile').first().inputValue().catch(() => '');
        const storedAddress = (await params()).get('profile');
        await open(`pv=${encodeURIComponent(A)}&from=${fromIso}&to=${toIso}&profile=default`);
        const givenProfile = await page.locator('select.chart-profile').first().inputValue().catch(() => '');
        check('preference: the stored profile applies without a parameter and the parameter wins over it', storedProfile === 'mono' && storedAddress === 'mono' && givenProfile === 'default' && (await params()).get('profile') === 'default', { storedProfile, storedAddress, givenProfile });

        meta.finished = new Date().toISOString();
        await page.screenshot({ path: path.join(RUN_DIR, 't4-address.png'), fullPage: true });
        await context.close();
    } finally {
        await browser.close();
    }
    const summary = { ...meta, passed: results.length - failed, failed, errors, checks: results };
    fs.writeFileSync(path.join(RUN_DIR, 't4-results.json'), JSON.stringify(summary, null, 2) + '\n');
    for (const error of errors) console.log(`  [ERR] ${error.slice(0, 300)}`);
    console.log(`checks ${results.length}, failed ${failed}, page errors ${errors.length}`);
    process.exit(failed || errors.length ? 1 : 0);
})().catch((error) => {
    console.log(`  [ABORT] ${error.stack || error}`);
    fs.writeFileSync(path.join(RUN_DIR, 't4-results.json'), JSON.stringify({ aborted: error.message, checks: results, errors }, null, 2) + '\n');
    process.exit(1);
});
