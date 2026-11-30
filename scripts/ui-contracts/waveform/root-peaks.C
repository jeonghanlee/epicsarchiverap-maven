// Reference values of the peak search and of the background, computed by ROOT (TSpectrum), for the Peaks view contract.
// Called by expect4.pl through: root -l -b -q -e '.L root-peaks.C' -e 'root_peaks("IN", "OUT", sigma, threshold, background, markov, window, deconvolution, iterations, direction)'
//   IN         text file, one value of the array per line (full precision)
//   OUT        text file written: "version", "peaks N", one "peak position" line per peak in the order of ROOT,
//              "background" and "above" lines "index value" for every element (TSpectrum::SearchHighRes leaves GetPositionY
//              unset, so the array value at a peak is taken by the caller)
//   threshold  percent of the highest value, as TSpectrum::SearchHighRes takes it
//   direction  0 increasing, 1 decreasing (TSpectrum::kBackIncreasingWindow, kBackDecreasingWindow)
// The background of the listing is the clipping TSpectrum::Background computes with order 2 and no smoothing, as the page widths use it.
#include <cstdio>
#include <vector>
#include "TSpectrum.h"
#include "TROOT.h"

int root_peaks(const char *in, const char *out, double sigma = 2, double threshold = 5, int background = 1, int markov = 1,
               int window = 3, int deconvolution = 3, int iterations = 20, int direction = 1)
{
    std::vector<double> values;
    FILE *input = fopen(in, "r");
    if (!input) { fprintf(stderr, "cannot read %s\n", in); return 2; }
    double v;
    while (fscanf(input, "%lf", &v) == 1) values.push_back(v);
    fclose(input);
    const int n = (int)values.size();
    if (n < 3) { fprintf(stderr, "too few values in %s\n", in); return 2; }

    FILE *output = fopen(out, "w");
    if (!output) { fprintf(stderr, "cannot write %s\n", out); return 2; }
    fprintf(output, "version %s\n", gROOT->GetVersion());

    // SearchHighRes works on copies: the source is not changed by the caller's view of it.
    std::vector<double> source(values), destination(n, 0.0);
    TSpectrum spectrum(100);
    const int found = spectrum.SearchHighRes(source.data(), destination.data(), n, sigma, threshold, background != 0, deconvolution, markov != 0, window);
    fprintf(output, "peaks %d\n", found);
    for (int i = 0; i < found; i++) fprintf(output, "peak %.17g\n", spectrum.GetPositionX()[i]);

    std::vector<double> clipped(values);
    const char *refused = spectrum.Background(clipped.data(), n, iterations, direction, TSpectrum::kBackOrder2, false, TSpectrum::kBackSmoothing3, false);
    if (refused && refused[0]) fprintf(output, "background-refused %s\n", refused);
    else {
        for (int i = 0; i < n; i++) fprintf(output, "background %d %.17g\n", i, clipped[i]);
        for (int i = 0; i < n; i++) fprintf(output, "above %d %.17g\n", i, values[i] - clipped[i]);
    }
    fclose(output);
    return 0;
}
