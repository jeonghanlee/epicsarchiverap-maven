// The expected numbers of the browser contract of step 5 of M42, from ROOT 6.36.10: the histogram of the normal sample (the bins and
// counts of hist.txt, one line "low high count" each; the start values of each model in hist-starts.txt, one line "model p0 p1 ..."),
// fitted by TH1::Fit with the option I and the errors sqrt(count) for each of the eight models, with the offset fixed and with the
// width bounded; and the pairs of the target against basis 1 (pairs.txt, one line "x y"), fitted by TGraph::Fit as a line and a
// polynomial, the line also on the pairs with x in [RANGE_LOW, RANGE_HIGH]. Every fit is made twice as root_fits.C makes it.
// Run as: root -l -b -q 'step5_oracle.C("<directory of the inputs>")'; the output is <directory>/step5-oracle.json.
#include "root_fits.C"

static const double RANGE_LOW = -1.0;
static const double RANGE_HIGH = 1.0;

static std::vector<std::vector<double>> read_rows(const std::string &path, std::vector<std::string> *names = nullptr)
{
   std::ifstream in(path);
   std::vector<std::vector<double>> rows;
   std::string line;
   while (std::getline(in, line)) {
      std::istringstream s(line);
      std::string first;
      if (names) { s >> first; names->push_back(first); }
      std::vector<double> row;
      double v;
      while (s >> v) row.push_back(v);
      if (!row.empty()) rows.push_back(row);
   }
   return rows;
}

// One histogram fit: the object {"start":..., "fit":..., "rSquared":...}; R squared from the residuals of the counts against the mean
// of the fitted function over each bin that holds a count, unweighted.
static void hist_fit(const std::vector<double> &low, const std::vector<double> &high, const std::vector<double> &counts, const Spec &s)
{
   std::vector<double> edges(low);
   edges.push_back(high.back());
   TH1D h("h", "", (int)counts.size(), edges.data());
   for (size_t i = 0; i < counts.size(); i++) { h.SetBinContent(i + 1, counts[i]); h.SetBinError(i + 1, std::sqrt(counts[i])); }
   TF1 f("f", formula_of(s.kind), low.front(), high.back());
   for (size_t k = 0; k < s.start.size(); k++) f.SetParameter(k, s.start[k]);
   for (int k : s.fixed) f.FixParameter(k, s.start[k]);
   for (auto &l : s.limits) f.SetParLimits((int)l[0], l[1], l[2]);
   TFitResultPtr r = fit_twice(h, f, "I0QS");
   double mean = 0, total = 0, residual = 0;
   int n = 0;
   for (size_t i = 0; i < counts.size(); i++) if (counts[i] > 0) { mean += counts[i]; n++; }
   mean /= n;
   for (size_t i = 0; i < counts.size(); i++) {
      if (counts[i] <= 0) continue;
      const double expected = f.Integral(low[i], high[i]) / (high[i] - low[i]);
      total += (counts[i] - mean) * (counts[i] - mean);
      residual += (counts[i] - expected) * (counts[i] - expected);
   }
   out << "{\"start\":"; put_array(s.start);
   out << ",\"fit\":";
   write_fit(r, f, counts, false, {}, {});
   out << ",\"rSquared\":" << 1 - residual / total << "}";
}

void step5_oracle(const char *directory)
{
   const std::string dir(directory);
   fileBuffer.open((dir + "/step5-oracle.json").c_str(), std::ios::out);
   out.rdbuf(&fileBuffer);
   out.precision(17);
   auto bins = read_rows(dir + "/hist.txt");
   std::vector<double> low, high, counts;
   for (auto &b : bins) { low.push_back(b[0]); high.push_back(b[1]); counts.push_back(b[2]); }
   std::vector<std::string> names;
   auto starts = read_rows(dir + "/hist-starts.txt", &names);
   out << "{\"histogram\":{\"models\":{";
   for (size_t m = 0; m < names.size(); m++) {
      out << (m ? "," : "") << "\"" << names[m] << "\":";
      std::string kind = names[m] == "polynomial" ? "polynomial2" : names[m];
      hist_fit(low, high, counts, {kind, starts[m], {}, {}});
   }
   std::vector<double> gauss;
   for (size_t m = 0; m < names.size(); m++) if (names[m] == "gaussian") gauss = starts[m];
   out << "},\"fixedOffset\":";
   hist_fit(low, high, counts, {"gaussian", {gauss[0], gauss[1], gauss[2], 0.0}, {3}, {}});
   out << ",\"boundedWidth\":";
   hist_fit(low, high, counts, {"gaussian", {gauss[0], gauss[1], 1.85, gauss[3]}, {}, {{2, 1.8, 1.9}}});
   out << "},\"pairs\":{";
   auto rows = read_rows(dir + "/pairs.txt");
   std::vector<double> x, y, rx, ry;
   for (auto &p : rows) {
      x.push_back(p[0]); y.push_back(p[1]);
      if (p[0] >= RANGE_LOW && p[0] <= RANGE_HIGH) { rx.push_back(p[0]); ry.push_back(p[1]); }
   }
   out << "\"count\":" << x.size() << ",\"rangedCount\":" << rx.size() << ",\"line\":";
   fit_graph(x, y, {"line", {0, 0}, {}, {}});
   out << ",\"polynomial\":";
   fit_graph(x, y, {"polynomial2", {0, 0, 0}, {}, {}});
   out << ",\"rangedLine\":";
   fit_graph(rx, ry, {"line", {0, 0}, {}, {}});
   out << "}}\n";
   out.flush();
   fileBuffer.close();
}
