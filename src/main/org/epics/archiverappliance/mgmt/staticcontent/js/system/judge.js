// How the System pages judge what the appliance reports. A judgement is one of ok, warn or bad, with a sentence
// that says what it means. The values below are starting values; the reason of each rule is in the comment above
// it, and the information cards of the pages read the values from here, so that no card types a number twice.
import { number, plain } from "./api.js";

export const THRESHOLDS = {
    // Storage: a store fills slowly, so the days left matter first; the free share is a backstop for space that
    // something other than the archiver uses.
    daysLeftAttention: 30,
    daysLeftProblem: 7,
    freeAttentionPercent: 5,
    freeProblemPercent: 3,
    // The share of the write period the engine needs for writing; 100 is the point where samples are lost.
    writeAttentionPercent: 50,
    writeProblemPercent: 100,
    // The lowest heap after a collection: its level and its rise over the day, in points of the maximum heap.
    heapFloorAttention: 70,
    heapFloorProblem: 90,
    heapFloorRiseAttention: 5,
    // A PV disconnected for longer than this is a finding; a shorter loss is often a restart.
    disconnectedSeconds: 3600,
    // PVs of one host that lost their connection within this many seconds of each other are one event.
    lossWindowSeconds: 30,
    // The ETL: a busy share of its interval at or above this is a pass that cannot keep up.
    etlBusyProblemPercent: 200,
    // The configuration database: a change that waits this long is one a request no longer waits for and answers without ok.
    unsavedAttentionSeconds: 30,
};

// "unknown" is a measure the appliance did not report; it is never shown as normal and never outranks a finding.
export const WORDS = { ok: "Normal", warn: "Attention", bad: "Problem", unknown: "Not reported" };
export const MARKS = { ok: "●", warn: "▲", bad: "■", unknown: "○" };
const ORDER = { unknown: -1, ok: 0, warn: 1, bad: 2 };

export function worst(kinds) {
    return kinds.reduce((a, b) => (ORDER[b] > ORDER[a] ? b : a), "ok");
}

// ---- measures -----------------------------------------------------------------------------------

/** getApplianceMetricsForAppliance rows as a map from measure name to value. */
export function measureMap(rows) {
    return new Map((rows || []).map((row) => [plain(row.name), row.value]));
}

export const TIER_NAMES = { "0>1": "Short term to medium term", "1>2": "Medium term to long term" };

/** The ETL measures, which repeat per tier, as {tier: {measure: value}}. */
export function etlTiers(map) {
    const tiers = {};
    for (const [name, value] of map) {
        const match = /^(.*?) in ETL\((\d>\d)\)(.*)$/.exec(name);
        if (match) {
            const key = `${match[1]}${match[3]}`.trim();
            (tiers[match[2]] = tiers[match[2]] || {})[key] = value;
        }
    }
    return tiers;
}

// ---- disconnected PVs ---------------------------------------------------------------------------

export function groupByHost(rows) {
    const byHost = new Map();
    for (const row of rows) {
        const host = row.hostName && row.hostName !== "N/A" ? row.hostName : "";
        if (!byHost.has(host)) {
            byHost.set(host, []);
        }
        byHost.get(host).push({
            pv: String(row.pvName),
            lost: Number(row.noConnectionAsOfEpochSecs) || 0,
            lostText: String(row.connectionLostAt || ""),
        });
    }
    const groups = [];
    for (const [host, items] of byHost) {
        items.sort((a, b) => a.lost - b.lost);
        let current = null;
        for (const item of items) {
            if (!current || item.lost - current.last > THRESHOLDS.lossWindowSeconds) {
                current = { host, items: [], first: item.lost, last: item.lost };
                groups.push(current);
            }
            current.items.push(item);
            current.last = item.lost;
        }
    }
    groups.sort((a, b) => b.items.length - a.items.length || a.first - b.first);
    return groups;
}

export function prefixOf(name) {
    const parts = name.split(":");
    return parts.length > 1 ? `${parts[0]}:${parts[1]}` : parts[0];
}

