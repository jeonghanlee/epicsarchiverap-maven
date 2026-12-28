/* Browser contract of the readouts of a stacked drawing of the Trend (checks R1 to R7, listed in the README of
   scripts/ui-contracts/regress): the tooltip, the values of the legend, the cursor table, the table Visible range and
   the Y projection, each against the own values of the signals, and with a fixed range of a unit against those of its
   values inside the range. One appliance of scripts/ui-appliance.sh whose LTS
   store holds the history that command.sh wrote; command.sh runs this file when TREND_DRIVER names it. The expected
   values are computed from the CSV rows of that history.
   Environment: AA_MGMT_URL, AA_RUN_DIR, PLAYWRIGHT_CORE, CHROME_PATH; READOUT_CHECKS names the checks to run (default all).
   A check is Failed when a difference from its expected value was seen or a readout that the address asks for is not
   shown within its bound, and Incomplete when only evidence is missing (an axis that is not read). The message of the
   page is written beside such a result and decides nothing by itself.
   Output: AA_RUN_DIR/stacked-trend/readouts-results.json and one line for each check. Exit status: 0 all passed and no
   page reported an error, 1 a check failed or a page reported an error, 3 neither and one check is incomplete. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const MGMT = process.env.AA_MGMT_URL;
const OUT = path.join(process.env.AA_RUN_DIR, 'stacked-trend');
const ALL_CHECKS = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'];
const WANTED = (process.env.READOUT_CHECKS || ALL_CHECKS.join(' ')).split(/\s+/).filter(Boolean);
// The tolerance of a position in px, and of a value at the edge of a bar of the Y projection.
const TOL = 0.001;
const EDGE = 1e-9;
// Two shown numbers below this are equal: the mean of a sine over whole periods is rounding residue.
const ZERO = 1e-9;
const WINDOW_SECONDS = 1200;
const WINDOW_BEFORE_END = 1800;
// Seconds after the start of the window at which every signal holds a sample, and how far behind them the pointer is put.
const TIMES = [240, 480];
const POINTER_AFTER = 2;
const A = 'SR:GEN:SLOW', B = 'SR:GEN:SINE', C = 'SR:GEN:NORMAL', D = 'SR:GEN:BASIS:01';
const NAMES = [A, B, C, D];
const CSV_OF = { [A]: 'generated-slow.csv', [B]: 'generated-sine.csv', [C]: 'generated-normal.csv', [D]: 'generated-basis-1.csv' };
const UNIT_OF = { [A]: 'V', [B]: 'V', [C]: 'V', [D]: 'mm' };
// The fixed range of R7: of the unit V one signal lies inside it, one outside it, and one holds a sample below it.
const RANGE = [5, 20];
const RANGE_UNIT = 'V';
const BARS = '#trend-chart svg[data-chart-canvas] rect.proj';
const LEGEND_COLUMNS = { Min: 'min', Max: 'max', Mean: 'mean', Median: 'median', 'Std dev': 'std', Last: 'last', Samples: 'count' };
const TABLE_COLUMNS = { Samples: 'count', Min: 'min', Mean: 'mean', Median: 'median', Max: 'max', 'Std dev': 'std' };
const LOAD_BOUND_MS = 60000;
const READOUT_BOUND_MS = 15000;
// A label of the value axis stands this many px below its grid line, and writes a negative value with the minus sign.
const LABEL_BELOW = 4;
const MINUS_SIGN = String.fromCharCode(0x2212);
const AXIS_VALUE = new RegExp('^[' + MINUS_SIGN + '-]?\\d+(\\.\\d+)?$');
// The files a mutated copy changes, as the appliance serves them: [name, application, path].
const SERVED = [['draw.js', 'retrieval', '/ui/comm/js/aa/chart/draw.js'], ['projection.js', 'retrieval', '/ui/comm/js/aa/chart/projection.js'],
    ['cursors.js', 'retrieval', '/ui/comm/js/aa/chart/cursors.js'], ['statistics.js', 'retrieval', '/ui/comm/js/aa/chart/statistics.js']];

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

/** The statistics of a list of values: the standard deviation is that of a sample, the median the middle value or the mean of the two middle ones. */
function statisticsOf(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    const count = values.length, half = count >> 1;
    const mean = values.reduce((sum, value) => sum + value, 0) / count;
    return { count, min: sorted[0], max: sorted[count - 1], mean, last: values[count - 1],
        median: count % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2,
        std: count > 1 ? Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (count - 1)) : 0 };
}

