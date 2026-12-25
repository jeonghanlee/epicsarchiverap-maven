// The layers of the stacked drawing of the Trend: stackLayers() of aa/chart/series.js gives every series, at every time one
// of them has a sample, an arriving and a leaving value, and stands its layer on the sums of those of the series before
// it. The expected layers are worked by hand from the samples and from this rule: a run of connected samples ends at its
// last sample when another run follows it, and at that sample plus the gap when none does; the arriving value at a time is
// that of the run that started before it and has not ended before it, the leaving value that of the run that started at
// or before it and ends after it; a value is held from its sample until the next one. heldObservation() of
// aa/chart/cursors.js ends the last run by the same rule and takes the gap as a difference of two times, so that it can
// differ at that end when the gap is not a whole number of milliseconds. Every sample is an entry of its layer: the last
// sample at a time of a run that leaves stands on the leaving sum, any other sample of a run that arrives on the arriving
// sum, and a sample of a run that does neither on the sum of the values the series before it have at that time: for each,
// the value of its last sample at the time or, with no sample there, the value it goes on with, or else the one it reaches
// the time with. The last case draws its samples from a seed and compares the layers with values computed from the samples
// alone.
import test from "node:test";
import assert from "node:assert/strict";
import "./load-d3.mjs";

const { layerHeight, layerLowAt, stackLayers } = await import("../../../main/org/epics/archiverappliance/staticcontent/js/aa/chart/series.js");

const GAP_MS = 15;
/** The runs of each layer by name, with the value each sample of its series is drawn at, in the order of the samples. */
const layersOf = (series, held, gapOf = () => GAP_MS) => {
    const layers = stackLayers(series, gapOf, held);
    return Object.fromEntries(series.map((s) => [s.name, { runs: layers.get(s.name).runs, heights: s.points.map((p) => layerHeight(layers.get(s.name), p, held)) }]));
};
const at = (t, low, high) => ({ t, low, high });

/** The runs of each layer by name. */
const runsOf = (series, held, gapOf = () => GAP_MS) =>
    Object.fromEntries([...stackLayers(series, gapOf, held)].map(([name, layer]) => [name, layer.runs]));

test("held values: each layer stands on the value the layer below holds at that time", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }] };
    const b = { name: "B", points: [{ t: 5, v: 10 }, { t: 10, v: 20 }] };
    assert.deepEqual(layersOf([a, b], true), {
        A: { runs: [[at(0, 0, 1), at(5, 0, 1), at(10, 0, 2)]], heights: [1, 2] },
        B: { runs: [[at(5, 1, 11), at(10, 2, 22)]], heights: [11, 22] },
    });
});

test("interpolated values: between two connected samples a layer adds the value on the straight line", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }] };
    const b = { name: "B", points: [{ t: 5, v: 10 }, { t: 10, v: 20 }] };
    assert.deepEqual(layersOf([a, b], false), {
        A: { runs: [[at(0, 0, 1), at(5, 0, 1.5), at(10, 0, 2)]], heights: [1, 2] },
        B: { runs: [[at(5, 1.5, 11.5), at(10, 2, 22)]], heights: [11.5, 22] },
    });
});

test("a gap: a layer ends at the last sample before the gap and starts again after it; the layer above stands on it up to that sample and from its next one", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }, { t: 40, v: 3 }] };
    const b = { name: "B", points: [0, 10, 20, 30, 40].map((t) => ({ t, v: 5 })) };
    assert.deepEqual(layersOf([a, b], true), {
        A: { runs: [[at(0, 0, 1), at(10, 0, 2)], [at(40, 0, 3)]], heights: [1, 2, 3] },
        B: { runs: [[at(0, 1, 6), at(10, 2, 7), at(10, 0, 5), at(20, 0, 5), at(30, 0, 5), at(40, 0, 5), at(40, 3, 8)]], heights: [6, 5, 5, 5, 8] },
    });
});

test("a gap in the only series: its layer is two runs", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }, { t: 40, v: 3 }] };
    assert.deepEqual(layersOf([a], true), {
        A: { runs: [[at(0, 0, 1), at(10, 0, 2)], [at(40, 0, 3)]], heights: [1, 2, 3] },
    });
});

