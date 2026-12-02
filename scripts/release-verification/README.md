# Release verification scripts

Scripts that a release verification runs on the candidate tree. Run everything from the repository root. The WARs of the candidate must be
built first: `./mvnw -B -ntp -o package -DskipTests` writes them to `target`.

| File | Purpose |
| --- | --- |
| `run-integration.sh` | Runs named Maven integration tests (`-P integration`) inside a private network namespace: a private loopback, Channel Access and PV Access restricted to it. |
| `check-display-limits.py` | Checks the display limits of `SR:RF:CAV2:TEMP` after an IOC restart through the running local appliance and the management API, then restores the deployment. It covers the display and control limits only. |

## run-integration.sh

    unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE TEST_CLASS[,TEST_CLASS...]

`LOG_FILE` receives the start time, the commit, the path of `softIocPVX`, the Maven output, the line `mvn exit N` and the end time. The tests of the
release verification are `PVAccessMetadataIntegrationTest` and `RetrievalOperatorMemoryNetworkTest,PvaOperatorMemoryNetworkTest`.

| Variable | Meaning |
| --- | --- |
| `EPICS_BIN` | Folder with the EPICS base tools (required). |
| `PVXS_BIN` | Folder with `softIocPVX` (required). |
| `TOMCAT_HOME` | Tomcat 9 folder (required). |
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
