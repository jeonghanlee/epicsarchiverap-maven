# Test contract of step 5 of M42: the fits in the browser against ROOT

Row T2 of `docs/milestone-bfb0dc71.md` (M42). Nothing in this folder is part of the product or of the Maven workflow.

## Objective and target

The fit panel of the Correlation tab and the fit box of the Distribution tab, on the packaged appliance (the WARs of `target`, the HEAD 62fd7f85 build, with the static content of the working tree put into the copy by `--working-tree`), give the numbers of the fits of ROOT 6.36.10 on the same data, within the tolerances below, and say in their text how the fit is made. The checks that did not change from step 4 of M4 (the other 20 or so of the driver `step5-driver.cjs`, a copy of `scripts/ui-contracts/regress/m4/step4/step4-driver.cjs`) keep their expected values and are run to show that they still pass.

Real path: the generated signals of `AnalyzerFixtureData` (7 days of `SR:GEN:NORMAL`, 3 days of `SR:GEN:BASIS:01` and `SR:GEN:TARGET`) archived into the LTS stores of a local appliance behind the soft IOC of M3, read through the page in Chromium with the real mouse and keyboard, results read back through the CSV files of the Export tab (full precision).

## Expected values: source and tolerances

Source: `step5_oracle.C` (ROOT 6.36.10), fed by `step5_prepare.py` from the generated CSV files of the run: the histogram of the normal sample with Sturges bins (the rule of the Distribution tab, from its documentation) over the minimum and maximum of the sample and the counts taken from the generated values, and the pairs of the target against basis 1 (the pairing of step 3 of M3). `TGraph::Fit` without error bars for the pairs; `TH1::Fit` with the option I and the errors sqrt(count) for the histogram; every fit made twice as `root_fits.C` makes it. The start values of the histogram fits are the numbers in `hist-starts.txt` (what the fields showed in the probe run `runs/probe1`), typed by the driver and given to ROOT: an input, not an expected value.

Tolerances (relative unless stated; the decisions of the owner of 2026-11-15 in the register detail of M42, and the three proposals the owner accepted on 2026-11-15 after the comparison of the routines with this oracle, `measure-oracle.mjs`):

| Class | Parameters | Errors | Chi-square | R squared |
| --- | --- | --- | --- | --- |
| line, polynomial, logarithm of the pairs | 1e-9 | 1e-9 | 1e-9 | 1e-9 |
| line, polynomial, logarithm of the histogram | 1e-9 | 1e-5 | 1e-9 | 1e-9 |
| exponential of the histogram | 1e-6 or a tenth of ROOT's error | 1e-2 | 1e-6 | 1e-6 |
| power of the histogram | 1e-6 or a tenth of ROOT's error | 5e-2 | 1e-6 | 1e-6 |
| sine of the histogram | not compared | 1e-2 | 1e-6 | 1e-6 |
| Gaussian of the histogram, with the offset fixed | 1e-6 or a tenth of ROOT's error | 1e-3 | 1e-6 | 1e-6 |
| Gaussian with the width bounded | 1e-6 or a tenth of ROOT's error; the width within 1e-12 of its bound | not compared | 1e-6 | 1e-6 |
| Landau of the histogram | not compared | not compared | not compared | not compared |

The sine errors of the histogram (1e-2; measured 6.5e-3) were confirmed by the owner on 2026-11-15. Not covered, with the reason: the sine parameters (the page and ROOT reach the same curve, chi-square equal within 1e-15, with the amplitude of opposite sign and the phase shifted by pi); the Landau values (the model does not describe the histogram, chi-square per degree of freedom about 2000, the page stops at the chi-square 28276 and ROOT at 26619, the same start and data in `measure-oracle.mjs`); the errors of the bounded fit (the page and ROOT differ, as the register detail records).

## Check design table

The driver sets every input a check reads in the step of that check: the address (signals, window, view, the model through `distribution[fit]`), the count declaration, the start values, Run fit and the export. The table lists only the checks changed or added; the others keep the rows of step 4 of M4.

