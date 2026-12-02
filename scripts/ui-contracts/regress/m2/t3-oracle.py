#!/usr/bin/env python3
"""Independent oracle for the Analyzer export: rebuilds the expected CSV rows from the retrieval JSON the page received
and compares the page's CSV against them. Timestamps are integer nanoseconds, the interpolation uses exact fractions,
and the comparison is exact for timestamps, quality, reasons and alarm fields, with the contract's tolerance for
generated values. Prints a JSON verdict and exits 1 on any mismatch.

python3 -I t3-oracle.py --case raw|plot|optimized|interpolated|statistics --csv FILE --from ISO --to ISO
    --pv NAME --json FILE [--pv NAME --json FILE ...] [--min FILE --max FILE ...] [--at-time FILE]
    [--step SECONDS] [--gap SECONDS] [--zone ZONE] [--time iso|unixms] [--format source|fixed|exponential]
    [--precision N] [--layout long|wide] [--alarms 0|1] [--units 0|1] [--stats-range visible|selected]
"""
import argparse
import csv
import json
import math
import statistics
import sys
from datetime import datetime, timedelta, timezone
from fractions import Fraction
from zoneinfo import ZoneInfo

NS = 10 ** 9


def parse_iso(text):
    """Integer nanoseconds of an ISO 8601 time with millisecond precision in UTC (Z)."""
    value = datetime.fromisoformat(text.replace("Z", "+00:00"))
    seconds = (value - datetime(1970, 1, 1, tzinfo=timezone.utc)) // timedelta(seconds=1)
    return seconds * NS + value.microsecond * 1000


def parse_duration(text):
    if text is None or text.strip() == "" or text.strip() == "none":
        return None
    whole, _, fraction = text.strip().partition(".")
    return int(whole) * NS + int((fraction or "").ljust(9, "0"))


def iso_text(nanos, zone):
    seconds, rest = divmod(nanos, NS)
    moment = datetime.fromtimestamp(seconds, ZoneInfo(zone))
    offset = moment.utcoffset()
    total = int(offset.total_seconds())
    sign = "-" if total < 0 else "+"
    total = abs(total)
    fraction = "" if rest == 0 else "." + f"{rest:09d}".rstrip("0")
    return f"{moment.year:04d}-{moment.month:02d}-{moment.day:02d}T{moment.hour:02d}:{moment.minute:02d}:{moment.second:02d}{fraction}{sign}{total // 3600:02d}:{(total % 3600) // 60:02d}"


def unixms_text(nanos):
    whole, rest = divmod(nanos, 10 ** 6)
    return str(whole) if rest == 0 else f"{whole}." + f"{rest:06d}".rstrip("0")


def time_text(nanos, form, zone):
    return unixms_text(nanos) if form == "unixms" else iso_text(nanos, zone)


def records_of(document):
    """The records of a getData.json document: (nanos, value or None, text, severity, status, lost)."""
    out = []
    if not document:
        return out
    for sample in document[0].get("data", []):
        val = sample.get("val")
        finite = isinstance(val, (int, float)) and not isinstance(val, bool) and math.isfinite(val)
        fields = sample.get("fields") or {}
        lost = False
        try:
            lost = float(fields.get("cnxlostepsecs", 0)) > 0 or fields.get("startup") == "true" or fields.get("connectionChange") == "true"
        except (TypeError, ValueError):
            lost = False
        out.append({"t": int(sample["secs"]) * NS + int(sample.get("nanos", 0) or 0), "v": float(val) if finite else None,
                    "text": None if finite else json.dumps(val), "severity": int(sample.get("severity", 0) or 0),
                    "status": int(sample.get("status", 0) or 0), "lost": bool(lost)})
    return out


def unit_of(document):
    return (document[0].get("meta") or {}).get("EGU", "") if document else ""


def value_matches(actual_text, expected, form, precision):
    """Whether the page's value text equals the expected value under the format: numerically for the stored and the
    exponential forms (the two languages write exponents differently), exactly for fixed decimals."""
    if expected is None:
        return actual_text == ""
    if isinstance(expected, str):
        return actual_text == expected
    if form == "fixed":
        return actual_text == f"{expected:.{precision}f}"
    try:
        return float(actual_text) == float(expected) or (form == "exponential" and float(actual_text) == float(f"{expected:.{precision}e}"))
    except ValueError:
        return False


