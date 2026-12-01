# Contract of the Image tab (M5 step 5), written anew for release 2026-11

## Status of this document

The contract accepted for step 5 was lost with `work/analyzer-m5-verification/step5/`. This contract is written from three sources: the 49 check
names and recorded values of the Ahsoka run, the Image clauses of `docs/design-analyzer-ui.md` and the information card of the tab (`CARD` in
`image.js`), and the data fixture. It checks the same claims; it is not the accepted contract, and a pass of it is a pass of these checks only. The
recorded values of the Ahsoka run are not used as expected values; they are compared with the new expected values once, and the agreement is recorded
in the section Cross-checks.

Expected values come from the fixture files the run writes (`generated-image.bin`, `generated-frame.bin`, `generated-laser.bin`, `generated-als.bin`,
`generated-airy.bin`, `generated-screen.bin`, `generated-bound.bin`, `generated-imagew.csv`, `generated-imageh.csv`) through `expect5.pl` (Perl, core
modules only), never from the page: the region values, the projections, the display grid and the viridis colours (`viridis256.txt`), the diverging colours of
a difference (the 11 colours of ColorBrewer RdBu blended by the cubic B-spline of d3-interpolate, written out in `expect5.pl`), and the Gaussian size of
a projection by Levenberg-Marquardt with the errors from the exact Hessian. The page fits with the same model and the same start (the data); the
independence is in the program, not in the algorithm, which the card names.

## Size

49 checks in 17 claim groups, one run of one driver (`step5-driver.cjs`) on one appliance, and a mutation series of 22 rows, chosen before the series
(see the Mutation table below). Reruns: rehearsal runs, one run of the unchanged tree before the series, one run per mutation. A run takes
about 5 to 10 minutes.

## Target, inputs and verdict

- Target: the packaged WARs with the soft IOC of `AnalyzerToolPVs.db`, one appliance in the private network namespace of `scripts/ui-appliance.sh` with a
  retrieval heap and an engine heap of 1g (`APPLIANCE_OPTIONS`; the engine at 256 MB cannot archive the image PVs) and the extra fixtures named by
  `KINDS_EXTRA`. Chromium through playwright-core, viewport 1440 by 2400, zone UTC.
- Fixture (`AnalyzerFixtureData`, ends at `END` = the UTC midnight in `window-end.txt`): `SR:GEN:IMAGE` 20 frames of 640 by 480 (307200 elements) 30 s
  apart (frame k at END - 600 + 30 k; a Gaussian blob of sigma 25 by 15 at x 300 + 2 k, y 240, amplitude 50000, background 1000, noise 20);
  `SR:GEN:IMAGE:W` and `:H` (640 and 480 before END - 300, 480 and 640 from it); `SR:GEN:FRAME` 6 frames of 1920 by 1200 10 s apart (END - 60 to END - 10);
  `SR:GEN:IMG:LASER` 1307 by 1075, `:ALS` 537 by 537, `:AIRY` 2560 by 1920 (3 frames each, 30 s apart), `:SCREEN` 1034 by 779 (5 frames, 10 s apart),
  `:BOUND` 2560 by 2160 (2 frames). `computedEventRate` of each is 0.016666668.
- Default page of a check: range END - 600 to END, `interval=raw`, `view=image`, the PVs `SR:GEN:IMAGE`, `:W`, `:H`, size typed 640 by 480, the frame in view
  is the last (frame 19, 23:59:30), no region (the whole frame), no background, no flips.
- Address: `image[width]`, `image[height]`, `image[sizeSource]`, `image[view]`, `image[x0]`, `image[x1]`, `image[y0]`, `image[y1]`, `image[background]`,
  `image[level]`, `image[bx0]`, `image[bx1]`, `image[by0]`, `image[by1]`, `image[flipX]`, `image[flipY]`, `image[seriesValue]` (the names of `IMAGE_DEFAULTS`).
- Verdict per check: Passed, Failed (a violation observed) or Incomplete (the evidence could not be collected). A group whose action cannot complete
  records the reason; its other checks do not run and other groups go on. Passed for the contract only when all 49 ran and passed.
