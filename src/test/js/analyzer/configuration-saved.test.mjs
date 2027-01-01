// The judgement of the changes that are not in the configuration database, of the System and Operations pages.
import test from "node:test";
import assert from "node:assert/strict";

const judge = await import("../../../main/org/epics/archiverappliance/mgmt/staticcontent/js/system/judge.js");

const LIMIT = judge.THRESHOLDS.unsavedAttentionSeconds;
const judged = (changes, oldest) => judge.judgeConfiguration({ unsavedChanges: changes, oldestUnsavedSeconds: oldest });

test("no change that waits is Normal", () => {
    assert.deepEqual(judged("0", "0"), { kind: "ok", changes: 0, text: "" });
});

test("a change that waits for less than the limit is Normal and one at the limit asks for Attention", () => {
    assert.deepEqual(judged("2", String(LIMIT - 1)), { kind: "ok", changes: 2, text: "" });
    assert.equal(judged("2", String(LIMIT)).kind, "warn");
});

test("the sentence names the number and the age of the changes", () => {
    assert.equal(judged("1", "45").text, "1 change of the configuration is not in the database after 45 s. A stop of the appliance can lose it.");
    assert.equal(judged("1200", "3600").text, "1,200 changes of the configuration are not in the database, the oldest after 3,600 s. A stop of the appliance can lose them.");
});

test("figures that the management did not report are Not reported", () => {
    assert.deepEqual(judged(undefined, undefined), { kind: "unknown", changes: null, text: "The management did not report whether its configuration is saved." });
    assert.equal(judged("3", undefined).kind, "unknown");
});
