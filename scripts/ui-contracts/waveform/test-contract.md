# Contract of the Waveform tab (M5 step 3), written anew for release 2026-11

## Status of this document

The contract accepted on 2026-11-10 and 2026-11-11 (rules R1 to R9) was lost with `work/analyzer-m5-verification/step3/`. This contract is
written from three sources: the 106 check names and recorded values of the Ahsoka run (`step3-checks.md`), the Waveform clauses of
`docs/design-analyzer-ui.md` (section Waveform, the hover paragraph, the address paragraph), and the data fixture. It checks the same
claims; it is not the accepted contract, and a pass of it is a pass of these checks only. The expected values come from the fixture files
the run writes (`generated-wave.csv`, `generated-waveaxis.csv`, `generated-image.bin`, `generated-frame.bin`) through `expect3.pl`
(Perl, core modules only), never from the page. The 256 viridis colour steps in `viridis256.txt` were read once from matplotlib 3.10.1
(sha256 82c7b4db8396294844fbda412e0f458b6b676a2f655eebbf24a268ce76750546); that extraction is the only use of Python.

## Size

106 checks in 24 claim groups, one run of one driver (`step3-driver.cjs`) on one appliance, and a mutation series: `mutations.pl` holds 65 rows and the accepted series runs the 22 rows named in `series-ids.txt`, fewer than one per claim
group; the checks that fail under no run mutant are listed as unproven at the end of this document. Reruns: one rehearsal run before the accepted run, one run of the unchanged tree before the mutation series, and one run
per mutation.

## Target, inputs and verdict

- Target: the packaged WARs of the candidate with the soft IOC of `AnalyzerToolPVs.db`, in the private network namespace of
  `scripts/ui-appliance.sh`. Chromium (chrome-headless-shell 1248) through playwright-core 1.64.1, viewport 1440 by 2400, zone UTC unless a
  check names another.
- Fixture (`AnalyzerFixtureData`, ends at `END` = the UTC midnight in `window-end.txt`): `SR:GEN:WAVE` 360 frames of 2048 doubles 10 s apart
  (frame k at END - 3600 + 10 k), `SR:GEN:WAVE:X` 2 frames (END - 3600 and END - 1800; 2048 elements), `SR:GEN:WAVE:FS`, `SR:GEN:IMAGE` 20
  frames of 307200 integers 30 s apart (frame k at END - 600 + 30 k), `SR:GEN:FRAME` 6 frames of 2,304,000 integers 10 s apart (END - 60 to END - 10),
  `SR:GEN:NORMAL` a scalar double.
- Default range of a check: from END - 3600 to END, `interval=raw`, `view=waveform`.
- Verdict per check: Passed, Failed (a violation observed) or Incomplete (the evidence could not be collected). A group whose action
  cannot complete records the reason and its other checks do not run; other groups go on. Verdict `Passed` only when all 106 ran and passed.
- Comparison of a number the page shows: the page shows 6 significant digits (toPrecision(6)); the expected value is compared at relative
  tolerance 1e-5, with an absolute floor of 1e-9 times the largest absolute value of the array for an expected zero. Positions, counts,
  times and texts compare exactly.
- Substitution at the transport boundary (declared): groups C13 (frames of unequal length), C18 (a frame of 2,304,001 elements, a response
  larger than the bound) and C16 (the scalar) read the page's own code on a response the appliance cannot hold in the fixture. C13.lengths*
  and C18.refused and C18.stopped answer the request of the page with a built response through `page.route`; the page code runs as shipped.
  All other checks read the appliance.

## Facts read from the real target by a probe before this table (probe1)

Default view `array`; the slider holds 180 stops with the last in view; the note reads "Frame 180 of 180, <time>, 2048 elements. Showing one
frame in 2 (server step 1, page step 2)."; 31 controls carry an aria-label; the controls of a view appear only in that view (the typed
axis fields only with the typed axis, the companion select only with the companion axis, the overlay field only in the overlay view); no
page error.

## Check design table

State legend: S0 = a fresh page opened on the address of the row (each group opens its own page), A = the axis select set by the check,
V = the view select set by the check, F = the frame in view, set by the check by the slider, Previous, Next or the time box.

