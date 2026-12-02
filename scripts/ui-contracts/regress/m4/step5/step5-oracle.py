#!/usr/bin/env python3
"""The expected numbers of the Dependency tab from the means that the server returned for the generated signals: the means over N
seconds of every signal (retrieved through getData.json by the launcher, the same requests the page makes), aligned on the times that
all of the selected signals have, then the correlation matrix, the order of the leaves of the average-linkage clustering (SciPy), the
condition number, the mutual information with a target over 16 equal-width bins (np.histogram2d), Pearson and Spearman with the
target, the partial correlation, the multiple regression with an intercept, and the principal components of the standardised
signals. Usage: step5-oracle.py RUN_DIR END_EPOCH"""
import json, sys, os
import numpy as np
from scipy import stats
from scipy.cluster import hierarchy
from scipy.spatial import distance
run_dir, end = sys.argv[1], int(sys.argv[2])
start = end - 3 * 86400
BASIS = [f'SR:GEN:BASIS:{n:02d}' for n in range(1, 17)]
TARGET, CORRA, CORRB, SLOW, NORMAL = 'SR:GEN:TARGET', 'SR:GEN:CORR:A', 'SR:GEN:CORR:B', 'SR:GEN:SLOW', 'SR:GEN:NORMAL'
def kind_of(pv): return pv.replace('SR:GEN:', '').lower().replace(':', '-').replace('basis-0', 'basis-').replace('basis-', 'basis-')
def means(pv, seconds):
    path = os.path.join(run_dir, f'means-{pv.replace(":", "_")}-{seconds}.json')
    body = json.load(open(path))
    points = {}
    for s in body[0]['data']:
        t = int(s['secs']) * 1000 + int(s.get('nanos', 0)) // 1000000
        if start * 1000 <= t <= end * 1000 and isinstance(s['val'], (int, float)): points[t] = float(s['val'])
    return points
def mutual_information(x, y, bins=16):
    counts, _, _ = np.histogram2d(x, y, bins=bins)
    p = counts / counts.sum()
    px, py = p.sum(axis=1, keepdims=True), p.sum(axis=0, keepdims=True)
    nz = p > 0
    return float((p[nz] * np.log(p[nz] / (px @ py)[nz])).sum())
def analyse(names, seconds, target):
    series = [means(pv, seconds) for pv in names]
    union = set().union(*[set(s) for s in series]); common = sorted(set.intersection(*[set(s) for s in series]))
    cols = np.array([[s[t] for t in common] for s in series])
    corr = np.corrcoef(cols)
    dist = 1 - np.abs(corr); np.fill_diagonal(dist, 0.0)
    link = hierarchy.linkage(distance.squareform(dist, checks=False), method='average')
    out = {'names': names, 'seconds': seconds, 'union': len(union), 'common': len(common), 'dropped': len(union) - len(common),
           'shares': [len(s) / len(union) for s in series], 'counts': [len(s) for s in series],
           'corr': corr.tolist(), 'order': [int(i) for i in hierarchy.leaves_list(link)], 'condition': float(np.linalg.cond(corr))}
    t = names.index(target)
    mi = {pv: mutual_information(cols[k], cols[t]) for k, pv in enumerate(names) if k != t}
    out['miMatrix'] = [[mutual_information(cols[a], cols[b]) for b in range(len(names))] for a in range(len(names))]
    out['target'] = target
    out['mi'] = mi
    out['rank'] = [pv for pv, _ in sorted(mi.items(), key=lambda kv: -kv[1])]
    out['pearson'] = {pv: float(np.corrcoef(cols[k], cols[t])[0, 1]) for k, pv in enumerate(names) if k != t}
    out['spearman'] = {pv: float(stats.spearmanr(cols[k], cols[t]).statistic) for k, pv in enumerate(names) if k != t}
    precision = np.linalg.inv(corr)
    partial = -precision / np.sqrt(np.outer(np.diag(precision), np.diag(precision))); np.fill_diagonal(partial, 1.0)
    out['partial'] = partial.tolist()
    preds = [k for k in range(len(names)) if k != t]
    design = np.column_stack([np.ones(len(common))] + [cols[k] for k in preds])
    y = cols[t]
    inv = np.linalg.inv(design.T @ design); params = inv @ design.T @ y
    resid = y - design @ params; chi2 = float((resid ** 2).sum()); dof = len(common) - design.shape[1]
    errors = np.sqrt(np.diag(inv * chi2 / dof))
    std = [float(params[j + 1] * cols[k].std(ddof=1) / y.std(ddof=1)) for j, k in enumerate(preds)]
    out['regression'] = {'predictors': [names[k] for k in preds], 'params': params.tolist(), 'errors': errors.tolist(), 'standardised': std,
                         'rSquared': float(1 - chi2 / ((y - y.mean()) ** 2).sum()), 'chi2PerDof': chi2 / dof, 'dof': dof}
    std_cols = (cols - cols.mean(axis=1, keepdims=True)) / cols.std(axis=1, ddof=1, keepdims=True)
    values, vectors = np.linalg.eigh(np.corrcoef(std_cols))
    order = np.argsort(values)[::-1]; values, vectors = values[order], vectors[:, order]
    for k in range(vectors.shape[1]):
        if vectors[np.argmax(np.abs(vectors[:, k])), k] < 0: vectors[:, k] = -vectors[:, k]
    out['pca'] = {'eigenvalues': values.tolist(), 'share': (values / values.sum()).tolist(), 'components': [vectors[:, k].tolist() for k in range(vectors.shape[1])]}
    return out
five = [TARGET, BASIS[0], BASIS[1], BASIS[2], BASIS[3]]
twenty = BASIS + [TARGET, CORRA, CORRB, SLOW]
result = {'end': end, 'from': start, 'to': end, 'five': analyse(five, 600, TARGET), 'twenty': analyse(twenty, 600, TARGET), 'twenty60': analyse(twenty, 60, TARGET),
          'fiveB1': analyse(five, 600, BASIS[0])}
json.dump(result, open(os.path.join(run_dir, 'step5-oracle.json'), 'w'))
print('oracle written: five common', result['five']['common'], 'twenty common', result['twenty']['common'], 'union', result['twenty']['union'], 'condition', round(result['twenty']['condition'], 2))
