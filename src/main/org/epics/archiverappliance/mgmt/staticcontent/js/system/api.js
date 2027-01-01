// Server access for the System pages. Every call is a plain GET of a status or report that already exists.

export async function get(path, parameters) {
    const query = parameters ? `?${new URLSearchParams(parameters)}` : "";
    const response = await fetch(`${path}${query}`);
    if (!response.ok) {
        throw new Error(`${path}: ${response.statusText || "the server could not complete the request"} (HTTP ${response.status})`);
    }
    return response.json();
}

/** A number the server wrote as text, possibly with thousands separators. */
export function number(text) {
    const value = Number(String(text).replace(/,/g, ""));
    return Number.isFinite(value) ? value : null;
}

/** The names of some measures carry HTML entities. */
export function plain(text) {
    return String(text).replace(/&raquo;/g, ">").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

/** The appliances of the cluster with their headline metrics, the management uptime and the changes that are not saved. */
export async function appliances() {
    const [load, instances] = await Promise.all([get("../bpl/getApplianceMetrics"), get("../bpl/getInstanceMetrics")]);
    const byName = new Map(instances.map((row) => [row.instance, row]));
    return load.map((row) => {
        const instance = byName.get(row.instance) || {};
        return {
            ...row,
            uptime: instance.MGMT_uptime || "",
            unsavedChanges: instance.MGMT_unsavedChanges,
            oldestUnsavedSeconds: instance.MGMT_oldestUnsavedSeconds,
        };
    });
}

/** pauseArchivingPV or resumeArchivingPV for several PVs in one call: one answer per PV. */
export async function pauseResume(kind, names) {
    const response = await fetch(kind, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(names),
    });
    if (!response.ok) {
        throw new Error(`${kind}: ${response.statusText || "the server could not complete the request"} (HTTP ${response.status})`);
    }
    const result = await response.json();
    return Array.isArray(result) ? result : [result];
}

/** Reports that may fail on their own are read together; a failed one is null. */
export async function settled(calls) {
    const results = await Promise.allSettled(calls);
    return results.map((result) => (result.status === "fulfilled" ? result.value : null));
}
