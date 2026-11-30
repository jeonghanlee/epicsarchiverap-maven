# Checks of the step 3 contract recorded by release Ahsoka

Source: `work/m21-release/rv16/regress/step3-contract/contract-results.json` (verdict Passed, declared 106). The detail column is the value that run recorded, cut at 220 characters.

| Id | Name | Recorded detail |
| --- | --- | --- |
| C1 | one frames request, for SR:GEN:WAVE | ["http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T23:00:00.000Z&to=2026-11-18T00:00:00.000Z"] |
| C2.note | the note names frame 180 of 180 at 2026-11-17 23:59:40 and one frame in 2 | Frame 180 of 180, 2026-11-17 23:59:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C2.noBound | the bound of elements is not named when it did not thin | Frame 180 of 180, 2026-11-17 23:59:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C19.metaOnce | the metadata of the wave is asked once | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE"] |
| C19.noArrayRecords | no records of the image or of the axis array are asked | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE", "http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE:X", "http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T |
| C19.scalarAsked | the records of the scalar are asked in the same page (positive control) | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE", "http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE:X", "http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T |
| C5.e0 | the tooltip near element 0 names an element and its archived value | {"tip": {"title": "Element 0", "rows": ["Element number: 0.00000", "Value: 0.427569 V"]}, "expected": 0.4275692682742863} |
| C5.max | the tooltip near element 397 names an element and its archived value | {"tip": {"title": "Element 397", "rows": ["Element number: 397.000", "Value: 13.9221 V"]}, "expected": 13.922069178203579} |
| C5.e2047 | the tooltip near element 2047 names an element and its archived value | {"tip": {"title": "Element 2047", "rows": ["Element number: 2047.00", "Value: 1.19233 V"]}, "expected": 1.1923308405859099} |
| C8.last | the summary values of frame 358 equal NumPy | {"Elements": "2048", "Time": "2026-11-17 23:59:40", "Maximum": "13.9221 V at element 397", "Minimum": "-0.568982 V at element 77", "Mean": "0.960917 V", "RMS": "1.87938 V", "Sum": "1967.96 V", "Centre": "element 993.270" |
| C6.previous | Previous shows the frame before | Frame 179 of 180, 2026-11-17 23:59:20, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C8.previous | the summary values of frame 356 equal NumPy | {"Elements": "2048", "Time": "2026-11-17 23:59:20", "Maximum": "13.8607 V at element 397", "Minimum": "-0.600786 V at element 240", "Mean": "0.961385 V", "RMS": "1.87560 V", "Sum": "1968.92 V", "Centre": "element 995.346 |
| C6.next | Next returns to the last frame | null |
| C6.home | Home on the slider shows the first frame | Frame 1 of 180, 2026-11-17 23:00:00, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C8.first | the summary values of frame 0 equal NumPy | {"Elements": "2048", "Time": "2026-11-17 23:00:00", "Maximum": "5.33857 V at element 1494", "Minimum": "-0.565359 V at element 729", "Mean": "0.801644 V", "RMS": "1.22324 V", "Sum": "1641.77 V", "Centre": "element 1111.4 |
| C6.prevDisabled | Previous is disabled on the first frame and Next is not | null |
| C6.end | End on the slider shows the last frame | null |
| C6.nextDisabled | Next is disabled on the last frame and Previous is not | null |
| C6.arrowLeft | the left arrow on the slider moves one frame back | null |
| C7.between | a time 3 s after frame 11, which the page left out, reads frame 11 and places it as frame 7 of 181 (R9) | Frame 7 of 181, read at the typed time, 2026-11-17 23:01:50, 2048 elements. The heatmap and the series draw the 180 frames of the range. Showing one frame in 2 (server step 1, page step 2). |
| C7.typedNote | while the typed frame is in view the note says the heatmap and the series draw the 180 frames of the range | Frame 7 of 181, read at the typed time, 2026-11-17 23:01:50, 2048 elements. The heatmap and the series draw the 180 frames of the range. Showing one frame in 2 (server step 1, page step 2). |
| C7.betweenValues | the summary values of frame 11 equal NumPy | {"Elements": "2048", "Time": "2026-11-17 23:01:50", "Maximum": "5.33560 V at element 1493", "Minimum": "-0.571770 V at element 239", "Mean": "0.808964 V", "RMS": "1.23550 V", "Sum": "1656.76 V", "Centre": "element 1105.7 |
| C7.betweenRequest | the frame was read from the archive at the typed time | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE", "http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE:X", "http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T |
| C7.exact | a time equal to the time of frame 20, a frame of the range, moves to it as frame 11 of 180, and the note adds nothing on the range | Frame 11 of 180, 2026-11-17 23:03:20, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C7.exactValues | the summary values of frame 20 equal NumPy | {"Elements": "2048", "Time": "2026-11-17 23:03:20", "Maximum": "5.35604 V at element 1494", "Minimum": "-0.629679 V at element 239", "Mean": "0.811221 V", "RMS": "1.24418 V", "Sum": "1661.38 V", "Centre": "element 1103.4 |
| C7.beforeFirst | a time before the first stored frame has no frame | The archive holds no frame at or before that time. |
| C7.badTime | a time that cannot be read is refused with the format | Enter the time in the zone of the page as year-month-dayThour:minute:second, for example 2026-11-07T12:00:00. |
| C6.typedEnd | with the slider at its last stop before, End after a typed frame returns to the last frame of the range | Frame 180 of 180, 2026-11-17 23:59:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C6.typedNext | Next after the typed frame shows the next frame of the range, frame 12 | Frame 7 of 180, 2026-11-17 23:02:00, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C6.typedPrevious | Previous before the typed frame shows the frame of the range before it, frame 10 | Frame 6 of 180, 2026-11-17 23:01:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C6.noGrowth | a second typed time replaces the first: frame 8 of 181 | Frame 8 of 181, read at the typed time, 2026-11-17 23:02:10, 2048 elements. The heatmap and the series draw the 180 frames of the range. Showing one frame in 2 (server step 1, page step 2). |
| C9.max | the series of Maximum: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "5.33857 at 2026-11-17 23:00:00", "Last": "13.9221 at 2026-11-17 23:59:40", "Lowest": "5.30989", "Highest": "13.9221"}, "expected": {"p |
| C9.hoverFirst | the tooltip near 2026-11-17 23:00:00 names a frame of the series and its value | {"tip": {"title": "2026-11-17 23:00:00", "rows": ["Maximum: 5.33857"]}, "target": "2026-11-17 23:00:00", "point": [1794956400, 5.338574943044102]} |
| C9.hoverLast | the tooltip near 2026-11-17 23:59:40 names a frame of the series and its value | {"tip": {"title": "2026-11-17 23:59:40", "rows": ["Maximum: 13.9221"]}, "target": "2026-11-17 23:59:40", "point": [1794959980, 13.922069178203579]} |
| C9.hoverHighest | the tooltip near 2026-11-17 23:59:40 names a frame of the series and its value | {"tip": {"title": "2026-11-17 23:59:40", "rows": ["Maximum: 13.9221"]}, "target": "2026-11-17 23:59:40", "point": [1794959980, 13.922069178203579]} |
| C9.hoverLowest | the tooltip near 2026-11-17 23:07:40 names a frame of the series and its value | {"tip": {"title": "2026-11-17 23:07:40", "rows": ["Maximum: 5.30989"]}, "target": "2026-11-17 23:07:40", "point": [1794956860, 5.30988552390313]} |
| C9.maxAt | the series of Position of the maximum: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "1494.00 at 2026-11-17 23:00:00", "Last": "397.000 at 2026-11-17 23:59:40", "Lowest": "394.000", "Highest": "1495.00"}, "expected": {"p |
| C9.min | the series of Minimum: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "-0.565359 at 2026-11-17 23:00:00", "Last": "-0.568982 at 2026-11-17 23:59:40", "Lowest": "-0.686255", "Highest": "-0.545762"}, "expect |
| C9.mean | the series of Mean: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "0.801644 at 2026-11-17 23:00:00", "Last": "0.960917 at 2026-11-17 23:59:40", "Lowest": "0.801644", "Highest": "0.961385"}, "expected": |
| C9.rms | the series of RMS: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "1.22324 at 2026-11-17 23:00:00", "Last": "1.87938 at 2026-11-17 23:59:40", "Lowest": "1.22324", "Highest": "1.87938"}, "expected": {"p |
| C9.sum | the series of Sum: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "1641.77 at 2026-11-17 23:00:00", "Last": "1967.96 at 2026-11-17 23:59:40", "Lowest": "1641.77", "Highest": "1968.92"}, "expected": {"p |
| C9.centre | the series of Centre: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "1111.45 at 2026-11-17 23:00:00", "Last": "993.270 at 2026-11-17 23:59:40", "Lowest": "993.270", "Highest": "1111.45"}, "expected": {"p |
| C9.width | the series of Half-maximum width: 180 points, 0 not defined, first, last, lowest and highest as NumPy | {"table": {"Frames read": "180", "Points drawn": "180", "Not defined": "0", "First": "33.8219 at 2026-11-17 23:00:00", "Last": "30.3673 at 2026-11-17 23:59:40", "Lowest": "30.3345", "Highest": "34.1591"}, "expected": {"p |
| C10.legend5 | the legend names the 5 frames of R4 in time order, the frame in view marked | {"got": ["2026-11-17 23:00:00", "2026-11-17 23:15:00", "2026-11-17 23:30:00", "2026-11-17 23:44:40", "2026-11-17 23:59:40 (in view)"], "want": ["2026-11-17 23:00:00", "2026-11-17 23:15:00", "2026-11-17 23:30:00", "2026-1 |
| C10.colours | each legend entry has the colour of its line, the frame in view black, the others distinct | {"lines": ["rgb(68, 1, 84)", "rgb(59, 82, 139)", "rgb(33, 145, 140)", "rgb(94, 201, 98)", "rgb(0, 0, 0)"], "swatches": ["rgb(68, 1, 84)", "rgb(59, 82, 139)", "rgb(33, 145, 140)", "rgb(94, 201, 98)", "rgb(0, 0, 0)"]} |
| C10.lineData | each line passes through the values of its frame at elements 400, 900 and 1500 | {"ok": true, "report": [], "checked": 15} |
| C10.zero | a count of 0 is refused with the range 1 to 20 and the drawing stays | null |
| C10.twentyOne | a count of 21 is refused | null |
| C10.one | a count of 1 draws the frame in view alone | ["2026-11-17 23:59:40 (in view)"] |
| C10.twenty | a count of 20 draws the 20 frames of R4 | {"got": ["2026-11-17 23:00:00", "2026-11-17 23:03:00", "2026-11-17 23:06:20", "2026-11-17 23:09:20", "2026-11-17 23:12:40", "2026-11-17 23:15:40", "2026-11-17 23:19:00", "2026-11-17 23:22:00", "2026-11-17 23:25:00", "202 |
| C10.typed | with a frame read at a typed time in view, the overlay draws it in black among the frames of R4, and each line is its frame | {"got": ["2026-11-17 23:01:50 (in view)", "2026-11-17 23:14:40", "2026-11-17 23:29:40", "2026-11-17 23:44:40", "2026-11-17 23:59:40"], "want": ["2026-11-17 23:01:50 (in view)", "2026-11-17 23:14:40", "2026-11-17 23:29:40 |
| C11.scale | the colour scale runs from the lowest to the highest value of the shown frames | Colour: -0.686255 V (dark) to 13.9221 V (bright). Point at the picture for a value. |
| C11.colours | six pixels have the viridis colour (matplotlib) of the mean of the elements and the frame they cover | [{"frame": 10, "element": 100, "pixel": {"column": 63, "row": 5, "rgb": [72, 22, 104]}, "nearest": 10, "elements": [100, 102], "mean": 0.12334166845422151, "allowed": [[72, 22, 104], [72, 23, 105]], "colourOk": true, "re |
| C11.readout | the readout at those pixels names the frame time, an element and its archived value | ["2026-11-17 23:01:40, element 100: -0.0988165 V", "2026-11-17 23:13:20, element 400: 5.14573 V", "2026-11-17 23:30:00, element 899: 3.18607 V", "2026-11-17 23:40:00, element 1500: 4.14546 V", "2026-11-17 23:56:40, eleme |
| C11.labels | no axis label runs out of the drawing | [] |
| C12.typed | with a typed axis the maximum is also given at 10 + 0.5 N mm | 13.9221 V at element 397 (208.500 mm) |
| C12.typedLabel | the axis title names the typed unit | ["0", "5", "10", "Value / V", "200", "400", "600", "800", "1000", "Position / mm"] |
| C12.companionLast | the last frame takes the axis array stored at or before it (the second, 199.25) | 13.9221 V at element 397 (199.250) |
| C12.companionFirst | the first frame takes the axis array stored at or before it (the first, 747) | 5.33857 V at element 1494 (747.000) |
| C13.stepZero | a step of 0 is refused with the reason and the drawing before it is gone | The step of the axis is not a nonzero number; type one or choose the element number. |
| C14.stepZero | a step of 0.5 after it draws again | null |
| C13.startText | a start that is not a number is refused | The start of the axis is not a number; type one or choose the element number. |
| C14.startText | a start of 10 after it draws again | null |
| C13.axisLength | an axis array of another length is refused with both lengths and the drawing before it is gone | The axis array has 100 elements and the frame has 2048; an axis needs one value for each element. |
| C14.axisLength | the element number after it draws again | null |
| C13.axisDecreasing | an axis array that decreases is refused at its element | The axis array decreases at element 700; an axis must not decrease. |
| C13.uneven | an axis that is not evenly spaced is refused for the heatmap | The axis is not evenly spaced, and the picture of time against element draws the elements evenly. Choose the element number or a typed step for this view. |
| C13.unevenArray | the same axis draws the array, which needs no even spacing | null |
| C13.lengthsNote | frames of unequal length are named in the note | Frame 180 of 180, 2026-11-17 23:59:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). The frames have 2 different element counts (2048, 1000). |
| C13.lengthsHeatmap | the heatmap of frames of unequal length is refused with the frame and the counts | Frame 2 has 1000 elements and the first has 2048; the frames of one drawing need one length. |
| C13.lengthsOverlay | the overlay of frames of unequal length is refused | Frame 2 has 1000 elements and the first has 2048; the frames of one drawing need one length. |
| C14.lengthsArray | the array view of one frame after it draws | null |
| C15.signal | a change of signal clears the values of the wave at once and shows those of the image | {"table": 0, "note": ""} |
| C15.range | a change of range in the page reads the frames of the new range | null |
| C3.last | a frame at the end of the range is inside it (2026-11-17 23:59:50) | Frame 180 of 180, 2026-11-17 23:59:50, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C3.first | the frame before the start of the range is left out; the first is 2026-11-17 23:00:10 | Frame 1 of 180, 2026-11-17 23:00:10, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C15.axis | a change of the axis back to the element number leaves no position of the earlier axis | 5.37616 V at element 1495 |
| C16.scalar | a scalar PV is refused with its stored type and nothing of the wave stays | SR:GEN:NORMAL is stored as DBR_SCALAR_DOUBLE, not as an array; the Waveform tab reads arrays. Use the Trend for a scalar. |
| C16.image | the image is read as an array of 307200 elements, 3 frames, server step 9 | Frame 3 of 3, 2026-11-17 23:59:00, 307200 elements. Showing one frame in 9 (server step 9, page step 1). To keep the browser responsive, the page reads at most 2,304,000 elements at a time; the frames read held 921,600 e |
| C17.request | the server was asked for nth_9(SR:GEN:IMAGE) | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE", "http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE:X", "http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T |
| C17.values | the summary values of image frame 18 equal NumPy, the maximum above 32767 | {"Elements": "307200", "Time": "2026-11-17 23:59:00", "Maximum": "50988.0 count at element 153936", "Minimum": "910.000 count at element 276675", "Mean": "1383.56 count", "RMS": "3369.73 count", "Sum": "4.25030e+8 count" |
| C17.hover | the tooltip names an element of the image frame and its archived value, three places | [{"element": 0, "tip": {"title": "Element 0", "rows": ["Element number: 0.00000", "Value: 1001.00 count"]}, "ok": true}, {"element": 153600, "tip": {"title": "Element 153600", "rows": ["Element number: 153600", "Value: 1 |
| C18.image | 10 image frames of 3,072,000 elements are thinned to 5 and the note names the bound | Frame 5 of 5, 2026-11-17 23:59:00, 307200 elements. Showing one frame in 2 (server step 1, page step 2). To keep the browser responsive, the page reads at most 2,304,000 elements at a time; the frames read held 3,072,000 |
| C18.camera | two camera frames of 4,608,000 elements are thinned to one and the note names the bound | Frame 1 of 1, 2026-11-17 23:59:40, 2304000 elements. Showing one frame in 2 (server step 1, page step 2). To keep the browser responsive, the page reads at most 2,304,000 elements at a time; the frames read held 4,608,00 |
| C18.refused | a frame of 2,304,001 elements is refused before any frames request, naming both numbers | {"message": "One frame of this array holds 2,304,001 elements, more than the 2,304,000 the page reads in one request to keep the browser responsive; the array cannot be read as frames.", "requests": ["http://127.0.0.1:17 |
| C18.stopped | a response beyond what 2,304,000 elements take is stopped, naming the bound | The response passed 44 MB, more than 2,304,000 elements take, and was stopped to keep the browser responsive; choose a shorter range. The type information expected 61 frames of 2048 elements. |
| C18.card | the (i) card states the bound and the three measured sizes | Waveform: how is an array read, and what do its numbers mean?In shortAn array PV stores one array at each time it changes. The tab reads those arrays over the selected range as frames, and shows one frame at a time, seve |
| C4 | a range without a frame says so and names the frame before it, 2026-11-17 23:59:50 | The selected range holds no frame of this array; the last frame before it is at 2026-11-17 23:59:50. Choose a range in which the array was stored. |
| C19.distribution | the Distribution tab says why the array has no result and asks for no records of it, the scalar asked | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE", "http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE:X", "http://127.0.0.1:17668/retrieval/data/getData.json?pv=SR:GEN:WAVE&from=2026-11-17T |
| C19.distributionMeta | the metadata of the wave is asked once on that page | ["http://127.0.0.1:17668/retrieval/bpl/getMetadata?pv=SR:GEN:WAVE"] |
| C22.order | Tab reaches the controls of the tab in the order they are shown | {"ok": true, "shown": ["Waveform signal", "Waveform view", "Waveform axis", "About Waveform: how is an array read, and what do its numbers mean?", "Previous frame", "Frame of the range", "Frame at or before the time", "G |
| C22.enter | Enter on Previous moves one frame back | null |
| C22.space | Space on Next moves one frame on | null |
| C22.arrows | two left arrows and one right arrow on the slider leave it one frame back | null |
| C22.focusVisible | every control reached by Tab shows where the focus is | {"ok": true, "styles": []} |
| C23.open | a click on (i) opens the card | null |
| C23.escape | Escape closes it and the focus returns to (i) | null |
| C23.enter | Enter on (i) opens it again | null |
| C23.click | a second click closes it | null |
| C20.values | no page-wide horizontal overflow at 320 px (values) | 0 |
| C20.array | no page-wide horizontal overflow at 320 px (array) | 0 |
| C20.heatmap | no page-wide horizontal overflow at 320 px (heatmap) | 0 |
| C20.overlay | no page-wide horizontal overflow at 320 px (overlay) | 0 |
| C24.note | in America/Los_Angeles the note gives the frame time 2026-11-17 15:59:40 | Frame 180 of 180, 2026-11-17 15:59:40, 2048 elements. Showing one frame in 2 (server step 1, page step 2). |
| C24.typed | a time typed in that zone reads frame 11 (2026-11-17 15:01:50) | Frame 7 of 181, read at the typed time, 2026-11-17 15:01:50, 2048 elements. The heatmap and the series draw the 180 frames of the range. Showing one frame in 2 (server step 1, page step 2). |
| C20.errors | no page error and no console error in the whole run | [] |
