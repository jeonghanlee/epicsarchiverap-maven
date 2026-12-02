#!/usr/bin/env python3
"""The numbers the Spectrum tab must show, computed outside the page with NumPy and SciPy from the generated samples of the sine signal:
the even series (np.interp at the median spacing), the three scalings (signal.periodogram), the peak with its refined frequency and its
width at half of the peak power, the autocorrelation (signal.correlate by FFT) and its period, the spectrogram (signal.periodogram of each
segment) and a synthetic irregular series with a gap. Usage: step5-oracle.py RUN_DIR END_EPOCH"""
import csv
import json
import math
import sys

import numpy as np
from scipy import signal

run, end = sys.argv[1], int(sys.argv[2])
rows = list(csv.DictReader(open(f'{run}/generated-sine.csv')))
SECS = np.array([int(r['secs']) for r in rows], dtype=float)
VALS = np.array([float(r['value']) for r in rows])
WINDOWS = {'rectangular': 'boxcar', 'hann': 'hann', 'hamming': 'hamming', 'blackman': 'blackman'}


def inside(lo, hi):
    keep = (SECS >= lo) & (SECS <= hi)
    return SECS[keep], VALS[keep]


def even_series(t, v, interval=None):
    median = float(np.median(np.diff(t)))
    interval = interval or median
    count = int(math.floor((t[-1] - t[0]) / interval + 1e-9)) + 1
    return t[0] + np.arange(count) * interval, interval, median


def spectrum_facts(t, v, window='hann', interval=None, pad=False):
    tt, interval, median = even_series(t, v, interval)
    even = np.interp(tt, t, v)
    count = len(even)
    nfft = 1 << (count - 1).bit_length() if pad else count
    fs = 1 / interval
    f, dens = signal.periodogram(even, fs, window=WINDOWS[window], nfft=nfft, detrend='constant', scaling='density')
    _, pw = signal.periodogram(even, fs, window=WINDOWS[window], nfft=nfft, detrend='constant', scaling='spectrum')
    k = 1 + int(np.argmax(pw[1:]))
    df = f[1] - f[0]
    a, b, c = pw[k - 1], pw[k], pw[k + 1]
    refined = f[k] + (0.5 * df * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) != 0 else 0.0)
    half = pw[k] / 2
    left = right = None
    for j in range(k, 0, -1):
        if pw[j - 1] <= half:
            left = f[j - 1] + df * (half - pw[j - 1]) / (pw[j] - pw[j - 1]); break
    for j in range(k, len(pw) - 1):
        if pw[j + 1] <= half:
            right = f[j] + df * (pw[j] - half) / (pw[j] - pw[j + 1]); break
    amp = np.sqrt(2 * pw)
    return {'count': count, 'interval': interval, 'median': median, 'rate': fs, 'duration': (count - 1) * interval, 'nfft': nfft, 'binFrequency': float(f[k]), 'peakFrequency': float(refined),
            'width': None if left is None or right is None else float(right - left), 'density': float(dens[k]), 'power': float(pw[k]), 'amplitude': float(amp[k]),
            'variance': float(np.var(even)), 'integral': float(dens.sum() * df) if window == 'rectangular' else None, 'resolution': 1 / ((count - 1) * interval), 'nyquist': fs / 2}