test("a series whose run ends while the one above has no sample for long: the layer above stands on it up to that time, on nothing after it, and on it again from its next sample", () => {
    const a = { name: "A", points: [0, 10, 100].map((t) => ({ t, v: 1 })) };
    const b = { name: "B", points: [0, 10, 60, 100].map((t) => ({ t, v: 2 })) };
    assert.deepEqual(layersOf([a, b], true, (s) => (s.name === "A" ? GAP_MS : Infinity)), {
        A: { runs: [[at(0, 0, 1), at(10, 0, 1)], [at(100, 0, 1)]], heights: [1, 1, 1] },
        B: { runs: [[at(0, 1, 3), at(10, 1, 3), at(10, 0, 2), at(60, 0, 2), at(100, 0, 2), at(100, 1, 3)]], heights: [3, 2, 2, 3] },
    });
});

test("a gap that is not a whole number of milliseconds: the layer of a series reaches the time its value ends, where the layer above leaves it", () => {
    const gap = 1.001 * 1000;
    const end = 1000 + gap;
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 1000, v: 1 }] };
    const b = { name: "B", points: [0, 1000, 3000].map((t) => ({ t, v: 2 })) };
    assert.ok(end - 1000 > gap);
    assert.deepEqual(layersOf([a, b], true, (s) => (s.name === "A" ? gap : Infinity)), {
        A: { runs: [[at(0, 0, 1), at(1000, 0, 1), at(end, 0, 1)]], heights: [1, 1] },
        B: { runs: [[at(0, 1, 3), at(1000, 1, 3), at(end, 1, 3), at(end, 0, 2), at(3000, 0, 2)]], heights: [3, 3, 2] },
    });
});

test("two samples of a series at one time, the second after a lost connection: the first is a run of its own and the layer above stands on the second", () => {
    const p = { name: "P", points: [{ t: 0, v: 5 }, { t: 0, v: 7, g: true }, { t: 10, v: 7 }] };
    const q = { name: "Q", points: [{ t: 0, v: 1 }, { t: 10, v: 1 }] };
    assert.deepEqual(layersOf([p, q], true, () => Infinity), {
        P: { runs: [[at(0, 0, 5)], [at(0, 0, 7), at(10, 0, 7)]], heights: [5, 7, 7] },
        Q: { runs: [[at(0, 7, 8), at(10, 7, 8)]], heights: [8, 8] },
    });
});

test("a series without a value at a time adds nothing there: later than the gap after its last sample, before its first, or with no sample", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 1 }] };
    const b = { name: "B", points: [0, 10, 20, 30].map((t) => ({ t, v: 2 })) };
    const c = { name: "C", points: [{ t: 20, v: 4 }, { t: 30, v: 4 }] };
    const d = { name: "D", points: [] };
    assert.deepEqual(layersOf([a, b, c, d], true), {
        A: { runs: [[at(0, 0, 1), at(10, 0, 1), at(20, 0, 1), at(25, 0, 1)]], heights: [1, 1] },
        B: { runs: [[at(0, 1, 3), at(10, 1, 3), at(20, 1, 3), at(25, 1, 3), at(25, 0, 2), at(30, 0, 2)]], heights: [3, 3, 3, 2] },
        C: { runs: [[at(20, 3, 7), at(25, 3, 7), at(25, 2, 6), at(30, 2, 6)]], heights: [7, 6] },
        D: { runs: [], heights: [] },
    });
});

test("the low of a layer at a time between its entries, held: that of the last entry at or before the time, and none outside its runs", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }, { t: 40, v: 3 }] };
    const b = { name: "B", points: [0, 10, 20, 30, 40].map((t) => ({ t, v: 5 })) };
    const runs = stackLayers([a, b], () => GAP_MS, true).get("B").runs;
    assert.deepEqual([-1, 5, 10, 15, 35, 40, 41].map((t) => layerLowAt(runs, t, true)), [null, 1, 0, 0, 0, 3, null]);
});

test("the low of a layer at a time between its entries, interpolated: on the straight line between the two entries", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 2 }] };
    const b = { name: "B", points: [{ t: 5, v: 10 }, { t: 10, v: 20 }] };
    const runs = stackLayers([a, b], () => GAP_MS, false).get("B").runs;
    assert.deepEqual([5, 7.5, 10].map((t) => layerLowAt(runs, t, false)), [1.5, 1.75, 2]);
    assert.equal(layerLowAt(runs, 7.5, true), 1.5);
});

