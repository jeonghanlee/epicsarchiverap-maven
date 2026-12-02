#!/usr/bin/env python3
"""The expected numbers of the Correlation tab from the generated CSVs of the run: the pairing at the union of sample times by the
gap rule of the tab (written here as its own loop), Pearson and Spearman of SciPy, the cross-correlation over lags and the profile.
Usage: step3-oracle.py RUN_DIR END_EPOCH"""
import json, sys, os, csv, math
import numpy as np
from scipy import stats
run_dir, end = sys.argv[1], int(sys.argv[2])
def load(kind):
    rows = list(csv.reader(open(os.path.join(run_dir, f'generated-{kind}.csv'))))[1:]
    return [(int(r[0]) * 1000, float(r[1])) for r in rows]
def held(points, t, gap_ms):
    times = [q[0] for q in points]
    i = int(np.searchsorted(times, t, side='right')) - 1
    if i < 0 or t - points[i][0] > gap_ms:
        return None
    return points[i][1]
def pair(x, y):
    med = lambda pts: float(np.median(np.diff([q[0] for q in pts])))
    gx, gy = 5 * med(x), 5 * med(y)
    xt = {q[0] for q in x}
    pairs, ex, ey = [], 0, 0
    for t, v in x:
        h = held(y, t, gy)
        if h is None: ex += 1
        else: pairs.append((t, v, h))
    for t, v in y:
        if t in xt: continue
        h = held(x, t, gx)
        if h is None: ey += 1
        else: pairs.append((t, h, v))
    pairs.sort()
    return pairs, ex, ey
def facts(x, y, lags=10):
    pairs, ex, ey = pair(x, y)
    xs = np.array([p[1] for p in pairs]); ys = np.array([p[2] for p in pairs])
    pr = stats.pearsonr(xs, ys); sp = stats.spearmanr(xs, ys)
    def cross(lag):
        a, b = (xs[:len(xs) - lag], ys[lag:]) if lag >= 0 else (xs[-lag:], ys[:len(ys) + lag])
        return float(np.corrcoef(a, b)[0, 1])
    crosses = {lag: cross(lag) for lag in range(-lags, lags + 1)}
    best = max(crosses, key=lambda l: abs(crosses[l]))
    lo, hi = xs.min(), xs.max(); d = 0.05 * (hi - lo)
    edges = np.linspace(lo - d, hi + d, 11)
    which = np.clip(np.digitize(xs, edges) - 1, 0, 9)
    prof = [{'count': int((which == b).sum()), 'mean': float(ys[which == b].mean()) if (which == b).sum() else None} for b in range(10)]
    return {'pairs': len(pairs), 'countX': len(x), 'countY': len(y), 'excludedX': ex, 'excludedY': ey, 'slower': min(len(x), len(y)),
            'pearson': float(pr.statistic), 'pearsonP': float(pr.pvalue), 'spearman': float(sp.statistic), 'spearmanP': float(sp.pvalue),
            'bestLag': best, 'bestCross': crosses[best], 'profile': prof, 'xMin': float(lo), 'xMax': float(hi)}
corra, corrb, sine, slow, target, basis1 = load('corra'), load('corrb'), load('sine'), load('slow'), load('target'), load('basis-1')
start = end - 3 * 86400
out = {'end': end, 'from': start, 'to': end,
       'corr': facts(corra, corrb), 'rates': facts(sine, slow), 'target': facts(basis1, target)}
# The small range of 15 s that gives two pairs of the sine and the slow signal: sine at 60 and 70 s, slow at 60 s.
out['smallFrom'], out['smallTo'] = start + 60, start + 75
json.dump(out, open(os.path.join(run_dir, 'step3-oracle.json'), 'w'), indent=1)
print('correlation oracle written: corr pairs %d r %.6f, rates pairs %d (slower %d) r %.6f, target r %.6f' % (out['corr']['pairs'], out['corr']['pearson'], out['rates']['pairs'], out['rates']['slower'], out['rates']['pearson'], out['target']['pearson']))
