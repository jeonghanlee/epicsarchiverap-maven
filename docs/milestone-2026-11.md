# Work Register

Release line: master
Milestone index: 2026-11
Canonical path: `docs/milestone-2026-11.md`
Canonical branch or ref: master
Git upstream: origin/master
Remote tracker: jeonghanlee/epicsarchiverap-maven (aa-maven); GitHub issues per row, no GitHub milestone
Peer register: aa-env at jeonghanlee/epicsarchiverap-env, `docs/milestone-2.0.1.md` on branch release-2.0.1 (cross-referenced per decisions D2 and D3 of the previous document, commit bfb0dc71)

Next session entry point: `docs/milestone-2026-11.md`, release 2026-11 is Complete (2026-12-07): M4 is closed, every Release Execution row (1 to 11) is done and every Release Verification row (1 to 18) reads Pass. Release Ghost (M19) resets this document next (D11); the Backlog rows M21 and M22 are Ready. Release Execution 11 is done (2026-12-07): the results are recorded and master is pushed with no run started. Release Execution 10 is done (2026-12-07): the branch release-2026-11 is deleted locally and on origin, and Release Verification 18 reads Pass. Release Verification 14 to 17 read Pass (2026-12-06): the bundle built from the tag installs and archives a PV on a clean Debian 13 and a clean Rocky Linux 8.10 guest, the published manual equals the tag, and the four issues are closed. Release Execution 8 and 9 are done (2026-12-06): the annotated tag 2026-11 (object 4c7d29c0) is on the merge commit and on origin, and the Maven run 47711251844 of the tag push read success (Release Verification 12 and 13 read Pass). Release Execution 6 and 7 are done (2026-12-06): the merge commit is 0f6d1cca, master is pushed, and the Maven run 47692421491 on it read success (Release Verification 12). Release Execution 5 is done (2026-12-06): the four issues #87 to #90 are closed. Release Execution 3 and 4 are done (2026-12-05): the version commit is 86832e17 and the Maven run 47492697550 on it read success (Release Verification 10). Release Verification 11, the 24-hour run from 2026-12-05 10:40 UTC to 2026-12-06 10:40 UTC, read Pass (2026-12-06), so Release Verification 10 and 11 both read Pass. The pre-change checks, Release Verification 1, 2 and 4 to 8, read Pass on 2026-12-04 on the candidate b34a8b88, which carries the fix of M20 (D12, decision of 2026-12-03). M20 (the pvAccess client of the engine and the search ports of the CA command threads) is Complete (2026-12-04): its test and its fix are the commit d7f3f90a on that branch, the Maven workflow passed on 5c989c25, the commit after it, and its issue #90 was closed by Release Execution 5 of M4 (2026-12-06). M21 (the pvAccess servers of mgmt and retrieval with IPv6 disabled for pvAccess) is Backlog work for the release after 2026-11 (D13, decision of 2026-12-04), and its issue is #91 (2026-12-04). Release Execution 1 and 2 of M4 are done (2026-12-03): the branch release-2026-11 was cut from master at 6066b280 and pushed, with the Maven workflow run 47069409241 on that commit, and the issues #87, #88 and #89 are open. The plan runs release 2026-11 as release Ahsoka ran (D10, decision of 2026-11-29): a release branch, the full set of Ahsoka checks with none omitted, and the issues of M1 to M3 created for the release. Release Ahsoka is Complete (annotated tag Ahsoka, object b5bd8d3eb9d89f594f589743870fbd62b7556cb8, on the merge commit 8c3ba50eb9e271c9ce0eecc51f9e3b04dc8aeb7b), and its register is the commit 2fe32046758948dd20e17e139cc306d5f3a4cc55 of `docs/milestone-bfb0dc71.md`.

## Milestone

### Work

