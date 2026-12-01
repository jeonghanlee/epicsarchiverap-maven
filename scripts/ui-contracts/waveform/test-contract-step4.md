# Contract of the Difference, Spectrum and Peaks views of the Waveform tab (M5 step 4), written anew for release 2026-11

## Status of this document

The contract accepted for step 4 was lost with `work/analyzer-m5-verification/step4/`. This contract is written from three sources: the 64 check
names and recorded values of the Ahsoka run, the clauses of `docs/design-analyzer-ui.md` (section Waveform and the hover paragraph) and the
information card of the tab (`CARD` in `waveform.js`), and the data fixture. It checks the same claims; it is not the accepted contract, and a
pass of it is a pass of these checks only. The recorded values of the Ahsoka run are not used as expected values; they are compared with the
new expected values once, and the agreement is recorded in the section Cross-checks (cross-check, not source).

Expected values:

- Difference, spectrum, spectral peak and its width, second-method widths: Perl, core modules only (`expect4.pl`): the fixture frame, the
  reference frame, the periodic window, a radix-2 FFT of the next power of two, the one-sided density with SciPy density scaling (bin 0 and, for an even transform length, the bin at fs / 2 are not doubled). The Perl
  FFT and windows were compared once with SciPy 1.15.3 (`scipy.signal.periodogram`, `get_window(..., fftbins=True)`) on the fixture frames; the
  comparison and its largest relative difference are recorded in the section Cross-checks. That comparison (`crosscheck4-scipy.py`, run as `python3 -I`) is the only use of Python.
- Peaks, background and the array minus the background: ROOT 6.36.10 itself (`TSpectrum::SearchHighRes` and `TSpectrum::Background`) through one
  macro, `root-peaks.C`, run by `expect4.pl` at contract time on the fixture frame; the version, the macro hash and the number of inputs
  are printed into the `expect.log` of the run, and the hash of each input is written to `provenance.inputSha256` of `expect4.json`. That macro is the only use of C++ and ROOT is a tool of the run (named in the README). `TSpectrum::SearchHighRes` leaves `GetPositionY` unset, so the macro writes the positions only; the element of a peak is the position rounded as `int(position + 0.5)` (the rule of `TSpectrum::Search`) and the array value there, the column the page headed Height, is read from the frame. The height above the background and the width come from the array minus ROOT's background.

## Mutation result

Series `s4a`: one run of the unchanged tree and 22 mutant runs, on the probe WARs (`work/m21-release/wars-probe`, version 20261127) with the
static content of each mutant substituted by `--source-root`; no WAR built from a release candidate was used.

- The unchanged tree passed 64 of 64 (`VERDICT Passed`).
- In all 22 runs the served file has the `mutated_sha256` of its copy.
- In all 22 rows every intended check failed: 22 of 22 killed for the intended reason, none unproven, none equivalent.
- Nine rows failed further checks than the intended ones, because a changed value reaches later checks: n03 (D4.pvFirstHalf, D4.pvSecondHalf, D5.corrected, D5.retry, D10.fs), n06 (the other three D2.tooltips and the same five), n07 (the D2.table checks and the same five), n09 (the five D2.tooltips), n10 (D5.text, D5.corrected), n11 (D.errors: the frame without power draws NaN and the page logs two SVG errors), n14 (D6.sigma4.last, D6.nobackground.last, D9.sigma1, D9.sigma102.2, D9.iterations1023, D10.frame, D10.signal, D10.range, D10.sigma), n17 (D7.default.last, D7.default.first), n22 (D9.sigma0.9, D9.sigma102.3, D9.sigma1, D9.sigma102.2). A failure of such an extra check does not show that the check tests only that change.
- Unproven checks (failed under no mutant), 12 of 64: D1.none, D4.none, D4.typedEqualsPvFirstHalf, D5.negative, D5.arrayPv, D9.threshold0, D9.threshold100, D9.window0, D9.iterations0, D9.threshold99.9, D9.short.background, D9.short.nobackground.

## Size

64 checks in 10 claim groups (the 64 of the Ahsoka record), one run of one driver (`step4-driver.cjs`) on one appliance, and a mutation series
of about 22 rows, one per claim group or fewer, chosen before the series (see the Mutation table). Reruns: one rehearsal run, one run of the
unchanged tree before the series, one run per mutation. The checks that fail under no mutant are listed as unproven in the Mutation result.

