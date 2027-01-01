# Regression runs of the Analyzer tabs

One runner, `run-regress.sh`, runs the browser contracts and drivers of the Analyzer tabs one after the other, each on its own appliance, on the WARs of one
build, and compares the result lines of each run with the expected ones. It is the integration run of the release verification.

    bash scripts/ui-contracts/regress/run-regress.sh LABEL [NAME...]
    bash scripts/ui-contracts/regress/run-regress.sh --list

`LABEL` names the run: the run folder of a run is `WORK/LABEL-NAME` and its log `WORK/LABEL-NAME.log`. Without names it runs all 17 in the order of
`--list`. Locations and tools come from `../common.sh` (`REPO`, `WORK`, `WAR_SOURCE`, `TOMCAT_HOME`, `JAVA_HOME`, `T1_SOFTIOC`, `PLAYWRIGHT_CORE`,
`CHROME_PATH`); the contract of the Peaks view and the M42 run need ROOT (`ROOT_BIN`, or `root` in PATH). The exit status is 1 when a run differs.

## Runs

| Name | Kind | What runs | Expected result lines |
| --- | --- | --- | --- |
| `step3-contract`, `step4-contract`, `step5-contract` | contract | the contracts of the Waveform page, of its Difference, Spectrum and Peaks views, and of the Image tab (`../waveform`) | `declared 106 / 64 / 49`, all ran and passed, `VERDICT Passed` |
| `m3step3`, `m3step3t`, `m3step4`, `m3step5` | legacy | the drivers of the Distribution tab, of the Trend additions (rate of change, slow trend, limits, threshold), of the Compare tab and of the Spectrum tab (`m3/`) | `checks 47 / 57 / 46 / 59, failed 0` |
| `m3step6` | legacy | the address options of the Distribution, Compare and Spectrum tabs and of the Trend tools (`m3/step6`) | `checks 29, failed 0` |
| `m4step3`, `m4step4`, `m4step5` | legacy | the drivers of the Correlation tab, of the fit panel, the histogram fit box and the derived signal, and of the Dependency tab (`m4/`) | `checks 41 / 40 / 61`; `m4step4` fails 5, the others none |
| `m4step6`, `m4step7` | legacy | the address options of the Correlation and Dependency tabs and the model of the histogram fit; the change of unit in the Correlation tab (`m4/`) | `checks 19 / 20, failed 0` |
| `m2t3` | legacy | the plot tools by real mouse, wheel, keyboard and touch input, the Data and Export tabs, and the address of the page (`m2/`) | three lines: `checks 67`, `checks 19`, `checks 25`, none failed |
| `grid` | legacy | the Trend split by signal: ten signals each in its own canvas of a grid, by real mouse and keyboard input, with the tooltip, a Trend tool, the Y projection and the plot saved as SVG, and the address of the grid (`grid/`) | `checks 32, failed 0` |
| `m5step6` | working tree | the contract of the address names and the documents of the Waveform and Image tabs (`m5/step6/`, design table in `test-contract.md` there) | `declared 21, ran 22, failed 0`, `VERDICT Passed` |
| `m42step5` | working tree | the fits of the Correlation tab, the histogram fit box of the Distribution tab and the derived signal against ROOT (`m42/`, design in `test-contract.md` there) | `checks 50, failed 0` |

The five checks that fail in `m4step4` are named by the release verification that runs it: the exponential model refuses the pairs with values at or
below zero, the weighted Gaussian fit of the histogram equals SciPy with Poisson weights, a model fitted in a transformed variable says that the Poisson
weights do not apply, a fixed offset keeps its value, and a bounded width stops at its bound. The M42 run replaces them.

A legacy run uses the static content inside the WARs; the other kinds use the static content of the working tree (`--working-tree`).

## Layout

- `m2/`, `m3/stepN/`, `m4/stepN/`, `m42/`, `m5/step6/`, `grid/`: per run, a driver (`*.cjs`, Node and playwright-core), a command script (`*-command.sh`, runs inside
  the private network namespace of `scripts/ui-appliance.sh`: archives the fixture PVs, writes the history, runs the oracle, then the driver) and, where the
  run has one, an oracle (`*-oracle.py`; `m42/` uses ROOT through `step5_oracle.C`, prepared by `step5_prepare.py`). `m3/tab-alert.cjs` is read by four M3 drivers, and
  `address-validator.cjs`, the check of a written address against `docs/analyzer-address.openapi.json`, by `m2/t4-driver.cjs` and `grid/grid-driver.cjs`.
