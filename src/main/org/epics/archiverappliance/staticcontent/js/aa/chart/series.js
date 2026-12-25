// The series of a chart: the samples that count, the gaps between them, the running statistics and the look of a line.

import { combination } from "./profile.js";

const d3 = globalThis.d3;

// The dash patterns and the colors of the lines come from the display profile in force (see profile.js).
export { DASHES } from "./profile.js";

/** The series with the samples whose value is a number; a series left without a sample is dropped. */
export function finiteSeries(series) {
    return series.map((s) => ({ ...s, points: s.points.filter((p) => Number.isFinite(p.v)) })).filter((s) => s.points.length);
}

// A line breaks before a point flagged g (the connection was lost before it) and, when gapMs is finite,
// where two points are further apart than gapMs. A monitored PV may be silent for long and keeps its value.
export function splitOnGaps(points, gapMs) {
    const parts = [];
    let current = [];
    for (const point of points) {
        const last = current[current.length - 1];
        if (last && (point.g || point.t - last.t > gapMs)) {
            parts.push(current);
            current = [];
        }
        current.push(point);
    }
    if (current.length) {
        parts.push(current);
    }
    return parts;
}

/**
 * The two values of points (sorted by t) at a time, asked for at times that do not decrease. A run of connected samples
 * ends at its last sample when another run follows it, and gapMs after that sample when none does. The arriving value
 * is that of the run that started before the time and has not ended before it; the leaving value is that of the run
 * that started at or before the time and ends after it. Of several samples at the time, the arriving value is the first
 * of its run and the leaving value the last. Between two samples, held true gives the value of the earlier one and
 * false the value on the straight line between them. Returns {arriving, leaving, groups}: arriving and leaving are
 * {v, part} with the index of the run, or null, and groups lists {part, at} for every run read, at being the samples it
 * has at the time. heldObservation() of cursors.js ends the last run by the same rule and takes the gap as a difference
 * of two times, so that it can differ at that end when gapMs is not a whole number.
 */
function sidesWalker(points, gapMs, held) {
    const parts = splitOnGaps(points, gapMs);
    const ends = parts.map((part, j) => part[part.length - 1].t + (j + 1 < parts.length ? 0 : gapMs));
    // For each run, the index of its first sample that is not before the last time asked.
    const cursor = parts.map(() => 0);
    // The last run that starts before the time, and the last that starts at or before it.
    let before = -1;
    let upTo = -1;
    const read = (j, t) => {
        const part = parts[j];
        let low = cursor[j];
        while (low < part.length && part[low].t < t) {
            low += 1;
        }
        cursor[j] = low;
        if (low < part.length && part[low].t === t) {
            let high = low;
            while (high + 1 < part.length && part[high + 1].t === t) {
                high += 1;
            }
            return { first: part[low].v, last: part[high].v, at: part.slice(low, high + 1) };
        }
        const earlier = part[low - 1];
        const next = part[low];
        const v = held || !next ? earlier.v : earlier.v + ((next.v - earlier.v) * (t - earlier.t)) / (next.t - earlier.t);
        return { first: v, last: v, at: [] };
    };
    return (t) => {
        while (upTo + 1 < parts.length && parts[upTo + 1][0].t <= t) {
            upTo += 1;
        }
        while (before + 1 < parts.length && parts[before + 1][0].t < t) {
            before += 1;
        }
        let arriving = null;
        let leaving = null;
        const groups = [];
        for (let j = Math.max(before, 0); j <= upTo; j += 1) {
            const value = read(j, t);
            if (j === before && t <= ends[j]) {
                arriving = { v: value.first, part: j };
            }
            if (j === upTo && t < ends[j]) {
                leaving = { v: value.last, part: j };
            }
            groups.push({ part: j, at: value.at });
        }
        return { arriving, leaving, groups };
    };
}

/**
 * The layers of a stacked drawing of series ([{name, points sorted by t}]), in their order. gapOf(series) is the gap
 * rule of a series; held true holds a value until the next sample (a step line), false interpolates between two
 * connected samples (a straight line). At every time one of the series has a sample, and at every time before the last
 * sample of all where the last run of one of them ends, a series has an arriving and a leaving value (see
 * sidesWalker()), and three sums are kept of the series before it: of their arriving values, of their leaving values,
 * and of the value each has at the time itself: that of its last sample there or, with no sample there, its leaving
 * value or else its arriving one. A layer holds an entry {t, low, high} for every sample of its series, and at a time
 * without one an entry for its arriving value on the arriving sum and one for its leaving value on the leaving sum, a
 * single entry where the two are equal. The last sample at a time of a run that leaves stands on the leaving sum; any
 * other sample of a run that arrives stands on the arriving sum, any other of a run that leaves on the leaving sum, and
 * a sample of a run that does neither on the sum at the time. A single sample of a run that arrives and leaves follows
 * an entry of its value on the arriving sum when the two sums differ. Returns a Map of name to {runs, heights,
 * samplesAt}: runs are the connected stretches of the layer, one for every run of samples that has an entry, heights is
 * a Map of sample to the high of its entry, and samplesAt a Map of time to the samples at it.
 */