// P has a sample at 0 and, after a lost connection, another at the same time; Q is drawn above it.
const P = { name: "P", points: [{ t: -5, v: 5 }, { t: 0, v: 5 }, { t: 0, v: 7, g: true }, { t: 10, v: 7 }] };
const Q = { name: "Q", points: [{ t: -5, v: 1 }, { t: 0, v: 1 }, { t: 10, v: 1 }] };

test("a run that ends at the time the next one starts, held: it reaches that time, and the layer above stands on it up to there and on the next run from there", () => {
    assert.deepEqual(runsOf([P, Q], true, () => Infinity), {
        P: [[at(-5, 0, 5), at(0, 0, 5)], [at(0, 0, 7), at(10, 0, 7)]],
        Q: [[at(-5, 5, 6), at(0, 5, 6), at(0, 7, 8), at(10, 7, 8)]],
    });
});

test("a run that ends at the time the next one starts, interpolated: the layer above does not rise before that time", () => {
    const runs = runsOf([P, Q], false, () => Infinity).Q;
    assert.deepEqual([-5, -2.5, 0, 5].map((t) => layerLowAt(runs, t, false)), [5, 5, 7, 7]);
});

test("two samples at one time, the second after a lost connection: each is drawn at its own value on the sum it stands on, the first on the arriving one and the second on the leaving one", () => {
    for (const held of [true, false]) {
        const layers = layersOf([P, Q], held, () => Infinity);
        assert.deepEqual([layers.P.heights, layers.Q.heights], [[5, 5, 7, 7], [6, 8, 8]]);
        assert.deepEqual(layers.Q.runs, [[at(-5, 5, 6), at(0, 5, 6), at(0, 7, 8), at(10, 7, 8)]]);
    }
});

test("three samples at one time, each after a lost connection: the one in the middle is a run of its own, and its entry holds its value", () => {
    const p = { name: "P", points: [{ t: -5, v: 5 }, { t: 0, v: 5 }, { t: 0, v: 60, g: true }, { t: 0, v: 7, g: true }, { t: 10, v: 7 }] };
    assert.deepEqual(layersOf([p, Q], true, () => Infinity), {
        P: { runs: [[at(-5, 0, 5), at(0, 0, 5)], [at(0, 0, 60)], [at(0, 0, 7), at(10, 0, 7)]], heights: [5, 5, 60, 7, 7] },
        Q: { runs: [[at(-5, 5, 6), at(0, 5, 6), at(0, 7, 8), at(10, 7, 8)]], heights: [6, 8, 8] },
    });
});

test("a sample alone between two lost connections, at the time the run of the series below ends: it stands on the value that series has at that time", () => {
    const x = { name: "X", points: [{ t: 0, v: 2 }, { t: 10, v: 2 }, { t: 30, v: 2, g: true }] };
    const y = { name: "Y", points: [{ t: 10, v: 3 }, { t: 30, v: 3, g: true }] };
    assert.deepEqual(layersOf([x, y], true, () => Infinity), {
        X: { runs: [[at(0, 0, 2), at(10, 0, 2)], [at(30, 0, 2)]], heights: [2, 2, 2] },
        Y: { runs: [[at(10, 2, 5)], [at(30, 2, 5)]], heights: [5, 5] },
    });
    // The run of X2 ends at 25, the gap after its last sample, where it has no sample.
    const x2 = { name: "X2", points: [{ t: 0, v: 2 }, { t: 10, v: 2 }] };
    const y2 = { name: "Y2", points: [{ t: 10, v: 3 }, { t: 25, v: 3, g: true }, { t: 40, v: 3, g: true }] };
    assert.deepEqual(layersOf([x2, y2], true), {
        X2: { runs: [[at(0, 0, 2), at(10, 0, 2), at(25, 0, 2)]], heights: [2, 2] },
        Y2: { runs: [[at(10, 2, 5)], [at(25, 2, 5)], [at(40, 0, 3)]], heights: [5, 5, 3] },
    });
});

// V has two samples of one value at 0, the second after a lost connection, above P.
const V = { name: "V", points: [{ t: -5, v: 1 }, { t: 0, v: 1 }, { t: 0, v: 1, g: true }, { t: 10, v: 1 }] };