| Check | Claim and clause | Input and its distance from a decision boundary | State read, and the step of the check that sets it | Expected value and its condition |
| --- | --- | --- | --- | --- |
| K1 line of the pairs | The exported line fit equals the TGraph::Fit of ROOT in parameters, errors, chi-square per degree of freedom, R squared and degrees of freedom (decision 2026-11-15: linear models 1e-9) | 25,920 pairs of the target against basis 1, 3 days; no decision boundary | Correlation tab opened by address with `view=correlation`; Run fit pressed by the check; export read | `root.pairs.line`; the differences measured with the routine are 1e-14 |
| K2 polynomial of the pairs | As K1 for the polynomial of degree 2 | As K1 | Same, with the model selected by the check | `root.pairs.polynomial`; 1e-15 |
| K3 line on a fit range | A fit range of -1 to 1 fits the pairs inside it: the count in the result and the values equal ROOT on those pairs | 15,812 of the 25,920 pairs have x in [-1, 1]; the bounds -1 and 1 are not values of a pair (the signal is continuous), so no pair lies on the boundary | Range typed into the two fields by the check, then Run fit | `root.pairs.rangedLine`, `rangedCount` from the same file; 1e-15 |
| E exponential on pairs with values at or below zero | The exponential model is fitted in y, so it does not refuse pairs with values at or below zero: no refusal is shown, the result table appears (scope of M42: each model fitted in y) | The 25,920 pairs hold the target values at or below zero (`negativeTargets` in `step5-extra.json`, from the generated values, required above 0 by the check) | Model selected and Run fit pressed by the check after the range was cleared | no expected value; the claim is the absence of the refusal and the presence of the table |
| P power on pairs with x at or below zero | The power model still refuses pairs with x at or below zero, naming their number and the number of points | `nonPositiveX` pairs of the 25,920 (from the generated values, required above 0) | Model selected and Run fit pressed by the check | The sentence of the page naming `nonPositiveX` of `pairs` points, the numbers from the generated CSV files |
| H-line, H-polynomial, H-logarithm | The exported fit of the histogram equals TH1::Fit with the option I (parameters 1e-9, errors 1e-5, chi-square and R squared 1e-9), the CSV names 17 points | 17 bins of 60,480 samples, 17 of them with a count; the counts range from 4 to 11,492, no bin is empty, so the rule that empty bins are left out is not exercised here | A page of its own: address with `distribution[fit]=<model>`, the declaration checked, Run fit, export | `root.histogram.models.<model>`; measured 8e-7 at most in the errors |
| H-exponential, H-power | As above with the iterative tolerances of the table | As above; the start values are typed from `hist-starts.txt` | As above, and the start fields filled by the check | `root.histogram.models.<model>`; measured 6.5e-3 and 2.3e-2 in the errors |
| H-sine | The curve of the sine fit equals ROOT's: chi-square, R squared and errors within the table; the parameters are not compared | As above | As above | `root.histogram.models.sine` |
| H-gaussian | The weighted Gaussian fit of the histogram equals TH1::Fit I from the same start values and its method text names the bin mean | As above | The model set by address, the declaration, the four start values filled | `root.histogram.models.gaussian`; measured 1.4e-5 in the errors |
| H-landau | The Landau fit runs and reports its convergence (the values are not compared) | As above | As above | none; not covered, see above |
| F fixed offset | The offset keeps its value 0 and has no error; the other parameters, errors and chi-square equal ROOT's fit with it fixed | Offset fixed at 0, a value the fit would leave (free fit gives 1.41) | Set by the check: model, declaration, starts, the fix box, the offset start | `root.histogram.fixedOffset` |
| B bounded width | The width stops at its bound 1.9 within 1e-12, the other parameters and the chi-square equal ROOT's fit with the same limits | Bounds 1.8 and 1.9 around the start 1.85; the free width is 2.0, 0.1 above the upper bound, so the bound is active | Set by the check: bounds and start typed, the fix box cleared | `root.histogram.boundedWidth` |
| X exponential text | The method of the exponential fit of the histogram says Levenberg-Marquardt, the Poisson weights and the bin mean, and does not name a transformed variable | As above | As above | the sentence of `methodText` in `viewer/fit-panel.js` as documented in the book, `docs/book/src/retrieval.md` |
| X card of the Distribution tab | The information card of the Distribution tab says that the expected count of a bin is the mean of the model over the bin and does not say that the histogram is fitted at the bin centres (the card is drawn only when its button is pressed, so the check presses it and reads the card; the correct text contains the words `not the model at the bin centre`, so the negative condition is the plural `at the bin centres` of the old wording) | The card of the page in its tab | The check presses the button About Distribution and closes the card afterwards | The sentence of the card as the book states it; the check can fail on the text that mutation b12 puts into the card |

## Proof that each check can fail

The mutation table `mutation-table.json` of this folder (one change of the shipped static content per row, with the failing check expected before the series), built by `build-mutants.py` from `src/main/org/epics/archiverappliance` and run through `--source-root`; the unchanged tree first, one series on the final bytes, each run bound to the SHA-256 of the mutated file. The table is written before the series.

## Unresolved coverage

Listed as not covered above: the sine parameters, the Landau values, the errors of the bounded fit. No tolerance of this contract is open.
