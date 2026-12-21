# Release verification scripts

Scripts that a release verification runs on the candidate tree. Run everything from the repository root. The WARs of the candidate must be
built first: `./mvnw -B -ntp -o clean package -DskipTests` writes them to `target`. `clean` first deletes `target` with the evidence folders that
earlier integration runs left in it, such as `target/memory-network/`; copy a folder that a record cites out of `target` before the build.

| File | Purpose |
| --- | --- |
| `run-integration.sh` | Runs named Maven integration tests (`-P integration`), or the whole profile when none is named, inside a private network namespace: a private loopback, Channel Access and PV Access restricted to it. |
| `check-display-limits.py` | Checks the display limits of `SR:RF:CAV2:TEMP` after an IOC restart through the running local appliance and the management API, then restores the deployment. It covers the display and control limits only. |
| `check-type-change.sh` | Checks the type, the unit and the precision that the appliance stores for `SR:BPM:03:Y` before and after `changeTypeForPV`, with its own `softIocPVX` and its own local appliance inside a private network namespace. |
| `large-array-command.sh`, `large-array-softioc.sh`, `large-array.db` | Check that the engine, with a given heap, archives waveform PVs of 5,529,600 elements over Channel Access: the command and the soft IOC of one run of `scripts/ui-appliance.sh`. |

## run-integration.sh

    unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE [TEST_CLASS[,TEST_CLASS...]]

`LOG_FILE` receives the start time, the commit, the path of `softIocPVX`, the Maven command, the Maven output, the line `mvn exit N` and the end
time. The tests of the release verification are `PVAccessMetadataIntegrationTest` and
`RetrievalOperatorMemoryNetworkTest,PvaOperatorMemoryNetworkTest`.

With no `TEST_CLASS`, the script runs the whole integration profile with the test selection of the profile, without `-Dtest`. A pattern such as
`*` replaces that selection and also runs the classes that `PvaTest` runs as a suite (`PvaSuiteTst*`) on their own, where they fail.

When it exits, also when it is interrupted, the script ends the Channel Access repeater JVMs of its namespace, which a
test starts and which outlive it; it needs `ip` and `pkill` with `--ns` (procps-ng).

The script stops with exit status 2 before Maven starts when `$TOMCAT_HOME/conf_original` does not exist. `TomcatSetup` builds the `conf` folder of
every test appliance from it; make it once with `cp -r "$TOMCAT_HOME/conf" "$TOMCAT_HOME/conf_original"`.

| Variable | Meaning |
| --- | --- |
| `EPICS_BIN` | Folder with the EPICS base tools (required). |
| `PVXS_BIN` | Folder with `softIocPVX` (required). |
| `TOMCAT_HOME` | Tomcat 9 folder that holds `conf_original` (required). |
| `JAVA_HOME` | JDK 21 folder (default `/usr/lib/jvm/java-21-openjdk-amd64`). |

## check-display-limits.py

    python3 -I scripts/release-verification/check-display-limits.py

It stops and restarts the `consolechart` IOC of the user service manager and replaces files of the running appliance, and puts them back at the end;
run it only on a workstation where that is acceptable. The appliance run folder must use the port base 27665.

| Variable | Meaning |
| --- | --- |
| `RUN_DIR` | Run folder of the local appliance (made by `scripts/run-local-appliance.bash`). |
| `IOC_CONF` | procServ configuration file of the `consolechart` IOC. |
| `EPICS_HOME` | EPICS installation folder. |
| `TOMCAT_HOME` | Tomcat 9 folder. |
| `OUTPUT_DIR` | Folder that receives the record folder `display-limits-TIMESTAMP`. |
| `JAVA_HOME` | JDK 21 folder (default `/usr/lib/jvm/java-21-openjdk-amd64`). |

## check-type-change.sh

    unshare -rn bash scripts/release-verification/check-type-change.sh

It starts `softIocPVX` on `st.cmd` of `IOC_DIR` and one appliance with `scripts/run-local-appliance.bash` at the port base 17665, both inside the
namespace, and stops both at the end; no service of the workstation is touched. It archives `SR:BPM:03:Y` over Channel Access, restarts the IOC with
`RECORD_CHANGE=Types`, changes the type of the PV to `DBR_SCALAR_INT` between `pauseArchivingPV` and `resumeArchivingPV`, and reads `getPVTypeInfo`
before the restart and after the first event that follows the resume. When no event follows within 60 s, it reads `getPVTypeInfo` as it is then and
the summary carries a `[NOTE]` line.

