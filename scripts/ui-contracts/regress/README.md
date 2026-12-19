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
- The scripts read their locations from the environment of the runner: `REPO`, `GEN_CP`, `DRIVER_DIR` (the folder of the run), `PLAYWRIGHT_CORE`,
  `CHROME_PATH`, `ROOT_BIN`.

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