- Comparison of a number the page shows: 6 significant digits (`toPrecision(6)`); expected values are compared at relative tolerance 1e-5 with an absolute
  floor of 1e-9 times the largest absolute value of the image. Indices, counts and texts compare exactly. A Gaussian parameter (sigma, centre, full width
  at half maximum) compares at relative 1e-4 (both programs minimise the same chi-square) and an error of a parameter at relative 2e-2: the page takes the
  Hessian by finite differences with a step of 1e-3 of the parameter, `expect5.pl` takes it exactly, and where the fit is poor (the width is comparable
  with the region) the two differ by up to 1.2 percent in the runs of this contract (see Cross-checks). A fit is compared only where its row says so; where
  the expected fit has no solution the page must say that the size is not defined.
- Substitution at the transport boundary (declared): E16.refused answers the metadata request of the PV with an element count of 16,777,216 through
  `page.route`; E11.range, E13 and the others read the appliance. The page code runs as shipped.

## Facts read from the real target by a probe before this table (probe5)

Default frame: note `Frame of 2026-11-30 23:59:30, stop 20 of 20, the last frame of a bin of 1 s; 307,200 elements, 640 by 480 (typed).`; requests: the metadata of
each PV, `count_1(SR:GEN:IMAGE)` for the range, the PVs `:W` and `:H` over the range, and the pixels of the frame in view by a window of one millisecond
(`from` 23:59:30.999, `to` 23:59:31.000). The canvas of 640 by 480 is shown at 1000 by 750 px, its data attributes name `width`, `height`, `block`, `low`,
`high`, `flipX`, `flipY`; the colour bar names `data-low` and `data-high`; three iso paths carry `data-level`. Controls: select `Image signal`, select `Image
view`, select `Size from`, fields `Image width`, `Image height`, checkboxes `Flip X`, `Flip Y`, the group `Region` with the fields `Region x0`, `x1`, `y0`,
`y1`, the button `Whole frame`, select `Background`, fields `Background level` and `Background region bx0` and so on, field `Reference at or before the
time` with `Read reference`, select `Value over the range` with `Read the values` and `Cancel`, and the frame bar (`Previous frame`, `Frame of the range`,
`Next frame`, `Frame at or before the time` with `Go to time`). The messages of the refusals are those of `image.js`; the probe read the size, the region and
the mismatch sentences. A frame of 480 by 640 read as 640 by 480 is a different picture of the same elements; its X projection did not converge to a
Gaussian on the page.

## Check design table

State legend: S0 = a fresh page opened on the address of the row; F = the frame in view (the last unless the row says); every check sets every input it reads,
or confirms it, before acting. `scene` is the answer of `expect5.pl query` for the frame, size, region, background and reference of the row.