def interpolate(preceding, records, start, end, step, gap):
    """The rows of the Interpolated Export Contract for one PV, with exact fractions for generated values."""
    observations = []
    if preceding:
        observations.append(dict(preceding))
    observations.extend(r for r in records if r["t"] >= start)
    observations.sort(key=lambda r: r["t"])
    collapsed = []
    for observation in observations:
        if collapsed and collapsed[-1]["t"] == observation["t"]:
            last = collapsed[-1]
            same = last["v"] == observation["v"] and last["text"] == observation["text"] and last["severity"] == observation["severity"] \
                and last["status"] == observation["status"] and last["lost"] == observation["lost"]
            if not same:
                last["conflict"] = True
            continue
        collapsed.append({**observation, "conflict": False})
    if preceding and len(collapsed) > 1 and collapsed[0]["t"] < start and collapsed[1]["t"] == start:
        collapsed.pop(0)

    def valid(o):
        return o["v"] is not None and not o["conflict"] and 0 <= o["severity"] <= 2

    rows = []
    index = 0
    t = start
    while t <= end:
        while index < len(collapsed) and collapsed[index]["t"] < t:
            index += 1
        at = collapsed[index] if index < len(collapsed) and collapsed[index]["t"] == t else None
        if at is not None:
            if at["conflict"]:
                rows.append({"t": t, "quality": "missing", "reason": "conflicting_timestamp"})
            elif at["v"] is None:
                rows.append({"t": t, "quality": "missing", "reason": "invalid_input"})
            else:
                rows.append({"t": t, "quality": "observed", "value": at["v"], "severity": at["severity"], "status": at["status"]})
        else:
            left = collapsed[index - 1] if index > 0 else None
            right = collapsed[index] if index < len(collapsed) else None
            if left is None or right is None:
                rows.append({"t": t, "quality": "missing", "reason": "no_bracket"})
            elif left["conflict"] or right["conflict"]:
                rows.append({"t": t, "quality": "missing", "reason": "conflicting_timestamp"})
            elif not valid(left) or not valid(right):
                rows.append({"t": t, "quality": "missing", "reason": "invalid_input"})
            elif right["lost"] or (gap is not None and right["t"] - left["t"] > gap):
                rows.append({"t": t, "quality": "missing", "reason": "gap"})
            else:
                fraction = Fraction(t - left["t"], right["t"] - left["t"])
                value = Fraction(left["v"]) + (Fraction(right["v"]) - Fraction(left["v"])) * fraction
                rows.append({"t": t, "quality": "interpolated", "value": value, "severity": max(left["severity"], right["severity"]), "status": "",
                             "left": (left["severity"], left["status"]), "right": (right["severity"], right["status"]),
                             "tolerance": 1e-12 * max(1.0, abs(left["v"]), abs(right["v"]))})
        t += step
    return rows