## Target, inputs and verdict

- Target, browser, viewport, zone, range and fixture: as in `test-contract.md` (step 3). `SR:GEN:WAVE:FS` stores 2048 Hz up to the middle of
  the range and 1024 Hz after it (the change is at END - 1800).
- Frames: the page keeps every second frame, 180 frames; the last frame in view is frame 358 of the 0 to 359 of the server, the first is frame 0.
- Address: each group opens its own page (state S0) with the keys `waveform[view]`, `waveform[fs]`, `waveform[fsSource]`, `waveform[fsPv]`,
  `waveform[window]`, `waveform[scale]`, `waveform[sigma]`, `waveform[threshold]`, `waveform[searchBackground]`, `waveform[markov]`, `waveform[averageWindow]`, `waveform[deconvolution]`, `waveform[backgroundIterations]`, `waveform[backgroundDirection]`, `waveform[peakView]`, `waveform[reference]` (the names of `WAVEFORM_DEFAULTS`); a fs PV is chosen only when it
  is in the `pv` list of the address (read by the probe). The time of a reference is typed as `YYYY-MM-DDTHH:MM:SS` in the zone of the page.
- Verdict per check: Passed, Failed (a violation observed) or Incomplete (the evidence could not be collected). A group whose action cannot
  complete records the reason; its other checks do not run and other groups go on. `Passed` for the contract only when all 64 ran and passed.
- Comparison of a number the page shows: the page shows 6 significant digits (`toPrecision(6)`); expected values are compared at relative
  tolerance 1e-5 with an absolute floor of 1e-9 times the largest absolute value of the array for an expected zero. Positions, counts,
  elements, times and texts compare exactly. A peak position and a width are compared as the page prints them (6 digits).
- Substitution at the transport boundary (declared): D5.constant (served zeros for the frame), D1.length (a reference response of 1000 elements),
  D9.short.* (a 16-element array) and D5.retry (HTTP 500 on the first read of the PV of the sampling frequency) answer the request of the page
  through `page.route` with a built response; the page code runs as shipped. All other checks read the appliance.

## Facts read from the real target by a probe before this table (probe4)

The default Peaks view lists 99 peaks; the first five rows equal the Ahsoka record (396.007 at element 396 first); they are compared with ROOT only when `root-peaks.C` runs. Defaults of the page: window Hann, scale logarithmic, sigma 2, threshold 5, background removal and Markov smoothing on, Markov window 3, 3 deconvolution iterations, 20 background iterations falling, Peaks view `array`. The Spectrum view with 2048 Hz typed and the Hann window
gives a peak at 100.503 Hz (bin 101.000 Hz), width 2.03971 Hz at half of the peak power. The Difference view with no reference asks for one
(message in the table below), and a reference typed without the `T` is refused with the format sentence. The PV of the sampling frequency is
chosen from the select only when the PV is in the address `pv` list. The controls of the Spectrum view are the select `Sampling frequency from`,
the field `Sampling frequency`, the select `Sampling frequency PV` (its options are the other signals of the address), the selects `Spectrum window` and `Spectrum scale`; those of the Peaks view are `Peak sigma`, `Peak threshold`,
`Remove the background in the search`, `Markov smoothing`, `Markov window`, `Deconvolution iterations`, `Background iterations`, `Background
direction` and `Peaks view`; of the Difference view `Reference at or before the time` and its read button. No page error.

## Check design table

State legend: S0 = a fresh page opened on the address of the row; F = the frame in view (last unless the row says first); V = the view set by the
address; every check sets every input it reads, or confirms it, before acting.