export function judgeConnections(appliance, disconnected, neverConnected) {
    const total = number(appliance.pvCount);
    const connected = number(appliance.connectedPVCount);
    const now = Date.now() / 1000;
    const groups = groupByHost(disconnected || []);
    const old = (disconnected || []).filter((row) => now - (Number(row.noConnectionAsOfEpochSecs) || now) > THRESHOLDS.disconnectedSeconds);
    const never = neverConnected ? neverConnected.length : 0;
    if (total && connected === 0) {
        return { kind: "bad", text: "No PV is connected. No samples are stored.", groups };
    }
    if (old.length) {
        const hosts = new Set(groups.filter((g) => g.items.some((i) => now - i.lost > THRESHOLDS.disconnectedSeconds)).map((g) => g.host || "unknown host"));
        return {
            kind: "warn",
            text: `${old.length} PV${old.length > 1 ? "s" : ""} on ${hosts.size} host${hosts.size > 1 ? "s" : ""} ${old.length > 1 ? "have" : "has"} been disconnected for more than an hour. No samples are stored for them.`,
            groups,
        };
    }
    const recent = (disconnected || []).length;
    return {
        kind: "ok",
        text: recent ? `${recent} PV${recent > 1 ? "s" : ""} lost the connection less than an hour ago.` : never ? `${never} PV${never > 1 ? "s were" : " was"} never connected.` : "",
        groups,
    };
}

// ---- dropped samples ----------------------------------------------------------------------------

export const DROPPED_REPORTS = [
    { endpoint: "../bpl/getPVsByDroppedEventsTimestamp", label: "Wrong time stamp", total: "timestamp", action: "The IOC sends times that go backwards or far into the future: fix the clock of the IOC." },
    { endpoint: "../bpl/getPVsByDroppedEventsBuffer", label: "Buffer overflow", total: "buffer", action: "The record posts faster than the rate measured at the archive request: Change sampling with a shorter period rebuilds its buffer." },
    { endpoint: "../bpl/getPVsByDroppedEventsTypeChange", label: "Type change", total: "typeChange", action: "The record came back with another type and the engine paused the PV: in Maintenance, change the type to the new one and resume." },
    { endpoint: "../bpl/getSlowChangingPVsWithDroppedEvents", label: "Slow PVs with dropped samples", action: "A slow PV lost more samples than it sent: look at its connection and at the write path." },
];

/** The totals that getDroppedEventsTotals answers for each appliance; a report names its own under total. */
const DROPPED_KINDS = ["timestamp", "buffer", "typeChange"];

/**
 * The totals of the cluster from the answer of getDroppedEventsTotals, which counts every PV of every engine: for each
 * kind the PVs and the samples of the appliances that answered, under pvs the PVs that dropped a sample of any kind,
 * under events the samples of the three kinds, and under unread the number of appliances that did not answer. Null
 * when the call failed.
 */
export function droppedTotals(answer) {
    if (!answer || !Array.isArray(answer.appliances)) {
        return null;
    }
    const totals = { pvs: 0, events: 0, unread: Array.isArray(answer.unread) ? answer.unread.length : 0 };
    for (const kind of DROPPED_KINDS) {
        totals[kind] = { pvs: 0, events: 0 };
    }
    for (const appliance of answer.appliances) {
        totals.pvs += number(appliance.pvs) || 0;
        for (const kind of DROPPED_KINDS) {
            const total = appliance[kind] || {};
            totals[kind].pvs += number(total.pvs) || 0;
            totals[kind].events += number(total.events) || 0;
            totals.events += number(total.events) || 0;
        }
    }
    return totals;
}

export function judgeDropped(totals) {
    if (!totals) {
        return { kind: "ok", pvs: 0, events: 0, text: "The totals of dropped samples could not be read." };
    }
    const { pvs, events } = totals;
    const missing = totals.unread ? `${totals.unread} appliance${totals.unread > 1 ? "s" : ""} did not answer.` : "";
    if (pvs) {
        return { kind: "bad", pvs, events, text: `${events.toLocaleString()} sample${events > 1 ? "s were" : " was"} dropped from ${pvs} PV${pvs > 1 ? "s" : ""}. The stored data has holes.${missing ? ` ${missing}` : ""}` };
    }
    return { kind: "ok", pvs: 0, events: 0, text: missing };
}

/**
 * One row of the Samples lost table: the PVs and the samples of a report, and its PV with the most samples dropped
 * among the rows read. A report with a total takes the PVs and the samples from the totals of the cluster, so that
 * neither ends at the limit of the report; the report of the slow PVs has no total and counts its rows. The PVs and
 * the samples are null when their source was not read.
 */