| Group | Checks | Claim and clause | Input and its distance from the decision boundary | State the check reads and the step that sets it | Source of the expected value |
| --- | --- | --- | --- | --- | --- |
| C1 | C1 | One request for the frames of the selected signal, with the range of the page. Design: "Do not load the entire time range of images to show one frame" applies to frames; the tab reads the frames of the range once. | range END - 3600 to END, 3600 s, 60 frames expected, far from the 200-frame bound | requests logged from the page start (S0) | the address given |
| C2 | C2.note, C2.noBound | The note names the frame in view, its time, the length, and the thinning in server step and page step; the bound of elements is not named when the page did not thin by elements. | 360 frames inside, 180 kept (page step 2); 360 x 2048 = 737,280 elements, below the 2,304,000 bound by a factor of 3 | note text after S0 | frame 358 of the fixture (time from `window-end.txt`), 180 kept, step ceil(360/200) = 2, plan step 1 |
| C19 | C19.metaOnce, C19.noArrayRecords, C19.scalarAsked, C19.distribution, C19.distributionMeta | The Waveform tab asks the metadata of its signal once and asks no records of the image or of the axis array; a scalar of the address is asked (positive control). On the Distribution tab an array has no result and no records of it are asked, the scalar is. Design: "Do not infer a tool's availability from PV count alone". | address with `SR:GEN:NORMAL`, `SR:GEN:WAVE`, `SR:GEN:WAVE:X`, `SR:GEN:IMAGE` | requests logged from the page start; the Distribution tab opened by its tab click after the Waveform logged | the address given; the scalar request is the positive control |
| C5 | C5.e0, C5.max, C5.e2047 | Hover on the array shows the element and its archived value (design, hover paragraph: captured waveform coordinates and values, picking uses actual samples). | pointer placed inside the pixel band of element 0, of the maximum (element 397, which the summary reads) and of element 2047, at pixel centres of the x scale computed from the plot, margin at least 0.3 element-widths from the boundary between two elements | tooltip text after the pointer move (S0, view array, frame 358) | `wave_values[358][k]` from expect3.pl |
| C8 | C8.last, C8.previous, C8.first | The summary values of the frame in view: elements, time, maximum and its element, minimum and its element, mean, RMS, sum, centre, half-maximum width (design: report array length, maximum and its index, minimum, mean, RMS, sum, centre and FWHM). | frames 358, 356, 0; the maximum lies far from the end of the array, so the width is defined | the values view (S0, V=values) at the frame set by Previous and Home | expect3.pl: max, argmax, min, argmin, mean, sqrt(mean(v*v)), sum, sum(i*v)/sum(v), half-maximum width by the stated crossing rule |
| C6 | C6.previous, C6.next, C6.home, C6.end, C6.prevDisabled, C6.nextDisabled, C6.arrowLeft, C6.typedEnd, C6.typedNext, C6.typedPrevious, C6.noGrowth | Previous and Next move one frame of the list of actual timestamps; Home and End on the slider reach the first and last frame; a button is disabled at its end of the list; a frame read at a typed time takes its place in time order while in view and leaves when another frame is chosen (design: "Previous/next frame and a time slider select actual available timestamps"). | list of 180; typed time 23:01:53 (3 s after frame 11 at 23:01:50, which the page left out; frames 10 and 12 are kept; 3 s from frame 11 is above the 1 s resolution of the time box) | note and button states after each step; each check sets the slider position by keyboard (Home, End, arrow) or by the button named, then reads | positions computed from the list of kept frames of the fixture |
| C7 | C7.between, C7.typedNote, C7.betweenValues, C7.betweenRequest, C7.exact, C7.exactValues, C7.beforeFirst, C7.badTime | A time typed in the time box reads the frame at or before it from the archive; a time between kept frames reads the frame the page left out and places it in time order; a time equal to a kept frame moves to it; a time before the first frame has no frame; an unreadable time is refused with the format. | typed 23:01:53 (frame 11 at 23:01:50, left out by the page step 2; distance 3 s from the frame and 7 s from the next); typed 23:03:20 (frame 20, exactly); 2026-11-17T22:00:00 (an hour before the first frame); text `not a time` | note, time box, request log, summary table after Go to time | frame positions from the list; values from expect3.pl at frame 11 and frame 20; messages as the page states them in its source: they are compared to the text of the specification of the page where it states one (the format sentence in the design and the card), otherwise recorded as observed (open question for the owner, below) |
| C9 | C9.max, C9.maxAt, C9.min, C9.mean, C9.rms, C9.sum, C9.centre, C9.width, C9.hoverFirst, C9.hoverLast, C9.hoverHighest, C9.hoverLowest | One summary value over the frames: 180 points, none undefined, first, last, lowest and highest; hover on the series names the frame time and value. | all 8 values over 180 frames; the hover targets are the points at the first frame, the last, the highest and the lowest, each at a pixel centre of the time scale, 0.3 of a point spacing from the next point | the series view table and the tooltip (S0, V=series, the value select set by the check) | expect3.pl over the 180 kept frames |
| C10 | C10.legend5, C10.colours, C10.lineData, C10.zero, C10.twentyOne, C10.one, C10.twenty, C10.typed | The overlay draws the frame in view in black and the others evenly spaced over the frames from the first to the last, coloured from the first to the last; the legend names the times in time order and marks the frame in view; a count outside 1 to 20 is refused with the range; each line is its frame. Design: "overlaid timestamps". | counts 5, 1, 20, and typed 0 and 21 (one off each end of 1 to 20); the middle frame of 5 over 180 frames lies on a tie of the rounding (89.5): either neighbour is accepted and the line data decide which was drawn | legend items, line colours, path points at elements 400, 900, 1500 compared with the frame the line carries in `data-frame` | the evenly spaced list computed from the kept frames; viridis colour of the position k of n from `viridis256.txt` through expect3.pl; frame values from expect3.pl |
| C11 | C11.scale, C11.colours, C11.readout, C11.labels | The heatmap of time against element: colour scale from the lowest to the highest value of the shown frames; a pixel has the viridis colour of the mean of the elements it covers in the frame whose time is nearest; the readout at a pixel names the time, element and value; no axis label runs out of the drawing. | six pixels (frame rows 10, 40, 77, 100, 120, 160 of 180; elements 100, 400, 899, 1500, ...) chosen at pixel centres; the colour table has 256 steps so the allowed colours are the two nearest steps | canvas pixels from the canvas data, readout after a pointer move over the pixel | the grid from expect3.pl, viridis from `viridis256.txt`, 256 steps |
| C12 | C12.typed, C12.typedLabel, C12.companionLast, C12.companionFirst | A typed axis gives positions start + step times the element number (position of the maximum: 10 + 0.5 x 397 = 208.5) and its unit in the title; a companion axis array is the one stored at or before the frame time. | start 10, step 0.5, unit mm; companion `SR:GEN:WAVE:X` has 2 frames (747 for the first, 199.25 for the last, positions of the maximum) | values view with the axis set by the check | typed formula; companion positions from `generated-waveaxis.csv` at the frame at or before |
| C13 | C13.stepZero, C13.startText, C13.axisLength, C13.axisDecreasing, C13.uneven, C13.unevenArray, C13.lengthsNote, C13.lengthsHeatmap, C13.lengthsOverlay | Refusals with their reason and no stale drawing: step 0, a start that is not a number, an axis array of another length, an axis array that decreases, an axis not evenly spaced for the heatmap, frames of unequal length. | step `0`; start `abc`; companion array of 100 elements and one that decreases at element 700 (built responses); unequal frames 2048 and 1000 (built response) | message text, plot present or absent | the reason sentences of the page as stated in the card and the design; counts from the built responses |
| C14 | C14.stepZero, C14.startText, C14.axisLength, C14.lengthsArray | After a refusal, a corrected input draws again. | step 0.5, start 10, the element number, the array view of one frame | plot present after the correction | the plot exists and its path has 2048 elements |
| C15 | C15.signal, C15.range, C15.axis | A change of signal, range or axis leaves no value of the earlier one. | signal changed from the wave to the image; range changed to the last 300 s; axis returned to the element number | tables and note after the change; the position text of the earlier axis is absent | the image frame values and the new range from the fixture |
| C3 | C3.last, C3.first | The frames of a range are those whose time lies in it, ends included; a frame before the start is left out although the retrieval returns it. | range END - 3595 to END - 10 (frame 359 lies at the end of the range, frame 0 is 5 s before the start); 5 s margins | note after S0 | frames 359 and 1 of the fixture |
| C16 | C16.scalar, C16.image | A scalar PV is refused with its stored type and the Trend is named; the image is read as an array of 307200 elements with the server step from the event rate. | `SR:GEN:NORMAL`; `SR:GEN:IMAGE` over the range | message and note | the stored types of the type information files; the plan step ceil(60/7) = 9 where 7 frames of 307200 fit the bound |
| C17 | C17.request, C17.values, C17.hover | The server is asked for `nth_9(SR:GEN:IMAGE)`; the summary values and the hover of an image frame equal expect3.pl (maximum above 32767: the page does not treat the integers as signed 16-bit). | image frame 18 (the third kept); hover at elements 0, 153600 and the maximum | request log; table; tooltip | expect3.pl over `generated-image.bin` |
| C18 | C18.image, C18.camera, C18.refused, C18.stopped, C18.card | Bounds that keep the browser responsive: frames read at most 2,304,000 elements; the note names the bound when it thinned; a frame of 2,304,001 elements is refused before any frames request; a response beyond what 2,304,000 elements take is stopped; the card states the bound and the three measured sizes. | 10 image frames of 307200 (3,072,000 elements) thinned to 5; two camera frames of 2,304,000 thinned to 1; a built type information of 2,304,001 elements; a built response past 46,080,000 bytes | note; message; request log; card text | counts from the fixture; the bound text from the specification of the page (`CARD`, which states 2,304,000 and the three measurements) |
| C4 | C4 | A range without a frame says so, and names the frame before it. | range one day after END (86,400 s from the last frame) | message | the time of frame 359 |
| C22 | C22.order, C22.enter, C22.space, C22.arrows, C22.focusVisible | Keyboard: Tab reaches the controls in the order shown; Enter on Previous and Space on Next move one frame; arrows on the slider move one frame; every control reached shows where the focus is. | the controls shown in the array view | focus order read from `document.activeElement` after each Tab | the order of the page in the design (signal, view, axis, card button, Previous, slider, time box, Go to time) |
| C23 | C23.open, C23.escape, C23.enter, C23.click | The (i) card opens on click and on Enter, closes on Escape with the focus on (i), and on a second click. | the (i) button of the tab | card visibility and the active element | the stated behaviour of the information card |
| C20 | C20.values, C20.array, C20.heatmap, C20.overlay, C20.errors | No page-wide horizontal overflow at 320 px in four views; no page error and no console error in the run. | viewport 320 by 900 | `scrollWidth` of the document against 320 | 0 overflow |
| C24 | C24.note, C24.typed | In America/Los_Angeles the note and a typed time use that zone (UTC - 8 on 2026-11-17: the note gives 15:59:40 for frame 358). | zone `America/Los_Angeles` of the context; typed 2026-11-17T15:01:53 | note after S0 and after Go to time | frame times of the fixture minus 8 h |

