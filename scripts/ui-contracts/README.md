# UI contracts

Browser contracts that drive the Archiver Appliance web UI in Chromium on a real appliance and check it against values computed from the
fixture files, never from the page. One folder per UI area; `waveform/` holds the Waveform tab contract (106 checks, 24 claim groups).

## Layout

| Path | Role |
| --- | --- |
| `common.sh` | Resolves locations and tools for one run; every value can be overridden from the environment. |
| `run.sh` | Runs one driver on one appliance: `bash run.sh LABEL DRIVER [EXPECT]`. |
| `contract-command.sh` | Runs inside `ui-appliance.sh`: archives the fixture PVs, writes their frames, records SHA-256 values, runs the expected-value script and the driver. |
| `softioc-fixtures.sh` | Soft IOC with the shipped fixtures of `src/resources/test` and the generated PV database. |
| `waveform/test-contract.md` | The contract: size, inputs, verdict rules, check design table, open questions, mutation result. |
| `waveform/step3-checks.md` | The 106 check names and recorded values of the earlier run, one source of the contract. |
| `waveform/step3-driver.cjs` | The driver (Node, because playwright-core is Node only). |
| `waveform/expect3.pl` | Expected values from the fixture files (Perl, core modules only). |
| `waveform/test-contract-step4.md` | The check design table of the Difference, Spectrum and Peaks views (64 checks). |
| `waveform/expect4.pl`, `root-peaks.C` | Expected values of those views: spectra and differences in Perl, peaks and background from ROOT (TSpectrum). |
| `waveform/step4-driver.cjs` | The driver of those views (64 checks). `CONTRACT_GROUPS=G1,G2` runs the named groups for a rehearsal and gives no verdict. |
| `waveform/crosscheck4-scipy.py` | One-time comparison of the Perl spectra with SciPy; the only Python file, not part of a contract run. |
| `waveform/viridis256.txt` | The 256 viridis colour steps, read once from matplotlib 3.10.1. |
| `waveform/mutations.pl`, `build-mutants.pl`, `run-series.sh`, `series-ids.txt` | Mutation proof: the table (65 rows), the builder of scratch copies, the series runner, the 22 selected rows. |
| `waveform/mutations4.pl`, `run-series4.sh`, `series4-ids.txt`, `report-series4.pl` | Mutation proof of the step 4 contract: its table (22 rows, all run), the series runner (mutant folder `$WORK/waveform/mutants4`), the ids, and the report of a series (the arguments of `report-series5.pl`; it prints no baseline line and no counts of checks run). |
| `waveform/test-contract-step5.md` | The check design table of the Image tab (49 checks), the mutation table (22 rows) and the mutation result. |
| `waveform/expect5.pl`, `step5-driver.cjs` | Expected values of the Image tab (regions, projections, Gaussian fit, colours, iso levels, series; Perl, core modules only) and its driver (49 checks). `CONTRACT_GROUPS` runs named groups and gives no verdict. |
| `waveform/crosscheck5-scipy.py` | One-time comparison of the Perl Gaussian fit with SciPy; not part of a contract run. |
| `waveform/mutations5.pl`, `run-series5.sh`, `series5-ids.txt`, `report-series5.pl` | Mutation proof of the step 5 contract: its table (22 rows, all run), the series runner (mutant folder `$WORK/waveform/mutants5`), the ids, and the report of a series. |
| `regress/run-regress.sh`, `regress/README.md` | The integration run of the release verification: 17 runs (the three contracts above, the drivers of M2, M3, M4 and M42, the driver of the Trend split by signal, the contract of the address names), each on its own appliance, with the result lines compared with the expected ones. |

## Needs

Run everything from the repository root. The WARs of the candidate: `./mvnw -B -ntp -o clean package -DskipTests` writes them to `target`. Tools:
JDK 21, `unshare`, `ip`, `pkill` (procps-ng), `curl`, `zip`, `perl`, `node`, playwright-core and a Chromium headless shell, `softIocPVX`, a Tomcat 9 folder,
and the offline Maven repository. `common.sh` searches for them (JDK of `java` in PATH, `softIocPVX` in PATH, Tomcat under `work/*/`, playwright-core under
`work/tools/`, Chromium under `~/.cache/ms-playwright`) and stops with one line naming the variable to set (`JAVA_HOME`, `T1_SOFTIOC`, `TOMCAT_HOME`,
`PLAYWRIGHT_CORE`, `CHROME_PATH`) when it finds none. In the same shell, run `source TREE/setEpicsEnv.bash` of an installed EPICS tree that holds pvxs (it puts `softIocPVX` in PATH), or set `T1_SOFTIOC`. The class path of the
fixture generator is written to `work/ui-contracts/classpath.txt` by `./mvnw` on the first run.

The contract of the Difference, Spectrum and Peaks views also needs ROOT: `root` in PATH, or the program named by `ROOT_BIN`. `waveform/expect4.pl` runs `waveform/root-peaks.C` through it, and the version ROOT reports is printed into the `expect.log` of the run. A shell whose `ROOTSYS` names another version than the `root` in PATH runs the one in PATH; read the printed version. `crosscheck4-scipy.py` needs Python with SciPy and runs as `python3 -I`.

The expected values of those views come from a run folder, `work/ui-contracts/LABEL`, which a contract run writes (the command of the section Run one contract) and which holds `generated-wave.csv`, `generated-wavefs.csv` and `generated-waveaxis.csv`. `perl scripts/ui-contracts/waveform/expect4.pl work/ui-contracts/LABEL` writes `expect4.json` there; `python3 -I scripts/ui-contracts/waveform/crosscheck4-scipy.py work/ui-contracts/LABEL` then prints the largest difference of each spectrum from SciPy.