export function droppedRow(report, rows, totals) {
    const worst = rows && rows.length ? rows.slice().sort((a, b) => (number(b.eventsDropped) || 0) - (number(a.eventsDropped) || 0))[0].pvName : null;
    if (report.total) {
        return totals ? { pvs: totals[report.total].pvs, events: totals[report.total].events, worst } : { pvs: null, events: null, worst };
    }
    return rows ? { pvs: rows.length, events: rows.reduce((sum, row) => sum + (number(row.eventsDropped) || 0), 0), worst } : { pvs: null, events: null, worst };
}

// ---- write path and ETL -------------------------------------------------------------------------

/**
 * The share of the write period the last write took, from the seconds of the last write and the write period the engine
 * reports; an engine that reports no write period falls back to the share the capacity plan computes.
 */
export function judgeWrite(measures) {
    const seconds = number(measures.get("Time consumed for writing samplebuffers to STS (in secs)"));
    const period = number(measures.get("Write period (in secs)"));
    const planned = number(measures.get("Engine write thread usage"));
    const usage = seconds !== null && period ? (seconds * 100) / period : planned;
    const queue = number(measures.get("Approx pending jobs in engine queue"));
    if (usage === null) {
        return { kind: "unknown", usage, queue, text: "The appliance did not report the time of its last write." };
    }
    if (usage >= THRESHOLDS.writeProblemPercent) {
        return { kind: "bad", usage, queue, text: `The engine needs ${usage.toFixed(0)} % of its write period to write. It cannot keep up and samples are lost.` };
    }
    if (usage >= THRESHOLDS.writeAttentionPercent) {
        return { kind: "warn", usage, queue, text: `The engine needs ${usage.toFixed(0)} % of its write period to write. Above 100 % samples are lost.` };
    }
    return { kind: "ok", usage, queue, text: "" };
}

export function judgeEtl(tiers) {
    const kinds = [];
    const notes = [];
    let busiest = 0;
    for (const [key, values] of Object.entries(tiers)) {
        const label = TIER_NAMES[key] || key;
        const overran = String(values["Last pass overran the cadence"]).toLowerCase() === "yes";
        const failed = number(values["Last pass jobs failed"]) || 0;
        const late = number(values["Last pass late by (s)"]) || 0;
        const busy = number(values["Last pass busy time as % of cadence"]) || 0;
        busiest = Math.max(busiest, busy);
        if (busy >= THRESHOLDS.etlBusyProblemPercent) {
            kinds.push("bad");
            notes.push(`${label}: the last pass needed ${busy.toFixed(0)} % of its interval.`);
        } else if (overran || late > 0 || failed > 0) {
            kinds.push("warn");
            notes.push(`${label}: ${[overran ? "the last pass overran its interval" : "", late > 0 ? `${late.toFixed(0)} s late` : "", failed > 0 ? `${failed} job${failed > 1 ? "s" : ""} failed` : ""].filter(Boolean).join(", ")}.`);
        }
    }
    if (!Object.keys(tiers).length) {
        return { kind: "unknown", busiest, text: "The appliance reported no ETL measures." };
    }
    return { kind: worst(kinds), busiest, text: notes.join(" ") };
}

// ---- configuration database ---------------------------------------------------------------------

/** Whether the changes of the configuration are in the database, from the figures that the management reports. */
export function judgeConfiguration(appliance) {
    const changes = number(appliance.unsavedChanges);
    const oldest = number(appliance.oldestUnsavedSeconds);
    if (changes === null || oldest === null) {
        return { kind: "unknown", changes: null, text: "The management did not report whether its configuration is saved." };
    }
    if (oldest < THRESHOLDS.unsavedAttentionSeconds) {
        return { kind: "ok", changes, text: "" };
    }
    const text =
        changes === 1
            ? `1 change of the configuration is not in the database after ${oldest.toLocaleString()} s. A stop of the appliance can lose it.`
            : `${changes.toLocaleString()} changes of the configuration are not in the database, the oldest after ${oldest.toLocaleString()} s. A stop of the appliance can lose them.`;
    return { kind: "warn", changes, text };
}

// ---- storage ------------------------------------------------------------------------------------

