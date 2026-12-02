#!/usr/bin/env python3
"""The numbers the Distribution tab must show, computed outside the page with NumPy and SciPy from the generated samples and
from the retrieval's own answer for the selected dataset: the statistics, the histogram counts of each bin rule, the box plot,
the pattern by hour and weekday in the zone of the browser, the cells of the time and value map and the values beyond k
standard deviations. Usage: step3-oracle.py RETRIEVAL_URL RUN_DIR END_EPOCH ZONE"""
import csv
import datetime
import json
import math
import sys
import urllib.parse
import urllib.request
import zoneinfo

import numpy as np
from scipy import stats

retrieval, run, end, zone = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
tz = zoneinfo.ZoneInfo(zone)
iso = lambda s: datetime.datetime.fromtimestamp(s, datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')


def generated(kind):
    rows = list(csv.DictReader(open(f'{run}/generated-{kind}.csv')))
    return np.array([int(r['secs']) for r in rows]), np.array([float(r['value']) for r in rows])


def retrieved_means(pv, seconds, start, stop):
    q = urllib.parse.urlencode({'pv': f'meanSample_{seconds}({pv})', 'from': iso(start), 'to': iso(stop)})
    body = json.loads(urllib.request.urlopen(f'{retrieval}/data/getData.json?{q}', timeout=120).read())
    data = body[0]['data']
    return np.array([d['secs'] for d in data]), np.array([d['val'] for d in data])


def summary(v):
    n = len(v)
    sd = float(np.std(v, ddof=1))
    q = np.quantile(v, [0.05, 0.25, 0.5, 0.75, 0.95])
    return {
        'n': n, 'min': float(v.min()), 'max': float(v.max()), 'mean': float(v.mean()), 'median': float(q[2]), 'sd': sd,
        'skewness': float(stats.skew(v, bias=True)), 'kurtosis': float(stats.kurtosis(v, fisher=True, bias=True)),
        'seMean': sd / math.sqrt(n), 'seSd': sd / math.sqrt(2 * (n - 1)),
        'p5': float(q[0]), 'p25': float(q[1]), 'p75': float(q[3]), 'p95': float(q[4]),
    }


def bins_of(v, rule, count=None):
    n = len(v)
    lo, hi = float(v.min()), float(v.max())
    sd = float(np.std(v, ddof=1))
    if rule == 'sturges':
        k = math.ceil(math.log2(n)) + 1
    elif rule == 'scott':
        k = math.ceil((hi - lo) / (3.49 * sd * n ** (-1 / 3)))
    elif rule == 'freedman':
        q1, q3 = np.quantile(v, [0.25, 0.75])
        k = math.ceil((hi - lo) / (2 * (q3 - q1) * n ** (-1 / 3)))
    else:
        k = count
    k = min(1000, max(1, k))
    counts = np.histogram(v, np.linspace(lo, hi, k + 1))[0]
    return {'bins': k, 'counts': [int(c) for c in counts]}


def box_of(v):
    q1, med, q3 = np.quantile(v, [0.25, 0.5, 0.75])
    low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
    return {'q1': float(q1), 'median': float(med), 'q3': float(q3), 'outliers': int(((v < low) | (v > high)).sum())}


def beyond(v, k):
    sd = float(np.std(v, ddof=1))
    return int((np.abs(v - v.mean()) > k * sd).sum())


def block(secs, v):
    return {'summary': summary(v), 'sturges': bins_of(v, 'sturges'), 'scott': bins_of(v, 'scott'), 'freedman': bins_of(v, 'freedman'),
            'count40': bins_of(v, 'count', 40), 'box': box_of(v), 'beyond3': beyond(v, 3), 'beyond2': beyond(v, 2)}


out = {'end': end, 'zone': zone}
secs, v = generated('normal')
out['normalFrom'], out['normalTo'] = end - 7 * 86400, end
out['normalRaw'] = block(secs, v)
msecs, mv = retrieved_means('SR:GEN:NORMAL', 864, out['normalFrom'], end)
out['normalAuto'] = block(msecs, mv)
out['normalAuto']['seconds'] = 864

psecs, pv = generated('pattern')
out['patternFrom'], out['patternTo'] = end - 28 * 86400, end
hours = [[] for _ in range(24)]
days = [[] for _ in range(7)]
for s, x in zip(psecs, pv):
    t = datetime.datetime.fromtimestamp(int(s), tz)
    hours[t.hour].append(x)
    days[t.weekday()].append(x)
mean_n = lambda g: {'n': len(g), 'mean': float(np.mean(g)) if g else None}
out['patternHour'] = [mean_n(g) for g in hours]
out['patternWeekday'] = [mean_n(g) for g in days]
out['patternSummary'] = summary(pv)
cols = min(48, max(2, len(pv) // 4))
rows = min(40, bins_of(pv, 'sturges')['bins'])
lo, hi = float(pv.min()), float(pv.max())
cells = {}
f0, f1 = out['patternFrom'] * 1000, out['patternTo'] * 1000
for s, x in zip(psecs, pv):
    c = min(cols - 1, max(0, math.floor(((s * 1000 - f0) / (f1 - f0)) * cols)))
    r = min(rows - 1, math.floor(((x - lo) / (hi - lo)) * rows))
    cells[(c, r)] = cells.get((c, r), 0) + 1
out['heatmap'] = {'columns': cols, 'rows': rows, 'counts': sorted(cells.values()), 'cells': len(cells)}
out['patternShortFrom'], out['patternShortTo'] = out['patternFrom'] + 600, out['patternFrom'] + 2400
json.dump(out, open(f'{run}/step3-oracle.json', 'w'), indent=1)
print('oracle written:', f"normal raw n={out['normalRaw']['summary']['n']}, auto n={out['normalAuto']['summary']['n']}, pattern n={len(pv)}, heatmap cells={len(cells)}")