| Group | Checks | Claim and clause | Input and its distance from the decision boundary | State read and the step that sets it | Source of the expected value |
| --- | --- | --- | --- | --- | --- |
| G1 Difference | D1.none, D1.tooltip0, D1.tooltip400, D1.tooltip2047, D1.summary, D1.kept, D1.length | The difference is the frame in view minus a reference read at or before a typed time; without a reference the tab asks for one and draws nothing; the reference is kept while the frame moves; another length is refused (design: "difference from a selected reference"; card: "The frame in view minus a reference read at or before a typed time; another length is refused."; hover: captured coordinates and values). | reference typed `END - 3597` (3 s after frame 0 and 7 s before frame 1, so the reference read is frame 0; the time box resolves 1 s); frame in view 358 and, for D1.kept, the Previous step to frame 356; hover at the pixel centre of elements 0, 400 and 2047, tooltip names the element so the expected value follows the element named; reference of 1000 elements (built response) against 2048 | message and plot after S0; summary table and tooltip after the reference is read; after Previous for D1.kept | `expect4.pl`: `wave[358][k] - wave[0][k]` and for the kept check `wave[356][k] - wave[0][k]`; max, min, their elements, mean, RMS, sum from those; messages as the page states them in the card and the sentence seen by the probe |
| G2 Spectrum, four windows | D2.table.W, D3.W, D2.tooltips.W for W in rectangular, hann, hamming, blackman (12) | The table gives transform length, bin width, peak density and width at half the peak power; the peak frequency is the parabolic refinement and lies within one bin of 100.5 Hz; the tooltip at a pixel gives the density of the bin it names (design: "spectrum frequency and amplitude" in hover; card: "The power spectral density of the frame and its strongest peak"). | fs 2048 typed, the last frame, window set by the select; hover targets 0 Hz, 50 Hz, the peak bin, 500 Hz and fs / 2 at pixel centres, the bin named by the tooltip decides the expected density; the sine of 100.5 Hz lies midway between bins 100 and 101 (bin width 1 Hz), so which of the two bins holds the highest density is a near tie (in the seven spectra of `expect4.pl` the ratio of the density of bin 100 to that of bin 101 lies between 0.994 and 1.003, a gap of at least 1.8e-3, far above the rounding of the arithmetic, so the page and `expect4.pl` take the same bin as the natural peak): the check takes the bin the page names, requires it to be 100 or 101, and compares the density, the refined frequency and the width of the peak with those of `spectralPeak` that `expect4.pl` computes when the strongest bin is forced to the bin the page names | table and tooltip after S0 with `waveform[window]=W`; the select is read back before the table | `expect4.pl`: periodic window W, mean removed, FFT of 2048, one-sided density `m |X|^2 / (fs sum(w^2))` with m = 2 for every bin except bin 0 and the bin at fs / 2, where m = 1 (the rule of `spectra()`), the strongest bin searched above 0 Hz (the search of `spectralPeak` starts at bin 1), parabola through the peak bin and its two neighbours on the density, width by the two linear crossings at half the peak power, the rules of `spectralPeak` |
| G3 Sampling frequency source | D4.none, D4.pvFirstHalf, D4.pvSecondHalf, D4.pvRequest, D4.axisEnd, D4.typedEqualsPvFirstHalf | Without a frequency the spectrum asks for one and draws nothing; the PV of the role is read at the time of the frame (2048 Hz in the first half, 1024 Hz in the second); the frequency axis reaches fs / 2, not half of the archive event rate; the typed value and the PV give the same spectrum where they are equal (card: "typed or read from a PV of that role, never the archive rate"; design: spectral controls require the sampling frequency). | frame 0 (first half; 1800 s before the change, which `AnalyzerFixtureData` places in the middle of the hour) and frame 358 (second half; 1780 s after the change); typed 2048 | message, table, request log for the PV read at the frame time, axis tick labels; frame 0 is reached by Home on the slider after S0, and the check waits until the note names its time | `expect4.pl` at fs from `generated-wavefs.csv` at the frame time. D4.pvRequest: one request `getData.json?pv=SR:GEN:WAVE:FS` with `from` = the frame time and `to` = `from` + 1 ms (both as `YYYY-MM-DDTHH:MM:SS.mmmZ`). D4.axisEnd: the last tick label L satisfies fs / 2 - d < L <= fs / 2, where d is the difference of the last two tick labels (500 for 1024 Hz with d = 100, against 512), against half the event rate of the archive, which would end the axis lower |
| G4 Sampling frequency refusals | D5.zero, D5.negative, D5.text, D5.corrected, D5.arrayPv, D5.constant, D5.retry | A frequency that is zero, negative or not a number is refused and the spectrum drawn before is gone; a corrected value draws again; an array PV in the role is refused; a frame without power above 0 Hz is refused with the reason; a failed read of the PV is read anew when the choice is made again. | typed `0` (the boundary is the sign: 0 is outside), `-2048`, `abc`, then 2048 (corrected); `SR:GEN:WAVE:X` as the PV; a built response of zeros; a built response of HTTP 500 first | plot and message before and after each typed value (a spectrum is drawn first by the check, then the input is typed); request log for the retry | the sentences as seen by the probe and the card; the spectrum after correction from `expect4.pl`; the zero frame has the sentence of the page |
| G5 Typed 1000 Hz | D2.table.rectangular1000, D2.tooltips.rectangular1000, D2.logFloor | At another frequency the table and the tooltips follow it (bin width 0.488 Hz); in the logarithmic scale the axis reaches no lower than 1e-12 of the highest density. | fs 1000 typed, rectangular window, the last frame, hover at 0, 50, the peak bin, 250 Hz and fs / 2 | table, tooltip, axis tick labels after the check reads the scale select back as logarithmic (the default) and sets it when it is not | `expect4.pl` at 1000 Hz; the floor from the largest density |
| G6 Peaks | D6.default.last, D7.default.last, D6.marks, D6.sigma4.last, D6.nobackground.last, D6.default.first, D7.default.first | The peaks listed are those of ROOT's TSpectrum in its order, with position, element, height and width at half height above the clipped background; each peak is marked on the drawing and the tooltip at a mark names an element within 1 of the element of the mark; the widths equal an independent second method; the sigma and the background switch change the list as ROOT's do (card: "The peaks of ROOT's TSpectrum in its order, with the height and the width at half height above the clipped background."). | defaults (sigma 2, threshold 5 percent, background on, Markov on, 3 iterations, window 3, background 20 falling) on the last frame (99 peaks) and on the first frame; sigma 4 (3 away from the boundary 1); background removal off; marks 396, 1494, 1511 (one pixel holds about 1.6 elements, 1284 px for 2048: the tooltip names the element nearest to the pointer, so the check accepts a named element within 1 of the element of the mark) | table rows and circles after S0 with the key of the row; the first frame is reached by Home on the slider after S0, and the check waits until the note names the time of frame 0 | `root-peaks.C` run on the frame (the Height column of the page table is the array value at the element, the width is the width at half of the height above the background); the second method of the widths is `expect4.pl`: the crossings at half height above ROOT's clipped background by linear interpolation, not by the search's width |
| G7 Background | D8.20-falling, D8.10-rising, D8.1023-falling | The background (20 falling, 10 rising, 1023 falling iterations) and the array minus it equal ROOT at four elements. | `waveform[peakView]` = `array` (the array with its background) and `subtracted` (the array minus the background), the last frame; four elements fixed before the first run: 5, 600, 1024 and 2040 (near both ends and at the middle; compared with ROOT whatever its edge treatment); one pixel holds about 1.6 elements, so the tooltip names the element nearest to the pointer and the expected values are those of ROOT at the element it names | tooltip rows `Background` and `Minus background` at the four elements, the view select set by the address | `root-peaks.C` `TSpectrum::Background` at the iterations and direction of the row |
| G8 Peak parameter limits | D9.sigma0.9, D9.sigma102.3, D9.threshold0, D9.threshold100, D9.window0, D9.iterations0, D9.iterations1024, D9.sigma1, D9.sigma102.2, D9.threshold99.9, D9.iterations1023, D9.short.background, D9.short.nobackground | A value outside the range is refused before any search with the sentence of the page; a value on the accepted side is searched (sigma 1 to the largest with trunc(5 sigma + 0.5) below 512, threshold above 0 and below 100, Markov window 1 or more, which applies with the Markov smoothing on, the default; background iterations 1 or more and at most (length - 1) / 2, because an array shorter than 2 x iterations + 1 is refused, so 1023 for 2048 elements); an array shorter than 2 trunc(7 sigma + 0.5) + 1 with the background removal is refused with the two counts, the same array without it and with 7 iterations is searched. | each boundary is tested from both sides, 0.1 apart for sigma and threshold, 1 for iterations. Inputs that are the boundary value itself: sigma 1 (accepted, the rule is 1 or more), threshold 0 and 100 (both refused, the open range), iterations 1023 (accepted) against 1024 (refused), and sigma 102.3, where 5 x 102.3 + 0.5 = 512 and the rule trunc(5 sigma + 0.5) >= 512 refuses; that result rests on IEEE double rounding, so `expect4.pl` evaluates the same expression in doubles (Perl uses the same arithmetic) and the row is also read from the page, not assumed. Not on a boundary: sigma 102.2 (511.5, truncated 511) and threshold 99.9, which are accepted; window 0, iterations 0 and a 16-element array with the background removal on (needs 29), which are refused | message and table after S0 of the row | the sentences of `peakSettings`, `checkSearch` and `clipBackground` as the page states them; counts of peaks for the accepted rows from `root-peaks.C` (100 for sigma 1, 3 for 102.2, 0 for 99.9 are the values to confirm against ROOT, not to assume) |
| G9 Change of input | D10.frame, D10.signal, D10.range, D10.sigma, D10.fs | A change of frame, signal, range, sigma or sampling frequency leaves nothing of the earlier result and shows the new one. | frame 356 against 358; `SR:GEN:WAVE:X` (2048 elements, mm) against `SR:GEN:WAVE` (V); the range END - 3600 to END - 1795 against the whole (frame 180 lies 5 s before the end of the shorter range and frame 181 lies 5 s after it; the frame in view is the one whose time the note names); sigma 4 against 2; fs 1024 against 2048 | tables and note after the change; each check starts from a drawn result and makes its change by one step: frame by Previous, signal by the select `Waveform signal` (both signals are in the `pv` list of the address), range by the fields `#fromTime` and `#toTime` of the viewer and the submit button of `#spanForm`, sigma and sampling frequency by their fields; the check then waits until the note or the table text differs from the text before the change, with the declared bound | `root-peaks.C` for frame 356, for the frame the note names in the shorter range, for the frame in view of `SR:GEN:WAVE:X` (its last frame, END - 1800, which the note names) with the check that no row of the table of the earlier signal remains, and for sigma 4; `expect4.pl` for fs 1024 |
| G10 Errors | D.errors | No page error and no console error in the whole run, except console errors that name a 404 or a failed resource load (the HTTP 500 of D5.retry produces one). | the whole run | page and console event lists | 0 events |