The appliance starts from the four WARs of one build, which `scripts/select-build.sh` names from `target` and the script copies into `OUTPUT_DIR/wars`:
the build that `target` holds when it holds one, otherwise the latest build day of the present commit for which all four WARs exist. Without such a build
the run stops before it starts the appliance. The summary names the build in a `[NOTE]` line.

| Check | Expected value | Source of the expected value |
| --- | --- | --- |
| 1 type, unit and precision before the change | `DBR_SCALAR_DOUBLE`, `mm`, 3 | the `calc` record of `ConsoleChartPVsRecordChange.db` |
| 2 answer of `changeTypeForPV` | HTTP 200, `status` `ok`, `newType` `DBR_SCALAR_INT` | the action answers HTTP 200 with a `validation` text when the PV is not paused |
| 3 type and unit after the change | `DBR_SCALAR_INT`, `mm` | the `longin` record of `ConsoleChartPVsRecordChangeTypes.db` |
| 4 precision after the change | 0 | a record without a precision is stored with the precision 0 |

Every check is reported; the exit status is 0 when all passed, 1 when a check failed and 2 when the run did not reach every check.

| Variable | Meaning |
| --- | --- |
| `PVXS_BIN` | Folder with `softIocPVX` (required). |
| `TOMCAT_HOME` | Tomcat 9 folder (required). |
| `OUTPUT_DIR` | Folder to create (required). It receives the answers of the management API, `http.tsv`, the IOC logs, `run.txt`, `sources.sha256`, `result.txt`, `appliance.log` and the appliance run folder `appliance`. |
| `JAVA_HOME` | JDK 21 folder (default `/usr/lib/jvm/java-21-openjdk-amd64`). |
| `IOC_DIR` | Folder with `st.cmd` and its databases (default `src/resources/test`). |

## large-array-command.sh

    LARGE_ARRAY_COUNT=2 sh scripts/ui-appliance.sh --count 1 --engine-heap 256m --tomcat-home TOMCAT_HOME --softioc scripts/release-verification/large-array-softioc.sh --run-dir RUN_DIR -- sh scripts/release-verification/large-array-command.sh

`scripts/ui-appliance.sh` starts the soft IOC and one appliance inside a private network namespace and runs the command there.
`large-array-softioc.sh` loads the database that `ui-appliance.sh` generates and `large-array.db`: four waveform records
`AA:LARGE:WAVE:1` to `AA:LARGE:WAVE:4` of `FTVL` `LONG` and `NELM` 5529600 that process once when the IOC starts, so a monitor
delivers one event of each. The records hold zeros; the check is of the memory of the engine, not of the escaped bytes.

The command archives the first `LARGE_ARRAY_COUNT` records, waits at most 300 s until each is being archived and at most 120 s for its file in
the short-term store, and ends its waits when a log of the engine names an `OutOfMemoryError`.

| Check | Expected value | Source of the expected value |
| --- | --- | --- |
| being archived | every archived PV | `getPVStatus` of the management API |
| no `OutOfMemoryError` in the engine logs | none | the folder `appliance/instances/engine/logs` of the run folder |
| one line for each PV | at least one event in the file, 5,529,600 values in the record and in the first event, the values equal | `caget` on the record against `PB2JSON` on the file of the PV |

Every check is reported as a `PASS` or `FAIL` line, then one line `checks N, failed M`; the exit status is 0 when none failed, 1 when a check
failed and 2 on a usage error. An archive request that the management API does not answer is one failed check, and the command ends there.
The command keeps what it compared in the folder `large-array` of the run folder: the answer to the archive request (`archive-response.json`)
and, for each PV, the output of `caget` (`caget-N.txt`) and of `PB2JSON` (`pb-N.json`), each with its error output (`.err`).

| Variable | Meaning |
| --- | --- |
| `LARGE_ARRAY_COUNT` | Number of records to archive, 1 to 4 (default 1). |
| `LARGE_ARRAY_SOFTIOC` | `softIoc` or `softIocPVX` to run (default the first found in `PATH`). |
| `LARGE_ARRAY_CAGET` | `caget` to run (default the one in `PATH`). |
| `JAVA_HOME` | JDK 21 folder that runs `PB2JSON` (default the `java` in `PATH`). |