- `m3/softioc-m3.sh`, `m2/softioc-with-fixture.sh`, `m5/step6/softioc-m5.sh`: the soft IOC of a run with the shipped fixtures of `src/resources/test`; the run `grid` uses the one of `m2/`.
- `status-pvs/`: the system checks of the status PVs that an appliance publishes with pvAccess, which `run-regress.sh` does not run and which use no browser. `run.bash RUN_DIR`
  puts the MTS and the LTS on a tmpfs each, starts one appliance with the soft IOC `softioc.sh` and runs `command.bash` inside the namespace; that script reads the PVs with `pvxget` (in the folder `PVXS_BIN`) and with
  `pvget` and `pvmonitor` of EPICS base (in the folder `EPICS_BASE_BIN`) and judges with `judge.pl`. It also needs `TOMCAT_HOME` and `T1_SOFTIOC`.
- `config-write/`: the system checks of the configuration database of mgmt, which `run-regress.sh` does not run and which use no browser. `run.bash RUN_DIR` starts one
  appliance with the soft IOC `softioc.sh` and runs `command.bash` inside the namespace; that script holds the syncs of the database with `strace`, so that a write takes as long
  as on a disk that does not answer.
- `stacked-trend/`: the browser contract of the stacked drawing of the Trend and of the History link of the Operations page, which `run-regress.sh` does not run.
  `run.bash RUN_DIR [SOURCE_ROOT]` starts one appliance with the soft IOC `m3/softioc-m3.sh` and the static content of the working tree, or of a copy of
  `src/main/org/epics/archiverappliance`, and runs `command.sh` inside the namespace; that script archives four generated records and the event rate status PV, writes their
  history with `AnalyzerFixtureData` and runs `driver.cjs`, which compares the drawn layers, marks and pins with the sums of the written samples.
- `series-common.bash`, `series-node.bash`, `series-maven.bash`, `status-pvs/series-system.bash`, `config-write/series.bash`, `stacked-trend/series.bash` and the `mutants*.json` files: the series of
  mutated copies, described below.
- The scripts read their locations from the environment of the runner: `REPO`, `GEN_CP`, `DRIVER_DIR` (the folder of the run), `PLAYWRIGHT_CORE`,
  `CHROME_PATH`, `ROOT_BIN`.

## Status PVs, configuration database and stacked drawing

### The checks and when to run them

A run starts its own appliance in a private network namespace and changes nothing outside its run folder.

| Entry point | Checks | Run it when | Needs | Time | Verdict |
| --- | --- | --- | --- | --- | --- |
| `status-pvs/run.bash RUN_DIR` | The thirteen checks C1 to C13 below on one real appliance | `StatusPVs.java`, `PvaServlet.java`, one of the two `DroppedEventsTotals.java`, `ETLMetricsForLifetime.java`, `StorageWithLifetime.java` or `PlainPBStoragePlugin.java` changes | The four WARs (`WAR_SOURCE`, default `target`), `TOMCAT_HOME`, `T1_SOFTIOC`, `PVXS_BIN`, `EPICS_BASE_BIN`; a kernel that lets a user mount a tmpfs in a namespace of `unshare -rnm` | about 45 minutes | `checks 13, passed 13, failed 0, incomplete 0` and `VERDICT Passed`; exit status 0 passed, 1 a check failed, 2 no check ran because a setting is missing or the namespaces or a file system were refused, 3 a check is incomplete |
| `config-write/run.bash RUN_DIR` | The three checks W1 to W3 below on one real appliance | `ConfigChangeWriter.java`, `DefaultConfigService.java`, `MySQLPersistence.java`, `ConfigurationAnswer.java`, `MgmtRuntimeState.java`, `PauseArchivingPV.java` or `DeletePV.java` changes | The four WARs, `TOMCAT_HOME`, `T1_SOFTIOC`, `strace`; `kernel.yama.ptrace_scope` 0 | about 7 minutes, 12 when a PV is lost | `checks 3, passed 3, failed 0, incomplete 0` and `VERDICT Passed`; exit status 0 passed, 1 a check failed, 2 no check ran because a tool or a setting is missing, 3 a check is incomplete |
| `stacked-trend/run.bash RUN_DIR` | The eleven checks C1 to C11 below in Chromium | `draw.js`, `series.js`, `state.js` of the chart, `viewer.js` or `operations.js` changes | The four WARs, `TOMCAT_HOME`, `T1_SOFTIOC`, `PLAYWRIGHT_CORE`, `CHROME_PATH` | about 5 minutes | `declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`; exit status 0, 1 a check failed or a page reported an error, 3 a check is incomplete |
| `stacked-trend/run.bash RUN_DIR` with `TREND_DRIVER=limits.cjs` | The five checks L1 to L5 below in Chromium | `draw.js`, `series.js`, `state.js` or `widget.js` of the chart, or `viewer.js` changes | as the row above | about 5 minutes | `declared 5, ran 5, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`; the exit status of the row above |
| `stacked-trend/run.bash RUN_DIR` with `TREND_DRIVER=readouts.cjs` | The seven checks R1 to R7 below in Chromium | `draw.js`, `projection.js`, `cursors.js`, `legend.js`, `statistics.js` or `hover.js` of the chart changes | The four WARs, `TOMCAT_HOME`, `T1_SOFTIOC`, `PLAYWRIGHT_CORE`, `CHROME_PATH` | about 5 minutes | `declared 7, ran 7, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`; exit status 0, 1 a check failed or a page reported an error, 3 a check is incomplete |
| `dropped-pages/run.bash RUN_DIR` | The four checks D1 to D4 below in Chromium, with 1040 PVs that drop samples | `operations.js`, `system.js` or `system/judge.js` of mgmt, or one of the two `DroppedEventsTotals.java` changes | The four WARs, `TOMCAT_HOME`, `T1_SOFTIOC`, `PVXS_BIN`, `PLAYWRIGHT_CORE`, `CHROME_PATH` | about 7 minutes | `declared 4, ran 4, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`; the exit status of the row above |