/** A shown number as { value, half }, half being half a unit of its last shown digit; null when the text is not a number. */
function shownNumber(text) {
    const match = /^(-?\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(text).trim().replace(MINUS_SIGN, '-'));
    if (!match) return null;
    return { value: Number(match[0]), half: 0.5 * 10 ** (Number(match[3] || 0) - (match[2] || '').length) };
}
/** Whether a shown number is the expected one, rounded as the page rounds it. */
function agrees(text, expected) {
    const number = shownNumber(text);
    if (!number) return false;
    return Math.abs(number.value - expected) <= number.half * (1 + 1e-9) || (Math.abs(number.value) < ZERO && Math.abs(expected) < ZERO);
}

const near = (a, b) => Math.abs(a - b) <= TOL;
const iso = (secs) => new Date(secs * 1000).toISOString();
const clock = (secs) => iso(secs).slice(0, 19).replace('T', ' ');

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const info = await (await fetch(MGMT + '/bpl/getApplianceInfo')).json();
    const retrieval = String(info.dataRetrievalURL).replace(/\/bpl\/?$/, '').replace(/\/$/, '');
    const mgmtRoot = MGMT.replace(/\/bpl\/?$/, '');
    const analyzer = retrieval + '/ui/viewer/archViewer.html';
    const end = Number(fs.readFileSync(path.join(OUT, 'window-end.txt'), 'utf8').trim());
    const start = end - WINDOW_BEFORE_END;
    const rows = Object.fromEntries(NAMES.map((name) => [name, rowsOf(name)]));
    // The samples of each signal in the window, both ends included, and their statistics.
    const inWindow = Object.fromEntries(NAMES.map((name) => [name, [...rows[name]].filter((row) => row[0] >= start && row[0] <= start + WINDOW_SECONDS).map((row) => row[1])]));
    const expectedStatistics = Object.fromEntries(NAMES.map((name) => [name, statisticsOf(inWindow[name])]));
    const served = {};
    for (const [name, application, file] of SERVED) {
        const body = Buffer.from(await (await fetch((application === 'mgmt' ? mgmtRoot : retrieval) + file)).arrayBuffer());
        served[name] = crypto.createHash('sha256').update(body).digest('hex');
    }
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
    const meta = { analyzer, started: new Date().toISOString(), chromium: browser.version(), window: { from: iso(start), to: iso(start + WINDOW_SECONDS) }, served };
    // The page writes its times in the zone of the browser, which is set here so that the expected times are those of UTC.
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, timezoneId: 'UTC' });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const loaded = () => { const message = document.getElementById('message'); return Boolean(message) && /signals? retrieved\.|could not be read/.test(message.textContent); };
    // Opens the four signals stacked and waits for the message of the retrieval; a bound reached is left to the check.
    const open = async (extra) => {
        await page.goto(analyzer + '?' + NAMES.map((pv) => 'pv=' + encodeURIComponent(pv)).join('&') + '&from=' + iso(start) + '&to=' + iso(start + WINDOW_SECONDS) + '&interval=raw&stack=true' + (extra || ''));
        await page.waitForFunction(loaded, null, { timeout: LOAD_BOUND_MS }).catch(() => {});
        await page.waitForTimeout(500);
    };
    const messageOf = () => page.evaluate(() => (document.getElementById('message') || { textContent: '' }).textContent);
    /** The message of the page when it is not the one that ends a retrieval of the four signals: an explanation beside a result, not a result. */
    const messageNote = (message) => (message === NAMES.length + ' signals retrieved.' ? [] : ['the page shows the message: ' + message]);
    /** Records a check: Failed when a difference was seen, Incomplete when only evidence is missing, Passed otherwise; the notes are written beside a result that is not Passed. */
    const settle = (check, faults, missing, passed, notes) => record(check, faults.length ? 'Failed' : missing.length ? 'Incomplete' : 'Passed', faults.length || missing.length ? faults.concat(missing, notes || []) : [passed]);
    /** Waits for a readout to be shown; false when it is not shown within the bound. */
    const isShown = (selector) => page.locator(selector).first().waitFor({ state: 'visible', timeout: READOUT_BOUND_MS }).then(() => true).catch(() => false);
    /** The cells of the rows of a table, the header row first. */
    const cellsOf = (selector) => page.locator(selector).first().evaluate((table) => [...table.querySelectorAll('tr')].map((row) => [...row.children].map((cell) => cell.textContent.trim())));
    /** The faults of a table of statistics: every signal one row, and under each named column the statistic of its values
        (statistics, by default those of every sample of the window). Of a signal without a value only the count is compared. */
    const statisticsFaults = (cells, columns, nameOf, statistics = expectedStatistics) => {
        const faults = [];
        const header = cells[0] || [];
        for (const title of Object.keys(columns)) if (!header.includes(title)) faults.push('no column ' + title + ' in ' + JSON.stringify(header));
        for (const name of NAMES) {
            const row = cells.slice(1).filter((cell) => nameOf(cell[0]) === name);
            if (row.length !== 1) { faults.push(name + ': rows read ' + row.length); continue; }
            for (const [title, key] of Object.entries(columns)) {
                const text = row[0][header.indexOf(title)];
                const expected = statistics[name][key];
                if (text === undefined || (statistics[name].count === 0 && key !== 'count')) continue;
                if (key === 'count' ? Number(text) !== expected : !agrees(text, expected)) faults.push(name + ' ' + title + ': expected ' + expected + ', read ' + text);
            }
        }
        return faults;
    };
    /** The plot of the first panel: its left and right edge, the heights of its outer grid lines, and its two value axes by their labels. */
    const plotOf = () => page.evaluate(({ below, minus }) => {
        const svg = document.querySelector('#trend-chart svg[data-chart-canvas]');
        if (!svg) return null;
        const number = (element, name) => Number(element.getAttribute(name));
        const grid = [...svg.querySelectorAll('line.grid')].filter((line) => line.getAttribute('y1') === line.getAttribute('y2'));
        if (!grid.length) return null;
        const left = number(grid[0], 'x1'), right = number(grid[0], 'x2');
        const heights = grid.map((line) => number(line, 'y1'));
        const labels = [...svg.querySelectorAll('text.axis')].map((text) => ({ x: number(text, 'x'), y: number(text, 'y') - below, text: text.textContent.replace(minus, '-') }));
        return { left, right, top: Math.min(...heights), bottom: Math.max(...heights), labels };
    }, { below: LABEL_BELOW, minus: MINUS_SIGN });
    /** The value axis of a unit of a plot as { y, value }, from its lowest and its highest label; null without two labels. */
    const axisOf = (plot, unit) => {
        const ticks = plot.labels.filter((label) => AXIS_VALUE.test(label.text) && (unit === 'mm' ? label.x > plot.right : label.x < plot.left))
            .map((label) => ({ value: Number(label.text), y: label.y })).sort((a, b) => a.value - b.value);
        if (ticks.length < 2) return null;
        const low = ticks[0], high = ticks[ticks.length - 1];
        const slope = (high.y - low.y) / (high.value - low.value);
        return { y: (value) => low.y + (value - low.value) * slope, value: (y) => low.value + (y - low.y) / slope };
    };

    /** What differs between the Y projection of the page and the histogram of valuesOf (the values of each signal), as { faults, missing }. */
    const projectionFaults = async (valuesOf) => {
        const faults = [], missing = [];
        const plot = await plotOf();
        const drawn = await page.evaluate(() => {
            const svg = document.querySelector('#trend-chart svg[data-chart-canvas]');
            const number = (element, name) => Number(element.getAttribute(name));
            return {
                bars: [...svg.querySelectorAll('rect.proj')].map((bar) => ({ y: number(bar, 'y'), width: number(bar, 'width'), color: bar.style.fill })),
                means: [...svg.querySelectorAll('line.proj-mean')].map((line) => ({ y: number(line, 'y1'), color: line.style.stroke })),
                colors: [...document.querySelectorAll('#statistics table[aria-label="Statistics"] tr')].slice(1).map((row) => [row.cells[0].textContent.trim(), (row.cells[0].querySelector('.swatch') || { style: {} }).style.background]),
            };
        });
        const colorOf = new Map(drawn.colors);
        for (const unit of [...new Set(Object.values(UNIT_OF))]) {
            const members = NAMES.filter((name) => UNIT_OF[name] === unit);
            const axis = plot ? axisOf(plot, unit) : null;
            if (!axis) { missing.push(unit + ': no axis with two labelled values was read'); continue; }
            if (members.some((name) => !colorOf.get(name))) { missing.push(unit + ': the color of a signal was not read'); continue; }
            // The bins of a unit are equally high, so the least distance between the tops of two of its bars is the height of a bin.
            const tops = [...new Set(drawn.bars.filter((bar) => members.some((name) => colorOf.get(name) === bar.color)).map((bar) => bar.y))].sort((a, b) => a - b);
            const bin = Math.min(...tops.slice(1).map((top, index) => top - tops[index]));
            if (!(bin > 0 && Number.isFinite(bin))) { missing.push(unit + ': the height of a bin was not read from ' + tops.length + ' bars'); continue; }
            for (const name of members) {
                const values = valuesOf[name];
                // Of each bar its value interval and the least and the most samples it can hold, a sample at an edge counting on either side.
                const bars = drawn.bars.filter((bar) => bar.color === colorOf.get(name)).map((bar) => {
                    const low = axis.value(bar.y + bin), high = axis.value(bar.y);
                    return { low, high, width: bar.width, least: values.filter((value) => value >= low + EDGE && value < high - EDGE).length, most: values.filter((value) => value >= low - EDGE && value <= high + EDGE).length };
                });
                const mean = drawn.means.filter((line) => line.color === colorOf.get(name));
                if (!values.length) {
                    if (bars.length || mean.length) faults.push(name + ': ' + bars.length + ' bars and ' + mean.length + ' mean lines for a signal without a sample');
                    continue;
                }
                if (!bars.length) { faults.push(name + ': no bar'); continue; }
                const outside = values.filter((value) => !bars.some((bar) => value >= bar.low - EDGE && value <= bar.high + EDGE));
                if (outside.length) faults.push(name + ': ' + outside.length + ' of ' + values.length + ' samples lie in no bar, the first ' + outside[0]);
                const fullest = bars.reduce((best, bar) => (bar.width > best.width ? bar : best));
                for (const bar of bars) {
                    let fits = false;
                    for (let count = bar.least; count <= bar.most && !fits; count += 1) {
                        for (let top = Math.max(1, fullest.least); top <= fullest.most && !fits; top += 1) fits = Math.abs(bar.width / fullest.width - count / top) <= 1e-6;
                    }
                    if (!fits) faults.push(name + ': the bar from ' + bar.low.toFixed(4) + ' to ' + bar.high.toFixed(4) + ' is ' + (bar.width / fullest.width).toFixed(4) + ' of the fullest, expected ' + bar.least + ' to ' + bar.most + ' samples of ' + fullest.least + ' to ' + fullest.most);
                }
                const expectedMean = axis.y(statisticsOf(values).mean);
                if (mean.length !== 1 || !near(mean[0].y, expectedMean)) faults.push(name + ': the mean line expected at ' + expectedMean.toFixed(3) + ' px, read ' + JSON.stringify(mean.map((line) => line.y)));
            }
        }
        return { faults, missing };
    };

    const checks = {
        R1: async () => {
            const faults = [];
            for (const name of NAMES) {
                const answer = await (await fetch(retrieval + '/data/getData.json?pv=' + encodeURIComponent(name) + '&from=' + iso(start) + '&to=' + iso(start + WINDOW_SECONDS))).json();
                const events = (answer[0] ? answer[0].data : []).filter((event) => event.secs >= start && event.secs <= start + WINDOW_SECONDS);
                const written = [...rows[name]].filter((row) => row[0] >= start && row[0] <= start + WINDOW_SECONDS);
                const equal = events.length === written.length && events.every((event, index) => event.secs === written[index][0] && event.nanos === 0 && event.val === written[index][1]);
                if (!equal) faults.push(name + ': retrieval answers ' + events.length + ' samples, the CSV file holds ' + written.length + ', or a time or a value differs');
            }
            record('R1', faults.length ? 'Incomplete' : 'Passed', faults.length ? faults : ['the samples of the four signals in the window equal the CSV rows']);
            return faults.length === 0;
        },
        R2: async () => {
            await open('');
            const faults = [];
            const notes = messageNote(await messageOf());
            const plot = await plotOf();
            if (!plot) { settle('R2', faults, ['no plot was read'], '', notes); return; }
            for (const seconds of TIMES) {
                const label = 'at ' + seconds + ' s';
                const pointer = await page.evaluate(({ plot, share }) => {
                    const svg = document.querySelector('#trend-chart svg[data-chart-canvas]');
                    svg.scrollIntoView({ block: 'center' });
                    const point = svg.createSVGPoint();
                    point.x = plot.left + share * (plot.right - plot.left);
                    point.y = (plot.top + plot.bottom) / 2;
                    const screen = point.matrixTransform(svg.getScreenCTM());
                    return [screen.x, screen.y];
                }, { plot, share: (seconds + POINTER_AFTER) / WINDOW_SECONDS });
                await page.mouse.move(pointer[0], pointer[1]);
                if (!(await isShown('#trend-chart .canvas-tip'))) { faults.push(label + ': no tooltip is shown'); continue; }
                const lines = await page.locator('#trend-chart .canvas-tip').first().evaluate((tip) => [...tip.children].map((child) => child.textContent));
                const shownAt = Date.parse(String(lines[0]).replace(' ', 'T') + 'Z') / 1000;
                if (!(Math.abs(shownAt - (start + seconds + POINTER_AFTER)) <= 2)) faults.push(label + ': the tooltip names the time ' + lines[0] + ', expected within 2 s of ' + clock(start + seconds + POINTER_AFTER));
                for (const name of NAMES) {
                    const row = lines.slice(1).filter((line) => line.startsWith(name + '  '));
                    const expected = rows[name].get(start + seconds);
                    const parts = row.length === 1 ? row[0].slice(name.length).trim().split(' ') : [];
                    if (row.length !== 1 || !agrees(parts[0], expected) || parts[1] !== UNIT_OF[name]) faults.push(label + ': ' + name + ' expected ' + expected + ' ' + UNIT_OF[name] + ', read ' + JSON.stringify(row));
                }
                await page.mouse.move(0, 0);
            }
            settle('R2', faults, [], 'the tooltip shows the own value of each of the four signals at ' + TIMES.join(' s and at ') + ' s', notes);
        },
        R3: async () => {
            await open('&legend=table&legendStats=' + Object.values(LEGEND_COLUMNS).join(','));
            const notes = messageNote(await messageOf());
            const table = '#trend-chart table.legend-table';
            if (!(await isShown(table))) { settle('R3', ['the table of the legend is not shown'], [], '', notes); return; }
            // The first cell of a row of the legend holds the name and the unit of its signal.
            const faults = statisticsFaults(await cellsOf(table), LEGEND_COLUMNS, (text) => String(text).split(' ')[0]);
            settle('R3', faults, [], 'the table of the legend holds the seven statistics of the own values of each signal', notes);
        },
        R4: async () => {
            await open('&cursor1=' + iso(start + TIMES[0]) + '&cursor2=' + iso(start + TIMES[1]));
            const notes = messageNote(await messageOf());
            const table = '#trend-chart table[aria-label="Cursor readout"]';
            if (!(await isShown(table))) { settle('R4', ['the table of the cursors is not shown'], [], '', notes); return; }
            const cells = await cellsOf(table);
            const faults = [];
            for (const name of NAMES) {
                const row = cells.slice(1).filter((cell) => cell[0] === name);
                if (row.length !== 1) { faults.push(name + ': rows read ' + row.length); continue; }
                const values = TIMES.map((seconds) => rows[name].get(start + seconds));
                TIMES.forEach((seconds, index) => {
                    const match = /^(\S+) (\S+) at (.+)$/.exec(row[0][index + 1] || '');
                    if (!match || !agrees(match[1], values[index]) || match[2] !== UNIT_OF[name] || match[3] !== clock(start + seconds)) {
                        faults.push(name + ' cursor ' + (index + 1) + ': expected ' + values[index] + ' ' + UNIT_OF[name] + ' at ' + clock(start + seconds) + ', read ' + row[0][index + 1]);
                    }
                });
                const span = String(row[0][3] || '').split(' '), difference = String(row[0][4] || '').split(' ');
                if (!agrees(span[0], TIMES[1] - TIMES[0]) || span[1] !== 's') faults.push(name + ' time difference: expected ' + (TIMES[1] - TIMES[0]) + ' s, read ' + row[0][3]);
                if (!agrees(difference[0], values[1] - values[0]) || difference[1] !== UNIT_OF[name]) faults.push(name + ' value difference: expected ' + (values[1] - values[0]) + ' ' + UNIT_OF[name] + ', read ' + row[0][4]);
            }
            settle('R4', faults, [], 'each cursor reads the own value of each signal with its time, and the table their differences', notes);
        },
        R5: async () => {
            await open('');
            const notes = messageNote(await messageOf());
            const table = '#statistics table[aria-label="Statistics"]';
            if (!(await isShown(table))) { settle('R5', ['the table Visible range is not shown'], [], '', notes); return; }
            const cells = await cellsOf(table);
            const faults = statisticsFaults(cells, TABLE_COLUMNS, (text) => text);
            const unitAt = (cells[0] || []).indexOf('Unit');
            for (const row of cells.slice(1)) if (NAMES.includes(row[0]) && row[unitAt] !== UNIT_OF[row[0]]) faults.push(row[0] + ' Unit: expected ' + UNIT_OF[row[0]] + ', read ' + row[unitAt]);
            settle('R5', faults, [], 'the table Visible range holds the statistics of the own values of each signal', notes);
        },
        R6: async () => {
            await open('&yproj=1');
            const notes = messageNote(await messageOf());
            if (!(await isShown(BARS))) { settle('R6', ['no bar of the Y projection is shown'], [], '', notes); return; }
            const projection = await projectionFaults(inWindow);
            settle('R6', projection.faults, projection.missing, 'every sample of each signal is in a bar of the Y projection, each bar as wide as its share of the samples, and the mean line stands at the mean', notes);
        },
        R7: async () => {
            await open('&yproj=1&legend=table&legendStats=' + Object.values(LEGEND_COLUMNS).join(',') + '&axisMin%5B' + RANGE_UNIT + '%5D=' + RANGE[0] + '&axisMax%5B' + RANGE_UNIT + '%5D=' + RANGE[1]);
            const faults = [], missing = [];
            const notes = messageNote(await messageOf());
            const atEnd = NAMES.filter((name) => UNIT_OF[name] === RANGE_UNIT && inWindow[name].some((value) => RANGE.some((end) => Math.abs(value - end) <= EDGE)));
            if (atEnd.length) { settle('R7', faults, ['a sample of ' + atEnd.join(', ') + ' lies at an end of the range, where the book states no rule'], '', notes); return; }
            // The values the range leaves a signal: those of its unit from one end of the range to the other, and every value of another unit.
            const inside = Object.fromEntries(NAMES.map((name) => [name, UNIT_OF[name] === RANGE_UNIT ? inWindow[name].filter((value) => value >= RANGE[0] && value <= RANGE[1]) : inWindow[name]]));
            const statistics = Object.fromEntries(NAMES.map((name) => [name, statisticsOf(inside[name])]));
            const table = '#statistics table[aria-label="Statistics"]', legend = '#trend-chart table.legend-table';
            if (await isShown(table)) faults.push(...statisticsFaults(await cellsOf(table), TABLE_COLUMNS, (text) => text, statistics).map((line) => 'Visible range: ' + line));
            else faults.push('the table Visible range is not shown');
            if (await isShown(legend)) faults.push(...statisticsFaults(await cellsOf(legend), LEGEND_COLUMNS, (text) => String(text).split(' ')[0], statistics).map((line) => 'legend: ' + line));
            else faults.push('the table of the legend is not shown');
            if (await isShown(BARS)) {
                const projection = await projectionFaults(inside);
                faults.push(...projection.faults);
                missing.push(...projection.missing);
            } else faults.push('no bar of the Y projection is shown');
            settle('R7', faults, missing, 'with the range ' + RANGE.join(' to ') + ' of ' + RANGE_UNIT + ' the two tables and the Y projection count the samples inside it, and a signal without one has no bar', notes);
        },
    };

    let conditionMet = true;
    for (const name of ALL_CHECKS) {
        if (!WANTED.includes(name)) continue;
        if (name !== 'R1' && !conditionMet) { record(name, 'Incomplete', ['the samples of the store are not the CSV rows (R1)']); continue; }
        try {
            const outcome = await checks[name]();
            if (name === 'R1') conditionMet = outcome;
        } catch (error) {
            record(name, 'Incomplete', ['the check stopped: ' + String(error && error.message || error).split('\n')[0].slice(0, 400)]);
        }
    }
    await browser.close();
    const failed = results.filter((result) => result.verdict === 'Failed').length;
    const incomplete = results.filter((result) => result.verdict === 'Incomplete').length;
    const verdict = failed || pageErrors.length ? 'Failed' : incomplete ? 'Incomplete' : 'Passed';
    meta.ended = new Date().toISOString();
    fs.writeFileSync(path.join(OUT, 'readouts-results.json'), JSON.stringify({ meta, results, pageErrors, verdict }, null, 1));
    for (const [name] of SERVED) console.log('served ' + name + ' ' + served[name]);
    for (const message of pageErrors) console.log('page error: ' + message);
    console.log('declared ' + WANTED.length + ', ran ' + results.length + ', failed ' + failed + ', incomplete ' + incomplete + ', page errors ' + pageErrors.length);
    console.log('VERDICT ' + verdict);
    process.exit(verdict === 'Failed' ? 1 : incomplete ? 3 : 0);
})().catch((error) => { console.error('readouts.cjs: ' + (error && error.stack || error)); process.exit(3); });
