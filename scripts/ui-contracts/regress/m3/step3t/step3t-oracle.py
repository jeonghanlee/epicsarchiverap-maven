#!/usr/bin/env python3
"""The numbers the Trend additions must show, computed outside the page with NumPy and SciPy from the generated samples (the CSV
the fixture wrote into the store): the least-squares fit, the rates, and the time held beyond each level inside a window, counting
the last sample before the window as the page does (the retrieval returns it). Usage: step3t-oracle.py RUN_DIR END_EPOCH"""
import csv
import json
import sys

import numpy as np
from scipy import stats

run, end = sys.argv[1], int(sys.argv[2])


def generated(kind):
    rows = list(csv.DictReader(open(f'{run}/generated-{kind}.csv')))
    return np.array([int(r['secs']) for r in rows], dtype=float), np.array([float(r['value']) for r in rows])


def duration_text(ms):
    seconds = round(ms / 1000)
    if seconds <= 0:
        return '0 s'
    parts = [(seconds // 86400, 'd'), ((seconds % 86400) // 3600, 'h'), ((seconds % 3600) // 60, 'min'), (seconds % 60, 's')]
    return ' '.join(f'{c} {u}' for c, u in [p for p in parts if p[0] > 0][:2])


def window_data(secs, vals, lo, hi):
    """The samples of the displayed dataset: those from the last one before lo to hi, in milliseconds."""
    ms = secs * 1000
    before = np.where(ms < lo)[0]
    start = before[-1] if len(before) else 0
    keep = np.arange(start, len(ms))
    keep = keep[ms[keep] <= hi]
    return ms[keep], vals[keep]


def beyond(ms, vals, level, side, lo, hi):
    start = np.clip(ms[:-1], lo, hi)
    stop = np.clip(ms[1:], lo, hi)
    length = stop - start
    held = vals[:-1]
    flag = held > level if side == 'above' else held < level
    total, part = float(length.sum()), float(length[flag].sum())
    return {'beyond': part, 'observed': total, 'text': duration_text(part), 'share': f'{100 * part / total:.2f} %' if total > 0 else None}


def fit_of(ms, vals, lo, hi):
    inside = (ms >= lo) & (ms <= hi)
    t = (ms[inside] - ms[inside][0]) / 1000
    r = stats.linregress(t, vals[inside])
    return {'slope': float(r.slope), 'intercept': float(r.intercept), 'rSquared': float(r.rvalue ** 2), 'slopeError': float(r.stderr), 'n': int(inside.sum()),
            'perHour': float(r.slope * 3600), 'perDay': float(r.slope * 86400), 'errorPerHour': float(r.stderr * 3600)}


def rates_of(ms, vals, lo, hi):
    inside = (ms >= lo) & (ms <= hi)
    t, v = ms[inside] / 1000, vals[inside]
    d = np.diff(v) / np.diff(t)
    return {'count': int(len(d)), 'min': float(d.min()), 'max': float(d.max())}


out = {'end': end}
LEVELS = [('LOLO', 4, 'below'), ('LOW', 6, 'below'), ('HIGH', 14, 'above'), ('HIHI', 16, 'above'), ('LOPR', 0, 'below'), ('HOPR', 20, 'above')]
secs, vals = generated('normal')
lo, hi = (end - 7 * 86400) * 1000, end * 1000
ms, v = window_data(secs, vals, lo, hi)
out['normalFrom'], out['normalTo'] = end - 7 * 86400, end
out['normalLimits'] = {field: beyond(ms, v, level, side, lo, hi) for field, level, side in LEVELS}
out['normalThreshold'] = {'above11': beyond(ms, v, 11, 'above', lo, hi), 'below9': beyond(ms, v, 9, 'below', lo, hi), 'above10': beyond(ms, v, 10, 'above', lo, hi)}
out['normalFit'] = fit_of(ms, v, lo, hi)
# A sub-window inside the data: the second day from the end.
slo, shi = (end - 2 * 86400) * 1000, (end - 86400) * 1000
sms, sv = window_data(secs, vals, slo, shi)
out['subFrom'], out['subTo'] = end - 2 * 86400, end - 86400
out['subFit'] = fit_of(sms, sv, slo, shi)
out['subThreshold'] = beyond(sms, sv, 11, 'above', slo, shi)

ssecs, svals = generated('sine')
slo2, shi2 = (end - 3 * 86400) * 1000, end * 1000
ms2, v2 = window_data(ssecs, svals, slo2, shi2)
out['sineFrom'], out['sineTo'] = end - 3 * 86400, end
out['sineFit'] = fit_of(ms2, v2, slo2, shi2)
out['sineRates'] = rates_of(ms2, v2, slo2, shi2)
out['sineLimits'] = {'HIGH': beyond(ms2, v2, 1, 'above', slo2, shi2), 'LOW': beyond(ms2, v2, -1, 'below', slo2, shi2),
                     'HOPR': beyond(ms2, v2, 2, 'above', slo2, shi2), 'LOPR': beyond(ms2, v2, -2, 'below', slo2, shi2)}
# The sine is sampled every 10 s on multiples of 10 s: a window of 9 s from a sample holds that one, a window of 19 s holds two.
out['tinyFrom'] = out['sineFrom'] + 3600
out['tinyTo1'] = out['tinyFrom'] + 9
out['tinyTo2'] = out['tinyFrom'] + 19
psecs, pvals = generated('pattern')
plo, phi = (end - 28 * 86400) * 1000, end * 1000
pms, pv = window_data(psecs, pvals, plo, phi)
out['patternFrom'], out['patternTo'] = end - 28 * 86400, end
out['patternLimits'] = {'LOPR': beyond(pms, pv, 10, 'below', plo, phi), 'HOPR': beyond(pms, pv, 30, 'above', plo, phi)}
json.dump(out, open(f'{run}/step3t-oracle.json', 'w'), indent=1)
print('trend oracle written: normal fit n=%d slope/h=%.6g, sine rates n=%d' % (out['normalFit']['n'], out['normalFit']['perHour'], out['sineRates']['count']))
