/* Browser contract of the stacked drawing of the Trend and of the History link of the Operations page (checks C1 to C11,
   listed in the README of scripts/ui-contracts/regress). One appliance of scripts/ui-appliance.sh whose LTS store
   holds the history that command.sh wrote with AnalyzerFixtureData; the expected heights are computed from the CSV
   rows of that history and compared with the drawn paths, marks and pins on the axis the page shows.
   Environment: AA_MGMT_URL, AA_RUN_DIR, PLAYWRIGHT_CORE, CHROME_PATH; TREND_CHECKS names the checks to run (default all).
   A check is Failed when a difference from its expected value was seen or a control of a page is not shown within its
   bound, and Incomplete when only evidence is missing (an axis or the path of a layer that is not read). The message of
   the page is written beside such a result and decides nothing by itself, except in C11, whose claim names it.
   Output: AA_RUN_DIR/stacked-trend/results.json and one line for each check. Exit status: 0 all passed and no page
   reported an error, 1 a check failed or a page reported an error, 3 neither and one check is incomplete. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const MGMT = process.env.AA_MGMT_URL;
const OUT = path.join(process.env.AA_RUN_DIR, 'stacked-trend');
const ALL_CHECKS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11'];
const WANTED = (process.env.TREND_CHECKS || ALL_CHECKS.join(' ')).split(/\s+/).filter(Boolean);
// The tolerance of a height or a position in px: a path coordinate is rounded to three decimals.
const TOL = 0.001;
const WINDOW_SECONDS = 1200;
const WINDOW_BEFORE_END = 1800;
// Seconds after the start of the window: B and C hold a sample at each, A only at the last two.
const CHOSEN = [90, 210, 330, 450, 120, 360];
const PIN_OFFSET = 210;
const A = 'SR:GEN:SLOW', B = 'SR:GEN:SINE', C = 'SR:GEN:NORMAL', D = 'SR:GEN:BASIS:01';
const CSV_OF = { [A]: 'generated-slow.csv', [B]: 'generated-sine.csv', [C]: 'generated-normal.csv', [D]: 'generated-basis-1.csv' };
const SPACING = { [A]: 60, [B]: 10, [C]: 10, [D]: 10 };
const STATUS_PREFIX = 'ArchApp';
const DAY_MS = 86400000;
const LOAD_BOUND_MS = 60000;
const CHANGE_BOUND_MS = 5000;
const LINK_BOUND_MS = 45000;
// A control of a page is shown within this bound, or the check that needs it fails.
const CONTROL_BOUND_MS = 15000;
// A label of the value axis stands this many px below its grid line, and writes a negative value with the minus sign.
const LABEL_BELOW = 4;
const MINUS_SIGN = String.fromCharCode(0x2212);
const AXIS_VALUE = new RegExp('^[' + MINUS_SIGN + '-]?\\d+(\\.\\d+)?$');
// The files a mutated copy changes, as the appliance serves them: [name, application, path].
const SERVED = [['draw.js', 'retrieval', '/ui/comm/js/aa/chart/draw.js'], ['series.js', 'retrieval', '/ui/comm/js/aa/chart/series.js'],
    ['state.js', 'retrieval', '/ui/comm/js/aa/chart/state.js'], ['viewer.js', 'retrieval', '/ui/viewer/viewer.js'], ['operations.js', 'mgmt', '/ui/js/operations.js']];
const NO_PANEL = { stack: [], lines: [], dots: [], pins: [], grid: [], labels: [] };

const results = [];
const pageErrors = [];
function record(check, verdict, found) {
    results.push({ check, verdict, found });
    console.log('[ ' + verdict.padEnd(10) + ' ] ' + check);
    for (const line of found) console.log('        ' + String(line).slice(0, 700));
}

/** The rows of a CSV file of the generator as a map from the second to the value. */
function rowsOf(name) {
    const rows = new Map();
    for (const line of fs.readFileSync(path.join(OUT, CSV_OF[name]), 'utf8').split('\n').slice(1)) {
        const [secs, value] = line.split(',');
        if (value !== undefined) rows.set(Number(secs), Number(value));
    }
    return rows;
}

/** The values of a signal at a second: the one it arrives with, the one it leaves with, and the one on the straight line. */
function sidesOf(rows, spacing, secs) {
    const at = rows.get(secs);
    if (at !== undefined) return { arriving: rows.get(secs - spacing), leaving: at, straight: at, sample: true };
    const before = secs - (secs % spacing);
    const held = rows.get(before);
    return { arriving: held, leaving: held, straight: held + (rows.get(before + spacing) - held) * (secs - before) / spacing, sample: false };
}