test("a pin with the time and the value of a sample is drawn where that sample is, and of two such samples where the last is", () => {
    const layers = stackLayers([P, V], () => Infinity, true);
    assert.deepEqual(V.points.map((p) => layerHeight(layers.get("V"), p, true)), [6, 6, 8, 8]);
    assert.deepEqual([{ t: -5, v: 1 }, { t: 0, v: 1 }, { t: 10, v: 1 }].map((pin) => layerHeight(layers.get("V"), pin, true)), [6, 8, 8]);
    assert.deepEqual([{ t: 0, v: 5 }, { t: 0, v: 7 }].map((pin) => layerHeight(layers.get("P"), pin, true)), [5, 7]);
    // W has two values at 0: the pin of the first stands with it on the arriving sum, below the low of the last run.
    const w = { name: "W", points: [{ t: -5, v: 1 }, { t: 0, v: 1 }, { t: 0, v: 2, g: true }, { t: 10, v: 2 }] };
    const above = stackLayers([P, w], () => Infinity, true).get("W");
    assert.deepEqual([{ t: 0, v: 1 }, { t: 0, v: 2 }].map((pin) => layerHeight(above, pin, true)), [6, 9]);
});

test("a pin with a value no sample has at its time stands on the low of the layer there, in the last run that holds the time, and on zero outside the runs", () => {
    const layers = stackLayers([P, V], () => Infinity, true);
    assert.deepEqual([{ t: -2, v: 2 }, { t: 0, v: 2 }, { t: 4, v: 2 }, { t: 20, v: 2 }].map((pin) => layerHeight(layers.get("V"), pin, true)), [7, 9, 9, 2]);
    assert.deepEqual([-2, 0, 4, 20].map((time) => layerLowAt(layers.get("V").runs, time, true)), [5, 7, 7, null]);
});

test("two connected samples at one time in a series and in the one above it: the first of each stands on the arriving sum and the second on the leaving sum", () => {
    const l = { name: "L", points: [{ t: 0, v: 2 }, { t: 10, v: 2 }, { t: 10, v: 6 }, { t: 20, v: 6 }] };
    const u = { name: "U", points: [{ t: 0, v: 1 }, { t: 10, v: 1 }, { t: 10, v: 3 }, { t: 20, v: 3 }] };
    assert.deepEqual(layersOf([l, u], true, () => Infinity), {
        L: { runs: [[at(0, 0, 2), at(10, 0, 2), at(10, 0, 6), at(20, 0, 6)]], heights: [2, 2, 6, 6] },
        U: { runs: [[at(0, 2, 3), at(10, 2, 3), at(10, 6, 9), at(20, 6, 9)]], heights: [3, 3, 9, 9] },
    });
});

// Lone has a sample alone at 0, at 10 and at 20, each after a lost connection; the last goes on.
const LONE = { name: "B", points: [{ t: 0, v: 3 }, { t: 10, v: 3, g: true }, { t: 20, v: 3, g: true }] };

test("samples alone in a series and in the one above it, at the same times: each sample above stands on the sample below it", () => {
    const x = { name: "X", points: [{ t: 0, v: 2 }, { t: 10, v: 2, g: true }, { t: 20, v: 2, g: true }] };
    for (const held of [true, false]) {
        assert.deepEqual(layersOf([x, LONE], held, () => Infinity), {
            X: { runs: [[at(0, 0, 2)], [at(10, 0, 2)], [at(20, 0, 2)]], heights: [2, 2, 2] },
            B: { runs: [[at(0, 2, 5)], [at(10, 2, 5)], [at(20, 2, 5)]], heights: [5, 5, 5] },
        });
    }
});

test("two connected samples at the time their run ends: a sample alone above stands on the last of them", () => {
    const a = { name: "A", points: [{ t: 0, v: 1 }, { t: 10, v: 1 }, { t: 10, v: 6 }, { t: 20, v: 2, g: true }] };
    assert.deepEqual(layersOf([a, LONE], true, () => Infinity), {
        A: { runs: [[at(0, 0, 1), at(10, 0, 1), at(10, 0, 6)], [at(20, 0, 2)]], heights: [1, 1, 6, 2] },
        B: { runs: [[at(0, 1, 4)], [at(10, 6, 9)], [at(20, 2, 5)]], heights: [4, 9, 5] },
    });
});

test("a sample alone of value zero at the time the run before it ends: a sample alone above stands on the zero", () => {
    const a = { name: "A", points: [{ t: 0, v: 4 }, { t: 10, v: 4 }, { t: 10, v: 0, g: true }, { t: 20, v: 1, g: true }] };
    assert.deepEqual(layersOf([a, LONE], true, () => Infinity), {
        A: { runs: [[at(0, 0, 4), at(10, 0, 4)], [at(10, 0, 0)], [at(20, 0, 1)]], heights: [4, 4, 0, 1] },
        B: { runs: [[at(0, 4, 7)], [at(10, 0, 3)], [at(20, 1, 4)]], heights: [7, 3, 4] },
    });
});