export function stackLayers(series, gapOf, held = true) {
    const sampleTimes = series.flatMap((s) => s.points.map((p) => p.t));
    const lastTime = d3.max(sampleTimes);
    const ends = series.filter((s) => s.points.length).map((s) => s.points[s.points.length - 1].t + gapOf(s));
    const times = [...new Set(sampleTimes.concat(ends.filter((t) => t < lastTime)))].sort((a, b) => a - b);
    const sumArriving = new Array(times.length).fill(0);
    const sumLeaving = new Array(times.length).fill(0);
    const sumAt = new Array(times.length).fill(0);
    const layers = new Map();
    for (const s of series) {
        const sidesAt = sidesWalker(s.points, gapOf(s), held);
        const runs = [];
        const heights = new Map();
        const samplesAt = new Map();
        let run = [];
        let runPart = -1;
        times.forEach((t, i) => {
            const { arriving, leaving, groups } = sidesAt(t);
            const lowArriving = sumArriving[i];
            const lowLeaving = sumLeaving[i];
            let lastHere = null;
            for (const { part, at } of groups) {
                const arrives = arriving !== null && arriving.part === part;
                const leaves = leaving !== null && leaving.part === part;
                const entries = [];
                if (!at.length) {
                    if (arrives) {
                        entries.push({ t, low: lowArriving, high: lowArriving + arriving.v });
                    }
                    if (leaves && !(arrives && lowLeaving === lowArriving && leaving.v === arriving.v)) {
                        entries.push({ t, low: lowLeaving, high: lowLeaving + leaving.v });
                    }
                } else {
                    if (arrives && leaves && at.length === 1 && lowArriving !== lowLeaving) {
                        entries.push({ t, low: lowArriving, high: lowArriving + at[0].v });
                    }
                    at.forEach((point, n) => {
                        const last = leaves && n === at.length - 1;
                        const low = last || (leaves && !arrives) ? lowLeaving : arrives ? lowArriving : sumAt[i];
                        entries.push({ t, low, high: low + point.v });
                        heights.set(point, low + point.v);
                    });
                    samplesAt.set(t, (samplesAt.get(t) || []).concat(at));
                    lastHere = at[at.length - 1];
                }
                if (!entries.length) {
                    continue;
                }
                if (run.length && runPart !== part) {
                    runs.push(run);
                    run = [];
                }
                run.push(...entries);
                runPart = part;
            }
            sumArriving[i] += arriving ? arriving.v : 0;
            sumLeaving[i] += leaving ? leaving.v : 0;
            sumAt[i] += lastHere ? lastHere.v : leaving ? leaving.v : arriving ? arriving.v : 0;
        });
        if (run.length) {
            runs.push(run);
        }
        layers.set(s.name, { runs, heights, samplesAt });
    }
    return layers;
}

/**
 * The low of a layer (its runs, as stackLayers() returns them) at a time, read in the last run that holds the time:
 * held true gives that of the last entry at or before the time, false the one on the straight line from that entry to
 * the next. null at a time outside the runs.
 */
export function layerLowAt(runs, t, held = true) {
    const run = runs.filter((entries) => entries[0].t <= t && t <= entries[entries.length - 1].t).pop();
    if (!run) {
        return null;
    }
    let index = 0;
    while (index + 1 < run.length && run[index + 1].t <= t) {
        index += 1;
    }
    const at = run[index];
    const next = run[index + 1];
    return held || !next ? at.low : at.low + ((next.low - at.low) * (t - at.t)) / (next.t - at.t);
}

/**
 * The value a sample or a pin ({t, v}) of a series is drawn at in its layer (as stackLayers() returns it): for a
 * sample, the high of its entry; for a pin with the time and the value of a sample, that of the last such sample; for
 * any other pin, its value on the low of the layer at its time, or on zero where the layer has none.
 */
export function layerHeight(layer, point, held = true) {
    const own = layer.heights.get(point);
    if (own !== undefined) {
        return own;
    }
    const same = (layer.samplesAt.get(point.t) || []).filter((sample) => sample.v === point.v);
    if (same.length) {
        return layer.heights.get(same[same.length - 1]);
    }
    return point.v + (layerLowAt(layer.runs, point.t, held) ?? 0);
}

/** The mean and the standard deviation of the last `size` values at each position of values (a shorter window at the start). */
export function movingStats(values, size) {
    const out = [];
    for (let i = 0; i < values.length; i += 1) {
        const window = values.slice(Math.max(0, i - size + 1), i + 1);
        const mean = d3.mean(window);
        out.push({ mean, deviation: window.length > 1 ? d3.deviation(window) : 0 });
    }
    return out;
}

/** The look of the line of the series at position slot of a chart: the combination of the profile in force and the width. */
export function lineLook(series, slot) {
    const combo = combination(slot);
    return { color: combo.color, dash: combo.dash || null, marker: combo.marker, width: series.focus ? 2.5 : series.quiet ? 1.2 : 1.8 };
}

/** The path of the marker of a combination, centered on the origin, by the name of its d3 symbol. */
export function markerPath(name, size = 30) {
    const types = { circle: d3.symbolCircle, square: d3.symbolSquare, triangle: d3.symbolTriangle, diamond: d3.symbolDiamond, cross: d3.symbolCross };
    return d3.symbol().type(types[name] || d3.symbolCircle).size(size)();
}