`STATUS_CHECKS`, `TREND_CHECKS`, for `limits.cjs` `LIMIT_CHECKS` and for `readouts.cjs` `READOUT_CHECKS` limit a run to the checks they name, separated by spaces.

The four browser drivers of this section (`stacked-trend/driver.cjs`, `stacked-trend/limits.cjs`, `stacked-trend/readouts.cjs` and `dropped-pages/driver.cjs`) record a check as Failed when a difference
from its expected value was seen or a control or a readout of a page is not shown within its bound, and as Incomplete when the check could not read what it compares.

The checks of `status-pvs`:

- C1: every measure is a PV with the type `epics:nt/NTScalar:1.0`, a double value, a time stamp, an alarm and its unit.
- C2: every PV is updated every 60 s.
- C3: the PV counts of the engine include the archived status PVs.
- C4: the event rate is that of the archived channels.
- C5: the PVs of a store are the size and the usable space of its file system, with the three stores on three file systems.
- C6: the load average is that of the host.
- C7: the heap of each of the four components is published and changes.
- C8: the archived samples of every status PV are its published updates.
- C9: a component that does not answer makes its own measures INVALID with their values kept, and no other measure, in the PVs and in their archived samples; read with the ETL stopped.
- C10: the totals of dropped samples are those of the channels.
- C11: a stopped appliance leaves no thread of the publisher, and after a restart the PVs answer again, the totals start at 0 and the engine archives on.
- C12: the claim of C9, read with the retrieval stopped.
- C13: the claim of C9, read with the engine stopped. The engine archives the samples itself and can lose updates of the stop: the samples it did archive carry the severity of their updates,
  the last update of the stop is archived, and after the stop the engine archives on.

The line of C11 on `engine:droppedBuffer` expects 0 after the restart. A write of the engine that the host holds back for about 20 s fills the sample buffers of the PVs
of the IOC and fails that line on unchanged code; `RUN_DIR/status-pvs/data-after-restart/ArchApp:appliance0:engine:writeSeconds.json`, the archived samples the check read after the
restart, then holds a `val` near 1 where it holds 0.01 to 0.04 otherwise. A run that fails on that line alone, with such a value, is run again once.

The MTS and the LTS of a run lie in memory and end with it: their folders under `RUN_DIR/appliance/stores` are empty afterwards, and only the STS stays.

The checks of `config-write`:

- W1: 40 PVs archived while the first sync of each thread of mgmt takes 12 s, longer than the 10 s a thread waits for the database connection, are all in the database when mgmt reports no change that waits, and are archived after a restart.
- W2: a pause and a removal that answered `ok`, each sync taking 2 s, and were followed at once by a stop, are in effect after the start.
- W3: mgmt reports the changes that are not in the database: above 0 while a sync of W1 is held, 0 after the last write.