test("a value below zero and a value of zero: the layer above stands on the value as it is", () => {
    const a = { name: "A", points: [{ t: 0, v: -2 }, { t: 10, v: 0 }] };
    const b = { name: "B", points: [{ t: 0, v: 3 }, { t: 10, v: 3 }] };
    assert.deepEqual(layersOf([a, b], true), {
        A: { runs: [[at(0, 0, -2), at(10, 0, 0)]], heights: [-2, 0] },
        B: { runs: [[at(0, -2, 1), at(10, 0, 3)]], heights: [1, 3] },
    });
});

// ---- the layers of sets of samples drawn from a seed, against values computed from the samples alone ----

const near = (a, b) => Math.abs(a - b) < 1e-9;
/** Whether sample k of pts starts a run: the connection was lost before it, or it is further than gap from the one before. */
const startsRun = (pts, k, gap) => Boolean(pts[k].g) || pts[k].t - pts[k - 1].t > gap;
/** The value at t on the straight line from sample a to sample b. */
const onLine = (a, b, t) => a.v + ((b.v - a.v) * (t - a.t)) / (b.t - a.t);
/** The index of the last sample of pts that holds the condition, or -1; the samples that hold it come first. */
const lastWhere = (pts, holds) => pts.filter(holds).length - 1;

/** The value of pts at a time that is no time of a sample and no end of a run, or null where pts has none. */
function valueBetween(pts, gap, held, m) {
    const i = lastWhere(pts, (p) => p.t < m);
    if (i < 0) {
        return null;
    }
    const sample = pts[i];
    const next = pts[i + 1];
    if (!next) {
        return m <= sample.t + gap ? sample.v : null;
    }
    if (startsRun(pts, i + 1, gap)) {
        return null;
    }
    return held ? sample.v : onLine(sample, next, m);
}

/** The value pts reaches a time with, from the samples before it, or null where no run reaches the time. */
function valueArriving(pts, gap, held, t) {
    const i = lastWhere(pts, (p) => p.t < t);
    if (i < 0) {
        return null;
    }
    const sample = pts[i];
    const next = pts[i + 1];
    if (!next) {
        return t <= sample.t + gap ? sample.v : null;
    }
    if (startsRun(pts, i + 1, gap)) {
        return null;
    }
    if (next.t === t) {
        return next.v;
    }
    return held ? sample.v : onLine(sample, next, t);
}

/** The value pts goes on with after a time, or null where no run goes on from the time. */
function valueLeaving(pts, gap, held, t) {
    const i = lastWhere(pts, (p) => p.t <= t);
    if (i < 0) {
        return null;
    }
    const sample = pts[i];
    const next = pts[i + 1];
    if (!next) {
        return t < sample.t + gap ? sample.v : null;
    }
    if (startsRun(pts, i + 1, gap)) {
        return null;
    }
    return held || sample.t === t ? sample.v : onLine(sample, next, t);
}

/** The value pts has at a time itself: that of its last sample there or, with no sample there, the one it goes on with, or else the one it reaches the time with. */
function valueAt(pts, gap, held, t) {
    const here = pts.filter((p) => p.t === t);
    return here.length ? here[here.length - 1].v : valueLeaving(pts, gap, held, t) ?? valueArriving(pts, gap, held, t);
}

/** {low, high} of a layer (its runs) at a time between two of its times, or null where no run holds the time. */
function layerBetween(runs, m, held) {
    for (const run of runs) {
        const k = lastWhere(run, (entry) => entry.t < m);
        if (k < 0 || k + 1 >= run.length) {
            continue;
        }
        const from = run[k];
        const to = run[k + 1];
        if (held) {
            return { low: from.low, high: from.high };
        }
        const share = (m - from.t) / (to.t - from.t);
        return { low: from.low + (to.low - from.low) * share, high: from.high + (to.high - from.high) * share };
    }
    return null;
}

/**
 * The entries a layer must hold at a time, in order, each with the number of the run of samples it belongs to: sums are
 * {arriving, leaving, at} of the series before it, and pts the samples of its own series.
 */