| Group | Checks | Claim and clause | Input and its distance from the decision boundary | State read and the step that sets it | Source of the expected value |
| --- | --- | --- | --- | --- | --- |
| E1 Picture | E1.colours, E1.levels, E1.bar | The picture is viridis from the lowest to the highest value of the frame; iso-lines lie at 10, 50 and 90 percent of the way; the colour bar runs from viridis at the lowest to viridis at the highest value and is labelled by them (card: "Picture"). | S0 on the last frame; canvas pixels (20, 20), (338, 240), (367, 240) at whole canvas coordinates (block 1: one stored pixel per canvas pixel, so no quantisation); the values 983, 51000 and 26545 lie 3 steps or more from a colour-step boundary, which `expect5.pl` evaluates in doubles | canvas pixels, the `data-level` of the three iso paths, `data-low`/`data-high` and the stop colours and ticks of the bar after S0 | `expect5.pl` ops `grid` (low, high, levels) and `colours` (viridis table index half-up of 255 times the fraction); bar stops at k/10 of 255 |
| E2 Region | E2.typed, E2.drag, E2.dragFlipX | A typed region is shown as the Region row and as the box on the picture; a drag takes the pixels whose centres lie inside it and writes their indices; the flip does not change the stored indices (card: "Region", "Orientation"). | typed x 213 to 464, y 165 to 316 (37,901 pixels); the drag from stored (213.0, 165.0) to (464.0, 316.0), each 0.5 stored pixel from the centre boundaries (212.5 and 213.5, 463.5 and 464.5) and the pointer rounded to a whole screen pixel moves it by 0.32 stored pixel at most (one stored pixel is 1.5625 screen pixels), so both ends stay inside; the same drag mirrored on the picture flipped in X | Region row text and box attributes; the four fields after the drag; the drag is made on the canvas by mouse down, move and up | the typed numbers; the count of pixels (x1 - x0)(y1 - y0); the indices 213, 464, 165, 316 from the rule `ceil(min - 0.5)`, `floor(max - 0.5) + 1` |
| E3 Values and projections | E3.blob, E3.whole, E3.projections, E3.aligned | The values of a region are the total, the mean, the minimum, the peak (the first highest pixel in row order) and the intensity-weighted centroid; the projections are the sums of the columns and of the rows; the tooltip of a projection names the index and the sum, aimed through the pixel axes of the picture; under a flip the projection names the column and row where the picture shows them (card: "Values and Gaussian size"). | the blob region and the whole frame of frame 19; the tooltip pointers at the pixel centres (i + 0.5) of the indices 213, 338, 463 on the X axis and 165, 240, 315 on the Y axis, 1.56 screen pixels per index so the pointer lands inside the index; under Flip X the pointer at the screen position where the picture shows column 338, under Flip Y where it shows row 240 | table rows after S0; the tooltip of the projection after the check moves the pointer; the flips by the address | `scene`: total, mean, minimum, peak with its position, centroid, projections |
| E4 Gaussian size | E4.scipy, E4.truth | A Gaussian with a constant is fitted to each projection; sigma, the full width at half maximum (2.3548 sigma) and the centre come with their standard errors; the fitted blob is the generator's within four standard errors (card: "Values and Gaussian size"). | the blob region of frame 19; the generator's sigma 25 and 15, centre (338, 240) | rows `Sigma X`, `FWHM X`, `Centre X` and the Y rows | `scene` sizeX and sizeY; the truth from the constants of `AnalyzerFixtureData` |
| E5 Background | E5.level, E5.region | A typed level, or the mean of a second region, is subtracted from every pixel before the values; nothing is clamped; the Gaussian size does not change (card: "Background"). | level 1000; background region x 0 to 100, y 0 to 100 (its mean is 999.737) over the blob region | the Background row and the values after the background is set | `scene` with `level` and with `backgroundRegion`; the sizes against the sizes without a background (equal to the printed digits) |
| E6 Difference | E6.values, E6.colours, E6.readout | The difference is the frame in view minus a reference read at or before a typed time, drawn from blue through white to red; the readout names the two values and their difference (card: "Difference"). | frame 19 minus frame 0 (reference typed `END - 600`, read at or before it); the blob region; the pixels (338, 240) (positive difference 34255) and (300, 240) (negative, -34273) | table, canvas pixels and readout after the reference is read | `scene` with `reference`; `colours` with `reference`; the values of the two frames |
| E7 Flips | E7.flipX, E7.flipY, E7.both | Flip X and Flip Y mirror the picture only: each pixel keeps its colour at its mirrored place, the axis runs the other way and the values are unchanged (card: "Orientation"). | the three flips on frame 19; the three pixels of E1 and their mirrored places | canvas pixels, axis tick labels, the table | colours of the unflipped cells from `colours`; the whole-frame `scene` |
| E8 Values over the range | E8.series, E8.cancel, E8.refused | The values of the region for at most 100 frames are read at evenly spaced times, one frame at a time, with a count of the times read; Cancel stops the reading, keeps the values read and sends no further request; a frame whose size does not hold the region is counted as refused with the reason (card: "Values over the range"). | the Series view, the blob region, the centroid X; the 100 times are END - 600 + 6 j (j = 1 to 100), 6 s apart against frames 30 s apart; a time that equals the stamp of a frame meets the frame before it (the page keeps the frames stamped before the end of its window), so frame k is met by j = 5 k + 1 to 5 k + 5 and each of the 20 frames five times; for E8.cancel the click on Cancel after the third point; for E8.refused the first frame in view (so that the tab draws), the size from the PVs (frames 10 to 19 are 480 by 640, the PV change at END - 300 being the stamp of frame 10, which counts as at or before it) and the region x 213 to 560, which 480 pixels do not hold (560 is 80 from 480) | readout and tooltips of the plot after the last time is read, the tooltip aimed at the time of each point; the request count after Cancel | `series` over the 20 frames; the readout from the counts: a frame is read or refused at its first meeting and each later meeting is a time that met a frame already seen, so frames read plus frames refused plus those times make 100 |
| E9 Size | E9.none, E9.mismatch, E9.pvs, E9.corrected | Without a size the tab asks for one and draws nothing; a size that does not match the length is refused with the three numbers and the earlier drawing is gone; with the PVs the size is that at the time of each frame; a corrected size draws again (card: "Size and largest frame"). | no size; 640 by 400 (256000 against 307200); the PVs at frame 0 and frame 19; the corrected 640 by 480 | message and picture after each step; the note of each frame | the sentences of the card and the page; the PV values from the generated CSV at or before the frame time (the sample stamped within a millisecond of it counts) |
| E10 Refusals | E10.outside, E10.empty, E10.reference, E10.valid | A region outside the image, an empty region and a reference of another size are refused with their reason and leave no result; a valid region and a reference of the same size give values (card: "Region", "Difference"). | region x 600 to 700 (outside 640), x 10 to 10 (empty), a reference at frame 0 read as 640 by 480 against the frame in view read as 480 by 640 (size from the PVs), and the valid region with a reference of the same size | message and table after each input | the sentences of `image.js`; `scene` for the valid difference |
| E11 Change of input | E11.frame, E11.size, E11.region, E11.signal, E11.range | A change of frame, size, region, signal or range leaves nothing of the earlier result and shows the new one. | Previous from frame 19 (frame 18, 23:59:00); the size 480 by 640 (the same elements read as another picture, compared for its total, mean, minimum, peak, centroid; its fit is not compared); the region x 213 to 400; the signal `SR:GEN:FRAME` (the typed size does not fit it); the range END - 7200 to END - 3600 (no frame) | table and message after each change; each check starts from a drawn result and makes its change by one step | `scene` of frame 18; of the frame read as 480 by 640; of the new region; the sentence for the size; the sentence for an empty range |
| E13 Frames of the range | E13.count, E13.stops, E13.goTo, E13.leave | The frames of a range are known from one count request without their pixels; each stop is read by its own window of one millisecond; Go to time shows the frame at or before the time; the next move leaves the typed frame for the next stop (card: "Frames of a range"). | the 20 frames of the range; Home and 19 Next steps; the time END - 255 (15 s after frame 11 and 15 s before frame 12, the box resolves 1 s); Next from there | request log, the notes, the slider | the frame times from `generated-image.bin`; the windows (frame second + 1) s minus 1 ms to that second |
| E14 Readout | E14.tips | The readout names the stored pixel and its value under each flip (card: "Orientation"). | the pixels (20, 20), (338, 240), (367, 240) under no flip and the three flips, the pointer at the pixel centre | the readout after the pointer moves | the stored value of the frame |
| E15 Long range | E15.times | A range beyond the bound of the list is stepped at 3,600 evenly spaced times, the last showing the last frame; no count request is made (card: "Frames of a range"). | `SR:GEN:FRAME` over END - 7200 to END (7200 s times 0.0167 per second times 2,304,000 elements is 276,480,000, above the bound 230,400,000, a 20 percent margin) | slider maximum, request log, the note | 3599; the last frame time END - 10 |
| E16 Largest frame | E16.refused, E16.bound | A frame larger than 5,529,600 elements is refused before any request with its size and the bound; the frame at the bound (2560 by 2160) is read and its values equal the expected (card: "Size and largest frame"). | the element count 16,777,216 by a built metadata response; `SR:GEN:IMG:BOUND` at 2560 by 2160 | message and request log; the table | the sentence of `image.js`; `scene` of the bound frame, with the fit |
| E17 Pictures | E17.laser, E17.als, E17.airy, E17.screen | Four real images give the values and sizes the expected program computes, over the whole frame and around the brightest pixel. | each image at its size (1307 by 1075, 537 by 537, 2560 by 1920, 1034 by 779); the block centred on the first highest pixel with a half width of 100 pixels (400 for the laser, whose beam is 470 pixels wide at half maximum and whose projections are flat in a block of 201), clipped to the image; the frame in view is the last | the table after each region | `scene` whole and for the region |
| E18 Errors | E.errors | No page error and no console error in the whole run, except console errors that name a 404 or a failed resource load (the built metadata response of E16.refused and a refused read produce none of these, the filter stays as in step 4). | the whole run | page and console event lists | 0 events |

