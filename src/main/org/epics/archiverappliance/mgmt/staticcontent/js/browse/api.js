// Server access for the Browse PVs page. Every call is a plain request to an endpoint that already exists.
let infoPromise = null;

async function request(url, init) {
    const response = await fetch(url, init);
    if (!response.ok) {
        throw new Error(`${response.statusText || "the server could not complete the request"} (HTTP ${response.status})`);
    }
    return response.json();
}

export function applianceInfo() {
    if (!infoPromise) {
        infoPromise = request("../bpl/getApplianceInfo");
    }
    return infoPromise;
}

/** The rows of one of the report endpoints, for example getCurrentlyDisconnectedPVs, in the order of the server. */
export function reportRows(endpoint, params) {
    const query = params ? `?${new URLSearchParams(params)}` : "";
    return request(`${endpoint}${query}`);
}

export function pvStatus(names) {
    return request("../bpl/getPVStatus?reporttype=short", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(names.map((pv) => ({ pv }))),
    });
}

/** Files the archive requests of the Archive PVs page: items are [{pv, samplingperiod?, samplingmethod?, policy?, controllingPV?}]. */
export function archivePVs(items) {
    return request("../bpl/archivePV", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items),
    });
}

/**
 * Asks the engine whether a complete PV name answers on the control system network, within timeoutSeconds (5 by default,
 * at most 30): {pvName, found, protocol, type, host, elapsedMs}. Nothing is archived.
 */
export function searchPV(pv, timeoutSeconds) {
    const query = new URLSearchParams({ pv });
    if (timeoutSeconds) {
        query.set("timeout", String(timeoutSeconds));
    }
    return request(`../bpl/searchPV?${query}`);
}

/** Whether an answer says that its change is in effect and not in the configuration database yet. */
export function isUnsaved(result) {
    return Boolean(result) && result.saved === "no";
}

/**
 * Why the change of a row was not made: what mgmt says of it, else its reason for a component that did not confirm the change,
 * with what the components answered; empty when the row carries none.
 */
export function reasonOf(row) {
    return row.validation || [row.desc, row.engine_validation, row.etl_validation].filter(Boolean).join("; ");
}

/**
 * pauseArchivingPV, resumeArchivingPV or deletePV for one PV; kind is the call path, for example "../bpl/deletePV".
 * Anything but ok is thrown with the reason the server gave; inEffect of the error tells a change that is only not saved yet.
 */
export async function pvAction(kind, pv, params = {}) {
    const query = new URLSearchParams({ pv, ...params });
    const result = await request(`${kind}?${query}`);
    if (result.status !== "ok") {
        const reason = reasonOf(result);
        throw Object.assign(new Error(reason || `${kind.split("/").pop()} did not answer ok`), { inEffect: isUnsaved(result) });
    }
}

/** True when the archiver recorded a lost connection or an engine start before this sample (also in a reduced bin). */
function connectionLost(sample) {
    const fields = sample.fields;
    return Boolean(fields && (Number(fields.cnxlostepsecs) > 0 || fields.startup === "true" || fields.connectionChange === "true"));
}

/**
 * Samples of one PV between two dates, reduced by the server to about one value per binSeconds. An interval
 * without a sample gives no value (meanSample, not mean, which fills it with the previous value).
 * Returns {name, egu, waveform, points: [{t, v, s, g}]} with t in milliseconds; g marks a connection loss before the sample.
 */
export async function series(pv, from, to, binSeconds, signal) {
    const info = await applianceInfo();
    const operator = binSeconds > 1 ? `meanSample_${binSeconds}(${pv})` : pv;
    const query = new URLSearchParams({ pv: operator, from: from.toISOString(), to: to.toISOString() });
    const body = await request(`${info.dataRetrievalURL}/data/getData.json?${query}`, { signal });
    const first = body[0];
    if (!first) {
        return { name: pv, egu: "", waveform: false, points: [] };
    }
    const points = [];
    for (const sample of first.data) {
        if (typeof sample.val === "number") {
            points.push({
                t: sample.secs * 1000 + Math.floor((sample.nanos || 0) / 1e6),
                v: sample.val,
                s: sample.severity || 0,
                g: connectionLost(sample),
            });
        }
    }
    return {
        name: first.meta?.name ?? pv,
        egu: first.meta?.EGU ?? "",
        waveform: Boolean(first.meta?.waveform),
        points,
    };
}

/**
 * The newest sample at or before an instant of each PV, in one call to the retrieval server: at null asks for now, which
 * the engine answers from its buffers. A PV without a sample in the 30 days before the instant is absent from the answer.
 * Returns {name: {secs, nanos, val, severity, status, meta}}.
 */
export async function dataAtTime(names, at, signal) {
    const info = await applianceInfo();
    const query = new URLSearchParams({ searchPeriod: "P30D" });
    if (at) {
        query.set("at", at.toISOString());
    }
    return request(`${info.dataRetrievalURL}/data/getDataAtTime?${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(names),
        signal,
    });
}

/** The reason a result gives for a refusal, or null when the result carries none. */
function refusal(result) {
    if (!result || typeof result !== "object") {
        return null;
    }
    const reasons = Object.entries(result)
        .filter(([key, value]) => /validation/i.test(key) && typeof value === "string" && value)
        .map(([, value]) => value);
    if (reasons.length) {
        return reasons.join("; ");
    }
    if ("status" in result && result.status !== "ok") {
        return String(result.status);
    }
    return null;
}

/**
 * One operation on one PV. A call may answer with an empty body when the PV is paused and only its settings changed;
 * that is a success. A refusal is thrown with the reason the server gave; a change that is not saved yet is returned, and
 * isUnsaved tells it.
 */
export async function operate(kind, params) {
    const response = await fetch(`${kind}?${new URLSearchParams(params)}`);
    if (!response.ok) {
        throw new Error(`${response.statusText || "the server could not complete the request"} (HTTP ${response.status})`);
    }
    const text = (await response.text()).trim();
    if (!text) {
        return {};
    }
    const result = JSON.parse(text);
    const reason = refusal(result);
    if (reason && !isUnsaved(result)) {
        throw new Error(reason);
    }
    return result;
}

/** pauseArchivingPV, resumeArchivingPV or deletePV for several PVs in one call. Returns one entry per PV. */
export async function bulk(kind, names, params = {}) {
    const query = Object.keys(params).length ? `?${new URLSearchParams(params)}` : "";
    const response = await fetch(`${kind}${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(names),
    });
    if (!response.ok) {
        throw new Error(`${response.statusText || "the server could not complete the request"} (HTTP ${response.status})`);
    }
    const result = await response.json();
    return Array.isArray(result) ? result : [result];
}

/** The properties of the appliance, among them minimum_sampling_period. */
export function applianceProperties() {
    return request("../bpl/getApplianceProperties");
}

/** The settings of a PV: sampling, stores, type, whether it is paused. */
export function typeInfo(pv) {
    return request(`../bpl/getPVTypeInfo?${new URLSearchParams({ pv })}`);
}

/** The full list of what the archiver knows about a PV: [{name, value, source}]. */
export function details(pv) {
    return request(`../bpl/getPVDetails?${new URLSearchParams({ pv })}`);
}
