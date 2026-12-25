// The totals of dropped samples of the System and Operations pages: system/judge.js reads them from the answer of
// getDroppedEventsTotals, which counts every PV, and not from the per-PV reports, which end at their limit.
import test from "node:test";
import assert from "node:assert/strict";

const judge = await import("../../../main/org/epics/archiverappliance/mgmt/staticcontent/js/system/judge.js");

/** The answer of the management for the given appliances; each is [timestamp, buffer, typeChange] as [pvs, events]. */
function answer(appliances, unread = []) {
    return {
        appliances: appliances.map(([timestamp, buffer, typeChange, pvs], index) => ({
            instance: `appliance${index}`,
            timestamp: { pvs: String(timestamp[0]), events: String(timestamp[1]) },
            buffer: { pvs: String(buffer[0]), events: String(buffer[1]) },
            typeChange: { pvs: String(typeChange[0]), events: String(typeChange[1]), paused: "0" },
            pvs: String(pvs),
        })),
        unread,
    };
}

/** A per-PV report cut at its limit: 1000 rows of 2 samples each. */
const CUT_ROWS = Array.from({ length: 1000 }, (_, index) => ({ pvName: `PV:${index}`, eventsDropped: index === 7 ? "9" : "2" }));
const report = (total) => judge.DROPPED_REPORTS.find((entry) => entry.total === total);
const slow = judge.DROPPED_REPORTS.find((entry) => !entry.total);

test("the totals of the cluster add the appliances that answered, kind by kind", () => {
    const totals = judge.droppedTotals(answer([[[1200, 3600], [5, 50], [2, 7], [1203]], [[1, 4], [0, 0], [1, 0], [2]]], ["appliance2"]));
    assert.deepEqual(totals.timestamp, { pvs: 1201, events: 3604 });
    assert.deepEqual(totals.buffer, { pvs: 5, events: 50 });
    assert.deepEqual(totals.typeChange, { pvs: 3, events: 7 });
    assert.equal(totals.pvs, 1205);
    assert.equal(totals.events, 3661);
    assert.equal(totals.unread, 1);
});

test("an answer that is missing or has no appliances gives no totals", () => {
    for (const bad of [null, undefined, {}, { appliances: "none" }]) {
        assert.equal(judge.droppedTotals(bad), null);
    }
});

test("the judgement counts every PV and every sample once", () => {
    const judged = judge.judgeDropped(judge.droppedTotals(answer([[[1200, 3600], [5, 50], [2, 7], [1203]]])));
    assert.equal(judged.kind, "bad");
    assert.equal(judged.pvs, 1203);
    assert.equal(judged.events, 3657);
    assert.match(judged.text, /^3,657 samples were dropped from 1203 PVs\. The stored data has holes\.$/);
});

test("the judgement names the appliances that did not answer and the totals that were not read", () => {
    assert.deepEqual(judge.judgeDropped(judge.droppedTotals(answer([[[0, 0], [0, 0], [0, 0], [0]]], ["a", "b"]))),
        { kind: "ok", pvs: 0, events: 0, text: "2 appliances did not answer." });
    assert.equal(judge.judgeDropped(judge.droppedTotals(answer([[[1, 1], [0, 0], [0, 0], [1]]], ["a"]))).text,
        "1 sample was dropped from 1 PV. The stored data has holes. 1 appliance did not answer.");
    assert.deepEqual(judge.judgeDropped(null), { kind: "ok", pvs: 0, events: 0, text: "The totals of dropped samples could not be read." });
    assert.deepEqual(judge.judgeDropped(judge.droppedTotals(answer([[[0, 0], [0, 0], [0, 0], [0]]]))), { kind: "ok", pvs: 0, events: 0, text: "" });
});

test("a row of a report with a total shows the total, not the rows cut at the limit", () => {
    const totals = judge.droppedTotals(answer([[[1200, 3600], [5, 50], [2, 7], [1203]]]));
    assert.deepEqual(judge.droppedRow(report("timestamp"), CUT_ROWS, totals), { pvs: 1200, events: 3600, worst: "PV:7" });
    assert.deepEqual(judge.droppedRow(report("buffer"), [], totals), { pvs: 5, events: 50, worst: null });
    assert.deepEqual(judge.droppedRow(report("typeChange"), null, totals), { pvs: 2, events: 7, worst: null });
});

test("a row whose totals were not read is not filled from the rows", () => {
    assert.deepEqual(judge.droppedRow(report("timestamp"), CUT_ROWS, null), { pvs: null, events: null, worst: "PV:7" });
});

test("the report of the slow PVs has no total and counts its rows", () => {
    assert.deepEqual(judge.droppedRow(slow, CUT_ROWS.slice(0, 3), null), { pvs: 3, events: 6, worst: "PV:0" });
    assert.deepEqual(judge.droppedRow(slow, null, null), { pvs: null, events: null, worst: null });
});
