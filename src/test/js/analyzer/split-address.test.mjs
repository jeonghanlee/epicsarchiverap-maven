// The split of the Trend in the address: aa/chart/state.js reads and writes the three choices of the parameter split
// (none, unit, signal), an unknown value is the default, and docs/analyzer-address.openapi.json declares the same three.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.window ??= { localStorage: { getItem: () => null, setItem: () => {} }, addEventListener: () => {}, location: { hash: "", search: "" } };
globalThis.document ??= { documentElement: { dataset: {} }, readyState: "loading", querySelectorAll: () => [], querySelector: () => null,
    addEventListener: () => {}, dispatchEvent: () => {}, createElement: () => ({ style: {}, getContext: () => null }) };
globalThis.localStorage ??= globalThis.window.localStorage;

const state = await import("../../../main/org/epics/archiverappliance/staticcontent/js/aa/chart/state.js");
const declaration = JSON.parse(readFileSync(new URL("../../../../docs/analyzer-address.openapi.json", import.meta.url), "utf8"));

/** The value of split that an address gives the chart. */
const splitOf = (query) => state.readChartState(new URLSearchParams(query)).display.split;
/** The parameters that the chart state read from an address writes back. */
const written = (query) => {
    const parameters = new URLSearchParams();
    state.writeChartParameters(parameters, state.readChartState(new URLSearchParams(query)), "UTC", "default");
    return parameters;
};

test("an address with split=signal is read as the split by signal and written back", () => {
    assert.equal(splitOf("pv=A&pv=B&split=signal"), "signal");
    assert.equal(written("pv=A&pv=B&split=signal").get("split"), "signal");
});

test("an address with split=unit keeps its meaning and is written back", () => {
    assert.equal(splitOf("split=unit"), "unit");
    assert.equal(written("split=unit").get("split"), "unit");
});

test("an address without split, or with an unknown value of it, gives the default, which is not written", () => {
    for (const query of ["pv=A", "split=grid", "split=", "split=Signal"]) {
        assert.equal(splitOf(query), "none", query);
        assert.equal(written(query).has("split"), false, query);
    }
});

test("the declaration of the address holds the three values of split and the default none", () => {
    const schema = declaration.components.parameters.split.schema;
    assert.deepEqual([...schema.enum].sort(), ["none", "signal", "unit"]);
    assert.equal(schema.default, "none");
});
