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
| `waveform/viridis256.txt` | The 256 viridis colour steps, read once from matplotlib 3.10.1. |
| `waveform/mutations.pl`, `build-mutants.pl`, `run-series.sh`, `series-ids.txt` | Mutation proof: the table (65 rows), the builder of scratch copies, the series runner, the 22 selected rows. |

## Needs

Run everything from the repository root. The WARs of the candidate: `./mvnw -B -ntp -o package -DskipTests` writes them to `target`. Tools:
JDK 21, `unshare`, `ip`, `pkill` (procps-ng), `curl`, `zip`, `perl`, `node`, playwright-core and a Chromium headless shell, `softIocPVX`, a Tomcat 9 folder,
and the offline Maven repository. `common.sh` searches for them (JDK of `java` in PATH, `softIocPVX` in PATH, Tomcat under `work/*/`, playwright-core under
`work/tools/`, Chromium under `~/.cache/ms-playwright`) and stops with one line naming the variable to set (`JAVA_HOME`, `T1_SOFTIOC`, `TOMCAT_HOME`,
`PLAYWRIGHT_CORE`, `CHROME_PATH`) when it finds none. In the same shell, run `source TREE/setEpicsEnv.bash` of an installed EPICS tree that holds pvxs (it puts `softIocPVX` in PATH), or set `T1_SOFTIOC`. The class path of the
fixture generator is written to `work/ui-contracts/classpath.txt` by `./mvnw` on the first run.

## Run one contract

    source TREE/setEpicsEnv.bash
    bash scripts/ui-contracts/run.sh LABEL waveform/step3-driver.cjs waveform/expect3.pl

Output: `work/ui-contracts/LABEL` (run folder), `work/ui-contracts/LABEL.log` (ends with `VERDICT Passed`, `Failed` or `Incomplete`),
`contract3-results.json` in the run folder. `WAR_SOURCE` selects the folder with the four WARs (default `target`); a contract run of a
release candidate needs WARs built from that candidate. A run folder is about 1.5 GB and stays after the run (`run-series.sh` removes its own); remove a run folder when its results are no longer needed.

## Prove that the checks can fail

The mutant folder must be `$WORK/waveform/mutants` (default `work/ui-contracts/waveform/mutants`); `run-series.sh` reads it from there.

    perl scripts/ui-contracts/waveform/build-mutants.pl scripts/ui-contracts/waveform/mutations.pl src/main/org/epics/archiverappliance work/ui-contracts/waveform/mutants ID...
    bash scripts/ui-contracts/waveform/run-series.sh SERIES ID...

The series runs the unchanged tree first, then each mutant; per run it keeps the log, the results and the SHA-256 of the files served, which is
compared with `mutated_sha256` in `mutants/ID/mutation.json`. Output: `work/ui-contracts/waveform/series/SERIES/` holds `ID.log`, `ID.status`, `ID-results.json`, `ID.served-sha256` per run and `finished` at the end. A mutant is killed for the intended reason when the checks with `"pass": false` in `ID-results.json` include the `intended` checks of its row in `mutations.pl` and `ID.served-sha256` holds the `mutated_sha256` of `mutants/ID/mutation.json`. A check that fails under no mutant is unproven.

## Before another release

The contract is bound to the current Waveform page text, control names and fixture values. When the page or the fixture changes, change the
check design table first, then the driver, then rerun the baseline and the mutation series.

## Known gaps (to be fixed)

- 57 of the 106 checks failed under none of the 22 mutants of series s1 (the list is in `waveform/test-contract.md`).
- The step 4 and step 5 contracts are not written yet.
