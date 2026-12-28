/* Browser contract of the limits of the stacked drawing of the Trend (checks L1 to L5, listed in the README of
   scripts/ui-contracts/regress): a fixed range of a unit, a scale that is not linear, the card of the chart options on a
   chart with the tools of the Analyzer and on one without, and a drawing of means. One appliance of
   scripts/ui-appliance.sh whose LTS store holds the history that command.sh wrote; command.sh runs this file when
   TREND_DRIVER names it. The expected heights of L1 and L2 are computed from the CSV rows of that history, those of L5
   from the events that retrieval answers this driver for the requests of the page.
   Environment: AA_MGMT_URL, AA_RUN_DIR, PLAYWRIGHT_CORE, CHROME_PATH; LIMIT_CHECKS names the checks to run (default all).
   A check is Failed when a difference from its expected value was observed, and Incomplete when only evidence is missing
   (the message of the retrieval, an axis or a card that is not read, a comparison address of L1 or L2 that shows no
   difference). A tab or a button of a page that is not shown within its bound fails its check.
   Output: AA_RUN_DIR/stacked-trend/limits-results.json and one line for each check. Exit status: 0 all passed and no page
   reported an error, 1 a check failed or a page reported an error, 3 neither and one check is incomplete. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const MGMT = process.env.AA_MGMT_URL;
const OUT = path.join(process.env.AA_RUN_DIR, 'stacked-trend');
const ALL_CHECKS = ['L1', 'L2', 'L3', 'L4', 'L5'];
const WANTED = (process.env.LIMIT_CHECKS || ALL_CHECKS.join(' ')).split(/\s+/).filter(Boolean);
// The tolerance of a height or a position in px: a path coordinate is rounded to three decimals.
const TOL = 0.001;
const WINDOW_SECONDS = 1200;
const WINDOW_BEFORE_END = 1800;
// Seconds after the start of the window: B and C hold a sample at each, A only at the last two.
const CHOSEN = [90, 210, 330, 450, 120, 360];
const A = 'SR:GEN:SLOW', B = 'SR:GEN:SINE', C = 'SR:GEN:NORMAL';
const CSV_OF = { [A]: 'generated-slow.csv', [B]: 'generated-sine.csv', [C]: 'generated-normal.csv' };
const SPACING = { [A]: 60, [B]: 10, [C]: 10 };
const UNIT = 'V';
// The fixed range of L1: it does not hold zero, and the layers of the window run beyond both of its ends.
const RANGE = [5, 20];
// The window of the means of L5, that of the History link of the Operations page, and the samples the Trend asks for.
const MEAN_WINDOW_SECONDS = 86400;
const MEAN_WINDOW_BEFORE_END = 600;
const TARGET_SAMPLES = 700;
const MEAN_STAMPS = 6;
const LOAD_BOUND_MS = 60000;
const CONTROL_BOUND_MS = 45000;
const CARD_BOUND_MS = 5000;
// A label of the value axis stands this many px below its grid line, and writes a negative value with the minus sign.
const LABEL_BELOW = 4;
const MINUS_SIGN = String.fromCharCode(0x2212);
const AXIS_VALUE = new RegExp('^[' + MINUS_SIGN + '-]?\\d+(\\.\\d+)?$');
// The files a mutated copy changes, as the appliance serves them: [name, application, path].
const SERVED = [['draw.js', 'retrieval', '/ui/comm/js/aa/chart/draw.js'], ['series.js', 'retrieval', '/ui/comm/js/aa/chart/series.js'],
    ['widget.js', 'retrieval', '/ui/comm/js/aa/chart/widget.js'], ['viewer.js', 'retrieval', '/ui/viewer/viewer.js']];
// The copy of the card text that mgmt serves, which L4 reads; it must be the one retrieval serves.
const SERVED_TWICE = ['widget.js', 'mgmt', '/ui/comm/js/aa/chart/widget.js'];
const NO_PANEL = { stack: [], lines: [], grid: [], labels: [] };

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

/** The values a signal of the CSV rows arrives with and leaves with at a second, a step line holding each value. */
function sidesOf(rows, spacing, secs) {
    const at = rows.get(secs);
    if (at !== undefined) return { arriving: rows.get(secs - spacing), leaving: at };
    const held = rows.get(secs - (secs % spacing));
    return { arriving: held, leaving: held };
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
const iso = (secs) => new Date(secs * 1000).toISOString();

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const info = await (await fetch(MGMT + '/bpl/getApplianceInfo')).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const mgmtRoot = MGMT.replace(/\/bpl\/?$/, '');
    const analyzer = retrieval + '/ui/viewer/archViewer.html';
    const end = Number(fs.readFileSync(path.join(OUT, 'window-end.txt'), 'utf8').trim());
    const start = end - WINDOW_BEFORE_END;
    const rows = Object.fromEntries(Object.keys(CSV_OF).map((name) => [name, rowsOf(name)]));
    const hashOf = async (application, file) => crypto.createHash('sha256').update(Buffer.from(await (await fetch((application === 'mgmt' ? mgmtRoot : retrieval) + file)).arrayBuffer())).digest('hex');
    const served = {};
    for (const [name, application, file] of SERVED) served[name] = await hashOf(application, file);
    const servedTwice = await hashOf(SERVED_TWICE[1], SERVED_TWICE[2]);
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version(), window: { from: iso(start), to: iso(start + WINDOW_SECONDS) }, tolerance: TOL, served };
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const loaded = () => { const message = document.getElementById('message'); return Boolean(message) && /signals? retrieved\.|could not be read/.test(message.textContent); };
    const pvQuery = (names) => names.map((pv) => 'pv=' + encodeURIComponent(pv)).join('&');
    // Opens an address of the Analyzer and waits for the message of the retrieval; a bound reached is left to the check, which reads the message.
    const openAddress = async (address) => {
        await page.goto(address);
        await page.waitForFunction(loaded, null, { timeout: LOAD_BOUND_MS }).catch(() => {});
        await page.waitForTimeout(500);
    };
    const open = (names, extra) => openAddress(analyzer + '?' + pvQuery(names) + '&from=' + iso(start) + '&to=' + iso(start + WINDOW_SECONDS) + '&interval=raw' + (extra || ''));
    /** What the Trend shows: the message, the address, the notes, and of each panel its paths, grid lines and labels. */
    const read = () => page.evaluate(() => {
        const numbers = (element, names) => names.map((name) => Number(element.getAttribute(name)));
        return {
            message: (document.getElementById('message') || { textContent: '' }).textContent,
            search: location.search,
            notes: [...document.querySelectorAll('#trend-chart .chart-note')].map((note) => note.textContent),
            panels: [...document.querySelectorAll('#trend-chart svg[data-chart-canvas]')].map((svg) => ({
                stack: [...svg.querySelectorAll('path.stack')].map((item) => item.getAttribute('d')),
                lines: [...svg.querySelectorAll('path.line')].map((item) => item.getAttribute('d')),
                grid: [...svg.querySelectorAll('line.grid')].map((line) => numbers(line, ['x1', 'x2', 'y1', 'y2'])).filter((line) => line[2] === line[3]),
                labels: [...svg.querySelectorAll('text.axis')].map((text) => ({ x: Number(text.getAttribute('x')), y: Number(text.getAttribute('y')), text: text.textContent })),
            })),
        };
    });
    /** The geometry of a panel over a window: the position of a second, the left value axis and the heights of the outer grid lines. */
    const geometryOf = (panel, from, seconds) => {
        if (!panel || !panel.grid.length) return null;
        const left = panel.grid[0][0], right = panel.grid[0][1];
        const ticks = panel.labels.filter((label) => AXIS_VALUE.test(label.text) && label.x < left)
            .map((label) => ({ value: Number(label.text.replace(MINUS_SIGN, '-')), y: label.y - LABEL_BELOW })).sort((a, b) => a.value - b.value);
        if (ticks.length < 2) return null;
        const low = ticks[0], high = ticks[ticks.length - 1];
        const lines = panel.grid.map((line) => line[2]);
        return { ticks, x: (secs) => left + (secs - from) * (right - left) / seconds, y: (value) => low.y + (value - low.value) * (high.y - low.y) / (high.value - low.value),
            lowest: Math.max(...lines), highest: Math.min(...lines) };
    };
    /** The differences of consecutive labels of an axis, in value and in px; equally spaced labels give one step. */
    const stepsOf = (ticks) => ticks.slice(1).map((tick, index) => ({ value: tick.value - ticks[index].value, y: tick.y - ticks[index].y }));
    const evenly = (steps) => steps.length > 1 && steps.every((step) => near(step.value, steps[0].value) && near(step.y, steps[0].y));
    /** What differs between the layers of a panel and the expected ones, as { faults, missing }: faults holds the observed
        differences and missing what could not be read. expected(time, y) answers, bottom first, the low and the top heights of each layer. */
    const layerFaults = (panel, names, geometry, times, expected) => {
        if (panel.stack.length !== names.length) return { faults: ['layers read ' + panel.stack.length + ', expected ' + names.length], missing: [] };
        const vertices = panel.stack.map(verticesOf);
        if (vertices.some((list) => list === null)) return { faults: [], missing: ['a layer holds a command other than M, L and Z, so its heights are not read'] };
        const faults = [];
        for (const time of times) {
            expected(time, geometry.y).forEach((layer, k) => {
                const readHere = vertices[k].filter((vertex) => near(vertex[0], geometry.x(time))).map((vertex) => vertex[1]);
                const wanted = layer.low.concat(layer.top);
                if (!sameHeights(readHere, wanted)) faults.push('layer ' + (k + 1) + ' (' + names[k] + ') at ' + iso(time) + ': expected ' + shown(wanted) + ', read ' + shown(readHere));
            });
        }
        return { faults, missing: [] };
    };
    /** The layers of sides(name, time), which answers the value a signal arrives with and leaves with: each layer from the sums below it to those with it. */
    const stackOf = (names, sides) => (time, y) => {
        let arriving = 0, leaving = 0;
        return names.map((name) => {
            const side = sides(name, time);
            const low = [y(arriving), y(leaving)];
            arriving += side.arriving; leaving += side.leaving;
            return { low, top: [y(arriving), y(leaving)] };
        });
    };
    const heldRows = stackOf([A, B, C], (name, time) => sidesOf(rows[name], SPACING[name], time));
    const chosenTimes = CHOSEN.map((seconds) => start + seconds);
    /** The stacked drawing of the window of 20 minutes against the held sums of the CSV rows, as { faults, missing, geometry }. */
    const windowFaults = (state) => {
        const missing = state.message === '3 signals retrieved.' ? [] : ['message: ' + state.message];
        const panel = state.panels[0] || NO_PANEL;
        const geometry = geometryOf(panel, start, WINDOW_SECONDS);
        if (!geometry) return { faults: [], missing: missing.concat(['no axis with two labelled values was read']), geometry: null };
        const layers = layerFaults(panel, [A, B, C], geometry, chosenTimes, heldRows);
        return { faults: layers.faults, missing: missing.concat(layers.missing), geometry };
    };
    /** Records a check: Failed when a difference was observed, Incomplete when only evidence is missing, Passed otherwise. */
    const settle = (check, faults, missing, passed) => record(check, faults.length ? 'Failed' : missing.length ? 'Incomplete' : 'Passed', faults.length || missing.length ? faults.concat(missing) : [passed]);
    /** Whether the samples of the three signals in the window of 20 minutes are the CSV rows, the source of the heights of L1 and L2. */
    const storeHoldsRows = async () => {
        for (const name of [A, B, C]) {
            const answer = await (await fetch(retrieval + '/data/getData.json?pv=' + encodeURIComponent(name) + '&from=' + iso(start) + '&to=' + iso(start + WINDOW_SECONDS))).json();
            const events = (answer[0] ? answer[0].data : []).filter((event) => event.secs >= start && event.secs <= start + WINDOW_SECONDS);
            const written = [...rows[name]].filter((row) => row[0] >= start && row[0] <= start + WINDOW_SECONDS);
            if (events.length !== written.length || !events.every((event, index) => event.secs === written[index][0] && event.nanos === 0 && event.val === written[index][1])) return false;
        }
        return true;
    };
    /** Waits for a control to be shown and clicks it; false when it is not shown within the bound. */
    const clickShown = async (locator) => {
        const seen = await locator.waitFor({ state: 'visible', timeout: CONTROL_BOUND_MS }).then(() => true).catch(() => false);
        if (seen) await locator.click();
        return seen;
    };
    /** The text of the row Line of the card of the chart options once the card is shown; null when no card is shown within the bound. */
    const lineOfCard = async () => {
        const card = page.locator('#infoCard');
        if (!(await card.waitFor({ state: 'visible', timeout: CARD_BOUND_MS }).then(() => true).catch(() => false))) return null;
        return card.evaluate((element) => {
            const term = [...element.querySelectorAll('dt')].find((item) => item.textContent.trim() === 'Line');
            return term && term.nextElementSibling ? term.nextElementSibling.textContent.trim() : '';
        });
    };
    const optionsCard = { name: /^About Chart options/ };

    const checks = {
        L1: async () => {
            await open([A, B, C], '&stack=true&axisMin%5B' + UNIT + '%5D=' + RANGE[0] + '&axisMax%5B' + UNIT + '%5D=' + RANGE[1]);
            const { faults, missing, geometry } = windowFaults(await read());
            if (geometry) {
                const ticks = geometry.ticks, low = ticks[0], high = ticks[ticks.length - 1];
                if (low.value !== RANGE[0] || !near(low.y, geometry.lowest)) faults.push('the lowest label is ' + low.value + ' at ' + low.y.toFixed(3) + ' px, expected ' + RANGE[0] + ' on the lowest grid line at ' + geometry.lowest.toFixed(3) + ' px');
                if (high.value !== RANGE[1] || !near(high.y, geometry.highest)) faults.push('the highest label is ' + high.value + ' at ' + high.y.toFixed(3) + ' px, expected ' + RANGE[1] + ' on the highest grid line at ' + geometry.highest.toFixed(3) + ' px');
            }
            await open([A, B, C], '&stack=true');
            const control = geometryOf((await read()).panels[0], start, WINDOW_SECONDS);
            if (!control || !(control.y(0) <= control.lowest + TOL && control.y(0) >= control.highest - TOL)) missing.push('the control without a range reads ' + (control ? control.ticks.map((tick) => tick.value).join(', ') : 'no axis') + ', expected an axis that holds zero');
            settle('L1', faults, missing, 'the axis runs from ' + RANGE[0] + ' to ' + RANGE[1] + ' and the three layers hold the held sums on it at the ' + CHOSEN.length + ' chosen times; the control holds zero');
        },
        L2: async () => {
            const faults = [], missing = [];
            const isNote = (text) => new RegExp('\\b' + UNIT + '\\b').test(text) && /linear/i.test(text);
            for (const [label, extra] of [['axisScale[V]=log', '&axisScale%5BV%5D=log'], ['axisScale[V]=symlog', '&axisScale%5BV%5D=symlog'], ['axisScale[V]=sqrt', '&axisScale%5BV%5D=sqrt'], ['yscale=log', '&yscale=log']]) {
                await open([A, B, C], '&stack=true' + extra);
                const state = await read();
                const drawn = windowFaults(state);
                faults.push(...drawn.faults.map((line) => label + ': ' + line));
                missing.push(...drawn.missing.map((line) => label + ': ' + line));
                if (drawn.geometry && !evenly(stepsOf(drawn.geometry.ticks))) faults.push(label + ': the labels or their grid lines are not equally spaced: ' + JSON.stringify(stepsOf(drawn.geometry.ticks)));
                if (state.notes.filter(isNote).length !== 1) faults.push(label + ': notes read ' + JSON.stringify(state.notes));
            }
            await open([A, B, C], '&stack=true&axisScale%5BV%5D=linear');
            const linear = await read();
            if (linear.notes.some((text) => /linear/i.test(text))) faults.push('axisScale[V]=linear: a note is shown: ' + JSON.stringify(linear.notes));
            await open([A, B, C], '&yscale=log');
            const plain = geometryOf((await read()).panels[0], start, WINDOW_SECONDS);
            if (!plain || evenly(stepsOf(plain.ticks))) missing.push('the control yscale=log without the stack draws ' + (plain ? 'equally spaced labels ' + plain.ticks.map((tick) => tick.value).join(', ') : 'no axis') + ', so the scale asked for has no effect on this data');
            settle('L2', faults, missing, 'with each of four scales that are not linear the stacked axis is linear, the layers hold the held sums and one note names ' + UNIT + ' and linear; linear shows no note');
        },
        L3: async () => {
            await open([A, B, C], '&stack=true');
            const faults = [], missing = [];
            if (!(await clickShown(page.getByRole('tab', { name: 'Options', exact: true })))) faults.push('the tab Options is not shown');
            else if (!(await clickShown(page.getByRole('button', optionsCard)))) faults.push('the button About Chart options is not shown in the tab Options');
            else {
                const line = await lineOfCard();
                const sentences = (line || '').split(/(?<=\.)\s+/).filter((sentence) => /Stacked areas/.test(sentence));
                if (line === null) missing.push('no card is shown after the click');
                else if (sentences.length !== 1 || !/Smooth/.test(sentences[0]) || !/Straight/.test(sentences[0])) faults.push('the row Line reads: ' + line);
            }
            settle('L3', faults, missing, 'on the Analyzer the row Line of the card holds one sentence on Stacked areas, which names Smooth and Straight');
        },
        L4: async () => {
            await page.goto(mgmtRoot + '/ui/operations.html');
            const faults = [], missing = [];
            if (!(await clickShown(page.locator('#ops-load-optionsToggle')))) faults.push('the control Options of the chart Load of the host is not shown');
            else if (!(await clickShown(page.locator('#ops-load-tabChart')))) faults.push('the tab Chart is not shown after Options');
            else if (!(await clickShown(page.locator('#ops-load-panelChart').getByRole('button', optionsCard)))) faults.push('the button About Chart options is not shown in the tab Chart');
            else {
                const line = await lineOfCard();
                if (line === null) missing.push('no card is shown after the click');
                else {
                    if (!/Smooth/.test(line)) missing.push('the row read does not name Smooth, so it is not the row Line of the design: ' + line);
                    if (/Stacked/i.test(line)) faults.push('the row Line reads: ' + line);
                }
            }
            settle('L4', faults, missing, 'on the chart Load of the host the row Line of the card names Smooth and holds no word Stacked');
        },
        L5: async () => {
            const to = end - MEAN_WINDOW_BEFORE_END, from = to - MEAN_WINDOW_SECONDS;
            const names = [A, B, C];
            const operator = 'meanSample_' + Math.ceil(MEAN_WINDOW_SECONDS / TARGET_SAMPLES);
            const requests = [];
            const listener = (request) => { if (/\/data\/getData\.json\?/.test(request.url())) requests.push(request.url()); };
            page.on('request', listener);
            await openAddress(analyzer + '?' + pvQuery(names) + '&from=' + iso(from) + '&to=' + iso(to) + '&stack=true');
            page.off('request', listener);
            const state = await read();
            const faults = [];
            const missing = state.message === '3 signals retrieved.' ? [] : ['message: ' + state.message];
            const asked = requests.map((url) => new URL(url).searchParams.get('pv'));
            if (asked.length !== names.length || !names.every((name) => asked.includes(operator + '(' + name + ')'))) faults.push('the page requested ' + JSON.stringify(asked) + ', expected ' + operator + ' of each signal');
            // The events of each signal as retrieval answers this driver for the request of the page: a map from the time to the mean.
            const events = {};
            for (const name of names) {
                const url = requests.find((candidate) => String(new URL(candidate).searchParams.get('pv')).endsWith('(' + name + ')'));
                const answer = url ? await (await fetch(url)).json() : [];
                events[name] = new Map(((answer[0] && answer[0].data) || []).map((event) => [event.secs + event.nanos / 1e9, event.val]));
            }
            const before = (name, time) => { let found; for (const [stamp, value] of events[name]) { if (stamp >= time) break; found = value; } return found; };
            const common = [...events[A].keys()].filter((time) => time >= from + MEAN_WINDOW_SECONDS / 3 && time <= to - MEAN_WINDOW_SECONDS / 3 && names.every((name) => events[name].has(time) && before(name, time) !== undefined));
            const panel = state.panels[0] || NO_PANEL;
            const geometry = geometryOf(panel, from, MEAN_WINDOW_SECONDS);
            if (common.length < MEAN_STAMPS || !geometry) {
                missing.push('stamps that the three answers share in the middle third of the window: ' + common.length + ', needed ' + MEAN_STAMPS + '; axis read: ' + Boolean(geometry));
            } else {
                const stamps = Array.from({ length: MEAN_STAMPS }, (_, k) => common[Math.floor(k * common.length / MEAN_STAMPS)]);
                const layers = layerFaults(panel, names, geometry, stamps, stackOf(names, (name, time) => ({ arriving: before(name, time), leaving: events[name].get(time) })));
                faults.push(...layers.faults);
                missing.push(...layers.missing);
            }
            settle('L5', faults, missing, 'the page requests ' + operator + ' of the three signals, and the three layers hold the held sums of the answered means at ' + MEAN_STAMPS + ' stamps');
        },
    };

    const rowsInStore = await storeHoldsRows();
    for (const name of ALL_CHECKS) {
        if (!WANTED.includes(name)) continue;
        if ((name === 'L1' || name === 'L2') && !rowsInStore) { record(name, 'Incomplete', ['the samples of the store are not the CSV rows']); continue; }
        if (name === 'L4' && servedTwice !== served['widget.js']) { record(name, 'Incomplete', ['mgmt serves widget.js ' + servedTwice + ', retrieval ' + served['widget.js']]); continue; }
        try {
            await checks[name]();
        } catch (error) {
            record(name, 'Incomplete', ['the check stopped: ' + String(error && error.message || error).split('\n')[0].slice(0, 400)]);
        }
    }
    await browser.close();
    const failed = results.filter((result) => result.verdict === 'Failed').length;
    const incomplete = results.filter((result) => result.verdict === 'Incomplete').length;
    const verdict = failed || pageErrors.length ? 'Failed' : incomplete ? 'Incomplete' : 'Passed';
    meta.ended = new Date().toISOString();
    fs.writeFileSync(path.join(OUT, 'limits-results.json'), JSON.stringify({ meta, results, pageErrors, verdict }, null, 1));
    for (const [name] of SERVED) console.log('served ' + name + ' ' + served[name]);
    for (const message of pageErrors) console.log('page error: ' + message);
    console.log('declared ' + WANTED.length + ', ran ' + results.length + ', failed ' + failed + ', incomplete ' + incomplete + ', page errors ' + pageErrors.length);
    console.log('VERDICT ' + verdict);
    process.exit(verdict === 'Failed' ? 1 : incomplete ? 3 : 0);
})().catch((error) => { console.error('limits.cjs: ' + (error && error.stack || error)); process.exit(3); });
