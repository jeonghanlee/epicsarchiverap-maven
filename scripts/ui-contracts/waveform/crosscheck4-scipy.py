#!/usr/bin/env python3
"""One-time cross-check of the Perl spectra of expect4.pl against SciPy (scipy.signal.periodogram).

Usage: python3 -I crosscheck4-scipy.py RUN_DIR
Reads RUN_DIR/generated-wave.csv and RUN_DIR/expect4.json and prints, for every spectrum case, the largest difference of the density
divided by the largest density. It is the only use of Python of the contract of the Difference, Spectrum and Peaks views and is not part
of a contract run.
"""
import json
import sys

import numpy
import scipy
import scipy.signal

WINDOWS = {"rectangular": "boxcar", "hann": "hann", "hamming": "hamming", "blackman": "blackman"}


def main():
    run_dir = sys.argv[1]
    frames = []
    with open(f"{run_dir}/generated-wave.csv", encoding="utf-8") as handle:
        for line in handle:
            values = line.strip().split(",")
            frames.append(numpy.array([float(v) for v in values[1:]]))
    with open(f"{run_dir}/expect4.json", encoding="utf-8") as handle:
        expected = json.load(handle)
    print(f"scipy {scipy.__version__}, numpy {numpy.__version__}")
    worst = 0.0
    for name, case in sorted(expected["spectrum"].items()):
        frame = frames[int(name[1:].split("-")[0])]
        window = scipy.signal.get_window(WINDOWS[case["window"]], len(frame), fftbins=True)
        _, density = scipy.signal.periodogram(frame, fs=case["fs"], window=window, nfft=case["nfft"], detrend="constant", scaling="density")
        ours = numpy.array(case["density"])
        difference = float(numpy.max(numpy.abs(density - ours)) / numpy.max(numpy.abs(density)))
        worst = max(worst, difference)
        print(f"{name:28s} bins {len(density)}/{len(ours)} largest difference / largest density {difference:.3e}")
    print(f"largest of all {worst:.3e}")


main()