def autocorrelation_facts(t, v):
    tt, interval, _ = even_series(t, v)
    even = np.interp(tt, t, v)
    d = even - even.mean()
    full = signal.correlate(d, d, mode='full', method='fft')
    r = full[len(d) - 1:] / full[len(d) - 1]
    lags = min(len(d) - 1, len(d) // 2)
    r = r[:lags + 1]
    first = next((k for k in range(1, len(r)) if r[k] < 0), -1)
    found = None
    if first >= 0:
        best = first + int(np.argmax(r[first:]))
        if best > first and r[best] >= 0.2:
            found = {'lag': best, 'value': float(r[best]), 'seconds': best * interval}
    return {'lags': lags, 'found': found}


def spectrogram_facts(t, v, window='hann', overlap=0.5):
    tt, interval, _ = even_series(t, v)
    even = np.interp(tt, t, v)
    n = len(even)
    sizes = [64, 128, 256, 512, 1024, 2048]
    fits = lambda size: n >= size and (n - round(size * overlap)) // (size - round(size * overlap)) >= 2
    size = next((s for s in reversed(sizes) if s <= n / 8 and fits(s)), None) or next(s for s in sizes if fits(s))
    o = round(size * overlap)
    step = size - o
    columns = (n - o) // step
    fs = 1 / interval
    dens = []
    for c in range(columns):
        _, p = signal.periodogram(even[c * step:c * step + size], fs, window=WINDOWS[window], detrend='constant', scaling='density')
        dens.append(p)
    bins = size // 2
    group = max(1, math.ceil(bins * columns / 20000))
    rows_n = math.ceil(bins / group)
    best = (-1, 0, 0)
    for c in range(columns):
        for r in range(rows_n):
            value = max(dens[c][k] for k in range(r * group + 1, min(bins, (r + 1) * group) + 1))
            if value > best[0]:
                best = (float(value), c, r)
    value, c, r = best
    return {'size': size, 'overlap': o, 'columns': columns, 'rows': rows_n, 'group': group, 'brightest': {'value': value, 'column': c, 'row': r, 'low': (r * group + 0.5) * fs / size,
            'high': (min(bins, (r + 1) * group) + 0.5) * fs / size}}


out = {'end': end}
three = 3 * 86400
t, v = inside(end - three, end)
out['sineFrom'], out['sineTo'] = end - three, end
out['sine'] = {w: spectrum_facts(t, v, w) for w in WINDOWS}
out['sinePadded'] = spectrum_facts(t, v, 'hann', pad=True)
out['sineTyped20'] = spectrum_facts(t, v, 'hann', interval=20.0)
out['sineTyped4'] = spectrum_facts(t, v, 'hann', interval=4.0)
out['autocorrelation'] = autocorrelation_facts(t, v)
out['spectrogram'] = spectrogram_facts(t, v)
# A sub-window: the second day from the end, to see that a new range gives its own spectrum.
t2, v2 = inside(end - 2 * 86400, end - 86400)
out['subFrom'], out['subTo'] = end - 2 * 86400, end - 86400
out['sub'] = spectrum_facts(t2, v2, 'hann')
# Too short: 100 s of the sine are 11 samples.
out['shortFrom'], out['shortTo'] = end - three + 3600, end - three + 3600 + 100
out['shortCount'] = int(len(inside(out['shortFrom'], out['shortTo'])[0]))
# A synthetic irregular series with a gap, served by the test in place of the retrieval answer.
rng = np.random.default_rng(5)
steps = rng.integers(7, 14, size=700)
times = np.cumsum(steps).astype(float)
times[300:] += 300.0
values = 1.5 * np.sin(2 * np.pi * times / 600) + 0.3 * rng.normal(size=len(times)) + 4.0
base = end - 5 * 86400
out['irregular'] = {'base': base, 'times': [float(x) for x in times], 'values': [float(x) for x in values], 'from': base, 'to': base + int(times[-1]) + 1}
tt = times
median = float(np.median(np.diff(tt)))
gaps = [(float(tt[i]), float(tt[i + 1])) for i in np.where(np.diff(tt) > 5 * median)[0]]
out['irregular']['median'] = median
out['irregular']['gaps'] = gaps
out['irregular']['firstGapLength'] = gaps[0][1] - gaps[0][0] if gaps else None
out['irregular']['interpolated'] = spectrum_facts(times, values, 'hann')
json.dump(out, open(f'{run}/step5-oracle.json', 'w'), indent=1)
s = out['sine']['hann']
print('spectrum oracle written: sine n=%d peak %.9g Hz width %.4g amplitude %.6g, autocorrelation period %s, spectrogram %dx%d, irregular gaps %s' % (
    s['count'], s['peakFrequency'], s['width'], s['amplitude'], out['autocorrelation']['found'] and out['autocorrelation']['found']['lag'], out['spectrogram']['columns'], out['spectrogram']['rows'], gaps))