| Group | ID | Work unit | Type | Status | Ready | Deps | Done when / Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Interface analyzer | M1 | Fix the coherence defects of the Analyzer and viewer pages found by the review of release Ahsoka | Milestone | Complete | No | | The eighteen commits of its Closure Evidence change the Analyzer and viewer code and texts, and its interface and routine checks and the full Maven build pass on the final tree; [detail](#m1---fix-the-coherence-defects-of-the-analyzer-and-viewer-pages-found-by-the-review-of-release-ahsoka) |
| Appliance defects | M2 | Read the limit of the type change report as the engine reports do | Milestone | Complete | No | | The rows of the report apply the limit as the engines do and the test states the result for a text that is not an integer, in the full Maven build on the final tree; [detail](#m2---read-the-limit-of-the-type-change-report-as-the-engine-reports-do) |
| Scripts and checks | M3 | Correct the checks, the test fixtures, the manual and the closed doors found by the review of release Ahsoka | Milestone | Complete | No | | The fourteen commits of its Closure Evidence change no file of `src/main`, and the interface and routine checks and the full Maven build pass on the final tree; [detail](#m3---correct-the-checks-the-test-fixtures-the-manual-and-the-closed-doors-found-by-the-review-of-release-ahsoka) |
| Release 2026-11 | M4 | Release 2026-11 | Milestone | Complete | No | M1, M2, M3, M20, D9, D10, D12 | Every Release Verification row reads Pass, and the annotated tag 2026-11 is on the merge commit on origin/master; [detail](#m4---release-2026-11) |
| Configuration | M5 | Study dynamic configuration reload and immediate API application | Milestone | Not started | Yes |  | A recommendation, supported by code references and by measurement on the real configuration and acquisition paths, classifies each configuration setting as dynamically applicable, requiring Channel Access context recreation or requiring a restart, compares 60-second polling with explicit API application, and states its unsupported cases and the behavior that remains unverified; issue #68; [detail](#m5---study-dynamic-configuration-reload-and-immediate-api-application) |
| Scripts and checks | M6 | Mail delivery for the alert checks | Milestone | Not started | Yes |  | emailHandler.py's mail delivery is available to the on-demand alert checks of M37 (previous document, commit bfb0dc71) with a defined configuration, timeout and failure contract and is verified against a real SMTP endpoint; [detail](#m6---mail-delivery-for-the-alert-checks) |
| Scripts and checks | M7 | Modernize the retained state-changing sample scripts | Milestone | Not started | Yes |  | Each of the seven retained scripts that change appliance state has a defined input, response, timeout and failure contract, keeps its recorded procedure, and passes real-entry-point verification against the appliance; the scripting page documents each; [detail](#m7---modernize-the-retained-state-changing-sample-scripts) |
| Scripts and checks | M8 | Verify the proxy to an external Archiver Appliance | Milestone | Not started | Yes |  | An integration test on two appliances registers the second as an external `ARCHAPPL_PBRAW` server of the first and observes, through the first, the data, the name match and the value at a time of a PV archived only on the second; [detail](#m8---verify-the-proxy-to-an-external-archiver-appliance) |
| Interface console | M9 | Appliance status as PVA PVs | Milestone | Not started | Yes |  | The appliance publishes its status measures as PVA PVs through its own PVA server and archives them, so the analyzer plots them like any archived PV; [detail](#m9---appliance-status-as-pva-pvs) |
| Retrieval protection | M10 | Measure the thread and valve limits and the remaining qualification cells of the retrieval protection | Milestone | Not started | Yes | D3 | A measured table of busy threads, response times, memory decisions and valve refusals against concurrency under combined console and retrieval load, at 512 MiB and 2 GiB and under two `maxThreads` values; the valve default recorded with the rule that produced it in the register, the book and `TESTING.md`, with a test that runs at that default; each unmeasured qualification cell measured or recorded as not measured with the reason; issue #58; [detail](#m10---measure-the-thread-and-valve-limits-and-the-remaining-qualification-cells-of-the-retrieval-protection) |
| Tracking | G1 | Ansible tools ready for the integrated 24-hour campaign | External gate | Open | No |  | ansible-provision supplies real-path readiness evidence for the corrected tools required by M11; [detail](#g1---ansible-tools-ready-for-the-integrated-24-hour-campaign) |
| Verification | M11 | Integrated 24-hour ETL, journal and sample-buffer verification | Milestone | Blocked | No | G1 | Separate corrected-build campaign after four-hour acceptance and required Ansible tool readiness; independent product results; [detail](#m11---integrated-24-hour-etl-journal-and-sample-buffer-verification) |
| Appliance defects | M12 | Archiving continues across a change of the record | Milestone | Deferred | No | D2 | The engine detects a change of the archived record (type, rate, unit, precision or limits) on its own and goes on storing the signal under the new condition from the instant of the change, with the earlier samples readable as they were stored; deferred to the next major release by D2; the GitHub issue that holds the direction is filed; [detail](#m12---archiving-continues-across-a-change-of-the-record) |
| Verification | M13 | Verify signal storage and important-signal delivery under client overload | Milestone | Deferred | No |  | Long-term plan, deferred on 2026-10-22: verify signal storage first, important-signal storage and delivery second, and client request handling last; issue #55; [detail](#m13---verify-signal-storage-and-important-signal-delivery-under-client-overload) |
| Interface analyzer | M14 | Show each selected signal in its own small canvas in a grid | Milestone | Not started | Yes | D6 | The Trend of the Analyzer offers, beside the overlaid plot, a grid of small independent canvases, one for each selected signal (the owner's example is nine signals in three rows of three), that shows how each signal progresses over the shared time range, with its option in the address and in the book; [detail](#m14---show-each-selected-signal-in-its-own-small-canvas-in-a-grid) |
| Verification | M15 | Verify the handling of several aliases of one record in storage, management and retrieval | Milestone | Not started | Yes |  | A table, measured on a local appliance and a soft IOC whose record has two aliases, states what the appliance does on each path of archiving, retrieval, management and restart for the real name and for each alias, with every difference from the expected behavior classified as a defect, a documentation gap or intended behavior; [detail](#m15---verify-the-handling-of-several-aliases-of-one-record-in-storage-management-and-retrieval) |
| Appliance defects | M16 | Refuse a raw retrieval of large arrays before it exhausts the retrieval heap | Milestone | Not started | Yes |  | A raw `getData.json` request whose events are large arrays is refused with a reason (HTTP 503 or 400, as the memory protection answers) before the retrieval heap is exhausted, and the retrieval keeps answering other requests; a test in the default suite drives the real servlet with such events under limits it exceeds and fails on the code before the change; the default suite passes |
| Appliance defects | M17 | Archive an array PV of millions of elements within the engine heap | Milestone | Not started | Yes |  | The engine builds the archived event of every numeric array type (byte, short, int, enum, float, double; Channel Access and PV Access) with no object for each element and no protobuf list, one write of the message and one counting escape, the event keeping the escaped bytes, wire-identical to the one built before, and the element count it records for each event read without parsing; a test in the default suite on an integer waveform of 5,529,600 elements whose every byte is escaped shows at most 12 allocated bytes an element, which the code before the change exceeds; the default suite passes |
| Appliance defects | M18 | Decide the limits on the array PVs that the engine archives | Milestone | Open | No | M17 | The owner decides, with the measurements of M17, which of a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once is worked, and the row then gets its scope, criteria and plan |
| Release Ghost | M19 | Release Ghost | Milestone | Not started | No | M10, M12, M7, M6, M8, M13, M11, M5, G1, M9, M14, M15, M4, D5, D8, D11 | Release Ghost is the long-term release: release 2026-11 is Complete, the rows that leave release Ahsoka or stay outside it are Complete, and the owner has set its version, branch and tests; [detail](#m19---release-ghost) |
| Appliance defects | M20 | Keep the pvAccess client of the engine off the search ports of the CA command threads | Milestone | Complete | No | D12 | No UDP socket of a pvAccess client that the engine creates after its CA command threads has the search port of a command thread: a test in the default suite shows it and fails on the code before the change, and the default suite passes; [detail](#m20---keep-the-pvaccess-client-of-the-engine-off-the-search-ports-of-the-ca-command-threads) |

### Decisions

| ID | Decision | Decision Date |
| --- | --- | --- |
| D1 | The console checks run against one soft IOC and one local appliance. The IOC is the `consolechart` IOC of `ioc-runner` (local mode), started from `src/resources/test/st.cmd`, which loads `ConsoleChartPVs.db` and one record-change database chosen by the `RECORD_CHANGE` macro; a check that needs another record set switches the macro in the IOC configuration and restarts that IOC, and does not start a second one. The appliance is the kept local appliance (port base 27665); a check that needs another archiver state uses it, and does not start a second one. The procedure of this IOC is written into the book as M75 (previous document, commit bfb0dc71), in stage 1 of D43 (previous document, commit bfb0dc71) after M73 (previous document, commit bfb0dc71), so that it records the commands the M73 (previous document, commit bfb0dc71) checks ran. D20 (previous document, commit bfb0dc71) is unchanged: the Java test fixtures keep launching softIocPVX directly. | 2026-10-17 |
| D2 | The role of the archiver is to keep the signal without a gap: when the archived record changes, the archiver detects it and goes on storing under the new condition, with the earlier samples readable as they were stored. That is M12, deferred to the next major release, and one GitHub issue holds the direction. In this release the engine does only this much (M77 (previous document, commit bfb0dc71)): it writes to its log that the record is changing, naming the PV and the change, and it pauses what can be paused, which is a PV whose type changed; the other reactions stay as M73 (previous document, commit bfb0dc71) observed them. M77 (previous document, commit bfb0dc71) runs in stage 1 of D43 (previous document, commit bfb0dc71) after M75 (previous document, commit bfb0dc71). | 2026-10-17 |
| D3 | The retrieval memory protection keeps its shipped defaults (budget 0.20, admission 0.50, pressure 0.60, allocation floor 0.01, a check every 1024 events, a collection request at most every 100 ms) and the valve defaults (concurrency 100, stuck 600 s, interrupt 900 s); the connector `maxThreads` stays at Tomcat's default in the deployment template and at 40 in the development launcher. The valve concurrency is recorded as not derived from a load measurement, and the book states that a valve above `maxThreads` never refuses. The T7 and T8 results of M85 (previous document, commit bfb0dc71) are accepted as final within their recorded scope: on every measured configuration (HTTP and PVAccess; 512 MiB, 2 GiB and 4 GiB under G1; fill-operator pressure under Parallel and ZGC at 512 MiB) abnormal or excessive requests were refused or stopped, no run produced an OutOfMemoryError or a JVM exit, and recovery followed. The measurement of the thread and valve limits under combined load and the unmeasured qualification cells (Serial collector; Parallel and ZGC at 2 GiB and 4 GiB; pressure after commit; overshoot and headroom at the defaults; summary-pair admission at larger heaps) move to M10 / issue #58. The product question behind issue #56, the midpoint stamp of a summary bin against the request-end filter, moves to M10 (previous document, commit 2fe32046) / issue #59. | 2026-10-24 |
| D4 | M13, M11 and G1 are not part of release Ahsoka. M13 states the higher-level requirement that the appliance keeps storing the signal first, under any client load; the work on the sample buffer, which M30 (previous document, commit 2fe32046) does for the policies in release Ahsoka and M12 does for the buffer after it, implements one part of that requirement and measures a part of what M13 would verify, but M13 stays a long-term plan. M11 is the 24-hour campaign that waits for G1. | 2026-10-31 |
| D5 | Release Ghost is the long-term release, held as a row of this register (the owner chose this on 2026-11-02 instead of a canonical document of its own). M10, M12, M7, M6, M8, M13, M11, M5 and G1 are part of it and not of release Ahsoka. M7 and M5, which D15 (previous document, commit 2fe32046) named for release Ahsoka, leave release Ahsoka; D15 (previous document, commit 2fe32046) holds for the other rows it names. M11, which waits for G1, goes with it and stays outside release Ahsoka as D4 left it. A 24-hour run of the form of D11 (previous document, commit 2fe32046) is run before release Ahsoka on a bundle built from the version commit, which the owner decided on 2026-11-02; the plan of M21 (previous document, commit 2fe32046) contains it as Release Verification 15. | 2026-11-02 |
| D6 | The owner asked on 2026-11-07 for a view of the Analyzer that shows each selected signal in its own small canvas in a grid, for example nine signals in three rows of three, as an option beside the overlaid plot, which is the only view now (Split by unit stacks one panel for each unit, so signals of one unit still overlay). The owner decided that it is worked after M5 (previous document, commit 2fe32046), which ends the Analyzer, and recorded it as the row M14; it is not part of release Ahsoka, and the release that carries it is not set. | 2026-11-07 |
| D7 | The rows M16 (issue #81), M17 (issue #82) and M18, which concern arrays of millions of elements, are not part of release Ahsoka, and the release that carries them is not set. Release Ahsoka states the limit in its book instead: `docs/book/src/retrieval.md` says that the Image tab is not complete for arrays of that size, that the engine ran out of memory while it archived them with a heap of 256 MB, that a raw retrieval of one frame of 5,529,600 elements ran out of memory with a retrieval heap of 384 MB and was answered with 512 MB, and that a raw request of a few such events passes the three memory checks. | 2026-11-16 |
| D8 | The rows M9, M14 and M15 are part of release Ghost, in addition to the rows of D5. D15 (previous document, commit 2fe32046) left M9 outside release Ahsoka, D6 left the release of M14 open, and no release carried M15. | 2026-11-16 |
| D9 | Release names have two forms: a named release (Ahsoka, Ghost) is a major line of work, and a dated release (the year and the month, such as 2026-10 and 2026-11) is a production release made of the fixes that follow it. The tag of a release is named after the release. | 2026-11-28 |
| D10 | Release 2026-11 is the production release of the fixes made on master after the tag Ahsoka (M1, M2 and M3), made as release Ahsoka was made: a release branch cut from master, the version commit on it, a merge commit on master, and the annotated tag on the merge commit. Its verification is the full set of checks that release Ahsoka ran, none omitted; the issues of M1 to M3 are created for the release so that the check of the closed issues applies. | 2026-11-29 |
| D11 | This document is a reset of the previous document (commit 2fe32046758948dd20e17e139cc306d5f3a4cc55): the rows that were Complete leave it, the unfinished rows carry new IDs, and release Ghost (M19) is the next line, which resets this document again when release 2026-11 is Complete. The pin "previous document, commit 2fe32046" names `docs/milestone-bfb0dc71.md` at that commit, and the older pin "previous document, commit bfb0dc71" names `docs/milestone-daff1b7.md` at commit bfb0dc71f6c3e3eca3846e4cc1f3183d19b6e5c1, the register that `docs/milestone-bfb0dc71.md` reset; the IDs next to a pin are the IDs of the document it names. | 2026-11-28 |
| D12 | Release 2026-11 also carries the fix of the engine defect of M20, which a pre-change check of the release met: the fix is committed on the branch release-2026-11 before the version commit, the candidate is the tip of the branch that carries it, and the pre-change checks of the release are read on that candidate; a result read on an earlier candidate does not count. The issue of M20 is closed with those of M1 to M3. | 2026-12-03 |
| D13 | Release 2026-11 does not carry the fix of the defect of M21. Until that fix, an appliance that disables IPv6 for pvAccess gives the mgmt and retrieval JVMs a server address list without IPv6 entries (`EPICS_PVAS_INTF_ADDR_LIST`, for example `0.0.0.0 224.0.0.128,1@127.0.0.1`); the setting is made in the environment repository (jeonghanlee/epicsarchiverap-env), which installs the appliance. M21 is Backlog work for the release after 2026-11, with an issue of its own. | 2026-12-04 |
| D14 | Release 2026-11 keeps the manual as the merge commit holds it, with two known gaps: the landing page `docs/book/src/index.md` lists 17 of the 19 chapters that `SUMMARY.md` lists besides itself (it lacks `epics-variables.md` and `search-port.md`), and `install-bundle.md` reads "step 9 and 10" where it means steps 9 and 10. A change under `docs/book/src` after the merge starts a Pages run and makes the published manual differ from the tag 2026-11, which Release Verification 16 compares. M22 is Backlog work for the release after 2026-11. | 2026-12-06 |

### Milestone Details

Create exactly one detail for every M or G row.

#### M1 - Fix the coherence defects of the Analyzer and viewer pages found by the review of release Ahsoka

Origin: 2026-11 / M1
Identity History: none
GitHub Issue: #87 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/87)
Status: Complete

##### Summary

After the merge of release Ahsoka, the owner called a conceptual-integrity review of the whole merged branch, and the findings that concern the Analyzer and viewer pages were fixed on master: eighteen commits that change the code or the texts of those pages (Closure Evidence). Each fix makes two places that decide one thing agree: the pin and the cursor table read a value with the same gap; a name between double quotes is a variable in every expression; a series without spread is decided by one rule before an R squared is shown; the Image and Waveform tabs pick the sample of a frame by one rule; the viewer reads its display profile through one module; the information cards say what the tools do. The row was written after the work, at the reset of 2026-11-28.

##### Scope

- The pin at the cursor takes its reading with the gap of its signal, as the cursor table does (8200e53a).
- A name between double quotes is a variable in a derived signal expression, whatever it contains, and expression names are looked up as own properties of their lists (8c9df588, 198ac565).
- A series has no spread when its two ends are equal, and the R squared of a fit to constant values is refused through `hasSpread` (2ec620bf, c878f95f).
- One logarithm of the gamma function serves the Analyzer routines, and the periodogram is derived from the spectra instead of repeating them (6ebb966a, 2a4117a9).
- The wide export cell is empty before a lost connection, and the time beyond a level leaves lost connections and wide steps out (66ae27ff, 0a15e415).
- The Image and Waveform tabs pick the PV sample at a frame by one rule, and the Waveform draws the axis array that was in force at its frame (cb187c3a, 56c0f5cc).
- The viewer reads its display profile through `chart/profile.js`, the Waveform background line takes the shared muted colour token, and the unused parenthesis notation is removed from the window label (4174d742, a0c29732, dda8a403).
- The information cards of the Analyzer: the text on the automatic interval of the display, the tightened sentences, ten rows for the card of a tool, and the way the Compare card writes small p-values (58b4dee7, abe777e3, 29ad59f8, e031cd18).

Out of scope: any change of retrieval or of the engine; the checks, fixtures, manual and closed-door records of the same review (M3); the type change report (M2).

##### Completion Criteria

- The interface checks and the routine checks of the Analyzer pages pass on the final tree (T1).
- The full Maven build and test passes on the final tree in the three jobs of the workflow (T2).

##### Dependencies And Decisions

- D11 (Decision Date 2026-11-28): this row was written at the reset of this document, after the work.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-11-27, the owner, who called the review of the merged branch ahsoka on 2026-11-23 and settled each finding of it; each finding was fixed, or kept in `docs/CLOSED_DOORS.md`, as the owner directed
Implementation Authorization: 2026-11-27, the owner, for the fixes of the findings of that review, given as each finding was settled
Superseded Plan Artifacts: none

1. For each finding of the review that concerns the Analyzer and viewer pages, change the page code or text so that the places agree, and add or update the routine check in `src/test/js/analyzer/` that fails when they differ (done, Closure Evidence).
2. Run the interface checks and the routine checks, then the full Maven build and test, on the final tree (T1 and T2).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Suite | `bash scripts/ui-static-checks.bash` and `bash scripts/ui-routine-checks.bash` in the steps of the Maven workflow on master | GitHub Actions, the job Build and test on JDK 21 | both steps succeed |
| T2 | Suite | `./mvnw -B -ntp clean verify` in the Maven workflow on master | GitHub Actions: JDK 21, Debian 13, Rocky Linux 8.10 | the three jobs succeed |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-11-27 22:55 to 23:13 UTC | the Maven workflow run 46079496691 on master at 09006ece, the job Build and test on JDK 21 | Pass | the steps "Check the interface files" and "Check the routines of the Analyzer pages" read success; the run URL is https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/46079496691 |
| T2 | 2026-11-27 22:55 to 23:19 UTC | the same run | Pass | the step "Build, test, and check dependencies" read success in the jobs on JDK 21, Debian 13 and Rocky Linux 8.10, and the run concluded success |

##### Closure Evidence

- Plan and review: the owner called the review of the branch ahsoka on 2026-11-23 and settled its findings by 2026-11-27 (Implementation Plan).
- Commits on master after the tag Ahsoka: 8200e53a, 8c9df588, 58b4dee7, abe777e3, 29ad59f8, a0c29732, 66ae27ff, 0a15e415, 6ebb966a, e031cd18, 2a4117a9, dda8a403, 198ac565, 2ec620bf, c878f95f, 4174d742, cb187c3a and 56c0f5cc. The last commit that changes code or a check in this document is 09006ece (M3); the commits after it change only the register.
- Results: T1 and T2 on the final tree (Verification Results).

##### GitHub Projection

Title: Fix the coherence defects of the Analyzer and viewer pages found by the review of release Ahsoka
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-06)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-06 19:28 UTC; `gh issue view 87` read #87 CLOSED (closed 2026-12-06T19:27:13Z) with the label bug and milestone none, after its body was replaced and it was closed under Issue authority; remote updated_at 2026-12-06T19:27:13Z

#### M2 - Read the limit of the type change report as the engine reports do

Origin: 2026-11 / M2
Identity History: none
GitHub Issue: #88 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/88)
Status: Complete

##### Summary

The rows of the management report of PVs with events dropped by a type change skipped a limit that was not an integer and kept every row, while the engine reports fail on the same text. The rows now apply the limit as the engines do, so they fail on that text as well, and the test states what happens to a text that is not an integer. The change is the commit 0f1bebc9, found by the review of release Ahsoka.

##### Scope

- `DroppedEventsTypeChangeReport` applies the limit as the engine reports do, and `DroppedEventsTypeChangeReportRowsTest` states the result for a text that is not an integer.

Out of scope: the engine reports, the list of the PVs that the engine paused (release Ahsoka) and any other report.

##### Completion Criteria

- `DroppedEventsTypeChangeReportRowsTest` passes in the full Maven build on the final tree (T1).

##### Dependencies And Decisions

- D11 (Decision Date 2026-11-28): this row was written at the reset of this document, after the work.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-11-27, the owner, who called the review of the merged branch ahsoka on 2026-11-23 and settled each finding of it
Implementation Authorization: 2026-11-27, the owner, for the fix of this finding
Superseded Plan Artifacts: none

1. Change the rows of the report to apply the limit as the engines do, and change the test to state the result for a text that is not an integer (done, commit 0f1bebc9).
2. Run the full Maven build and test on the final tree (T1).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Suite | `./mvnw -B -ntp clean verify` in the Maven workflow on master, which runs `DroppedEventsTypeChangeReportRowsTest` | GitHub Actions: JDK 21, Debian 13, Rocky Linux 8.10 | the three jobs succeed |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-11-27 22:55 to 23:19 UTC | the Maven workflow run 46079496691 on master at 09006ece | Pass | the step "Build, test, and check dependencies" read success in the three jobs, and the run concluded success |

##### Closure Evidence

- Commit on master after the tag Ahsoka: 0f1bebc9.
- Results: T1 on the final tree (Verification Results).

##### GitHub Projection

Title: Read the limit of the type change report as the engine reports do
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-06)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-06 19:28 UTC; `gh issue view 88` read #88 CLOSED (closed 2026-12-06T19:27:14Z) with the label bug and milestone none, after its body was replaced and it was closed under Issue authority; remote updated_at 2026-12-06T19:27:14Z

#### M3 - Correct the checks, the test fixtures, the manual and the closed doors found by the review of release Ahsoka

Origin: 2026-11 / M3
Identity History: none
GitHub Issue: #89 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/89)
Status: Complete

##### Summary

The same review found places outside the code of the WARs that disagreed: checks, test fixtures, test output, the manual and the records of examined candidates. They were corrected in fourteen commits that change no file of `src/main` (Closure Evidence). The tests that depended on the order of other tests or on the time of day now create what they need, one test that no request can reach is disabled with its reason, the output and the prefixes of tests are named after what they verify, and the candidates that the owner left unchanged are recorded in `docs/CLOSED_DOORS.md`. The row was written after the work, at the reset of 2026-11-28.

##### Scope

- Checks: the static check reads every Tomcat version that the pom, the launcher, the install page and the developer page write and requires the version the pom pins (e348befa); the viewer page cards are read with the console limit of six rows (b8f2dee5); a routine check compares the chart address lists and limits with the widget (4647010a).
- Test fixtures: the two line stream tests create the sample folder they write into (4895d56d); the bin-edge stamp test takes a bin computed from the end time, with a unit test of every second of a year (75fddaf5); the two policies files of `PolicyExecutionTest` are two constants (09006ece).
- Test names and output: the output lines of ten memory and valve tests and the prefixes of the test PVs of three scripts are named after what they verify (518623ee, d1849d0e); `RetrievalOutOfMemoryExitTest` Part B, which no request can reach, is disabled with its reason (d2cec2e5).
- Manual: how Details and the Trend tools read a 0/0 display limit (fe4b7451).
- Closed doors: the verdicts on the text of a stored metadata number, on fixed colours outside the display profile, on the two gap factors of five and on the shared seeds of the fixture generator (764ac562, 8ad5753c, bd8e8662, 07b38844).

Out of scope: any file of `src/main` (M1 and M2).

##### Completion Criteria

- The interface checks, the routine checks and the full Maven build and test pass on the final tree (T1 and T2).

##### Dependencies And Decisions

- D11 (Decision Date 2026-11-28): this row was written at the reset of this document, after the work.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-11-27, the owner, who called the review of the merged branch ahsoka on 2026-11-23 and settled each finding of it; a candidate that was not fixed was kept in `docs/CLOSED_DOORS.md` as the owner directed
Implementation Authorization: 2026-11-27, the owner, for the fixes and records of those findings
Superseded Plan Artifacts: none

1. Correct each finding in the commit named in Scope, and record each Keep verdict in `docs/CLOSED_DOORS.md` (done, Closure Evidence).
2. Run the interface checks and the routine checks, then the full Maven build and test, on the final tree (T1 and T2).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Suite | `bash scripts/ui-static-checks.bash` and `bash scripts/ui-routine-checks.bash` in the steps of the Maven workflow on master | GitHub Actions, the job Build and test on JDK 21 | both steps succeed |
| T2 | Suite | `./mvnw -B -ntp clean verify` in the Maven workflow on master | GitHub Actions: JDK 21, Debian 13, Rocky Linux 8.10 | the three jobs succeed |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-11-27 22:55 to 23:13 UTC | the Maven workflow run 46079496691 on master at 09006ece, the job Build and test on JDK 21 | Pass | the steps "Check the interface files" and "Check the routines of the Analyzer pages" read success |
| T2 | 2026-11-27 22:55 to 23:19 UTC | the same run | Pass | the step "Build, test, and check dependencies" read success in the three jobs, and the run concluded success |

##### Closure Evidence

- Commits on master after the tag Ahsoka: fe4b7451, b8f2dee5, 75fddaf5, 764ac562, 8ad5753c, e348befa, 518623ee, d1849d0e, 4895d56d, bd8e8662, 4647010a, d2cec2e5, 07b38844 and 09006ece; none changes a file of `src/main`.
- Results: T1 and T2 on the final tree (Verification Results).

##### GitHub Projection

Title: Correct the checks, the test fixtures, the manual and the closed doors found by the review of release Ahsoka
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-06)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-06 19:28 UTC; `gh issue view 89` read #89 CLOSED (closed 2026-12-06T19:27:15Z) with the label bug and milestone none, after its body was replaced and it was closed under Issue authority; remote updated_at 2026-12-06T19:27:15Z

#### M4 - Release 2026-11

Origin: 2026-11 / M4
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

Release 2026-11 is the production release of the fixes made on master after the tag Ahsoka: the rows M1, M2 and M3 (D10). It also carries the fix of the engine defect of M20, made on the release branch (D12). It follows release Ahsoka, whose tag is on the merge commit 8c3ba50eb9e271c9ce0eecc51f9e3b04dc8aeb7b, and it is a dated release (D9) that takes the course of release Ahsoka (D10): the branch release-2026-11 is cut from master, the checks run on it, the version commit is made on it, it is merged into master with a merge commit, the annotated tag 2026-11 is created on the merge commit, and the branch is deleted after the tag. The release row owns the release-wide re-runs, the version change, the release actions and the final checks; the work of M1 to M3 and of M20 is verified in their own details. Every file of the WARs that changed since the tag Ahsoka is in `src/main`: 25 static files of the Analyzer and the viewer, `DroppedEventsTypeChangeReport.java`, and the engine classes that M20 changes; `pom.xml` did not change. The verification is the full set of checks of release Ahsoka (D10), none omitted: its seventeen Release Verification rows are rows 1 to 15, 17 and 18 below, in the order of this plan, so the numbers differ from those of that release. Row 12 reads the Maven run of its check of that release and not the Pages run, which the merge of this release also starts (decision of 2026-12-02); row 16 compares the published manual with the tag, in place of the inspection of the published manual in that check. The check of the closed issues (row 17) applies to the issues that Release Execution 2 creates for M1 to M3, since the rows have none, and to the issue of M20.

##### Scope

- M1, M2 and M3 are Complete before this row starts its checks.
- M20 is Complete before the pre-change checks are read on the candidate that carries its fix (D12).
- The branch release-2026-11 is cut from master after the accepted plan is committed on master. The project version in `pom.xml` is set to 2026-11 in a version commit on that branch, the branch is merged into master with a merge commit, and the annotated tag 2026-11 is created on the merge commit after the checks that precede it read Pass; the branch is deleted after the tag.
- One GitHub issue is created for each of M1, M2 and M3, M20 has its own, and the four are closed before the merge.
- The Integrated Verification and the standing checks of release Ahsoka run on WARs built from the candidate, the tip of the branch, before the version commit and before the merge.
- The documented install-from-bundle path runs on Debian 13 and on Rocky Linux 8.10 with the bundle built from the tag 2026-11.
- A 24-hour run of the form of the run that accepted release 2026-10 runs on the appliance that the installer of the environment repository builds from the version commit, before the merge.

Out of scope: every other row of this register, in particular release Ghost (M19); a long run of the tag in the environment repository, which the owner decides after the release.

##### Completion Criteria

- M1, M2, M3 and M20 are Complete.
- Every Release Verification row below reads Pass with reachable evidence.
- The tag 2026-11 is an annotated tag on the merge commit of the branch release-2026-11, that commit is on origin/master, the Maven workflow succeeded on the version commit, on the merge commit and on the tag, and the branch is deleted.
- The issues of M1, M2, M3 and M20 are closed.
- The documented install from the bundle of the tag works on Debian 13 and on Rocky Linux 8.10.

##### Dependencies And Decisions

- D9 (Decision Date 2026-11-28): the form of a release name and of its tag.
- D10 (Decision Date 2026-11-29): the scope of this release and its verification, the full set of checks of release Ahsoka with none omitted.
- D12 (Decision Date 2026-12-03): the fix of M20 is part of this release, and the pre-change checks are read on the candidate that carries it; a result read on an earlier candidate does not count.
- Release Ahsoka (previous document, commit 2fe32046): the checks that this plan takes as its baseline are the Integrated Verification and Release Verification rows of its M21 (previous document, commit 2fe32046); their methods are cited by row.
- Decision Date 2026-12-03: Release Verification 4 reads the Maven run on the candidate and not the run that Release Execution 1 started. A commit on the branch after its cut changes files under `src`, so the run on the commit of the cut is not a run on the tree that Release Verification 5 to 8 build.
- Decision Date 2026-12-02: Release Verification 12 reads the Maven run on the merge commit. The Pages workflow starts on a push to master that changes `docs/book/src`, `docs/book/book.toml`, `scripts/check-book-links.pl` or `.github/workflows/pages.yml`; the manual chapters changed on the release branch are under `docs/book/src`, so the merge brings them to master and starts a Pages run (Release Execution 7 records it, success). The check of release Ahsoka that this row repeats also read a Pages run; Release Verification 12 does not read it, and the published manual is compared with the tag in Release Verification 16.
- Decision Date 2026-12-02: the WARs of Release Verification 5 to 8 are built with `clean`, so that no file of an earlier build in `target` goes into them. Release Verification 6 and 8 name the command; Release Verification 5 and 7 take it from `scripts/ui-contracts/README.md` and `scripts/release-verification/README.md`.
- Decision Date 2026-11-29: the owner asked to run release 2026-11 as release Ahsoka ran, from the start. The plan therefore uses a release branch and a merge commit, restores the four checks that the plan of 2026-11-28 omitted (Release Verification 3, 11, 12 and 14 of release Ahsoka), creates the issues of M1 to M3 for the check of the closed issues, and has the script of the browser contracts written anew (Release Verification 5). D10 is revised accordingly.
- Decision Date 2026-11-28: no next release line is opened with this release. Release Ghost (M19) resets this document after release 2026-11 is Complete (D11).

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-03, this plan with the fix of M20 (D12)
Implementation Authorization: 2026-12-03, for this plan; each Release Execution step runs under the authorization named in its row
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-03, as committed at 990e43fd5642c83e082a7753bb460c7de1de0876

1. When M1, M2 and M3 are Complete and the plan is accepted, commit the accepted plan on master, cut the branch release-2026-11, push it and start the Maven workflow on its tip with `workflow_dispatch` (Release Execution 1).
2. Create the issues of M1, M2 and M3 and record their numbers in this register (Release Execution 2).
3. When M20 is Complete, read the Maven workflow run on the candidate, the tip of the branch that carries the fix of M20, and run the pre-change checks on it: the Status lines of M1, M2, M3 and M20, the release line of `README.md`, the browser contracts of the Analyzer, the metadata integration test, the limits and type change check, and the operator network tests. Closes with Release Verification 1, 2, 4, 5, 6, 7 and 8.
4. Run the pre-check, change the version, run the post-check, commit the version commit on the branch with the trailers that close the four issues (Release Execution 3), push the branch (Release Execution 4) and read the Maven workflow run on the version commit; build the bundle from that commit and run the 24-hour run on the appliance that the installer builds from it. Closes with Release Verification 3, 9, 10 and 11.
5. Close the four issues (Release Execution 5). After Release Verification 1 to 11 read Pass, merge the branch into master, push master (Release Execution 6 and 7), and read the Maven run on the merge commit. Closes with Release Verification 12.
6. After Release Verification 12 reads Pass, create and push the annotated tag 2026-11 on the merge commit (Release Execution 8 and 9) and read the Maven workflow run that the tag push starts. Closes with Release Verification 13.
7. Install from the bundle of the tag on the two supported distributions, compare the published manual with the tag, read the states of the issues, delete the branch (Release Execution 10) and record the results in this register (Release Execution 11). Closes with Release Verification 14 to 18.

##### Integrated Verification

| Source Check | Re-run Trigger | Shared Surface | Release Verification Label | Expected Result | Result Evidence |
| --- | --- | --- | --- | --- | --- |
| M1 / T1 | M1 changes the Analyzer and viewer code after the browser contracts of release Ahsoka ran | the static content that the retrieval WAR serves to the contracts | Release Verification 5 | the browser contracts and drivers of release Ahsoka (Release Verification 16 of its M21, previous document, commit 2fe32046), as listed in Release Verification 5 below, pass on WARs built from the candidate | Pass: Release Verification 5, 2026-12-04 at b34a8b88 |
| M2 / T1 | M2 changes the management report that the type change check reads | the management WAR, `DroppedEventsTypeChangeReport` | Release Verification 10 | the Maven workflow on the version commit succeeds, which runs `DroppedEventsTypeChangeReportRowsTest` | Pass: Release Verification 10, 2026-12-05 at 86832e17 |
| M3 / T2 | M3 changes tests, fixtures and checks that the version commit runs | the suite of the Maven workflow | Release Verification 10 | the three jobs of the Maven workflow on the version commit succeed | Pass: Release Verification 10, 2026-12-05 at 86832e17 |
| M20 / T1 | M20 changes how the engine holds the search ports of its CA command threads | the engine WAR, `EngineContext` and `JCACommandThread` | Release Verification 10 | the Maven workflow on the version commit succeeds, which runs `CommandThreadSearchPortReuseTest` | Pass: Release Verification 10, 2026-12-05 at 86832e17 |

##### Production Environment Tests

| Release Verification Label | Timing | System | Version | Architecture | Deployment Path | Method | Expected Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Release Verification 11 | post-change | a test guest requested from the provisioning session when the run starts and returned with a finished notice, Debian 13, x86_64, 2 vCPU, 8 GiB of memory, 60 GiB of disk and no swap, as for the run of release Ahsoka; the form of the run is the record `docs/reports/soak-903pv-20261026.md` of jeonghanlee/epicsarchiverap-env at commit 587df6e0aa7163f6f28ba5f810d737212818cc36 (branch `release-2.0.1`), which accepted release 2026-10 | the bundle built from the version commit recorded at Release Execution 3, once, on the development host in a fresh clone with that commit checked out and `./mvnw -B -ntp clean package -DskipTests` (`docs/book/src/building.md`); the file name `aa-<date>-<commit>.tar.gz` is recorded and its commit part equals the first eight characters of that commit | x86_64, confirmed with `uname -m` at the run | the installer of jeonghanlee/epicsarchiverap-env at the newest commit of its branch maven when the run starts, which builds the version commit on the guest and installs the WARs it builds; it has no path for a prebuilt bundle, so the bundle file is not installed | the 24-hour run as in Release Verification 15 of release Ahsoka (previous document, commit 2fe32046): 903 PVs registered and archived for 24 hours, the collector cycles of the installer for the whole day, and a retrieval over the whole day of 16 PVs; the four WARs that the installer builds are compared by sha256 with the WARs inside the bundle | every check passes in every cycle with no error cycle: the service, the archived and connected counts, the sample completeness, the dropped and stale counts, the move from the short-term to the medium-term store, the retrieval of 16 PVs complete and the health service; memory, disk, the CPU use of the guest in every cycle, the sha256 comparison and the Tomcat version that the installer installs are recorded as observed values only | the record of the run in the docs/reports folder of jeonghanlee/epicsarchiverap-env, with the commit that carries it, named in the result row |
| Release Verification 14 | post-release | Debian 13, a clean test guest requested from the provisioning session for this check, with `curl`; a finished notice returns it | the bundle built from the tag 2026-11, once, on the development host (JDK 21 and git installed) in a fresh clone of origin with the tag checked out and `./mvnw -B clean package -DskipTests`; the file name is recorded, its commit part equals the first eight characters of the merge commit recorded at Release Execution 6, and the file is copied to the clean host | x86_64, confirmed with `uname -m` at the run | `docs/book/src/install-bundle.md` | follow every step of the install page with that bundle, the soft IOC of `src/resources/test/st.cmd` started on the development host as `<ioc_address>` (reachable from the clean host over Channel Access), and `SR:BPM:01:X` of `ConsoleChartPVs.db` as `<pv_name>` | the four instances report `STARTUP_COMPLETE`, the PV reaches `connectionState` true, and the read-back reply holds at least one sample, counted by `curl -s "http://localhost:17668/retrieval/data/getData.json?pv=<pv_name>" \| grep -o '"val"' \| wc -l` | the four `startupState` lines, the `getPVStatus` reply, the sample count, the bundle file name, the `uname -m` output and the `sha256sum` of the bundle on the development host and on this host, written into the result row |
| Release Verification 15 | post-release | Rocky Linux 8.10, a clean test guest requested the same way, with `curl`; a finished notice returns it | the same bundle, copied to this host | x86_64, confirmed with `uname -m` at the run | `docs/book/src/install-bundle.md` | the same steps with the same bundle, IOC and PV | the same result | the same items, written into the result row; the two `sha256sum` values are equal to those of the Debian 13 row |

##### Version Changes

| Field | File | Before | Planned After | Pre-check | Pre-check Label | Post-check | Post-check Label |
| --- | --- | --- | --- | --- | --- | --- | --- |
| project version | `pom.xml` | Ahsoka | 2026-11 | `grep -m1 -E '^  <version>' pom.xml` prints the version line | Release Verification 3 | the same command prints the new value | Release Verification 9 |

##### Release Execution

The owner's push trigger covers the outgoing commits named in the step; the executor reads them with the preflight of the Push scope. A push to a ref cancels the Maven run still in progress on that ref, so the executor waits for the run of the previous push to finish before the next push. The evidence of a step is the command output named in its Expected Result, copied into the Evidence column when the step runs.

| Step | Action | Authorization | Expected Result | Evidence |
| --- | --- | --- | --- | --- |
| 1 | After M1, M2 and M3 read Complete and the plan is accepted and committed on master, run `git fetch` and require `git rev-parse master origin/master` to print one ID twice, cut the branch with `git switch -c release-2026-11`, push it with the initial-upstream push, record the tip with `git rev-parse HEAD`, and start the Maven workflow on it with `gh workflow run maven.yml --ref release-2026-11`, since the push of a tip that changed only the register would start no run | branch creation user-run; push delegation and dispatch delegation | origin/release-2026-11 equals the tip, which equals master, and the workflow run has the event workflow_dispatch and that tip as its head | Done: after `git fetch`, `git rev-parse release-2026-11 origin/release-2026-11 master origin/master` printed 6066b2807e49a5f362c4c9eed7303ee6d5fa3ce6 four times (observed 2026-12-03 09:27 UTC), and that is the recorded tip; the owner started the workflow with `gh workflow run maven.yml --ref release-2026-11`: run 47069409241, event workflow_dispatch, head commit 6066b2807e49a5f362c4c9eed7303ee6d5fa3ce6, created 2026-12-03T08:45:22Z |
| 2 | Create one issue for each of M1, M2 and M3 with a body that states the problem and lists what closes it as boxes, and record the three numbers in the GitHub Issue field and the GitHub Projection of the three details | issue delegation; the register edit follows the commit procedure | three issues exist, each with the label of its kind, the assignee jeonghanlee and no milestone, and the register names them | Done: `gh issue view` read #87 (M1), #88 (M2) and #89 (M3) OPEN, each with the label bug, the assignee jeonghanlee and no milestone (observed 2026-12-03 09:24 UTC), and the GitHub Issue field and the GitHub Projection of the three details name them |
| 3 | After Release Verification 1, 2 and 4 to 8 read Pass, run the pre-check (Release Verification 3), edit the version line of `pom.xml` (`  <version>Ahsoka</version>` to `  <version>2026-11</version>`), run the post-check (Release Verification 9), commit it on the branch with the trailers `Closes #<M1 issue>`, `Closes #<M2 issue>`, `Closes #<M3 issue>` and `Closes #<M20 issue>`, and record the commit with `git rev-parse HEAD` | commit delegation | `git show --stat` lists only `pom.xml` with one line changed, and the commit ID is recorded | Done: the version commit is 86832e17e37ffdc857aa9e9228c1bb82dc5ed7a3, committed 2026-12-05 07:10 UTC on the branch release-2026-11 with the parent 3d5e8c13f7398e18877bdaaee1d8af76847fa9f5 and the trailers `Closes #87`, `Closes #88`, `Closes #89` and `Closes #90`; `git show --stat` lists only `pom.xml` with 1 insertion and 1 deletion (observed 2026-12-06 between 03:50 and 03:55 UTC); the pre-check and the post-check are in the rows of Release Verification 3 and 9 |
| 4 | Push the branch release-2026-11 | push delegation | the Maven workflow runs on the version commit recorded at step 3 | Done: the Maven run 47492697550 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47492697550) has the head commit 86832e17e37ffdc857aa9e9228c1bb82dc5ed7a3 and was created 2026-12-05T07:10:38Z (observed 2026-12-06 between 03:50 and 03:55 UTC) |
| 5 | After Release Verification 10 and 11 read Pass, edit the body of each of the four issues so that its boxes match what shipped and close it with `gh issue close <number> --reason completed` | issue delegation | the four issues read CLOSED; the trailers of the version commit then have no effect | Done: the bodies of #87, #88, #89 and #90 were replaced from their drafts, with the boxes checked and the result of the Maven run 47492697550 written beside each, and the four issues were closed with `gh issue close <number> --reason completed` at 2026-12-06T19:27:13Z to 19:27:16Z; `gh issue view` read each CLOSED with the label bug and no milestone (observed 2026-12-06 19:28 UTC), and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/87` and `.../90` read the state reason completed |
| 6 | After Release Verification 1 to 11 read Pass, run `git fetch`, check that no file that can go into the WARs changed after the version commit that Release Verification 11 tested (`git diff --name-only <version-commit> release-2026-11 -- . ':(exclude)docs' ':(exclude).github' ':(exclude)README.md' ':(exclude)TESTING.md'` prints nothing; when it prints a path, stop, since the 24-hour run does not cover that change, and the owner decides), check out master (`git rev-list --count release-2026-11..master` prints 0 and `git rev-parse master origin/master` prints one ID twice), merge with `git merge --no-ff release-2026-11 -m "Merge release-2026-11: Release 2026-11"` and record the merge commit with `git rev-parse HEAD` | user-run | the merge commit has two parents, the tip of the branch and the previous tip of master, and its ID is recorded | Done: the merge commit is 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, committed 2026-12-06 19:34:36 UTC on master with the parents 6066b2807e49a5f362c4c9eed7303ee6d5fa3ce6 (the previous tip of master) and 1c2084602bad0c57accb592468a3044ac0e3d761 (the tip of the branch release-2026-11), and its tree is the tree of the branch; the file check from the version commit to the branch tip printed nothing (observed 2026-12-06 22:13 UTC) |
| 7 | Push master | push delegation | origin/master equals the merge commit and the Maven workflow runs on it; the Pages workflow does not run, since the merge changes no file that starts it | Done: master was pushed from 6066b280 to 0f6d1cca, and `git rev-parse origin/master master` prints 0f6d1ccaf756d2364142134bc539d0109a3cbfa1 twice (observed 2026-12-06 22:13 UTC); the Maven run 47692421491 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47692421491) has the head commit 0f6d1cca, was created 2026-12-06T19:35:48Z and read success on JDK 21, Debian 13 and Rocky Linux 8.10; the Pages workflow also ran, since the merge carries changes under `docs/book/src/`: the run 47692421471 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47692421471) read success, so the expectation of this row that the Pages workflow does not run was wrong |
| 8 | After Release Verification 12 reads Pass, create the annotated tag 2026-11 on the merge commit with the message `Release 2026-11` | tag create delegation | the tag object peels to the merge commit | Done: the annotated tag 2026-11 was created with `git tag -a 2026-11 0f6d1ccaf756d2364142134bc539d0109a3cbfa1 -m "Release 2026-11"`, tagger date 2026-12-06 22:36:20 UTC; its tag object is 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df, `git cat-file -t refs/tags/2026-11` prints `tag`, and `git rev-parse 'refs/tags/2026-11^{commit}'` prints 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, the merge commit of Release Execution 6 (read again 2026-12-06 23:01 UTC) |
| 9 | Push the tag 2026-11 | tag push delegation | the remote tag object equals the local tag object | Done: `git push origin refs/tags/2026-11` created the tag on origin, and `git ls-remote --tags origin refs/tags/2026-11` prints the object 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df, equal to the local tag object (observed 2026-12-06 23:01 UTC); the push started the Maven run 47711251844, created 2026-12-06T22:37:42Z |
| 10 | After Release Verification 14 to 17 read Pass, delete the branch release-2026-11, local and on origin | user-run | `git branch --list release-2026-11` and `git ls-remote --heads origin release-2026-11` print nothing | Done: the owner ran `git branch -d release-2026-11`, which printed `Deleted branch release-2026-11 (was 1c208460).`, and `git push origin --delete release-2026-11`, which printed `- [deleted] release-2026-11`; the tip 1c208460 is an ancestor of the merge commit 0f6d1cca, so no commit was lost (observed 2026-12-07 06:57 UTC) |
| 11 | Record the results of Release Verification 1 to 18 in this register, commit it and push master | commit delegation and push delegation | `git rev-parse master origin/master` prints one ID twice; the push changes only the register and starts no run | Done: the results of Release Verification 14 to 18 and of Release Execution 10 were recorded in the commits 71e33cad and 0c7cf3f1, pushed with plain `git push`; after the second push `git rev-parse master origin/master` printed 0c7cf3f1ff5543d83f52ea0bc70567c549eef713 twice, and `gh run list` read at 2026-12-07 07:12 UTC shows no run with the head 71e33cad or 0c7cf3f1 (the newest runs have the head 0f6d1cca) |

##### Release Verification Plan

| Label | Layer | Timing | Method | Environment | Expected Result | Evidence Target |
| --- | --- | --- | --- | --- | --- | --- |
| Release Verification 1 | Status | pre-change | read the Status line of the details of M1, M2, M3 and M20 in this register | this register | all four read Complete | the four Status lines |
| Release Verification 2 | Documentation | pre-change | `grep -n "annotated tag" README.md` on the candidate | the working tree | the line names the tag as the name of the release and not as a form `YYYY-MM` | the command output |
| Release Verification 3 | Version | pre-change | the pre-check of Version Changes | the working tree | the version line reads Ahsoka | the command output |
| Release Verification 4 | Suite | pre-change | the newest Maven workflow run on the branch release-2026-11 (`gh run list --workflow maven.yml --branch release-2026-11 --json databaseId,headSha,conclusion,createdAt,url`) whose head commit has the build inputs of the candidate: `git diff --name-only <head commit> <candidate>` prints nothing, or only `README.md`, `docs/milestone-*.md` and `docs/CLOSED_DOORS.md`, the paths that `.github/workflows/maven.yml` ignores | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | the three jobs succeed | the run URL, its head commit, the candidate and the output of that `git diff` |
| Release Verification 5 | Integration | pre-change | the run that Release Verification 16 of release Ahsoka made, on WARs built from the candidate tree, with one appliance at a time: the 14 runs of the log of release Ahsoka, `scripts/ui-contracts/regress/run-regress.sh`, which this release writes anew and tracks (decision of 2026-11-29: the script of release Ahsoka depended on files under `work/`, which git does not track, and they no longer exist), in this order: `step3-contract`, `step4-contract` and `step5-contract` (the contracts of steps 3 to 5 of M5), `m3step3`, `m3step3t`, `m3step4`, `m3step5`, `m3step6`, `m4step3`, `m4step4`, `m4step5`, `m4step6`, `m4step7` and `m2t3` (the drivers of M3, M4 and M2 of the previous document, commit 2fe32046), then the contract of step 6 of M5 of that document (`m5step6`) and the browser contract of step 5 of M42 of that document (`m42step5`). The 14 runs include the step 4 driver of M4 of that document, which ends with `checks 40, failed 5` and exit 1; the decision of 2026-11-18 in that document judges the run without it, because the contract of M42 replaced the five checks that failed: "the exponential model refuses the pairs with values at or below zero, naming their number", "the weighted Gaussian fit of the histogram equals SciPy curve_fit with Poisson weights from the same start values", "a model fitted in a transformed variable says that the Poisson weights do not apply to it", "a fixed offset keeps its value, has no error, and the other parameters equal SciPy's constrained fit" and "a bounded width stops at its bound ... and the table says at its bound". Precondition: the runner, the drivers, the oracles and the soft IOC scripts of the 16 runs are tracked under `scripts/ui-contracts/`; `scripts/ui-contracts/regress/README.md` names each run with its expected result lines and says which drivers are restored copies of the files of release Ahsoka whose card checks follow the current page; the contracts of steps 3 to 5 of M5 are written anew from the check names and recorded values of that release (`scripts/ui-contracts/waveform/`) | JDK 21, Tomcat 9.0.122, soft IOC, headless browser, the launcher `scripts/ui-appliance.sh` | every check of the contracts and drivers of that run passes, except the five checks named above that fail in the step 4 driver of M4 (`checks 40, failed 5`), as in the result of Release Verification 16 of release Ahsoka (step 6 declared 21, ran 22, failed 0; each VERDICT Passed; no page error); `m3step3` ends with `checks 47`, because its two checks of a Waveform tab that was not yet available are removed | the summary lines of the contracts and the run folders |
| Release Verification 6 | Integration | pre-change | the method of M7 / T1 of release Ahsoka (previous document, commit 2fe32046) on the candidate tree: `./mvnw -B -ntp -o test -P integration -Dtest=PVAccessMetadataIntegrationTest` after `./mvnw -B -ntp -o clean package -DskipTests`, run through `scripts/release-verification/run-integration.sh` | JDK 21, Tomcat 9.0.122, EPICS 7.0.10, soft IOC, a private network namespace | the test passes | the test log |
| Release Verification 7 | Integration | pre-change | the method of Release Verification 2 of release Ahsoka (previous document, commit 2fe32046) on the candidate tree: the display limits of `SR:RF:CAV2:TEMP` after an IOC restart (`scripts/release-verification/check-display-limits.py`), and the unit and precision of `SR:BPM:03:Y` after `changeTypeForPV` (`scripts/release-verification/check-type-change.sh`) | JDK 21, Tomcat 9.0.122, the `consolechart` IOC and the kept appliance for the limits, `softIocPVX` and one appliance for the type change | the results of that row: the new display limits within one reconnect, and the unit still present with the precision the new `longin` record sends, 0 | `getPVTypeInfo` before and after the restart and the type change |
| Release Verification 8 | Integration | pre-change | the method of Release Verification 17 of release Ahsoka (previous document, commit 2fe32046) on the candidate tree: `./mvnw -B -ntp -o test -P integration -Dtest=RetrievalOperatorMemoryNetworkTest,PvaOperatorMemoryNetworkTest` after `./mvnw -B -ntp -o clean package -DskipTests`, in a private network namespace through `scripts/release-verification/run-integration.sh` | JDK 21, Tomcat 9.0.122 from `TOMCAT_HOME`, `softIocPVX`, the WARs of the candidate | the tests pass | the test log |
| Release Verification 9 | Version | post-change | the post-check of Version Changes | the working tree | the version line reads 2026-11 | the command output |
| Release Verification 10 | Suite | post-change | the Maven workflow on the version commit after Release Execution 4 | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | the three jobs succeed | the run URL and the commit recorded at Release Execution 3 |
| Release Verification 11 | Production | post-change | the production test of the 24-hour row | a test guest | the expected result of that row | the record named there |
| Release Verification 12 | Suite | post-change | the Maven workflow run of the master push of Release Execution 7 on the merge commit; confirm that the head of the run is that commit | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | the three Maven jobs succeed | the run URL and the merge commit |
| Release Verification 13 | Release object | post-release | `git cat-file -t refs/tags/2026-11`, `git rev-parse refs/tags/2026-11`, `git rev-parse 'refs/tags/2026-11^{commit}'`, `git branch -r --contains <merge-commit>` and `git ls-remote --tags origin refs/tags/2026-11`, where `<merge-commit>` is the ID recorded at Release Execution 6; the Maven workflow run that the tag push starts on the same commit once Release Execution 9 is done | the repository, origin and GitHub Actions | an annotated tag on the merge commit, that commit contained in origin/master, the remote tag object equal to the local one, and the three jobs of the tag run succeed | the object IDs and the run URL |
| Release Verification 14 | Production | post-release | the production test of the Debian 13 row | Debian 13 | the expected result of that row | the record named there |
| Release Verification 15 | Production | post-release | the production test of the Rocky Linux 8.10 row | Rocky Linux 8.10 | the expected result of that row | the record named there |
| Release Verification 16 | Published documentation | post-release | read the published manual at https://jeonghanlee.github.io/epicsarchiverap-maven/ and compare the pages that changed since the tag Ahsoka (`git diff --name-only 8c3ba50e 2026-11 -- docs/book/src`) with `git show 2026-11:<file>` | GitHub Pages | the published pages hold the text of the tag 2026-11 | the page URLs, the file list and the observed time |
| Release Verification 17 | Tracker | post-release | `gh issue view <number> --json state` of the three issues created at Release Execution 2 and of the issue of M20 | GitHub | every one of the four issues is closed | the observed states |
| Release Verification 18 | Branch | post-release | `git branch --list release-2026-11` and `git ls-remote --heads origin release-2026-11` after Release Execution 10 | the repository and origin | both print nothing | the command output |

##### Release Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| Release Verification 1 | 2026-12-04 21:35 UTC | this register at the candidate b34a8b888358abe85ea21f98910aa610713261b3 | Pass | The Status lines of the details of M1, M2, M3 and M20 each read `Status: Complete` |
| Release Verification 2 | 2026-12-04 21:35 UTC | the working tree at the candidate b34a8b888358abe85ea21f98910aa610713261b3, with no local change | Pass | `grep -n "annotated tag" README.md` printed line 25, ``under `target/`. A release is an annotated tag named after the release, for``, and line 26 continues with ``example `2026-10` or `Ahsoka`.``; the text names the tag as the name of the release and not as a form `YYYY-MM` |
| Release Verification 3 | 2026-12-06 03:52 UTC | the tree of the parent 3d5e8c13f7398e18877bdaaee1d8af76847fa9f5 of the version commit; not the working tree of the plan row, since `pom.xml` there now holds the new version | Pass | The output of the pre-check was not kept when the version was changed. `git show 86832e17^:pom.xml \| grep -m1 -E '^  <version>'` printed `  <version>Ahsoka</version>`, and `git rev-parse 86832e17^` printed 3d5e8c13f7398e18877bdaaee1d8af76847fa9f5, so the version line before the change read Ahsoka |
| Release Verification 4 | 2026-12-04 21:35 UTC | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | Pass | The newest Maven run on the branch release-2026-11 is 47416956544 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47416956544): event workflow_dispatch, created 2026-12-04T20:16:49Z, head commit 5c989c25d79711cc2f9e16486c874a3f6399d213, conclusion success. The candidate is b34a8b888358abe85ea21f98910aa610713261b3, and `git diff --name-only 5c989c25d79711cc2f9e16486c874a3f6399d213 b34a8b888358abe85ea21f98910aa610713261b3` printed only `docs/milestone-2026-11.md`, a path that the workflow ignores. The jobs `Build and test on JDK 21`, `Build and test on Debian 13` and `Build and test on Rocky Linux 8.10` each read success |
| Release Verification 5 | 2026-12-04 21:53 to 23:26 UTC | the candidate b34a8b888358abe85ea21f98910aa610713261b3 with no local change, the WARs `aa-20261204-b34a8b88` built from it with `./mvnw -B -ntp -o clean package -DskipTests` (2026-12-04 21:37 UTC, BUILD SUCCESS), JDK 21.0.13.1, Tomcat 9.0.122, `softIocPVX` of PVXS 1.5.3 on EPICS 7.0.10, the Chromium headless shell, the launcher `scripts/ui-appliance.sh`, one appliance at a time | Pass | `scripts/ui-contracts/regress/run-regress.sh` ended with exit status 0, and each of the 16 runs read `match` against its expected result lines. The contracts of M5 of the previous document (commit 2fe32046): step 3 declared 106 and ran 106, step 4 declared 64 and ran 64, step 5 declared 49 and ran 49, step 6 (`m5step6`) declared 21 and ran 22; each with failed 0, not run none, incomplete 0 and VERDICT Passed. The drivers: `m3step3` 47 checks, `m3step3t` 57, `m3step4` 46, `m3step5` 59, `m3step6` 29, `m4step3` 41, `m4step5` 61, `m4step6` 19, `m4step7` 20 and `m2t3` 67, 19 and 25, each with failed 0 and page errors 0. The browser contract of M42 of that document (`m42step5`): 50 checks, failed 0, page errors 0. The step 4 driver of M4 of that document (`m4step4`): 40 checks, failed 5, page errors 0 and exit 1, and the five that failed are the five checks that the plan row names. The four WARs had the SHA-256 values of the build after the run |
| Release Verification 6 | 2026-12-04 21:37 to 21:42 UTC | the candidate b34a8b888358abe85ea21f98910aa610713261b3, the same WARs, JDK 21.0.13.1, Tomcat 9.0.122, `softIocPVX` of PVXS 1.5.3 on EPICS 7.0.10, a private network namespace | Pass | `PVAccessMetadataIntegrationTest` ran 2 tests with no failure, error or skip, BUILD SUCCESS and `mvn exit 0`; the command of the plan row through `unshare -rn bash scripts/release-verification/run-integration.sh`, after the build named in the row of Release Verification 5 |
| Release Verification 7 | 2026-12-04 23:26 to 23:30 UTC | the candidate b34a8b888358abe85ea21f98910aa610713261b3, the same WARs, JDK 21.0.13.1, Tomcat 9.0.122, EPICS 7.0.10; the type part on `softIocPVX` of PVXS 1.5.3 and one appliance in a private network namespace, the limits part on the `consolechart` IOC and the kept appliance at port base 27665 on the host network | Pass | The type part (23:26 to 23:29 UTC): `scripts/release-verification/check-type-change.sh` passed its 4 assertions with VERDICT Passed; `getPVTypeInfo` of `SR:BPM:03:Y` read `DBR_SCALAR_DOUBLE`, units mm, precision 3 and four limits 0 before, `changeTypeForPV` to `DBR_SCALAR_INT` answered HTTP 200 with status ok, and `getPVTypeInfo` read `DBR_SCALAR_INT`, units mm, precision 0 and four limits 0 after. The limits part (23:29 to 23:30 UTC): `scripts/release-verification/check-display-limits.py` ended with result pass and exit 0 on the deployed WARs `aa-20261204-b34a8b88`; `getPVTypeInfo` of `SR:RF:CAV2:TEMP` read the display and control limits -20/80, units C and precision 2 while connected and in three observations while the IOC was stopped, then 10/50 after one IOC restart, its reconnect count from 0 to 1; the IOC and the appliance returned to their stopped state with no recovery error |
| Release Verification 8 | 2026-12-04 21:42 to 21:53 UTC | the candidate b34a8b888358abe85ea21f98910aa610713261b3, the same WARs, JDK 21.0.13.1, Tomcat 9.0.122 from `TOMCAT_HOME`, `softIocPVX` of PVXS 1.5.3, a private network namespace | Pass | `RetrievalOperatorMemoryNetworkTest` ran 13 tests and `PvaOperatorMemoryNetworkTest` 2, with no failure, error or skip, BUILD SUCCESS and `mvn exit 0`; the command of the plan row through `unshare -rn bash scripts/release-verification/run-integration.sh` |
| Release Verification 9 | 2026-12-06 03:52 UTC | the working tree of the branch release-2026-11 at 3fef73a939dff601a93c38e674b8e57d6282063d, whose `pom.xml` is that of the version commit 86832e17 | Pass | `grep -m1 -E '^  <version>' pom.xml` printed `  <version>2026-11</version>`, and `git show 86832e17:pom.xml` gave the same line |
| Release Verification 10 | 2026-12-06 03:50 UTC | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | Pass | The Maven run 47492697550 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47492697550) has the head commit 86832e17e37ffdc857aa9e9228c1bb82dc5ed7a3, status completed and conclusion success, created 2026-12-05T07:10:38Z and updated 2026-12-05T07:33:17Z. The jobs `Build and test on JDK 21`, `Build and test on Debian 13` and `Build and test on Rocky Linux 8.10` each read success |
| Release Verification 11 | 2026-12-05 10:40 UTC to 2026-12-06 10:40 UTC, and the measurements after the window on 2026-12-06 from 17:20 UTC | a test guest, Debian 13.7, 2 vCPU, 8 GiB of memory, 60 GiB of disk and no swap; the installer of jeonglee/epicsarchiverap-env at 4ae3e04bd3108807ac4658c017581613dc7e52d9 built the version commit on the guest and installed the WARs it built, with Tomcat 9.0.122; all four components reported `Archiver Appliance Version 86832e17, built 2026-12-05` | Pass | The record `docs/reports/soak-903pv-20261205.md` of jeonglee/epicsarchiverap-env, in the commit 087903a54f239f74977e1bd474c54de7ddf4be13 of its branch maven (read in a local checkout of that commit on 2026-12-06 after 19:02 UTC), states: 903 PVs registered at 2026-12-05T10:40:00Z and all `Being archived` at 10:41:54Z; in 142 of 142 collector cycles no violation of the checks of the service, the archived and connected counts, the dropped and stale counts, with no error cycle, no restart of the appliance and a longest gap of 600 s; six sample PVs at 100.02 to 101.67 percent of the expected count in every cycle; the whole-day retrieval of 16 of 16 PVs HTTP 200 and complete, at a ratio of 1.0000 to 1.0001; in the last closed hour 0 of 893 period-driven PVs below 99 percent and 59 to 74 events for each of the 10 deadband PVs; STS to MTS moved, with 2 daily files in the MTS and 3 hourly files in the STS; the health service 2,793 runs with 0 lines of FAIL, ERROR, SKIP, STARTING or Failed. The record limits the coverage: the sample count is read for six PVs in each cycle and for the 893 period-driven PVs once, for one closed hour; the stale check covers 823 of the 903 PVs; the checks of the connections and of the dropped events read every 600 s. Observed values: the resident set of the four JVMs 1,812 to 1,895 MiB, the disk 10 to 25 percent used, the mean CPU use 0.085 vCPU of 2. Each of the four built WARs differs from the WAR of the bundle in three configuration entries, and mgmt and retrieval also in UI entries; no class file and no library differs. The measurements after the window ran 6 h 40 min after it instead of about 20 minutes, which the record states under its limits. The bundle built from the version commit is `aa-20261205-86832e17.tar.gz`, 431950096 bytes, SHA-256 04537602af42f02849fb6d72ed744a93a42ab03fe4bfb2bb5a58170ac89a6223; in the clone it was built in, `git rev-parse HEAD` printed 86832e17e37ffdc857aa9e9228c1bb82dc5ed7a3 and `git status --short` printed nothing (observed 2026-12-06 between 03:52 and 03:56 UTC). The SHA-256 values of the four WARs of that build: mgmt e7171e8cd9b2d472a14a2e34b45621686ab503ec9af490f64f5983f72b12aac7, engine 786a1deb035225cee26fda0619ab175976f186f0819fc020c9e2d964dc83267e, etl 04969863d1a778ef4f1ff60e46e1f69bfee51a4f9d5fdad983dee19361e00bd0 and retrieval 4806d5c2f3b6b5161b1a51c9bdb08a8e24bf27b5125d058a1393a829d88ff338 |
| Release Verification 12 | 2026-12-06 22:13 UTC | GitHub Actions: Ubuntu 24.04, Debian 13, Rocky Linux 8.10 | Pass | The Maven run 47692421491 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47692421491) of the master push of Release Execution 7 has the head commit 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, which is the merge commit recorded at Release Execution 6, status completed and conclusion success, created 2026-12-06T19:35:48Z and updated 2026-12-06T20:01:17Z. The jobs `Build and test on JDK 21`, `Build and test on Debian 13` and `Build and test on Rocky Linux 8.10` each read success |
| Release Verification 13 | 2026-12-06 23:01 UTC | the repository, origin and GitHub Actions | Pass | `git cat-file -t refs/tags/2026-11` prints `tag`; `git rev-parse refs/tags/2026-11` prints 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df; `git rev-parse 'refs/tags/2026-11^{commit}'` prints 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, the merge commit of Release Execution 6; `git branch -r --contains 0f6d1cca` lists origin/master; `git ls-remote --tags origin refs/tags/2026-11 'refs/tags/2026-11^{}'` prints the tag object 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df and the peeled commit 0f6d1ccaf756d2364142134bc539d0109a3cbfa1. The Maven run 47711251844 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/47711251844) of the tag push has the head commit 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, status completed and conclusion success, created 2026-12-06T22:37:42Z and updated 2026-12-06T23:00:38Z; the jobs `Build and test on JDK 21`, `Build and test on Debian 13` and `Build and test on Rocky Linux 8.10` each read success. The tag push started no Pages run |
| Release Verification 14 | 2026-12-06 23:29 to 23:34 UTC | a clean test guest, Debian GNU/Linux 13 (trixie), x86_64 (`uname -m`), 2 vCPU, 8 GiB of memory, 40 GiB of disk, with `curl`; the soft IOC of `src/resources/test/st.cmd` on the development host as `<ioc_address>`; Java 21.0.13.1 | Pass | The bundle is `aa-20261206-0f6d1cca.tar.gz` (431,950,524 bytes), built once on the development host in a fresh clone of origin with the tag 2026-11 checked out (HEAD 0f6d1ccaf756d2364142134bc539d0109a3cbfa1, clean) by `./mvnw -B clean package -DskipTests` (BUILD SUCCESS, 26 s); its commit part 0f6d1cca equals the first eight characters of the merge commit of Release Execution 6. `sha256sum` of the bundle is 9731a1af819d995a944f5de1e15c144fd4f99cb7ccb655bf31d8e46617ac1e22 on the development host and on the guest. The prerequisites were installed with `sudo apt-get install -y openjdk-21-jre-headless sqlite3`; steps 1 to 15 of `docs/book/src/install-bundle.md` of the tag ran as one script extracted from that page, under `bash -e`, with no error; step 5 printed `apache-tomcat-9.0.122.tar.gz: OK` and step 15 printed `Tomcat started.` four times. The four `startupState` lines each read `{"status":"STARTUP_COMPLETE"}`. `getApplianceInfo` reads identity `appliance0` and version `Archiver Appliance Version 0f6d1cca, built 2026-12-06`; `archivePV` of `SR:BPM:01:X` read `Archive request submitted`; `getPVStatus` reads `connectionState":"true"` with status `Being archived`; the read-back counted by the command of the plan holds 37 samples. `getVersions` reads 0f6d1cca for the four components; `system.html` answers HTTP 200; the four `catalina.out` files hold no ERROR or FATAL line. The *Components* row of `system.html` was not read in a browser; its content was checked through `getVersions` and the HTTP status |
| Release Verification 15 | 2026-12-06 23:59 UTC to 2026-12-07 00:05 UTC | a clean test guest, Rocky Linux 8.10 (Green Obsidian), x86_64 (`uname -m`), 2 vCPU, 39 GiB root disk, SELinux Enforcing, with `curl`; the same soft IOC and PV; Java 21.0.13.1 | Pass | The same bundle `aa-20261206-0f6d1cca.tar.gz`, copied from the development host; `sha256sum` is 9731a1af819d995a944f5de1e15c144fd4f99cb7ccb655bf31d8e46617ac1e22 on the guest, equal to the value on the development host and to the value of Release Verification 14. The prerequisites were installed with `sudo dnf install -y java-21-openjdk-headless sqlite` (sqlite 3.26.0); the steps ran as the same script, which differs from that of Release Verification 14 only in `JAVA_HOME=/usr/lib/jvm/jre-21-openjdk`, and exited 0; step 5 printed `apache-tomcat-9.0.122.tar.gz: OK`. The four `startupState` lines each read `{"status":"STARTUP_COMPLETE"}`; `getApplianceInfo` reads version `0f6d1cca`; `archivePV` read `Archive request submitted`; `getPVStatus` reads `connectionState":"true"` with status `Being archived`; the read-back holds 45 samples; `getVersions` reads 0f6d1cca for the four components; `system.html` answers HTTP 200; the four `catalina.out` files hold no ERROR or FATAL line. The *Components* row was not read in a browser, as in Release Verification 14 |
| Release Verification 16 | 2026-12-06 23:16 UTC | GitHub Pages at https://jeonghanlee.github.io/epicsarchiverap-maven/ | Pass | `git diff --name-only 8c3ba50e 2026-11 -- docs/book/src` lists 20 files: 15 chapters, `SUMMARY.md` and 4 SVG files. A matcher compared the text of the 15 chapters from `git show 2026-11:<file>` with the live pages: of 3,753 text fragments none is missing from the published pages; the same matcher run against the text of the tag Ahsoka reports 5 missing fragments in 3 pages, so it detects a change. The `sha256sum` of each of the 4 SVG files of the tag equals that of the published file. `git diff --name-only 0f6d1cca origin/master -- docs/book/src` prints nothing. The site answers HTTP 200. The check runs in one direction: it shows that the text of the tag is in the published pages, and does not show that the pages hold nothing else |
| Release Verification 17 | 2026-12-06 23:16 UTC | GitHub | Pass | `gh issue view <number> --json state,closedAt` of #87, #88, #89 and #90 reads state `CLOSED` for each, with `closedAt` 2026-12-06T19:27:13Z, 19:27:14Z, 19:27:15Z and 19:27:16Z; `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/<number> --jq '.state_reason'` reads `completed` for each |
| Release Verification 18 | 2026-12-07 06:57 UTC | the repository and origin | Pass | `git branch --list release-2026-11` and `git ls-remote --heads origin release-2026-11` each print nothing; `git branch -a` lists only master, origin/HEAD and origin/master |

##### Closure Evidence

- Closed 2026-12-07. Every Release Verification row (1 to 18) reads Pass with the evidence in its row, and every Release Execution row (1 to 11) is Done with its command and result.
- Candidate and release objects: the version commit 86832e17e37ffdc857aa9e9228c1bb82dc5ed7a3 on the branch release-2026-11 (the Maven run 47492697550); the merge commit 0f6d1ccaf756d2364142134bc539d0109a3cbfa1 on origin/master (the Maven run 47692421491); the annotated tag 2026-11, object 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df, on the merge commit (the Maven run 47711251844). The branch release-2026-11 is deleted locally and on origin (Release Verification 18).
- Production result: the bundle built from the tag installs by the steps of `docs/book/src/install-bundle.md` on a clean Debian 13 and a clean Rocky Linux 8.10 guest, with the four instances at `STARTUP_COMPLETE` and a PV archived and read back (Release Verification 14 and 15); the 24-hour run of the version commit read Pass (Release Verification 11).
- Tracker: the issues #87, #88, #89 and #90 are closed with the state reason completed (Release Verification 17).
- Next line: no next release line is opened with this release, by the decision of 2026-11-28 recorded in Dependencies And Decisions of this row; release Ghost (M19) resets this document after this row is Complete (D11).
- Closure review (2026-12-07): second-person review of the complete closure candidate of this file. The first pass found one finding above the floor, the missing record of this review, which this line answers; the repeat pass found none.

##### GitHub Projection

none: this row has no issue.

#### M5 - Study dynamic configuration reload and immediate API application

Origin: 2026-11 / M5
Identity History: none
GitHub Issue: #68 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/68)
Status: Not started

##### Summary

Selected configuration changes might be applied to a running appliance through a 60-second reload cycle or an explicit API request, while other settings must keep requiring a restart. This study decides which. `DefaultConfigService.initialize()` loads the installation properties at start. `EngineContext` sets `jca.use_env` to true before it creates the command threads, and each `JCACommandThread` constructs its own `CAJContext`. The execution-policy cache expires one minute after it is written and is read on demand; that is separate from a general configuration reload.

##### Scope

- Inventory the configuration settings by source, consumer and read time, and classify each as dynamically applicable, requiring recreation of the Channel Access context, or requiring a component or JVM restart, with code references.
- Compare 60-second polling with explicit API application: change detection, validation, concurrent updates, and how a caller distinguishes an accepted change from a successfully applied one.
- Evaluate Channel Access reconnection, channel and monitor recreation, pending commands, buffered samples and collection gaps, and define how interruption, loss and duplication would be measured.
- Define persistence across restarts and the precedence among environment variables, JVM properties, configuration files and API updates, separating changes to startup files from configuration available to a running process.
- Define behavior for invalid input, partial application, an unavailable component and a failed recreation of the Channel Access context, including retention or restoration of the last valid configuration.
- Define consistency across the management and engine components, access control of the API, and visibility of requested versus effective configuration.
- Produce a recommendation, the explicit unsupported cases and a verification plan on the real configuration and acquisition paths, and name the runtime behavior that remains unverified.

Out of scope: implementing configuration reload or an API; preparing environment-side `config.d` support; treating the existing policy-cache expiration as a general configuration reload.

##### Completion Criteria

- Every configuration setting has a recorded source, consumer, read time and classification, each supported by a code reference.
- The comparison of polling and explicit API application states change detection, validation, concurrent-update handling and the distinction between accepted and applied changes.
- Interruption, loss and duplication across the recreation of the Channel Access context are defined and measured on a real appliance with an IOC, or the reason a case cannot be measured is recorded.
- Persistence, precedence, failure behavior, cross-component consistency, access control and the visibility of requested versus effective configuration are defined.
- A recommendation, its unsupported cases and a verification plan are recorded, and the runtime behavior that remains unverified is named.

##### Dependencies And Decisions

- Decision Date: 2026-10-31. Register issue #68 as backlog work. This entry records a study; no implementation of reload or of an API is authorized.
- No execution dependency is established.
- Decision Date: 2026-11-02 (D5). The owner moved this row from release Ahsoka to release Ghost; D15 (previous document, commit 2fe32046) no longer names it.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Inventory the settings through the shipped initialization and runtime paths (`DefaultConfigService.initialize()`, `EngineContext`, `JCACommandThread`), then classify each and record its code reference. Check: T1.
2. Compare polling and explicit API application and define persistence, precedence, validation, failure behavior, consistency, access control and visibility of requested versus effective configuration. Check: T1.
3. Measure the recreation of the Channel Access context under real acquisition: interruption, loss and duplication, and the effect on pending commands and buffered samples. Check: T2.
4. Write the recommendation with its unsupported cases, the verification plan and the unverified behavior. Checks: T1, T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Source and runtime analysis | Trace each setting from its source to its consumer and read time in the shipped paths, then change a value on a running appliance and observe when the consumer reads it | Source tree and a local appliance | Each setting has a source, consumer, read time and classification confirmed by a code reference and an observation |
| T2 | Integration | Recreate the Channel Access context while a real IOC publishes known samples, then compare the samples archived and retrieved against the published ones | Local appliance, IOC and JDK 21 | Interruption, loss and duplication are measured and stated, and unmeasured cases are listed |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Source tree and a local appliance | Pending | none |
| T2 | Not run | Local appliance, IOC and JDK 21 | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Study dynamic configuration reload and immediate API application
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-31 00:14 PDT)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-31 00:14 PDT; issue #68 read back with the acceptance criteria registered as scope and completion criteria, label enhancement, assignee jeonghanlee, no milestone; remote updatedAt 2026-10-29T07:35:45Z

#### M6 - Mail delivery for the alert checks

Origin: 2026-11 / M6
Identity History: none
GitHub Issue: #64 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/64)
Status: Not started

##### Summary

The three alert scripts (checkConnectedPVs.py, checkTypeChangedPVs.py, storageSizeCheck.py) send their alerts by mail through the emailHandler.py helper. On 2026-10-04 the owner made them on-demand checks in M37 (previous document, commit bfb0dc71) that report by stdout and exit status and send no mail, and moved emailHandler.py and mail delivery here. Today the helper reads its JSON configuration (named by `ARCHAPPL_NAGIOS_EMAIL_CONFIG`, default `/arch/tools/config/archappl_email_config`) at import, before the calling script parses its arguments; opens its SMTP connection without a timeout; and names only the first recipient in the To header while sending to all.

##### Scope

Provide mail delivery for the alert checks as an option on top of their stdout and exit-status contract: configuration read after argument parsing, a per-connection timeout, credentials kept off the command line, and a defined failure status.

Out of scope: the alert checks themselves (M37 (previous document, commit bfb0dc71)).

##### Completion Criteria

- Mail delivery has a defined configuration, timeout and failure contract and is verified by sending through a real SMTP endpoint; a configuration or SMTP failure is reported and reflected in the exit status.

##### Dependencies And Decisions

- Origin: split from M37 (previous document, commit bfb0dc71) by the owner on 2026-10-04; unassigned until the owner assigns it.
- M37 (previous document, commit bfb0dc71): the alert checks and their stdout and exit-status contract come from M37 (previous document, commit bfb0dc71).
- Decision carried from M37 (previous document, commit bfb0dc71) (Decision Date 2026-10-04): emailHandler.py reads its configuration after the calling script has parsed its arguments.
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Settle with the owner whether mail stays in Bash through curl's SMTP support or another sender, and how the alert checks enable it.
2. Implement and verify against a real SMTP endpoint.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Client boundary | Run the alert checks with mail enabled against a local SMTP endpoint, including a refused and a silent server | Selected shell tools; loopback SMTP | Mail is delivered with the expected headers and body; failures are reported with a nonzero exit within the timeout |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Selected shell tools; loopback SMTP | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Mail delivery for the alert checks
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #64 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:36Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M7 - Modernize the retained state-changing sample scripts

Origin: 2026-11 / M7
Identity History: none
GitHub Issue: #63 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/63)
Status: Not started

##### Summary

M37 (previous document, commit bfb0dc71) originally held fourteen retained sample scripts. On 2026-10-04 the owner kept the read-only and alert groups in M37 (previous document, commit bfb0dc71) and moved the two groups that change appliance state here: recovery selection (abortNeverConnectedPVs.py, resumePausedPVsMatchingPattern.py) and storage and configuration (consolidatePausedPVs.py, consolidateArchivedData.py, changeArchiveStore.py, addPostProcessingOperator.py, removeMetaFields.py). M37 (previous document, commit bfb0dc71)'s Summary records their current defects: no timeouts, HTTP 200 taken as success, the unchecked pause, consolidate and resume sequence with an unconditional resume, the full PVTypeInfo post with override=true, and the getAllPVs default limit of 500.

##### Scope

Bring these seven scripts to the contract M37 (previous document, commit bfb0dc71) defines for its scripts (explicit BPL URL, per-request `--timeout`, exit 0, 1 and 2, results on stdout and diagnostics on stderr), reusing M37 (previous document, commit bfb0dc71)'s shared Bash mechanics, while keeping each script's target selection, request order, side effects and final state explicit. Document each in the scripting page.

Out of scope: the M37 (previous document, commit bfb0dc71) scripts; the eight commands delivered by M17 (previous document, commit bfb0dc71); server corrections, which take their own scope when a script exposes a defect.

##### Completion Criteria

- Each of the seven scripts has a defined input, response, dependency, timeout and failure contract, reports an application-level rejection and an uncertain outcome as such, and does not report success on HTTP 200 alone.
- Each keeps the procedure recorded in M17 (previous document, commit bfb0dc71)'s function map, and every intentional change from the legacy behavior is named with its reason.
- Each is verified by executing its shipped entry point against the real appliance and the shipped IOC fixture, with the original and the replacement compared on the same fixtures before the original is removed; the scripting page documents each.

##### Dependencies And Decisions

- Origin: split from M37 (previous document, commit bfb0dc71) by the owner on 2026-10-04; unassigned until the owner assigns it.
- M37 (previous document, commit bfb0dc71): the language (Bash), the per-request timeout and the shared mechanics come from M37 (previous document, commit bfb0dc71).
- Decisions carried from M37 (previous document, commit bfb0dc71) (Decision Date 2026-10-04): consolidateArchivedData.py checks the result of each step and resumes only the PVs it paused itself; addPostProcessingOperator.py requests getAllPVs with an explicit limit; the three type-info scripts keep posting the complete PVTypeInfo with override=true, add a readback that confirms only the intended field changed, and document that a concurrent change between read and post can be overwritten.
- Constraints carried from the research: the two consolidation scripts end in different states and stay separate procedures; removeMetaFields.py has no internal pause or resume; no automatic retry of a mutation.
- Decision Date: 2026-11-02 (D5). The owner moved this row from release Ahsoka to release Ghost; D15 (previous document, commit 2fe32046) no longer names it.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Write each script's contract in this detail from the server actions it calls.
2. Implement by group, recovery selection then storage and configuration, each closed by T1 and T2.
3. Run the default suite and document each script. Closes with T3 and T4.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Client boundary | Run each shipped entry point as a subprocess with only the HTTP transport, filesystem or clock controlled | Selected shell tools; loopback endpoints | Valid, rejected, malformed, timed-out and uncertain responses produce the contract's output and exit status |
| T2 | Real appliance | Run each shipped entry point against the four-WAR appliance and the shipped IOC fixture with independent readback of the resulting state; compare original and replacement on the same fixtures | JDK 21, Tomcat 9, SQLite appliance, softIocPVX | Each recorded procedure and final state are observed |
| T3 | Integration | ./mvnw -B -ntp clean verify | JDK 21, wrapper Maven | Build and the default suite pass |
| T4 | Documentation | Execute the scripting page's commands for these scripts verbatim and build the book with the pinned tools | T2 environment; pinned book tools | Commands reproduce the documented output and state |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Selected shell tools; loopback endpoints | Pending | none |
| T2 | Not run | Real appliance and shipped IOC fixture | Pending | none |
| T3 | Not run | JDK 21, wrapper Maven | Pending | none |
| T4 | Not run | T2 environment; pinned book tools | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: State-changing sample scripts lack a timeout and outcome contract
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #63 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:34Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M8 - Verify the proxy to an external Archiver Appliance

Origin: 2026-11 / M8
Identity History: none
GitHub Issue: #65 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/65)
Status: Not started

##### Summary

An appliance can register another EPICS Archiver Appliance as an external data server (`addExternalArchiverServer` and `addExternalArchiverServerArchives` with the archive `pbraw`, server type `ARCHAPPL_PBRAW` on the Integration page). For a PV it does not archive, retrieval asks each registered appliance `areWeArchivingPV` and, on a positive answer, reads the data from that appliance's `getData.raw` through the `pbraw://` plugin and returns it (`DataRetrievalServlet.checkIfPVisServedByExternalServer`); `GetMatchingPVs` and `GetDataAtTime` also consult the registered servers. No test calls the registration calls or exercises this decision path. The failover tests (`common/Failover*Test.java`) read another appliance through the same `pbraw://` plugin, but through a `merge://` data store set on one PV, not through a registered external server.

##### Scope

Establish by a real run whether the proxy to an external Archiver Appliance works on this platform, and keep the run as an integration test.

Out of scope: the Channel Archiver XML-RPC data server (`CA_XMLRPC`); the interface for registering servers; corrections, which take their own scope when the run exposes a defect.

##### Completion Criteria

- An integration test starts two appliances, archives a PV from the shipped IOC fixture on the second only, registers the second as an external server of the first through the mgmt calls, and observes through the first appliance: the PV's data from `getData`, the PV in the name match, and its value from the value-at-time call, each matching the second appliance's own answer.
- The test also observes that removing the server (`removeExternalArchiverServer`) ends the proxy, and that a PV neither appliance archives returns no data.
- The outcome is recorded: the proxy works as described, or the defect found is recorded as separate work for owner direction.

##### Dependencies And Decisions

- Origin: recorded on 2026-10-12 at the owner's direction during the review of the management interface, where the Integration page keeps only the external Archiver Appliance servers.
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Build the two-appliance setup from the existing test support (`TomcatSetup.setUpFailoverWithWebApps`) and the shipped IOC fixture.
2. Write the test against the real calls and run it. Closes with T1 and T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | Run the new test with the integration profile: two appliances, the shipped IOC fixture, registration and removal through the mgmt calls, reads through the first appliance's retrieval | JDK 21, Tomcat 9, softIocPVX | Data, name match and value at a time through the first appliance match the second's; removal ends the proxy |
| T2 | Integration | ./mvnw -B -ntp clean verify | JDK 21, wrapper Maven | Build and the default suite pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9, softIocPVX | Pending | none |
| T2 | Not run | JDK 21, wrapper Maven | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: The proxy to an external Archiver Appliance is not tested
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #65 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:38Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M9 - Appliance status as PVA PVs

Origin: 2026-11 / M9
Identity History: none
GitHub Issue: #66 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/66)
Status: Not started

##### Summary

The System pages show the appliance's own measures (event rate, dropped samples, write load, stored data and free space, process heap, host load). They are not archived PVs: the appliance keeps a few hours of the process measures in memory and serves them through mgmt calls, and the Operations tab draws them itself, so the viewer, which reads archived PVs from retrieval, cannot show them. The appliance already runs PVA servers: retrieval and mgmt create PVs on the `PVAServer` of `core-pva` (`retrieval/pva/PvaDataRetrievalServlet.java`, `mgmt/pva/`).

##### Scope

Publish the status measures as PVA PVs on the appliance's own PVA server, updated periodically, and archive them through `pva://` on the same appliance, so the analyzer plots them over any span.

- A stacked area view (`d3-shape` `stack`) of the event rate and of the stored data by store over a chosen span, drawn from the archived status PVs; it moved here from M56 (previous document, commit bfb0dc71), whose treemap shows the current values only.

Out of scope: a separate soft IOC fed from the mgmt calls; Channel Access names for the measures; monitoring whether the appliance runs, which stays outside it because a self-archived measure records nothing while the appliance is down.

##### Completion Criteria

- Each status measure the System pages show is a PVA PV with a defined name, type and update period, readable with a PVA client.
- The appliance archives them and the analyzer plots them from retrieval.
- The event rate and the stored data by store show as stacked areas over a chosen span, drawn from the archived PVs.
- An integration test reads the PVs and their archived data on a running appliance; the default suite passes.

##### Dependencies And Decisions

- Origin: recorded on 2026-10-12 at the owner's direction, who chose publication by the appliance's own PVA server over a separate soft IOC.
- Decision Date 2026-10-13: the stacked areas of the event rate and the stored data over time are part of this item, because the history they need is what this item archives.
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M19).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Settle with the owner the measures, their PV names and the update period.
2. Publish, archive and test them, and document the names. Closes with T1 and T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | On a running appliance, read each status PV with a PVA client and its archived data through retrieval | JDK 21, Tomcat 9 | Values match the System pages; archived data covers the run |
| T2 | Suite | ./mvnw -B -ntp clean verify | JDK 21, wrapper Maven | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9 | Pending | none |
| T2 | Not run | JDK 21, wrapper Maven | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Appliance status measures are not archived PVs
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #66 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:40Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M10 - Measure the thread and valve limits and the remaining qualification cells of the retrieval protection

Origin: 2026-11 / M10
Identity History: none
GitHub Issue: #58 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/58)
Status: Not started

##### Summary

The retrieval memory protection of M85 (previous document, commit bfb0dc71) passed its functional checks on HTTP and PVAccess at 512 MiB, 2 GiB and 4 GiB under G1 with no OutOfMemoryError or JVM exit. Two groups of measurements remain. First, the thread and valve limits: the retrieval `SemaphoreValve` concurrency 100 and the connector `maxThreads` (Tomcat's default 200 in the deployment template, 40 in the development launcher) are not derived from a measurement; every busy-thread maximum recorded so far (4 in the whole integration set, 13 for fifteen console pages with their static files, 8 and 12 for eight and twelve overlapping heavy retrievals, 9 for the snapshot worker cases, 3 for the admission tests) equals the number of requests the test sent, no run combined console and heavy retrievals, and no run drove the concurrency to saturation or to a valve refusal at the default. Second, the qualification cells the plan of M85 (previous document, commit bfb0dc71) named and the runs did not cover: the Serial collector; Parallel and generational Z at 2 GiB and 4 GiB; pressure after the response is committed; overshoot above the pressure threshold and headroom to the heap maximum at the shipped defaults; memory admission of a held summary (`mean_1`) pair at 2 GiB and 4 GiB, which needs a hold at the transport stage because the file read hold keeps 129 bytes per record against about 900 when the answer is built.

##### Scope

- A long-running measurement that sends console and heavy retrieval requests together and raises the concurrency step by step, recording busy threads, response times, memory decisions and valve refusals at each step, on 512 MiB and 2 GiB heaps, under the deployment `maxThreads` and under 40.
- The valve default decided from that table by a stated rule and recorded in the register, the book (installing page) and `TESTING.md`, with a test that runs at the chosen default rather than at a lowered threshold.
- Each qualification cell above measured and recorded, or recorded as not measured with the reason; the summary-pair admission needs a transport-stage hold in the test, for example a forwarding proxy that stops delivering the server's answer.

Out of scope: bounding the number of concurrent PVAccess calls (M8 (previous document, commit 2fe32046)); changing the memory thresholds without a measurement that motivates it; the cause of the 31 MB baseline difference between 2026-10-22 and 2026-10-24.

##### Completion Criteria

- The measurement table exists with its evidence folder named, for two heaps and two `maxThreads` values.
- The valve default and the connector recommendation are recorded with their rule in the three documents, and the test at the default passes.
- Every qualification cell is measured or recorded as not measured with the reason.

##### Dependencies And Decisions

- D3 (Decision Date 2026-10-24): the shipped defaults stay; the measurements move here from M85 (previous document, commit bfb0dc71).
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. A load driver in the test code that mixes console page requests and heavy retrievals and raises the concurrency in steps, sampling `currentThreadsBusy`, response times and the console lines of the memory protection and the valve. Check: T1.
2. The rule and the chosen default, applied to the WAR declaration and the three documents, with the valve test run at the default. Check: T2.
3. The qualification cells, one run each, recorded in the Verification Results. Check: T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration, measurement | The load driver at 512 MiB and 2 GiB, `maxThreads` 200 and 40, concurrency raised until the connector saturates or the valve refuses | JDK 21, Tomcat 9.0.122, built WARs | A table of busy threads, response times, memory decisions and refusals per step; no OutOfMemoryError |
| T2 | Integration | `ValveConcurrencyTest` and the console check at the chosen default | same | The valve refuses above the default and admits below it; the console pages answer 200 below it |
| T3 | Integration, measurement | The qualification cells: Serial; Parallel and ZGC at 2 GiB and 4 GiB; pressure after commit; overshoot and headroom at the defaults; summary-pair admission at 2 GiB and 4 GiB with a transport-stage hold | same, with the collectors and heaps named | Each cell recorded with its result, or recorded as not measured with the reason |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.122, built WARs | Pending | none |
| T2 | Not run | JDK 21, Tomcat 9.0.122, built WARs | Pending | none |
| T3 | Not run | JDK 21, Tomcat 9.0.122, built WARs, the collectors and heaps named | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Measure thread and valve limits under load
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #58 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T19:22:06Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 12:23 PDT; `gh issue edit 58` replaced the body (the Acceptance Criteria no longer name the register), read back OPEN

#### G1 - Ansible tools ready for the integrated 24-hour campaign

Origin: 2026-11 / G1
GitHub Issue: none
Status: Open

##### Summary

ansible-provision reports readiness of the actual collection, comparison and terminal-handling tools needed by M11 after their corrections. The condition is a report for this campaign, not closure of every Ansible follow-up issue. Affects M11.

##### Completion Criteria

- Required corrected tools demonstrate real-path capture, source/process/time selection, final handling and input/output comparison against retained or bounded real observations.
- The report identifies tools, supported scopes and unresolved limitations sufficiently to prepare M11 without treating a collector/evaluator failure as product failure.
- ETL/journal verdicts remain independent and original unsuccessful records remain preserved.

##### Verification Results

| Observed At | Result | Evidence |
| --- | --- | --- |
| Not run | Pending | No readiness report for the combined corrected-build campaign |

##### Closure Evidence

- none

#### M11 - Integrated 24-hour ETL, journal and sample-buffer verification

Origin: 2026-11 / M11
Identity History: none
GitHub Issue: #67 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/67)
Status: Blocked

##### Summary

A later 24-hour campaign combines corrected engine buffer verification with ETL and journal checks after the required Ansible tools are ready. This is additional integration evidence, independent of the accepted ETL/journal results and four-hour buffer-fix acceptance.

##### Scope

Use a build carrying 6c6b973a, the agreed 903-PV fixture and the shortened/default ETL and journal contracts established in jeonghanlee/ansible-provision#30 and jeonghanlee/ansible-provision#31. Coordinate the campaign while retaining independently bounded deployments, inputs, timelines and verdicts. Include all-PV buffer counters and M46 (previous document, commit bfb0dc71)'s declared fast-input/unreduced-PB comparison scope. Freeze tool/artifact identities and boundaries before execution.

Out of scope: reopening completed ETL/journal acceptance because this campaign is pending; delaying #29 closure after G6 (previous document, commit bfb0dc71) succeeds; unrelated tool variants, product changes, host sizing or new fault categories.

##### Completion Criteria

- G1 supplies real-path readiness evidence for the specific corrected tools needed here; unrelated Ansible issue closure is not required.
- Every declared observation completes at least 86400 elapsed seconds with valid process/clock and original-record coverage on the corrected build.
- ETL movement/transformation/retention/retrieval and repeated passes, journal delivery/live retention/collection and buffer preservation receive independent evidence-backed verdicts within explicit comparison scopes.
- Counter/input-activity checks cover all 903 PVs; exact event/value claims are limited to independently compared inputs. Preserve failures, evidence gaps and tool findings without silent exclusions or automatic reruns.

##### Dependencies And Decisions

- G1: ansible-provision's external report that the required corrected tools are ready. Initial block; resume as Not started when G1 completes and all work dependencies are satisfied.
- M46 (previous document, commit bfb0dc71): the owner placed this additional campaign after four-hour buffer-fix acceptance.
- Decision Date: 2026-10-15. Keep this unassigned in Backlog until the required Ansible tools are ready. It does not block independent current functionality acceptances.
- Decision Date: 2026-10-31 (D4). The owner decided that this row, with G1, is not part of release Ahsoka.
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost, with G1; it stays outside release Ahsoka (D4).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Confirm G1 and M46 (previous document, commit bfb0dc71) completion, then freeze deployments, corrected build, fixture, actual-input comparison scopes and independent per-product acceptance rules. Closes with T1.
2. Prepare and execute the separately authorized 24-hour campaign through the real shipped application, journal and corrected collection/evaluation paths. Closes with T2.
3. Reconcile unchanged original inputs and results through native readers/evaluators and publish scoped conclusions. Closes with T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Readiness | Read actual readiness evidence and perform bounded real-path capture/comparison checks for this campaign | Prepared corrected-build deployments | Required tools and independent inputs support frozen contracts |
| T2 | Integrated campaign | Execute actual application, ETL, journal and buffer checks for at least 86400 seconds per declared observation | Shipped 903-PV fixture; corrected engine/tools | Complete independently judged product evidence, with no hidden missing intervals |
| T3 | Evidence reconciliation | Run actual frozen readers/evaluators against unchanged originals and compare each declared scope | Retained campaign evidence | Reproducible scoped product and evidence/tool verdicts |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Future prepared deployments | Pending | G1 is Open |
| T2 | Not run | T1 deployments | Pending | No campaign started |
| T3 | Not run | T2 originals | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Integrated 24-hour ETL, journal and sample-buffer verification
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #67 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:42Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M12 - Archiving continues across a change of the record

Origin: 2026-11 / M12
Identity History: none
GitHub Issue: #48 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/48)
Status: Deferred

##### Summary

M73 (previous document, commit bfb0dc71) observed, on 2026-10-17 and again on 2026-10-18 on the one IOC and the one appliance of D1, that the engine detects a change of the archived record but stops at counting: a record that posts faster than the rate estimated at the archive request loses most events to a sample buffer of 11 (T1); a changed unit, precision or limit reaches the archiver only through the property subscription or, for the unit and the precision, at a reconnect, and the display limits are never read again (T2); a record that comes back under the same name with another type has every event dropped and counted while the type information keeps the old type (T3, T5); the way out is manual, pause and `changeTypeForPV` and resume, converts the history (a double 0.0057 becomes the integer 0) and refuses a string or a waveform with HTTP 500 (T4). The role of the archiver is the opposite: to keep the signal without a gap (D2).

##### Scope

- The engine detects each change that M73 (previous document, commit bfb0dc71) names and goes on storing under the new condition from the instant of the change, on its own: a changed type opens a new type from that instant, a faster record gets a buffer and a sampling that follow it, changed metadata is read again.
- The earlier samples stay readable as they were stored: a PV has a type boundary on its time axis, and the stores and the retrieval know it, because a PB file holds one type.
- The console and the manual show the boundary and the change.

Out of scope until the plan is written: the exact store layout of the boundary; the policy for a change the engine cannot follow.

##### Completion Criteria

- The five checks of M73 (previous document, commit bfb0dc71), run again, store the signal through each change without a manual step, and a window of `getData` across the change returns the earlier samples with their stored type and the later samples with the new one.
- No event is dropped for a reason the engine could have followed; what is dropped is logged with its reason.

##### Dependencies And Decisions

- M73 (previous document, commit bfb0dc71) is the observation this row answers; D2 defers the row to the next major release (Decision Date: 2026-10-17) and limits this release to M77 (previous document, commit bfb0dc71).
- Transition: Deferred on 2026-10-17 by D2; it returns to Not started when the next major release opens.
- Decision Date: 2026-10-31. The owner decided that the reliability of the buffer and its adaptation stay in this row, as long-term work that follows release Ahsoka; release Ahsoka takes only the review of the sampling policies, as M30 (previous document, commit 2fe32046) (D13 (previous document, commit 2fe32046)).
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Design of the type boundary in the stores and the retrieval, with the data-change rules of the PB files.
2. The engine reactions, one per change of M73 (previous document, commit bfb0dc71).
3. The console and the manual.

Buffer adaptation ideas for plan evaluation, recorded on 2026-10-29; these do not select a design or authorize implementation:

- The operator reports that changing a MONITOR period from 1.0 s to 0.1 s stopped the observed buffer loss. This is operator evidence, not an independently measured before-and-after result; the observation duration and counter continuity were not recorded. `ArchiveEngine.computeBufferCapacity` derives capacity from the configured period, while `SampleBuffer` holds a final capacity and drops the oldest event when full.
- Prefer evaluating automatic buffer capacity adjustment independently of the configured sampling method and period. MONITOR should continue receiving its subscribed events; SCAN timing and operator settings must not silently change to resolve a capacity shortage.
- Measure incoming valid events before overflow handling, buffer occupancy and actual buffer-swap/write delay over bounded windows. Include events involved in overflow in the incoming-rate measure; `ArchiveChannel` increments its existing event count only when `buffer.add` reports no overflow, so that counter alone understates input during loss. Separate a faster source or burst from a persistently slow or failing storage writer.
- Estimate capacity from observed input rate, the write interval and a bounded allowance for bursts and write delay. Evaluate growth before overflow, with a rapid response to bursts; choose thresholds, observation windows and growth limits from measurements. A periodic check alone cannot guarantee preservation of an abrupt burst before it reacts.
- Enforce both per-PV and appliance-wide memory budgets, accounting for waveform payloads, the current buffer, a pending write and temporary memory during resizing. Preserve queued events and their order while coordinating with callbacks and buffer swaps; evaluate a resize path that does not recreate the CA/PVA connection. Do not discard an unacknowledged write batch to make room.
- Add a minimum interval between adjustments and a separate sustained-low-load condition before any shrink. At the memory limit or during persistent storage failure, stop growth and report the cause, capacity, occupancy and loss counters; automatic growth cannot repair inadequate sustained write throughput or recover previously dropped samples.
- Show each automatic adjustment and its reason in Operations and PV Details. Define an enable/disable policy, manual override precedence and whether learned capacity survives restart; these remain planning decisions.

Findings of 2026-10-31 from the verification of the sampling explanation, observed on the real path (packaged WARs, a soft IOC, a headless browser). They are evidence for the same evaluation and do not select a design:

- A Channel Access PV that posts twice per second, archived MONITOR with a period of 1.0 s (a buffer of 11 slots), lost samples in every write interval: five runs counted 62 to 64 buffer-full losses, and the retrieved samples form runs of at most 11 consecutive values with a gap before each run, so the newest 11 of an interval are kept and the earlier ones are missing. A real `SampleBuffer` of 11 slots given 20 samples kept the newest 11 and counted 9 losses.
- On that PV the Details row "Estimated event rate (events/sec)" read 1.14 while the PV posted 2.0 per second, which confirms on the real path that the counter understates the input during loss; it tends to the capacity divided by the write period. No console text can name the real input rate of a PV that loses samples, so the help tells the operator to take it from the record.
- The shipped `src/sitespecific/default/classpathfiles/policies.py` gives every policy, including `2HzPVs`, which applies above 2 events per second, a MONITOR period of 1.0 s and therefore 11 slots; a PV above about 1.1 events per second loses samples under it unless a site policy or the operator sets a shorter period. The `BPMS` policy raises the period to reduce the stored rate, but the period of a MONITOR PV does not limit what is stored (every change was stored in the runs above) and only shrinks the buffer. A site policy may differ.
- The Operations page advised lengthening the period of a fast PV to slow it, which for a MONITOR PV only shrinks its buffer; the row of the sampling explanation corrected that advice. The dialog text, the help section, the hint of the Archive page and the cards of the Operations page describe the buffer as built today and are revised with any change of its sizing.
- The owner's assessment on 2026-10-31 is that the stored signal is not reliably complete under the present sizing and that the capacity, the policy default and the counters are to be settled together by this evaluation.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Engine and stores | The five checks of M73 (previous document, commit bfb0dc71) on the one IOC and the one appliance of D1, read for continuity instead of for loss | Packaged WARs, the IOC of D1 | Every change is followed; a window across the change holds both sides |
| T2 | Engine and storage integration | After plan acceptance, drive the shipped engine with independently counted sequenced input: steady rate increases, abrupt bursts, delayed or failed writes, recovery, many PVs and waveform payloads; compare stored sequence, timestamps and values, memory use, adjustment records and connection continuity | Isolated appliance, real CA/PVA source and actual storage writer; resource limits fixed by the accepted plan | Within the declared load and memory envelope, adaptation preserves queued samples without duplicates or changed sampling settings; outside that envelope, bounded memory and explicit loss or write-failure reporting; no claim of zero loss outside the measured scope |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Packaged WARs, the IOC of D1 | Pending | none |
| T2 | Not run | Isolated appliance and real source | Pending | Buffer adaptation is a planning idea only; no implementation or runtime verification |

##### Closure Evidence

- none

##### GitHub Projection

Title: Archiving continues across a change of the record

Body: The engine detects a change of an archived record but stops at counting, so a change on the IOC side ends the recording of the signal until an operator acts. Observed on a local appliance with a soft IOC: a record that posts faster than the rate estimated at the archive request loses most events to a sample buffer of 11 (58 samples and 445 lost in 46 s at 10 Hz); a changed unit, precision or limit reaches the archiver only through the property subscription or at a reconnect, and the display limits are never read again; a record that comes back under the same name with another type has every event dropped and counted while the type information keeps the old type; the way out, pause, `changeTypeForPV`, resume, converts the history (a double 0.0057 becomes the integer 0) and answers HTTP 500 for a string or a waveform (`UnsupportedOperationException` in `ThruNumberAndStringConversion`). The archiver should keep the signal without a gap: detect the change and go on storing under the new condition from the instant of the change, with the earlier samples readable as they were stored, which needs a type boundary on the time axis of a PV that the stores and the retrieval know. Planned for the next major release; in the current release the engine logs the change and pauses a PV whose type changed.

Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Assignee: jeonghanlee
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #48 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T17:58:08Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:02 PDT; `gh issue edit 48` replaced the body (the Acceptance Criteria are checkboxes, all open), read back OPEN

#### M13 - Verify signal storage and important-signal delivery under client overload

Origin: 2026-11 / M13
Identity History: none
GitHub Issue: #55 - https://github.com/jeonghanlee/epicsarchiverap-maven/issues/55
Status: Deferred

##### Summary

Verify appliance behavior under excessive client requests according to the operational priorities: first, signal storage; second, storage and delivery of important signals; last, client request handling. Rejecting or stopping client requests is acceptable when required to preserve the higher-priority functions. Process survival and memory thresholds alone do not establish this behavior.

##### Scope

- Combine real IOC updates, actual archiving and delivery, and concurrent HTTP/PVA retrieval load in an isolated appliance using the intended deployment layout.
- Compare emitted sequence numbers, values and timestamps with stored records and destination receipts before, during and after overload; account explicitly for configured sampling and deadband.
- Cover oversized requests, concurrent accumulation, in-flight memory growth, slow or disconnected clients, repeated retries and repeated overload/recovery cycles.
- Retain memory, GC, worker and connection observations to explain the storage, delivery, rejection and recovery results. Keep controlled-exposure checks separate from operation without test-driven GC or filesystem read holds.

Out of scope: immediate implementation or execution; changing M85 (previous document, commit bfb0dc71) / T6, T7 or T8 completion criteria; selecting a new collector, admission policy or signal-priority mechanism without a separate accepted plan.

##### Completion Criteria

- An accepted contract defines important signals, delivery destinations and protocols, expected stored/delivered records, allowed delays and client rejection/recovery behavior.
- Real combined-load tests demonstrate the required storage and important-signal delivery throughout overload, with no unexplained missing, duplicated or corrupted records against that contract.
- Excessive requests are refused or stopped with observable failure, and request handling recovers within the agreed bound without restarting the appliance; failures and missing exposure remain explicit.

##### Dependencies And Decisions

- Decision Date: 2026-10-22. Retain this work as a long-term Backlog plan; exclude it from current execution. Existing M85 (previous document, commit bfb0dc71) scope and completion criteria remain unchanged.
- Priority order: signal storage; important-signal storage and delivery; client requests.
- Decision Date: 2026-10-31 (D4). The owner decided that this row is not part of release Ahsoka. It is the higher-level requirement; the sample buffer work that M30 (previous document, commit 2fe32046) does for the policies in the release and M12 does after it implements one part of it, and what M30 (previous document, commit 2fe32046) measures (buffer losses against event rates on the real path) is an input for the plan of this row. The row stays a long-term plan.
- Related evidence: M85 (previous document, commit bfb0dc71) request-protection measurements and M8 (previous document, commit 2fe32046) concurrency planning. No execution dependency is assigned by this record.
- Open planning details: important-signal selection, delivery semantics, allowable storage/delivery latency, client behavior during overload, deployment resources and observation duration. These are future plan inputs, not permission to implement.
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Define the operational contract and record a normal-load baseline with independently observed IOC emissions, stored records and delivery receipts. Check: T1.
2. Combine continuous signal production with the overload scenarios and normal client probes, judging storage and important-signal delivery before request service. Check: T2.
3. Repeat overload/recovery cycles and the selected heap profiles; verify final data integrity and resource recovery. Check: T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Operational baseline | Observe real IOC emissions, stored records, important-signal delivery receipts and normal client responses | Isolated appliance; resources and signal contract to be defined | Actual records and delays satisfy the accepted contract before overload |
| T2 | Combined-load integration | Continue T1 production while applying oversized, concurrent, growing, slow/disconnected and retrying HTTP/PVA requests | Same appliance and signal contract; no substituted internal request path | Storage and important-signal delivery meet their higher-priority requirements; client requests complete correctly or fail observably |
| T3 | Repeated recovery | Repeat normal/overload/recovery cycles and selected heap profiles; compare final records and worker/connection state | Same deployed code; duration and limits to be defined | Data integrity and agreed recovery bounds hold without restart or accumulating abandoned work |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Not scheduled | Pending | none |
| T2 | Not run | Not scheduled | Pending | none |
| T3 | Not run | Not scheduled | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Verify storage and important-signal delivery under client overload
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-10-28)
Observed Labels: enhancement
Observed Milestone: none
Observed Assignee: jeonghanlee
Last Compared: 2026-10-28 00:36 PDT; `gh issue list` read #55 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-23T06:25:39Z, no difference of metadata from the Observed fields; earlier record: 2026-10-23T06:26:19.445179+00:00; issue #55 read back with exact draft-body equality; remote updatedAt 2026-10-23T06:25:39Z.

#### M14 - Show each selected signal in its own small canvas in a grid

Origin: 2026-11 / M14
Identity History: none
GitHub Issue: #79 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/79)
Status: Not started

##### Summary

The Trend of the Analyzer draws the selected signals overlaid in one plot, with one value axis for each unit; the option Split by unit stacks one panel for each unit, so signals of the same unit still overlay. A person who monitors several signals at once cannot see how each one progresses without the others in the way. This row adds an option that draws each selected signal in a small canvas of its own, in a grid (the owner's example is nine signals in three rows of three), over the same time range, beside the overlaid plot. It was asked for on 2026-11-07 (D6) and stands after the last phase of the Analyzer; the plan is a draft for the plan review.

##### Scope

- A layout option of the Trend, Overlaid (the present view and the default) or Grid, with the address parameter that carries it declared in `docs/analyzer-address.openapi.json` and written and read as the other parameters are.
- In the grid, one small canvas for each selected signal on the reusable canvas of `design-chart-canvas.md`, with its own value axis, its display name and unit, and the settings the signal already has (width, dash, gap, decimals); the time range, hover, cursors and navigation follow the common range of the page.
- The retrieval stays one request for each signal and operator as now; the grid draws from the datasets already retrieved.
- The book and the help page describe the option.

Out of scope: the analysis tools of M3 (previous document, commit 2fe32046) to M5 (previous document, commit 2fe32046); any change of retrieval; a different data source for a canvas than the selected signals; arrangements other than the grid.

##### Completion Criteria

- With the option on, each selected signal is drawn in its own canvas in a grid, and with it off the Trend is as before.
- Zoom, pan, the cursors and the pins act on the common time range of every canvas, and a signal that is hidden or removed leaves the grid.
- The option and its settings are restored from the address, and an address without them opens as before.
- A grid of nine signals is usable at the widths of 1440, 720 and 320 px without page-wide horizontal overflow.
- The book and the help page describe it, and the default suite passes.

##### Dependencies And Decisions

- M2 (previous document, commit 2fe32046): the reusable canvas, the toolbar, the cursors and the address of phase B (a behavioral constraint; M2 (previous document, commit 2fe32046) is Complete).
- M5 (previous document, commit 2fe32046): work ordering by the owner (D6), because M5 (previous document, commit 2fe32046) ends the Analyzer; nothing in M3 (previous document, commit 2fe32046) to M5 (previous document, commit 2fe32046) is a technical prerequisite.
- D6 (Decision Date 2026-11-07): the option is wanted, as a row worked after M5 (previous document, commit 2fe32046) and outside release Ahsoka, so that the analysis tools of that release are not held; the release that carries it is not set.
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M19), which settles the release that D6 left open.
- To settle at the plan review (owner decisions): the number of canvases the grid holds and what happens beyond it; whether the canvases of one unit share a value axis range; whether a gesture on one canvas moves the time range of all; how the layout option is named in the address.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Review the plan and settle the owner decisions above; record the acceptance and the implementation authorization separately. Check: the decisions are in this detail.
2. Draw the grid from the retrieved datasets with one canvas for each signal on the shared canvas, and connect the common time range, the cursors and the navigation. Check: T1.
3. Add the layout option to the Options tab, the address and its declaration. Check: T2.
4. Update the book, the help page and `design-chart-canvas.md`. Check: T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Browser interaction | On the packaged Analyzer, select nine archived signals of the fixture, switch to the grid, and drive zoom, pan, cursors, pins, hide and remove with real mouse and keyboard input; count the requests; repeat at 1440, 720 and 320 px | JDK 21, Tomcat 9.0.122, Chromium; one appliance and a soft IOC with at least nine archived PVs | Nine canvases in a grid, each with its signal; the common range moves them together; no extra request beyond one batch for a completed range change; no page-wide horizontal overflow |
| T2 | Browser address round trip | Copy the address of a grid view and reload it; open an address without the option and one with an invalid value; check the declaration with the validator of the address checks | Same packaged Analyzer | The grid is restored with its settings; an address without the option opens the overlaid view; an invalid value falls back to the default; every written address is valid against the declaration |
| T3 | Documents and suite | `sh scripts/build-book.sh`; `bash scripts/ui-static-checks.bash`; `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | Docker; JDK 21; GitHub Actions | The book builds with its links; the checks and the suite pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Packaged Analyzer | Pending | none |
| T2 | Not run | Packaged Analyzer | Pending | none |
| T3 | Not run | Docker; JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Show each selected signal in its own small canvas in a grid
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-11-07)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-11-07 18:20 UTC; `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/79` read #79 OPEN, title Show each selected signal in its own small canvas in a grid, label enhancement, assignee jeonghanlee and milestone none; remote updated_at 2026-11-07T18:19:59Z. The body records the problem, the proposed change, the acceptance criteria and the exclusions of this detail; the points to settle at the plan review are not in it.

#### M15 - Verify the handling of several aliases of one record in storage, management and retrieval

Origin: 2026-11 / M15
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

An archived PV can have aliases. The appliance keeps one table from an alias name to the real name (`aliasNamesToRealNames` in `DefaultConfigService`, saved as the `PVAliases` table of the configuration database and read back at startup for the PVs of the appliance), changes an alias to the real name in retrieval (`getData`, `getDataAtTime`) and in the management calls, keeps the data under the real name only, and removes the aliases of a PV when the PV is deleted. An EPICS record can carry several aliases (`alias()` lines of the IOC database), and the appliance takes several `addAlias` calls for one real name; the engine reads one name from `.NAME$` or `.NAME` of each channel. What these paths do for a record with several aliases has been read in the code and not measured. This row measures it on the real appliance and classifies each difference from the expected behavior, so that the defects become rows of their own and the book says what the appliance does.

##### Scope

- A soft IOC fixture with one record that has two aliases and one record that has none.
- Archiving: by the real name, by each alias in turn, and with the `alias` parameter of `archivePV`; `addAlias` and `removeAlias` for the second alias; `getAllAliases`, `getAllPVs` and the details of the PV.
- Retrieval: `getData` in each format and `getDataAtTime`, by the real name and by each alias, with and without a field such as `.HIGH`, and the name that the response carries.
- Management: pause, resume, a change of the archive parameters and delete (with and without removing the data), and which aliases remain afterwards.
- Storage: the names of the files under the stores for a PV that was archived by an alias.
- A restart of the appliance: which aliases and which data are there afterwards.
- Each difference from the expected behavior is classified as a defect, a documentation gap or intended behavior, with its evidence; the Aliases section of the book (`docs/book/src/operating.md`) and the scripting notes are compared with the table.

Out of scope: changes to the appliance code or to the book (each is a row of its own when a defect or a gap is found); the Analyzer; a cluster of several appliances and PVAccess PVs unless the owner puts them in the study at the plan review.

##### Completion Criteria

- Each path of the Scope has run on the packaged appliance and the soft IOC, and the table gives for it the request, the observed response and the stored files or configuration.
- The table says for each path whether the behavior is the one that the code and the book describe, and every difference is classified with its evidence.
- Every defect found has a row of its own, and the book's description of aliases matches the table or the difference is recorded as a row.

##### Dependencies And Decisions

- none: the study needs no other row and no external gate.
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M19).
- To settle at the plan review (owner decisions): whether PVAccess PVs and a cluster of several appliances are in the study; whether a defect found is repaired in this row or in a row of its own (the Scope says a row of its own).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Review the plan and settle the owner decisions above; record the acceptance and the implementation authorization separately. Check: the decisions are in this detail.
2. Add the two records of the Scope to the soft IOC fixture of the checks and write the driver that runs each path of the Scope on the packaged appliance. Check: T1.
3. Run the paths, write the table, classify the differences, open a row for each defect, and compare the book with the table. Check: T1, T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | On a local appliance in a private network namespace (`scripts/ui-appliance.sh`) with a soft IOC whose record has two aliases, run each path of the Scope through the management and retrieval calls and read back the responses, the stored files and the configuration | Local appliance, one soft IOC | Every path has run; its request, response and stored files are recorded; no path is replaced by a stub |
| T2 | Documents | Compare the Aliases section of `docs/book/src/operating.md` and the alias notes of `docs/book/src/scripting.md` with the table | Local | The book states what the table shows, or each difference is a row of its own |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Local appliance, one soft IOC | Pending | none |
| T2 | Not run | Local | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Verify the handling of several aliases of one record in storage, management and retrieval
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M16 - Refuse a raw retrieval of large arrays before it exhausts the retrieval heap

Origin: 2026-11 / M16
Identity History: none
GitHub Issue: #81 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/81)
Status: Not started

##### Summary

A raw `getData.json` request over an hour of an image PV whose three events are arrays of 4,915,200 elements (2560 by 1920 pixels, 14,745,600 elements in all) ran out of memory (`java.lang.OutOfMemoryError: Java heap space`) on a retrieval heap of 256 MB instead of being refused by the retrieval memory protection, and so did a request of one such frame; the development launcher, which passes `-XX:+ExitOnOutOfMemoryError`, then ended the JVM. One frame of 2560 by 2160 pixels (5,529,600 elements, a 22.6 MB answer) read through a window of one millisecond ran out of memory with retrieval heaps of 256 and 384 MB and was answered with 512 MB (2026-11-12). `RetrievalMemoryProtection.admit` (`retrieval/RetrievalMemoryProtection.java`) declares a size only for the optimized and summarizing operators, so a raw request declares nothing and is admitted; the pressure check runs once every `checkEveryEvents` events (1024 by default) through `Request.event`, and three events never reach it; the raw estimate of `DefaultRawPostProcessor.estimateMemoryConsumption` (the storage rate of the type information times the seconds times 2) is not used to refuse and follows the live storage rate, not the events in the range. The memory protection therefore never looks at a request of few large events.

##### Scope

- Account the size of an event, not only its count, so that a request of few large arrays reaches the pressure check or a declared bound before the heap is exhausted, and is refused with a reason as the protection refuses other requests.
- Keep the answers of requests within the limits unchanged.

Out of scope: the Image tab of the Analyzer, which reads one frame at a time; the heap size of a deployment; the operators that already declare their size.

##### Completion Criteria

- A test in the default suite drives the real `DataRetrievalServlet` with a raw request of archived array events whose size exceeds the limits set for the test, finds the refusal with its reason, and finds the retrieval answering a following request; the same test fails on the code before the change.
- Requests within the limits answer as before (the existing tests of the memory protection pass).
- The default suite passes.

##### Dependencies And Decisions

- Decision Date 2026-11-12: the owner directed that this defect, found while checking the image fixture of step 5 of M5 (previous document, commit 2fe32046), is worked as its own row and kept as an issue.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Reproduce the exhaustion in a servlet test with array events of known size under a small heap or small limits.
2. Weigh each event by its element count in the pressure check, or declare the size of a raw request of arrays from the elements of its events, and refuse with a reason.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration, servlet | a raw `getData.json` of archived array events beyond the limits set for the test, through the real servlet, then a second request | JDK 21, the default suite | the refusal with its reason, the second request answered; fails on the code before the change |
| T2 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21 | Pending | none |
| T2 | Not run | JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Refuse a raw retrieval of large arrays before it exhausts the heap
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-11-12)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-11-12 07:54 UTC; `gh issue view 81` read #81 OPEN after its body was replaced under Issue authority (the single-frame observation and the launcher's exit setting): title Refuse a raw retrieval of large arrays before it exhausts the heap, label bug, assignee jeonghanlee, no milestone

#### M17 - Archive an array PV of millions of elements within the engine heap

Origin: 2026-11 / M17
Identity History: none
GitHub Issue: #82 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/82)
Status: Not started

##### Summary

On 2026-11-12 the engine, with a heap of 256 MB, ran out of memory while it archived the image PVs of step 5 of M5 (previous document, commit 2fe32046) (arrays of up to 5,529,600 elements, archived as `DBR_WAVEFORM_INT`). Its heap dump holds arrays whose lengths are those of the code of `PBVectorInt(DBR)` and of `LineEscaper.escapeNewLines`: `Object[5,529,600]`, the list of boxed values; `int[3,392,918]` and `int[5,089,378]`, the growth of the protobuf list by size * 3 / 2 + 1; `byte[19,660,813]`, the message (`val` is `repeated sfixed32 [packed]`, 4 bytes an element); and `byte[39,321,626]`, the buffer that `escapeNewLines` allocates at twice the message. Together the large arrays were about 202 MB of the 256 MB heap. The conversion holds about 44 bytes an element at its peak (an estimate from the code, to be measured), about 243 MB for one waveform of 5,529,600 elements. The same pattern is in the other vector types (`PBVectorByte` escapes through the same doubled buffer) and in the PVA path. `ArchiveChannel.addValueToBuffer` (line 574) reads `getSampleValue()` for each event; today an event built from a value already holds its parsed message, but an event that keeps only the escaped bytes, as this row makes it, would be parsed there at once and keep the parsed message.

##### Scope

- Build the archived event of every numeric array type (byte, short, int, enum, float, double; Channel Access and PV Access) with no object for each element and no protobuf list: the message is written once into one array of its computed size, and the escape step counts and then fills one exact-size array. The event keeps only the escaped bytes, is wire-identical to the one the generated builder produces, and is parsed when a field is read.
- The element count that the engine records for each event (`ArchiveChannel.addValueToBuffer`) is read without parsing the message.
- Add no limit on the element count in this row.

Out of scope: the retrieval of large arrays (issue #81); the heap size of a deployment; a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once (M18).

##### Completion Criteria

- For each numeric type on both paths, the raw form equals byte for byte the one built before the change, on small arrays with nonzero severity and status, with negative values and with values whose bytes include 0x0A, 0x0D and 0x1B.
- A test in the default suite converts, with the real class, an integer waveform of 5,529,600 elements whose every byte is 0x0A, 0x0D or 0x1B; the bytes the conversion thread allocates are at most 12 an element (the thread allocation counter), and the same measure on the code before the change exceeds it.
- A test shows that adding the event to the engine's sample buffer leaves the message unparsed.
- The same conversion of one such waveform completes in a forked JVM with a heap of 256 MB; the minimum heap found by decreasing -Xmx is recorded in the milestone with the content used.
- The default suite passes.

##### Dependencies And Decisions

- Decision Date 2026-11-13: the owner settled this row after a paired debate of two discussants of different models over the proposed wording, and chose the recommendation: the fix of the conversion is this row, a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once are another row (M18). The bound of at most 12 bytes an element rests on the message of 4 bytes an element (`sfixed32` packed) and the escape step at most doubling it.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Measure the bytes that the conversion thread allocates for the present code on the worst-case waveform, and the minimum heap of one conversion, to confirm the estimate of 44 bytes an element.
2. Write the packed field of `PBVectorInt` once into one array of the computed size, count the bytes to escape before filling the escape buffer, and keep only the escaped bytes in the event.
3. Read the element count of `ArchiveChannel.addValueToBuffer` without parsing the message.
4. Do the same for the other numeric types and for the PVA path, and compare the raw form with the one the generated builder builds.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | the raw form of each numeric type on both paths equals that of the code before the change, on small arrays with nonzero severity and status, negative values and the bytes 0x0A, 0x0D and 0x1B | JDK 21, the default suite | byte for byte equal |
| T2 | Unit | the real conversion of an integer waveform of 5,529,600 elements whose every byte is escaped, with the allocated bytes of the conversion thread read from `ThreadMXBean` | JDK 21, the default suite | at most 12 bytes an element; the code before the change exceeds it |
| T3 | Unit | the event added to the sample buffer of the engine | JDK 21, the default suite | the message stays unparsed |
| T4 | Integration | the same conversion in a forked JVM with a heap of 256 MB, then under decreasing -Xmx values | JDK 21 | completes at 256 MB; the minimum heap is recorded |
| T5 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21 | Pending | none |
| T2 | Not run | JDK 21 | Pending | none |
| T3 | Not run | JDK 21 | Pending | none |
| T4 | Not run | JDK 21 | Pending | none |
| T5 | Not run | JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Archive an array PV of millions of elements within the engine heap
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-11-13)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-11-13 18:35 UTC; `gh issue view 82` read #82 OPEN after its creation under Issue authority: title Archive an array PV of millions of elements within the engine heap, label bug, assignee jeonghanlee and milestone none; remote updated_at 2026-11-13T18:35:34Z

#### M18 - Decide the limits on the array PVs that the engine archives

Origin: 2026-11 / M18
Identity History: none
GitHub Issue: none
Status: Open

##### Summary

The debate that settled M17 left three questions outside it: a maximum element count for archiving (an operator's means to refuse one PV with a reason, since `EPICS_CA_MAX_ARRAY_BYTES` limits every PV of a client together and does not apply to the PVA path), the memory that buffered events keep (the sum of the element count, the rate and the length of the sample buffer, which a maximum for one PV does not bound), and the number of large conversions alive at once (the heap dump shows the arrays of several PVs alive together). A maximum with the default unlimited does nothing until it is set, so it needs a default that rests on the sizes of a site; M17 gives the measurements to choose it.

##### Scope

- Decide which of the three is worked, with the cost of one conversion and of one buffered event measured in M17.
- For a maximum element count: the default and the reason a PV above it is refused.

Out of scope: the conversion itself (M17); the retrieval of large arrays (issue #81); the heap size of a deployment.

##### Completion Criteria

- The owner decides the scope and the limits, and this row then names its completion criteria, test plan and plan; until then no check is defined.

##### Dependencies And Decisions

- M17: the measurements that this row needs.
- Decision Date 2026-11-13: the owner set these questions apart from M17 in one row whose scope is not settled, status Open until the owner decides.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. After M17, measure the memory kept by one buffered event and by the sample buffer of a PV of 5,529,600 elements at 1 Hz.
2. Take the decision of the owner on the three questions and write the plan.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Not defined | defined when the scope is decided | none | none |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | none | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Decide the limits on the array PVs that the engine archives
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M19 - Release Ghost

Origin: 2026-11 / M19
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

Release Ghost is the long-term release that follows release Ahsoka and release 2026-11. It carries the rows that the owner moved out of release Ahsoka or left outside it: M10, M12, M7, M6, M8, M13, M11 and M5, and the external gate G1 (D5), and M9, M14 and M15 (D8). Its version, branch, order and tests are not planned; the owner sets them when release 2026-11 is Complete. The owner chose on 2026-11-02 to hold this release as a row of this register; the rule of one canonical document for each release line asks for a document of its own once the release is opened.

##### Scope

- Each of the rows named in the Summary is Complete, or retired by a recorded owner decision, in its own detail before this row starts its checks; the gate G1 is Complete.

Out of scope: every row of release Ahsoka.

##### Completion Criteria

- The rows named in the Summary are Complete or retired by a recorded owner decision.
- When the release is opened, the owner has set its version and its branch, and its rows and its release sections are in a canonical document of their own.

##### Dependencies And Decisions

- D5 (Decision Date 2026-11-02): the name Ghost, the rows it carries, and the choice to hold it as a row of this register.
- D8 (Decision Date 2026-11-16): the release also carries M9, M14 and M15.
- M4 and D11 (Decision Date 2026-11-28): release 2026-11 is Complete before this row starts, and this document resets when it is.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. When release 2026-11 is Complete, this document resets (D11), and the owner sets the version, the branch and the order of the rows; its rows move to a canonical document of their own, in which the release sections (Integrated Verification, Production Environment Tests, Version Changes, Release Execution and Release Verification) are written with the `release-cycle` procedure. This row is therefore an ordinary row and carries none of those sections: the register has one final release detail, which is M4 (release 2026-11).

##### Closure Evidence

- none

##### GitHub Projection

none: this row has no issue.

#### M20 - Keep the pvAccess client of the engine off the search ports of the CA command threads

Origin: 2026-11 / M20
Identity History: none
GitHub Issue: #90 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/90)
Status: Complete

##### Summary

The engine gives each CA command thread its own CA context. CAJ (jca 2.4.12) binds the search socket of a context to port 0 with `SO_REUSEADDR` set, and the pvAccess client of the engine (core-pva 5.0.5, `Network.createUDP`) binds its UDP sockets the same way. The Linux kernel can give two such sockets one port, and a unicast search reply to that port then reaches only one of them. `EngineContext.createCommandThreads` recreates a CA context whose search port another CA context shares (commit 7adc7d5a7a6a9097dc6fda3be1a0d4948f7a952f), but the engine creates the pvAccess client after the command threads and compares its sockets with none of them. When a socket of the pvAccess client has the search port of a command thread, the search replies for the PVs of that thread reach the pvAccess client, which discards them, and those PVs never connect. Observed on 2026-12-03 in one of the sixteen runs of the browser contracts on WARs built from 990e43fd5642c83e082a7753bb460c7de1de0876: the receiver thread of the pvAccess client on port 59190 logged 13 warnings `Received UDP packet with invalid magic startbyte from /127.0.0.1:5064` within seven minutes, the one PV of the ten of that run that is assigned to command thread 5 was not archived within 900 s, and the engine logged no `shares search port` line. The search port of a command thread is not logged; that it was 59190 follows from the CA replies that arrived there. Every engine start creates the pvAccess client, so every start can meet the defect: with ten command threads the chance is estimated at about 0.1 % a start, from ten search ports, the few sockets that the client binds to port 0 and 28232 ephemeral ports, and is not measured.

##### Scope

- `JCACommandThread` and `EngineContext`: no UDP socket of a pvAccess client that the engine creates after its CA command threads has the search port of a command thread.
- A test in the default suite, beside `CommandThreadSearchPortTest`, reproduces the shared port on the code before the change.
- The guard of `EngineContext.createCommandThreads` that keeps the CA contexts off the search ports of each other stays as it is.

Out of scope: a change in jca or in core-pva; the UDP sockets of the pvAccess client among themselves; a socket of another process that holds a port with `SO_REUSEADDR` before a CA context binds it; the port assignment of operating systems other than Linux.

##### Completion Criteria

- A test in the default suite, on the real `EngineContext.createCommandThreads` and the real socket code of core-pva 5.0.5, shows that no UDP socket of a pvAccess client created after the command threads has the search port of a command thread; the same test fails on the code before the change.
- `CommandThreadSearchPortTest` passes.
- The default suite passes.

##### Dependencies And Decisions

- D12 (Decision Date 2026-12-03): this defect is fixed in release 2026-11, on the branch release-2026-11 before the version commit.
- Decision Date 2026-12-03: the fix clears `SO_REUSEADDR` on the search socket of each CA context; reading the ports of the pvAccess client from the private fields of core-pva by reflection is not used.
- Decision Date 2026-12-04: T2 reads the Maven workflow run on 5c989c25, the commit after d7f3f90a, and not the run on d7f3f90a. The Debian 13 job of the run on d7f3f90a failed before a test ran, when Maven Central answered HTTP 429, and the two commits differ only in `.github/maven-settings.xml` and `.github/workflows/maven.yml`.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-03, this plan; 2026-12-04, step 2 with 10,000 later sockets in place of 2000
Implementation Authorization: 2026-12-03, for this plan; 2026-12-04, for step 2 with 10,000 later sockets; the issue, the commits and the pushes run under the authorization that each needs
Superseded Plan Artifacts: none

1. After the register change that adds this row is committed and pushed on the branch release-2026-11, create the issue of M20 under issue delegation, with the label bug, the assignee jeonghanlee and no milestone, and record its number in the GitHub Issue field and the GitHub Projection of this detail; Release Execution 3 and Release Verification 17 of M4 name it.
2. Reproduce the shared port in `CommandThreadSearchPortReuseTest`, beside `CommandThreadSearchPortTest` in `src/test/org/epics/archiverappliance/engine/pv`: create 200 command threads with `EngineContext.createCommandThreads`, bind 10,000 UDP sockets to the wildcard address of their family and port 0 with `org.epics.pva.common.Network.createUDP`, the function with which the pvAccess client binds its own, half of each address family, and require that none has the search port of a command thread. On the code before the change about 70 of the 10,000 are expected to have one, so the test fails. The start of an appliance does not serve as the reproduction, since about one start in a thousand meets the defect. Closes with T1.
3. In `JCACommandThread.initializeContextAndGetSearchPort`, once the CA context is initialized, clear `SO_REUSEADDR` on the bound search socket of the context, so that the kernel gives that port to no socket that binds port 0 afterwards; no class of core-pva is read. Observed on Linux 6.12.111 with JDK 21, outside the engine, on sockets opened as the two libraries open theirs: of 2000 later sockets, 0 got a port of 200 such sockets in each of three rounds, and 12 to 15 did while the option stayed set. Closes with T1.
4. Run the default suite, commit the test and the fix on the branch release-2026-11, and read the Maven workflow on that commit. Closes with T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit, sockets | `./mvnw -B -ntp -Dtest=CommandThreadSearchPortReuseTest test`: the real `EngineContext.createCommandThreads` and the real `Network.createUDP` of core-pva 5.0.5 | JDK 21, Linux | no later socket has the search port of a command thread; fails on the code before the change |
| T2 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-04 16:20 UTC | JDK 21.0.13.1, Linux 6.12.111; the working tree of release-2026-11 at be41f82f with the test and the fix | Pass | `./mvnw -B -ntp -Dtest=CommandThreadSearchPortReuseTest test` read Tests run 1, Failures 0, Errors 0 and BUILD SUCCESS; the same test on the code of be41f82f, 2026-12-04 08:31 UTC, failed with 71 of the 10,000 later sockets on the search ports of 63 of the 200 command threads |
| T2 | 2026-12-04 16:20 to 16:37 UTC, the local run; 2026-12-04 19:30 to 19:59 UTC, the Maven workflow | JDK 21.0.13.1, Linux 6.12.111, the same working tree; GitHub Actions, the jobs JDK 21, Debian 13 and Rocky Linux 8.10 | Pass | The local `./mvnw -B -ntp clean verify` read Tests run 1266, Failures 0, Errors 0, Skipped 0 and BUILD SUCCESS, with `CommandThreadSearchPortReuseTest` and `CommandThreadSearchPortTest` passing. The Maven workflow run 47409008547 succeeded in its three jobs, each with Tests run 1266, Failures 0, Errors 0, Skipped 0 and BUILD SUCCESS; its head is 5c989c25, the commit after d7f3f90a, which changes only `.github/maven-settings.xml` and `.github/workflows/maven.yml`. The run 47385329184 on d7f3f90a itself (2026-12-04 17:17 to 17:39 UTC) passed the same 1266 tests in the jobs JDK 21 and Rocky Linux 8.10 and failed in the job Debian 13 before a test ran, when Maven Central answered HTTP 429 for a dependency POM (#86); T2 reads the run on 5c989c25 (decision of 2026-12-04) |

##### Closure Evidence

- Commit on the branch release-2026-11: d7f3f90a, which carries `src/main/org/epics/archiverappliance/engine/pv/JCACommandThread.java` and `src/test/org/epics/archiverappliance/engine/pv/CommandThreadSearchPortReuseTest.java`.
- Landing: observed 2026-12-04 21:10 UTC, after `git fetch`: origin/release-2026-11 is 5c989c25, `git branch -r --contains d7f3f90a` prints origin/release-2026-11, and `git diff --stat d7f3f90a origin/release-2026-11 -- src` prints nothing.
- Results: T1 and T2 (Verification Results).
- Issue: #90 was closed by Release Execution 5 of M4 on 2026-12-06 (D12), with the issues of M1 to M3; the version commit of M4 carries the trailer `Closes #90` (Release Execution 3).

##### GitHub Projection

Title: The pvAccess client of the engine can take the search port of a CA command thread
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-06)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-06 19:28 UTC; `gh issue view 90` read #90 CLOSED (closed 2026-12-06T19:27:16Z) with the label bug and milestone none, after its body was replaced and it was closed under Issue authority; remote updated_at 2026-12-06T19:27:16Z; the body names d7f3f90a, the measurement of T1 and the manual pages of the search ports

## Backlog

Backlog rows are unassigned, use the same schema, and are excluded from the release tally.

### Work

| Group | ID | Work unit | Type | Status | Ready | Deps | Done when / Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Appliance defects | M21 | Start the pvAccess servers of mgmt and retrieval when IPv6 is disabled for pvAccess | Milestone | Not started | Yes | D13 | With IPv6 disabled for pvAccess (`EPICS_PVA_ENABLE_IPV6=NO`) the pvAccess servers of mgmt and retrieval start: a test in the default suite creates the two servlets under that setting and fails on the code before the change, and the default suite passes; [detail](#m21---start-the-pvaccess-servers-of-mgmt-and-retrieval-when-ipv6-is-disabled-for-pvaccess) |
| Manual | M22 | Complete the landing page of the manual and the step reference of the bundle install | Milestone | Not started | Yes | D14 | `docs/book/src/index.md` links `epics-variables.md` and `search-port.md` as it links the other chapters, `docs/book/src/install-bundle.md` reads "steps 9 and 10" in its Verification section, and the Pages workflow builds the book and passes its link check; [detail](#m22---complete-the-landing-page-of-the-manual-and-the-step-reference-of-the-bundle-install) |

### Backlog Details

#### M21 - Start the pvAccess servers of mgmt and retrieval when IPv6 is disabled for pvAccess

Origin: 2026-11 / M21
Identity History: none
GitHub Issue: #91 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/91)
Status: Not started

##### Summary

The mgmt and the retrieval web application each create a pvAccess server of core-pva 5.0.5 in the constructor of a servlet that Tomcat loads at startup: `PvaServlet` for `pvaMgmtService` and `PvaDataRetrievalServlet` for `pvaDataRetrievalService`, both with `load-on-startup` in their `web.xml`. The server takes its UDP addresses from `EPICS_PVAS_INTF_ADDR_LIST`, whose default in core-pva 5.0.5 holds IPv4 and IPv6 entries (`0.0.0.0 [::] 224.0.0.128,1@127.0.0.1 [ff02::42:1],1@::1`), and it throws `Must have IPv6 enabled for IPv6 address!` for an IPv6 entry when `EPICS_PVA_ENABLE_IPV6` is false. The library does not take the IPv6 entries out of its own default when IPv6 is disabled, so a JVM that runs with `EPICS_PVA_ENABLE_IPV6=NO` and no list of its own cannot create the server: the constructor of the servlet throws, and the web application has no pvAccess service. With `EPICS_PVA_ENABLE_IPV6=NO` the pvAccess client of the engine opens two UDP sockets and not three (observed on 2026-12-04 with core-pva 5.0.5), which is a reason to set it for an appliance, and an appliance that sets it for all four JVMs meets this defect in mgmt and retrieval. Observed on 2026-12-04 with core-pva 5.0.5 outside the appliance, in a private network namespace on Linux 6.12.111 with JDK 21: `new PVAServer()` started in the default environment with the UDP sockets `0.0.0.0:5076` and `*:5076`; with `EPICS_PVA_ENABLE_IPV6=NO` it threw that exception; with `EPICS_PVA_ENABLE_IPV6=NO` it started on the one UDP socket `0.0.0.0:5076` when `EPICS_PVAS_INTF_ADDR_LIST` was `0.0.0.0 224.0.0.128,1@127.0.0.1`, and also when the IPv6 entries were taken out of `PVASettings.EPICS_PVAS_INTF_ADDR_LIST` before the constructor ran. The two servlets themselves are not yet observed: that their constructors throw follows from the code, which calls `new PVAServer()` and nothing before it, and step 2 of the plan observes it. The environment repository (jeonghanlee/epicsarchiverap-env) reports the same exception from both servlets of an installed appliance built from the tag 2026-10.

##### Scope

- `PvaServlet` and `PvaDataRetrievalServlet`: before each creates its `PVAServer`, the IPv6 entries are taken out of the server address list in effect (`PVASettings.EPICS_PVAS_INTF_ADDR_LIST`) when IPv6 is disabled for pvAccess (`PVASettings.EPICS_PVA_ENABLE_IPV6` is false), by one class that both servlets call, and the entries taken out are logged.
- With IPv6 enabled the list is not changed.
- An entry that the library cannot parse stays in the list, and a list with no IPv4 entry stays as it is, so the library reports both as it does now.
- A test in the default suite creates the two servlets with IPv6 disabled and reproduces the failure on the code before the change.

Out of scope: a change in core-pva; the pvAccess client of the engine (M20); the values of `EPICS_PVA_ENABLE_IPV6` and `EPICS_PVAS_INTF_ADDR_LIST` that an installer or `scripts/run-local-appliance.bash` gives the JVMs; that an appliance reports a finished start and a passing health check while a servlet loaded at startup failed, which the environment repository reports and this repository has not observed.

##### Completion Criteria

- A test in the default suite, on the real `PvaServlet`, the real `PvaDataRetrievalServlet` and the real `PVAServer` of core-pva 5.0.5, with IPv6 disabled for pvAccess and the default server address list of the library, creates each servlet, initializes it and destroys it with no exception; the same test fails on the code before the change with `Must have IPv6 enabled for IPv6 address!`.
- The same test class shows that the list is unchanged when IPv6 is enabled.
- The default suite passes.

##### Dependencies And Decisions

- D13 (Decision Date 2026-12-04): release 2026-11 does not carry this fix; until it ships, an appliance that disables IPv6 for pvAccess sets a server address list without IPv6 entries for mgmt and retrieval, and this row is Backlog work for the release after 2026-11, with an issue of its own.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Create the issue of M21 under issue delegation, with the label bug, the assignee jeonghanlee and no milestone, and record its number in the GitHub Issue field and the GitHub Projection of this detail.
2. Reproduce the failed start in `PvaServletIPv6DisabledTest`, in `src/test/org/epics/archiverappliance/common`: assign false to `PVASettings.EPICS_PVA_ENABLE_IPV6` and the default list of core-pva 5.0.5 to `PVASettings.EPICS_PVAS_INTF_ADDR_LIST`, the two public static fields in which the library keeps the settings after it reads the environment once; create `PvaServlet`, call `init` with a `ServletConfig` whose context holds a `ConfigServiceForTests`, built with `java.lang.reflect.Proxy` as `EngineRequestLoggingTest` builds its own, and call `destroy`; do the same with `PvaDataRetrievalServlet`; restore the two fields, since the JVM of the suite is shared by the test classes. On the code before the change the constructor of each servlet throws `Must have IPv6 enabled for IPv6 address!`, so the test fails. A second test method requires the list to be unchanged when IPv6 is enabled. Closes with T1.
3. Add the class `PvaServerAddresses` to `src/main/org/epics/archiverappliance/common`, with one static method: when `PVASettings.EPICS_PVA_ENABLE_IPV6` is false, it parses each entry of `PVASettings.EPICS_PVAS_INTF_ADDR_LIST` with `org.epics.pva.common.Network.parseAddress`, keeps the entries that are not IPv6 and the entries that cannot be parsed, logs the entries it takes out, and assigns the remaining list; when no entry would remain, it leaves the list as it is. `PvaServlet` and `PvaDataRetrievalServlet` call it in their constructors before `new PVAServer()`; no class of core-pva changes. Closes with T1.
4. Run the default suite, commit the test and the fix on the branch of the release that takes this row, and read the Maven workflow on that commit. Closes with T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit, servlets | `./mvnw -B -ntp -Dtest=PvaServletIPv6DisabledTest test`: the real `PvaServlet`, the real `PvaDataRetrievalServlet` and the real `PVAServer` of core-pva 5.0.5; the test assigns the two public static fields of `PVASettings` and restores them | JDK 21, Linux | with IPv6 disabled and the default list, both servlets are created, initialized and destroyed with no exception; with IPv6 enabled the list is unchanged; fails on the code before the change |
| T2 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Linux | Pending | none |
| T2 | Not run | JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: The pvAccess servers of mgmt and retrieval do not start when IPv6 is disabled for pvAccess
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-12-04)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-04 16:11 UTC; `gh issue view 91` read #91 OPEN after its creation under Issue authority, with the label bug, the assignee jeonghanlee and no milestone, updated 2026-12-04T16:11:28Z

#### M22 - Complete the landing page of the manual and the step reference of the bundle install

Origin: 2026-11 / M22
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

`docs/book/src/SUMMARY.md` lists 20 pages, the landing page `index.md` and 19 chapters. `index.md` links 17 of the 19 chapters and lacks `epics-variables.md` and `search-port.md`, which commit 3fef73a9 added to `SUMMARY.md` after the last commit that changed `index.md` (124a5320). Both chapters are reachable from the sidebar of the book. In `install-bundle.md`, the prerequisite on the free ports reads "change them in steps 9 and 10", and the Verification section reads "If you changed the HTTP ports in step 9 and 10"; step 9 sets the HTTP port in `conf/server.xml` and step 10 writes `appliances.xml`, so both sentences refer to the right steps and only the second has the wrong number form. Observed on 2026-12-06 on master cd5a4f8a by comparing the links of `SUMMARY.md` with the links of `index.md` and by reading the step list of `install-bundle.md`.

##### Scope

- `docs/book/src/index.md`: add the two chapters to the list of chapters in the form of the other entries.
- `docs/book/src/install-bundle.md`: write "steps 9 and 10" in the Verification section.

Out of scope: any other page of the book and any change of code.

##### Completion Criteria

- Every chapter of `SUMMARY.md` other than `index.md` is linked from `index.md`.
- `install-bundle.md` has no "step 9 and 10".
- The Pages workflow builds the book and its link check passes.

##### Dependencies And Decisions

- D14 (Decision Date 2026-12-06): release 2026-11 keeps the manual as the merge commit holds it; this row is Backlog work for the release after 2026-11.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Add the two entries to `index.md` and correct the sentence of `install-bundle.md`. Closes with T1.
2. Commit on the branch of the release that takes this row and read the Pages workflow on that commit after the merge. Closes with T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Manual | the Pages workflow on the commit: the steps "Build the book" and "Check book links"; and a comparison of the links of `SUMMARY.md` with the links of `index.md` | GitHub Actions | the build and the link check succeed, and the comparison lists no chapter missing from `index.md` |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

none: this row has no issue.

## History

| Reset Date | Prior State Commit |
| --- | --- |
| 2026-11-28 | 2fe32046758948dd20e17e139cc306d5f3a4cc55 |
