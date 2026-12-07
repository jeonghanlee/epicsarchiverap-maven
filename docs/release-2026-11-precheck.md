# Pre-check of Release Verification 5 to 8 for release 2026-11

## Scope

This document records the results of running the methods of Release Verification 5 to 8 of `docs/milestone-2026-11.md` at commit 2aecc361 on `master`, before the branch
`release-2026-11` exists, and the runs that show that the checks of `scripts/release-verification/check-type-change.sh` can fail.

**Out of scope:** the results of the release verification. Its runs repeat on the tip of `release-2026-11` and are recorded in the Release
Verification Results of `docs/milestone-2026-11.md` at commit 2aecc361. No row of this document stands in for one of them.

## Environment

All runs were made on 2026-12-02 (UTC) on one workstation with Debian 13, JDK 21 (OpenJDK 21.0.13.1 in the records of Release Verification 6 and 8
and of the display limits run) and Tomcat 9.0.122. The `softIocPVX` differs by run:

| Runs | `softIocPVX` |
| --- | --- |
| Release Verification 6 and 8, the runs of `check-type-change.sh` | PVXS 1.5.3 in an EPICS 7.0.10 tree, named in each log |
| Release Verification 7, display limits | PVXS 1.5.2 in another EPICS 7.0.10 tree, started as the `consolechart` IOC of the user service manager |
| Release Verification 5 | the one that `T1_SOFTIOC` or `PATH` gave; the run did not record which |

The run of Release Verification 5 used the WARs of build `aa-20261202-ece92961` while `HEAD` was at `09e681ca`. The other runs ran with `HEAD` at
`09e681ca` and the WARs of build `aa-20261202-09e681ca`, which were built twice: Release Verification 6 and 8 ran after the first build, which
ended at 16:24:49, and Release Verification 7 and the failing runs after a second build with `clean`, which ended at 17:31:35. The runs after the
second build deployed the same four WAR files (equal SHA-256); no record compares the WARs of the two builds.

The commits `ece92961` and `09e681ca` differ in one line of `src/resources/test/AnalyzerToolPVs.db`, the description (`DESC`) of the record
`SR:GEN:FRAME`. The WARs do not contain this file. In Release Verification 5 the soft IOCs of 15 of the 16 runs load it from the working tree; the
soft IOC of `m2t3` does not load it. The run did not record the content of the file.

## Results

| Row | Run | Start (UTC) | Result | Exit status |
| --- | --- | --- | --- | --- |
| Release Verification 5 | `scripts/ui-contracts/regress/run-regress.sh`, all 16 runs | 09:16:17 | 16 of 16 runs gave their expected result lines | 0 |
| Release Verification 6 | `run-integration.sh` with `PVAccessMetadataIntegrationTest` | 16:24:50 | 2 tests, 0 failures, 0 errors, 0 skipped | 0 |
| Release Verification 7, display limits | `check-display-limits.py` | 18:32:22 | `pass`, `reconnect_delta` 1 | 0 |
| Release Verification 7, type change | `check-type-change.sh` | 22:33:09 | 4 of 4 checks passed, `[VERDICT] Passed` | not recorded |
| Release Verification 8 | `run-integration.sh` with `RetrievalOperatorMemoryNetworkTest,PvaOperatorMemoryNetworkTest` | 16:29:31 | 15 tests (13 and 2), 0 failures, 0 errors, 0 skipped | 0 |

Release Verification 5 ended at 10:46:59. The run `m4step4` gave `checks 40, failed 5, page errors 0` with the exit status 1, which is its expected
result; the other 15 runs reported no failed check. The result lines of the 16 runs:

| Runs | Result lines |
| --- | --- |
| `step3-contract`, `step4-contract`, `step5-contract` | `declared 106 / 64 / 49`, all ran, `failed 0`, `VERDICT Passed` |
| `m3step3`, `m3step3t`, `m3step4`, `m3step5`, `m3step6` | `checks 47 / 57 / 46 / 59 / 29`, `failed 0`, `page errors 0` |
| `m4step3`, `m4step4`, `m4step5`, `m4step6`, `m4step7` | `checks 41 / 40 / 61 / 19 / 20`, `failed 0 / 5 / 0 / 0 / 0`, `page errors 0` |
| `m2t3` | `checks 67`, `checks 19`, `checks 25`, each `failed 0`, `page errors 0` |
| `m5step6` | `declared 21, ran 22, failed 0`, `VERDICT Passed` |
| `m42step5` | `checks 50, failed 0, page errors 0` |

Release Verification 6 ended at 16:29:31 and Release Verification 8 at 16:39:51, both with `BUILD SUCCESS` and the line `mvn exit 0`.

Release Verification 7, display limits: the appliance stored the display limits -20 to 80 of `SR:RF:CAV2:TEMP` before the IOC restart and 10 to 50
after it; the control limits changed in the same way. `reconnect_delta` 1 states that the count of lost and regained connections that the appliance
reports for the PV rose by exactly one across the restart. The result of the check names the build `aa-20261202-09e681ca` and no recovery error.

Release Verification 7, type change: `getPVTypeInfo` of `SR:BPM:03:Y` read `DBR_SCALAR_DOUBLE`, `mm`, precision 3 before the change and
`DBR_SCALAR_INT`, `mm`, precision 0 after it; `changeTypeForPV` answered HTTP 200 with `status` `ok` and `newType` `DBR_SCALAR_INT`. The run used
the bytes of the script that commit `d49a941d` tracks (SHA-256 `7ea69b2a`). A run at 20:43:07 on an earlier state of the script (SHA-256
`6dd70d3a`), with the same WARs and the unchanged IOC databases, passed the same four checks with the exit status 0.

## Runs that make a check of check-type-change.sh fail

Each run changed one record in a copy of the IOC databases, passed to the script as `IOC_DIR`, and used the same WARs. Each run failed the one
check named below, passed the other three, ended with `[VERDICT] Failed` and the exit status 1.

| Change | Failed check | Expected | Actual |
| --- | --- | --- | --- |
| `PREC` 3 to 2 in the `calc` record of `ConsoleChartPVsRecordChange.db` | 1 | `DBR_SCALAR_DOUBLE mm 3` | `DBR_SCALAR_DOUBLE mm 2` |
| `EGU` removed from the `longin` record of `ConsoleChartPVsRecordChangeTypes.db` | 3 | `DBR_SCALAR_INT mm` | `DBR_SCALAR_INT` with an empty unit |
| the `longin` record of that file replaced by a `calc` record with `PREC` 3 | 4 | `0` | `3` |

In the third run no event of the PV followed within 60 s of the resume, so the script read the type information as it was then and its summary
carried the `[NOTE]` line.

## Limits

- No run was made on the release branch; see Scope.
- A first run of `check-display-limits.py` at 17:32:50 stopped before its first check with `OSError(98, 'Address already in use')` and the exit
  status 1. The row above is the second run.
- The log of the type change run holds the summary and no exit status.
- The three failing runs used an earlier state of the script (SHA-256 `6dd70d3a`), which no commit holds, and were not repeated on the tracked
  bytes.
- No failing run covers check 2, the answer of `changeTypeForPV`.