The wait before each assertion is a positive sign that the step has drawn again (a changed note, table or message text), with the declared bound
after which the unchanged state is judged; a wait on the pass condition itself is not used.

## Cross-checks

Run on 2026-11-30 on the run folder of a probe run (made as the README describes; its input files `generated-wave.csv`, `generated-wavefs.csv` and `generated-waveaxis.csv` hold the same wave frames as two other run folders, equal in the sha256 of the values), ROOT 6.36.10 (`root-config --version`; `ROOTSYS` of that shell names another version, so the version ROOT reports is printed into the `expect.log` of the run).

- Perl against SciPy 1.15.3, numpy 2.2.4 (`crosscheck4-scipy.py`): the seven spectra of `expect4.pl` (frame 358 at 2048 Hz with the four windows, at 1024 Hz Hann, at 1000 Hz rectangular, frame 0 at 2048 Hz Hann), 1025 bins each; the largest difference of the density divided by the largest density is 3.0e-15.
- New expected values against the recorded values of the Ahsoka run (the local, untracked file `work/m21-release/rv16/regress/step4-contract/expect4.json`; not a source of the contract): the peak counts of frame 358 default, frame 0 default, sigma 4 and no background are 99, 100, 100 and 56 in both; the positions agree to a relative 4.5e-15, the elements and the array values at them exactly, the widths to a relative 4.9e-15; the counts of the accepted rows are 100 (sigma 1), 3 (sigma 102.2) and 0 (threshold 99.9) in both; the spectrum densities, peak frequencies, densities and widths of the seven spectra agree to a relative 5e-15; the differences of frames 358 and 356 agree to an absolute 1.4e-14 at the probed elements and a relative 7e-15 in sum, rms and mean; the backgrounds of the three rows agree to an absolute 5.3e-15. The Ahsoka field `peakBin` holds the frequency of the bin in Hz, not its index.
- Page against the new values: not part of this record; the contract run compares them.

