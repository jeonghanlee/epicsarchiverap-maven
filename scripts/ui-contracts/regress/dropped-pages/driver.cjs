/* Browser contract of the totals of dropped samples on the Operations page and on the System page of mgmt (checks D1
   to D4, listed in the README of scripts/ui-contracts/regress). One appliance of scripts/ui-appliance.sh in which
   command.sh archived DROPPED_PV_COUNT gated records with a sampling period of 10 s. The records post, and so drop
   samples, only while DROP:GATE is 1: the driver reads the pages before it opens the gate, opens it until every PV
   dropped MIN_DROPPED samples, closes it, and reads the pages again while the totals stand still. The expected numbers
   are the count of the records and the sum of the per-PV report read without a limit.
   Environment: AA_MGMT_URL, AA_RUN_DIR, DROPPED_PV_COUNT, PVXS_BIN, PLAYWRIGHT_CORE, CHROME_PATH.
   A check is Failed when a difference from its expected value was observed, and Incomplete when only evidence is missing
   (a row that was not read, totals that moved, a state D1 did not reach).
   Output: AA_RUN_DIR/dropped-pages/results.json and one line for each check. Exit status: 0 all passed and no page
   reported an error, 1 a check failed or a page reported an error, 3 neither and one check is incomplete. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const MGMT = process.env.AA_MGMT_URL;
const OUT = path.join(process.env.AA_RUN_DIR, 'dropped-pages');
const PV_COUNT = Number(process.env.DROPPED_PV_COUNT);
const GATE = 'DROP:GATE';
// The limit of the reports the Operations page reads, and the limit that reads every row.
const PAGE_LIMIT = 1000;
const NO_LIMIT = 2147483647;
// Every PV drops at least this many samples before the gate closes, so that 1000 rows sum to clearly less than all.
const MIN_DROPPED = 10;
const DROP_BOUND_MS = 180000;
const POLL_MS = 5000;
const STILL_MS = 10000;
const PAGE_BOUND_MS = 45000;
const TOOL_BOUND_MS = 20000;
const KINDS = ['timestamp', 'buffer', 'typeChange'];
// A number of a page: digits with the group separators a locale writes (comma, period, space, no-break and narrow no-break space).
const NUMBER = new RegExp('\\d[\\d., ' + String.fromCharCode(0xa0, 0x202f) + ']*\\d|\\d', 'g');
// The files a mutated copy changes, as mgmt serves them: [name, path].
const SERVED = [['operations.js', '/ui/js/operations.js'], ['system.js', '/ui/js/system.js'], ['judge.js', '/ui/js/system/judge.js']];

const results = [];
const pageErrors = [];
function record(check, verdict, found) {
    results.push({ check, verdict, found });
    console.log('[ ' + verdict.padEnd(10) + ' ] ' + check);
    for (const line of found) console.log('        ' + String(line).slice(0, 700));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getJson = async (call) => (await fetch(MGMT + '/bpl/' + call)).json();
/** The numbers a text of a page holds, in order, their group separators removed. */
const numbersOf = (text) => (String(text).match(NUMBER) || []).map((item) => Number(item.replace(/\D/g, '')));
/** The totals of the cluster as getDroppedEventsTotals answers them: the PVs and the samples of each kind, and the PVs of any kind. */
async function totals() {
    const answer = await getJson('getDroppedEventsTotals');
    const sum = { pvs: 0, unread: (answer.unread || []).length };
    for (const kind of KINDS) sum[kind] = { pvs: 0, events: 0 };
    for (const appliance of answer.appliances || []) {
        sum.pvs += Number(appliance.pvs);
        for (const kind of KINDS) { sum[kind].pvs += Number(appliance[kind].pvs); sum[kind].events += Number(appliance[kind].events); }
    }
    return sum;
}
const sameTotals = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const noneDropped = (sum) => sum.pvs === 0 && sum.unread === 0 && KINDS.every((kind) => sum[kind].pvs === 0 && sum[kind].events === 0);
const report = (limit) => getJson('getPVsByDroppedEventsBuffer?limit=' + limit);
/** Writes the gate with pvxput and reads it back with pvxget; the line of the fault, or an empty text. */
function setGate(value) {
    const run = (tool, args) => spawnSync(path.join(process.env.PVXS_BIN, tool), args, { encoding: 'utf8', timeout: TOOL_BOUND_MS });
    const put = run('pvxput', ['-w', '5', GATE, String(value)]);
    if (put.status !== 0) return 'pvxput ' + GATE + ' ' + value + ' ended with ' + put.status + ': ' + String(put.stderr).trim().slice(0, 200);
    const got = run('pvxget', ['-w', '5', GATE]);
    const read = /value\s+\S+\s*=\s*(-?\d+)/.exec(String(got.stdout));
    return read && Number(read[1]) === value ? '' : 'pvxget ' + GATE + ' reads ' + (read ? read[1] : String(got.stdout).trim().slice(0, 120)) + ' after pvxput ' + value;
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const mgmtRoot = MGMT.replace(/\/bpl\/?$/, '');
    const served = {};
    for (const [name, file] of SERVED) served[name] = crypto.createHash('sha256').update(Buffer.from(await (await fetch(mgmtRoot + file)).arrayBuffer())).digest('hex');
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
    const meta = { mgmt: mgmtRoot, started: new Date().toISOString(), chromium: browser.version(), pvs: PV_COUNT, served };
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(error.message));

    /** The rows of the Samples lost table of a freshly loaded Operations page, by their cause: the texts of the PVs and of the Dropped cell. */
    const readOperations = async () => {
        await page.goto(mgmtRoot + '/ui/operations.html');
        await page.waitForFunction(() => document.querySelectorAll('#droppedTable tbody tr').length > 0, null, { timeout: PAGE_BOUND_MS }).catch(() => {});
        return page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#droppedTable tbody tr')].map((row) => {
            const cells = [...row.children].map((cell) => cell.textContent.trim());
            return [cells[0], { pvs: cells[1], dropped: cells[3], text: cells.join(' | ').slice(0, 200) }];
        })));
    };
    /** The row Samples dropped of a freshly loaded System page: its value, its verdict with the class of the verdict, and its detail. */
    const readSystem = async () => {
        await page.goto(mgmtRoot + '/ui/system.html');
        await page.waitForFunction(() => [...document.querySelectorAll('#summary tr')].some((item) => item.children[0] && /^Samples\s+dropped/.test(item.children[0].textContent.trim())), null, { timeout: PAGE_BOUND_MS }).catch(() => {});
        return page.evaluate(() => {
            const found = [...document.querySelectorAll('#summary tr')].find((item) => item.children[0] && /^Samples\s+dropped/.test(item.children[0].textContent.trim()));
            if (!found) return null;
            const verdict = found.querySelector('.st');
            return { value: found.children[1].textContent.trim(), verdict: verdict ? verdict.textContent.trim() : '', kind: verdict ? verdict.className : '', detail: found.children[3].textContent.trim() };
        });
    };
    /** Reads a page between two readings of the totals; still is false when the totals changed while the page was read. */
    const between = async (reader) => {
        const before = await totals();
        const shown = await reader();
        const after = await totals();
        return { before, shown, still: sameTotals(before, after) };
    };
    /** Records a check: Failed when a difference was observed, Incomplete when only evidence is missing, Passed otherwise. */
    const settle = (check, faults, missing, passed) => record(check, faults.length ? 'Failed' : missing.length ? 'Incomplete' : 'Passed', faults.length || missing.length ? faults.concat(missing) : [passed]);
    const stopped = (error) => ['the check stopped: ' + String(error && error.message || error).split('\n')[0].slice(0, 400)];

    // D2: the pages before a PV dropped a sample.
    try {
        const operations = await between(readOperations);
        const system = await between(readSystem);
        if (!operations.still || !system.still || !noneDropped(operations.before) || !noneDropped(system.before)) {
            record('D2', 'Incomplete', ['the totals before the gate opens are not zero and still: ' + JSON.stringify(operations.before) + ', ' + JSON.stringify(system.before)]);
        } else {
            const faults = [], missing = [];
            const rows = Object.values(operations.shown);
            if (rows.length !== 4) missing.push('Operations: rows read ' + rows.length + ', expected the 4 of the design');
            for (const row of rows) if (numbersOf(row.pvs).join() !== '0' || numbersOf(row.dropped).length) faults.push('Operations: ' + row.text);
            const shown = system.shown;
            if (!shown) missing.push('System: no row Samples dropped was read');
            else if (numbersOf(shown.value).join() !== '0' || !/\bok\b/.test(shown.kind) || !/Normal/.test(shown.verdict)) faults.push('System: ' + JSON.stringify(shown));
            settle('D2', faults, missing, 'with no dropped sample the four rows of Samples lost read 0 PVs and the row Samples dropped reads 0 and Normal');
        }
    } catch (error) {
        record('D2', 'Incomplete', stopped(error));
    }

    // D1: the gate opened until every PV dropped samples, then closed; the state of D3 and D4.
    let expected = null;
    try {
        const lines = [];
        const opened = setGate(1);
        if (opened) lines.push(opened);
        const begun = Date.now();
        while (!opened && Date.now() - begun < DROP_BOUND_MS) {
            const rows = await report(NO_LIMIT);
            if (rows.length === PV_COUNT && Math.min(...rows.map((row) => Number(row.eventsDropped))) >= MIN_DROPPED) break;
            await sleep(POLL_MS);
        }
        const open = Math.round((Date.now() - begun) / 1000);
        const closed = setGate(0);
        if (closed) lines.push(closed);
        await sleep(STILL_MS);
        const first = await totals();
        await sleep(STILL_MS);
        const second = await totals();
        const limited = await report(PAGE_LIMIT);
        const all = await report(NO_LIMIT);
        const least = all.length ? Math.min(...all.map((row) => Number(row.eventsDropped))) : 0;
        const sumOf = (rows) => rows.reduce((total, row) => total + Number(row.eventsDropped), 0);
        if (!sameTotals(first, second)) lines.push('the totals moved after the gate closed: ' + JSON.stringify(first) + ' then ' + JSON.stringify(second));
        if (second.buffer.pvs !== PV_COUNT) lines.push('the totals name ' + second.buffer.pvs + ' PVs under buffer, expected ' + PV_COUNT);
        if (limited.length !== PAGE_LIMIT) lines.push('the report with limit ' + PAGE_LIMIT + ' answers ' + limited.length + ' rows');
        if (all.length !== PV_COUNT || least < MIN_DROPPED) lines.push('the report without a limit answers ' + all.length + ' rows, the least of ' + least + ' samples; expected ' + PV_COUNT + ' rows of at least ' + MIN_DROPPED);
        if (lines.length) record('D1', 'Incomplete', lines);
        else {
            expected = { pvs: PV_COUNT, events: sumOf(all) };
            record('D1', 'Passed', [PV_COUNT + ' PVs dropped ' + expected.events + ' samples by buffer overflow while the gate was open for ' + open + ' s; the totals stand still; the report of ' + PAGE_LIMIT + ' rows sums to ' + sumOf(limited)]);
        }
    } catch (error) {
        record('D1', 'Incomplete', stopped(error));
    }

    // D3 and D4: the pages while the totals stand still.
    const stillChecks = {
        D3: async () => {
            const read = await between(readOperations);
            if (!read.still) return record('D3', 'Incomplete', ['the totals changed while the page was read']);
            const faults = [], missing = [];
            const row = read.shown['Buffer overflow'];
            if (!row) missing.push('no row Buffer overflow was read');
            else if (numbersOf(row.pvs).join() !== String(expected.pvs) || numbersOf(row.dropped).join() !== String(expected.events)) faults.push('Buffer overflow: expected ' + expected.pvs + ' PVs and ' + expected.events + ' samples, read ' + row.text);
            for (const cause of ['Wrong time stamp', 'Type change']) {
                const other = read.shown[cause];
                if (!other) missing.push('no row ' + cause + ' was read');
                else if (numbersOf(other.pvs).join() !== '0') faults.push(cause + ': expected 0 PVs, read ' + other.text);
            }
            return settle('D3', faults, missing, 'the row Buffer overflow reads ' + expected.pvs + ' PVs and ' + expected.events + ' samples, the sum of the report without a limit; the rows Wrong time stamp and Type change read 0 PVs');
        },
        D4: async () => {
            const read = await between(readSystem);
            if (!read.still) return record('D4', 'Incomplete', ['the totals changed while the page was read']);
            const faults = [], missing = [];
            const shown = read.shown;
            const wanted = [expected.events, expected.pvs].join();
            if (!shown) missing.push('no row Samples dropped was read');
            else {
                if (numbersOf(shown.value).join() !== wanted) faults.push('value: expected ' + expected.events + ' samples from ' + expected.pvs + ' PVs, read ' + shown.value);
                if (!/\bbad\b/.test(shown.kind) || !/Problem/.test(shown.verdict)) faults.push('verdict: expected Problem, read ' + shown.verdict + ' (' + shown.kind + ')');
                if (numbersOf(shown.detail).join() !== wanted) faults.push('detail: expected the numbers ' + expected.events + ' and ' + expected.pvs + ', read ' + shown.detail);
            }
            return settle('D4', faults, missing, 'the row Samples dropped reads ' + expected.events + ' samples from ' + expected.pvs + ' PVs and Problem, and its detail names both numbers');
        },
    };
    for (const name of ['D3', 'D4']) {
        if (!expected) { record(name, 'Incomplete', ['the state of the claim does not exist (D1)']); continue; }
        try {
            await stillChecks[name]();
        } catch (error) {
            record(name, 'Incomplete', stopped(error));
        }
    }
    await browser.close();
    results.sort((a, b) => a.check.localeCompare(b.check));
    const failed = results.filter((result) => result.verdict === 'Failed').length;
    const incomplete = results.filter((result) => result.verdict === 'Incomplete').length;
    const verdict = failed || pageErrors.length ? 'Failed' : incomplete ? 'Incomplete' : 'Passed';
    meta.ended = new Date().toISOString();
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results, pageErrors, verdict }, null, 1));
    for (const [name] of SERVED) console.log('served ' + name + ' ' + served[name]);
    for (const message of pageErrors) console.log('page error: ' + message);
    console.log('declared 4, ran ' + results.length + ', failed ' + failed + ', incomplete ' + incomplete + ', page errors ' + pageErrors.length);
    console.log('VERDICT ' + verdict);
    process.exit(verdict === 'Failed' ? 1 : incomplete ? 3 : 0);
})().catch((error) => { console.error('driver.cjs: ' + (error && error.stack || error)); process.exit(3); });
