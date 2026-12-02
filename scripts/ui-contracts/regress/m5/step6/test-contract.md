# Test contract of step 6 of M5: the address names and the documents of the Waveform and Image tabs

Status: draft of 2026-11-13. The rules A1 to A7 were decided by the owner on 2026-11-13, each as recommended (A1 on the owner's words "권고대로" for the carried times and regions; the others and A7 after the table below was shown). The check design table is complete for the claims F1 to F13; labels of controls and the expected values of F8 are confirmed in the rehearsal, before any run counts. Nothing of the contract has run.

## Objective

Decide by observation on the packaged appliance whether the Waveform and Image tabs read their options from the address and write them back as the declaration `docs/analyzer-address.openapi.json` states (`waveform[field]` and `image[field]`, one deepObject parameter per tab), and whether the three places that name the options (the declaration, the defaults of the modules, the address table of the book) and the documents that describe the two tabs agree.

## Target, inputs and independent sources

- Target: the WARs built from the tree of step 6, served by `scripts/ui-appliance.sh` (the heaps of step 5), one softIocPVX with `AnalyzerToolPVs.db`, Chromium headless through Playwright 1.64.1 as in the earlier steps, Node v24.16.0.
- Inputs: the fixture of step 4 and step 5 reduced to what the claims need: SR:GEN:WAVE (2048 doubles, 360 frames in the hour), SR:GEN:WAVE:X (its axis), SR:GEN:WAVE:FS (the sampling frequency), SR:GEN:IMAGE (640 by 480, 20 frames 30 s apart), SR:GEN:IMAGE:W and SR:GEN:IMAGE:H (its size), all written by `AnalyzerFixtureData` as in `step4/contract/contract-command.sh` and `step5/contract/contract-command.sh`. The address of a check names the PVs in an order chosen by the check (the first PV is the default signal).
- Expected values: the addresses a check gives are the independent source. A check that opens an address expects the controls to show the values the address holds and the page to write back the same fields; no expected value is taken from what the page writes. The times of frames are those the fixture wrote (`window-end.txt` and the 10 s and 30 s spacing of `AnalyzerFixtureData`), never read from the page.

## Rules the plan does not state (decided by the owner on 2026-11-13)

| Id | Rule |
| --- | --- |
| A1 | Every key of `WAVEFORM_DEFAULTS` and `IMAGE_DEFAULTS` is a field of `waveform[...]` and `image[...]`, the times (`frame`, `reference`) and the regions (`x0` to `y1`, `bx0` to `by1`) included. A field that equals its default is not written; a field that is missing, or not valid, keeps its default. |
| A2 | `frame` and `reference` are written as ISO 8601 instants with milliseconds (the form of `compare[from]`) and read by the same parser; the page keeps them as the milliseconds of the instant. An empty value is the default and is not written. |
| A3 | The companion PVs `axisPv`, `fsPv`, `widthPv` and `heightPv` are written only when the source that uses them is chosen (`axis=companion`, `fsSource=pv`, `sizeSource=pv`) and are read only when they name one of the selected PVs; a signal is read the same way and defaults to the first PV. |
| A4 | A field of whole numbers (`overlay`, `averageWindow`, `deconvolution`, `backgroundIterations`, `width`, `height`, the region and the background region) is valid when it is an integer; `overlay` also from 1 to 20 (`OVERLAY_MOST`). A field of numbers (`axisStart`, `axisStep`, `fs`, `sigma`, `threshold`, `level`) is valid when it is a finite number. The limits of ROOT and of the sizes are not repeated in the address: the tab refuses a value outside them with its reason, as for a typed value. |
| A5 | `axisUnit` is valid as the units of the Correlation tab are: one to five letters, with the micro and ohm signs. |
| A6 | The consistency of the declaration, of the defaults of the modules and of the address table of the book is a check of `scripts/ui-static-checks.bash`, so that the workflow compares them each time, with each default and each enumerated value of the two tabs. |
| A7 | An address that names a view that does not exist opens the Trend (the page writes `view=trend`, as it writes the view of every address), as every invalid field keeps its default and as the declaration says (`view` defaults to `trend`). The presentation of an unavailable view (`explainView`, the element `unavailableView` and its text) is removed with the sentences that say the two tabs are not available; the plan sentence of 2026-11-10 that kept it is superseded on 2026-11-13. |
| A8 | A time in the address that names no frame (a `frame` between two frames) shows the frame at or before it, in both tabs, as Go to time does; the address keeps the time given until a frame is moved, as Go to time keeps the time typed. Before the first frame, the tab refuses with its reason that the archive holds no frame at or before the time. Decided on 2026-11-13 on the recommendation (the owner's "진행"), after the rehearsal of the Image tab showed the frame after the time (`image.js` chose the first stop at or after it); the correction is in the scope of this step. |

## Claims

| Id | Claim |
| --- | --- |
| F1 | An address with every option of the Waveform tab shows each in its control, the page writes back exactly those fields with the values given (the companion PVs included, A3), and no other waveform field. |
| F2 | The same for the Image tab. |
| F3 | Changing a control of the Waveform tab writes its field, and setting it back to its default removes the field. |
| F4 | The same for the Image tab; a region dragged on the picture writes its four fields, and the frame moved by Next or Previous writes its time (A2). |
| F5 | An invalid field of either tab keeps its default in the control and is not written (A1, A2, A4, A5). |
| F6 | A plain address writes no waveform or image field, and visiting the two tabs, drawing in them, adds none. |
| F7 | The address the page wrote, opened again, shows the same controls and writes the same fields. |
| F8 | The time of a frame written to the address is exactly the instant given, to the millisecond, and the address of that time shows the frame at or before it, or says that there is none (A2, A8). |
| F9 | A companion PV is written only with its source (A3), and is ignored when the source is not chosen. |
| F10 | `view=nosuch` opens the Trend, the address then holds `view=trend`, and no unavailable panel is shown (A7). |
| F11 | The three places that name the options agree, for the two tabs: the same fields, the same defaults and the same enumerated values (A6). |
| F12 | No page of the book, no help page and no design document says that the Waveform or the Image tab is not available; the book table names every field; the help page names the two tabs and the options. |
| F13 | No page error and no console error is raised in the whole run. |

## Check design table

State is set by the step of the check itself: each check begins with a fresh page opened on its own address (`open(pvs, extra, view)`; the page view `view=waveform` or `view=image` is part of every address that reads a control, because the signal select of a tab holds its options only once the tab is shown; it is distinct from the field `waveform[view]` of the tab), so no check reads what another left. A wait is the signal "signals retrieved" of the page, plus a bounded wait for the tab's own readiness (its panel drawn or its message shown, whichever the claim leaves open), and the address is read after it. Distances from boundaries: a time given to a check lies at least 1 s inside a frame interval (the frames are 10 s and 30 s apart and the page keeps ms), a count is one step inside its limit and, for the claim that names the limit, one on each side (overlay 20 and 21, 1 and 0).

| Check | Claim, clause | Input and distance from the boundary | State read, and who sets it | Expected source |
| --- | --- | --- | --- | --- |
| F1.written | F1; A1, A3 | the 25 keys of the given set G_w, each non-default: signal WAVE:X (PV order WAVE, WAVE:X, WAVE:FS), view spectrum, axis companion, axisStart 5, axisStep 0.5, axisUnit mm, axisPv WAVE, frame 12:30:20Z, overlay 5, value rms, reference 12:10:00Z, fsSource pv, fs 1000, fsPv WAVE:FS, window blackman, scale linear, sigma 3, threshold 10, searchBackground false, markov false, averageWindow 5, deconvolution 5, backgroundIterations 30, backgroundDirection increasing, peakView subtracted | the waveform fields of the address after the page settled; set by the check's own `open` | the set G_w itself (every value as given) |
| F1.controls | F1; A1 | as F1.written | the value or state of each of the 25 controls by its label (`Waveform signal` to `Peaks view`), read after the same settle | G_w |
| F2.written | F2; A1, A3 | the 22 keys of G_i, each non-default: signal IMAGE (PV order IMAGE:W, IMAGE:H, IMAGE), view difference, sizeSource pv, width 640, height 480, widthPv W, heightPv H, frame, x0 100, x1 400, y0 50, y1 300, background region, level 1000, bx0 0, bx1 50, by0 0, by1 50, flipX true, flipY true, reference, seriesValue sigmaX | the image fields of the address | G_i |
| F2.controls | F2; A1 | as F2.written | each control by its label (`Image signal` to `Value over the range`; the typed width and height are hidden while the PV source shows, so they are read from `settings` through the address only) | G_i |
| F3.change | F3; A1 | from the plain address, each of the controls in turn is changed to a value that is not its default (the 14 select and text controls of the first screen, the checkboxes), the address read after each | the waveform fields, read after each change; the control changed is set by the check | the single field changed with the value chosen, and no other |
| F3.default | F3; A1 | each control then set back to its default | the waveform fields after all changes were undone | no waveform field |
| F4.change | F4; A1 | as F3.change on the Image controls | the image fields | the single field changed |
| F4.default | F4; A1 | each set back | the image fields | none |
| F4.drag | F4; I4 of step 5 | a drag from the pixel edge (150, 80) to the edge (350, 250) of the 640 by 480 frame, in stored pixels, an edge lying half a pixel from the pixel centres that decide the rule, more than the rounding of the pointer to a whole screen pixel | the four region fields of the address, after the mouse is released | the pixels whose centres lie inside, from the rule I4 and the fixture size: x0 150, x1 350, y0 80, y1 250 |
| F4.next | F4; A2, I1 of step 5 | the frame in view set to the first frame of the hour by an address, then `Next frame` | `image[frame]` | the last millisecond of the one-second bin that holds the second frame (the Image tab names a frame by its `count_1` bin, rule I1 of step 5, and the probe of 2026-11-13 showed `the last frame of a bin of 1 s`): frame time + 30 s + 999 ms |
| F4.previous | F4; A8, I1 of step 5 | the frame in view set by an address to a time 12.5 s after the 7th frame (between two frames) and to the instant of the 7th frame, then `Previous frame` | `image[frame]` | the last millisecond of the one-second bin that holds the 6th frame: frame time + 999 ms (the stop before the one that holds the frame in view; run9 of 2026-11-14 showed that from a time between frames the tab stayed on the frame in view) |
| F5.invalid | F5; A1, A2, A4, A5 | per tab one invalid value for each kind of field: a choice not listed (`view=cube`), a flag `maybe`, a non-integer `2.5` and a negative `-1` for a whole-number field, `overlay` 21 and 0, a text `abc` for a number field, a time `nonsense` and `2026-13-45T00:00:00Z`, a signal that is not selected, a companion PV not selected, an `axisUnit` of six letters | the controls after the settle (each shows its default) and the fields of the address (none) | the defaults of the modules (`WAVEFORM_DEFAULTS`, `IMAGE_DEFAULTS`) |
| F5.valid | F5; A4 | the same fields with the nearest valid value one step inside (overlay 20 and 1, an integer 3, a number 0.5, a time of a frame) | the fields of the address | the values given |
| F6.plain | F6 | a plain address, then each of the eight tabs visited | the fields of the address matching `(waveform|image)\[` | none |
| F7.reopen | F7 | the address of F1.written and of F2.written as the page wrote it | the fields of the address and the controls after the second open | the first fields and values |
| F8.exact | F8; A2, A8 | `frame` = the instant of the 50th frame of the wave (10 s spacing) and of the 7th of the image (30 s), each with milliseconds .000, and a time 2.5 s after the wave frame and 12.5 s after the image frame (each at least 2.5 s from the next frame) | the written `frame`; the frame in view: the time box of the Waveform tab, the note of the Image tab (`Frame of YYYY-MM-DD HH:MM:SS`; the Image tab fills no time box, read from the probe of 2026-11-13) | in every case the frame of the fixture at or before the time is in view and the written `frame` is the instant given (A8) |
| F8.early | F8; A8 | `image[frame]` 20 hours before the first frame of the archive | the message and the picture of the Image tab, `image[frame]` | no picture, the message `The archive holds no frame at or before this time.` (the refusal of Go to time, A8), and the time given kept in the address |
| F9.source | F9; A3 | the address holds `waveform[axisPv]`, `waveform[fsPv]`, `image[widthPv]`, `image[heightPv]` but not their sources | the fields of the address | none of the four; then with the sources given, all four |
| F10.view | F10; A7 | `view=nosuch` and `view=` | the selected tab, the visibility of the Trend panel and of `#unavailableView`, the `view` field | Trend selected, `#unavailableView` absent from the page, `view=trend` |
| F11.consistency | F11; A6 | the tree itself, by `bash scripts/ui-static-checks.bash` (not by the browser driver) | the output of the static check | 0 failed |
| F12.documents | F12 | the tree itself, read by the driver from the repository | the book, the help page and the design documents, searched line by line for a sentence that names Waveform or Image with `not available`, `unavailable` or `explain(s) its/their status`, and for `Return to Trend` (a line that speaks of the mockup is left out: the mockup is a review artifact whose own previews stay marked, and the claim is about the product; a sentence about the product inside such a line is not seen); the book table for a row of each tab | no such sentence; both rows present |
| F13.errors | F13 | the whole run | `pageerror` and console errors | none |

## Verdicts, evidence, safeguards

- Verdict per claim: Passed when its checks ran and passed; Failed when a check observed a violation; Incomplete when the evidence is missing (a group that stopped is recorded with its reason and the other groups go on).
- Evidence: `contract-driver.cjs` and `contract-command.sh` under `scripts/ui-contracts/regress/m5/step6/`; the run folder holds the log, the results (Expected, Actual and the page state beside each), `sha256.txt` of the files the appliance served and of the driver, and the output of the static check.
- Safeguard 1 (volume): the run holds no frame larger than the fixture of step 4 and 5; the heaps are those of the earlier steps. Safeguard 2: the expected values come from the addresses given and the fixture times, not from the page. Safeguard 3: times are compared as instants. Safeguard 4: no fault is applied. Safeguard 5: not applicable (no metric). Safeguard 6: the run is bound to the SHA-256 of the served files (`viewer/tool-address.js`, `waveform.js`, `image.js`, `viewer.js`, `archViewer.html`). Safeguard 7: the cells are the two tabs by the claims F1 to F10; F11 and F12 run once.
- Mutations: one change of a copy of the static content for each check, in `contract/mutations.json` with the intended failing checks written before the series (the guards and rules of `proving-checks.md`); F11 and F12 by one change of a copy of the declaration, of a module and of the book each.
- After the change, the contracts of steps 3, 4 and 5 and the eleven drivers of M2, M3 and M4 run unchanged on the new tree, except the second check of the Distribution driver of M3, which A7 changes (`view=nosuch` opens the Trend and no tab is unavailable: it already does; the change is that step 6 removes the unavailable presentation, so the check keeps its current text and its comment is corrected).

## Out of scope

The retrieval of the large arrays (M38, M39), the engine limits (M40), and the Export tab for images (a later row if asked, 2026-11-10).