The wait before each assertion is a positive sign that the step has drawn again (a changed note, table or message text), with the declared bound after which the
unchanged state is judged; a wait on the pass condition itself is not used.

## Cross-checks

Run on 2026-12-01 on the run folder of a rehearsal (`generated-*.bin` written by the generator of that run), SciPy 1.15.3, numpy 2.2.4.

- Perl against SciPy (`crosscheck5-scipy.py`, run as `python3 -I`, the only use of Python): the projections of six regions (the blob region, the whole blob
  frame, the bound frame, and blocks of the laser, als and airy pictures), both axes, 12 fits from the same start. The largest relative difference of
  sigma and centre is 7.5e-5 (the block of the airy picture, whose width is comparable with the block); for the blob and the bound frame it is below
  2e-11. The errors differ by 1e-5 to 4e-5 for the blob and the bound frame, by up to 36 percent for the poor fits of the pictures, because SciPy takes the
  Gauss-Newton matrix and `expect5.pl` the exact Hessian. The page takes the Hessian by finite differences, as the card of the fit panel states; it agrees
  with `expect5.pl` to 1.2 percent in the runs of this contract, which is why the tolerance of an error is 2e-2.
- `expect5.pl` against the recorded values of the Ahsoka run (the local, untracked folder `work/m21-release/rv16/regress/step5-contract/`; not a source of
  the contract): the region values, the colours of the three pixels, the iso-line levels, the colour-bar ends and the values of the difference of the last
  and the first frame agree exactly; sigma and centre of the blob agree to 7e-11 relative; the errors differ by 3e-5, the difference between the
  Gauss-Newton matrix of the Ahsoka reference and the exact Hessian.
