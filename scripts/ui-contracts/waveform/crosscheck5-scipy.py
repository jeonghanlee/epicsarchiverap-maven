"""Cross-check of the Perl Gaussian fit of expect5.pl against SciPy curve_fit (run as python3 -I): the projections of regions of the generated frames
are fitted by SciPy from the same start as expect5.pl and the parameters and errors are compared. This is the only use of Python in the contract of the
Image tab; the contract itself never reads its result.
Usage: python3 -I crosscheck5-scipy.py RUN_DIR
"""
import json
import struct
import subprocess
import sys
from pathlib import Path

import numpy as np
import scipy
from scipy.optimize import curve_fit

LENGTH = {"image": 307200, "bound": 5529600, "laser": 1405025, "als": 288369, "airy": 4915200, "screen": 805486}
EXPECT = Path(__file__).with_name("expect5.pl")


def frame(run, kind, index):
    record = 8 + 4 * LENGTH[kind]
    with open(Path(run) / f"generated-{kind}.bin", "rb") as f:
        f.seek(record * index)
        raw = f.read(record)
    return np.array(struct.unpack(f">{LENGTH[kind]}i", raw[8:]), dtype=float)


def model(x, a, mu, s, c):
    return a * np.exp(-((x - mu) ** 2) / (2 * s * s)) + c


def fit(positions, values):
    top = int(np.argmax(values))
    p0 = [values.max() - values.min(), positions[top], len(positions) / 6, values.min()]
    params, covariance = curve_fit(model, positions, values, p0=p0, maxfev=20000)
    return params, np.sqrt(np.diag(covariance))


def perl(run, kind, index, width, height, region):
    request = {"op": "scene", "run": str(run), "kind": kind, "frame": index, "width": width, "height": height, "region": region}
    out = subprocess.run(["perl", str(EXPECT), "query"], input=json.dumps(request), capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def main(run):
    cases = [("image", 19, 640, 480, [213, 464, 165, 316]), ("image", 19, 640, 480, [0, 640, 0, 480]), ("bound", 1, 2560, 2160, [0, 2560, 0, 2160]),
             ("laser", 2, 1307, 1075, [268, 1069, 75, 876]), ("als", 2, 537, 537, [165, 366, 168, 369]), ("airy", 2, 2560, 1920, [1268, 1469, 1072, 1273])]
    print(f"scipy {scipy.__version__}, numpy {np.__version__}")
    worst = {"parameter": 0.0, "error": 0.0}
    for kind, index, width, height, region in cases:
        x0, x1, y0, y1 = region
        pixels = frame(run, kind, index).reshape(height, width)[y0:y1, x0:x1]
        expected = perl(run, kind, index, width, height, region)
        for axis, projection, start, key in (("X", pixels.sum(axis=0), x0, "sizeX"), ("Y", pixels.sum(axis=1), y0, "sizeY")):
            positions = np.arange(start, start + len(projection), dtype=float)
            params, errors = fit(positions, projection)
            e = expected[key]
            if not e["ok"]:
                print(f"{kind} {axis}: the Perl fit has no solution; SciPy sigma {abs(params[2]):.6g}")
                continue
            dp = max(abs(abs(params[2]) - e["sigma"]) / e["sigma"], abs(params[1] - e["centre"]) / abs(e["centre"]))
            de = max(abs(errors[2] - e["sigmaError"]) / e["sigmaError"], abs(errors[1] - e["centreError"]) / e["centreError"])
            worst["parameter"] = max(worst["parameter"], dp)
            worst["error"] = max(worst["error"], de)
            print(f"{kind} {axis}: sigma {e['sigma']:.8g} (SciPy {abs(params[2]):.8g}), parameters differ by {dp:.2e}, errors differ by {de:.2e}")
    print(f"largest relative difference: parameters {worst['parameter']:.2e}, errors {worst['error']:.2e}")


if __name__ == "__main__":
    main(sys.argv[1])
