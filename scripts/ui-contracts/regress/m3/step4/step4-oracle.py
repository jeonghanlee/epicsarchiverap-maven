#!/usr/bin/env python3
"""The numbers the Compare tab must show, computed outside the page with NumPy and SciPy from the generated samples: the counts, means and
spreads of two ranges or two signals, their differences with standard errors, and the three tests (chi-square of the two histograms on
common bins, the Kolmogorov-Smirnov distance with the classical asymptotic p-value, the k-sample Anderson-Darling test). A sample belongs
to a range when its time is inside it, both ends included, and a range that ends where the other starts leaves that instant to the other.
Usage: step4-oracle.py RUN_DIR END_EPOCH"""
import csv
import json
import math
import sys

import numpy as np
from scipy import special, stats

run, end = sys.argv[1], int(sys.argv[2])


def generated(kind):
    rows = list(csv.DictReader(open(f'{run}/generated-{kind}.csv')))
    return np.array([int(r['secs']) for r in rows]), np.array([float(r['value']) for r in rows])


def inside(secs, vals, lo, hi, exclude_end=False):
    keep = (secs >= lo) & ((secs < hi) if exclude_end else (secs <= hi))
    return vals[keep]


def describe(v):
    n = len(v)
    sd = float(np.std(v, ddof=1))
    return {'n': n, 'mean': float(v.mean()), 'sd': sd, 'min': float(v.min()), 'max': float(v.max()), 'seMean': sd / math.sqrt(n), 'seSd': sd / math.sqrt(2 * (n - 1))}


def compare(a, b):
    da, db = describe(a), describe(b)
    out = {'a': da, 'b': db,
           'meanDiff': da['mean'] - db['mean'], 'meanDiffError': math.hypot(da['seMean'], db['seMean']),
           'sdDiff': da['sd'] - db['sd'], 'sdDiffError': math.hypot(da['seSd'], db['seSd'])}
    pooled = np.concatenate([a, b])
    lo, hi = float(pooled.min()), float(pooled.max())
    bins = math.ceil(math.log2(len(pooled))) + 1
    out['bins'] = bins
    out['refusals'] = {}
    if len(a) < 8 or len(b) < 8:
        for m in ('chi2', 'ks', 'ad'):
            out['refusals'][m] = 'samples'
        return out
    ca = np.histogram(a, bins=bins, range=(lo, hi))[0]
    cb = np.histogram(b, bins=bins, range=(lo, hi))[0]
    used = (ca + cb) > 0
    table = np.vstack([ca[used], cb[used]])
    chi2, p, dof, expected = stats.chi2_contingency(table, correction=False)
    # The chi-square test needs most cells of its table to have an expected count of 5 or more (at most 20 percent below).
    sparse = int((expected < 5).sum())
    if sparse / expected.size > 0.2:
        out['refusals']['chi2'] = 'sparse'
    else:
        out['chi2'] = {'statistic': float(chi2), 'degrees': int(dof), 'bins': int(used.sum()), 'p': float(p)}
    ks = stats.ks_2samp(a, b)
    d = float(ks.statistic)
    eff = len(a) * len(b) / (len(a) + len(b))
    out['ks'] = {'statistic': d, 'p': float(special.kolmogorov(math.sqrt(eff) * d))}
    ad = stats.anderson_ksamp([a, b], midrank=True)
    out['ad'] = {'statistic': float(ad.statistic), 'significance': float(ad.significance_level)}
    out['sparse'] = sparse
    out['cells'] = int(expected.size)
    return out


out = {'end': end}
sn, vn = generated('normal')
# Two ranges of the normal sample: A the last 3.5 days, B the preceding 3.5 days, which ends where A starts (that instant belongs to A).
half = 302400
out['normalFrom'], out['normalTo'] = end - half, end
out['normalRanges'] = compare(inside(sn, vn, end - half, end), inside(sn, vn, end - 2 * half, end - half, exclude_end=True))
out['normalRangesCountsInsideA'] = int(len(inside(sn, vn, end - half, end)))
# Two ranges of the pattern signal: A the last whole Saturday in UTC (a weekend), B the day before it (a Friday): the weekend is 4 kW lower.
sp, vp = generated('pattern')
# The last whole Saturday in UTC that ends at or before the end of the window, whatever weekday the window ends on (day 0 of the epoch is a Thursday).
saturday = end // 86400 - 1
while (saturday + 3) % 7 != 5:
    saturday -= 1
pattern_from, pattern_to = saturday * 86400, (saturday + 1) * 86400
out['patternFrom'], out['patternTo'] = pattern_from, pattern_to
out['patternRanges'] = compare(inside(sp, vp, pattern_from, pattern_to), inside(sp, vp, pattern_from - 86400, pattern_from, exclude_end=True))
# Two signals over three days: the normal sample against the sine.
ss, vs = generated('sine')
three = 3 * 86400
out['signalsFrom'], out['signalsTo'] = end - three, end
out['signals'] = compare(inside(sn, vn, end - three, end), inside(ss, vs, end - three, end))
out['unlike'] = {'a': describe(inside(sn, vn, end - three, end)), 'b': describe(inside(sp, vp, end - three, end))}
# Small ranges of the sine (sampled every 10 s on multiples of 10 s): 6 samples each, and 20 samples each.
t0 = end - three + 3600
out['smallFrom'], out['smallTo'] = t0, t0 + 59
# Range B is proposed with the duration of A (59 s), so it starts 59 s before A.
out['small'] = compare(inside(ss, vs, t0, t0 + 59), inside(ss, vs, t0 - 59, t0, exclude_end=True))
out['mediumFrom'], out['mediumTo'] = t0, t0 + 199
out['medium'] = compare(inside(ss, vs, t0, t0 + 199), inside(ss, vs, t0 - 199, t0, exclude_end=True))
# The Distribution tab over a range that starts inside the data: its count is that of the samples inside.
out['distributionFrom'], out['distributionTo'] = end - half, end
out['distributionInside'] = describe(inside(sn, vn, end - half, end))
# A range that starts between two samples: the retrieval also returns the last record before it, which is not a sample of the range.
out['unalignedFrom'] = end - half + 5
out['unalignedInside'] = int(len(inside(sn, vn, end - half + 5, end)))
out['unalignedReturned'] = out['unalignedInside'] + 1
json.dump(out, open(f'{run}/step4-oracle.json', 'w'), indent=1)
print('compare oracle written: normal ranges n=%d/%d, pattern shift %.4f, signals ks D=%.4f' % (out['normalRanges']['a']['n'], out['normalRanges']['b']['n'], out['patternRanges']['meanDiff'], out['signals']['ks']['statistic']))