/** The vertices of a path of M, L and Z commands; null when it holds another command. */
function verticesOf(d) {
    if (/[^MLZ0-9eE.,\-\s]/.test(d)) return null;
    return d.split(/[MLZ]/).map((pair) => pair.trim()).filter(Boolean).map((pair) => pair.split(',').map(Number));
}

const near = (a, b) => Math.abs(a - b) <= TOL;
/** Whether two lists of heights hold the same heights within the tolerance, each one of a list met in the other. */
const sameHeights = (read, expected) => read.length > 0 && read.every((y) => expected.some((e) => near(y, e))) && expected.every((e) => read.some((y) => near(y, e)));
const shown = (list) => '[' + list.map((y) => Number(y).toFixed(4)).join(', ') + ']';

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const info = await (await fetch(MGMT + '/bpl/getApplianceInfo')).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const mgmtRoot = MGMT.replace(/\/bpl\/?$/, '');
    const analyzer = retrieval + '/ui/viewer/archViewer.html';
    const end = Number(fs.readFileSync(path.join(OUT, 'window-end.txt'), 'utf8').trim());
    const start = end - WINDOW_BEFORE_END;
    const from = new Date(start * 1000).toISOString();
    const to = new Date((start + WINDOW_SECONDS) * 1000).toISOString();
    const rows = Object.fromEntries(Object.keys(CSV_OF).map((name) => [name, rowsOf(name)]));
    const served = {};
    for (const [name, application, file] of SERVED) {
        const body = Buffer.from(await (await fetch((application === 'mgmt' ? mgmtRoot : retrieval) + file)).arrayBuffer());
        served[name] = crypto.createHash('sha256').update(body).digest('hex');
    }
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version(), window: { from, to }, tolerance: TOL, served };
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const loaded = () => { const message = document.getElementById('message'); return Boolean(message) && /signals? retrieved\.|could not be read/.test(message.textContent); };
    const addressOf = (names, extra) => analyzer + '?' + names.map((pv) => 'pv=' + encodeURIComponent(pv)).join('&') + '&from=' + from + '&to=' + to + '&interval=raw' + (extra || '');
    // Opens an address and waits for the message of the retrieval; a bound reached is left to the check, which reads the message.
    const open = async (names, extra) => {
        await page.goto(addressOf(names, extra));
        await page.waitForFunction(loaded, null, { timeout: LOAD_BOUND_MS }).catch(() => {});
        await page.waitForTimeout(500);
    };
    /** What the Trend shows: the message, the address, the notes, and of each panel its paths, marks, pins, grid lines and labels. */
    const read = () => page.evaluate(() => {
        const numbers = (element, names) => names.map((name) => Number(element.getAttribute(name)));
        const translate = (element) => { const match = /translate\(([^,]+),([^)]+)\)/.exec(element.getAttribute('transform') || ''); return match ? [Number(match[1]), Number(match[2])] : null; };
        const box = [...document.querySelectorAll('label')].find((label) => /Stacked areas/.test(label.textContent));
        return {
            message: (document.getElementById('message') || { textContent: '' }).textContent,
            search: location.search,
            location: location.origin + location.pathname,
            notes: [...document.querySelectorAll('#trend-chart .chart-note')].map((note) => note.textContent),
            stackChecked: box ? box.querySelector('input').checked : null,
            panels: [...document.querySelectorAll('#trend-chart svg[data-chart-canvas]')].map((svg) => ({
                stack: [...svg.querySelectorAll('path.stack')].map((item) => item.getAttribute('d')),
                lines: [...svg.querySelectorAll('path.line')].map((item) => item.getAttribute('d')),
                dots: [...svg.querySelectorAll('path.dot')].map(translate).filter(Boolean),
                pins: [...svg.querySelectorAll('g.pin')].map((pin) => ({ at: translate(pin), text: pin.textContent })),
                grid: [...svg.querySelectorAll('line.grid')].map((line) => numbers(line, ['x1', 'x2', 'y1', 'y2'])).filter((line) => line[2] === line[3]),
                labels: [...svg.querySelectorAll('text.axis')].map((text) => ({ x: Number(text.getAttribute('x')), y: Number(text.getAttribute('y')), text: text.textContent })),
            })),
        };
    });
    /** The geometry of a panel: the position of a second, and the height of a value on its left and on its right axis. */
    const geometryOf = (panel) => {
        if (!panel || !panel.grid.length) return null;
        const left = panel.grid[0][0], right = panel.grid[0][1];
        const axis = (labels) => {
            const ticks = labels.map((label) => ({ value: Number(label.text.replace(MINUS_SIGN, '-')), y: label.y - LABEL_BELOW })).sort((a, b) => a.value - b.value);
            if (ticks.length < 2) return null;
            const low = ticks[0], high = ticks[ticks.length - 1];
            return { ticks, top: Math.min(low.y, high.y), bottom: Math.max(low.y, high.y), y: (value) => low.y + (value - low.value) * (high.y - low.y) / (high.value - low.value) };
        };
        const numeric = panel.labels.filter((label) => AXIS_VALUE.test(label.text));
        return { x: (secs) => left + (secs - start) * (right - left) / WINDOW_SECONDS, left: axis(numeric.filter((label) => label.x < left)), right: axis(numeric.filter((label) => label.x > right)) };
    };
    const heightsAt = (vertices, x) => vertices.filter((vertex) => near(vertex[0], x)).map((vertex) => vertex[1]);
    /** The heights the layers of the signals of one unit must hold at a second, bottom first: of each its low, its top and its mark. */
    const layersAt = (order, secs, held, y) => {
        let arriving = 0, leaving = 0, straight = 0;
        return order.map((name) => {
            const sides = sidesOf(rows[name], SPACING[name], secs);
            const low = held ? [y(arriving), y(leaving)] : [y(straight)];
            arriving += sides.arriving; leaving += sides.leaving; straight += sides.straight;
            return { name, sample: sides.sample, low, top: held ? [y(arriving), y(leaving)] : [y(straight)], mark: y(held ? leaving : straight) };
        });
    };
    /** Compares the layers of a panel with the expected ones at every chosen time, as { faults, missing }: faults holds the
        differences that were seen and missing what could not be read. */
    const layerFaults = (panel, order, held, axisName, offset) => {
        const geometry = geometryOf(panel);
        const axis = geometry && geometry[axisName || 'left'];
        if (!axis) return { faults: [], missing: ['no axis with two labelled values was read'] };
        const paths = panel.stack.slice(offset || 0, (offset || 0) + order.length);
        if (paths.length !== order.length) return { faults: ['layers read ' + paths.length + ', expected ' + order.length], missing: [] };
        const vertices = paths.map(verticesOf);
        if (vertices.some((list) => list === null)) return { faults: [], missing: ['a layer holds a command other than M, L and Z, so its heights are not read'] };
        const faults = [];
        for (const seconds of CHOSEN) {
            const expected = layersAt(order, start + seconds, held, axis.y);
            expected.forEach((layer, k) => {
                const readHere = heightsAt(vertices[k], geometry.x(start + seconds));
                const wanted = layer.low.concat(layer.top);
                if (!sameHeights(readHere, wanted)) faults.push('layer ' + (k + 1) + ' (' + layer.name + ') at ' + seconds + ' s: expected ' + shown(wanted) + ', read ' + shown(readHere));
            });
        }
        return { faults, missing: [] };
    };
    /** Records a check: Failed when a difference was seen, Incomplete when only evidence is missing, Passed otherwise; the notes are written beside a result that is not Passed. */
    const settle = (check, faults, missing, passed, notes) => record(check, faults.length ? 'Failed' : missing.length ? 'Incomplete' : 'Passed', faults.length || missing.length ? faults.concat(missing, notes || []) : [passed]);
    /** The message of the page when it is not the one that ends a retrieval of count signals: an explanation beside a result, not a result. */
    const messageNote = (state, count) => (state.message === count + ' signals retrieved.' ? [] : ['the page shows the message: ' + state.message]);
    /** Waits for a control of a page to be shown; false when it is not shown within the bound. */
    const isShown = (locator) => locator.waitFor({ state: 'visible', timeout: CONTROL_BOUND_MS }).then(() => true).catch(() => false);
    const pinTime = new Date((start + PIN_OFFSET) * 1000).toISOString().replace('.000Z', 'Z');

    const checks = {
        C1: async () => {
            const faults = [];
            for (const name of [A, B, C, D]) {
                const answer = await (await fetch(retrieval + '/data/getData.json?pv=' + encodeURIComponent(name) + '&from=' + from + '&to=' + to)).json();
                const events = (answer[0] ? answer[0].data : []).filter((event) => event.secs >= start && event.secs <= start + WINDOW_SECONDS);
                const written = [...rows[name]].filter((row) => row[0] >= start && row[0] <= start + WINDOW_SECONDS);
                const equal = events.length === written.length && events.every((event, index) => event.secs === written[index][0] && event.nanos === 0 && event.val === written[index][1]);
                if (!equal) faults.push(name + ': retrieval answers ' + events.length + ' samples, the CSV file holds ' + written.length + ', or a time or a value differs');
            }
            record('C1', faults.length ? 'Incomplete' : 'Passed', faults.length ? faults : ['the samples of the four signals in the window equal the CSV rows']);
            return faults.length === 0;
        },
        C2: async () => {
            await open([A, B, C], '&stack=true');
            const state = await read();
            const layers = layerFaults(state.panels[0] || NO_PANEL, [A, B, C], true);
            settle('C2', layers.faults, layers.missing, 'three layers at the held sums at the ' + CHOSEN.length + ' chosen times', messageNote(state, 3));
        },
        C3: async () => {
            await open([A, B, C], '&stack=true&shape=line');
            const state = await read();
            const layers = layerFaults(state.panels[0] || NO_PANEL, [A, B, C], false);
            settle('C3', layers.faults, layers.missing, 'three layers at the sums on the straight lines at the ' + CHOSEN.length + ' chosen times', messageNote(state, 3));
        },
        C4: async () => {
            await open([A, B, C], '');
            const faults = [], missing = [];
            const before = await read();
            const notes = messageNote(before, 3);
            if (before.panels.some((panel) => panel.stack.length) || /[?&]stack=/.test(before.search)) faults.push('before: layers ' + before.panels.map((panel) => panel.stack.length) + ', address ' + before.search);
            const tab = page.getByRole('tab', { name: 'Options', exact: true });
            if (!(await isShown(tab))) { settle('C4', faults.concat(['the tab Options is not shown']), missing, '', notes); return; }
            await tab.click();
            const box = page.getByLabel('Stacked areas');
            if (!(await isShown(box))) { settle('C4', faults.concat(['the checkbox Stacked areas is not shown in the tab Options']), missing, '', notes); return; }
            // The address changes when the display state does; an address that stays as it was is judged after the bound.
            const changed = (search) => page.waitForFunction((old) => location.search !== old, search, { timeout: CHANGE_BOUND_MS }).then(() => page.waitForTimeout(500)).catch(() => {});
            // A click and not check(): check() waits for the checked state, which a display state that does not change never gives.
            if (await box.isChecked()) faults.push('the checkbox is checked before the check sets it');
            await box.click();
            await changed(before.search);
            const on = await read();
            if (!/[?&]stack=true(&|$)/.test(on.search)) faults.push('checked: the address holds no stack=true: ' + on.search);
            const drawn = layerFaults(on.panels[0] || NO_PANEL, [A, B, C], true);
            faults.push(...drawn.faults.map((line) => 'checked: ' + line));
            missing.push(...drawn.missing.map((line) => 'checked: ' + line));
            if (await box.isChecked()) {
                await box.click();
                await changed(on.search);
            } else {
                faults.push('checked: the checkbox is not checked after the click');
            }
            const off = await read();
            if (off.panels.some((panel) => panel.stack.length) || /[?&]stack=/.test(off.search)) faults.push('unchecked: layers ' + off.panels.map((panel) => panel.stack.length) + ', address ' + off.search);
            settle('C4', faults, missing, 'the checkbox draws the layers of C2 and writes stack=true, and removes both', notes);
        },
        C5: async () => {
            await open([C, B, A], '&stack=true');
            const state = await read();
            const layers = layerFaults(state.panels[0] || NO_PANEL, [C, B, A], true);
            settle('C5', layers.faults, layers.missing, 'three layers in the order C, B, A at the held sums', messageNote(state, 3));
        },
        C6: async () => {
            const faults = [], missing = [], notes = [];
            for (const [label, extra, held] of [['step', '', true], ['straight', '&shape=line', false]]) {
                await open([A, B, C], '&stack=true' + extra + '&pin=' + encodeURIComponent(B + '@' + pinTime));
                const state = await read();
                notes.push(...messageNote(state, 3).map((line) => label + ': ' + line));
                const panel = state.panels[0] || NO_PANEL;
                const geometry = geometryOf(panel);
                if (!geometry || !geometry.left) { missing.push(label + ': no axis was read'); continue; }
                for (const seconds of CHOSEN) {
                    const expected = layersAt([A, B, C], start + seconds, held, geometry.left.y).filter((layer) => layer.sample).map((layer) => layer.mark);
                    const readHere = panel.dots.filter((dot) => near(dot[0], geometry.x(start + seconds))).map((dot) => dot[1]);
                    if (readHere.length !== expected.length || !sameHeights(readHere, expected)) faults.push(label + ': marks at ' + seconds + ' s: expected ' + shown(expected) + ', read ' + shown(readHere));
                }
                const pinned = layersAt([A, B, C], start + PIN_OFFSET, held, geometry.left.y)[1];
                const text = rows[B].get(start + PIN_OFFSET).toFixed(3);
                const pin = panel.pins[0];
                if (panel.pins.length !== 1 || !pin.at || !near(pin.at[0], geometry.x(start + PIN_OFFSET)) || !near(pin.at[1], pinned.mark) || pin.text !== text) {
                    faults.push(label + ': pin expected at ' + shown([geometry.x(start + PIN_OFFSET), pinned.mark]) + ' with the text ' + text + ', read ' + JSON.stringify(panel.pins));
                }
            }
            settle('C6', faults, missing, 'the marks and the pin stand at the heights of their layers, step and straight; the pin shows the own value', notes);
        },
        C7: async () => {
            const faults = [], missing = [], notes = [];
            const leftAxis = (state) => { const geometry = geometryOf(state.panels[0]); return geometry ? geometry.left : null; };
            const zeroInside = (axis) => axis.y(0) >= axis.top - TOL && axis.y(0) <= axis.bottom + TOL;
            await open([A], '&stack=true');
            const stacked = await read();
            notes.push(...messageNote(stacked, 1).map((line) => '(a) stacked: ' + line));
            const axis = leftAxis(stacked);
            await open([A], '');
            const plain = await read();
            notes.push(...messageNote(plain, 1).map((line) => '(a) control: ' + line));
            const control = leftAxis(plain);
            if (!axis || !control) missing.push('(a) no axis was read: stacked ' + Boolean(axis) + ', control ' + Boolean(control));
            if (control && zeroInside(control)) {
                record('C7', 'Incomplete', ['the axis of the control, which is not stacked, holds zero as well: ' + control.ticks.map((tick) => tick.value)].concat(notes));
                return;
            }
            if (axis) {
                if (stacked.panels[0].stack.length !== 1) faults.push('(a) layers read ' + stacked.panels[0].stack.length + ', expected 1');
                if (!zeroInside(axis)) faults.push('(a) the height of zero ' + axis.y(0).toFixed(3) + ' lies outside the grid lines ' + shown([axis.top, axis.bottom]) + '; labels ' + axis.ticks.map((tick) => tick.value));
                const steps = axis.ticks.slice(1).map((tick, index) => ({ value: tick.value - axis.ticks[index].value, y: tick.y - axis.ticks[index].y }));
                if (!steps.every((step) => near(step.value, steps[0].value) && near(step.y, steps[0].y))) faults.push('(a) the labels or their grid lines are not equally spaced: ' + JSON.stringify(steps));
            }
            await open([A, B, C], '&stack=true');
            const layered = await read();
            notes.push(...messageNote(layered, 3).map((line) => '(b) ' + line));
            const panel = layered.panels[0] || NO_PANEL;
            const wide = geometryOf(panel) ? geometryOf(panel).left : null;
            if (!wide) missing.push('(b) no axis was read');
            else if (panel.stack.length !== 3) faults.push('(b) layers read ' + panel.stack.length + ', expected 3');
            else {
                const vertices = panel.stack.map(verticesOf);
                if (vertices.some((list) => list === null)) missing.push('(b) a layer holds a command other than M, L and Z, so its vertices are not read');
                else {
                    const outside = vertices.flat().filter((vertex) => !(vertex[1] >= wide.top - TOL && vertex[1] <= wide.bottom + TOL));
                    if (outside.length) faults.push('(b) ' + outside.length + ' vertices lie outside the grid lines ' + shown([wide.top, wide.bottom]) + ', the first ' + JSON.stringify(outside[0]));
                }
            }
            settle('C7', faults, missing, 'the stacked axis is linear and holds zero, the control does not; every vertex lies between the grid lines', notes);
        },
        C8: async () => {
            const faults = [], missing = [], notes = [];
            const isNote = (text) => /smooth/i.test(text) && /straight/i.test(text);
            await open([A, B, C], '&stack=true&shape=smooth');
            const stacked = await read();
            notes.push(...messageNote(stacked, 3).map((line) => 'stacked: ' + line));
            const panel = stacked.panels[0] || NO_PANEL;
            const curved = panel.stack.concat(panel.lines).filter((d) => verticesOf(d) === null).length;
            if (curved || !panel.lines.length) faults.push('stacked: ' + curved + ' of ' + (panel.stack.length + panel.lines.length) + ' paths hold a command other than M, L and Z');
            const drawn = layerFaults(panel, [A, B, C], false);
            faults.push(...drawn.faults.map((line) => 'stacked: ' + line));
            missing.push(...drawn.missing.map((line) => 'stacked: ' + line));
            if (stacked.notes.filter(isNote).length !== 1) faults.push('stacked: notes read ' + JSON.stringify(stacked.notes));
            if (!/[?&]shape=smooth(&|$)/.test(stacked.search)) faults.push('stacked: the address holds no shape=smooth: ' + stacked.search);
            await open([A, B, C], '&shape=smooth');
            const plain = await read();
            notes.push(...messageNote(plain, 3).map((line) => 'not stacked: ' + line));
            const lines = (plain.panels[0] || NO_PANEL).lines;
            if (lines.length !== 3 || !lines.every((d) => /C/.test(d))) faults.push('not stacked: ' + lines.filter((d) => /C/.test(d)).length + ' of ' + lines.length + ' lines hold a curve');
            if (plain.notes.some(isNote)) faults.push('not stacked: the note is shown: ' + JSON.stringify(plain.notes));
            settle('C8', faults, missing, 'stacked, Smooth is drawn straight at the sums of C3 with its note and stays in the address; not stacked, it keeps its curve', notes);
        },
        C9: async () => {
            const faults = [], missing = [], notes = [];
            for (const names of [[A, B, C], [A]]) {
                const label = names.length + ' signals';
                await open(names, '&stack=true&split=signal');
                const state = await read();
                notes.push(...messageNote(state, names.length).map((line) => label + ': ' + line));
                if (state.panels.length !== names.length) faults.push(label + ': panels read ' + state.panels.length);
                if (state.panels.some((panel) => panel.stack.length)) faults.push(label + ': layers ' + state.panels.map((panel) => panel.stack.length));
                if (state.panels.some((panel) => { const geometry = geometryOf(panel); return !geometry || !geometry.left; })) { missing.push(label + ': no axis was read'); continue; }
                // Each signal must be the one of a panel of its own: its marks at the chosen times at its own values on the axis of that panel.
                const ownPanel = (name) => state.panels.findIndex((panel) => {
                    const geometry = geometryOf(panel);
                    return CHOSEN.filter((seconds) => rows[name].has(start + seconds)).every((seconds) => {
                        const readHere = panel.dots.filter((dot) => near(dot[0], geometry.x(start + seconds))).map((dot) => dot[1]);
                        return readHere.length === 1 && near(readHere[0], geometry.left.y(rows[name].get(start + seconds)));
                    });
                });
                const found = names.map(ownPanel);
                if (found.includes(-1) || new Set(found).size !== names.length) faults.push(label + ': the panels whose marks stand at the own values: ' + found);
            }
            settle('C9', faults, missing, 'split by signal, three signals and one signal are drawn without a layer, each at its own values', notes);
        },
        C10: async () => {
            await open([A, B, C, D], '&stack=true');
            const state = await read();
            const panel = state.panels[0] || NO_PANEL;
            const faults = [], missing = [];
            if (state.panels.length !== 1 || panel.stack.length !== 4) faults.push('panels ' + state.panels.length + ', layers ' + panel.stack.length + ', expected 1 and 4');
            else {
                const volts = layerFaults(panel, [A, B, C], true, 'left', 0), millimetres = layerFaults(panel, [D], true, 'right', 3);
                faults.push(...volts.faults.map((line) => 'V: ' + line), ...millimetres.faults.map((line) => 'mm: ' + line));
                missing.push(...volts.missing.map((line) => 'V: ' + line), ...millimetres.missing.map((line) => 'mm: ' + line));
            }
            settle('C10', faults, missing, 'the three layers of V on the left axis and the layer of mm from zero on the right axis', messageNote(state, 4));
        },
        C11: async () => {
            const faults = [];
            const cluster = await (await fetch(MGMT + '/bpl/getAppliancesInCluster')).json();
            const wanted = cluster.map((appliance) => STATUS_PREFIX + ':' + appliance.identity + ':engine:eventRate');
            const earliest = Date.now();
            await page.goto(mgmtRoot + '/ui/operations.html');
            const links = page.getByRole('link', { name: 'History', exact: true });
            await links.first().waitFor({ timeout: LINK_BOUND_MS }).catch(() => {});
            const count = await links.count();
            if (count !== 1) { record('C11', 'Failed', ['links named History: ' + count]); return; }
            const href = await links.first().getAttribute('href');
            const row = await links.first().evaluate((link) => (link.closest('tr') || link.parentElement.parentElement).textContent);
            const latest = Date.now();
            const target = new URL(href, mgmtRoot + '/ui/operations.html');
            const query = target.searchParams;
            const fromMs = Date.parse(query.get('from')), toMs = Date.parse(query.get('to'));
            if (!/Samples per second/.test(row)) faults.push('the row of the link: ' + row.slice(0, 120));
            if (!target.pathname.endsWith('/ui/analyzer.html')) faults.push('the page of the link: ' + target.pathname);
            if (!wanted.length || JSON.stringify(query.getAll('pv')) !== JSON.stringify(wanted)) faults.push('pv expected ' + JSON.stringify(wanted) + ', read ' + JSON.stringify(query.getAll('pv')));
            if (query.get('stack') !== 'true') faults.push('stack read ' + query.get('stack'));
            if (toMs - fromMs !== DAY_MS || !(toMs >= earliest && toMs <= latest)) faults.push('from ' + query.get('from') + ', to ' + query.get('to') + ', read between ' + new Date(earliest).toISOString() + ' and ' + new Date(latest).toISOString());
            await links.first().click();
            await page.waitForFunction(loaded, null, { timeout: LOAD_BOUND_MS }).catch(() => {});
            await page.waitForTimeout(500);
            const state = await read();
            if (!state.location.startsWith(retrieval + '/ui/viewer/')) faults.push('followed: the page is ' + state.location);
            if (state.message !== wanted.length + ' signals retrieved.') faults.push('followed: message: ' + state.message);
            if (state.stackChecked !== true) faults.push('followed: Stacked areas checked: ' + state.stackChecked);
            const layers = state.panels.map((panel) => panel.stack.length);
            if (layers.length !== 1 || layers[0] !== wanted.length) faults.push('followed: layers ' + JSON.stringify(layers) + ', expected ' + wanted.length);
            settle('C11', faults, [], 'one link History beside Samples per second to ' + wanted.join(', ') + ', stacked over 24 hours; followed, it draws ' + wanted.length + ' layer');
        },
    };

    let conditionMet = true;
    for (const name of ALL_CHECKS) {
        if (!WANTED.includes(name)) continue;
        if (name !== 'C1' && name !== 'C11' && !conditionMet) { record(name, 'Incomplete', ['the samples of the store are not the CSV rows (C1)']); continue; }
        try {
            const outcome = await checks[name]();
            if (name === 'C1') conditionMet = outcome;
        } catch (error) {
            record(name, 'Incomplete', ['the check stopped: ' + String(error && error.message || error).split('\n')[0].slice(0, 400)]);
        }
    }
    await browser.close();
    const failed = results.filter((result) => result.verdict === 'Failed').length;
    const incomplete = results.filter((result) => result.verdict === 'Incomplete').length;
    const verdict = failed || pageErrors.length ? 'Failed' : incomplete ? 'Incomplete' : 'Passed';
    meta.ended = new Date().toISOString();
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results, pageErrors, verdict }, null, 1));
    for (const [name] of SERVED) console.log('served ' + name + ' ' + served[name]);
    for (const message of pageErrors) console.log('page error: ' + message);
    console.log('declared ' + WANTED.length + ', ran ' + results.length + ', failed ' + failed + ', incomplete ' + incomplete + ', page errors ' + pageErrors.length);
    console.log('VERDICT ' + verdict);
    process.exit(verdict === 'Failed' ? 1 : incomplete ? 3 : 0);
})().catch((error) => { console.error('driver.cjs: ' + (error && error.stack || error)); process.exit(3); });