The checks of `stacked-trend`:

- C1: the samples in the store are those the run wrote; a condition of the other checks.
- C2: the signals of a unit are stacked in series order, the first at the bottom, and a step line stacks the held values.
- C3: a straight line stacks the values on the straight lines between the samples.
- C4: the checkbox of the display settings switches the drawing and the address parameter `stack`.
- C5: the order of the layers is that of the series.
- C6: a sample and a pin are drawn at the height their layer gives, and the text of the pin keeps the own value.
- C7: the value axis of a stacked unit is linear, holds zero and holds every layer.
- C8: a stacked drawing draws Line Smooth as straight lines and says so under the plot.
- C9: with `split=signal` nothing is stacked.
- C10: each unit is stacked on its own axis.
- C11: the Operations page links, beside Samples per second, to the viewer with the event rate PV of each appliance, the stacked drawing and the last 24 hours.

The checks of `stacked-trend` with `TREND_DRIVER=limits.cjs`:

- L1: a fixed range of a unit applies while its signals are stacked, and the axis then need not hold zero.
- L2: a stacked unit is drawn on a linear scale whatever scale is asked, and a note under the plot says so.
- L3: on the Analyzer the row Line of the card of the chart options holds the sentence on Stacked areas.
- L4: on a chart without the tools of the Analyzer, Load of the host of the Operations page, the row holds no such sentence.
- L5: a stacked drawing of means, over the 24 hours of the History link, stands each layer on the sum of the means below it.

The checks of `stacked-trend` with `TREND_DRIVER=readouts.cjs`, on a stacked drawing of four signals of two units:

- R1: the samples in the store are those the run wrote; a condition of the other checks.
- R2: the tooltip shows the own value of each signal, not the sum.
- R3: the table of the legend holds the statistics of the own values of each signal.
- R4: each cursor reads the own value of each signal, and the cursor table their differences.
- R5: the table Visible range holds the statistics of the own values of each signal.
- R6: the Y projection holds every sample of each signal in a bar, each bar as wide as its share of the own values, with a line at their mean.
- R7: with a fixed range of a unit, the table Visible range, the table of the legend and the Y projection count the samples inside the range, and a signal with none inside has no bar.

The checks of `dropped-pages`. Its records post, and so drop samples, only while the record `DROP:GATE` is 1; the driver opens the gate until every PV dropped ten
samples and closes it, so that the numbers stand still while the pages are read:

- D1: 1040 PVs dropped samples, the totals stand still, and a report read with the limit of 1000 ends at 1000 rows; a condition of D3 and D4.
- D2: while no PV dropped a sample, the Samples lost table of the Operations page reads 0 PVs in every row and the System page reads 0 and Normal.
- D3: the row Buffer overflow of the Samples lost table reads the 1040 PVs and the sum of the samples of all of them.
- D4: the row Samples dropped of the System page reads the same two numbers and Problem.

### The series of mutated copies and when to run them

A series does not test the product. It proves that a check can fail: it runs the check on an unchanged copy, which must pass, and on one copy for each row of a mutation
table, in which one line of the shipped code is changed, and it compares what failed with what the row names. Run a series when the check or the test it proves changes, or
when a row is added; a change of the product code alone calls for the checks above and the tests, not for a series. A row holds `id`, `file` (relative to the `tree` of its
table), `old` and `new` (the text changed, which occurs once), `intended` and `also` (the names that fail), `mutation` and `reason` (what the change is and why those names
fail, written before the row first ran). `BUILD_MUTANTS` names the `build-mutants.py` of the test-framework skill, which builds the copies and refuses a row that does not apply.
Beside it, `status-pvs/series-system.bash`, `config-write/series.bash`, `stacked-trend/series.bash` and `dropped-pages/series.bash` need what their `run.bash` needs in the table above, `series-maven.bash` needs JDK 21 and a local Maven
repository that holds the dependencies, because it runs Maven offline, and `series-node.bash` needs `node`.