function entriesWanted(pts, gap, held, t, sums) {
    const arriving = valueArriving(pts, gap, held, t);
    const leaving = valueLeaving(pts, gap, held, t);
    const here = pts.map((p, k) => k).filter((k) => pts[k].t === t);
    if (!here.length) {
        const wanted = [];
        if (arriving !== null) {
            wanted.push({ low: sums.arriving, high: sums.arriving + arriving, group: 0 });
        }
        if (leaving !== null && !(arriving !== null && near(sums.leaving, sums.arriving) && near(leaving, arriving))) {
            wanted.push({ low: sums.leaving, high: sums.leaving + leaving, group: 0 });
        }
        return wanted;
    }
    const groups = [[here[0]]];
    for (const k of here.slice(1)) {
        if (startsRun(pts, k, gap)) {
            groups.push([k]);
        } else {
            groups[groups.length - 1].push(k);
        }
    }
    const wanted = [];
    groups.forEach((group, g) => {
        const arrives = g === 0 && arriving !== null;
        const leaves = g === groups.length - 1 && leaving !== null;
        if (arrives && leaves && group.length === 1 && !near(sums.arriving, sums.leaving)) {
            wanted.push({ low: sums.arriving, high: sums.arriving + pts[group[0]].v, group: g });
        }
        group.forEach((k, n) => {
            const low = leaves && n === group.length - 1 ? sums.leaving : arrives ? sums.arriving : leaves ? sums.leaving : sums.at;
            wanted.push({ low, high: low + pts[k].v, group: g });
        });
    });
    return wanted;
}

/** The value sample k of pts must be drawn at, on the sums ({arriving, leaving, at}) of the series before it at its time. */
function heightWanted(pts, gap, held, k, sums) {
    const t = pts[k].t;
    const goesOn = valueLeaving(pts, gap, held, t) !== null;
    let lastHere = k;
    while (lastHere + 1 < pts.length && pts[lastHere + 1].t === t) {
        lastHere += 1;
    }
    // The run of the sample arrives when it holds a sample before the time, and leaves when it holds the last sample at it.
    let arrives = false;
    for (let j = k; j > 0 && !startsRun(pts, j, gap); j -= 1) {
        if (pts[j - 1].t < t) {
            arrives = true;
            break;
        }
    }
    let inLeavingRun = goesOn;
    for (let j = k + 1; j <= lastHere; j += 1) {
        if (startsRun(pts, j, gap)) {
            inLeavingRun = false;
        }
    }
    const low = k === lastHere && goesOn ? sums.leaving : arrives ? sums.arriving : inLeavingRun ? sums.leaving : sums.at;
    return pts[k].v + low;
}

