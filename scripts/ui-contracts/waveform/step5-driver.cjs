/* Contract of the Image tab (step 5, written anew; see test-contract-step5.md in this folder): 49 checks in 17 claim groups on the packaged
   appliance, driven in Chromium. The expected values come from expect5.pl (Perl, core modules only) run on the generated frame files, never from the
   page. Each group opens its own page; a wait has a bound; an action that cannot complete is recorded for its group, whose remaining checks do not run,
   while the other groups go on. Writes RUN_DIR/contract5-results.json and prints a line per check and the verdict. CONTRACT_GROUPS (for example
   E1,E2) runs a subset for a rehearsal; a subset gives no verdict. Environment: AA_MGMT_URL, AA_RUN_DIR, CONTRACT_DIR, PLAYWRIGHT_CORE, CHROME_PATH. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const CHROME = process.env.CHROME_PATH;
const RUN_DIR = process.env.AA_RUN_DIR;
const MGMT = process.env.AA_MGMT_URL;
const EXPECT = path.join(process.env.CONTRACT_DIR, 'waveform', 'expect5.pl');
const WAIT = 90000;
const SELECTED = process.env.CONTRACT_GROUPS ? new Set(process.env.CONTRACT_GROUPS.split(',').map((s) => s.trim())) : null;
const END = Number(fs.readFileSync(path.join(RUN_DIR, 'window-end.txt'), 'utf8').trim());
const KINDS = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'expect5.json'), 'utf8')).kinds;
const iso = (s) => new Date(s * 1000).toISOString();
const stampOf = (secs) => new Date(secs * 1000).toISOString().slice(0, 19).replace('T', ' ');
const typedOf = (secs) => new Date(secs * 1000).toISOString().slice(0, 19);
const BLOB = 'SR:GEN:IMAGE', BLOB_W = 'SR:GEN:IMAGE:W', BLOB_H = 'SR:GEN:IMAGE:H', FRAME = 'SR:GEN:FRAME';
const START = END - 600;
const blobTime = (k) => START + 30 * k;
const LAST = 19;
const REGION = [213, 464, 165, 316];
const REGION_GIVEN = { x0: '213', x1: '464', y0: '165', y1: '316' };
const BLOB_SIZE = { width: '640', height: '480' };
const ERROR_TOLERANCE = 2e-2;
const CELLS = [[20, 20], [338, 240], [367, 240]];

const IDS = ['E1.colours', 'E1.levels', 'E1.bar', 'E2.typed', 'E3.blob', 'E4.scipy', 'E4.truth', 'E3.projections', 'E3.aligned', 'E3.whole', 'E2.drag', 'E2.dragFlipX',
    'E5.level', 'E5.region', 'E7.flipX', 'E7.flipY', 'E7.both', 'E14.tips', 'E13.count', 'E13.stops', 'E13.goTo', 'E13.leave', 'E11.frame', 'E11.size', 'E11.region',
    'E11.signal', 'E11.range', 'E9.none', 'E9.mismatch', 'E9.pvs', 'E9.corrected', 'E10.outside', 'E10.empty', 'E10.reference', 'E10.valid', 'E6.values', 'E6.colours',
    'E6.readout', 'E8.series', 'E8.cancel', 'E8.refused', 'E15.times', 'E16.refused', 'E16.bound', 'E17.laser', 'E17.als', 'E17.airy', 'E17.screen', 'E.errors'];

const results = [];
const incomplete = [];
const errors = [];
const check = (id, name, pass, expected, actual) => {
    results.push({ id, name, pass: Boolean(pass), expected, actual });
    console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${id} ${name}`);
    if (!pass) console.log(`    Expected : ${JSON.stringify(expected)?.slice(0, 600)}\n    Actual   : ${JSON.stringify(actual)?.slice(0, 900)}`);
};
const group = async (name, fn) => {
    if (SELECTED && !SELECTED.has(name.split(' ')[0])) return;
    try { await fn(); } catch (problem) { const why = String(problem.message || problem).split('\n')[0]; incomplete.push(`group ${name} stopped: ${why}`); console.log(`  [INCOMPLETE] ${name}: ${why}`); }
};
const numbersIn = (text) => (String(text).match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) || []).map(Number);
const number = (text) => { const all = numbersIn(text); return all.length ? all[0] : NaN; };
// The page prints 6 significant digits: relative 1e-5, and an absolute floor of 1e-9 times the scale.
const near = (got, want, scale = Math.abs(want)) => Number.isFinite(got) && Math.abs(got - want) <= Math.max(1e-5 * Math.abs(want), 1e-9 * scale);
const nearRel = (got, want, tolerance) => Number.isFinite(got) && Math.abs(got - want) <= tolerance * Math.abs(want);
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const query = (request) => JSON.parse(execFileSync('perl', [EXPECT, 'query'], { input: JSON.stringify({ run: RUN_DIR, ...request }), maxBuffer: 1 << 29 }).toString());
const scene = (kind, frame, width, height, extra = {}) => query({ op: 'scene', kind, frame, width, height, ...extra });
const coloursOf = (kind, frame, width, height, cells, extra = {}) => query({ op: 'colours', kind, frame, width, height, cells, ...extra });
const sameColour = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === 3 && a.every((v, i) => v === b[i]);

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    let context = null;
    let page = null;
    let requests = [];
    const host = () => page.locator('#imageHost');
    const label = (text) => (text === 'Frame of the range' ? host().locator('input[aria-label="Frame of the range"]') : host().getByLabel(text, { exact: true }));
    const imageParams = (given) => Object.entries(given).map(([k, v]) => `&${encodeURIComponent(`image[${k}]`)}=${encodeURIComponent(v)}`).join('');
    const addressOf = (pvs, given = {}, from = START, to = END) => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw&view=image${imageParams(given)}`;
    // The tab has drawn its answer when the frame note stands with a message or a drawing, or a message other than the wait message stands alone.
    const ready = async (bound = WAIT) => {
        await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: bound });
        await page.waitForFunction(() => {
            const h = document.getElementById('imageHost');
            const note = h.querySelector('.img-note')?.textContent || '';
            const message = h.querySelector('.img-message')?.textContent || '';
            const drawn = Boolean(h.querySelector('.img-heat, .img-series, table[aria-label="Values of the region"]'));
            return /^Frame of/.test(note) ? (drawn || (message && !/^Reading/.test(message))) : (message && !/^Reading/.test(message));
        }, null, { timeout: bound });
    };
    const open = async (pvs, given = {}, opts = {}) => {
        if (context) await context.close();
        context = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 2400 }, timezoneId: 'UTC' });
        page = await context.newPage();
        requests = [];
        page.on('request', (r) => requests.push(decodeURIComponent(r.url())));
        page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`); });
        if (opts.route) await opts.route(page);
        await page.goto(addressOf(pvs, given, opts.from, opts.to));
        if (!opts.noWait) await ready();
    };
    const text = async (selector) => (await host().locator(selector).first().textContent().catch(() => '')) || '';
    const note = () => text('.img-note');
    const message = () => text('.img-message');
    const errorText = () => text('p.error');
    const readout = () => text('.img-readout');
    const table = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#imageHost table[aria-label="Values of the region"] tr[data-row]')].map((tr) => [tr.getAttribute('data-row'), tr.querySelector('td').textContent])));
    const snap = () => page.evaluate(() => document.getElementById('imageHost').innerText);
    // A step is complete when the text of the tab differs from the text before it and then stays the same for three reads; the bound ends the wait, not the run.
    const settle = async (before = null, bound = 5000) => {
        const stop = Date.now() + bound;
        if (before !== null) while (Date.now() < stop && (await snap()) === before) await page.waitForTimeout(100);
        let last = null;
        let same = 0;
        const end = Date.now() + bound;
        while (same < 3 && Date.now() < end) { const now = await snap(); same = now === last ? same + 1 : 0; last = now; await page.waitForTimeout(150); }
    };
    const choose = async (aria, value) => { const before = await snap(); await label(aria).selectOption(value, { timeout: 10000 }); await settle(before); };
    const typeInto = async (aria, value) => { const before = await snap(); await label(aria).fill(value, { timeout: 10000 }); await label(aria).press('Tab'); await settle(before); };
    const press = async (aria, key) => { const before = await snap(); await label(aria).focus(); await page.keyboard.press(key); await settle(before); };
    const click = async (aria) => { const before = await snap(); await label(aria).click({ timeout: 10000 }); await settle(before); };
    const clickButton = async (name) => { const before = await snap(); await host().getByRole('button', { name, exact: true }).click({ timeout: 10000 }); await settle(before); };
    const drawn = () => page.evaluate(() => Boolean(document.querySelector('#imageHost canvas.img-heat')));
    const tableThere = () => page.evaluate(() => Boolean(document.querySelector('#imageHost table[aria-label="Values of the region"] tr[data-row]')));
    const canvasBox = () => page.evaluate(() => {
        const c = document.querySelector('#imageHost canvas.img-heat');
        if (!c) return null;
        const r = c.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height, w: Number(c.dataset.width), h: Number(c.dataset.height), block: Number(c.dataset.block), cw: c.width, ch: c.height,
            low: Number(c.dataset.low), high: Number(c.dataset.high), flipX: c.dataset.flipX === 'true', flipY: c.dataset.flipY === 'true' };
    });
    // The canvas colours at display cells (gx, gy).
    const canvasColours = (cells) => page.evaluate((list) => { const c = document.querySelector('#imageHost canvas.img-heat'); const ctx = c.getContext('2d'); return list.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3)); }, cells);
    // The screen position of a point of the stored image (fx, fy in stored pixels, a pixel centre at index + 0.5), as the picture shows it (flips mirror it).
    const screenOf = (box, fx, fy) => {
        let u = fx / box.w;
        let v = fy / box.h;
        if (box.flipX) u = 1 - u;
        if (box.flipY) v = 1 - v;
        return [Math.round(box.left + u * box.width), Math.round(box.top + v * box.height)];
    };
    const hoverCanvas = async (x, y) => {
        const box = await canvasBox();
        const [sx, sy] = screenOf(box, x + 0.5, y + 0.5);
        await page.mouse.move(sx - 6, sy);
        await page.mouse.move(sx, sy);
        await page.waitForTimeout(150);
        return readout();
    };
    const drag = async (from, to) => {
        const box = await canvasBox();
        const [ax, ay] = screenOf(box, from[0], from[1]);
        const [bx, by] = screenOf(box, to[0], to[1]);
        await page.mouse.move(ax, ay);
        await page.mouse.down();
        await page.mouse.move(bx, by, { steps: 6 });
        await page.mouse.up();
        await settle();
        return page.evaluate(() => ['Region x0', 'Region x1', 'Region y0', 'Region y1'].map((a) => document.querySelector(`#imageHost input[aria-label="${a}"]`).value));
    };
    // The tooltip of a projection at the pointer: axis X moves along the clientX the caller names, Y along clientY.
    const projectionBox = (axis) => page.evaluate((a) => { const s = document.querySelector(`#imageHost svg[aria-label="${a} projection of the region"]`); const r = s.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }, axis);
    const tipOf = () => page.evaluate(() => { const t = [...document.querySelectorAll('#imageHost .canvas-tip')].find((e) => !e.hidden); return t ? { title: t.querySelector('b')?.textContent || '', rows: [...t.querySelectorAll('div')].map((d) => d.textContent) } : null; });
    const hoverProjection = async (axis, along) => {
        const p = await projectionBox(axis);
        const [x, y] = axis === 'X' ? [Math.round(along), Math.round(p.top + 60)] : [Math.round(p.left + 100), Math.round(along)];
        await page.mouse.move(x - 3, y - 3);
        await page.mouse.move(x, y);
        await page.waitForFunction(() => [...document.querySelectorAll('#imageHost .canvas-tip')].some((e) => !e.hidden), null, { timeout: 4000 }).catch(() => {});
        return tipOf();
    };
    // clientX (axis X) or clientY (axis Y) of the pixel centre of an index on the projection axis that lies on the picture's pixel axis.
    const alongOf = (box, axis, index) => { const [sx, sy] = screenOf(box, axis === 'X' ? index + 0.5 : 0, axis === 'Y' ? index + 0.5 : 0); return axis === 'X' ? sx : sy; };

    // The rows of the table of the values against a scene; a fit is compared when fit is true.
    const compareValues = (t, s, fit) => {
        const bad = [];
        const scale = Math.max(Math.abs(s.total), Math.abs(s.mean), 1);
        if (!near(number(t.Total), s.total, scale)) bad.push(['Total', t.Total, s.total]);
        if (!near(number(t.Mean), s.mean, scale)) bad.push(['Mean', t.Mean, s.mean]);
        if (!near(number(t.Minimum), s.min, scale)) bad.push(['Minimum', t.Minimum, s.min]);
        const peak = numbersIn(t.Peak || '');
        if (!(peak.length >= 3 && near(peak[0], s.peak.value, scale) && peak[peak.length - 2] === s.peak.x && peak[peak.length - 1] === s.peak.y)) bad.push(['Peak', t.Peak, s.peak]);
        for (const axis of ['X', 'Y']) {
            const got = t[`Centroid ${axis}`] || '';
            if (s.centroid ? !near(number(got), s.centroid[axis.toLowerCase()]) : !/not defined/.test(got)) bad.push([`Centroid ${axis}`, got, s.centroid]);
        }
        if (fit) {
            for (const axis of ['X', 'Y']) {
                const f = s[`size${axis}`];
                const sigma = t[`Sigma ${axis}`] || '';
                if (!f.ok) { if (!/not defined/.test(sigma)) bad.push([`Sigma ${axis}`, sigma, 'not defined']); continue; }
                const [sv, se] = numbersIn(sigma);
                const [cv, ce] = numbersIn(t[`Centre ${axis}`] || '');
                if (!(nearRel(sv, f.sigma, 1e-4) && nearRel(se, f.sigmaError, ERROR_TOLERANCE))) bad.push([`Sigma ${axis}`, sigma, [f.sigma, f.sigmaError]]);
                if (!nearRel(number(t[`FWHM ${axis}`]), f.fwhm, 1e-4)) bad.push([`FWHM ${axis}`, t[`FWHM ${axis}`], f.fwhm]);
                if (!(nearRel(cv, f.centre, 1e-4) && nearRel(ce, f.centreError, ERROR_TOLERANCE))) bad.push([`Centre ${axis}`, t[`Centre ${axis}`], [f.centre, f.centreError]]);
            }
        }
        return bad;
    };
    const regionText = (r) => `x ${r[0]} to ${r[1]}, y ${r[2]} to ${r[3]} (${((r[1] - r[0]) * (r[3] - r[2])).toLocaleString('en-US')} pixels)`;
    const blobScene = (frame = LAST, region = REGION, extra = {}) => scene('image', frame, 640, 480, { region, ...extra });
    const stampBlob = (k) => stampOf(blobTime(k));

    await group('E1 Picture', async () => {
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const box = await canvasBox();
        const grid = query({ op: 'grid', kind: 'image', frame: LAST, width: 640, height: 480 });
        const expectedColours = coloursOf('image', LAST, 640, 480, CELLS);
        const got = await canvasColours(CELLS);
        const atBlock1 = box && box.block === 1 && box.cw === 640 && box.ch === 480;
        check('E1.colours', 'the canvas colour at three pixels is viridis at their value over the range of the frame', atBlock1 && expectedColours.every((c, i) => sameColour(got[i], c.colour)), expectedColours.map((c) => c.colour), { got, box });
        const levels = await page.evaluate(() => [...document.querySelectorAll('#imageHost .img-iso')].map((p) => ({ level: Number(p.getAttribute('data-level')), d: (p.getAttribute('d') || '').length })));
        const legend = await page.evaluate(() => [...document.querySelectorAll('#imageHost .img-legend li[data-level]')].map((li) => li.textContent));
        check('E1.levels', 'three iso-lines at 10, 50 and 90 percent of the range of the frame', levels.length === 3 && levels.every((l, i) => nearRel(l.level, grid.levels[i], 1e-9) && l.d > 0) && legend.length === 3 && legend.every((t, i) => near(number(t.replace(/^Iso-line [\d.]+ %:/, '')), grid.levels[i])), grid.levels, { levels, legend });
        const bar = await page.evaluate(() => { const b = document.querySelector('#imageHost .img-colourbar'); return { low: Number(b.getAttribute('data-low')), high: Number(b.getAttribute('data-high')), stops: [...b.querySelectorAll('stop')].map((s) => (s.getAttribute('stop-color').match(/\d+/g) || []).map(Number)), ticks: [...b.querySelectorAll('text')].map((t) => t.textContent) }; });
        const ends = query({ op: 'viridis', fractions: Array.from({ length: 11 }, (_, k) => k / 10) });
        check('E1.bar', 'the colour bar runs from viridis at the lowest to viridis at the highest value of the frame and is labelled by those values', bar.low === grid.low && bar.high === grid.high && bar.stops.length === 11 && bar.stops.every((c, i) => sameColour(c, ends[i])) && bar.ticks.length === 3 && near(number(bar.ticks[0]), grid.low) && near(number(bar.ticks[2]), grid.high), { low: grid.low, high: grid.high, ends: [ends[0], ends[10]] }, bar);
    });

    await group('E2 Region', async () => {
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN });
        const t = await table();
        const box = await page.evaluate(() => { const r = document.querySelector('#imageHost .img-region-box'); return r ? { x: Number(r.getAttribute('x')), y: Number(r.getAttribute('y')), w: Number(r.getAttribute('width')), h: Number(r.getAttribute('height')) } : null; });
        check('E2.typed', 'the typed blob region gives its values', t.Region === regionText(REGION) && box && box.x === 213 && box.y === 165 && box.w === 251 && box.h === 151 && !compareValues(t, blobScene(), false).length, { region: regionText(REGION), box: [213, 165, 251, 151] }, { region: t.Region, box, bad: compareValues(t, blobScene(), false) });
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const dragged = await drag([213, 165], [464, 316]);
        check('E2.drag', 'a drag over the blob writes 213, 464, 165, 316 and gives the values of the typed region', sameList(dragged, ['213', '464', '165', '316']) && !compareValues(await table(), blobScene(), false).length, ['213', '464', '165', '316'], dragged);
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, flipX: 'true' });
        const flipped = await drag([213, 165], [464, 316]);
        check('E2.dragFlipX', 'the same drag on the picture flipped in X writes the same stored indices', sameList(flipped, ['213', '464', '165', '316']), ['213', '464', '165', '316'], flipped);
    });

    await group('E3 Values and projections', async () => {
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN });
        const s = blobScene();
        check('E3.blob', 'the values of the blob region equal the expected', !compareValues(await table(), s, false).length, { total: s.total, mean: s.mean, min: s.min, peak: s.peak, centroid: s.centroid }, { table: await table(), bad: compareValues(await table(), s, false) });
        const box = await canvasBox();
        const tips = [];
        for (const [axis, indices, from, sums] of [['X', [213, 338, 463], 213, s.projectionX], ['Y', [165, 240, 315], 165, s.projectionY]]) {
            for (const index of indices) {
                const tip = await hoverProjection(axis, alongOf(box, axis, index));
                const want = sums[index - from];
                tips.push({ axis, index, tip, ok: Boolean(tip) && tip.title === `${axis} ${index}` && tip.rows.length === 1 && /^Sum: /.test(tip.rows[0]) && near(number(tip.rows[0]), want) });
            }
        }
        check('E3.projections', 'the tooltip of each projection at three indices, aimed through the pixel axes of the picture, gives the index and the sum', tips.every((x) => x.ok), tips.map((x) => `${x.axis} ${x.index}`), tips);
        const aligned = {};
        for (const [aria, given, axis] of [['Flip X', { flipX: 'true' }, 'X'], ['Flip Y', { flipY: 'true' }, 'Y']]) {
            await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...given });
            const b = await canvasBox();
            const tip = await hoverProjection(axis, alongOf(b, axis, axis === 'X' ? 338 : 240));
            aligned[aria] = tip ? tip.title : null;
        }
        check('E3.aligned', 'under Flip X the X projection, and under Flip Y the Y projection, names column 338 and row 240 where the picture shows them', aligned['Flip X'] === 'X 338' && aligned['Flip Y'] === 'Y 240', { 'Flip X': 'X 338', 'Flip Y': 'Y 240' }, aligned);
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const whole = scene('image', LAST, 640, 480);
        check('E3.whole', 'the values of the whole frame equal the expected', !compareValues(await table(), whole, true).length, { total: whole.total, peak: whole.peak, centroid: whole.centroid }, { table: await table(), bad: compareValues(await table(), whole, true) });
    });

    await group('E4 Gaussian size', async () => {
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN });
        const s = blobScene();
        const t = await table();
        const bad = compareValues(t, s, true);
        check('E4.scipy', 'the Gaussian size of each projection of the blob equals the expected fit', !bad.length && s.sizeX.ok && s.sizeY.ok, { sizeX: [s.sizeX.sigma, s.sizeX.sigmaError], sizeY: [s.sizeY.sigma, s.sizeY.sigmaError] }, { table: t, bad });
        const [sx, ex] = numbersIn(t['Sigma X']);
        const [sy, ey] = numbersIn(t['Sigma Y']);
        const [cx, cex] = numbersIn(t['Centre X']);
        const [cy, cey] = numbersIn(t['Centre Y']);
        const within = (got, want, error) => Number.isFinite(got) && Math.abs(got - want) <= 4 * error;
        check('E4.truth', 'the blob returns sigma 25 and 15 and centre (338, 240) within four standard errors', within(sx, 25, ex) && within(sy, 15, ey) && within(cx, 338, cex) && within(cy, 240, cey), { centre: [338, 240], sigma: [25, 15] }, { sx, ex, sy, ey, cx, cex, cy, cey });
    });

    await group('E5 Background', async () => {
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, background: 'level', level: '1000' });
        const s = blobScene(LAST, REGION, { level: 1000 });
        const none = blobScene();
        const t = await table();
        const bad = compareValues(t, s, true);
        const sigmaX = numbersIn(t['Sigma X'])[0];
        check('E5.level', 'a typed level of 1000 is subtracted before the values; the Gaussian size is unchanged', !bad.length && /^1000\.00 count subtracted$/.test(t.Background) && nearRel(sigmaX, none.sizeX.sigma, 1e-5), { level: 1000, minimum: s.min, sigmaX: none.sizeX.sigma }, { table: t, bad });
        const bg = [0, 100, 0, 100];
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, background: 'region', bx0: '0', bx1: '100', by0: '0', by1: '100' });
        const r = blobScene(LAST, REGION, { backgroundRegion: bg });
        const tr = await table();
        const badRegion = compareValues(tr, r, true);
        check('E5.region', 'the mean of the background region is subtracted before the values', !badRegion.length && near(number(tr.Background), r.level), { mean: r.level }, { table: tr, bad: badRegion });
    });

    await group('E7 Flips', async () => {
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const whole = scene('image', LAST, 640, 480);
        const wantColours = coloursOf('image', LAST, 640, 480, CELLS).map((c) => c.colour);
        for (const [id, given, flipX, flipY] of [['E7.flipX', { flipX: 'true' }, true, false], ['E7.flipY', { flipY: 'true' }, false, true], ['E7.both', { flipX: 'true', flipY: 'true' }, true, true]]) {
            await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...given });
            const box = await canvasBox();
            const mirrored = CELLS.map(([x, y]) => [flipX ? box.cw - 1 - x : x, flipY ? box.ch - 1 - y : y]);
            const got = await canvasColours(mirrored);
            const axes = await page.evaluate(() => ({ x: [...document.querySelectorAll('#imageHost .img-axis-x text')].map((t) => Number(t.textContent)), y: [...document.querySelectorAll('#imageHost .img-axis-y text')].map((t) => Number(t.textContent)) }));
            const ascending = (list) => list.every((v, i) => i === 0 || v > list[i - 1]);
            const descending = (list) => list.every((v, i) => i === 0 || v < list[i - 1]);
            const axesOk = (flipX ? descending(axes.x) : ascending(axes.x)) && (flipY ? descending(axes.y) : ascending(axes.y));
            const bad = compareValues(await table(), whole, true);
            check(id, `with Flip X ${flipX} and Flip Y ${flipY} the picture is mirrored, each pixel keeps its colour at its mirrored place, and the values are unchanged`, box.flipX === flipX && box.flipY === flipY && wantColours.every((c, i) => sameColour(got[i], c)) && axesOk && !bad.length, { colours: wantColours, mirrored }, { got, axes, bad });
        }
    });

    await group('E14 Readout', async () => {
        const wants = coloursOf('image', LAST, 640, 480, CELLS);
        const bad = [];
        for (const [name, given] of [['none', {}], ['Flip X', { flipX: 'true' }], ['Flip Y', { flipY: 'true' }], ['both', { flipX: 'true', flipY: 'true' }]]) {
            await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...given });
            for (let i = 0; i < CELLS.length; i += 1) {
                const [x, y] = CELLS[i];
                const got = await hoverCanvas(x, y);
                const n = numbersIn(got);
                if (!(/^Pixel x \d+, y \d+: /.test(got) && n[0] === x && n[1] === y && near(n[2], wants[i].value))) bad.push({ flip: name, cell: CELLS[i], got, value: wants[i].value });
            }
        }
        check('E14.tips', 'the readout names the stored pixel and its value under each flip', !bad.length, CELLS.map(([x, y], i) => `Pixel x ${x}, y ${y}: ${wants[i].value}`), bad);
    });

    await group('E13 Frames of the range', async () => {
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const mine = (r) => r.includes(`pv=${BLOB}&`) || r.includes(`pv=count_1(${BLOB})`);
        const count = requests.filter((r) => r.includes(`count_1(${BLOB})`));
        const pixels = requests.filter((r) => r.includes(`getData.json?pv=${BLOB}&`));
        const window = (k) => [new Date((blobTime(k) + 1) * 1000 - 1).toISOString(), new Date((blobTime(k) + 1) * 1000).toISOString()];
        const [wf, wt] = window(LAST);
        check('E13.count', 'the frames of the range are known from one count_1 request, without their pixels', count.length === 1 && count[0].includes(`from=${iso(START)}`) && count[0].includes(`to=${iso(END)}`) && pixels.length === 1 && pixels[0].includes(`from=${wf}`) && pixels[0].includes(`to=${wt}`), { count: 1, range: [iso(START), iso(END)], pixelWindows: [[wf, wt]] }, { count, pixels, all: requests.filter(mine) });
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const seen = [];
        await page.locator('#imageHost button[aria-label="Previous frame"]').focus();
        let before = await snap();
        await page.keyboard.press('Home');
        await settle(before);
        seen.push(await note());
        for (let k = 1; k <= LAST; k += 1) { await clickButton('Next frame'); seen.push(await note()); }
        const wantNotes = Array.from({ length: LAST + 1 }, (_, k) => k);
        const notesOk = wantNotes.every((k) => seen[k] && seen[k].includes(`Frame of ${stampBlob(k)}`) && seen[k].includes(`stop ${k + 1} of 20`));
        const windows = requests.filter((r) => r.includes(`getData.json?pv=${BLOB}&`)).map((r) => /from=(\S+)&to=(\S+)$/.exec(r)).filter(Boolean).map((m) => [m[1], m[2]]);
        const windowsOk = windows.every(([f, t]) => new Date(t) - new Date(f) === 1) && wantNotes.every((k) => windows.some(([f, t]) => f === window(k)[0] && t === window(k)[1]));
        check('E13.stops', 'the 20 frames are 20 stops in time order, each read by its own window of one millisecond', notesOk && windowsOk, { stops: 20, first: stampBlob(0), last: stampBlob(LAST) }, { notes: seen.map((n) => n.slice(0, 80)), windows: windows.length });
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        await label('Frame at or before the time').fill(typedOf(END - 255));
        await clickButton('Go to time');
        const typed = await note();
        check('E13.goTo', 'Go to time between frames 11 and 12 shows frame 11, read at the typed time', typed.includes(`Frame of ${stampBlob(11)}`) && typed.includes('read at the typed time'), { frame: stampBlob(11) }, typed);
        await clickButton('Next frame');
        const left = await note();
        check('E13.leave', 'the next move leaves the typed frame for the stop of frame 12', left.includes(`Frame of ${stampBlob(12)}`) && left.includes('stop 13 of 20'), { frame: stampBlob(12), stop: 13 }, left);
    });

    await group('E11 Change of input', async () => {
        await open([BLOB, BLOB_W, BLOB_H, FRAME], { ...BLOB_SIZE, ...REGION_GIVEN });
        await clickButton('Previous frame');
        const afterFrame = { note: await note(), table: await table() };
        const s18 = blobScene(18);
        const badFrame = compareValues(afterFrame.table, s18, false);
        check('E11.frame', 'Previous from the last frame shows the frame before it, with its values equal to the expected', afterFrame.note.includes(`Frame of ${stampBlob(18)}`) && !badFrame.length, { frame: stampBlob(18) }, { note: afterFrame.note, bad: badFrame });
        await open([BLOB, BLOB_W, BLOB_H, FRAME], { ...BLOB_SIZE, ...REGION_GIVEN });
        await typeInto('Image width', '480');
        await typeInto('Image height', '640');
        const sSize = scene('image', LAST, 480, 640, { region: REGION });
        const sizeRows = await table();
        const badSize = compareValues(sizeRows, sSize, false);
        check('E11.size', 'a change of the size to 480 by 640 shows the values of the same frame read as 480 by 640, equal to the expected, for the same region', !badSize.length && sizeRows.Region === regionText(REGION), { total: sSize.total, peak: sSize.peak }, { table: sizeRows, bad: badSize });
        await open([BLOB, BLOB_W, BLOB_H, FRAME], { ...BLOB_SIZE, ...REGION_GIVEN });
        await typeInto('Region x1', '400');
        const sRegion = blobScene(LAST, [213, 400, 165, 316]);
        const regionRows = await table();
        const badRegion = compareValues(regionRows, sRegion, false);
        check('E11.region', 'a change of the region to x 213 to 400 shows the values of that region, equal to the expected', !badRegion.length && regionRows.Region === regionText([213, 400, 165, 316]), { region: regionText([213, 400, 165, 316]) }, { table: regionRows, bad: badRegion });
        await open([BLOB, BLOB_W, BLOB_H, FRAME], { ...BLOB_SIZE, ...REGION_GIVEN });
        await choose('Image signal', FRAME);
        const afterSignal = { message: await message(), table: await tableThere(), drawn: await drawn() };
        check('E11.signal', 'a change of signal leaves no value of the earlier one (the typed size does not fit the new image and is refused)', !afterSignal.table && !afterSignal.drawn && afterSignal.message === 'An image of 640 by 480 pixels has 307200 elements; the array has 2304000.', { table: false, message: 'An image of 640 by 480 pixels has 307200 elements; the array has 2304000.' }, afterSignal);
        await open([BLOB, BLOB_W, BLOB_H, FRAME], { ...BLOB_SIZE, ...REGION_GIVEN });
        const set = (id, value) => page.locator(id).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return el.value; }, value);
        await set('#fromTime', iso(END - 7200).slice(0, 23));
        await set('#toTime', iso(END - 3600).slice(0, 23));
        const before = await snap();
        await page.locator('#spanForm button[type=submit]').first().click();
        await settle(before);
        const afterRange = { message: await message(), table: await tableThere(), drawn: await drawn() };
        check('E11.range', 'a change to a range without frames leaves no value of the earlier range', !afterRange.table && !afterRange.drawn && afterRange.message === 'The selected range holds no frame of this image. Choose a range in which it was stored.', { table: false, message: 'The selected range holds no frame of this image. Choose a range in which it was stored.' }, afterRange);
    });

    await group('E9 Size', async () => {
        await open([BLOB, BLOB_W, BLOB_H], {});
        const none = { message: await message(), drawn: await drawn(), table: await tableThere() };
        check('E9.none', 'without a size the tab asks for one and draws nothing', !none.drawn && !none.table && none.message === 'Type the width and the height of the image in pixels, or choose the PVs of its width and height; a size is never taken from the length of the array.', { drawn: false }, none);
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE);
        const first = await drawn();
        await typeInto('Image height', '400');
        const mismatch = { message: await message(), drawn: await drawn(), table: await tableThere() };
        check('E9.mismatch', 'a size of 640 by 400 is refused with the three numbers and the drawing before it is gone', first && !mismatch.drawn && !mismatch.table && mismatch.message === 'An image of 640 by 400 pixels has 256000 elements; the array has 307200.', { message: 'An image of 640 by 400 pixels has 256000 elements; the array has 307200.' }, mismatch);
        await open([BLOB, BLOB_W, BLOB_H], { sizeSource: 'pv' });
        await page.locator('#imageHost button[aria-label="Previous frame"]').focus();
        let before = await snap();
        const sized = () => page.waitForFunction(() => / by \d+ \(from the PVs/.test(document.querySelector("#imageHost .img-note")?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
        await page.keyboard.press('Home');
        await settle(before);
        await sized();
        const atFirst = await note();
        before = await snap();
        await page.locator('#imageHost button[aria-label="Next frame"]').focus();
        await page.keyboard.press('End');
        await settle(before);
        await sized();
        const atLast = await note();
        check('E9.pvs', 'with the PVs, the first frame is 640 by 480 and the last 480 by 640, read at the time of each frame', atFirst.includes(`Frame of ${stampBlob(0)}`) && atFirst.includes('640 by 480 (from the PVs at the time of the frame)') && atLast.includes(`Frame of ${stampBlob(LAST)}`) && atLast.includes('480 by 640 (from the PVs at the time of the frame)'), { first: '640 by 480', last: '480 by 640' }, { atFirst, atLast });
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, height: '400' });
        const refused = await drawn();
        await typeInto('Image height', '480');
        check('E9.corrected', 'a corrected size draws again', !refused && (await drawn()) && (await tableThere()), { picture: true }, { before: refused, after: await drawn() });
    });

    await group('E10 Refusals', async () => {
        const probe = async (given) => { await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...given }); return { message: await message(), drawn: await drawn(), table: await tableThere() }; };
        const outside = await probe({ x0: '600', x1: '700', y0: '0', y1: '10' });
        check('E10.outside', 'a region outside the image is refused with the region and the image', !outside.drawn && !outside.table && outside.message === 'The region 600..700 by 0..10 lies outside the image of 640 by 480 pixels.', { message: 'The region 600..700 by 0..10 lies outside the image of 640 by 480 pixels.' }, outside);
        const empty = await probe({ x0: '10', x1: '10', y0: '0', y1: '10' });
        check('E10.empty', 'an empty region is refused', !empty.drawn && !empty.table && empty.message === 'The region 10..10 by 0..10 is empty; its upper bounds must exceed its lower bounds.', { message: 'The region 10..10 by 0..10 is empty; its upper bounds must exceed its lower bounds.' }, empty);
        await open([BLOB, BLOB_W, BLOB_H], { sizeSource: 'pv', view: 'difference' });
        await label('Reference at or before the time').fill(typedOf(blobTime(0)));
        await clickButton('Read reference');
        const other = { message: await message(), drawn: await drawn(), table: await tableThere(), error: await errorText() };
        check('E10.reference', 'a reference of another size is refused with both sizes', !other.drawn && !other.table && other.message === 'The reference frame is 640 by 480 and the frame in view is 480 by 640; a difference needs one size.', { message: 'The reference frame is 640 by 480 and the frame in view is 480 by 640; a difference needs one size.' }, other);
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, view: 'difference' });
        await label('Reference at or before the time').fill(typedOf(blobTime(0)));
        await clickButton('Read reference');
        const s = blobScene(LAST, REGION, { reference: 0 });
        const t = await table();
        const bad = compareValues(t, s, false);
        check('E10.valid', 'a valid region and a reference of the same size give values', (await tableThere()) && !bad.length, { total: s.total }, { table: t, bad });
    });

    await group('E6 Difference', async () => {
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, view: 'difference' });
        await label('Reference at or before the time').fill(typedOf(blobTime(0)));
        await clickButton('Read reference');
        const s = blobScene(LAST, REGION, { reference: 0 });
        const t = await table();
        const bad = compareValues(t, s, false);
        check('E6.values', 'the difference of the last and the first frame over the blob region equals the expected', !bad.length && (t.Frame || '').includes(`${stampBlob(LAST)} minus ${stampBlob(0)}`), { total: s.total, peak: s.peak, centroid: s.centroid }, { table: t, bad });
        const wants = coloursOf('image', LAST, 640, 480, [[338, 240], [300, 240]], { reference: 0 });
        const got = await canvasColours([[338, 240], [300, 240]]);
        check('E6.colours', 'the diverging scale shows the positive difference at (338, 240) red and the negative at (300, 240) blue', wants.every((c, i) => sameColour(got[i], c.colour)) && wants[0].value > 0 && wants[1].value < 0 && got[0][0] > got[0][2] && got[1][2] > got[1][0], wants.map((c) => ({ cell: c.cell, value: c.value, colour: c.colour })), got);
        const frameValue = coloursOf('image', LAST, 640, 480, [[338, 240]])[0].value;
        const refValue = coloursOf('image', 0, 640, 480, [[338, 240]])[0].value;
        const text = await hoverCanvas(338, 240);
        const n = numbersIn(text);
        check('E6.readout', 'the readout gives the two values and their difference', /^Pixel x 338, y 240: .+ minus .+ = /.test(text) && n.length >= 5 && near(n[2], frameValue) && near(n[3], refValue) && near(n[4], frameValue - refValue), { frame: frameValue, reference: refValue, value: frameValue - refValue }, text);
    });

    await group('E8 Values over the range', async () => {
        const times = Array.from({ length: 100 }, (_, k) => START + (6 * (k + 1)));
        // The frame a time meets: the last frame stamped before it (a frame stamped at the time itself is not before it).
        const frameOfTime = (secs) => Math.min(LAST, Math.max(0, Math.ceil((secs - START) / 30) - 1));
        const met = times.map(frameOfTime);
        const distinct = [...new Set(met)];
        const readAll = async () => {
            await clickButton('Read the values');
            await page.waitForFunction(() => { const c = [...document.querySelectorAll('#imageHost button')].find((b) => b.textContent === 'Cancel'); return c && c.disabled && /times read/.test(document.querySelector('#imageHost .img-readout')?.textContent || ''); }, null, { timeout: 150000 });
            await settle(null, 2000);
        };
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, view: 'series' });
        await readAll();
        const series = query({ op: 'series', kind: 'image', frames: distinct, width: 640, height: 480, region: REGION });
        const done = await readout();
        const svgBox = await page.evaluate(() => { const s = document.querySelector('#imageHost .img-plot svg'); const r = s.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height, attr: Number(s.getAttribute('width')) || r.width }; });
        const t0 = blobTime(distinct[0]) * 1000;
        const t1 = blobTime(distinct[distinct.length - 1]) * 1000;
        const tips = [];
        for (let i = 0; i < distinct.length; i += 1) {
            const px = 84 + ((blobTime(distinct[i]) * 1000 - t0) / (t1 - t0)) * (svgBox.attr - 24 - 84);
            await page.mouse.move(Math.round(svgBox.left + (px * svgBox.width) / svgBox.attr) - 4, Math.round(svgBox.top + 100));
            await page.mouse.move(Math.round(svgBox.left + (px * svgBox.width) / svgBox.attr), Math.round(svgBox.top + 100));
            await page.waitForTimeout(120);
            const tip = await tipOf();
            tips.push({ frame: distinct[i], tip, ok: Boolean(tip) && tip.title === stampBlob(distinct[i]) && tip.rows.length === 1 && /^Centroid X: /.test(tip.rows[0]) && near(number(tip.rows[0]), series[i].centroidX) });
        }
        const wantReadout = `${distinct.length} frames read; 100 of 100 times read; ${100 - distinct.length} times met a frame already read.`;
        check('E8.series', 'the centroid X of the 20 frames met at 100 evenly spaced times equals the expected', done === wantReadout && tips.every((x) => x.ok), { readout: wantReadout, frames: distinct.length }, { done, bad: tips.filter((x) => !x.ok).slice(0, 4) });
        await open([BLOB, BLOB_W, BLOB_H], { ...BLOB_SIZE, ...REGION_GIVEN, view: 'series' });
        await host().getByRole('button', { name: 'Read the values', exact: true }).click();
        await page.waitForFunction(() => /^[3-9] frames read, reading|^\d\d frames read, reading/.test(document.querySelector('#imageHost .img-readout')?.textContent || ''), null, { timeout: 60000 });
        await host().getByRole('button', { name: 'Cancel', exact: true }).click();
        await page.waitForTimeout(1500);
        const after1 = requests.filter((r) => r.includes(`getData.json?pv=${BLOB}&`)).length;
        await page.waitForTimeout(2500);
        const after2 = requests.filter((r) => r.includes(`getData.json?pv=${BLOB}&`)).length;
        const cancelled = await readout();
        const plotted = await page.evaluate(() => Boolean(document.querySelector('#imageHost .img-series')));
        check('E8.cancel', 'Cancel stops the reading, keeps the values read and sends no further request', /^\d+ frames read; cancelled after \d+ of 100/.test(cancelled) && number(cancelled) >= 3 && plotted && after1 === after2, { readout: 'N frames read; cancelled after K of 100', further: 0 }, { cancelled, plotted, after1, after2 });
        await open([BLOB, BLOB_W, BLOB_H], { sizeSource: 'pv', x0: '213', x1: '560', y0: '165', y1: '316', view: 'series' });
        await page.locator('#imageHost button[aria-label="Previous frame"]').focus();
        await page.keyboard.press('Home');
        await settle();
        await readAll();
        const sizeOk = (k) => k <= 9;
        const readFrames = distinct.filter(sizeOk);
        // Each time is counted once: a frame is read or refused at its first meeting and every later meeting of it is a time that met a frame already seen.
        const refusedFrames = distinct.length - readFrames.length;
        const skipped = 100 - distinct.length;
        const wantRefused = `${readFrames.length} frames read; 100 of 100 times read; ${skipped} times met a frame already read; ${refusedFrames} frames refused, the last because: The region 213..560 by 165..316 lies outside the image of 480 by 640 pixels.`;
        const refusedReadout = await readout();
        check('E8.refused', 'each of the 100 times is counted once, and the frames of 480 by 640 that do not hold the region are counted as refused with the reason', refusedReadout === wantRefused, { readout: wantRefused }, refusedReadout);
    });

    await group('E15 Long range', async () => {
        await open([FRAME], { width: '1920', height: '1200' }, { from: END - 7200, to: END });
        const slider = await page.evaluate(() => { const s = document.querySelector('#imageHost input[type=range]'); return { max: s.max, value: s.value }; });
        const n = await note();
        const counts = requests.filter((r) => r.includes('count_'));
        check('E15.times', 'a range beyond the bound of the list is stepped at 3,600 evenly spaced times, the last showing the last frame', slider.max === '3599' && slider.value === '3599' && n.includes(`Frame of ${stampOf(END - 10)}`) && n.includes('the stops are times, not frames') && counts.length === 0, { max: '3599', frame: stampOf(END - 10), counts: 0 }, { slider, note: n, counts });
    });

    await group('E16 Largest frame', async () => {
        const route = async (p) => p.route(/getMetadata\?pv=SR(:|%3A)GEN(:|%3A)IMAGE$/i, async (r) => {
            const response = await r.fetch();
            const body = await response.json();
            await r.fulfill({ response, json: { ...body, elementCount: '16777216' } });
        });
        await open([BLOB, BLOB_W, BLOB_H], BLOB_SIZE, { route });
        const m = await message();
        const pixelRequests = requests.filter((r) => r.includes('getData.json') && r.includes(`pv=${BLOB}&`));
        check('E16.refused', 'a frame of 16,777,216 elements is refused before any request with its size and the bound', m === `A frame of ${BLOB} holds 16,777,216 elements, more than the 5,529,600 (2560 by 2160) the tab reads; it is not read.` && pixelRequests.length === 0, { message: 'A frame of SR:GEN:IMAGE holds 16,777,216 elements, more than the 5,529,600 (2560 by 2160) the tab reads; it is not read.', requests: 0 }, { message: m, pixelRequests });
        await open(['SR:GEN:IMG:BOUND'], { width: '2560', height: '2160' });
        const s = scene('bound', 1, 2560, 2160);
        const t = await table();
        const bad = compareValues(t, s, true);
        check('E16.bound', 'the frame at the bound of 2560 by 2160 is read and its values equal the expected', !bad.length && s.sizeX.ok, { total: s.total, peak: s.peak, sizeX: s.sizeX.sigma }, { table: t, bad });
    });

    await group('E17 Pictures', async () => {
        const pictures = [['E17.laser', 'laser', 'SR:GEN:IMG:LASER', 1307, 1075, 2, 400], ['E17.als', 'als', 'SR:GEN:IMG:ALS', 537, 537, 2, 100], ['E17.airy', 'airy', 'SR:GEN:IMG:AIRY', 2560, 1920, 2, 100], ['E17.screen', 'screen', 'SR:GEN:IMG:SCREEN', 1034, 779, 4, 100]];
        for (const [id, kind, pv, w, h, frame, half] of pictures) {
            const whole = scene(kind, frame, w, h);
            const around = [Math.max(0, whole.peak.x - half), Math.min(w, whole.peak.x + half + 1), Math.max(0, whole.peak.y - half), Math.min(h, whole.peak.y + half + 1)];
            const near2 = scene(kind, frame, w, h, { region: around });
            await open([pv], { width: String(w), height: String(h) });
            const gotWhole = await table();
            const badWhole = compareValues(gotWhole, whole, true);
            await open([pv], { width: String(w), height: String(h), x0: String(around[0]), x1: String(around[1]), y0: String(around[2]), y1: String(around[3]) });
            const gotNear = await table();
            const badNear = compareValues(gotNear, near2, true);
            check(id, `the ${kind} image gives the values and sizes of the expected program over the whole frame and around its brightest pixel`, !badWhole.length && !badNear.length, { whole: { total: whole.total, peak: whole.peak }, around }, { badWhole, badNear });
        }
    });

    check('E.errors', 'no page error and no console error in the whole run, except console errors that name a 404 or a failed resource load', errors.length === 0, [], errors);
    await browser.close();
    const ran = new Set(results.map((r) => r.id));
    const missing = IDS.filter((id) => !ran.has(id));
    const failed = results.filter((r) => !r.pass).length;
    const verdict = SELECTED ? 'Subset' : failed ? 'Failed' : missing.length || incomplete.length ? 'Incomplete' : 'Passed';
    fs.writeFileSync(path.join(RUN_DIR, 'contract5-results.json'), JSON.stringify({ verdict, declared: IDS.length, ran: results.length, failed, missing: SELECTED ? [] : missing, incomplete, errors, results }, null, 1));
    console.log(`declared ${IDS.length}, ran ${results.length}, failed ${failed}, not run ${SELECTED ? 'subset' : missing.join(' ') || 'none'}, incomplete ${incomplete.length}`);
    console.log(`VERDICT ${verdict}`);
    process.exit(verdict === 'Passed' || verdict === 'Subset' ? (failed || incomplete.length ? 1 : 0) : 1);
})();