| Table | Runner | Proves | Rows | Time |
| --- | --- | --- | --- | --- |
| `status-pvs/mutants-system.json` | `status-pvs/series-system.bash OUT [ID...]` | `status-pvs/run.bash`, `command.bash` and `judge.pl` | 47 | one WAR build of about a minute and one run of 6 to 45 minutes for each row; `SERIES_JOBS` sets the appliances that run at a time (default 1) |
| `config-write/mutants-system.json` | `config-write/series.bash OUT [ID...]` | `config-write/run.bash`, `command.bash` and `softioc.sh` | 4 | one WAR build of about a minute and one run of 7 to 12 minutes for each row |
| `config-write/mutants-unit.json` | `series-maven.bash TABLE OUT [ID...]` | `ConfigChangeWriterTest` and `UnwrittenConfigurationTest` | 66 | about 3 minutes for each row |
| `status-pvs/mutants-unit.json` | `series-maven.bash TABLE OUT [ID...]` | `mgmt.pva.StatusPVsTest` | 46 | under a minute for each row |
| `status-pvs/mutants-dropped-totals.json` | `series-maven.bash TABLE OUT [ID...]` | `DroppedEventsTotalsTest` of the engine and of mgmt | 19 | under a minute for each row |
| `status-pvs/mutants-cluster.json` | `series-maven.bash TABLE OUT [ID...]` | `mgmt.pva.StatusPVsClusterTest`, through `scripts/release-verification/run-integration.sh` | 9 | about 6 minutes for each row; needs `EPICS_BIN`, `PVXS_BIN`, `TOMCAT_HOME` |
| `status-pvs/mutants-dropped-totals-page.json` | `series-node.bash TABLE OUT [ID...]` | `src/test/js/analyzer/dropped-totals.test.mjs` | 27 | seconds |
| `stacked-trend/mutants-layers.json` | `series-node.bash TABLE OUT [ID...]` | `src/test/js/analyzer/stack-address.test.mjs` and `stack-layers.test.mjs` | 35 | under a minute |
| `stacked-trend/mutants.json` | `stacked-trend/series.bash OUT [ID...]` | `stacked-trend/driver.cjs` | 26 | about 5 minutes for each row |
| `stacked-trend/mutants-limits.json` | `stacked-trend/series.bash OUT [ID...]` with `TREND_DRIVER=limits.cjs` | `stacked-trend/limits.cjs` | 10 | about 5 minutes for each row |
| `stacked-trend/mutants-readouts.json` | `stacked-trend/series.bash OUT [ID...]` with `TREND_DRIVER=readouts.cjs` | `stacked-trend/readouts.cjs` | 14 | about 5 minutes for each row |
| `dropped-pages/mutants.json` | `dropped-pages/series.bash OUT [ID...]` | `dropped-pages/driver.cjs` | 9 | about 7 minutes for each row |

Every runner prints `X0 passed`, one line for each row (`failed as named`, `DIFFERS`, `void` or `Incomplete`) and `series: N copies, M failed as named`; its exit status is 0
when every row failed as named. A row that differs is examined before it runs again: either its prediction was wrong, and the corrected one is derived from the change and
the row runs again unchanged, or the check has a fault. `OUT` is a new folder under `work/`.

## Provenance and limits

- The drivers of M2, M3, M4 and M42 and the contract of `m5step6` are restored copies of the files used by the release verification of release Ahsoka;
  the scripts that named the file of each run no longer existed. Each file is the newest version of its step in the verification folders of the
  milestones. A restored file is accepted when its run gives the expected lines of the table, which are the lines of the Ahsoka run.
- The oracles of `m2/`, `m3/` and `m4/` are Python programs as the original runs had them; they are not rewritten. They need `python3` with NumPy and
  SciPy installed; without these modules a run stops at its oracle step. The preparation of `m42/` (`step5_prepare.py`) needs `python3` with NumPy and does not use SciPy.
- Six drivers expected card sentences that the page no longer has, because the information cards were reworded: the card titles in `m4/step3` (now
  `Profile and density contour`) and `m3/step4` (now `Ranges and signals`, with the independence in the text of `Tests`), the sentence about association in
  `m4/step5`, the sentence about the expected count of a bin in `m42`, the sentence about Enter in `m3/step3t` and the closing sentence of the spectrogram
  row in `m3/step5`. Each check asks for the sentence of the current page; its claim is unchanged.
- `m3/step3` has 47 checks, not the 49 of the Ahsoka run: its two checks of a Waveform tab that was not yet available (the tab disabled, an address of an
  unavailable view offering Return to Trend) are removed, because every view of the page is available now and an unknown view opens the Trend view.
- The paths of playwright-core, Chromium, the repository and the ROOT binary were fixed in the original files; they now come from the environment.
- A run on probe WARs (WARs of an earlier build with the static content substituted) is not a verdict of the release verification, which needs WARs
  built from the release candidate.
