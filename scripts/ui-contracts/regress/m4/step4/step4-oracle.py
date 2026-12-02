#!/usr/bin/env python3
"""The expected numbers of the fit panel, the histogram fit box and the derived signal from the generated CSVs of the run: the
pairs of the target against basis 1 (the pairing loop of step 3), the least-squares line and polynomial on them with their bands,
the pairs in a fit range, the derived values, and the weighted fits of the histogram of the normal sample with SciPy curve_fit
(Poisson weights, absolute errors) from given start values, free, with a fixed offset and with a bounded width.
Usage: step4-oracle.py RUN_DIR END_EPOCH"""
import json, sys, os, csv, math
import numpy as np
from scipy import optimize
run_dir, end = sys.argv[1], int(sys.argv[2])
def load(kind):
    rows = list(csv.reader(open(os.path.join(run_dir, f'generated-{kind}.csv'))))[1:]
    return [(int(r[0]) * 1000, float(r[1])) for r in rows]
def pair(x, y):
    times = {t for t, _ in x}
    yt = [q[0] for q in y]; yv = [q[1] for q in y]
    xt = [q[0] for q in x]; xv = [q[1] for q in x]
    pairs = []
    for t, v in x:
        i = int(np.searchsorted(yt, t, side='right')) - 1
        if i >= 0 and t - yt[i] <= 5 * 10000: pairs.append((t, v, yv[i]))
    for t, v in y:
        if t in times: continue
        i = int(np.searchsorted(xt, t, side='right')) - 1
        if i >= 0 and t - xt[i] <= 5 * 10000: pairs.append((t, xv[i], v))
    pairs.sort(); return pairs
def linear(design, y, weights=None):
    w = np.ones(len(y)) if weights is None else np.asarray(weights)
    dw = design * w[:, None]
    normal = dw.T @ design; inverse = np.linalg.inv(normal)
    params = inverse @ (dw.T @ y)
    fitted = design @ params; chi2 = float((w * (y - fitted) ** 2).sum()); dof = len(y) - design.shape[1]
    cov = inverse * (1 if weights is not None else chi2 / dof)
    ss = float(((y - y.mean()) ** 2).sum()); chi2u = float(((y - fitted) ** 2).sum())
    return {'params': [float(v) for v in params], 'errors': [float(v) for v in np.sqrt(np.diag(cov))], 'chi2PerDof': chi2 / dof, 'rSquared': 1 - chi2u / ss, 'dof': dof, 'cov': cov}
def band(model, params, cov, xs):
    out = []
    for xv in xs:
        g = []
        for k, pk in enumerate(params):
            h = 1e-7 * max(1, abs(pk)); up = list(params); dn = list(params); up[k] += h; dn[k] -= h
            g.append((model(xv, *up) - model(xv, *dn)) / (2 * h))
        g = np.array(g); out.append(float(math.sqrt(max(g @ cov @ g, 0))))
    return out
basis1, target, normal = load('basis-1'), load('target'), load('normal')
pairs = pair(basis1, target)
xs = np.array([p[1] for p in pairs]); ys = np.array([p[2] for p in pairs])
line = linear(np.column_stack([np.ones_like(xs), xs]), ys)
poly = linear(np.column_stack([np.ones_like(xs), xs, xs ** 2]), ys)
band_x = [-1.0, 0.0, 1.0]
line['band'] = band(lambda x, a, b: a + b * x, line['params'], line.pop('cov'), band_x)
poly['band'] = band(lambda x, a, b, c: a + b * x + c * x * x, poly['params'], poly.pop('cov'), band_x)
inside = [(p[1], p[2]) for p in pairs if -1.0 <= p[1] <= 1.0]
ix = np.array([q[0] for q in inside]); iy = np.array([q[1] for q in inside])
ranged = linear(np.column_stack([np.ones_like(ix), ix]), iy); ranged.pop('cov')
derived = [(p[0], p[2] - 2 * p[1]) for p in pairs]
start = end - 3 * 86400
out = {'end': end, 'from': start, 'to': end, 'pairs': len(pairs), 'line': line, 'polynomial': poly, 'rangedLine': ranged, 'rangedCount': len(inside), 'bandX': band_x,
       'derivedFirst': [[t, v] for t, v in derived[:5]], 'derivedCount': len(derived), 'negativeTargets': int((ys <= 0).sum())}
# The histogram of the normal sample over its 7 days: Sturges bins over [min, max], as the Distribution tab makes them.
nv = np.array([v for _, v in normal])
nbins = int(math.ceil(math.log2(len(nv)) + 1))
counts, edges = np.histogram(nv, bins=nbins, range=(nv.min(), nv.max()))
centres = (edges[:-1] + edges[1:]) / 2
keep = counts > 0
cx, cy = centres[keep], counts[keep].astype(float); sig = np.sqrt(cy)
gauss = lambda x, a, mu, s, c: a * np.exp(-((x - mu) ** 2) / (2 * s * s)) + c
p0 = [float(cy.max()), 10.5, 1.5, 0.0]
def fit(model, p0, fixed=None, bounds=None):
    free = [i for i in range(len(p0)) if not (fixed and i in fixed)]
    def f(x, *vals):
        full = list(p0)
        for i, v in zip(free, vals): full[i] = v
        return model(x, *full)
    kw = {'method': 'lm'} if bounds is None else {'method': 'trf', 'bounds': ([bounds[0][i] for i in free], [bounds[1][i] for i in free])}
    popt, pcov = optimize.curve_fit(f, cx, cy, p0=[p0[i] for i in free], sigma=sig, absolute_sigma=True, maxfev=20000, **kw)
    full = list(p0)
    for i, v in zip(free, popt): full[i] = float(v)
    resid = (cy - model(cx, *full)) / sig
    return {'params': full, 'free': free, 'errors': [float(v) for v in np.sqrt(np.diag(pcov))], 'chi2PerDof': float((resid ** 2).sum() / (len(cy) - len(free))), 'dof': len(cy) - len(free)}
out['histogram'] = {'bins': nbins, 'included': int(keep.sum()), 'p0': p0, 'gaussian': fit(gauss, p0), 'fixedOffset': fit(gauss, [p0[0], p0[1], p0[2], 0.0], fixed=[3]),
                    'boundedWidth': fit(gauss, [p0[0], p0[1], 1.85, p0[3]], bounds=([0, -np.inf, 1.8, -np.inf], [np.inf, np.inf, 1.9, np.inf])), 'truth': [10.0, 2.0]}
json.dump(out, open(os.path.join(run_dir, 'step4-oracle.json'), 'w'), indent=1)
print('fit oracle written: %d pairs, line slope %.4f, ranged %d pairs, histogram %d bins gaussian mu %.4f sigma %.4f' % (len(pairs), line['params'][1], len(inside), nbins, out['histogram']['gaussian']['params'][1], out['histogram']['gaussian']['params'][2]))