- Page against the new values: not part of this record; the contract run compares them.

## Open questions for the owner

1. The comparison of a Gaussian fit is attempted for the rows named in the table (E3.whole, E4, E5, E16.bound, E17) and not for a picture whose elements
   are read at another size (E11.size), for a changed region (E11.region), or for the difference (E6.values, E10.valid), whose projections are signed or
   truncated: the page and `expect5.pl` were not compared on them. The rows can compare them when a run shows the two agree.
2. The group number E18 holds the error check that the Ahsoka record named `E.errors`; there is no group E12.

## Mutation table

Rows are chosen before the series and kept in `mutations5.pl`: the mutation id, the file and the old and new text, the intended failing checks. They are run on scratch copies of the static content built by `build-mutants.pl` and run by `run-series5.sh` (ids in `series5-ids.txt`); the hash of the file the target served is compared with `mutated_sha256`. The baseline (the unchanged tree) runs first and must pass 49 of 49. A row that fails none of its intended checks is reported as unproven or equivalent, not dropped.

| Row | Group | Change | Intended failing checks |
| --- | --- | --- | --- |
| n01-pixels-most | E16 | the largest frame is 5,529,599 elements, not 5,529,600 | E16.bound, E16.refused |
| n02-stops-most | E15 | the most stops of a range is 3,599, not 3,600 | E15.times |
| n03-series-most | E8 | the most frames read over a range is 99, not 100 | E8.series, E8.refused |
| n04-iso-levels | E1 | the third iso-line lies at 80 percent, not 90 | E1.levels |
| n05-flip-x-picture | E7 | the picture is not mirrored under Flip X | E7.flipX, E7.both |
| n06-flip-y-picture | E7 | the picture is not mirrored under Flip Y | E7.flipY, E7.both |
| n07-drag-pixel-centres | E2 | a drag takes the pixels whose corner, not whose centre, lies inside | E2.drag, E2.dragFlipX |
| n08-pointer-flip-x | E14 | the pointer is not mirrored under Flip X | E14.tips, E2.dragFlipX |
| n09-count-bin | E13 | the frames are counted in bins of 2 s, not 1 s | E13.count, E13.stops |
| n10-frame-window | E13 | a frame is read through a window of 2 ms, not 1 ms | E13.count, E13.stops |
| n11-size-roles-swapped | E9 | the width and the height read from the PVs are taken the other way round | E9.pvs, E10.reference, E8.refused |
| n12-length-mismatch | E9 | an array longer than the size is accepted | E9.mismatch, E11.signal |
| n13-region-outside | E10 | a region is outside only when both its far bounds are | E10.outside, E8.refused |
| n14-region-empty | E10 | a region of no width is not empty | E10.empty |
| n15-peak-last | E17 | the peak is the last, not the first, highest pixel | E17.laser |
| n16-centroid-origin | E3 | the centroid X ignores the first column of the region | E3.blob, E5.level, E5.region, E11.frame |
| n17-fwhm-factor | E4 | the full width at half maximum is 1.177 sigma, not 2.355 sigma | E4.scipy, E3.whole, E5.level, E5.region |
| n18-background-clamped | E5 | the background subtraction clamps at zero | E5.level, E5.region |
| n19-diverging-reversed | E6 | the diverging scale runs red to blue the other way | E6.colours |
| n20-colour-steps | E1 | the colour table has 255 steps, not 256 | E1.colours, E1.bar |
| n21-series-times | E8 | the evenly spaced times start at the start of the range | E8.series |
| n22-list-limit | E13 | the bound of the list of frames is 230,400 elements, not 230,400,000 | E13.count |