## Open questions for the owner

1. The accepted counts for D9.sigma1, D9.sigma102.2 and D9.threshold99.9 are the values ROOT gives; they are read at contract time and a count
   that differs from the earlier record is reported, not adjusted.
2. The message sentences of the contract are the sentences the page states (the probe read them); where the design states no sentence they
   are observed text, as in step 3.

## Mutation table

Rows are chosen before the series and kept in `mutations4.pl`: the mutation id, the file and the old and new text, the intended failing checks.
They are run on scratch copies of the static content by `build-mutants.pl`, run by `run-series4.sh` (ids in `series4-ids.txt`); the hash of the file
the target served is compared with `mutated_sha256`.

The 22 rows below were fixed before the first run. The baseline (the unchanged tree) runs first and must pass 64 of 64. A row that fails none of its intended checks is reported as unproven or equivalent, not dropped.

| Row | Group | Change | Intended failing checks |
| --- | --- | --- | --- |
| n01-difference-sign | G1 | the difference is reference minus frame | D1.tooltip0, D1.tooltip400, D1.tooltip2047, D1.summary, D1.kept |
| n02-difference-length | G1 | a reference longer than the frame is refused, a shorter one is not | D1.length |
| n03-window-hann | G2 | the Hann window is the symmetric form (n - 1) | D2.table.hann, D2.tooltips.hann |
| n04-window-hamming | G2 | the Hamming coefficient 0.46 becomes 0.45 | D2.table.hamming, D2.tooltips.hamming |
| n05-nyquist-doubled | G2 | the density at the Nyquist bin is doubled | D2.tooltips.rectangular, hann, hamming, blackman, rectangular1000 |
| n06-density-norm | G2 | the density divides by the sum of the window, not the sum of its squares | D2.table.hann, D2.table.hamming, D2.table.blackman |
| n07-peak-parabola | G2 | the parabola refinement of the peak frequency doubles | D3.rectangular, D3.hann, D3.hamming, D3.blackman |
| n08-fs-request-end | G3 | the read of the sampling frequency PV asks for 2 ms, not 1 ms | D4.pvRequest |
| n09-axis-end | G3 | the frequency axis ends at fs, not fs / 2 | D4.axisEnd |
| n10-fs-zero | G4 | a sampling frequency of 0 is accepted by the first test | D5.zero |
| n11-constant-frame | G4 | a frame without power is not refused | D5.constant |
| n12-failed-fs-kept | G4 | a failed read of the PV is never forgotten | D5.retry |
| n13-log-floor | G5 | the logarithmic floor is 1e-6, not 1e-12, of the highest density | D2.logFloor |
| n14-peak-value-column | G6 | the Height column shows the height above the background | D6.default.last, D6.default.first |
| n15-peak-mark-element | G6 | each mark names the element after the peak | D6.marks |
| n16-peak-width-level | G6 | the width is taken at a third of the height | D7.default.last, D7.default.first |
| n17-background-direction | G7 | the two directions of the clipping are swapped | D8.20-falling, D8.10-rising, D8.1023-falling |
| n18-tooltip-minus-background | G7 | the tooltip row "Minus background" shows the background | D8.20-falling, D8.10-rising, D8.1023-falling |
| n19-sigma-lower-limit | G8 | a sigma of exactly 1 is refused | D9.sigma1 |
| n20-sigma-upper-limit | G8 | a sigma of exactly 102.3 is accepted | D9.sigma102.3 |
| n21-clipping-length | G8 | 1024 iterations on 2048 elements are accepted | D9.iterations1024 |
| n22-sigma-ignored | G9 | the sigma of the control is never read | D10.sigma, D6.sigma4.last |

Not chosen, with the reason. The transform length (`nextPowerOfTwo`) cannot be reached: every frame of the fixture holds 2048 elements, a power of two. The Markov window limit is checked twice (by the tab and by the search with the same message), so a change in one of them cannot show. The window of the rectangular spectrum is a constant, which the density scaling cancels. G10 (D.errors) has no row of its own: a change that raises a console error that the filter does not remove is a different kind of change. Only n11 reached it, because a frame without power draws NaN and the page logs two SVG errors; no other change was tried against it.

The files of the static content that these rows change are `array.js`, `spectrum.js` and `search.js` under `staticcontent/js/aa` and `waveform.js` under `retrieval/staticcontent/viewer`; the SHA-256 check of the served files names those four.