/** What stackLayers() gives for series that differs from the values computed from the samples, as a list of {kind, ...}. */
function differences(series, gapOf, held) {
    const layers = stackLayers(series, gapOf, held);
    const sampleTimes = series.flatMap((s) => s.points.map((p) => p.t));
    const lastTime = Math.max(...sampleTimes);
    const lastEnds = series.filter((s) => s.points.length).map((s) => s.points[s.points.length - 1].t + gapOf(s));
    const times = [...new Set(sampleTimes.concat(lastEnds.filter((t) => t < lastTime)))].sort((a, b) => a - b);
    const sumBefore = (position, valueOf, t) =>
        series.slice(0, position).reduce((sum, other) => sum + (valueOf(other.points, gapOf(other), held, t) ?? 0), 0);
    const sumsAt = (position, t) =>
        ({ arriving: sumBefore(position, valueArriving, t), leaving: sumBefore(position, valueLeaving, t), at: sumBefore(position, valueAt, t) });
    // A value no sample of the sets has, for a pin that is drawn with no sample.
    const PIN = 1.5;
    const bad = [];
    series.forEach((s, position) => {
        const pts = s.points;
        const gap = gapOf(s);
        const layer = layers.get(s.name);
        // Between two times: the layer, and a pin there.
        for (let i = 0; i + 1 < times.length; i += 1) {
            const m = (times[i] + times[i + 1]) / 2;
            const want = valueBetween(pts, gap, held, m);
            const sum = sumBefore(position, valueBetween, m);
            const got = layerBetween(layer.runs, m, held);
            if (want === null ? got !== null : !got || !near(got.low, sum) || !near(got.high, sum + want)) {
                bad.push({ kind: "area", name: s.name, m, want, sum, got });
            }
            if (want !== null && !near(layerHeight(layer, { t: m, v: PIN }, held), PIN + sum)) {
                bad.push({ kind: "pin between", name: s.name, m, want: PIN + sum, got: layerHeight(layer, { t: m, v: PIN }, held) });
            }
        }
        if (!layer.runs.every((run) => run.every((entry) => times.includes(entry.t)))) {
            bad.push({ kind: "entry at another time", name: s.name });
        }
        // At every time: the entries of the layer with their runs, and a pin there with a value no sample has.
        for (const t of times) {
            const sums = sumsAt(position, t);
            const want = entriesWanted(pts, gap, held, t, sums);
            const got = [];
            layer.runs.forEach((run, r) => run.forEach((entry) => {
                if (entry.t === t) {
                    got.push({ ...entry, r });
                }
            }));
            const same = got.length === want.length && got.every((entry, n) => near(entry.low, want[n].low) && near(entry.high, want[n].high));
            const split = same && got.every((entry, n) => n === 0 || (entry.r === got[n - 1].r) === (want[n].group === want[n - 1].group));
            if (!same || !split) {
                bad.push({ kind: "entries", name: s.name, t, want, got });
            }
            if (want.length) {
                const low = want[want.length - 1].low;
                const pin = layerHeight(layer, { t, v: PIN }, held);
                if (!near(pin, PIN + low)) {
                    bad.push({ kind: "pin at a time", name: s.name, t, want: PIN + low, got: pin });
                }
            }
        }
        // Every sample: the value it is drawn at, the entry that holds it, and a pin with its time and its value.
        const wants = pts.map((p, k) => heightWanted(pts, gap, held, k, sumsAt(position, p.t)));
        pts.forEach((p, k) => {
            const got = layerHeight(layer, p, held);
            if (!near(got, wants[k])) {
                bad.push({ kind: "mark", name: s.name, k, t: p.t, v: p.v, want: wants[k], got });
            }
            if (!layer.runs.some((run) => run.some((entry) => entry.t === p.t && near(entry.high, got)))) {
                bad.push({ kind: "sample without an entry", name: s.name, k });
            }
            const lastTwin = pts.reduce((found, q, n) => (q.t === p.t && q.v === p.v ? n : found), k);
            const pin = layerHeight(layer, { t: p.t, v: p.v }, held);
            if (!near(pin, wants[lastTwin])) {
                bad.push({ kind: "pin of a sample", name: s.name, k, want: wants[lastTwin], got: pin });
            }
        });
    });
    return bad;
}

/** A generator of numbers in [0, 1) from a seed (mulberry32). */
function generator(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let x = a;
        x = Math.imul(x ^ (x >>> 15), x | 1);
        x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

const SEED = 20261223;
const SETS = 20000;
const GAPS = [Infinity, Infinity, 3, 2.5, 1.001, 5];

test("sets of samples drawn from a seed, held and interpolated: the layers between the times, their entries at every time, the value every sample is drawn at and that of a pin agree with the values computed from the samples", () => {
    const random = generator(SEED);
    let runs = 0;
    let sameTime = 0;
    for (let n = 0; n < SETS; n += 1) {
        const series = [];
        const count = 1 + Math.floor(random() * 4);
        for (let c = 0; c < count; c += 1) {
            const length = Math.floor(random() * 9);
            const sampleTimes = [];
            for (let k = 0; k < length; k += 1) sampleTimes.push(Math.floor(random() * 12));
            sampleTimes.sort((a, b) => a - b);
            const points = sampleTimes.map((t, k) => ({ t, v: -3 + Math.floor(random() * 9), ...(k > 0 && random() < 0.25 ? { g: true } : {}) }));
            if (points.some((p, k) => k > 0 && points[k - 1].t === p.t)) sameTime += 1;
            series.push({ name: "S" + c, points, gap: GAPS[Math.floor(random() * GAPS.length)] });
        }
        if (!series.some((s) => s.points.length)) continue;
        for (const held of [true, false]) {
            const bad = differences(series, (s) => s.gap, held);
            runs += 1;
            assert.deepEqual(bad.slice(0, 2), [], JSON.stringify({ set: n, held, series }));
        }
    }
    // The sets hold what the claim is about: series with two samples at one time, in both shapes, and values from -3 to 5.
    assert.deepEqual({ runs, sameTime }, { runs: 38828, sameTime: 22268 });
});