Not chosen, with the reason. The start values and the iteration limit of the Gaussian fit have no row: a change of them decides whether a fit converges, which the contract compares only for the rows that name a fit. E.errors has no row: a change that raises a console error is a different kind of change and is left unproven here.

The files of the static content that these rows change are `image.js` under `retrieval/staticcontent/viewer` and `image.js` under `staticcontent/js/aa`; the SHA-256 check of the served files names those two by path.

## Mutation result

Series `s5a` ran the unchanged tree and the 22 rows above on the probe WARs (version 20261127, not WARs built from a release candidate), with `--retrieval-heap 1g --engine-heap 1g`. `report-series5.pl` produced the figures below from the run's results files, the SHA-256 of the served files and `mutation.json` of each copy.

- Baseline: 49 declared, 49 ran, 0 failed, verdict Passed.
- Every row made at least one of its intended checks fail (22 of 22). For every row the served `image.js` has the SHA-256 recorded for the copy, at the path of the file the row changes.
- Intended checks that did not fail:
  - n11: `E8.refused` did not run. The page stopped in group E8 and the wait timed out after 150 s (`incomplete`); the row counts through `E9.pvs` and `E10.reference`.
  - n20: `E1.colours` did not fail; `E1.bar` did. `E6.colours` failed as well. The reason is not investigated.
- Checks that failed beyond the intended ones: n03 (E11.signal, E8.cancel), n12 (E9.corrected), n15 (E17.als, E17.airy, E17.screen), n16 (12 checks), n17 (8 checks), n21 (E8.refused), n22 (E13.stops, E13.leave, E11.frame, E11.range). These are reported, not judged.
- Checks that failed under no mutant, 8 of 49: `E1.colours`, `E3.projections`, `E3.aligned`, `E4.truth`, `E13.goTo`, `E9.none`, `E6.readout`, `E.errors`. They are unproven by this series; `E.errors` has no row by design (see above).

Command, from the repository root: `perl scripts/ui-contracts/waveform/report-series5.pl scripts/ui-contracts/waveform/mutations5.pl work/ui-contracts/waveform/series/s5a work/ui-contracts/waveform/mutants5`.