export function daysText(days) {
    if (days === null) {
        return "unknown";
    }
    if (days > 365) {
        return "more than a year";
    }
    return `${days < 10 ? days.toFixed(1) : days.toFixed(0)} days`;
}

/** devices: getStorageMetricsForAppliance rows; bytesPerSecond: the data rate of the appliance. */
export function judgeStorage(devices, bytesPerSecond) {
    const perDay = bytesPerSecond ? bytesPerSecond * 86400 : 0;
    let leastDays = null;
    let leastFree = null;
    for (const device of devices || []) {
        const free = number(device.available_space);
        const percent = number(device.available_space_percent);
        if (free !== null && perDay > 0) {
            const days = (free * 1e9) / perDay;
            leastDays = leastDays === null ? days : Math.min(leastDays, days);
        }
        if (percent !== null) {
            leastFree = leastFree === null ? percent : Math.min(leastFree, percent);
        }
    }
    let kind = "ok";
    let text = "";
    if (leastFree === null && leastDays === null) {
        kind = "unknown";
        text = "The appliance reported no storage device.";
    } else if (leastFree !== null && leastFree < THRESHOLDS.freeProblemPercent) {
        kind = "bad";
        text = `Only ${leastFree.toFixed(1)} % of a device is free.`;
    } else if (leastDays !== null && leastDays < THRESHOLDS.daysLeftProblem) {
        kind = "bad";
        text = `At the current data rate the space is used up in ${daysText(leastDays)}.`;
    } else if (leastFree !== null && leastFree < THRESHOLDS.freeAttentionPercent) {
        kind = "warn";
        text = `Only ${leastFree.toFixed(1)} % of a device is free.`;
    } else if (leastDays !== null && leastDays < THRESHOLDS.daysLeftAttention) {
        kind = "warn";
        text = `At the current data rate the space is used up in ${daysText(leastDays)}.`;
    }
    return { kind, text, days: leastDays, free: leastFree, perDayGB: perDay / 1e9 };
}

// ---- heap ---------------------------------------------------------------------------------------

const WINDOW_MS = 3600000;

/** points: [[epoch milliseconds, percent], ...]. The floor is the lowest value in the last hour. */
export function heapFloor(points) {
    const data = (points || []).map(([t, v]) => [Number(t), Number(v)]).filter(([t, v]) => Number.isFinite(t) && Number.isFinite(v));
    if (data.length < 120) {
        return null;
    }
    const floor = [];
    let start = 0;
    for (let i = 0; i < data.length; i += 1) {
        while (data[i][0] - data[start][0] > WINDOW_MS) {
            start += 1;
        }
        let low = Infinity;
        for (let j = start; j <= i; j += 1) {
            low = Math.min(low, data[j][1]);
        }
        floor.push([data[i][0], low]);
    }
    const block = Math.max(30, Math.floor(data.length / 4));
    const mean = (rows) => rows.reduce((sum, row) => sum + row[1], 0) / rows.length;
    const settled = floor.slice(Math.min(60, data.length - block));
    const first = mean(settled.slice(0, block));
    const last = mean(floor.slice(-block));
    const drops = [];
    for (let i = 1; i < data.length; i += 1) {
        if (data[i - 1][1] - data[i][1] > 10) {
            drops.push(data[i][0]);
        }
    }
    const gaps = drops.slice(1).map((t, i) => (t - drops[i]) / 60000).sort((a, b) => a - b);
    const rhythm = gaps.length >= 2 ? gaps[Math.floor(gaps.length / 2)] : null;
    const now = floor[floor.length - 1][1];
    const rise = last - first;
    let kind = "ok";
    let text = "";
    if (now >= THRESHOLDS.heapFloorProblem) {
        kind = "bad";
        text = `The heap does not drop below ${now.toFixed(0)} % after a collection.`;
    } else if (now >= THRESHOLDS.heapFloorAttention) {
        kind = "warn";
        text = `The heap does not drop below ${now.toFixed(0)} % after a collection.`;
    } else if (rise >= THRESHOLDS.heapFloorRiseAttention) {
        kind = "warn";
        text = `The lowest heap after a collection rose by ${rise.toFixed(0)} points during the day.`;
    }
    return { kind, text, first, last, rise, now, rhythm, floor, data };
}
