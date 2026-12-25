// The stacked drawing of the Trend in the address: aa/chart/state.js reads and writes the boolean parameter stack, a
// value that is not true is the default, the parameter does not depend on split, and
// docs/analyzer-address.openapi.json declares it as a boolean with the default false.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.window ??= { localStorage: { getItem: () => null, setItem: () => {} }, addEventListener: () => {}, location: { hash: "", search: "" } };
globalThis.document ??= { documentElement: { dataset: {} }, readyState: "loading", querySelectorAll: () => [], querySelector: () => null,
    addEventListener: () => {}, dispatchEvent: () => {}, createElement: () => ({ style: {}, getContext: () => null }) };
globalThis.localStorage ??= globalThis.window.localStorage;

const state = await import("../../../main/org/epics/archiverappliance/staticcontent/js/aa/chart/state.js");
const declaration = JSON.parse(readFileSync(new URL("../../../../docs/analyzer-address.openapi.json", import.meta.url), "utf8"));

/** The display settings that an address gives the chart. */
const displayOf = (query) => state.readChartState(new URLSearchParams(query)).display;
/** The parameters that the chart state read from an address writes back. */
const written = (query) => {
    const parameters = new URLSearchParams();
    state.writeChartParameters(parameters, state.readChartState(new URLSearchParams(query)), "UTC", "default");
    return parameters;
};

test("an address with stack=true is read as the stacked drawing and written back", () => {
    assert.equal(displayOf("pv=A&pv=B&stack=true").stack, true);
    assert.equal(written("pv=A&pv=B&stack=true").get("stack"), "true");
});

test("an address without stack, or with a value of it that is not true, gives the default, which is not written", () => {
    for (const query of ["pv=A", "stack=false", "stack=1", "stack=", "stack=True"]) {
        assert.equal(displayOf(query).stack, false, query);
        assert.equal(written(query).has("stack"), false, query);
    }
});

test("a chart that is not stacked removes stack from parameters that hold it", () => {
    const parameters = new URLSearchParams("pv=A&stack=true");
    state.writeChartParameters(parameters, state.readChartState(new URLSearchParams("pv=A")), "UTC", "default");
    assert.equal(parameters.has("stack"), false);
});

test("stack and split are read and written independently of each other", () => {
    for (const split of ["unit", "signal"]) {
        const query = `split=${split}&stack=true`;
        assert.equal(displayOf(query).stack, true, query);
        assert.equal(displayOf(query).split, split, query);
        assert.equal(written(query).get("stack"), "true", query);
        assert.equal(written(query).get("split"), split, query);
    }
    assert.equal(displayOf("split=unit").stack, false);
    assert.equal(written("split=unit").has("stack"), false);
});

test("the declaration of the address holds stack as a boolean with the default false, among the parameters of the page", () => {
    assert.deepEqual(declaration.components.parameters.stack.schema, { type: "boolean", default: false });
    const listed = Object.values(declaration.paths).flatMap((path) => Object.values(path)).flatMap((operation) => operation.parameters || []);
    assert.ok(listed.some((parameter) => parameter.$ref === "#/components/parameters/stack"));
});
