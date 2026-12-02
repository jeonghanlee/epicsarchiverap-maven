#!/usr/bin/env python3
"""The inputs of step5_oracle.C from the generated CSVs of a run: the bins and counts of the normal sample (Sturges bins over its minimum
and maximum, as the Distribution tab makes them, the counts from the generated values), the pairs of the target against basis 1
(the pairing of step 3: each sample with the latest sample of the other signal at most 50 s before it), and the start values of the
fits of the histogram (a fixed input file, hist-starts.txt: the numbers the fields of the page showed in the probe run, typed into the
fields by the driver and given to ROOT), and the values the driver compares outside the fits (the pairing, the derived signal).
Usage: step5_prepare.py RUN_DIR OUT_DIR STARTS_FILE"""
import csv, json, math, os, sys
import numpy as np
run_dir, out_dir, starts_file = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out_dir, exist_ok=True)


def load(kind):
    rows = list(csv.reader(open(os.path.join(run_dir, f'generated-{kind}.csv'))))[1:]
    return [(int(r[0]) * 1000, float(r[1])) for r in rows]


def pair(x, y):
    times = {t for t, _ in x}
    yt = [q[0] for q in y]
    yv = [q[1] for q in y]
    xt = [q[0] for q in x]
    xv = [q[1] for q in x]
    pairs = []
    for t, v in x:
        i = int(np.searchsorted(yt, t, side='right')) - 1
        if i >= 0 and t - yt[i] <= 5 * 10000:
            pairs.append((t, v, yv[i]))
    for t, v in y:
        if t in times:
            continue
        i = int(np.searchsorted(xt, t, side='right')) - 1
        if i >= 0 and t - xt[i] <= 5 * 10000:
            pairs.append((t, xv[i], v))
    pairs.sort()
    return pairs


end = int(open(os.path.join(run_dir, 'window-end.txt')).read())
normal = [(t, v) for t, v in load('normal') if end * 1000 - 7 * 86400 * 1000 <= t <= end * 1000]
values = np.array([v for _, v in normal])
nbins = int(math.ceil(math.log2(len(values)) + 1))
counts, edges = np.histogram(values, bins=nbins, range=(values.min(), values.max()))
with open(os.path.join(out_dir, 'hist.txt'), 'w') as f:
    for k in range(nbins):
        f.write(f'{float(edges[k])!r} {float(edges[k + 1])!r} {int(counts[k])}\n')
import shutil
shutil.copy(starts_file, os.path.join(out_dir, 'hist-starts.txt'))
start = end - 3 * 86400
pairs = [p for p in pair(load('basis-1'), load('target')) if start * 1000 <= p[0] <= end * 1000]
with open(os.path.join(out_dir, 'pairs.txt'), 'w') as f:
    for _, a, b in pairs:
        f.write(f'{a!r} {b!r}\n')
extra = {'end': end, 'from': start, 'to': end, 'pairs': len(pairs), 'derivedCount': len(pairs), 'derivedFirst': [[t, y - 2 * x] for t, x, y in pairs[:5]],
         'negativeTargets': sum(1 for _, _, y in pairs if y <= 0), 'nonPositiveX': sum(1 for _, x, _ in pairs if x <= 0), 'bins': nbins, 'included': int((counts > 0).sum())}
json.dump(extra, open(os.path.join(out_dir, 'step5-extra.json'), 'w'))
print(f'{len(normal)} samples in {nbins} bins, {len(pairs)} pairs')