## Open questions for the owner

1. The rounding of the evenly spaced overlay frames for a tie (the middle of 5 over 180) is not stated in the design. This contract accepts
   either neighbour and lets the line data decide which was drawn.
2. The message sentences of C7.beforeFirst, C7.badTime and C13 are taken from the page where the design states no sentence; the checks
   compare them as observed text and carry that as an observation, not as a specification.

## Mutation table

Rows are in `mutations.pl`: the mutation id, the file and the old and new text, the intended failing checks.
Run on scratch copies of the WARs' static content by `build-mutants.pl`, run by `run-series.sh`; the hash of the file the target served is compared with
`mutated_sha256`.

## Mutation series s1 (2026-11-29, probe WARs)

Baseline: 106 of 106 passed. 22 mutants ran; each failed at least one check and each served file matched `mutated_sha256`. In 21 the
intended checks failed. In m06-rms the intended C17.values did not fail: for the 307200 elements of an image frame the change of the RMS is
1.6e-6, below the tolerance 1e-5, so the mutation does not change the observable there (not a weak check); C8 and C9 fail for it. In
m10-typed-order the run stopped at a click timeout, 103 of 106 checks ran (C6.typedNext, C6.typedPrevious, C6.noGrowth did not).
57 of the 106 checks failed under no mutant of the series and are unproven: C2.noBound, C19.scalarAsked, C5.e2047, C6.next, C6.home, C6.prevDisabled, C6.end, C6.nextDisabled, C6.arrowLeft, C7.typedNote, C7.betweenRequest, C7.exact, C7.beforeFirst, C7.badTime, C6.typedNext, C6.noGrowth, C9.max, C9.hoverFirst, C9.hoverLast, C9.hoverHighest, C9.hoverLowest, C9.maxAt, C9.mean, C9.sum, C9.centre, C9.width, C10.zero, C10.twentyOne, C11.scale, C11.readout, C11.labels, C12.typedLabel, C12.companionLast, C12.companionFirst, C14.stepZero, C13.startText, C14.startText, C13.axisLength, C14.axisLength, C13.axisDecreasing, C13.uneven, C13.unevenArray, C13.lengthsNote, C13.lengthsHeatmap, C13.lengthsOverlay, C14.lengthsArray, C15.range, C16.scalar, C18.stopped, C18.card, C19.distributionMeta, C22.space, C22.arrows, C23.open, C23.escape, C23.enter, C20.errors.
The series ran on the probe WARs; the accepted run needs WARs built from the candidate.
