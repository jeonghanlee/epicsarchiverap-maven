/* The contract of step 6 of M5 (step6/test-contract.md): the options of the Waveform and Image tabs in the address, on the packaged
   appliance, driven in Chromium. Every check is declared below; the expected values are the addresses the checks give and the times the
   fixture wrote, never what the page writes. Each check opens its own page. A wait has a bound and an action that cannot complete is
   recorded for its group, whose remaining checks do not run, while the other groups go on. Writes RUN_DIR/contract6-results.json and
   prints a line per check and the verdict. Environment: AA_MGMT_URL, AA_RUN_DIR, REPO. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const fs = require('node:fs');
const path = require('node:path');
const CHROME = process.env.CHROME_PATH;
const RUN_DIR = process.env.AA_RUN_DIR;
const MGMT = process.env.AA_MGMT_URL;
const REPO = process.env.REPO;
const WAIT = 90000;
const SETTLE_MS = 20000;
const END = Number(fs.readFileSync(path.join(RUN_DIR, 'window-end.txt'), 'utf8').trim());
const iso = (s) => new Date(s * 1000).toISOString();
// The frames the fixture wrote (AnalyzerFixtureData): 360 wave frames 10 s apart and 20 image frames 30 s apart, ending at END.
const waveTime = (k) => END - 3600 + 10 * k;
const imageTime = (k) => END - 600 + 30 * k;
const W = 'SR:GEN:WAVE', WX = 'SR:GEN:WAVE:X', WFS = 'SR:GEN:WAVE:FS', I = 'SR:GEN:IMAGE', IW = 'SR:GEN:IMAGE:W', IH = 'SR:GEN:IMAGE:H';
const ANY_PV = Symbol('a selected PV');

const DECLARED = ['F1.written', 'F1.controls', 'F2.written', 'F2.controls', 'F3.change', 'F3.default', 'F4.change', 'F4.default', 'F4.drag', 'F4.next', 'F4.previous', 'F8.early',
    'F5.invalid', 'F5.valid', 'F6.plain', 'F7.reopen', 'F8.exact', 'F9.source', 'F10.view', 'F12.documents', 'F13.errors'];
const results = [];
const incomplete = [];
const openQuestions = {};
const errors = [];
let pageState = () => Promise.resolve(null);
const check = (id, name, pass, expected, actual) => {
    results.push({ id, name, pass: Boolean(pass), expected, actual, state: pageState() });
    console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${id} ${name}`);
    if (!pass) console.log(`    Expected : ${JSON.stringify(expected)?.slice(0, 500)}\n    Actual   : ${JSON.stringify(actual)?.slice(0, 700)}`);
};
const group = async (name, fn) => { try { await fn(); } catch (problem) { incomplete.push(`group ${name} stopped: ${String(problem.message || problem).split('\n')[0]}`); console.log(`  [INCOMPLETE] ${name}: ${String(problem.message || problem).split('\n')[0]}`); } };
const sameSet = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

// The values of the two tabs. G_w and G_i give every field a value that is not its default.
const G_W = { signal: WX, view: 'spectrum', axis: 'companion', axisStart: '5', axisStep: '0.5', axisUnit: 'mm', axisPv: W, frame: iso(waveTime(50)), overlay: '5', value: 'rms',
    reference: iso(waveTime(30)), fsSource: 'pv', fs: '1000', fsPv: WFS, window: 'blackman', scale: 'linear', sigma: '3', threshold: '10', searchBackground: 'false',
    markov: 'false', averageWindow: '5', deconvolution: '5', backgroundIterations: '30', backgroundDirection: 'increasing', peakView: 'subtracted' };
const G_I = { signal: I, view: 'difference', sizeSource: 'pv', width: '640', height: '480', widthPv: IW, heightPv: IH, frame: iso(imageTime(7)), x0: '100', x1: '400', y0: '50', y1: '300',
    background: 'region', level: '1000', bx0: '0', bx1: '50', by0: '0', by1: '50', flipX: 'true', flipY: 'true', reference: iso(imageTime(3)), seriesValue: 'sigmaX' };
const CONTROLS_W = [['Waveform signal', 'signal'], ['Waveform view', 'view'], ['Waveform axis', 'axis'], ['Axis start', 'axisStart'], ['Axis step', 'axisStep'], ['Axis unit', 'axisUnit'],
    ['Axis PV', 'axisPv'], ['Frames overlaid', 'overlay'], ['Summary value', 'value'], ['Sampling frequency from', 'fsSource'], ['Sampling frequency', 'fs'], ['Sampling frequency PV', 'fsPv'],
    ['Spectrum window', 'window'], ['Spectrum scale', 'scale'], ['Peak sigma', 'sigma'], ['Peak threshold', 'threshold'], ['Remove the background in the search', 'searchBackground', true],
    ['Markov smoothing', 'markov', true], ['Markov window', 'averageWindow'], ['Deconvolution iterations', 'deconvolution'], ['Background iterations', 'backgroundIterations'],
    ['Background direction', 'backgroundDirection'], ['Peaks view', 'peakView']];
const CONTROLS_I = [['Image signal', 'signal'], ['Image view', 'view'], ['Size from', 'sizeSource'], ['Image width', 'width'], ['Image height', 'height'], ['Width PV', 'widthPv'], ['Height PV', 'heightPv'],
    ['Region x0', 'x0'], ['Region x1', 'x1'], ['Region y0', 'y0'], ['Region y1', 'y1'], ['Background', 'background'], ['Background level', 'level'], ['Background region x0', 'bx0'],
    ['Background region x1', 'bx1'], ['Background region y0', 'by0'], ['Background region y1', 'by1'], ['Flip X', 'flipX', true], ['Flip Y', 'flipY', true], ['Value over the range', 'seriesValue']];
// The defaults of the modules (WAVEFORM_DEFAULTS, IMAGE_DEFAULTS) as the controls show them.
const DEFAULT_W = { signal: W, view: 'array', axis: 'index', axisStart: '0', axisStep: '1', axisUnit: '', overlay: '8', value: 'max', fsSource: 'typed', fs: '', window: 'hann', scale: 'log',
    sigma: '2', threshold: '5', searchBackground: 'true', markov: 'true', averageWindow: '3', deconvolution: '3', backgroundIterations: '20', backgroundDirection: 'decreasing', peakView: 'array' };
const DEFAULT_I = { signal: IW, view: 'frame', sizeSource: 'typed', width: '', height: '', x0: '', x1: '', y0: '', y1: '', background: 'none', level: '', bx0: '', bx1: '', by0: '', by1: '',
    flipX: 'false', flipY: 'false', seriesValue: 'centroidX' };

// The items of F3 and F4: the view to show first and the control set to reach the controls of the field (the setup), the control changed
// (act) with the fields the address must then hold, and the same control set back to its default (undo).
const T = 'text', S = 'select', C = 'check';
// The fields the address holds once the setup of an item is done: the view, the axis or the background it chose.
const SETUP_FIELD = { 'Waveform view': 'view', 'Waveform axis': 'axis', 'Image view': 'view', Background: 'background' };
const setupFields = (item) => Object.fromEntries((item.setup || []).map(([label, , value]) => [SETUP_FIELD[label], value]));
const ITEMS_W = [
    { id: 'view', act: ['Waveform view', S, 'overlay'], undo: ['Waveform view', S, 'array'], expect: { view: 'overlay' } },
    { id: 'axis', act: ['Waveform axis', S, 'typed'], undo: ['Waveform axis', S, 'index'], expect: { axis: 'typed' } },
    { id: 'axisStart', setup: [['Waveform axis', S, 'typed']], act: ['Axis start', T, '5'], undo: ['Axis start', T, '0'], expect: { axis: 'typed', axisStart: '5' } },
    { id: 'axisStep', setup: [['Waveform axis', S, 'typed']], act: ['Axis step', T, '0.5'], undo: ['Axis step', T, '1'], expect: { axis: 'typed', axisStep: '0.5' } },
    { id: 'axisUnit', setup: [['Waveform axis', S, 'typed']], act: ['Axis unit', T, 'mm'], undo: ['Axis unit', T, ''], expect: { axis: 'typed', axisUnit: 'mm' } },
    { id: 'axisPv', act: ['Waveform axis', S, 'companion'], undo: ['Waveform axis', S, 'index'], expect: { axis: 'companion', axisPv: ANY_PV } },
    { id: 'overlay', setup: [['Waveform view', S, 'overlay']], act: ['Frames overlaid', T, '5'], undo: ['Frames overlaid', T, '8'], expect: { view: 'overlay', overlay: '5' } },
    { id: 'value', setup: [['Waveform view', S, 'series']], act: ['Summary value', S, 'rms'], undo: ['Summary value', S, 'max'], expect: { view: 'series', value: 'rms' } },
    { id: 'fsSource', setup: [['Waveform view', S, 'spectrum']], act: ['Sampling frequency from', S, 'pv'], undo: ['Sampling frequency from', S, 'typed'], expect: { view: 'spectrum', fsSource: 'pv', fsPv: ANY_PV } },
    { id: 'fs', setup: [['Waveform view', S, 'spectrum']], act: ['Sampling frequency', T, '1000'], undo: ['Sampling frequency', T, ''], expect: { view: 'spectrum', fs: '1000' } },
    { id: 'window', setup: [['Waveform view', S, 'spectrum']], act: ['Spectrum window', S, 'blackman'], undo: ['Spectrum window', S, 'hann'], expect: { view: 'spectrum', window: 'blackman' } },
    { id: 'scale', setup: [['Waveform view', S, 'spectrum']], act: ['Spectrum scale', S, 'linear'], undo: ['Spectrum scale', S, 'log'], expect: { view: 'spectrum', scale: 'linear' } },
    { id: 'sigma', setup: [['Waveform view', S, 'peaks']], act: ['Peak sigma', T, '3'], undo: ['Peak sigma', T, '2'], expect: { view: 'peaks', sigma: '3' } },
    { id: 'threshold', setup: [['Waveform view', S, 'peaks']], act: ['Peak threshold', T, '10'], undo: ['Peak threshold', T, '5'], expect: { view: 'peaks', threshold: '10' } },
    { id: 'searchBackground', setup: [['Waveform view', S, 'peaks']], act: ['Remove the background in the search', C, false], undo: ['Remove the background in the search', C, true], expect: { view: 'peaks', searchBackground: 'false' } },
    { id: 'markov', setup: [['Waveform view', S, 'peaks']], act: ['Markov smoothing', C, false], undo: ['Markov smoothing', C, true], expect: { view: 'peaks', markov: 'false' } },
    { id: 'averageWindow', setup: [['Waveform view', S, 'peaks']], act: ['Markov window', T, '5'], undo: ['Markov window', T, '3'], expect: { view: 'peaks', averageWindow: '5' } },
    { id: 'deconvolution', setup: [['Waveform view', S, 'peaks']], act: ['Deconvolution iterations', T, '5'], undo: ['Deconvolution iterations', T, '3'], expect: { view: 'peaks', deconvolution: '5' } },
    { id: 'backgroundIterations', setup: [['Waveform view', S, 'peaks']], act: ['Background iterations', T, '30'], undo: ['Background iterations', T, '20'], expect: { view: 'peaks', backgroundIterations: '30' } },
    { id: 'backgroundDirection', setup: [['Waveform view', S, 'peaks']], act: ['Background direction', S, 'increasing'], undo: ['Background direction', S, 'decreasing'], expect: { view: 'peaks', backgroundDirection: 'increasing' } },
    { id: 'peakView', setup: [['Waveform view', S, 'peaks']], act: ['Peaks view', S, 'subtracted'], undo: ['Peaks view', S, 'array'], expect: { view: 'peaks', peakView: 'subtracted' } },
];
const ITEMS_I = [
    { id: 'view', act: ['Image view', S, 'difference'], undo: ['Image view', S, 'frame'], expect: { view: 'difference' } },
    { id: 'sizeSource', act: ['Size from', S, 'pv'], undo: ['Size from', S, 'typed'], expect: { sizeSource: 'pv', widthPv: ANY_PV, heightPv: ANY_PV } },
    { id: 'width', act: ['Image width', T, '640'], undo: ['Image width', T, ''], expect: { width: '640' } },
    { id: 'height', act: ['Image height', T, '480'], undo: ['Image height', T, ''], expect: { height: '480' } },
    { id: 'flipX', act: ['Flip X', C, true], undo: ['Flip X', C, false], expect: { flipX: 'true' } },
    { id: 'flipY', act: ['Flip Y', C, true], undo: ['Flip Y', C, false], expect: { flipY: 'true' } },
    { id: 'x0', act: ['Region x0', T, '100'], undo: ['Region x0', T, ''], expect: { x0: '100' } },
    { id: 'x1', act: ['Region x1', T, '400'], undo: ['Region x1', T, ''], expect: { x1: '400' } },
    { id: 'y0', act: ['Region y0', T, '50'], undo: ['Region y0', T, ''], expect: { y0: '50' } },
    { id: 'y1', act: ['Region y1', T, '300'], undo: ['Region y1', T, ''], expect: { y1: '300' } },
    { id: 'background', act: ['Background', S, 'level'], undo: ['Background', S, 'none'], expect: { background: 'level' } },
    { id: 'level', setup: [['Background', S, 'level']], act: ['Background level', T, '1000'], undo: ['Background level', T, ''], expect: { background: 'level', level: '1000' } },
    { id: 'bx0', setup: [['Background', S, 'region']], act: ['Background region x0', T, '0'], undo: ['Background region x0', T, ''], expect: { background: 'region', bx0: '0' } },
    { id: 'bx1', setup: [['Background', S, 'region']], act: ['Background region x1', T, '50'], undo: ['Background region x1', T, ''], expect: { background: 'region', bx1: '50' } },
    { id: 'by0', setup: [['Background', S, 'region']], act: ['Background region y0', T, '0'], undo: ['Background region y0', T, ''], expect: { background: 'region', by0: '0' } },
    { id: 'by1', setup: [['Background', S, 'region']], act: ['Background region y1', T, '50'], undo: ['Background region y1', T, ''], expect: { background: 'region', by1: '50' } },
    { id: 'seriesValue', setup: [['Image view', S, 'series']], act: ['Value over the range', S, 'sigmaX'], undo: ['Value over the range', S, 'centroidX'], expect: { view: 'series', seriesValue: 'sigmaX' } },
];
const INVALID_W = { view: 'cube', axis: 'cube', axisStart: 'abc', axisStep: '', axisUnit: 'abcdefg', axisPv: 'SR:NOPE', frame: 'nonsense', overlay: '21', value: 'cube', reference: '2026-13-45T00:00:00Z',
    fsSource: 'cube', fs: 'abc', fsPv: 'SR:NOPE', window: 'cube', scale: 'cube', sigma: 'abc', threshold: 'abc', searchBackground: 'maybe', markov: 'maybe', averageWindow: '2.5',
    deconvolution: '-1', backgroundIterations: 'x', backgroundDirection: 'cube', peakView: 'cube', signal: 'SR:NOPE' };
const INVALID_I = { view: 'cube', sizeSource: 'cube', width: '2.5', height: '-1', widthPv: 'SR:NOPE', heightPv: 'SR:NOPE', frame: 'nonsense', x0: 'abc', x1: '', y0: '1e3', y1: '-5', background: 'cube', level: 'abc',
    bx0: '2.5', bx1: '-1', by0: 'abc', by1: '', flipX: 'maybe', flipY: 'yes', reference: '2026-13-45T00:00:00Z', seriesValue: 'cube', signal: 'SR:NOPE' };

(async () => {
    const info = await (await fetch(`${MGMT}/bpl/getApplianceInfo`)).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const analyzer = `${retrieval}/ui/viewer/archViewer.html`;
    const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox'] });
    let context = null;
    let page = null;
    pageState = () => (page ? page.evaluate(() => { const t = (s) => document.querySelector(s)?.textContent || '';
        return { status: t('#message'), waveMessage: t('#waveformHost .wave-message'), imageMessage: t('#imageHost .img-message'), waveError: t('#waveformHost .error'), imageError: t('#imageHost .error'),
            address: window.location.search }; }).catch(() => null) : Promise.resolve(null));
    const query = (given, prefix) => Object.entries(given).map(([k, v]) => `&${encodeURIComponent(`${prefix}[${k}]`)}=${encodeURIComponent(v)}`).join('');
    const addressOf = (pvs, extra = '', from = END - 3600, to = END) => `${analyzer}?${pvs.map((p) => `pv=${encodeURIComponent(p)}`).join('&')}&from=${iso(from)}&to=${iso(to)}&interval=raw${extra}`;
    const search = () => page.evaluate(() => window.location.search);
    const allFields = async () => { const o = {}; for (const [k, v] of new URLSearchParams(await search())) o[k] = v; return o; };
    const fieldsOf = async (prefix) => {
        const o = {};
        for (const [k, v] of Object.entries(await allFields())) { const m = new RegExp(`^${prefix}\\[(.*)\\]$`).exec(k); if (m) o[m[1]] = v; }
        return o;
    };
    // The page is ready when it said so, the signal selects hold their options, and the address has stopped changing for four reads in a row.
    // The signal select of a tab holds its options once the tab is shown, so the tab named by the page view is waited for.
    const settled = async (view = null) => {
        await page.waitForFunction(() => /signals retrieved\.|could not be read/.test(document.getElementById('message').textContent), null, { timeout: WAIT });
        if (view) await page.waitForFunction((v) => document.querySelector(`#${v}Host select[aria-label="${v === 'waveform' ? 'Waveform' : 'Image'} signal"]`)?.options.length > 0, view, { timeout: WAIT });
        let last = null;
        let same = 0;
        const stop = Date.now() + SETTLE_MS;
        while (same < 4 && Date.now() < stop) {
            const now = await search();
            same = now === last ? same + 1 : 0;
            last = now;
            await page.waitForTimeout(250);
        }
    };
    const open = async (pvs, extra = '', view = null, from, to) => {
        if (context) await context.close();
        context = await browser.newContext({ viewport: { width: 1440, height: 2400 }, timezoneId: 'UTC' });
        page = await context.newPage();
        page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
        page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`); });
        await page.goto(addressOf(pvs, extra + (view ? `&view=${view}` : ''), from, to));
        await settled(view);
    };
    const hostOf = (prefix) => page.locator(prefix === 'waveform' ? '#waveformHost' : '#imageHost');
    const controlValue = async (prefix, label, isCheck) => {
        const control = hostOf(prefix).getByLabel(label, { exact: true });
        return isCheck ? String(await control.isChecked()) : control.inputValue();
    };
    const controlsOf = async (prefix, list) => { const o = {}; for (const [label, key, isCheck] of list) o[key] = await controlValue(prefix, label, isCheck).catch((e) => `ERR ${String(e.message).split('\n')[0]}`); return o; };
    const act = async (prefix, [label, kind, value]) => {
        const control = hostOf(prefix).getByLabel(label, { exact: true });
        if (kind === S) await control.selectOption(value, { timeout: 10000 });
        else if (kind === C) await (value ? control.check({ timeout: 10000 }) : control.uncheck({ timeout: 10000 }));
        else { await control.fill(value, { timeout: 10000 }); await control.press('Tab'); }
    };
    // The fields the address holds are read after the change event has run; one bounded poll covers the redraw that follows it.
    const fieldsAfter = async (prefix, expected) => {
        let got = await fieldsOf(prefix);
        for (let k = 0; k < 20 && !matches(got, expected); k += 1) { await page.waitForTimeout(150); got = await fieldsOf(prefix); }
        return got;
    };
    const matches = (got, expected) => {
        const keys = Object.keys(got).sort();
        if (JSON.stringify(keys) !== JSON.stringify(Object.keys(expected).sort())) return false;
        return keys.every((k) => (expected[k] === ANY_PV ? Boolean(got[k]) && got[k].startsWith('SR:') : got[k] === expected[k]));
    };
    const show = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === ANY_PV ? 'a selected PV' : v])));
    const reasonOf = (prefix, got, expected) => {
        const missing = Object.keys(expected).filter((k) => !(k in got));
        const extra = Object.keys(got).filter((k) => !(k in expected));
        const different = Object.keys(expected).filter((k) => k in got && expected[k] !== ANY_PV && got[k] !== expected[k]).map((k) => `${k}: ${got[k]} for ${expected[k]}`);
        return { missing, extra, different };
    };
    const readOnly = async (prefix, pvs, given, controls, defaults) => {
        await open(pvs, query(given, prefix), prefix);
        return { written: await fieldsOf(prefix), controls: await controlsOf(prefix, controls), href: await page.evaluate(() => window.location.href) };
    };

    // F1 and F2, with F7: every option in one address.
    for (const [prefix, pvs, given, controls, written, shown, reopen] of [
        ['waveform', [W, WX, WFS], G_W, CONTROLS_W, 'F1.written', 'F1.controls', 'waveform'],
        ['image', [IW, IH, I], G_I, CONTROLS_I, 'F2.written', 'F2.controls', 'image'],
    ]) {
        await group(`${prefix} every option`, async () => {
            const first = await readOnly(prefix, pvs, given, controls);
            check(written, `an address with every option of the ${prefix} tab writes back exactly those fields with their values (the companion PVs with their source)`, matches(first.written, given), given, { written: first.written, difference: reasonOf(prefix, first.written, given) });
            const wanted = Object.fromEntries(controls.map(([, key, isCheck]) => [key, given[key] ?? null]));
            const gotControls = first.controls;
            const bad = Object.keys(wanted).filter((k) => wanted[k] !== null && String(gotControls[k]) !== String(wanted[k]));
            check(shown, `each control of the ${prefix} tab shows the value of the address`, bad.length === 0, wanted, { shown: gotControls, differing: bad });
            await page.goto(first.href);
            await settled(prefix);
            const again = await fieldsOf(prefix);
            const againControls = await controlsOf(prefix, controls);
            const badAgain = Object.keys(wanted).filter((k) => wanted[k] !== null && String(againControls[k]) !== String(wanted[k]));
            const id = 'F7.reopen';
            check(id, `the address of the ${prefix} tab, opened again, writes the same fields and shows the same controls`, matches(again, given) && badAgain.length === 0, given, { written: again, differing: badAgain });
        });
    }

    // F3 and F4: a changed control writes its field, and the control set back removes it.
    for (const [prefix, pvs, items, idChange, idDefault] of [['waveform', [W, WX, WFS], ITEMS_W, 'F3.change', 'F3.default'], ['image', [IW, IH, I], ITEMS_I, 'F4.change', 'F4.default']]) {
        await group(`${prefix} controls`, async () => {
            const changeFaults = [];
            const defaultFaults = [];
            for (const item of items) {
                await open(pvs, '', prefix);
                for (const step of item.setup || []) await act(prefix, step);
                const base = setupFields(item);
                await fieldsAfter(prefix, base);
                try {
                    await act(prefix, item.act);
                    const got = await fieldsAfter(prefix, item.expect);
                    if (!matches(got, item.expect)) changeFaults.push({ item: item.id, expected: show(item.expect), got });
                    await act(prefix, item.undo);
                    const back = await fieldsAfter(prefix, base);
                    if (!matches(back, base)) defaultFaults.push({ item: item.id, expected: show(base), got: back });
                } catch (problem) {
                    changeFaults.push({ item: item.id, action: String(problem.message).split('\n')[0] });
                }
            }
            check(idChange, `each control of the ${prefix} tab, changed, writes its field with the value chosen and no other field`, changeFaults.length === 0, `${items.length} controls`, changeFaults);
            check(idDefault, `each control of the ${prefix} tab, set back to its default, removes its field`, defaultFaults.length === 0, `${items.length} controls`, defaultFaults);
        });
    }

    // F4.drag and F4.next on a picture of the image of known size.
    const imageExtra = (more = {}) => query({ width: '640', height: '480', ...more }, 'image');
    const clientAt = (fx, fy) => page.evaluate(([px, py]) => {
        const c = document.querySelector('#imageHost canvas.img-heat');
        const r = c.getBoundingClientRect();
        return { x: Math.round(r.left + (px / Number(c.dataset.width)) * r.width), y: Math.round(r.top + (py / Number(c.dataset.height)) * r.height) };
    }, [fx, fy]);
    await group('image drag', async () => {
        await open([I, IW, IH], imageExtra({ view: 'frame' }), 'image');
        await page.waitForSelector('#imageHost canvas.img-heat', { timeout: WAIT });
        const a = await clientAt(150, 80);
        const b = await clientAt(350, 250);
        await page.mouse.move(a.x, a.y);
        await page.mouse.down();
        await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2);
        await page.mouse.move(b.x, b.y);
        await page.mouse.up();
        const wanted = { width: '640', height: '480', x0: '150', x1: '350', y0: '80', y1: '250' };
        const got = await fieldsAfter('image', wanted);
        check('F4.drag', 'a region dragged on the picture writes its four fields (the pixels whose centres lie inside)', matches(got, wanted), wanted, got);
    });
    await group('image next', async () => {
        await open([I, IW, IH], imageExtra({ frame: iso(imageTime(0)) }), 'image');
        await page.waitForSelector('#imageHost canvas.img-heat', { timeout: WAIT });
        // A control the page has disabled cannot be clicked: the state of the page explains it, so the check fails with that state and the note of the frame in view.
        const nextButton = hostOf('image').getByLabel('Next frame', { exact: true });
        if (await nextButton.isDisabled()) {
            check('F4.next', 'Next frame writes the last millisecond of the one-second bin of the next frame of the fixture (rule I1 of step 5)', false, 'Next frame enabled', { nextDisabled: true, note: await page.evaluate(() => document.querySelector('#imageHost .img-note')?.textContent || ''), fields: await fieldsOf('image') });
            return;
        }
        await nextButton.click();
        // The Image tab names a frame by the one-second bin of count_1 that holds it (rule I1 of step 5): the setting after a move is the last millisecond of the bin.
        const wanted = { width: '640', height: '480', frame: new Date((imageTime(1) + 1) * 1000 - 1).toISOString() };
        const got = await fieldsAfter('image', wanted);
        check('F4.next', 'Next frame writes the last millisecond of the one-second bin of the next frame of the fixture (rule I1 of step 5)', matches(got, wanted), wanted, got);
    });

    // F4.previous: Previous leaves the stop that holds the frame in view, for a time typed between two frames and for the instant of a frame (the
    // frame before is the one whose bin ends 30 s earlier; the setting after a move is the last millisecond of that bin).
    await group('image previous', async () => {
        const out = {};
        let pass = true;
        for (const [name, given] of [['between', iso(imageTime(7) + 12.5)], ['instant', iso(imageTime(7))]]) {
            await open([I, IW, IH], imageExtra({ frame: given }), 'image');
            await page.waitForSelector('#imageHost canvas.img-heat', { timeout: WAIT });
            const previousButton = hostOf('image').getByLabel('Previous frame', { exact: true });
            if (await previousButton.isDisabled()) { out[name] = { previousDisabled: true }; pass = false; continue; }
            await previousButton.click();
            const wanted = { width: '640', height: '480', frame: new Date((imageTime(6) + 1) * 1000 - 1).toISOString() };
            const got = await fieldsAfter('image', wanted);
            out[name] = { given, wanted: wanted.frame, got: got.frame };
            if (!matches(got, wanted)) pass = false;
        }
        check('F4.previous', 'Previous frame writes the last millisecond of the one-second bin of the frame before the frame in view, from a time between frames and from the instant of a frame', pass, 'the bin of the sixth frame of the fixture', out);
    });

    // F8.early: a time before the first frame of the archive shows no frame and says why; the address keeps the time given (A8).
    await group('time before the first frame', async () => {
        const given = iso(imageTime(0) - 20 * 3600);
        await open([I, IW, IH], imageExtra({ frame: given }), 'image');
        await page.waitForFunction(() => /no frame at or before/i.test(document.querySelector('#imageHost .img-message')?.textContent || '') || document.querySelector('#imageHost canvas.img-heat'), null, { timeout: 30000 }).catch(() => {});
        const shown = await page.evaluate(() => ({ message: document.querySelector('#imageHost .img-message')?.textContent || '', picture: Boolean(document.querySelector('#imageHost canvas.img-heat')) }));
        const fields = await fieldsOf('image');
        check('F8.early', 'a time before the first frame of the archive shows no picture and says that the archive holds no frame at or before it, and the address keeps the time given', /holds no frame at or before this time/.test(shown.message) && !shown.picture && fields.frame === given, { message: 'The archive holds no frame at or before this time.', picture: false, frame: given }, { shown, frame: fields.frame });
    });

    // F5: invalid fields keep their defaults and are not written; the nearest valid values are read.
    await group('invalid fields', async () => {
        const invalidResults = {};
        for (const [prefix, pvs, invalid, controls, defaults] of [['waveform', [W, WX, WFS], INVALID_W, CONTROLS_W, DEFAULT_W], ['image', [IW, IH, I], INVALID_I, CONTROLS_I, DEFAULT_I]]) {
            await open(pvs, query(invalid, prefix), prefix);
            const written = await fieldsOf(prefix);
            const got = await controlsOf(prefix, controls);
            const differing = Object.keys(defaults).filter((k) => String(got[k]) !== String(defaults[k]));
            invalidResults[prefix] = { written, differing, got };
        }
        await open([W, WX, WFS], query({ overlay: '0' }, 'waveform'), 'waveform');
        invalidResults.overlayZero = { written: await fieldsOf('waveform'), shown: await controlValue('waveform', 'Frames overlaid') };
        const ok = Object.values(invalidResults).every((r) => Object.keys(r.written).length === 0 && (r.differing ? r.differing.length === 0 : r.shown === '8'));
        check('F5.invalid', 'an invalid field of either tab keeps its default in the control and is not written (including overlay 21 and 0)', ok, 'no field written, every control at its default', invalidResults);
        const valid = {};
        for (const [given, expected] of [[{ overlay: '20' }, { overlay: '20' }], [{ overlay: '1' }, { overlay: '1' }], [{ axisStep: '0.5', averageWindow: '4' }, { axisStep: '0.5', averageWindow: '4' }]]) {
            await open([W, WX, WFS], query(given, 'waveform'), 'waveform');
            valid[show(given)] = await fieldsOf('waveform');
            if (!sameSet(valid[show(given)], expected)) valid.faults = (valid.faults || []).concat(show(given));
        }
        await open([IW, IH, I], query({ width: '3', x0: '5' }, 'image'), 'image');
        valid.image = await fieldsOf('image');
        check('F5.valid', 'the nearest valid values are read and written back as given', !valid.faults && sameSet(valid.image, { width: '3', x0: '5' }), 'the values given', valid);
    });

    // F6: a plain address writes no field of the two tabs, nor does visiting the tabs.
    await group('plain address', async () => {
        await open([W, WX, WFS, I, IW, IH]);
        const stays = [];
        for (const id of ['trendTab', 'distributionTab', 'correlationTab', 'dependencyTab', 'spectrumTab', 'compareTab', 'waveformTab', 'imageTab']) {
            await page.locator(`#${id}`).click();
            await page.waitForFunction((tab) => document.getElementById(tab).getAttribute('aria-selected') === 'true', id, { timeout: 10000 });
            stays.push(Object.keys(await fieldsOf('waveform')).concat(Object.keys(await fieldsOf('image'))));
        }
        const left = stays.flat();
        check('F6.plain', 'a plain address writes no waveform or image field, nor does visiting the eight tabs', left.length === 0, 'none', left);
    });

    // F8: a frame time is written back as the ISO instant given, to the millisecond, and the frame in view is the one at or before it. The Waveform tab shows
    // the frame in view in its time box; the Image tab names it in its note ("Frame of YYYY-MM-DD HH:MM:SS ...") and by the slider. A time between frames shows the
    // frame at or before it and the address keeps the time given (A8, decided on 2026-11-13).
    await group('frame times', async () => {
        const shown = {};
        const unresolved = {};
        const text = (secs, sep) => new Date(secs * 1000).toISOString().slice(0, 19).replace('T', sep);
        const cases = [['waveform', [W, WX, WFS], iso(waveTime(50)), waveTime(50), false], ['image', [I, IW, IH], iso(imageTime(7)), imageTime(7), false],
            ['waveform', [W, WX, WFS], iso(waveTime(50) + 2.5), waveTime(50), true], ['image', [I, IW, IH], iso(imageTime(7) + 12.5), imageTime(7), true]];
        let pass = true;
        for (const [prefix, pvs, given, frameSecs, between] of cases) {
            await open(pvs, prefix === 'image' ? imageExtra({ frame: given }) : query({ frame: given }, 'waveform'), prefix);
            let view;
            if (prefix === 'waveform') {
                await page.waitForFunction(() => (document.querySelector('#waveformHost [aria-label="Frame at or before the time"]')?.value || '') !== '', null, { timeout: 30000 }).catch(() => {});
                view = await hostOf('waveform').getByLabel('Frame at or before the time', { exact: true }).inputValue();
            } else {
                await page.waitForSelector('#imageHost .img-note:not(:empty)', { timeout: 30000 }).catch(() => {});
                view = await page.evaluate(() => document.querySelector('#imageHost .img-note')?.textContent || '');
            }
            const fields = await fieldsOf(prefix);
            const inView = prefix === 'waveform' ? view.startsWith(text(frameSecs, 'T')) : view.startsWith(`Frame of ${text(frameSecs, ' ')}`);
            const record = { given, view: view.slice(0, 70), frame: fields.frame, inView };
            if (between) unresolved[`${prefix} between`] = record;
            else shown[`${prefix} exact`] = record;
            if (!inView) pass = false;
            if (fields.frame !== given) pass = false;
        }
        check('F8.exact', 'a frame time is written back as the ISO instant given, to the millisecond, and the frame in view is the one at or before it, for the instant of a frame and for a time between frames (A8)', pass, 'the frame of the fixture at or before the time in view; the instant given in the address', { exact: shown, between: unresolved });
    });

    // F9: a companion PV is written only with its source.
    await group('companion sources', async () => {
        const companions = { waveform: { axisPv: WX, fsPv: WFS }, image: { widthPv: IW, heightPv: IH } };
        const sources = { waveform: { axis: 'companion', fsSource: 'pv' }, image: { sizeSource: 'pv' } };
        const out = {};
        for (const [prefix, pvs] of [['waveform', [W, WX, WFS]], ['image', [I, IW, IH]]]) {
            await open(pvs, query(companions[prefix], prefix), prefix);
            const without = await fieldsOf(prefix);
            await open(pvs, query({ ...sources[prefix], ...companions[prefix] }, prefix), prefix);
            const withSource = await fieldsOf(prefix);
            out[prefix] = { without, withSource, wantedWith: { ...sources[prefix], ...companions[prefix] } };
        }
        const ok = Object.values(out).every((r) => Object.keys(r.without).length === 0 && sameSet(r.withSource, r.wantedWith));
        check('F9.source', 'a companion PV is ignored without its source and written with it', ok, 'none without the source, the four fields with it', out);
    });

    // F10: a view that does not exist opens the Trend.
    await group('view', async () => {
        const out = {};
        for (const view of ['nosuch', '']) {
            await open([W], `&view=${view}`);
            out[view || 'empty'] = await page.evaluate(() => ({ selected: document.getElementById('trendTab').getAttribute('aria-selected'), trend: !document.getElementById('trendPanel').hidden,
                unavailable: document.getElementById('unavailableView') !== null, view: new URLSearchParams(window.location.search).get('view') }));
        }
        const ok = Object.values(out).every((r) => r.selected === 'true' && r.trend && !r.unavailable && r.view === 'trend');
        check('F10.view', 'a view that does not exist opens the Trend, writes view=trend and shows no unavailable panel', ok, { selected: 'true', trend: true, unavailable: false, view: 'trend' }, out);
    });

    // F12: no document says that the Waveform or the Image tab is not available; the book describes both.
    await group('documents', async () => {
        // A copy of the documents (DOC_TREE, with docs/ and mgmt/staticcontent/help.html) stands in for the repository when a mutation changes them.
        const root = process.env.DOC_TREE || REPO;
        const files = process.env.DOC_TREE ? ['docs/book/src/retrieval.md', 'docs/design-analyzer-ui.md', 'docs/design-analyzer.md', 'mgmt/staticcontent/help.html']
            : ['docs/book/src/retrieval.md', 'docs/design-analyzer-ui.md', 'docs/design-analyzer.md', 'src/main/org/epics/archiverappliance/mgmt/staticcontent/help.html'];
        const sentence = /(Waveform|Image)[^.\n]*(not available|unavailable|explain(s)? (its|their) status)|(not available|unavailable)[^.\n]*(Waveform|Image)|Return to Trend/i;
        const found = [];
        for (const f of files) fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((line, k) => { if (!/mockup/i.test(line) && sentence.test(line)) found.push(`${f}:${k + 1}: ${line.slice(0, 160)}`); });
        const book = fs.readFileSync(path.join(root, 'docs/book/src/retrieval.md'), 'utf8');
        const rows = { waveform: /^\| \*\*Waveform\*\* \|/m.test(book), image: /^\| \*\*Image\*\* \|/m.test(book) };
        check('F12.documents', 'no page of the book, the help page or the designs says that the Waveform or the Image tab is not available or only explains its status, none offers Return to Trend, and the book describes both', found.length === 0 && rows.waveform && rows.image, 'no sentence, both rows', { found, rows });
    });

    check('F13.errors', 'no page error and no console error was raised in the whole run', errors.length === 0, 'none', errors);
    await browser.close();
    for (const r of results) r.state = await r.state;
    const ran = new Set(results.map((r) => r.id));
    const missing = DECLARED.filter((id) => !ran.has(id));
    const failed = results.filter((r) => !r.pass).length;
    const verdict = failed ? 'Failed' : missing.length || incomplete.length ? 'Incomplete' : 'Passed';
    fs.writeFileSync(path.join(RUN_DIR, 'contract6-results.json'), JSON.stringify({ verdict, declared: DECLARED.length, ran: results.length, failed, missing, incomplete, openQuestions, errors, results }, null, 1));
    console.log(`declared ${DECLARED.length}, ran ${results.length}, failed ${failed}, not run ${missing.join(' ') || 'none'}, incomplete ${incomplete.length}`);
    console.log(`VERDICT ${verdict}`);
    process.exit(verdict === 'Passed' ? 0 : 1);
})();