## Run one contract

    source TREE/setEpicsEnv.bash
    bash scripts/ui-contracts/run.sh LABEL waveform/step3-driver.cjs waveform/expect3.pl

Output: `work/ui-contracts/LABEL` (run folder), `work/ui-contracts/LABEL.log` (ends with `VERDICT Passed`, `Failed` or `Incomplete`),
`contract3-results.json` in the run folder. The contract of the Difference, Spectrum and Peaks views runs the same way, with `waveform/step4-driver.cjs waveform/expect4.pl`, needs ROOT (see above) and writes `contract4-results.json`. The contract of the Image tab runs with `waveform/step5-driver.cjs waveform/expect5.pl`, writes `contract5-results.json`, and needs the picture fixtures and larger heaps for the engine and the retrieval (at the default 256 MB the image PVs are not archived):

    KINDS_EXTRA="SR:GEN:IMG:LASER=laser SR:GEN:IMG:ALS=als SR:GEN:IMG:AIRY=airy SR:GEN:IMG:SCREEN=screen SR:GEN:IMG:BOUND=bound" APPLIANCE_OPTIONS="--retrieval-heap 1g --engine-heap 1g" bash scripts/ui-contracts/run.sh LABEL waveform/step5-driver.cjs waveform/expect5.pl

`WAR_SOURCE` selects the folder of built WARs (default `target`); `ui-appliance.sh` takes the build it holds when it holds one, and otherwise the latest build day of the present commit for which all four WARs exist (`scripts/select-build.sh`), and stops when there is none; a contract run of a
release candidate needs WARs built from that candidate. A run folder is about 1.5 GB and stays after the run (`run-series.sh` removes its own); remove a run folder when its results are no longer needed.

## Prove that the checks can fail

The mutant folder must be `$WORK/waveform/mutants` (default `work/ui-contracts/waveform/mutants`); `run-series.sh` reads it from there.

    perl scripts/ui-contracts/waveform/build-mutants.pl scripts/ui-contracts/waveform/mutations.pl src/main/org/epics/archiverappliance work/ui-contracts/waveform/mutants ID...
    bash scripts/ui-contracts/waveform/run-series.sh SERIES ID...

The series runs the unchanged tree first, then each mutant; per run it keeps the log, the results and the SHA-256 of the files served, which is
compared with `mutated_sha256` in `mutants/ID/mutation.json`. Output: `work/ui-contracts/waveform/series/SERIES/` holds `ID.log`, `ID.status`, `ID-results.json`, `ID.served-sha256` per run and `finished` at the end. A mutant is killed for the intended reason when the checks with `"pass": false` in `ID-results.json` include the `intended` checks of its row in `mutations.pl` and `ID.served-sha256` holds the `mutated_sha256` of `mutants/ID/mutation.json`. A check that fails under no mutant is unproven.

The step 4 series uses its own table, folder and runner. It needs the same environment as a contract run of step 4 (ROOT, `WAR_SOURCE`), and its output goes to `work/ui-contracts/waveform/series/SERIES/` with the same files per run. The kill rule is the one above, with `mutations4.pl` and `mutants4/ID/mutation.json`.

    perl scripts/ui-contracts/waveform/build-mutants.pl scripts/ui-contracts/waveform/mutations4.pl src/main/org/epics/archiverappliance work/ui-contracts/waveform/mutants4
    bash scripts/ui-contracts/waveform/run-series4.sh SERIES $(cat scripts/ui-contracts/waveform/series4-ids.txt)

The step 5 series needs no ROOT; `run-series5.sh` sets the heaps and the picture fixtures itself (`APPLIANCE_OPTIONS` and `KINDS_EXTRA` override them). The kill rule is the one above, with `mutations5.pl` and `mutants5/ID/mutation.json`. `report-series5.pl` prints the baseline verdict, the failed and intended checks per row, whether the served SHA-256 matches, and the checks that failed under no mutant.

    perl scripts/ui-contracts/waveform/build-mutants.pl scripts/ui-contracts/waveform/mutations5.pl src/main/org/epics/archiverappliance work/ui-contracts/waveform/mutants5
    bash scripts/ui-contracts/waveform/run-series5.sh SERIES $(cat scripts/ui-contracts/waveform/series5-ids.txt)
    perl scripts/ui-contracts/waveform/report-series5.pl scripts/ui-contracts/waveform/mutations5.pl work/ui-contracts/waveform/series/SERIES work/ui-contracts/waveform/mutants5

## Before another release

The contract is bound to the current Waveform page text, control names and fixture values. When the page or the fixture changes, change the
check design table first, then the driver, then rerun the baseline and the mutation series.

## Known gaps (to be fixed)

- 57 of the 106 checks failed under none of the 22 mutants of series s1 (the list is in `waveform/test-contract.md`).
- The contract of the Difference, Spectrum and Peaks views (step 4) passed 64 of 64 on probe WARs, and its mutation series (22 rows, also on probe WARs) killed every row for the intended reason. 12 of its 64 checks failed under no mutant and are unproven (listed in `waveform/test-contract-step4.md`). Neither run used WARs built from a release candidate.
- The contract of the Image tab (step 5) passed 49 of 49 on probe WARs, and its mutation series (22 rows, also on probe WARs) made an intended check fail in every row. Row n11 did not reach `E8.refused` (the page stopped and the wait timed out), and n20 did not make `E1.colours` fail. 8 of its 49 checks failed under no mutant and are unproven (listed in `waveform/test-contract-step5.md`). The tolerance for the errors of the fitted parameters is 2e-2, set from the observed difference between the page and the Perl fit. The run used WARs that were not built from a release candidate.
