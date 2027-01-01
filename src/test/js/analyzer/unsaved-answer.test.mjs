// The answers of a change that is in effect and not in the configuration database yet, as the pages read them.
import test from "node:test";
import assert from "node:assert/strict";

const api = await import("../../../main/org/epics/archiverappliance/mgmt/staticcontent/js/browse/api.js");

const SENTENCE = "The change of A is in effect, but it is not in the configuration database after 30 s.";

function answering(body) {
    globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
}

test("an unsaved change is told from an ok and from a refusal", () => {
    assert.equal(api.isUnsaved({ saved: "no", validation: SENTENCE }), true);
    assert.equal(api.isUnsaved({ status: "ok" }), false);
    assert.equal(api.isUnsaved({ validation: "PV A is already paused" }), false);
    assert.equal(api.isUnsaved(null), false);
});

test("an operation returns an unsaved change and throws a refusal", async () => {
    answering({ saved: "no", validation: SENTENCE });
    assert.equal(api.isUnsaved(await api.operate("../bpl/renamePV", { pv: "A", newname: "B" })), true);
    answering({ validation: "Need to pause PV before renaming A to B" });
    await assert.rejects(api.operate("../bpl/renamePV", { pv: "A", newname: "B" }), { message: "Need to pause PV before renaming A to B" });
});

test("the error of a call says whether its change is in effect", async () => {
    answering({ status: "ok" });
    await api.pvAction("../bpl/pauseArchivingPV", "A");
    answering({ saved: "no", validation: SENTENCE });
    await assert.rejects(api.pvAction("../bpl/pauseArchivingPV", "A"), { message: SENTENCE, inEffect: true });
    answering({ validation: "Unable to pause PV A" });
    await assert.rejects(api.pvAction("../bpl/pauseArchivingPV", "A"), { message: "Unable to pause PV A", inEffect: false });
});

// The rows of a pause that ETL or the engine refused, as a real appliance answers them.
const NOT_MADE = "Either the engine or ETL did not return a valid status for A The change of the configuration of A is not in the configuration database.";
const etlRefused = { pvName: "A", engine_status: "ok", etl_status: "failed", etl_validation: null, desc: NOT_MADE };
const engineRefused = { pvName: "A", engine_status: "failed", etl_status: "ok", engine_validation: "engine stopped", desc: NOT_MADE };

test("the reason of a refused row holds what mgmt says of it", () => {
    assert.equal(api.reasonOf(etlRefused), NOT_MADE);
    assert.equal(api.reasonOf(engineRefused), `${NOT_MADE}; engine stopped`);
    assert.equal(api.reasonOf({ validation: "PV A is already paused", engine_validation: "x" }), "PV A is already paused");
    assert.equal(api.reasonOf({ pvName: "A" }), "");
});

test("the error of a refused pause of one PV holds that reason", async () => {
    answering(etlRefused);
    await assert.rejects(api.pvAction("../bpl/pauseArchivingPV", "A"), { message: NOT_MADE, inEffect: false });
});