def read_csv(path):
    metadata, lines = [], []
    with open(path, encoding="utf-8", newline="") as handle:
        for line in handle:
            if line.startswith("#"):
                metadata.append(line[1:].strip())
            else:
                lines.append(line)
    rows = list(csv.reader(lines))
    return metadata, rows[0] if rows else [], rows[1:]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--case", required=True)
    parser.add_argument("--csv", required=True)
    parser.add_argument("--from", dest="start", required=True)
    parser.add_argument("--to", dest="end", required=True)
    parser.add_argument("--pv", action="append", default=[])
    parser.add_argument("--json", action="append", default=[])
    parser.add_argument("--min", action="append", default=[])
    parser.add_argument("--max", action="append", default=[])
    parser.add_argument("--at-time")
    parser.add_argument("--step")
    parser.add_argument("--gap")
    parser.add_argument("--zone", default="UTC")
    parser.add_argument("--time", default="iso")
    parser.add_argument("--format", default="source")
    parser.add_argument("--precision", type=int, default=6)
    parser.add_argument("--layout", default="long")
    parser.add_argument("--alarms", type=int, default=1)
    parser.add_argument("--units", type=int, default=0)
    parser.add_argument("--stats-range", default="visible")
    args = parser.parse_args()

    start, end = parse_iso(args.start), parse_iso(args.end)
    documents = [json.load(open(path, encoding="utf-8")) for path in args.json]
    metadata, header, rows = read_csv(args.csv)
    mismatches = []
    expected_rows = []

    if args.case == "statistics":
        for pv, document in zip(args.pv, documents):
            values = [r["v"] for r in records_of(document) if start <= r["t"] <= end and r["v"] is not None]
            expected_rows.append((pv, unit_of(document), values))
        if len(rows) != len(expected_rows):
            mismatches.append(f"row count {len(rows)} differs from {len(expected_rows)}")
        for index, (row, (pv, unit, values)) in enumerate(zip(rows, expected_rows)):
            if row[0] != pv or row[1] != unit or row[2] != str(len(values)):
                mismatches.append(f"row {index}: identity {row[:3]} differs from {[pv, unit, len(values)]}")
                continue
            if not values:
                continue
            expect = [min(values), statistics.fmean(values), statistics.median(values), max(values), statistics.stdev(values) if len(values) > 1 else None]
            for column, value in zip(row[3:8], expect):
                if value is None:
                    if column != "":
                        mismatches.append(f"row {index}: std given for one sample")
                elif abs(float(column) - value) > 1e-12 * max(1.0, abs(value)):
                    mismatches.append(f"row {index}: {column} differs from {value}")
        print(json.dumps({"ok": not mismatches, "rows": len(rows), "mismatches": mismatches[:20]}))
        sys.exit(1 if mismatches else 0)

    # The expected series: name, unit, rows with t, value (float, Fraction, text or None), severity, status, quality...
    series = []
    at_time = json.load(open(args.at_time, encoding="utf-8")) if args.at_time else {}
    step = parse_duration(args.step)
    gap = parse_duration(args.gap)
    for position, (pv, document) in enumerate(zip(args.pv, documents)):
        records = records_of(document)
        unit = unit_of(document)
        if args.case in ("raw", "plot"):
            series.append({"name": pv, "unit": unit, "rows": [{"t": r["t"], "value": r["v"] if r["v"] is not None else r["text"], "severity": r["severity"], "status": r["status"]}
                                                              for r in records if start <= r["t"] <= end]})
        elif args.case == "optimized":
            minimum = {r["t"]: r["v"] for r in records_of(json.load(open(args.min[position], encoding="utf-8")))}
            maximum = {r["t"]: r["v"] for r in records_of(json.load(open(args.max[position], encoding="utf-8")))}
            series.append({"name": pv, "unit": unit, "rows": [{"t": r["t"], "value": r["v"], "min": minimum.get(r["t"]), "max": maximum.get(r["t"]), "severity": r["severity"], "status": r["status"]}
                                                              for r in records if start <= r["t"] <= end]})
        else:
            event = at_time.get(pv) if isinstance(at_time, dict) else None
            preceding = None
            if event and "secs" in event:
                val = event.get("val")
                finite = isinstance(val, (int, float)) and not isinstance(val, bool) and math.isfinite(val)
                preceding = {"t": int(event["secs"]) * NS + int(event.get("nanos", 0) or 0), "v": float(val) if finite else None, "text": None if finite else json.dumps(val),
                             "severity": int(event.get("severity", 0) or 0), "status": int(event.get("status", 0) or 0), "lost": False}
            series.append({"name": pv, "unit": unit, "rows": interpolate(preceding, records, start, end, step, gap)})

    quality = args.case == "interpolated"
    bins = args.case == "optimized"
    alarms = bool(args.alarms)
    units = bool(args.units)

    def plain(value):
        return "" if value is None else str(value)

    def check_cells(index, cells, row, name, unit, exact):
        """Compares the cell group of one series at one row: value[, min, max][, severity, status][, quality, reason[, alarms]]."""
        position = 0

        def take():
            nonlocal position
            cell = cells[position] if position < len(cells) else None
            position += 1
            return cell

        value = row.get("value") if row else None
        tolerance = row.get("tolerance") if row else None
        cell = take()
        if cell is None:
            mismatches.append(f"row {index}: missing cells for {name}")
            return
        if isinstance(value, Fraction):
            if cell == "" or abs(float(cell) - float(value)) > tolerance:
                mismatches.append(f"row {index}: {name} value {cell} differs from {float(value)} beyond {tolerance}")
        elif not value_matches(cell, value, args.format, args.precision):
            mismatches.append(f"row {index}: {name} value {cell!r} differs from {value!r}")
        if bins:
            for key in ("min", "max"):
                cell = take()
                if not value_matches(cell, row.get(key) if row else None, args.format, args.precision):
                    mismatches.append(f"row {index}: {name} {key} {cell!r} differs from {row.get(key) if row else None!r}")
        if alarms:
            severity, status = take(), take()
            expect_severity = plain(row.get("severity")) if row and row.get("quality") != "missing" else ""
            expect_status = plain(row.get("status")) if row and row.get("quality") != "missing" else ""
            if severity != expect_severity or status != expect_status:
                mismatches.append(f"row {index}: {name} alarm {severity!r},{status!r} differs from {expect_severity!r},{expect_status!r}")
        if quality:
            q, reason = take(), take()
            expect_q = row.get("quality", "") if exact else ""
            expect_reason = row.get("reason", "") if exact else ""
            if q != expect_q or reason != expect_reason:
                mismatches.append(f"row {index}: {name} quality {q!r},{reason!r} differs from {expect_q!r},{expect_reason!r}")
            if alarms:
                left_right = [take(), take(), take(), take()]
                expect = [plain(x) for x in (row.get("left", (None, None)) + row.get("right", (None, None)))] if exact and row.get("quality") == "interpolated" else ["", "", "", ""]
                if left_right != expect:
                    mismatches.append(f"row {index}: {name} endpoint alarms {left_right} differ from {expect}")

    if args.layout == "long":
        expected = [(s["name"], s["unit"], row) for s in series for row in s["rows"]]
        if len(rows) != len(expected):
            mismatches.append(f"row count {len(rows)} differs from {len(expected)}")
        for index, (cells, (name, unit, row)) in enumerate(zip(rows, expected)):
            if cells[0] != time_text(row["t"], args.time, args.zone) or cells[1] != name:
                mismatches.append(f"row {index}: time or pv {cells[:2]} differs from {[time_text(row['t'], args.time, args.zone), name]}")
                continue
            rest = cells[2:]
            if units:
                if rest[0] != unit:
                    mismatches.append(f"row {index}: unit {rest[0]!r} differs from {unit!r}")
                rest = rest[1:]
            check_cells(index, rest, row, name, unit, True)
    else:
        times = sorted({row["t"] for s in series for row in s["rows"]})
        if len(rows) != len(times):
            mismatches.append(f"row count {len(rows)} differs from {len(times)}")
        width = 1 + (2 if bins else 0) + (2 if alarms else 0) + ((2 + (4 if alarms else 0)) if quality else 0)
        cursors = [0] * len(series)
        for index, (cells, t) in enumerate(zip(rows, times)):
            if cells[0] != time_text(t, args.time, args.zone):
                mismatches.append(f"row {index}: time {cells[0]!r} differs from {time_text(t, args.time, args.zone)!r}")
                continue
            offset = 1
            for position, s in enumerate(series):
                while cursors[position] < len(s["rows"]) and s["rows"][cursors[position]]["t"] < t:
                    cursors[position] += 1
                exact = cursors[position] < len(s["rows"]) and s["rows"][cursors[position]]["t"] == t
                row = s["rows"][cursors[position]] if exact else (s["rows"][cursors[position] - 1] if not quality and cursors[position] > 0 else None)
                check_cells(index, cells[offset:offset + width], row, s["name"], s["unit"], exact)
                offset += width
    print(json.dumps({"ok": not mismatches, "rows": len(rows), "expected": sum(len(s["rows"]) for s in series), "mismatches": mismatches[:20], "metadata": metadata}))
    sys.exit(1 if mismatches else 0)


if __name__ == "__main__":
    main()
