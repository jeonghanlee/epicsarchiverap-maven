# Work Register

Release line: master
Milestone index: 2aecc361
Canonical path: `docs/milestone-2aecc361.md`
Canonical branch or ref: master
Git upstream: origin/master
Remote tracker: jeonghanlee/epicsarchiverap-maven (aa-maven); GitHub issues per row, no GitHub milestone
Peer register: aa-env at jeonghanlee/epicsarchiverap-env, `docs/milestone-2.0.1.md` on branch release-2.0.1 (cross-referenced per decisions D2 and D3 of the previous document, commit bfb0dc71)

Next session entry point: `docs/milestone-2aecc361.md`, M26 (Tomcat 9.0.124), M27 and M28 are Complete; issue #95 is closed. M3 (ValveConcurrencyTest) is Complete: its second test, which `RetrievalProtectedValveNetworkTest` repeats, was removed, and issue #85 is closed; the startup defect of mgmt under load is M24. M24 is Complete: the post startup runs on the executor of the component, mgmt records only `STARTUP_COMPLETE`, and issue #97 is closed. M30 is Complete: `run-integration.sh` ends the Channel Access repeaters of its namespace; selecting one build for `check-type-change.sh` is M31 in the Backlog. M4 is Complete: the pvAccess servers of mgmt and retrieval start with IPv6 disabled, and issue #91 is closed. M5 is Complete: the reports read `limit` by one rule and refuse a value that is not an integer of at least 1 with HTTP 400, and issue #83 is closed. M32 is Complete: a pvAccess request for several PVs returns every PV whose stream holds one event, and issue #98 is closed. M33 is Complete: an HTTP answer written completely is no longer ended by a later check of the memory pressure. M21 is Complete: the scan tests of `PVAccessMetadataTest` wait for the monitor of the scan channel, and whether the race found in `core-pva` affects the appliance is M35 (issue #109) in the Backlog. M6 is Complete: a raw retrieval of large arrays whose declared size exceeds the request budget is refused before an event is read, and issue #81 is closed. M34 is Complete: every retrieval operator is computed from the raw files, no cached post-processor file is read or written, and issue #99 is closed. M36 is Complete: every JSON answer that carries a sample value writes NaN and infinity as the strings `"NaN"`, `"Infinity"` and `"-Infinity"`, and issue #100 is closed. M31 is Complete: `ui-appliance.sh` and `check-type-change.sh` choose their WARs with `scripts/select-build.sh`, the build of the present commit when `target` holds several. M37 is Complete: every operator answers the last sample before a range as a point of its own, from one time-ordered merge of all sources, through every reading and format, and issue #101 is closed. M38 is Complete: `ui-routine-checks.bash` parses every served JavaScript file as the browser loads it and links the imports of every module, and issue #102 is closed. M39 is Complete: the operators keep their answer for an array PV, the book states it for each operator for an array of double values, `RetrievalWaveformOperatorTest` holds them to it, and issue #103 is closed. M40 is Complete: commit 9da7a44f had removed the defect, `RetrievalPvaOptimizedTest` holds the pvAccess action to the statistics that `getData.json` answers for the `optimized` family, and issue #104 is closed. M7 is Complete: the appliance handles a registered alias as the code and the book say on every path, and issue #93 is closed. Its two differences are Backlog rows: M41 (issue #105), a second alias given to `archivePV` is not registered, and M42 (issue #106), the book does not say that an answer carries the name of the request. M8 is Complete: `ExternalArchiverProxyTest` shows on two appliances that the proxy to an external Archiver Appliance answers the data, the name match and the value at a time of a PV that only the external appliance archives, and issue #65 is closed. The test config service of the integration tests leaves the name match empty; that is the Backlog row M43 (issue #107). M9 is Complete: each of the three alert checks mails the alert it prints with `--mail FILE` through `curl`, `emailHandler.py` is removed, and issue #64 is closed. The case `storageSizeCheck-alert` of the real-appliance runner fails the same way on the code before the change; that is the Backlog row M44. M10 is Complete: the Split option of the Trend has the choice By signal (`split=signal`), which draws each selected signal in a canvas of its own in a grid, and issue #79 is closed. The rebuild of the bundle of the Analyzer mockup, which was behind its sources before M10, is the Backlog row M45. M11 is Complete: the engine builds the event of a numeric array in arrays of the exact size and does not parse it between its reception and its write into the file, an appliance whose engine has a heap of 256 MB archives two waveforms of 5,529,600 elements at once, and issue #82 is closed. The limits on such arrays are M16, which is Open until the owner decides. M12 is Complete: six of the seven state-changing sample scripts are Bash scripts that count a change as made only when the appliance answers `status` `ok` and a second read shows it, and that exit 3 when an outcome is not known; `addPostProcessingOperator.py` is removed, the scripting page documents the six in the section Bash scripts that change the appliance, and issue #63 is closed. M13 is Complete: the mgmt of an appliance publishes its status measures as PVA PVs every 60 s, which an operator archives through `pva://`; a component that does not answer shows as severity INVALID on its measures and on no other; the totals of dropped samples of the System and Operations pages count every channel; the Trend draws the signals of a unit as stacked areas with `stack=true`, and the Operations page links to the event rates of the appliances drawn that way; the system checks and the browser contract are `scripts/ui-contracts/regress/status-pvs` and `stacked-trend`, with the mutation tables and series runners that prove them and the tests; the book has the page Status PVs of the appliance; and issue #66 is closed. The PVA services that existed before answer as before, and a stopped appliance leaves no thread of the publisher, which the restart check of `status-pvs` reads in the log of mgmt. M48 is Complete: the four things that M13 left unread in a browser hold kept browser checks under `scripts/ui-contracts/regress`. `dropped-pages` reads the totals of dropped samples on the Operations and on the System page with 1040 PVs dropping, and `stacked-trend` with `TREND_DRIVER=limits.cjs` reads a fixed range and a scale that is not linear in a stacked drawing, the card of the chart options with and without the tools, and a stacked drawing of means; each of their assertions on a claim failed on a mutated copy, 19 rows as named, and a check that cannot read its evidence ends Incomplete. M48 has no GitHub issue. M49 is Complete: `stacked-trend/driver.cjs`, the driver of M13, records a check as Failed only for a difference it saw or a control that is not shown, and as Incomplete when it cannot read what it compares, as the two drivers of M48 do; the eleven checks pass and each of the 26 rows of its mutation table fails as named. M49 has no GitHub issue. M50 to M54 hold what the Closure Evidence of M13 names as not verified, by the decision of that date that everything that can be verified is verified: the readouts of a stacked chart (M50), the status PVs with each store on its own file system and with a stopped engine and retrieval (M51), the link names with a prefix outside a PV name (M52), the layers of a broken series on a page (M53), and the list of the status PVs, which cannot be read today and is first made readable (M54, issue #110); the series of M49 showed no such wait as the 31 minutes without a log entry of M13, whose cause stays unread. The owner set their order on 2026-12-28 (2026-12-27 PST): M50 to M54 in number order, then M14; and on 2026-12-29 put M55 (issues #111 and #112, the changes of a PV that a restart loses) after M51 and before M52, and on 2026-12-30 after M55: M56 (three failover tests that fail on some dates, which show the fault until 2027-01-01 UTC and then not before 2027-01-30), M57 (a pause that a metadata update of the engine undoes), M59 (the exit status of `run-integration.sh`) and M58 (the memory pressure test that fails when its condition is not reached). M50 is Complete: `stacked-trend/readouts.cjs` reads the tooltip, the legend, the cursors, the table Visible range and the Y projection of a stacked drawing against the own values of the signals, and with a fixed range of a unit against the values inside it; each of the 14 rows of its table fails as named (T1); the value axis of a stacked unit holds the own values of its signals, which the owner chose after the Y projection was found to leave samples below zero out, and the book says so. M50 has no GitHub issue; M51 is Complete: `status-pvs` reads each store PV against its own of three file systems, and the severity INVALID with the ETL, the retrieval and the engine stopped, on the measures of that component and on no other; each of the 47 rows of its table fails as named. M51 has no GitHub issue; M55 is Complete: one writer keeps each change of a PV until it is in the configuration database, a request answers `ok` only then, and issues #111 and #112 are closed; the two memory classes of the integration profile moved to M58 on 2027-01-01. M56 is Complete: the three tests read the whole month they generate, in commit 954fdc2d. The plans of M52 to M54 are drafts. The renaming of the committed folders of the regression contracts is M47 in the Backlog. M46 (issue #108) in the Backlog (the MariaDB client 3.5.11, which four advisories name as the first patched version) has a draft plan that waits for acceptance; by the decision of 2026-12-22 (2026-12-21 PST) the plan of M13 is written first. The startup coordination as a whole is redesigned after Tomcat 11 by M29. M1 and M2 are Complete. The rows are worked from M3 in order, on master, one at a time; the order runs from the easiest row to the largest.

## Milestone

### Work

| Group | ID | Work unit | Type | Status | Ready | Deps | Done when / Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Scripts and checks | M1 | Make FileEventStreamSearchTest fail when a search throws | Milestone | Complete | No | | A search that throws an exception fails the test and the message names the number that was searched, and the test does not pass when its sample file cannot be written; the full Maven build passes; [detail](#m1---make-fileeventstreamsearchtest-fail-when-a-search-throws) |
| Manual | M2 | Complete the landing page of the manual and the step reference of the bundle install | Milestone | Complete | No | D11 | `docs/book/src/index.md` links `epics-variables.md` and `search-port.md` as it links the other chapters, `docs/book/src/install-bundle.md` reads "steps 9 and 10" in its Verification section, and the Pages workflow builds the book and passes its link check; [detail](#m2---complete-the-landing-page-of-the-manual-and-the-step-reference-of-the-bundle-install) |
| Platform | M26 | Move the build, the launcher and the manual to Tomcat 9.0.124 | Milestone | Complete | No | D15 | `pom.xml`, `scripts/run-local-appliance.bash`, `docs/book/src/developer.md`, `docs/book/src/install-bundle.md` and `scripts/ui-static-checks.bash` name Tomcat 9.0.124 and no 9.0.122 is left outside the records of earlier runs; the download of the install page passes its checksum, the static checks and the default suite pass, and the integration profile passes on Tomcat 9.0.124 through `run-integration.sh`, which runs the whole profile when no test class is named and refuses a Tomcat without `conf_original`; [detail](#m26---move-the-build-the-launcher-and-the-manual-to-tomcat-90124) |
| Scripts and checks | M27 | Make RetrievalAdmissionNetworkTest place its pair again after a refusal by memory pressure | Milestone | Complete | No | | A pair whose request is refused by memory pressure before the admission window is reached is drained and placed again within the attempts of the test, and each attempt and the reason it was given up are written to `admission-outcomes.txt`; every check made after the window is reached fails at once as before, and the absence of pressure and cancellation messages is checked on the console written after the accepted attempt started; the class passes five runs through `run-integration.sh`; [detail](#m27---make-retrievaladmissionnetworktest-place-its-pair-again-after-a-refusal-by-memory-pressure) |
| Scripts and checks | M28 | Find the built WARs of the commit when the build day has passed | Milestone | Complete | No | | The integration tests use the WARs named by the final name of the Maven run when they exist, and otherwise the latest build day of the same commit for which all four WARs exist; with no such WAR they stop with a message naming the folder and the commit; `TomcatSetup` and `RetrievalProtectedValveNetworkTest` find the WARs by one method; an integration class passes through `run-integration.sh` with WARs of an earlier UTC day only; [detail](#m28---find-the-built-wars-of-the-commit-when-the-build-day-has-passed) |
| Scripts and checks | M3 | Remove the retrieval valve test of ValveConcurrencyTest that RetrievalProtectedValveNetworkTest repeats | Milestone | Complete | No | | `ValveConcurrencyTest` keeps only its first test, which sends real requests above the concurrency to mgmt; the second test, which `RetrievalProtectedValveNetworkTest` repeats, and the constants, helpers and imports that only it used are removed, and the class comment describes the first test; the class passes through `run-integration.sh` on a host without added load and on a loaded host; [detail](#m3---remove-the-retrieval-valve-test-of-valveconcurrencytest-that-retrievalprotectedvalvenetworktest-repeats) |
| Appliance defects | M24 | Record a component as started only when its post startup has completed | Milestone | Complete | No | | mgmt logs that all components of the appliance have started up only when each of them reports `STARTUP_COMPLETE`; an integration test that runs the startup with the valve thresholds at 1 s on a loaded host fails on the code before the change; the default suite passes; [detail](#m24---record-a-component-as-started-only-when-its-post-startup-has-completed) |
| Scripts and checks | M30 | End the Channel Access repeater that a run of run-integration.sh leaves | Milestone | Complete | No | | After a run of `run-integration.sh`, also one interrupted by SIGTERM, no `CARepeater` JVM of its namespace remains and the repeaters of other namespaces are not touched, as `scripts/ui-appliance.sh` already does; [detail](#m30---end-the-channel-access-repeater-that-a-run-of-run-integrationsh-leaves) |
| Appliance defects | M4 | Start the pvAccess servers of mgmt and retrieval when IPv6 is disabled for pvAccess | Milestone | Complete | No | D10 | With IPv6 disabled for pvAccess (`EPICS_PVA_ENABLE_IPV6=NO`) the pvAccess servers of mgmt and retrieval start: a test in the default suite creates the two servlets under that setting and fails on the code before the change, and the default suite passes; [detail](#m4---start-the-pvaccess-servers-of-mgmt-and-retrieval-when-ipv6-is-disabled-for-pvaccess) |
| Appliance defects | M5 | Read the limit of the reports by one rule | Milestone | Complete | No | | Every report that takes `limit` answers HTTP 400 with the reason for a value that is not an integer of at least 1 and applies a valid value, the scripting page names the rule, and a test of the default suite drives each report with `abc`, an empty value, `0`, `-1`, `2147483648` and a valid value; [detail](#m5---read-the-limit-of-the-reports-by-one-rule) |
| Appliance defects | M32 | Return every PV of a pvAccess request for several PVs when the stream of a PV holds one event | Milestone | Complete | No |  | A pvAccess request for several PVs returns the sample of each PV whose stream holds one event, as `getDataForPVs` does, also when that PV is not the last of the request; PVs with several events return each of their samples once; a test in the default suite drives the real `PvaGetPVData` action over a real store and fails on the code before the change; the default suite passes; [detail](#m32---return-every-pv-of-a-pvaccess-request-for-several-pvs-when-the-stream-of-a-pv-holds-one-event) |
| Appliance defects | M33 | Keep an HTTP retrieval answer that is complete when a later check fails | Milestone | Complete | No |  | An HTTP retrieval whose answer the servlet has written completely ends normally even when the memory pressure is found after the last byte, and the memory pressure found while the answer is written, or a cancellation, still ends the request as failed; a test in the default suite drives the real `DataRetrievalServlet` and fails on the code before the change; the default suite passes; [detail](#m33---keep-an-http-retrieval-answer-that-is-complete-when-a-later-check-fails) |
| Scripts and checks | M21 | Find the cause of the timeout of PVAccessMetadataTest | Milestone | Complete | No | | The cause of the timeout of the scan tests of `PVAccessMetadataTest`, which failed once on the JDK 21 job and once on the Debian 13 job, is named from the test and its wait, and the test is changed so that it does not time out on a loaded host, or the failure is recorded as not reproduced with the runs that were made; [detail](#m21---find-the-cause-of-the-timeout-of-pvaccessmetadatatest) |
| Appliance defects | M6 | Refuse a raw retrieval of large arrays before it exhausts the retrieval heap | Milestone | Complete | No | M21, M32, M33 | A raw request for an array PV whose declared size of one event exceeds the request budget, a request of one frame included, is refused with its reason before an event is read (HTTP 400 from `getData` in every format and from `getDataForPVs`, the same reason from the pvAccess action), and the retrieval keeps answering other requests; with the shipped settings the requests that ran out of memory in the measurement of 2026-12-11 are refused and those that were answered are answered, and inside Tomcat the frame of 5,529,600 INT elements is refused at a retrieval heap of 440 MB and no request that passes admission runs out of memory at 480 MB; a test in the default suite drives the real servlet and the real pvAccess action under limits that the declared size exceeds and fails on the code before the change; the default suite passes; [detail](#m6---refuse-a-raw-retrieval-of-large-arrays-before-it-exhausts-the-retrieval-heap) |
| Appliance defects | M34 | Read cached post-processor files without losing data | Milestone | Complete | No |  | A retrieval with an operator answers the same data whether or not the store holds cached post-processor files: every operator is computed from the raw files, and the ETL writes no cached file; the two defects reported on 2026-12-13, confirmed on this fork on 2026-12-14, are fixed; [detail](#m34---read-cached-post-processor-files-without-losing-data) |
| Appliance defects | M36 | Write a value that is not a number as the same string in every JSON answer | Milestone | Complete | No |  | Every JSON answer of the appliance that carries a sample value (`getData.json`, `getDataForPVs.json`, `qw`, `jplot`, `getDataAtTime` of retrieval and of the engine) writes NaN, positive and negative infinity as the strings `"NaN"`, `"Infinity"` and `"-Infinity"`, for a scalar, each element of a waveform and each field of a structure, and a strict JSON parser accepts it; the pages and the sample script of this repository that read these answers handle the strings; the book states it; [detail](#m36---write-a-value-that-is-not-a-number-as-the-same-string-in-every-json-answer) |
| Scripts and checks | M31 | Use the build of the present commit when target holds more than one build | Milestone | Complete | No |  | `scripts/ui-appliance.sh` and `scripts/release-verification/check-type-change.sh` select their WARs by one rule, kept in one script: a folder of one build gives that build, a folder of several gives the latest build day of the present commit for which all four WARs exist, and a folder without one stops with a message that names the folder and the commit; a test of the rule fails on the code before the change; [detail](#m31---use-the-build-of-the-present-commit-when-target-holds-more-than-one-build) |
| Appliance defects | M37 | Answer the last sample before a range as a point of its own from every operator | Milestone | Complete | No |  | Every operator of the registry, through `getData` and the pvAccess action, answers a range that starts at a time without a sample with the last sample before the range as its first point, at the time of that sample and with the value that the operator answers for that sample alone, and a range that starts at a sample with no sample before it, whatever the partitions of the store and wherever the start lies in a bin; the bins of the range take only the samples of the range, also with a failover store, with `MergeDedupStoragePlugin` and for each of several ranges in one request; [detail](#m37---answer-the-last-sample-before-a-range-as-a-point-of-its-own-from-every-operator) |
| Scripts and checks | M38 | Fail the checks when a shipped JavaScript module does not parse | Milestone | Complete | No |  | A check run by the Maven workflow parses every JavaScript file that the web applications serve, as the page loads it, and fails on one that does not parse or whose imports do not resolve, and a scratch change that breaks one file makes it fail; [detail](#m38---fail-the-checks-when-a-shipped-javascript-module-does-not-parse) |
| Appliance defects | M39 | Summarize a waveform as a waveform or say that an operator uses its first element | Milestone | Complete | No |  | The book states for each operator what it answers for an array PV of double values, and a test in the default suite holds each operator to that statement through `getData.json` and the pvAccess action; [detail](#m39---summarize-a-waveform-as-a-waveform-or-say-that-an-operator-uses-its-first-element) |
| Appliance defects | M40 | Answer optimized through the pvAccess action as getData.json does | Milestone | Complete | No |  | The pvAccess action answers `optimized` and its variants with the same statistics for each bin as `getData.json`, whatever the partitions of the store, and a test fails on the code before commit 9da7a44f, which removed the defect; [detail](#m40---answer-optimized-through-the-pvaccess-action-as-getdatajson-does) |
| Verification | M7 | Verify the handling of several aliases of one record in storage, management and retrieval | Milestone | Complete | No |  | A table, measured on a local appliance and a soft IOC whose record has two aliases, states what the appliance does on each path of archiving, retrieval, management and restart for the real name and for each alias, with every difference from the expected behavior classified as a defect, a documentation gap or intended behavior; [detail](#m7---verify-the-handling-of-several-aliases-of-one-record-in-storage-management-and-retrieval) |
| Scripts and checks | M8 | Verify the proxy to an external Archiver Appliance | Milestone | Complete | No |  | An integration test on two appliances registers the second as an external `ARCHAPPL_PBRAW` server of the first and observes, through the first, the data, the name match and the value at a time of a PV archived only on the second; [detail](#m8---verify-the-proxy-to-an-external-archiver-appliance) |
| Scripts and checks | M9 | Mail delivery for the alert checks | Milestone | Complete | No |  | Mail delivery is available to the on-demand alert checks of M37 (previous document, commit bfb0dc71) as an option, sent by `curl` from the Bash checks, with a defined configuration, timeout and failure contract, and is verified against a real SMTP endpoint; `emailHandler.py` is removed and the scripting page documents the option; [detail](#m9---mail-delivery-for-the-alert-checks) |
| Interface analyzer | M10 | Show each selected signal in its own small canvas in a grid | Milestone | Complete | No | D6 | The Trend of the Analyzer offers, beside the overlaid plot, a grid of small independent canvases, one for each selected signal (the owner's example is nine signals in three rows of three), that shows how each signal progresses over the shared time range, with its option in the address and in the book; [detail](#m10---show-each-selected-signal-in-its-own-small-canvas-in-a-grid) |
| Appliance defects | M11 | Archive an array PV of millions of elements within the engine heap | Milestone | Complete | No |  | The engine builds the archived event of every numeric array type (byte, short, int, enum, float, double; Channel Access and PV Access) with no object for each element and no protobuf list, wire-identical to the one built before, and parses no such event between its reception and its write into the file; a test in the default suite on an integer waveform of 5,529,600 elements whose every byte is escaped shows at most 12 allocated bytes an element and a constant of 4096, which the code before the change exceeds; a local appliance whose engine has a heap of 256 MB archives a waveform of 5,529,600 elements of a soft IOC; the default suite passes; [detail](#m11---archive-an-array-pv-of-millions-of-elements-within-the-engine-heap) |
| Scripts and checks | M12 | Modernize the retained state-changing sample scripts | Milestone | Complete | No |  | Each of the six retained scripts that change appliance state is a Bash script with a defined input, response, timeout and failure contract, keeps its recorded procedure, and passes real-entry-point verification against the appliance beside its original; `addPostProcessingOperator.py`, which adds a store setting that the appliance no longer uses, is removed; the scripting page documents each; [detail](#m12---modernize-the-retained-state-changing-sample-scripts) |
| Interface console | M13 | Appliance status as PVA PVs | Milestone | Complete | No |  | The mgmt PVA server of the appliance publishes its status measures as PVA PVs every 60 s, an operator archives them through `pva://`, the viewer plots them and draws selected signals as stacked areas, a component that does not answer shows as severity INVALID, and the Samples lost totals of the Operations page count every channel; [detail](#m13---appliance-status-as-pva-pvs) |
| Retrieval protection | M14 | Measure the thread and valve limits and the remaining qualification cells of the retrieval protection | Milestone | Not started | Yes | D3 | A measured table of busy threads, response times, memory decisions and valve refusals against concurrency under combined console and retrieval load, at 512 MiB and 2 GiB and under two `maxThreads` values; the valve default recorded with the rule that produced it in the register, the book and `TESTING.md`, with a test that runs at that default; each unmeasured qualification cell measured or recorded as not measured with the reason; issue #58; [detail](#m14---measure-the-thread-and-valve-limits-and-the-remaining-qualification-cells-of-the-retrieval-protection) |
| Configuration | M15 | Study dynamic configuration reload and immediate API application | Milestone | Not started | Yes |  | A recommendation, supported by code references and by measurement on the real configuration and acquisition paths, classifies each configuration setting as dynamically applicable, requiring Channel Access context recreation or requiring a restart, compares 60-second polling with explicit API application, and states its unsupported cases and the behavior that remains unverified; issue #68; [detail](#m15---study-dynamic-configuration-reload-and-immediate-api-application) |
| Appliance defects | M16 | Decide the limits on the array PVs that the engine archives | Milestone | Open | No | M11 | The owner decides, with the measurements of M11, which of a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once is worked, and the row then gets its scope, criteria and plan |
| Tracking | G1 | Ansible tools ready for the integrated 24-hour campaign | External gate | Open | No |  | ansible-provision supplies real-path readiness evidence for the corrected tools required by M17; [detail](#g1---ansible-tools-ready-for-the-integrated-24-hour-campaign) |
| Verification | M17 | Integrated 24-hour ETL, journal and sample-buffer verification | Milestone | Blocked | No | G1 | Separate corrected-build campaign after four-hour acceptance and required Ansible tool readiness; independent product results; [detail](#m17---integrated-24-hour-etl-journal-and-sample-buffer-verification) |
| Appliance defects | M18 | Archiving continues across a change of the record | Milestone | Deferred | No | D2 | The engine detects a change of the archived record (type, rate, unit, precision or limits) on its own and goes on storing the signal under the new condition from the instant of the change, with the earlier samples readable as they were stored; deferred to the next major release by D2; the GitHub issue that holds the direction is filed; [detail](#m18---archiving-continues-across-a-change-of-the-record) |
| Verification | M19 | Verify signal storage and important-signal delivery under client overload | Milestone | Deferred | No |  | Long-term plan, deferred on 2026-10-22: verify signal storage first, important-signal storage and delivery second, and client request handling last; issue #55; [detail](#m19---verify-signal-storage-and-important-signal-delivery-under-client-overload) |
| Release Ghost | M20 | Release Ghost | Milestone | Not started | No | M7, M8, M9, M10, M12, M13, M14, M15, M17, M18, M19, G1, D5, D8, D12 | Release Ghost is the long-term release: release 2026-11 is Complete, the rows that leave release Ahsoka or stay outside it are Complete, and the owner has set its version, branch and tests; [detail](#m20---release-ghost) |
| Platform | M25 | Move the appliance to Tomcat 11 | Milestone | Deferred | No | D14 | The build compiles against the servlet API of Tomcat 11 with no `javax.servlet` import left, and the default suite and the integration profile pass on Tomcat 11; deferred to release 2027-02 or 2027-03 by D14; [detail](#m25---move-the-appliance-to-tomcat-11) |
| Platform | M29 | Redesign the startup coordination of the four web applications | Milestone | Not started | No | M25 | A comparison of an outside order, a shared cluster state and a readiness state for the startup of the four web applications is recorded and the owner has chosen one; the chosen way replaces the HTTP startup handshake (`webAppReady`, `/postStartup`, the 20 s polling), every startup wait has a timeout, and the default suite and the integration profile pass on Tomcat 11; [detail](#m29---redesign-the-startup-coordination-of-the-four-web-applications) |
| Interface console | M48 | Check the dropped totals and the stacked chart limits on real pages | Milestone | Complete | No | | Four things that the status PV work recorded as not verified on a page each hold a browser check on a real appliance that passes and that a mutated copy fails: the totals of dropped samples on the System and Operations pages with more than 1000 PVs, a fixed range of a unit and a scale that is not linear in a stacked drawing, the card of the chart options, and a stacked drawing of means; [detail](#m48---check-the-dropped-totals-and-the-stacked-chart-limits-on-real-pages) |
| Interface console | M49 | Record missing evidence as Incomplete in the stacked-trend driver | Milestone | Complete | No | | `scripts/ui-contracts/regress/stacked-trend/driver.cjs` records a check as Incomplete when it cannot read what it compares and as Failed only for a difference it saw, as `limits.cjs` and `dropped-pages/driver.cjs` do; its checks pass on the unchanged tree, and each of the 26 rows of its mutation table fails as named on the changed driver; [detail](#m49---record-missing-evidence-as-incomplete-in-the-stacked-trend-driver) |
| Interface console | M50 | Check the readouts of a stacked chart on a real page | Milestone | Complete | No | | The tooltip, the legend values, the cursor table, the Y projection and the statistics of a stacked chart each hold a browser check on a real appliance that reads the own value of each signal and not the sum, a mutated copy fails each, and the book names the statistics among those readouts; [detail](#m50---check-the-readouts-of-a-stacked-chart-on-a-real-page) |
| Interface console | M51 | Check the status PVs with each store on its own file system and with a stopped engine and retrieval | Milestone | Complete | No | | The system checks of the status PVs read the store PVs on an appliance whose three stores lie on three file systems of different sizes, each store against its own, and read the severity INVALID with the engine stopped and with the retrieval stopped, on the measures of that component and on no other; a mutated copy fails each; [detail](#m51---check-the-status-pvs-with-each-store-on-its-own-file-system-and-with-a-stopped-engine-and-retrieval) |
| Interface console | M52 | Check the link names of the Operations page with a prefix outside a PV name | Milestone | Not started | Yes | | On an appliance whose status PV prefix holds a character that a PV name cannot hold, the History link of the Operations page names the PVs that the appliance publishes, read in a browser, and a mutated copy fails the check; [detail](#m52---check-the-link-names-of-the-operations-page-with-a-prefix-outside-a-pv-name) |
| Interface console | M53 | Check the stacked layers of a broken series on a real page | Milestone | Not started | Yes | | A stacked drawing of a history with a lost connection, with a gap and with two samples at one time holds a browser check on a real appliance whose layers stand as the decisions of M13 say, and a mutated copy fails it; [detail](#m53---check-the-stacked-layers-of-a-broken-series-on-a-real-page) |
| Interface console | M54 | Make the status PVs an appliance serves readable as a list | Milestone | Not started | Yes | | A client outside the appliance reads which PVs the management PVA server serves under the status prefix, and a system check finds exactly the measures of the table and no other PV; [detail](#m54---make-the-status-pvs-an-appliance-serves-readable-as-a-list) |
| Appliance defects | M55 | Keep every acknowledged change of a PV over a restart | Milestone | Complete | No | | A change of the configuration of a PV that the management answers with `ok` is in the database, a write that cannot be made is answered or reported as a failure, and a normal stop loses no change; [detail](#m55---keep-every-acknowledged-change-of-a-pv-over-a-restart) |
| Tests | M56 | Make three failover tests independent of the date | Milestone | Complete | No | | `FailoverETLTest`, `FailoverRetrievalTest` and `MergeDataFromExternalStoreTest` read the whole month they generate on any date, and pass on a date on which they fail today; nothing under `src/main` changes; [detail](#m56---make-three-failover-tests-independent-of-the-date) |
| Appliance defects | M57 | Keep a pause that meets a metadata update of the engine | Milestone | Not started | Yes | | A pause, a resume, a change of the sampling or a removal of a PV holds when the engine changes the metadata of the PV at the same moment, and a check that places the one between the read and the write of the other fails on the present code; [detail](#m57---keep-a-pause-that-meets-a-metadata-update-of-the-engine) |
| Tests | M58 | Make the memory pressure test try again when its condition is not reached | Milestone | Not started | Yes | | The two snapshot cases of `RetrievalWorkerPressureNetworkTest` tell a condition that was not reached from a fault of the product, try again within a fixed number of attempts, and pass 16 runs in a row on the present code, and `RetrievalAdmissionNetworkTest` does not fail on a request of a given up attempt that memory pressure ends; [detail](#m58---make-the-memory-pressure-test-try-again-when-its-condition-is-not-reached) |
| Scripts and checks | M59 | Return the result of the tests from run-integration.sh | Milestone | Not started | Yes | | `run-integration.sh` exits with the status of Maven, so that a failed test, a log that cannot be written and a tool that is missing are not reported as 0; [detail](#m59---return-the-result-of-the-tests-from-run-integrationsh) |

### Decisions

| ID | Decision | Decision Date |
| --- | --- | --- |
| D1 | The console checks run against one soft IOC and one local appliance. The IOC is the `consolechart` IOC of `ioc-runner` (local mode), started from `src/resources/test/st.cmd`, which loads `ConsoleChartPVs.db` and one record-change database chosen by the `RECORD_CHANGE` macro; a check that needs another record set switches the macro in the IOC configuration and restarts that IOC, and does not start a second one. The appliance is the kept local appliance (port base 27665); a check that needs another archiver state uses it, and does not start a second one. The procedure of this IOC is written into the book as M75 (previous document, commit bfb0dc71), in stage 1 of D43 (previous document, commit bfb0dc71) after M73 (previous document, commit bfb0dc71), so that it records the commands the M73 (previous document, commit bfb0dc71) checks ran. D20 (previous document, commit bfb0dc71) is unchanged: the Java test fixtures keep launching softIocPVX directly. | 2026-10-17 |
| D2 | The role of the archiver is to keep the signal without a gap: when the archived record changes, the archiver detects it and goes on storing under the new condition, with the earlier samples readable as they were stored. That is M18, deferred to the next major release, and one GitHub issue holds the direction. In this release the engine does only this much (M77 (previous document, commit bfb0dc71)): it writes to its log that the record is changing, naming the PV and the change, and it pauses what can be paused, which is a PV whose type changed; the other reactions stay as M73 (previous document, commit bfb0dc71) observed them. M77 (previous document, commit bfb0dc71) runs in stage 1 of D43 (previous document, commit bfb0dc71) after M75 (previous document, commit bfb0dc71). | 2026-10-17 |
| D3 | The retrieval memory protection keeps its shipped defaults (budget 0.20, admission 0.50, pressure 0.60, allocation floor 0.01, a check every 1024 events, a collection request at most every 100 ms) and the valve defaults (concurrency 100, stuck 600 s, interrupt 900 s); the connector `maxThreads` stays at Tomcat's default in the deployment template and at 40 in the development launcher. The valve concurrency is recorded as not derived from a load measurement, and the book states that a valve above `maxThreads` never refuses. The T7 and T8 results of M85 (previous document, commit bfb0dc71) are accepted as final within their recorded scope: on every measured configuration (HTTP and PVAccess; 512 MiB, 2 GiB and 4 GiB under G1; fill-operator pressure under Parallel and ZGC at 512 MiB) abnormal or excessive requests were refused or stopped, no run produced an OutOfMemoryError or a JVM exit, and recovery followed. The measurement of the thread and valve limits under combined load and the unmeasured qualification cells (Serial collector; Parallel and ZGC at 2 GiB and 4 GiB; pressure after commit; overshoot and headroom at the defaults; summary-pair admission at larger heaps) move to M14 / issue #58. The product question behind issue #56, the midpoint stamp of a summary bin against the request-end filter, moves to M10 (previous document, commit 2fe32046) / issue #59. | 2026-10-24 |
| D4 | M19, M17 and G1 are not part of release Ahsoka. M19 states the higher-level requirement that the appliance keeps storing the signal first, under any client load; the work on the sample buffer, which M30 (previous document, commit 2fe32046) does for the policies in release Ahsoka and M18 does for the buffer after it, implements one part of that requirement and measures a part of what M19 would verify, but M19 stays a long-term plan. M17 is the 24-hour campaign that waits for G1. | 2026-10-31 |
| D5 | Release Ghost is the long-term release, held as a row of this register (the owner chose this on 2026-11-02 instead of a canonical document of its own). M14, M18, M12, M9, M8, M19, M17, M15 and G1 are part of it and not of release Ahsoka. M7 and M5, which D15 (previous document, commit 2fe32046) named for release Ahsoka, leave release Ahsoka; D15 (previous document, commit 2fe32046) holds for the other rows it names. M17, which waits for G1, goes with it and stays outside release Ahsoka as D4 left it. A 24-hour run of the form of D11 (previous document, commit 2fe32046) is run before release Ahsoka on a bundle built from the version commit, which the owner decided on 2026-11-02; the plan of M21 (previous document, commit 2fe32046) contains it as Release Verification 15. | 2026-11-02 |
| D6 | The owner asked on 2026-11-07 for a view of the Analyzer that shows each selected signal in its own small canvas in a grid, for example nine signals in three rows of three, as an option beside the overlaid plot, which is the only view now (Split by unit stacks one panel for each unit, so signals of one unit still overlay). The owner decided that it is worked after M5 (previous document, commit 2fe32046), which ends the Analyzer, and recorded it as the row M10; it is not part of release Ahsoka, and the release that carries it is not set. | 2026-11-07 |
| D7 | The rows M6 (issue #81), M11 (issue #82) and M16, which concern arrays of millions of elements, are not part of release Ahsoka, and the release that carries them is not set. Release Ahsoka states the limit in its book instead: `docs/book/src/retrieval.md` says that the Image tab is not complete for arrays of that size, that the engine ran out of memory while it archived them with a heap of 256 MB, that a raw retrieval of one frame of 5,529,600 elements ran out of memory with a retrieval heap of 384 MB and was answered with 512 MB, and that a raw request of a few such events passes the three memory checks. | 2026-11-16 |
| D8 | The rows M13, M10 and M7 are part of release Ghost, in addition to the rows of D5. D15 (previous document, commit 2fe32046) left M13 outside release Ahsoka, D6 left the release of M10 open, and no release carried M7. | 2026-11-16 |
| D9 | Release names have two forms: a named release (Ahsoka, Ghost) is a major line of work, and a dated release (the year and the month, such as 2026-10 and 2026-11) is a production release made of the fixes that follow it. The tag of a release is named after the release. | 2026-11-28 |
| D10 | Release 2026-11 does not carry the fix of the defect of M4. Until that fix, an appliance that disables IPv6 for pvAccess gives the mgmt and retrieval JVMs a server address list without IPv6 entries (`EPICS_PVAS_INTF_ADDR_LIST`, for example `0.0.0.0 224.0.0.128,1@127.0.0.1`); the setting is made in the environment repository (jeonghanlee/epicsarchiverap-env), which installs the appliance. M4 is worked on master after release 2026-11 (D12), with an issue of its own. | 2026-12-04 |
| D11 | Release 2026-11 keeps the manual as the merge commit holds it, with two known gaps: the landing page `docs/book/src/index.md` lists 17 of the 19 chapters that `SUMMARY.md` lists besides itself (it lacks `epics-variables.md` and `search-port.md`), and `install-bundle.md` reads "step 9 and 10" where it means steps 9 and 10. A change under `docs/book/src` after the merge starts a Pages run and makes the published manual differ from the tag 2026-11, which Release Verification 16 compares. M2 is worked on master after release 2026-11 (D12). | 2026-12-06 |
| D12 | Release 2026-11 is Complete (annotated tag 2026-11, object 4c7d29c0cfa912986be8eb8f25c1c8bf475a84df, on the merge commit 0f6d1ccaf756d2364142134bc539d0109a3cbfa1). This document is the reset of `docs/milestone-2026-11.md` at commit 2aecc361: the rows that were Complete leave it, and the other rows carry new IDs in the order in which the owner works them, from the easiest. The owner works these rows on master one at a time, and release Ghost (M20) starts when most of them are Complete or retired. | 2026-12-07 |
| D13 | The JDK 25 job of the Maven workflow stays informational as commit 99ec67bc added it. Its results are not read under a register row; a failure shows in the job of the run. The row that held this reading is retired. | 2026-12-07 |
| D14 | The move of the appliance to Tomcat 11 (M25) is made in release 2027-02 or release 2027-03, before the support of Tomcat 9.0 ends on 2027-03-31. Until then M25 is Deferred and the build stays on Tomcat 9. | 2026-12-07 |
| D15 | The next release, at the earliest 2026-12 and at the latest 2027-01, carries Tomcat 9.0.124 (M26), and the move is worked now, before the other rows. | 2026-12-07 |

### Assignment History

| Work Identity | From Canonical | To Canonical | Target Commit | Authority Moved At |
| --- | --- | --- | --- | --- |
| 2aecc361 / M21 | this document, `## Backlog` | this document, `## Milestone` | this synchronization commit | this synchronization commit |
| 2aecc361 / M31 | this document, `## Backlog` | this document, `## Milestone` | this synchronization commit | this synchronization commit |

### Milestone Details

#### M1 - Make FileEventStreamSearchTest fail when a search throws

Origin: 2aecc361 / M1
Identity History: none
GitHub Issue: #84 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/84)
Status: Complete

##### Summary

`FileEventStreamSearchTest.seekAndCheck` wraps its whole body in `catch (Exception ex)` that only logs the exception, so every exception other than an assertion failure is swallowed and the test passes. With the test storage folder `target/test-storage/mts` absent, each of the 15,000 searches of `testSeekToTime` throws `FileNotFoundException`, every one is swallowed, and the test reports success in under a second instead of about five seconds, having checked nothing. The catch has been in the test since the import of the project history in 2015 and survived the JUnit 5 conversion; `Assertions.fail` throws an `AssertionFailedError`, which is an `Error` and so leaves the catch, while every `Exception` is caught. The sample file of the test is written by a method that catches `IOException` and logs it, and the test does not create the folder itself, as the sibling line stream tests do in `@BeforeEach`.

##### Scope

- Let a search that throws fail the test, with a message that names the number that was searched.
- Create the storage folder in the test and let a failure to write the sample file fail the test.

Out of scope: the other tests of the PB search family, which do not swallow exceptions.

##### Completion Criteria

- A search that throws an exception fails the test and the message names the number that was searched.
- The test does not pass when its sample file cannot be written.

##### Dependencies And Decisions

- none

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-07, the owner's go-ahead to start this row with the plan as written here
Implementation Authorization: 2026-12-07, for this plan; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: none

1. Remove the catch of `Exception` in `seekAndCheck`, or rethrow with the searched number in the message.
2. Create the storage folder in `@BeforeEach` and fail the test when the sample file cannot be written.
3. Run the test with the folder and with an unwritable folder, then the full build.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | `./mvnw -B -ntp -Dtest=FileEventStreamSearchTest test` on the fixed tree; the test reports its 15,000 searches and runs for about five seconds | JDK 21, Linux | Pass, with the searches checked and a duration of about five seconds |
| T2 | Unit | the same command with the storage folder not writable: the real test, with no change of its code | JDK 21, Linux | The test fails with a message that names the cause |
| T3 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-07, before the commit | JDK 21, Linux | Pass | `./mvnw -B -ntp -o -Dtest=FileEventStreamSearchTest test`: 1 test, 0 failures, 5.238 s. With the search path of the test temporarily pointed at `.absent` it failed with `Exception when searching for -1000: java.io.IOException: Exception searching in input stream`; the change was reverted and the diff was clean |
| T2 | 2026-12-07, before the commit | JDK 21, Linux | Pass | With `target/test-storage/mts` set to mode 555 the test failed in setUp with `FileNotFoundException ... (Permission denied)`; the mode was restored to 755 |
| T3 | 2026-12-07 | JDK 21; GitHub Actions | Pass after one rerun | Local `./mvnw -B -ntp clean verify` from 09:00:25Z to 09:20:35Z: BUILD SUCCESS, 1266 tests, 0 failures, 0 errors, 0 skipped. Maven workflow run 47873762772 on commit 979017d2 (code commit 9ca63922): the first attempt failed the JDK 21 job in `PVAccessMetadataTest.scanRetainsMetadataUntilAValueIsStored` (timed out waiting for a PVA update, 1 of 1266 tests, a test that this row does not change) while the Debian 13 and Rocky Linux 8.10 jobs passed; the rerun of the failed job finished at 2026-12-07T19:13:33Z and all three jobs passed. Recheck: `gh run view 47873762772 --json jobs` |

##### Closure Evidence

- Landing, observed 2026-12-07T22:48Z after `git fetch origin`: `origin/master` and the local `master` both stand at 184905eb, and `origin/master` contains the code commit 9ca63922 and the register commits 979017d2 and 184905eb. Recheck: `git branch -r --contains 9ca63922`.
- Maven workflow run 47905275181 (`workflow_dispatch` on 184905eb), completed 2026-12-07T20:21:39Z: the JDK 21, Debian 13 and Rocky Linux 8.10 jobs passed, and so did the informational JDK 25 job. Recheck: `gh run view 47905275181 --json jobs`.
- Issue #84 observed closed at 2026-12-07T22:39:57Z with reason completed, after a closing comment that names 9ca63922. The commits carried `Refs`, so the push did not close the issue; a separate `gh issue close` did. Recheck: `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/84 --jq .state`.

##### GitHub Projection

Title: FileEventStreamSearchTest passes without checking anything when an exception is thrown
Labels: bug
GitHub Milestone: none
Observed State: closed
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-07 22:40 UTC with `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/84`

#### M2 - Complete the landing page of the manual and the step reference of the bundle install

Origin: 2aecc361 / M2
Identity History: none
GitHub Issue: #92 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/92)
Status: Complete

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

- D11 (Decision Date 2026-12-06): release 2026-11 keeps the manual as the merge commit holds it; this row is worked on master after release 2026-11 (D12).

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-07, the owner's go-ahead to the next row, with step 2 as written here
Implementation Authorization: 2026-12-07, for this plan; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the plan as it read when it was a draft, whose step 2 named the branch of a release

1. Add the two entries to `index.md` and correct the sentence of `install-bundle.md`. Closes with T1.
2. Commit on master, push, and read the Pages workflow run on that commit. Closes with T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Manual | the Pages workflow on the commit: the steps "Build the book" and "Check book links"; and a comparison of the links of `SUMMARY.md` with the links of `index.md` | GitHub Actions | the build and the link check succeed, and the comparison lists no chapter missing from `index.md` |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-07T17:02:45Z | GitHub Actions | Pass | Pages workflow run 47873762952 on commit 979017d2: the steps "Build the book" and "Check book links" succeeded. The links of `SUMMARY.md` that `index.md` does not link are `index.md` itself only, and `install-bundle.md` holds no "step 9 and 10". Recheck: `gh run view 47873762952 --json jobs` |

##### Closure Evidence

- Landing, observed 2026-12-07T22:48Z after `git fetch origin`: `origin/master` and the local `master` both stand at 184905eb, and `origin/master` contains the change commit 325fb308 and the register commit 979017d2. Recheck: `git branch -r --contains 325fb308`.
- Issue #92 observed closed at 2026-12-07T22:39:59Z with reason completed, after a closing comment that names 325fb308. The commits carried `Refs`, so the push did not close the issue; a separate `gh issue close` did. Recheck: `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/92 --jq .state`.

##### GitHub Projection

Title: Complete the landing page of the manual and the step reference of the bundle install
Labels: documentation
GitHub Milestone: none
Observed State: closed
Observed Labels: documentation
Observed Milestone: none
Last Compared: 2026-12-07 22:40 UTC with `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/92`

#### M26 - Move the build, the launcher and the manual to Tomcat 9.0.124

Origin: 2aecc361 / M26
Identity History: none
GitHub Issue: #95 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/95)
Status: Complete

##### Summary

The repository names Tomcat 9.0.122 in four places: `pom.xml` pins `tomcat-servlet-api` 9.0.122 (line 126), the development launcher `scripts/run-local-appliance.bash` downloads 9.0.122 when no Tomcat 9 is found (lines 5 and 54), and the manual installs 9.0.122 in `docs/book/src/install-bundle.md` (steps 1, 4, 5 and 6, and the note of step 9) and names it in `docs/book/src/developer.md` (line 115 at commit 3b21978a). `scripts/ui-static-checks.bash` requires the launcher and the two pages to name the version that `pom.xml` pins (lines 529 to 550), and one of its mutation cases names 9.0.122 in its expected message (line 634). On 2026-12-07 the highest Tomcat 9.0 on archive.apache.org and dlcdn.apache.org, and the highest `tomcat-servlet-api` on Maven Central, was 9.0.124; the support of Tomcat 9.0 ends on 2027-03-31. The owner decided that the next release, at the earliest 2026-12 and at the latest 2027-01, carries Tomcat 9.0.124, and that the move is worked now (D15).

##### Scope

- Change 9.0.122 to 9.0.124 in `pom.xml`, `scripts/run-local-appliance.bash`, `docs/book/src/install-bundle.md`, `docs/book/src/developer.md` and the expected message of `scripts/ui-static-checks.bash`.
- Make `scripts/release-verification/run-integration.sh` run the whole integration profile when no test class is named, with the test selection of the profile itself (no `-Dtest`), and stop before Maven starts when `$TOMCAT_HOME/conf_original` does not exist, which `TomcatSetup` requires (`src/test/org/epics/archiverappliance/TomcatSetup.java` line 463 at commit 3b21978a). A test class pattern such as `*` overrides the includes of the profile and runs the classes that `PvaTest` runs as a suite (`PvaSuiteTst*`) on their own, where they fail. Describe both in `scripts/release-verification/README.md`.

Out of scope: the records of earlier runs that name 9.0.122 (`docs/release-2026-11-precheck.md`, `docs/analyzer-mockup/canvas-verification.json`); the Tomcat that the environment repository (jeonghanlee/epicsarchiverap-env) installs, which is changed there; the move to Tomcat 11, which is M25.

##### Completion Criteria

- The five files name Tomcat 9.0.124, and no 9.0.122 is left outside the records of earlier runs.
- The download and checksum steps of `install-bundle.md`, run as written, print `apache-tomcat-9.0.124.tar.gz: OK`.
- The static checks and the default suite pass, and the integration profile passes on Tomcat 9.0.124.
- `run-integration.sh` with no test class runs the whole integration profile with the selection of the profile, and refuses to start when `conf_original` is missing.

##### Dependencies And Decisions

- D15 (Decision Date 2026-12-07): the next release carries Tomcat 9.0.124, and this row is worked before the other rows.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-08
Implementation Authorization: 2026-12-08
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-07, steps 1 to 3 without the change of `run-integration.sh`

1. Change the version in the five files of the Scope.
2. Run steps 4 to 6 of `install-bundle.md` for 9.0.124 in a scratch folder under `work/tmp/` (T1), and keep the unpacked Tomcat for T4.
3. In `run-integration.sh`, make the test class argument optional: when it is omitted, run `./mvnw -B -ntp -o test -P integration` with no `-Dtest`. Before Maven starts, exit with status 2 and a message naming the folder when `$TOMCAT_HOME/conf_original` does not exist. Update the usage lines of the script and `scripts/release-verification/README.md`.
4. Run the static checks and the default suite (T2, T3); neither reads `run-integration.sh`.
5. Run the refusal check (T5), copy `conf` of the Tomcat of T1 to `conf_original`, and run the whole integration profile through the changed script (T4).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Manual | steps 4 and 5 of `docs/book/src/install-bundle.md`, run as written | Linux, network access to archive.apache.org | The checksum step prints `apache-tomcat-9.0.124.tar.gz: OK` |
| T2 | Static | `bash scripts/ui-static-checks.bash` | Linux | Every check and every mutation case passes |
| T3 | Unit | `./mvnw -B -ntp clean verify` | JDK 21, Linux | The default suite passes |
| T4 | Integration | `unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE` with no test class, `TOMCAT_HOME` set to the Tomcat 9.0.124 of T1 with its `conf_original`, and `EPICS_BIN` and `PVXS_BIN` set to the base and PVXS 1.5.3 of one EPICS 7.0.10 tree, on an idle host | JDK 21, Linux | The log shows no `-Dtest`, `mvn exit 0` and every integration test passing |
| T5 | Manual | the same command with `TOMCAT_HOME` set to a Tomcat folder that has no `conf_original` | Linux | Exit status 2 and a message naming the missing folder, before Maven starts |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-08 06:54 UTC | Linux, archive.apache.org | Pass | `sha512sum -c apache-tomcat-9.0.124.tar.gz.sha512` printed `apache-tomcat-9.0.124.tar.gz: OK`; the unpacked `conf/server.xml` keeps the AJP connector commented out, as the note of step 9 says |
| T2 | 2026-12-08 06:54 UTC | Linux | Pass | `bash scripts/ui-static-checks.bash`: passed=566 failed=0, including the Tomcat version check and its mutation case |
| T3 | 2026-12-08 06:55 to 07:14 UTC | OpenJDK 21.0.13.1, Linux | Pass | `./mvnw -B -ntp clean verify`: Tests run 1266, Failures 0, Errors 0, Skipped 0; BUILD SUCCESS against `tomcat-servlet-api` 9.0.124 |
| T4 | 2026-12-09 02:16 to 06:06 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3, load average 2.7 at the start | Pass | `./mvnw -B -ntp -o test -P integration` (no `-Dtest`) at commit a6785b37, WARs `aa-20261209-a6785b37` built by `./mvnw -B -ntp -o package -DskipTests`: Tests run 178, Failures 0, Errors 0, Skipped 0; BUILD SUCCESS; `mvn exit 0` (`work/tmp/m26-t4-run4.log`, not tracked). The run of 2026-12-08 16:12 to 20:03 UTC at commit 3b21978a failed one test, `RetrievalAdmissionNetworkTest`, whose pair was refused by memory pressure before the admission window (M27) |
| T5 | 2026-12-08 16:12 UTC | Debian 13, Tomcat 9.0.124 without `conf_original` | Pass | exit status 2 with the message naming the missing `conf_original`; no log file was written, so Maven did not start |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 06:50 UTC with `git fetch` and `git branch -r --contains`: 97cb1618 (the five files of the version), 3f035e1c (`run-integration.sh` and its README), and a6785b37 (this register). T1 to T5 passed.
- Issue #95: body brought in line with the shipped scope, closing comment posted, and closed as completed; observed closed at 2026-12-09 07:12:57 UTC with `gh issue view 95` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/95` (state_reason completed).

##### GitHub Projection

Title: Move to Tomcat 9.0.124
Labels: enhancement
GitHub Milestone: none
Observed State: closed
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-09 07:12 UTC with `gh issue view 95`, updated 2026-12-09T07:12:58Z

#### M27 - Make RetrievalAdmissionNetworkTest place its pair again after a refusal by memory pressure

Origin: 2aecc361 / M27
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

`thirdRequestIsRefusedBetweenThresholdsAndRecoversAfterTwoComplete` of `RetrievalAdmissionNetworkTest` holds two accumulating requests (the pair) so that the collection usage of the old generation lies between the admission threshold (50 % of the heap) and the pressure threshold (60 %), and then checks that four probes are refused with "memory admission". The attempt loop (lines 166 to 211 at commit 3b21978a) corrects the length of the requests when a held pair lies outside the window, but it asserts that both requests of the pair answer HTTP 200 (line 185 at commit 3b21978a), so a pair refused by memory pressure fails the test at once. In T4 of M26 (2026-12-08, run log `work/tmp/m26-t4-run3.log`, evidence folder `target/memory-network/MemoryRequests-3fc07ac4-bcb1-4f2c-83bf-0369243c36c5/`, not tracked) the first attempt aimed at 55 % of a 512 MiB heap; a young collection of the appliance ended in an evacuation failure (`gc.log`, GC(43)) that left the failed regions with their garbage in the old generation, the collection usage rose to 351612424 bytes over the pressure threshold 322122547, `RetrievalMemoryProtection.check` refused the second request of the pair with "Retrieval memory pressure:" (`console.log` line 309), and `collectedUsage` did not collect again within its interval. The same test passed on the same Tomcat in the run before. The window was not reached, so the condition under test was not established; the refusal is not a result of the admission scenario. The console check at the end of the test (lines 270 to 273 at commit 3b21978a) reads the whole console, so a pressure message of an attempt that was given up would fail a later accepted attempt.

##### Scope

- In the attempt loop, a request of the pair that answers HTTP 503 with a body that names "Retrieval memory pressure:" gives up the attempt: drain the other request of the pair, collect, and start the next attempt within `MAX_ATTEMPTS`. Any other status or body of the pair fails the test at once, as now.
- Write each attempt and the reason it was given up (window missed, or pressure refusal with its status and body) to `admission-outcomes.txt`.
- Apply the console check of lines 270 to 273 at commit 3b21978a to the console lines written after the accepted attempt started.

Out of scope: every check after the window is reached (probes, identical responses, recovery), which keeps failing at once; `RetrievalMemoryProtection` and its thresholds; `TARGET_FRACTION` and `MAX_ATTEMPTS`; the other memory network tests.

##### Completion Criteria

- A pair request refused by memory pressure before the window is reached starts the next attempt instead of failing the test; any other answer of the pair fails the test at once.
- No attempt is retried after the window is reached; every later check fails the test at once.
- When `MAX_ATTEMPTS` attempts do not reach the window, the test fails with its "Incomplete exposure" message.
- `admission-outcomes.txt` names every attempt and the reason each given-up attempt was given up.
- The console check counts only the lines written after the accepted attempt started.
- The class passes five runs through `run-integration.sh`.

##### Dependencies And Decisions

- Decision Date: 2026-12-08. The owner decided that the test verifies the admission scenario only once its condition is established: a refusal by memory pressure before the window is reached gives up the attempt; nothing after the window is retried.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-08
Implementation Authorization: 2026-12-08
Superseded Plan Artifacts: none

1. At the start of each attempt, record the number of console lines of the appliance.
2. In the pair loop, when a response is HTTP 503, read its body; when the body names "Retrieval memory pressure:", record the attempt as given up with the status and the body, drain the request of the pair that was admitted, collect, assert `attempt < MAX_ATTEMPTS` with the "Incomplete exposure" message, and start the next attempt with the same length. The length is kept because the refusal came from the state of the collection, not from the length; a pair that is admitted and misses the window is corrected as now. Any other status fails as `assertEquals(200, ...)` does now.
3. Apply the console check to the lines after the count recorded at the start of the accepted attempt.
4. Run the class five times through `run-integration.sh` (T1) and read `admission-outcomes.txt` of each run (T2).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE RetrievalAdmissionNetworkTest`, five runs, `TOMCAT_HOME` set to a Tomcat 9.0.124 with its `conf_original` | JDK 21, Linux | Each log shows `mvn exit 0` and the class passing |
| T2 | Manual | read `admission-outcomes.txt` in the evidence folder of each run of T1 | Linux | Every attempt is named; each given-up attempt names its reason; the accepted attempt ends with `result=passed` |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-09 01:52 to 01:56 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3, load average 6.5 to 8.7 at the starts | Pass | five runs of `run-integration.sh` with `RetrievalAdmissionNetworkTest`, commit 3b21978a with the uncommitted change of this row and of M26, WARs `aa-20261209-3b21978a` built by `./mvnw -B -ntp -o package -DskipTests`: each log shows `mvn exit 0` and Tests run 1, Failures 0, Errors 0 (`work/tmp/m27-t1-try2-run1.log` to `run5.log`, not tracked). An earlier set of five runs on 2026-12-09 01:51 UTC never reached the test, because the WARs carried the previous UTC day (M28) |
| T2 | 2026-12-09 01:57 UTC | Debian 13 | Pass | `admission-outcomes.txt` of the five runs of T1 names attempt 1 with `heldCollected` between 297388856 and 297533496 bytes, `attempt=1 accepted` and `result=passed`; no attempt was given up, so the path that gives up an attempt after a refusal by memory pressure did not run in these runs |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 06:50 UTC with `git fetch` and `git branch -r --contains`: 98ad21ff (the test) and a6785b37 (this register). T1 and T2 passed, and T4 of M26 passed with the changed test at a6785b37. No issue is linked.

##### GitHub Projection

Title: none
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M28 - Find the built WARs of the commit when the build day has passed

Origin: 2aecc361 / M28
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

`pom.xml` names the WARs `aa-${maven.build.timestamp}-${git.commit.id.abbrev}` (line 343), with the timestamp in the form `yyyyMMdd` (line 17); Maven takes that day in UTC when it starts. The integration tests receive the final name of their own Maven run as `archappl.final.name` (line 408) and look for `<final name>-<component>.war` in `archappl.war.dir`: `TomcatSetup.warFile` (`src/test/org/epics/archiverappliance/TomcatSetup.java` lines 433 to 441, used at line 458, at commit 3b21978a) and `RetrievalProtectedValveNetworkTest` (lines 56 and 57 at commit 3b21978a). When the WARs are built on one UTC day and the tests run in a later Maven run on the next UTC day, the tests look for WARs of the next day and every class that starts an appliance stops with "Cannot find the built WAR". On 2026-12-09 at 01:51 UTC (17:51 PST on 2026-12-08), five runs of T1 of M27 stopped this way 0.8 s after the start of the test, with the WARs `aa-20261208-3b21978a-*.war` in `target` (logs `work/tmp/m27-t1-run1.log` to `work/tmp/m27-t1-run5.log`, not tracked).

##### Scope

- Add to `TomcatSetup` one public method that returns the built WAR of a component: the WAR named by `archappl.final.name` when it exists; otherwise, among the WARs `<prefix>-<yyyyMMdd>-<commit>-<component>.war` of the same prefix and commit in `archappl.war.dir`, the latest day for which all four WARs exist; otherwise an `IOException` naming the folder, the final name and the commit. All four components come from one final name.
- Use that method in `TomcatSetup.setUpWebApps` and in `RetrievalProtectedValveNetworkTest`.

Out of scope: the final name in `pom.xml` and `src/assembly/release.xml`; the WARs of another commit; WARs rebuilt from a working tree that differs from the commit, which carry the same name as before.

##### Completion Criteria

- With the WARs of the final name present, the tests use them.
- With only WARs of an earlier day of the same commit present, the tests use the latest such day.
- With no WAR of the commit, the tests stop with a message naming the folder, the final name and the commit.
- `TomcatSetup` and `RetrievalProtectedValveNetworkTest` find the WARs by the same method.

##### Dependencies And Decisions

- none

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-08
Implementation Authorization: 2026-12-08
Superseded Plan Artifacts: none

1. Replace `TomcatSetup.warFile` by a public static method that resolves the final name once as the Scope says and returns the WAR of a component; update its Javadoc.
2. Call it from `setUpWebApps` and from `RetrievalProtectedValveNetworkTest` in place of their own file names.
3. Run T1 to T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `run-integration.sh LOG_FILE RetrievalProtectedValveNetworkTest` with the WARs of the day of the run present | JDK 21, Linux, Tomcat 9.0.124 | `mvn exit 0`; the class passes |
| T2 | Integration | the same command after the WARs of the day of the run are moved to a folder under `work/tmp/`, with only WARs of an earlier UTC day of the same commit left in `target`; the moved WARs are put back afterwards | JDK 21, Linux, Tomcat 9.0.124 | `mvn exit 0`; the class passes on the WARs of the earlier day |
| T3 | Integration | the same command with no WAR of the commit in `target` (all moved to a folder under `work/tmp/` and put back afterwards) | JDK 21, Linux, Tomcat 9.0.124 | The class stops with the message naming the folder, the final name and the commit |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-09 01:59 to 02:01 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3 | Pass | `run-integration.sh` with `RetrievalProtectedValveNetworkTest`, commit 3b21978a with the uncommitted change of this row, M26 and M27, WARs `aa-20261208-3b21978a` and `aa-20261209-3b21978a` in `target`: `mvn exit 0`, Tests run 3, Failures 0, Errors 0 (`work/tmp/m28-t1.log`, not tracked) |
| T2 | 2026-12-09 02:01 to 02:03 UTC | the same | Pass | the same command with the WARs `aa-20261209-3b21978a` moved to `work/trash/m28-wars-20261209-20261209T0200Z/` (the move hook of the workstation allows a move only into `work/trash/`): `mvn exit 0`, Tests run 3, Failures 0, Errors 0, and the log names "The WARs of aa-20261209-3b21978a do not exist; using the WARs of aa-20261208-3b21978a, the latest build day of commit 3b21978a" (`work/tmp/m28-t2.log`) |
| T3 | 2026-12-09 02:03 UTC | the same | Pass | the same command with no WAR in `target`: `mvn exit 1`, Tests run 3, Errors 3, each caused by "Cannot find the four built WARs of aa-20261209-3b21978a or of an earlier build day of commit 3b21978a in /data/gitsrc/epicsarchiverap-maven/target" (`work/tmp/m28-t3.log`); the eight WARs were copied back to `target` afterwards |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 06:50 UTC with `git fetch` and `git branch -r --contains`: 24130b42 (`TomcatSetup` and `RetrievalProtectedValveNetworkTest`) and a6785b37 (this register). T1 to T3 passed. No issue is linked.

##### GitHub Projection

Title: none
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M3 - Remove the retrieval valve test of ValveConcurrencyTest that RetrievalProtectedValveNetworkTest repeats

Origin: 2aecc361 / M3
Identity History: none
GitHub Issue: #85 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/85)
Status: Complete

##### Summary

`requestsAboveTheConcurrencyAreRefusedAtOnceAndALongRequestIsReported` of `ValveConcurrencyTest` starts the appliance with the stuck and interrupt thresholds of the valves at 1 s (the JVM properties `archappl.valve.stuckThresholdSeconds` and `archappl.valve.interruptThresholdSeconds`), and those thresholds are in force during the startup: the startup calls between the web applications are requests and pass the valves of `META-INF/context.xml`. With the host loaded by one busy loop for each of its 16 cores, 3 of 5 runs on 2026-11-26 failed, and in each of the three the `StuckThreadDetectionValve` of retrieval interrupted the request `/retrieval/bpl/postStartup` after about 1.8 s; retrieval never logged "Start complete for webapp RETRIEVAL", and mgmt still logged "All components in this appliance have started up", the log that `TomcatSetup.setUpWebApps` waits for (M24). In the two runs that passed no startup request was interrupted. The logs of these runs are local files (`work/valve-load-1.log` to `work/valve-load-5.log`, not tracked). The test then sends its requests to a retrieval application that answers HTTP 503 "Retrieval application has not started" and stays in that state, which is why a wait of 30 s for the application to start was not enough in 4 of 5 runs, and the test counts every 503 that does not name the deadline as a valve refusal, so `assertEquals(REQUESTS - CONCURRENCY, refused)` fails with five refusals instead of three. A second assumption also fails: a request ends either at the application deadline or at the interrupt of the valve, `Cancellation.reason()` checks the interrupt first, and the test counts only the deadline message as a stop; one of three runs without added load ended with one request of each kind. The application deadline is read once, when retrieval starts: the constructor of `RetrievalMemoryProtection` (line 159 at commit f9b5e8c0) takes the larger of the two thresholds from the JVM properties. The thresholds cannot be lowered after the startup: the JMX descriptor of `StuckThreadDetectionValve` in Tomcat 9.0.124 (`org/apache/catalina/valves/mbeans-descriptors.xml` in `catalina.jar`) exposes `threshold` and not `interruptThreadThreshold`, and setting `interruptThreadThreshold` through JMX failed with `AttributeNotFoundException` on 2026-12-08. The stuck threshold alone only reports a long request; the interrupt threshold interrupts it. The test carries the `integration` tag and does not run in the default CI job. Measured on 2026-12-08 with the stuck threshold at 1 s and the interrupt threshold at its default (logs `work/tmp/m3-measure.log` and `work/tmp/m3-measure-idle.log`, not tracked): the longest startup call took 2.78 s on the host loaded by one busy loop for each core (load average 22.9), and an admitted request of the test took 16.4 s and 19.2 s there and 4.9 s on a host without added load, so no interrupt threshold leaves a margin on both sides. The second test repeats `RetrievalProtectedValveNetworkTest`, which starts the appliance with the same concurrency of 2 and thresholds of 1 s, sends five retrieval requests, and requires three valve refusals and two stops at the deadline. The first test of the class, `managementRequestsAboveTheConcurrencyAreRefusedWhileRealSearchesRun`, is the only test that sends real requests above the concurrency to mgmt; it does not lower the thresholds.

##### Scope

- Remove `requestsAboveTheConcurrencyAreRefusedAtOnceAndALongRequestIsReported` from `ValveConcurrencyTest`, with the constants, helpers and imports that only it uses, and describe the first test in the class comment.

Out of scope: the first test of the class; `RetrievalProtectedValveNetworkTest`, `RetrievalFrontSnapshotDeadlineNetworkTest` and the other tests that start the appliance with thresholds of 1 s, whose startup carries the same risk on a loaded host; the startup defect of mgmt that the thresholds exposed, which is M24.

##### Completion Criteria

- `ValveConcurrencyTest` holds only its first test, and no constant, helper or import is left that nothing uses.
- The class passes one run on a host without added load and three runs on a host loaded by one busy loop for each core.

##### Dependencies And Decisions

- Decision Date: 2026-12-07. The owner decided that the test and the startup defect of mgmt are worked as two rows, this row and M24. This row does not wait for M24.
- Decision Date: 2026-12-08. The owner chose to lower the thresholds through JMX after the startup, so the second test checks the valve interrupt and not the application deadline, which other tests check.
- Decision Date: 2026-12-08. JMX cannot set `interruptThreadThreshold`, so the owner chose, in place of the decision above, to start the appliance with the stuck threshold at 1 s and a longer interrupt threshold. The test keeps checking the application deadline; a startup call that runs longer than N on a loaded host still fails the startup, so the risk of the startup is lowered, not removed.
- Decision Date: 2026-12-09. No interrupt threshold leaves a margin on both sides, and the second test repeats `RetrievalProtectedValveNetworkTest`; the owner decided, in place of the two decisions above, to remove the second test and to leave the risk of the startup under load to M24.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-09
Implementation Authorization: 2026-12-09
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-08, whose step 3 counted a stop by the interrupt together with a stop at the deadline; the plan accepted and authorized on 2026-12-08 that lowered the thresholds through JMX, whose step 1 found that JMX cannot set `interruptThreadThreshold`; the plan accepted and authorized on 2026-12-08 that raised the interrupt threshold, whose step 1 found no threshold with a margin on both sides

1. Restore `ValveConcurrencyTest` to the last commit, then remove the second test and every constant, helper and import that only it uses, and rewrite the class comment for the first test.
2. Compile the tests and run T1 and T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | the class `ValveConcurrencyTest` through `scripts/release-verification/run-integration.sh`, one run on a host without added load | JDK 21, Linux | `mvn exit 0`; Tests run 1, Failures 0, Errors 0 |
| T2 | Integration | the same command, three runs with the host loaded by one busy loop for each core | JDK 21, Linux | Every run shows `mvn exit 0` and Tests run 1, Failures 0, Errors 0 |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-09 10:15 to 10:16 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3, load average 1.2 at the start | Pass | `run-integration.sh` with `ValveConcurrencyTest`, commit f9b5e8c0 with the uncommitted change of this row: `mvn exit 0`, Tests run 1, Failures 0, Errors 0; three searches refused with 503 after 49 ms, two answered 200 after 5.09 s, recovery 200 (`work/tmp/m3-t1.log`, not tracked) |
| T2 | 2026-12-09 10:16 to 10:20 UTC | the same, with one busy loop on each of the 16 cores, load average 21.5 to 25.6 at the end of the runs | Pass | three runs of the same command: each `mvn exit 0`, Tests run 1, Failures 0, Errors 0; refusals after 98 to 225 ms, permitted searches answered 200 after 5.13 to 5.36 s, recovery 200 (`work/tmp/m3-t2-run1.log` to `m3-t2-run3.log`) |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 10:37 UTC with `git fetch` and `git branch -r --contains`: f7b4c253 (the test) and 12d63ed6 (this register). T1 and T2 passed.
- Issue #85: title and body brought in line with the removal, closing comment posted, and closed as completed; observed closed at 2026-12-09 10:37:16 UTC with `gh issue view 85` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/85` (state_reason completed).

##### GitHub Projection

Title: ValveConcurrencyTest repeats a retrieval valve test that fails on a loaded host
Labels: bug
GitHub Milestone: none
Observed State: closed
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-09 10:37 UTC with `gh issue view 85`, updated 2026-12-09T10:37:16Z

#### M24 - Record a component as started only when its post startup has completed

Origin: 2aecc361 / M24
Identity History: none
GitHub Issue: #97 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/97)
Status: Complete

##### Summary

A web application other than mgmt announces itself to mgmt with `/mgmt/bpl/webAppReady`. `WebappReady` then calls the `/postStartup` of that application with `GetUrlContent.checkURL` and records the application as started (`WebappReady.java:47-67`); `checkURL` ignores every failure of the call (`GetUrlContent.java:455-463`), so mgmt records the application as started whether or not its post startup completed. `DefaultConfigService.postStartup` moves the application to `POST_STARTUP_RUNNING` before its work and to `STARTUP_COMPLETE` only at its end (`DefaultConfigService.java:419`, `825`), and returns at once in any state other than `READY_TO_JOIN_APPLIANCE` (`DefaultConfigService.java:413-416`), so an application whose post startup was stopped never starts on a later attempt. When the last component is recorded, `MgmtRuntimeState.componentStartedUp` logs "All components in this appliance have started up" and starts the archive workflow (`MgmtRuntimeState.java:338-343`). In 3 of 5 runs of `ValveConcurrencyTest` on 2026-11-26, with the valve thresholds at 1 s on a loaded host, the `StuckThreadDetectionValve` of retrieval interrupted `/retrieval/bpl/postStartup`, retrieval never reached `STARTUP_COMPLETE`, and mgmt logged that all components had started up (M3).

##### Scope

- mgmt records a component as started only when the component reports `STARTUP_COMPLETE`.
- The post startup of etl, engine and retrieval runs on the startup executor of the component, not on the request thread of `/postStartup`, so a valve cannot interrupt it; `/postStartup` answers at once. A post startup that fails is not run again; the component stays out of `STARTUP_COMPLETE` and mgmt does not record it.

Out of scope: the test `ValveConcurrencyTest`, which is M3; the valve defaults, which D3 keeps; the startup calls between the web applications, which keep passing the valves of `META-INF/context.xml`.

##### Completion Criteria

- With the stuck and interrupt thresholds of the valves at 1 s on a loaded host, mgmt never logs that all components have started up while a component is not in `STARTUP_COMPLETE`.
- The post startup of a component is not interrupted by the valves of its web application, and a component whose post startup fails is not recorded as started.
- An integration test that starts the appliance with the thresholds at 1 s requires the post startup of etl, engine and retrieval to run on the startup executor of the component, and each of them to report `STARTUP_COMPLETE` when mgmt reports that all components have started up; it fails on the code before the change, where the post startup runs on a request thread, and the default suite passes.

##### Dependencies And Decisions

- Decision Date: 2026-12-07. The owner decided that this defect is worked as its own row, apart from the test of M3.
- Decision Date: 2026-12-09. The owner decided that a component whose post startup was stopped runs it again, and that the startup calls between the web applications keep passing the valves of `META-INF/context.xml`.
- Decision Date: 2026-12-09. A stopped post startup is not safe to run again: it can leave a Hazelcast client of the same name, a second shutdown hook, and the channel start of the engine or the lookup of etl already scheduled (`DefaultConfigService.postStartup`, lines 413 to 826 at commit af0e7d76). The owner decided, in place of running it again, to run the post startup on the startup executor of the component and to leave a failed post startup unrecorded; the startup coordination as a whole is redesigned after the move to Tomcat 11 (M29).
- Decision Date: 2026-12-09. With the code before the change, five runs on a loaded host all passed the check of `STARTUP_COMPLETE` (logs `work/tmp/m24-t1-before-1.log` to `-5.log`, not tracked): the valve interrupted a startup call once, a request thread of mgmt that was waiting on a socket, and no post startup was stopped. A timing reproduction is not reliable, so the owner decided that the test checks, from the console of the appliance, the thread on which each post startup runs, which differs on every run; this check belongs to the present handshake and is removed by M29.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-09
Implementation Authorization: 2026-12-09
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-09, whose step 1 found that a stopped post startup is not safe to run again; the plan accepted and authorized on 2026-12-09 whose T1 required the code before the change to fail by timing, which five runs did not show

1. In `BasicDispatcher.postStartup`, hand `ConfigService.postStartup` of etl, engine and retrieval to the startup executor of the component and answer at once; a failure is logged as now and leaves the component in `POST_STARTUP_RUNNING`.
2. In `WebappReady`, record a component only when its `/startupState` reports `STARTUP_COMPLETE` after the call; otherwise leave it to the next `webAppReady` of the component or to the polling of `MgmtPostStartup`, which records only `STARTUP_COMPLETE`.
3. Add the integration test `StartupWithShortValveThresholdsTest` of the Completion Criteria, which reads the startup state of the three components and the thread of their post startup from the console of the appliance, and run T1 to T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `StartupWithShortValveThresholdsTest` through `scripts/release-verification/run-integration.sh`, five runs on a host loaded by one busy loop for each core | JDK 21, Linux | Every run passes: the post startup of ETL, ENGINE and RETRIEVAL is logged by `[Startup executor]`, and each component reports `STARTUP_COMPLETE` |
| T2 | Unit | `./mvnw -B -ntp clean verify` | JDK 21, Linux | The default suite passes |
| T3 | Integration | the same test on the code before the change (commit af0e7d76 with only the test added), one run | JDK 21, Linux | The test fails at the check of the thread: the post startup runs on a request thread (`http-nio-...`) |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-09 18:17 to 18:25 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3, one busy loop on each of the 16 cores, load average up to 25.3 | Pass | five runs of `run-integration.sh` with `StartupWithShortValveThresholdsTest`, commit af0e7d76 with the uncommitted change of this row: each `mvn exit 0`, Tests run 1, Failures 0, Errors 0; no valve interrupt in any run (`work/tmp/m24-t1b-run1.log` to `-run5.log`, not tracked) |
| T2 | 2026-12-09 18:25 to 18:39 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | `./mvnw -B -ntp verify` without `clean`, so that the evidence folders under `target` that this register cites stay; this change removes no class: Tests run 1266, Failures 0, Errors 0, Skipped 0; BUILD SUCCESS (`work/tmp/m24-t2.log`) |
| T3 | 2026-12-09 18:16 UTC | the same as T1, without added load (load average 2.8) | Pass | the same test in a worktree of commit af0e7d76 with only the test added: `mvn exit 1`, Failures 1, "The post startup of ETL must run on the startup executor: ... [http-nio-17665-exec-3] DefaultConfigService - Post startup for ETL" (`work/tmp/m24-t3.log`) |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 18:56 UTC with `git fetch` and `git branch -r --contains`: a88170ca (the code and the test) and da5bc271 (this register). T1 to T3 passed.
- Issue #97: closed as completed by the `Closes #97` footer of a88170ca; observed closed at 2026-12-09 18:56:03 UTC with `gh issue view 97` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/97` (state_reason completed).

##### GitHub Projection

Title: Record a component as started only when its post startup has completed
Labels: bug
GitHub Milestone: none
Observed State: closed
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-09 18:56 UTC with `gh issue view 97`, closed 2026-12-09T18:56:03Z

#### M30 - End the Channel Access repeater that a run of run-integration.sh leaves

Origin: 2aecc361 / M30
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

A Channel Access client JVM of a test (CAJ in `org.epics:jca`) starts a repeater JVM, `com.cosylab.epics.caj.CARepeater`, that outlives the client, is adopted by init, and keeps the private network namespace of the run alive. `scripts/release-verification/run-integration.sh` does not end it, so every run leaves one. On 2026-12-09, 59 such JVMs were running, with the class path of `target/test-classes`, the oldest started 46 days before, together about 3.7 GB of resident memory; 58 were ended by hand. `scripts/ui-appliance.sh` already ends them in its exit handler with `pkill --ns "$$" --nslist net -f 'com\.cosylab\.epics\.caj\.CARepeater'` (lines 130 to 132 at commit f149e1e5), which matches only the processes of its own namespace.

##### Scope

- End the repeater JVMs of the namespace of the run when `run-integration.sh` exits, as `scripts/ui-appliance.sh` does: an exit handler, with INT and TERM turned into an exit (`trap 'exit 130' INT`, `trap 'exit 143' TERM`, lines 134 to 136 at commit f149e1e5) so that the handler also runs when the run is interrupted. Name `pkill` with `--ns` (procps-ng) among the needs of the script in `scripts/release-verification/README.md`.

Out of scope: `scripts/ui-appliance.sh`, which already does this; the repeater that CAJ starts, which is the behaviour of the library; `check-type-change.sh`, unless step 3 of the plan finds that it leaves a repeater.

##### Completion Criteria

- After a run of `run-integration.sh`, no `CARepeater` JVM of its namespace remains, and the repeaters of other namespaces are not touched.
- The script ends the repeaters also when the run is interrupted by SIGTERM; a failure of Maven ends the script normally (`mvn exit N` is written and the script goes on), so it needs no other path.

##### Dependencies And Decisions

- Decision Date: 2026-12-09. The owner decided that the repeater JVMs that the runs leave are fixed now, as their own row.
- Decision Date: 2026-12-09. Step 3 of the plan was not run: `check-type-change.sh` starts its appliance from `target`, which held six builds, and `run-local-appliance.bash` needs exactly one; `clean` would remove the evidence under `target` that the register cites. The 59 repeater JVMs found on 2026-12-09 all had the class path of a test JVM, none that of a Tomcat of `check-type-change.sh`. The owner decided not to run step 3 and to record the selection of the build as M31.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-09
Implementation Authorization: 2026-12-09
Superseded Plan Artifacts: none

1. Add to `run-integration.sh` an exit handler that runs the `pkill` of `scripts/ui-appliance.sh` for the namespace of the script, with the traps of INT and TERM that turn them into an exit, and add `pkill` to the needs in its header and in the README.
2. Run T1 and T2.
3. Run `check-type-change.sh` once and count the `CARepeater` JVMs before and after; if it leaves one, the plan is revised to cover it.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE SummaryBinEdgeStampTest`, a class whose test JVM puts values over Channel Access and so starts a repeater; count the repeater JVMs with `ps -eo args \| grep -c '[c]om\.cosylab\.epics\.caj\.CARepeater'` before the run, while the test runs, and after the script exits | JDK 21, Linux | One more while the test runs; after the script exits, the same count as before the run |
| T2 | Integration | the same command; once the count shows the repeater of the run, send SIGTERM to the process of `unshare -rn bash ...run-integration.sh`, and count with the same command after it exits | JDK 21, Linux | After the script exits, the same count as before the run |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-09 20:12 to 20:15 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, EPICS 7.0.10 with PVXS 1.5.3, commit f149e1e5 with the uncommitted change of this row, the exit handler set after the loopback is up | Pass | `SummaryBinEdgeStampTest`: `mvn exit 0`; repeater JVMs 1 before the run (one in the network namespace of the host, left by the default suite), 2 while the test ran, 1 after the script exited (`work/tmp/m30-t1.log`, not tracked). `StartupWithShortValveThresholdsTest`, first named in this Test Plan, starts no lasting repeater in its test JVM, so it could not show the cleanup |
| T2 | 2026-12-09 20:15 to 20:18 UTC | the same | Pass | the same class; SIGTERM to the script at 20:15:40 UTC, once the count first showed 2 (a repeater that lived only during the startup of the test appliance); the script waited for Maven to finish (20:18:18, the test passed), exited with status 143, and the count was 1 again, so the repeater that the test JVM started after the signal was ended too; no Maven, surefire, Tomcat or IOC process was left (`work/tmp/m30-t2.log`). Run outside a private namespace, the script stopped at `ip link set lo up` with status 2 and the repeater of the host stayed |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-09 22:10 UTC with `git fetch` and `git branch -r --contains`: 04bc2ddc (`run-integration.sh` and its README) and 29cf7d48 (this register). T1 and T2 passed; step 3 was not run by the decision of 2026-12-09 and its work is M31. No issue is linked.

##### GitHub Projection

Title: none
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M4 - Start the pvAccess servers of mgmt and retrieval when IPv6 is disabled for pvAccess

Origin: 2aecc361 / M4
Identity History: none
GitHub Issue: #91 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/91)
Status: Complete

##### Summary

The mgmt and the retrieval web application each create a pvAccess server of core-pva 5.0.5 in the constructor of a servlet that Tomcat loads at startup: `PvaServlet` for `pvaMgmtService` and `PvaDataRetrievalServlet` for `pvaDataRetrievalService`, both with `load-on-startup` in their `web.xml`. The server takes its UDP addresses from `EPICS_PVAS_INTF_ADDR_LIST`, whose default in core-pva 5.0.5 holds IPv4 and IPv6 entries (`0.0.0.0 [::] 224.0.0.128,1@127.0.0.1 [ff02::42:1],1@::1`), and it throws `Must have IPv6 enabled for IPv6 address!` for an IPv6 entry when `EPICS_PVA_ENABLE_IPV6` is false. The library does not take the IPv6 entries out of its own default when IPv6 is disabled, so a JVM that runs with `EPICS_PVA_ENABLE_IPV6=NO` and no list of its own cannot create the server: the constructor of the servlet throws, and the web application has no pvAccess service. With `EPICS_PVA_ENABLE_IPV6=NO` the pvAccess client of the engine opens two UDP sockets and not three (observed on 2026-12-04 with core-pva 5.0.5), which is a reason to set it for an appliance, and an appliance that sets it for all four JVMs meets this defect in mgmt and retrieval. Observed on 2026-12-04 with core-pva 5.0.5 outside the appliance, in a private network namespace on Linux 6.12.111 with JDK 21: `new PVAServer()` started in the default environment with the UDP sockets `0.0.0.0:5076` and `*:5076`; with `EPICS_PVA_ENABLE_IPV6=NO` it threw that exception; with `EPICS_PVA_ENABLE_IPV6=NO` it started on the one UDP socket `0.0.0.0:5076` when `EPICS_PVAS_INTF_ADDR_LIST` was `0.0.0.0 224.0.0.128,1@127.0.0.1`, and also when the IPv6 entries were taken out of `PVASettings.EPICS_PVAS_INTF_ADDR_LIST` before the constructor ran. On the code before the change, T1 observed the constructor of `PvaServlet` throw that exception from `ServerUDPHandler` and stopped there; the constructor of `PvaDataRetrievalServlet` likewise calls `new PVAServer()` and nothing before it. The environment repository (jeonghanlee/epicsarchiverap-env) reports the same exception from both servlets of an installed appliance built from the tag 2026-10.

##### Scope

- `PvaServlet` and `PvaDataRetrievalServlet`: before each creates its `PVAServer`, the IPv6 entries are taken out of the server address list in effect (`PVASettings.EPICS_PVAS_INTF_ADDR_LIST`) when IPv6 is disabled for pvAccess (`PVASettings.EPICS_PVA_ENABLE_IPV6` is false), by one class that both servlets call, and the entries taken out are logged.
- With IPv6 enabled the list is not changed.
- An entry that the library cannot parse stays in the list, and a list with no IPv4 entry stays as it is, so the library reports both as it does now.
- A test in the default suite creates the two servlets with IPv6 disabled and reproduces the failure on the code before the change.

Out of scope: a change in core-pva; the pvAccess client of the engine (M20 of `docs/milestone-2026-11.md` at commit 2aecc361); the values of `EPICS_PVA_ENABLE_IPV6` and `EPICS_PVAS_INTF_ADDR_LIST` that an installer or `scripts/run-local-appliance.bash` gives the JVMs; that an appliance reports a finished start and a passing health check while a servlet loaded at startup failed, which the environment repository reports and this repository has not observed.

##### Completion Criteria

- A test in the default suite, on the real `PvaServlet`, the real `PvaDataRetrievalServlet` and the real `PVAServer` of core-pva 5.0.5, with IPv6 disabled for pvAccess and the default server address list of the library, creates each servlet, initializes it and destroys it with no exception; the same test fails on the code before the change with `Must have IPv6 enabled for IPv6 address!`.
- The same test class shows that the list is unchanged when IPv6 is enabled.
- The default suite passes.

##### Dependencies And Decisions

- D10 (Decision Date 2026-12-04): release 2026-11 does not carry this fix; until it ships, an appliance that disables IPv6 for pvAccess sets a server address list without IPv6 entries for mgmt and retrieval, and this row is worked on master after release 2026-11 (D12), with an issue of its own.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-09
Implementation Authorization: 2026-12-09
Superseded Plan Artifacts: none

1. Reproduce the failed start in `PvaServletIPv6DisabledTest`, in `src/test/org/epics/archiverappliance/common`: assign false to `PVASettings.EPICS_PVA_ENABLE_IPV6` and the default list of core-pva 5.0.5 to `PVASettings.EPICS_PVAS_INTF_ADDR_LIST`, the two public static fields in which the library keeps the settings after it reads the environment once; create `PvaServlet`, call `init` with a `ServletConfig` whose context holds a `ConfigServiceForTests`, built with `java.lang.reflect.Proxy` as `EngineRequestLoggingTest` builds its own, and call `destroy`; do the same with `PvaDataRetrievalServlet`; restore the two fields, since the JVM of the suite is shared by the test classes. On the code before the change the constructor of each servlet throws `Must have IPv6 enabled for IPv6 address!`, so the test fails. A second test method requires the list to be unchanged when IPv6 is enabled. Closes with T1.
2. Add the class `PvaServerAddresses` to `src/main/org/epics/archiverappliance/common`, with one static method: when `PVASettings.EPICS_PVA_ENABLE_IPV6` is false, it parses each entry of `PVASettings.EPICS_PVAS_INTF_ADDR_LIST` with `org.epics.pva.common.Network.parseAddress`, keeps the entries that are not IPv6 and the entries that cannot be parsed, logs the entries it takes out, and assigns the remaining list; when no entry would remain, it leaves the list as it is. `PvaServlet` and `PvaDataRetrievalServlet` call it in their constructors before `new PVAServer()`; no class of core-pva changes. Closes with T1.
3. Run the default suite, commit the test and the fix on master, and read the Maven workflow on that commit. Closes with T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit, servlets | `./mvnw -B -ntp -Dtest=PvaServletIPv6DisabledTest test`: the real `PvaServlet`, the real `PvaDataRetrievalServlet` and the real `PVAServer` of core-pva 5.0.5; the test assigns the two public static fields of `PVASettings` and restores them | JDK 21, Linux | with IPv6 disabled and the default list, both servlets are created, initialized and destroyed with no exception; with IPv6 enabled the list is unchanged; fails on the code before the change |
| T2 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-10 00:28 to 00:29 UTC | OpenJDK 21.0.13.1, Debian 13, core-pva 5.0.5 | Pass | `./mvnw -B -ntp -o -Dtest=PvaServletIPv6DisabledTest test`, commit 66c3c4dc with the uncommitted change of this row: Tests run 2, Failures 0, Errors 0; the log names the server address list dropping `[::]` and `[ff02::42:1],1@::1` and keeping `0.0.0.0 224.0.0.128,1@127.0.0.1` (`work/tmp/m4-t1-after.log`, not tracked). Before the fix the same test failed with `Must have IPv6 enabled for IPv6 address!`, thrown by `ServerUDPHandler.<init>` from `PVAServer.<init>` (`work/tmp/m4-t1-before.log`) |
| T2 | 2026-12-10 00:29 to 00:43 UTC; 07:05 to 07:32 UTC | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | `./mvnw -B -ntp verify` without `clean`, so that the evidence folders under `target` that this register cites stay: Tests run 1268, Failures 0, Errors 0, Skipped 0; BUILD SUCCESS (`work/tmp/m4-t2.log`). The Maven workflow on 3b17dac9, which carries the fix 74d0c3fb, run 48492757733 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/48492757733): success, with the jobs JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) all success, observed with `gh run view 48492757733` at 07:32 UTC |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-10 07:35 UTC with `git fetch` and `git branch -r --contains`: 74d0c3fb (the fix and the test) and 3b17dac9 (this register). T1 and T2 passed.
- Issue #91: body brought in line with the fix, closing comment posted, and closed as completed; observed closed at 2026-12-10 07:35:10 UTC with `gh issue view 91` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/91` (state_reason completed).

##### GitHub Projection

Title: The pvAccess servers of mgmt and retrieval do not start when IPv6 is disabled for pvAccess
Labels: bug
GitHub Milestone: none
Observed State: closed
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-10 07:35 UTC with `gh issue view 91`, closed 2026-12-10T07:35:10Z

#### M5 - Read the limit of the reports by one rule

Origin: 2aecc361 / M5
Identity History: none
GitHub Issue: #83 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/83)
Status: Complete

##### Summary

The `limit` parameter of the reports follows no single rule. `getPausedPVsReport` and `getPausedPVsForThisAppliance` accept an integer from 1 to 2147483647 and answer HTTP 400 with the reason for any other value (`GetPausedPVsForThisAppliance.parseLimit`), and the scripting page says so. Eleven other reports take `limit`. Each is a call of mgmt, a class under `mgmt/bpl/reports`, that forwards the text of `limit` unchecked to a call of one component of every appliance, where a second class applies it:

| Call of mgmt | Class of mgmt | Call of the appliance | Class of the appliance | Absent `limit` |
| --- | --- | --- | --- | --- |
| `getEventRateReport` | `EventRateReport` | engine `getEventRateReport` | `engine/bpl/reports/EventRateReport` | all rows |
| `getStorageRateReport` | `StorageRateReport` | engine `getStorageRateReport` | `engine/bpl/reports/StorageRateReport` | all rows |
| `getLostConnectionsReport` | `LostConnectionsReport` | engine `getLostConnectionsReport` | `engine/bpl/reports/LostConnectionsReport` | all rows |
| `getSilentPVsReport` | `SilentPVReport` | engine `getSilentPVsReport` | `engine/bpl/reports/SilentPVReport` | all rows |
| `getSlowChangingPVsWithDroppedEvents` | `SlowChangingPVsWithDroppedEvents` | engine `getSlowChangingPVsWithDroppedEvents` | `engine/bpl/reports/SlowChangingPVsWithDroppedEvents` | all rows |
| `getPVsByDroppedEventsBuffer` | `DroppedEventsBufferOverflowReport` | engine `getPVsByDroppedEventsBuffer` | `engine/bpl/reports/DroppedEventsBufferOverflowReport` | all rows |
| `getPVsByDroppedEventsTimestamp` | `DroppedEventsTimestampReport` | engine `getPVsByDroppedEventsTimestamp` | `engine/bpl/reports/DroppedEventsTimestampReport` | all rows |
| `getPVsByDroppedEventsTypeChange` | `DroppedEventsTypeChangeReport` | engine `getPVsByDroppedEventsTypeChange` | `engine/bpl/reports/DroppedEventsTypeChangeReport` | all rows |
| `getPVsByStorageConsumed` | `PVsByStorageConsumed` | etl `getPVsByStorageConsumed` | `etl/bpl/reports/PVsByStorageConsumed` | 100 rows |
| `getRecentlyAddedPVs` | `RecentlyAddedPVs` | mgmt `getRecentlyAddedPVsForThisInstance` | `mgmt/bpl/reports/RecentlyAddedPVsforThisInstance` | 100 rows |
| `getRecentlyModifiedPVs` | `RecentlyChangedPVs` | mgmt `getRecentlyModifiedPVsForThisInstance` | `mgmt/bpl/reports/RecentlyChangedPVsforThisInstance` | 100 rows |

The classes of the engine read the text with `Integer.parseInt(limit)` and take `subList(0, Math.min(limit, size))`: for `limit=0` they answer an empty list, for a value that is not an integer they throw `NumberFormatException`, and for a negative number `subList` throws `IllegalArgumentException`. `PVsByStorageConsumed` of etl reads an empty `limit` as 100 and parses any other text with `Integer.parseInt`, and the two classes of mgmt for one appliance parse any text, an empty one too, with `Integer.parseInt`. `DroppedEventsTypeChangeReport` of mgmt forwards the text and also applies it itself, with `Integer.parseInt`, in `pausedForTypeChange`. A class of mgmt gathers the answers with `GetUrlContent.combineJSONArrays`, which logs a failed call of an appliance and leaves its rows out, so a value on which the appliance fails reaches the caller of mgmt as HTTP 200 with those rows missing. From `DroppedEventsTypeChangeReport` of mgmt, a value on which `pausedForTypeChange` throws reaches the caller as HTTP 200 with an empty body. The description of `limit` that these calls publish (`@BPLParam`) states no rule; for `getRecentlyAddedPVs` and `getRecentlyModifiedPVs` it says that no limit is enforced when the parameter is absent, while the call of the appliance applies 100.

Observed on commit 766355f0 on 2026-12-10 (JDK 21, Debian 13) on one appliance started with `scripts/run-local-appliance.bash` with no PV archived, by calling each address with `curl`:

| `limit` | mgmt `getPausedPVsReport` | mgmt `getEventRateReport` | engine `getEventRateReport` |
| --- | --- | --- | --- |
| `abc` | 400 | 200 `[]` | 500 `NumberFormatException` |
| empty | 400 | 200 `[]` | 500 `NumberFormatException` |
| `0` | 400 | 200 `[]` | 200 `[]` |
| `-1` | 400 | 200 `[]` | 500 `IllegalArgumentException` |
| `2147483648` | 400 | 200 `[]` | 500 `NumberFormatException` |
| `5` | 200 `[]` | 200 `[]` | 200 `[]` |

On 2026-12-11 at 01:43 UTC the same build, started the same way, was called for `getPVsByDroppedEventsTypeChange` with the same six values (`work/tmp/m5-limit-check/old-typechange.log`, not tracked): mgmt answered HTTP 200 with an empty body for `abc`, an empty value, `-1` and `2147483648`, and HTTP 200 `[]` for `0` and `5`; the engine answered as it does for `getEventRateReport` in the table. The other nine reports were not called; their classes hold the same code. The pages of the web interface send `limit` as an integer of at least 1 (`browse.js`, `operations.js`, `system.js` and `browse/names-worker.js` under `mgmt/staticcontent/js`).

##### Scope

- Read `limit` in one place, the class `LimitParameter` under `org.epics.archiverappliance.common`, which returns the value or an error with its reason as `GetPausedPVsForThisAppliance.parseLimit` does and takes the value for an absent `limit` from its caller. Use it in the 22 classes of the Summary and in the two calls of the paused PVs.
- In a call of mgmt, check the value before the first call of an appliance and forward the checked number.
- Refuse a value that is not an integer of at least 1 with HTTP 400 and the reason `The limit must be an integer of at least 1, not "<value>"`, apply a valid value on each appliance, and treat `limit=0` and an empty `limit` like any other value that is not an integer of at least 1. A call keeps its answer for an absent `limit`: all rows, or 100 rows, as the Summary lists.
- Four answers change for a caller: a call of mgmt answers HTTP 400 for an invalid value, where it answers HTTP 200 with the rows of the failing appliances missing or, from `getPVsByDroppedEventsTypeChange` for a value on which its own class throws, with an empty body; a call of the appliance answers HTTP 400 for a value on which its class throws, where it answers HTTP 500; `limit=0` answers HTTP 400, where the eleven classes of the appliance answer without an error, a class of the engine with an empty list; and an empty `limit` of `getPVsByStorageConsumed` answers HTTP 400, where it reads as 100.
- State the rule and the value for an absent `limit` in the description of `limit` (`@BPLParam`) of the 13 classes that carry one, the eleven classes of mgmt and the two classes of mgmt for one appliance, and in the scripting page. The nine classes under `engine` and `etl` carry no `@BPLParam`, and the API reference is generated from the calls of mgmt only (`ApiReferenceGenerator`).

Out of scope: `getAllPVs` and the calls that match PV names, which have their own default and use `-1` for all; `CompareWithChannelArchiver` under `mgmt/bpl/cahdlers`, whose `limit` bounds the number of events that it compares; and the pages of the web interface, which send a valid value.

##### Completion Criteria

- Every call of the Summary, of mgmt and of the appliance, answers HTTP 400 with the reason for a value that is not an integer of at least 1, applies a valid value, and keeps its answer for an absent `limit`.
- The description of `limit` of each of the 13 classes that carry `@BPLParam` and the scripting page name the rule.
- A test of the default suite drives each of the 22 classes and the two calls of the paused PVs with `abc`, an empty value, `0`, `-1` and `2147483648`, and with a valid value.

##### Dependencies And Decisions

- Decision Date: 2026-12-10. `CompareWithChannelArchiver` is not part of this row.
- Decision Date: 2026-12-10. The rule is stated in the 13 `@BPLParam` descriptions that exist; the nine classes under `engine` and `etl` get no annotation.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-10
Implementation Authorization: 2026-12-10
Superseded Plan Artifacts: none

1. Write the test of the default suite, `src/test/org/epics/archiverappliance/mgmt/ReportLimitTest.java`. It calls `execute` of each of the 24 classes as `CurrentlyDisconnectedPVsResponseTest` does: the servlet request and response are proxies, `ConfigServiceForTests` is the configuration, and for a class of mgmt a local HTTP server stands at the address of the appliance and records each request. Run it on the code before the change and record which cases fail there. Closed by T1.
2. Add `src/main/org/epics/archiverappliance/common/LimitParameter.java`: it reads the text of `limit` and the value for an absent parameter, and returns the limit or the reason of the refusal. `GetPausedPVsForThisAppliance.parseLimit` moves there, and `GetPausedPVsForThisAppliance` and `PausedPVsReport` call it. Closed by T1.
3. Change the eleven classes of the appliance (the eight under `engine/bpl/reports`, `etl/bpl/reports/PVsByStorageConsumed`, and `RecentlyAddedPVsforThisInstance` and `RecentlyChangedPVsforThisInstance` under `mgmt/bpl/reports`): read `limit` through `LimitParameter` with the value for an absent parameter of the Summary, answer HTTP 400 with the reason before any other work, and cut the rows with the returned number. Closed by T1 and T2.
4. Change the eleven classes of mgmt: check `limit` through `LimitParameter` before the first call of an appliance, answer HTTP 400 with the reason, and forward the checked number when the request carries `limit`. `DroppedEventsTypeChangeReport.pausedForTypeChange` takes the checked number, and `DroppedEventsTypeChangeReportRowsTest` follows it. Closed by T1 and T2.
5. State the rule and the value for an absent `limit` in the `@BPLParam` description of each of the 13 classes that carry one (the eleven classes of mgmt of step 4, and `RecentlyAddedPVsforThisInstance` and `RecentlyChangedPVsforThisInstance`), and list the reports that take `limit` with the rule in `docs/book/src/scripting.md`. Closed by T3 and T4.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | `./mvnw -B -ntp -Dtest=ReportLimitTest test`: for each of the 24 classes, `execute` with `abc`, an empty value, `0`, `-1` and `2147483648`, and with `2`; the four classes of the engine that list every channel run over three channels, and the two classes of mgmt for one appliance over three PVs | JDK 21, Linux | Each invalid value answers HTTP 400 with the reason, and a class of mgmt sends no request to the appliance; `2` answers HTTP 200 with at most two rows, with two rows from the six classes that hold three, and a class of mgmt forwards `limit=2`. On the code before the change the invalid values fail for the 22 classes |
| T2 | Manual | the build of the commit started with `scripts/run-local-appliance.bash` inside `unshare -rn`, with no PV archived; `curl` calls each of the 24 calls with `abc`, an empty value, `0`, `-1`, `2147483648` and `5` | JDK 21, Linux, Tomcat 9.0.124 | Each invalid value answers HTTP 400 with the reason and `5` answers HTTP 200 |
| T3 | Suite | `./mvnw -B -ntp verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |
| T4 | Manual | the build and the link check of the book on the commit | GitHub Actions | The scripting page builds and names the rule |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-10 23:13 to 23:14 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | `./mvnw -B -ntp -o -Dtest='ReportLimitTest,DroppedEventsTypeChangeReportRowsTest' test`, commit 766355f0 with the uncommitted change of this row: `ReportLimitTest` Tests run 144, Failures 0, Errors 0 (24 classes with five invalid values and with `2`; each of the six classes that hold three rows first answers three rows without `limit`); `DroppedEventsTypeChangeReportRowsTest` Tests run 5, Failures 0, Errors 0 (`work/tmp/m5-limit-check/t1-after.log`, not tracked). On 766355f0 with only the test added, at 23:05 UTC, the same test failed in 110 cases, the five invalid values of the 22 classes, and passed the ten invalid cases of the two calls of the paused PVs and the 24 valid cases (`work/tmp/m5-limit-check/t1-before.log`) |
| T2 | 2026-12-11 00:06 to 00:07 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 | Pass | The WARs `aa-20261211-766355f0-*` of `./mvnw -B -ntp -o -q package -DskipTests`, commit 766355f0 with the uncommitted change of this row, started with `scripts/run-local-appliance.bash --port-base 27665` inside `unshare -rn`, with no PV archived; `curl` called the 15 calls of mgmt, the eight of the engine and the one of etl with `limit` of `abc`, an empty value, `0`, `-1`, `2147483648` and `5`: 144 calls, 120 answers HTTP 400 whose page carries `The limit must be an integer of at least 1, not "<value>"` with the value sent (24 for each of the five values), and 24 answers HTTP 200 with `[]` for `5` (`work/tmp/m5-limit-check/t2.log`, not tracked) |
| T3 | 2026-12-11 00:23 to 00:38 UTC for the local run; 02:00 to 02:24 UTC for the Maven workflow | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | Local run: `./mvnw -B -ntp verify`, commit 766355f0 with the uncommitted change of this row: Tests run 1411, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS (`work/tmp/m5-limit-check/t3-verify.log`, not tracked); the generated `api.json` of the mgmt WAR carries `an integer from 1 to 2147483647, else HTTP 400` 15 times, the 13 descriptions of this row and the two of the paused PVs. Maven workflow run 48694639834 on commit 0e610183 (code commit ed3a11a9), first attempt: the JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) jobs passed, each with Tests run 1411, Failures 0, Errors 0, Skipped 0 and BUILD SUCCESS. Recheck: `gh run view 48694639834 --json jobs` |
| T4 | 2026-12-11 02:00 to 02:02 UTC | GitHub Actions | Pass | Pages workflow run 48694639831 on commit 0e610183 (code commit ed3a11a9): the steps `Build the book` and `Check book links` passed and the site was deployed at 02:00:48Z. The published `scripting.html` (Last-Modified 02:00:43 GMT), read with `curl` at 02:02:41Z, carries `an integer from 1 to 2147483647` and `any other <code>limit</code> answers HTTP 400` four times each: the three rows of this change and the row of `getPausedPVsReport`. Recheck: `gh run view 48694639831 --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-11 02:44 UTC with `git fetch` and `git branch -r --contains`: ed3a11a9 (the rule, the test and the scripting page) and 0e610183 (this register). T1 to T4 passed.
- Issue #83: body brought in line with the change, closing comment posted, and closed as completed at 2026-12-11 02:41:25 UTC; observed closed at 2026-12-11 02:44 UTC with `gh issue view 83` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/83` (state_reason completed).

##### GitHub Projection

Title: Read the limit of the reports by one rule
Labels: enhancement
GitHub Milestone: none
Observed State: closed
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-11 02:44 UTC with `gh issue view 83`, closed 2026-12-11T02:41:25Z

#### M32 - Return every PV of a pvAccess request for several PVs when the stream of a PV holds one event

Origin: 2aecc361 / M32
Identity History: none
GitHub Issue: #98 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/98)
Status: Complete

##### Summary

A pvAccess request for the PVs `M6:laserA` and `M6:laserB` (DBR_WAVEFORM_INT, one frame of 1,405,025 elements each in the window 2011-02-01T23:58:00.000Z to 23:58:45.000Z) through the real `PvaGetPVData` action returned two labels, no sample for `M6:laserA` and one sample for `M6:laserB`, at retrieval heaps of 256 and 320 MB; `getDataForPVs.json` over the same PVs and window answered two events in all (observed 2026-12-11 18:32 to 18:35 UTC on the classes of commit b5b43f4a, OpenJDK 21.0.13.1, Debian 13, during step 2 of M6; runs `w1-two-http-320m`, `w1b-two-pva-256m` and `w1b-two-pva-320m` in `work/tmp/m6-step2/results.txt`, not tracked). Over a wider window, whose bounds `results.txt` does not record and over which `getDataForPVs.json` answered six events in all, the same action returned six samples in all (runs `p2-two-http-320m`, `p2-two-pva-256m` and `p2-two-pva-320m`; the probe did not count the events or samples of each PV). Over the window 2011-02-01T23:58:31.000Z to 23:58:45.000Z, which holds no event of either PV and follows the frame of each at 23:58:30, the same action at 320 MB again returned no sample for `M6:laserA` and one sample for `M6:laserB`, while `getDataForPVs.json` answered two events in all (observed 2026-12-11 20:18 UTC; runs `m32-empty-pva-320m` and `m32-empty-http-320m`).

The retrieval reads for a PV the events of the window and the last event before it; these events are the stream of the PV. `PvaMergeDedupConsumer` (`retrieval/pva/PvaMergeDedupConsumer.java`) holds the first event of the stream, whatever its time (`handleEvent`, line 150), and sends it when an event at or after the start of the window follows. When the stream holds one event, which happens when the window holds one event of the PV and no event of the PV precedes it, or when the window holds none and one event precedes it, no event follows, and the held event is sent only by `close()`, so only for the last PV of the request. `processingPV` (line 107) resets the consumer for the next PV and drops the held event. The consumer of the servlet, `MergeDedupConsumer.processingPV` (`retrieval/MergeDedupConsumer.java`, line 137), first sends the held event through `pushRemainingEvents()`.

##### Scope

- Send the held first event of a PV before the consumer of pvAccess moves to the next PV, as `MergeDedupConsumer.processingPV` does, and keep sending it at `close()` for the last PV.

Out of scope: `MergeDedupConsumer` of the servlet; the admission and the memory protection of M6; the form of the answer of the pvAccess action.

##### Completion Criteria

- A pvAccess request for several PVs returns, for each PV whose stream holds one event, that sample, also when the PV is not the last of the request.
- PVs whose window holds several events return each of their samples once.
- A test in the default suite drives the real `PvaGetPVData` action over events in a real store and fails on the code before the change.
- The default suite passes.

##### Dependencies And Decisions

- Decision Date: 2026-12-11. The owner directed that this defect, found in step 2 of M6, is worked as its own row before M6.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-11
Implementation Authorization: 2026-12-11, for this plan; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: none

1. Write the test of the default suite, `src/test/org/epics/archiverappliance/retrieval/pva/PvaGetPVDataOneEventStreamTest.java`: the real `PvaGetPVData` action over a store of the test, asked for two PVs whose window holds one event each with no event of the PV before the window, for two PVs whose window holds no event and follows one event of each, and for two PVs whose window holds several events each. Run it on the code before the change and record which cases fail there. Closed by T1.
2. Change `PvaMergeDedupConsumer`: send the held first event in `processingPV` before the reset, by one method that `close()` also calls. Closed by T1 and T2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration, pvAccess action | `./mvnw -B -ntp -Dtest=PvaGetPVDataOneEventStreamTest test`. Proving runs, three in all: the code before the change, the tree of the change, and one mutation that removes the send of the held event from `processingPV` | JDK 21, Linux | The defect is gone: each PV whose stream holds one event returns its sample, in the case of one event in the window and in the case of an empty window that follows one event. Kept: each PV with several events returns all its samples once. On the code before the change and under the mutation the first PV whose stream holds one event returns no sample; the other cases pass |
| T2 | Suite | `./mvnw -B -ntp verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-11 21:00 UTC for the code before the change; 21:25 UTC for the tree of the change and the mutation | OpenJDK 21.0.13.1, Debian 13 | Pass | `./mvnw -B -ntp -o -Dtest=PvaGetPVDataOneEventStreamTest test`; the test file is at SHA-256 02acf2e0fc05c3d3 where a run recorded it. On commit b5b43f4a with only the test added: Tests run 3, Failures 2, the two cases whose stream holds one event, each with no sample for `PvaGetPVDataOneEventStreamTest:OneFirst` and the sample of `OneLast`; the case of several events passed (`work/tmp/m32/t1-before.log`, not tracked). The SHA-256 of the test file was not recorded before this run; it failed at the same lines (130 and 137) as the later runs. On the tree of the change, `PvaMergeDedupConsumer.java` at SHA-256 d8412124191058b6 and the test recorded before the run: Tests run 3, Failures 0 (`work/tmp/m32/r2/t1-after.log`). Mutation m1, built by `build-mutants.py` from a copy of the tracked files with the change and the test, removes the call in `processingPV` (mutated SHA-256 cd0e72f80f328d4c and the test recorded before the run): the two predicted cases failed for the predicted reason, no sample for `OneFirst`, and the case of several events passed (`work/tmp/m32/r2/mutants/m1/t1-m1.log`) |
| T2 | 2026-12-11 21:25 to 21:39 UTC for the local run; 21:50 to 22:15 UTC for the Maven workflow | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | Local run: `./mvnw -B -ntp -o verify` in a copy of the tracked files with the change and the test of T1 (`PvaMergeDedupConsumer.java` at SHA-256 d8412124191058b6, the test at 02acf2e0fc05c3d3, recorded before the run): Tests run 1414, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS (`work/tmp/m32/r2/t2-verify.log`, not tracked). Maven workflow run 48883213273 on commit a4d5762a (code commit ee7e05c7), first attempt: the JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) jobs passed, each with Tests run 1414, Failures 0, Errors 0, Skipped 0 and BUILD SUCCESS. Recheck: `gh run view 48883213273 --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-11 21:50 UTC with `git fetch` and `git branch -r --contains`: ee7e05c7 (the change and its test) and a4d5762a (this register). T1 and T2 passed.
- Issue #98: body brought in line with the change, closing comment posted, and closed as completed at 2026-12-11 22:26:49 UTC; observed closed at 2026-12-11 22:26 UTC with `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/98` (state_reason completed).

##### GitHub Projection

Title: pvAccess drops a PV with a one-event stream
Labels: bug
GitHub Milestone: none
Observed State: closed
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-11 22:26 UTC with `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/98`, closed 2026-12-11T22:26:49Z

#### M33 - Keep an HTTP retrieval answer that is complete when a later check fails

Origin: 2aecc361 / M33
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

T2 of M6 ran `getDataForPVs.json` for two INT PVs at a retrieval heap of 248 MB, three INT PVs at 312 MB, two SHORT PVs at 192 MB and two DOUBLE PVs at 376 MB (1,405,025 elements each, one event each), one JVM for each run, on the classes of commit badb5c39 with the change of M6 (2026-12-12 09:26 to 09:31 UTC; runs `two-INT-http-248m`, `three-INT-http-312m`, `two-SHORT-http-192m` and `two-DOUBLE-http-376m` in `work/tmp/m6-t2/runs.txt`, not tracked). Each run wrote the whole answer, as many bytes as the complete answer of the same request at a larger heap (7,777,558, 11,666,334, 7,777,559 and 13,397,659), and then ended with `Retrieval memory pressure`; step 2 of M6 saw the same at those heaps, while the pvAccess action answered the same requests completely.

The check that ended them is `RetrievalMemoryProtection.checkCurrentNow()` in `MergeDedupConsumer.close()` (`retrieval/MergeDedupConsumer.java`, line 117 at commit badb5c39), which runs after `mimeresponse.close()` has written the end of the answer and before the output stream is flushed and closed. `DataRetrievalServlet.doGet` and `doPost` (`retrieval/DataRetrievalServlet.java`, lines 283 and 315 at commit badb5c39) run the same check after `doGetRequest` and `doPostRequest` return, when the answer is also complete. The check tests the cancellation of the request (an interrupt, the deadline) and the memory pressure. Commit 16b1e53c added these checks so that a failed request does not end as a partial answer; after the end of the answer there is no partial answer left to prevent. On a committed response the servlet then ends the request as failed, so a client can receive a complete body whose connection closes as broken.

##### Scope

- Remove the check that runs after the answer is complete: in `MergeDedupConsumer.close()` after `mimeresponse.close()`, and in `DataRetrievalServlet.doGet` and `doPost` after the request returns, so that the memory pressure found after the last byte no longer ends a complete answer.

Out of scope: the checks before and while the answer is written, which stop a request as before; the cancellation (an interrupt, the deadline) that the output stream of `MergeDedupConsumer` checks at each write and flush, which ends a request whose client stops reading, also at its last byte; `GetDataAtTime`, whose last check (line 649) tests only the cancellation after the JSON is written into the writer and before it is flushed, when a small answer is not yet committed and the client receives an error instead of a broken answer; the pvAccess action, which has no such check.

##### Completion Criteria

- An HTTP retrieval whose answer is written completely ends normally, with its whole body and the output stream closed, also when the memory pressure is found after its last byte, through `getData`, `getDataForPVs` by GET and `getDataForPVs` by POST.
- The memory pressure found while the answer is written, and a cancellation, still end the request as failed.
- A test in the default suite drives the real `DataRetrievalServlet` and fails on the code before the change.
- `getDataForPVs.json` for the four requests of the Summary, at their heaps, ends with a complete answer in one JVM for each run, where the code before the change ends it with `Retrieval memory pressure`.
- The default suite passes.

##### Dependencies And Decisions

- Decision Date: 2026-12-12. The owner directed that this defect, found in T2 of M6, is worked as its own row before M6 closes; the four cells of T2 of M6 that it left Incomplete run again on its code.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-12, the revision that narrows the row to the memory pressure and makes the pressure of T1 with real memory
Implementation Authorization: 2026-12-12, for the revised plan; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-12, whose step 1 and T1 interrupted the request thread at the last byte, which the cancellation check of each write of `MergeDedupConsumer` ends before the removed checks, and whose criteria kept a complete answer under a cancellation found after its last byte

1. Write the test of the default suite, `src/test/org/epics/archiverappliance/retrieval/RetrievalCompleteAnswerTest.java`, and give the response of `ServletTransportFixture` an action run at a chosen byte. The test reads the old-generation usage U after a collection, sets the admission threshold at U plus 64 MB and the pressure threshold at U plus 128 MB, and drives the real `DataRetrievalServlet` with a response that, at the last byte of the complete answer (whose size a first request without the action gives), holds 256 MB of arrays so that the next check finds the memory pressure; the same at the first byte with a check at every event; and the existing interrupt at the first byte. Run it on the code before the change and record which cases fail there. Closed by T1.
2. Remove the three checks of the Scope. Closed by T1, T2 and T3.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration, servlet | `./mvnw -B -ntp -Dtest=RetrievalCompleteAnswerTest test`. Cases: `getData.json`, `getDataForPVs.json` by GET and by POST, each with the memory pressure made after the last byte of the complete answer; `getDataForPVs.json` with the memory pressure made at the first byte and a check at every event; and the interrupt at the first byte. Before the verdict of each case of the pressure, the test reads that the collection usage the protection last read exceeds its pressure threshold; a case where it does not is Incomplete. Each case sets its settings again, releases the arrays it held and clears the interrupt. Proving runs: the code before the change, the tree of the change, and three mutations, each restoring one removed check, with the failing cases predicted in the mutation table before the series: the check of `MergeDedupConsumer.close()` fails the three cases after the last byte, the check after `doGetRequest` those by GET, and the check after `doPostRequest` the one by POST | JDK 21, Linux | The defect is gone: each request with the pressure after its last byte ends with status 200, the whole body of the first request, the output stream closed and no failure. Kept: with the pressure at the first byte the request ends as failed with `Retrieval memory pressure` and less than the whole body, and with the interrupt at the first byte it ends as failed. On the code before the change and under each mutation the predicted cases after the last byte fail; the cases at the first byte pass |
| T2 | Integration, one JVM per run | the four requests of the Summary through `scripts/retrieval-heap/run-probe.bash` at their heaps in the window W1 of M6, on the classes before the change (control, four runs) and on the classes of the change (four runs) | OpenJDK 21, Linux | Control: each run writes the whole answer and ends with `Retrieval memory pressure`; a control that answers leaves T2 Incomplete. The change: each run that the pressure check does not stop before the end of the answer ends with status 200 and every event (two or three); a run stopped before the end is recorded with the number of bytes it wrote |
| T3 | Suite | `./mvnw -B -ntp verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-12 18:04 to 18:06 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | `./mvnw -B -ntp -o -Dtest=RetrievalCompleteAnswerTest test`, the test at SHA-256 d6eee84432c17da7 and the fixture at 091ef28ddece1246 in every run, recorded before it, each run on a copy of the tracked and new files (`work/tmp/m33/series-t1-r2.log`, not tracked). Before the change (the three checks restored): Tests run 5, Failures 3, the three cases with the pressure after the last byte, each answered as `IOException: Retrieval response interrupted` after a committed response, with `Rejected: Retrieval memory pressure` logged; the two cases at the first byte passed. The tree of the change: Tests run 5, Failures 0, Skipped 0. The three mutations, each restoring one check, failed the predicted cases for the same reason: the check of `MergeDedupConsumer.close()` the three cases, the check after `doGetRequest` the two by GET, the check after `doPostRequest` the one by POST. A first series, with the test before its exposure check asked for a collection, left one case of the tree of the change aborted as not exposed (the collection usage it read was older than the held arrays); the check was corrected and the whole series run again (`series-t1.log`) |
| T2 | 2026-12-12 18:05 to 18:07 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | `scripts/retrieval-heap/run-probe.bash` of each copy, `getDataForPVs.json` over W1 of M6 for two INT PVs at 248 MB, three INT PVs at 312 MB, two SHORT PVs at 192 MB and two DOUBLE PVs at 376 MB (`work/tmp/m33-t2/runs.txt`, not tracked, with the SHA-256 of the classes of both copies). Control, on the classes before the change (`MergeDedupConsumer.class` c55217ed8f25d4a8): each run wrote 7,777,558, 11,666,334, 7,777,559 and 13,397,659 bytes and ended with `Retrieval memory pressure`; the logs of three of them name `MergeDedupConsumer.close`, line 117, and the fourth holds no stack. The change (`MergeDedupConsumer.class` f663eb961c71a996): each run ended with status 200, the same bytes and every event, two, three, two and two |
| T3 | 2026-12-12 23:42 UTC to 2026-12-13 00:09 UTC for the Maven workflow; 07:12 to 07:26 UTC for the local run | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | Maven workflow run 49041655053 on commit 8422e38c, first attempt: the JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) jobs passed, each with Tests run 1419, Failures 0, Errors 0, Skipped 0 and BUILD SUCCESS. Recheck: `gh run view 49041655053 --json jobs`. Local run: `./mvnw -B -ntp -o verify` on the tree of commit 8422e38c from `git archive`: Tests run 1419, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS (`work/tmp/m33/verify-8422e38c.log`, not tracked) |

##### Closure Evidence

- The change and its test landed on origin/master as commit 8422e38c, observed 2026-12-12 23:42 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`; the register that records this row landed with ece6c274, observed 2026-12-13 08:33 UTC. T1, T2 and T3 passed. The copies that ran T1 and T2 also carried the then uncommitted change of M6; T3 ran on commit 8422e38c alone.

##### GitHub Projection

Title: none
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never

#### M21 - Find the cause of the timeout of PVAccessMetadataTest

Origin: 2aecc361 / M21
Identity History: none
GitHub Issue: none (tracked in this register only)
Status: Complete

##### Summary

On the first attempt of Maven workflow run 47873762772 (commit 979017d2, code commit 9ca63922) the JDK 21 job failed in `PVAccessMetadataTest.scanRetainsMetadataUntilAValueIsStored`: the test timed out waiting for a PVA update, 1 of 1266 tests. The Debian 13 and Rocky Linux 8.10 jobs of the same run passed, the rerun of the failed job passed, a local `./mvnw -B -ntp clean verify` passed with 1266 tests, and the Maven run 47905275181 on commit 184905eb passed all jobs. Commit 9ca63922 changed `FileEventStreamSearchTest` only and did not touch this test, so the failure pointed to a timing dependence of the test.

On the first attempt of Maven workflow run 49087713624 (commit ece6c274) the Debian 13 job failed in `PVAccessMetadataTest.scanRetainsAnEmptyEnumListAcrossSkippedSamples`, `timed out waiting for PVA update` at line 366, 1 of 1429 tests; the other three jobs of the run and a local run on the same commit passed. Both recorded failures are in the scan tests of this class. Recheck: `gh run view 49087713624 --json jobs`.

Both failures are at the first wait after `startScan()` returns: line 319 at commit 979017d2 (`gh run view 47873762772 --attempt 1 --log`) and line 366 at commit ece6c274, each waiting for the first sample published after the scan channel started. At both commits `startScan()` returned once the channel held a value, which the read of `EPICS_V4_PV.subscribe()` gives before the monitor of the channel is set up, so the publish could run while the server was still setting that monitor up. Reading the bytecode of the server of the test, `core-pva` 5.0.5: `MonitorHandler` creates a `MonitorSubscription`, whose constructor takes a copy of the value (`ServerPV.getData()`) and sends it, and only then calls `ServerPV.registerSubscription()`. A `ServerPV.update()` between the two changes the value of the server and reaches the registered subscriptions only, so the new monitor keeps the old value until a later update. T1 confirmed this by stopping the server between the two.

##### Scope

- Read the test and the wait that timed out, and name what the wait depends on.
- Change the test so that it does not depend on that timing, or record that the failure was not reproduced with the runs that were made.

Out of scope: the other tests of the PVA family and the PVA server code, unless the cause is found there, in which case the finding is recorded as separate work. The cause found in the PVA server of `core-pva` is recorded as M35.

##### Completion Criteria

- The cause of the timeout is named with the line of the test or of the code it waits on, or the failure is recorded as not reproduced with the number and the kind of the runs.
- The test passes in repeated runs on an idle host and on a host loaded by one busy loop for each core.

##### Dependencies And Decisions

- Decision Date: 2026-12-13. The owner directed that the cause of this timeout is solved, and moved the row from the Backlog into the Milestone before M6, which depends on it.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-13
Implementation Authorization: 2026-12-13, for this plan; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: none

1. Reproduce the loss on the unchanged test with a JVM debugger, by the two cases of T1. The row stops for the owner if case A passes or case B fails.
2. Change `startScan()` in `PVAccessMetadataTest` to wait until the server holds the monitor of the scan channel: two subscriptions on the server PV, that of the PV of the test and that of the scan channel, read by reflection, since `ServerPV.isSubscribed()` is already true through the first. Closed by T2.
3. Repeat the class and run the suite. Closed by T3 and T4.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Fault injection, unchanged test | `scanRetainsAnEmptyEnumListAcrossSkippedSamples` alone, its JVM listening for `jdb` on the loopback address; one thread stopped with `stop thread in`, so the test thread runs on. Case A stops the second hit of `org.epics.pva.server.ServerPV.registerSubscription` (the monitor of the scan channel; the first is that of the PV of the test), case B the second hit of the constructor of `org.epics.pva.server.MonitorSubscription`, before the copy of the value. In each case the stopped thread is resumed only after a `ServerPV.update` of the test thread has returned | JDK 21, Linux | Exposure: the evidence holds the stop with its thread, the update of the test thread and the resume, in that order; a case without them is Incomplete. Case A fails at the first wait after `startScan()` with `timed out waiting for PVA update`; case B passes |
| T2 | Fault injection, changed test | cases A and B of T1 on the changed test | JDK 21, Linux | Case A: the test thread publishes nothing while the server thread is stopped, and the test passes after the resume. Case B passes. A case whose stop is not reached is Incomplete |
| T3 | Unit, repeated | `./mvnw -B -ntp -Dtest=PVAccessMetadataTest test`, 20 runs on an idle host and 20 with one busy loop for each core | JDK 21, Linux | Every run passes |
| T4 | Suite | `./mvnw -B -ntp verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-13 09:56 to 09:58 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | On commit c76f0f65 with the test unchanged (SHA-256 b3e2251b2f4ac4de), `work/tmp/m21/run-case.bash` with the driver `stall.pl` (c9dc225aaf7f6f73, kept as `stall-t1.pl`), JDWP on 127.0.0.1:5005. Case A stopped the server thread at the entry of the second `registerSubscription`, the test thread published while it was stopped, and the test failed at line 366 with `timed out waiting for PVA update`, the line of the failure of workflow run 49087713624. Case B stopped it at the second entry of the constructor of `MonitorSubscription`, before the copy of the value, and the test passed. Each log holds the stop, the return of the publish and the resume in that order (`work/tmp/m21/t1-A/jdb-A.log`, `t1-B/jdb-B.log`, not tracked). Rehearsals before these runs showed three faults of the driver (a pattern of `jdb` output, the resume of one stopped thread, and a `cont` sent before the VM had stopped); their runs are not counted |
| T2 | 2026-12-13 09:57 to 09:59 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | The test with `awaitScanMonitor()` in `startScan()` (SHA-256 b6da473940c5d0e3), driver `stall-t2.pl`, which stops the server thread alone. Cases A and B: the test thread published nothing during 3 s of the stop, published after the resume, and the test passed (`work/tmp/m21/t2-A/`, `t2-B/`, not tracked) |
| T3 | 2026-12-13 09:58 to 10:31 UTC | OpenJDK 21.0.13.1, Debian 13, 16 cores | Pass | `work/tmp/m21/repeat.bash`, the class `PVAccessMetadataTest` (14 tests) with the change (SHA-256 b6da473940c5d0e3): 20 runs on the host as it was (load 1.7 to 3.9) and 20 with 16 busy loops (load 17 to 27); every run passed with 14 tests, 0 failures and 0 errors (`work/tmp/m21/t3.log`, not tracked) |
| T4 | 2026-12-13 10:30 to 10:45 UTC for the local run; 2026-12-14 01:30 to 01:55 UTC for the Maven workflow | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | Local run: `./mvnw -B -ntp -o verify` on the tree of commit c76f0f65 from `git archive` with the changed test (SHA-256 b6da473940c5d0e3): Tests run 1429, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS (`work/tmp/m21/t4/verify.log`, not tracked). Maven workflow run 49192148065 on commit 5347f61b, first attempt: the JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) jobs passed, each with 1429 tests, 0 failures and 0 errors, `PVAccessMetadataTest` 14 of 14. Recheck: `gh run view 49192148065 --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-14 02:12 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 5d6cec63 (the test) and 5347f61b (this register). T1 to T4 passed.

##### GitHub Projection

none: this row has no issue.

#### M6 - Refuse a raw retrieval of large arrays before it exhausts the retrieval heap

Origin: 2aecc361 / M6
Identity History: none
GitHub Issue: #81 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/81)
Status: Complete

##### Summary

A raw `getData.json` request over an hour of an image PV whose three events are arrays of 4,915,200 elements (2560 by 1920 pixels, 14,745,600 elements in all) ran out of memory (`java.lang.OutOfMemoryError: Java heap space`) on a retrieval heap of 256 MB instead of being refused by the retrieval memory protection, and so did a request of one such frame; the development launcher, which passes `-XX:+ExitOnOutOfMemoryError`, then ended the JVM. One frame of 2560 by 2160 pixels (5,529,600 elements, a 22.6 MB answer) read through a window of one millisecond ran out of memory with retrieval heaps of 256 and 384 MB and was answered with 512 MB (2026-11-12). `RetrievalMemoryProtection.admit` (`retrieval/RetrievalMemoryProtection.java`) declares a size only for the optimized and summarizing operators, so a raw request declares nothing and is admitted; the pressure check runs once every `checkEveryEvents` events (1024 by default) through `Request.event`, and three events never reach it; the raw estimate of `DefaultRawPostProcessor.estimateMemoryConsumption` (the storage rate of the type information times the seconds times 2) is not used to refuse and follows the live storage rate, not the events in the range. The memory protection therefore never looks at a request of few large events.

On 2026-12-11 from 03:26 to 04:06 UTC the heap at which such a request stops being answered was measured on the classes of commit b5b43f4a (code commit ed3a11a9), OpenJDK 21.0.13.1, Debian 13. Each run was one JVM with the options of `scripts/run-local-appliance.bash` and its own `-Xmx`. It drove the real `DataRetrievalServlet`, or the real `PvaGetPVData` action, under the shipped default settings of the memory protection, over frames written by `AnalyzerFixtureData.generateArray`; only the HTTP response was substituted, by one that counts the answer and discards it (`work/tmp/m6-hypothesis/results.txt` and `work/tmp/m6-hypothesis/logs/`, not tracked). For a raw request that reads one frame of 5,529,600 elements, the smallest heap that answered was found in steps of 32 MB by halving the range from 64 to 1024 MB:

| Request | Type | Smallest heap that answered | Heaps below it |
| --- | --- | --- | --- |
| `getData` in the formats json, raw, qw, jplot, csv, txt, svg and flx, and the pvAccess action | SHORT | 448 MB | 416 MB out of memory |
| the same nine | INT | 480 MB | 448 MB out of memory |
| the same nine | DOUBLE | 896 MB | 864 MB out of memory |
| `getData.mat` | SHORT | 512 MB | 480 MB stopped by the pressure check; 448 MB out of memory |
| `getData.mat` | INT | 576 MB | 544 and 512 MB stopped by the pressure check; 480 MB out of memory |
| `getData.mat` | DOUBLE | 960 MB | 928 and 896 MB stopped by the pressure check; 800 MB out of memory; 864 MB not run |

The pvAccess action stopped answering at the same heap as the servlet for the three types. Where the pressure check stopped a `mat` request and the run printed a byte count (INT at 512 MB, SHORT at 480 MB, DOUBLE at 896 and 928 MB), the whole body had been written before (8,088,897 bytes, 8,087,593 for SHORT), so the refusal came after the answer; the run of INT at 544 MB ended at the time limit of the run without a byte count. The heap is not proportional to the element count: a json request for one frame of 1,405,025 INT elements was answered from 192 MB (3,888,781 bytes) and stopped by the pressure check at 160 MB, while 5,529,600 INT elements need between 448 and 480 MB. The heap follows the size of one event, not the sum of the events: at 256 MB a json request for 21 frames of 1,405,025 INT elements was answered (81,663,040 bytes), a json request for 8,640 events of 2,048 DOUBLE elements was answered (343,243,243 bytes), and a request for three frames of 4,915,200 INT elements ran out of memory as json, as raw and through the pvAccess action.

Not measured: the array types FLOAT, BYTE, STRING and ENUM and `DBR_V4_GENERIC_BYTES`, which the fixture generator does not write; a request for more than one array PV; `getDataAtTime`; an operator other than raw over an array PV; and a retrieval inside Tomcat, whose heap in use before the request can differ from that of the JVM of the measurement.

Unlike json, the heap that a `mat` request needs grows with its number of events (step 2, `work/tmp/m6-step2/results.txt`): one frame of 1,405,025 INT elements as `mat` was answered at 224 and 288 MB over a window in which json answered one event, while three frames ran out of memory at 288 MB and were answered at 320 MB. The declared size of one event therefore does not protect a `mat` request of several events.

Inside Tomcat the retrieval needs less heap for the same frame. On 2026-12-13 from 00:05 to 00:33 UTC the build of commit 8422e38c before the change (retrieval WAR SHA-256 bfab7c91ccfcc770) was started by `scripts/ui-appliance.sh` with Tomcat 9.0.124, an engine heap of 1 GB and the shipped default settings, and asked `getData.json` for the frame of 5,529,600 INT elements of `SR:GEN:IMG:BOUND` over a window that held it alone. At retrieval heaps of 384, 416, 432 and 440 MB the retrieval JVM ran out of memory (`OutOfMemoryError` twice in its console log, the process ended, the request got no answer); at 448 MB it answered the frame completely, 22,645,179 bytes with one event of 5,529,600 values, and kept running (`work/tmp/m6-t3/start-control*.log`, not tracked). In one JVM per run the same request ran out of memory at 464 MB and was answered at 472 MB, so Tomcat answers about 24 MB lower. With the values of step 2 the change admits this frame from 468 MB: inside Tomcat it refuses the frame between 448 and 467 MB, where the retrieval could answer it.

##### Scope

- At admission, declare for a raw request for an array PV (a type for which `ArchDBRTypes.isWaveForm()` is true) the size of one event: a fixed part plus the element count of the type information (`PVTypeInfo.getElementCount()`) times a value for the type, with its own value for each type in the `mat` format. A request for several array PVs declares the fixed part once, the size of its largest array PV, and for each other array PV its element count times a smaller value for its type. The size joins the declared size of the request, and a request above the request budget is refused with HTTP 400 and its reason before an event is read, as the protection refuses the operators that declare a size.
- Apply it on the paths that admit a raw request: `getData` in every format, `getDataForPVs`, and the pvAccess action `PvaGetPVData`.
- Keep the answers of requests within the limits unchanged: a scalar PV declares nothing more, and a request for arrays that was answered in the measurement of the Summary is answered.
- State the declared size and its settings in the book.

Out of scope: the Image tab of the Analyzer, which reads one frame at a time; the heap size of a deployment; the operators that already declare their size; `getDataAtTime` and an operator other than raw over an array PV, which were not measured; the pressure check, which is not changed; and a PV whose stored events hold another number of elements than its type information states.

##### Completion Criteria

- A raw request for an array PV whose declared size exceeds the request budget is refused with HTTP 400 and its reason before an event is read, also when it reads one frame; `getData` in each format and `getDataForPVs` answer so, the pvAccess action fails with the same reason, and the retrieval answers a following request.
- With the shipped default settings, each request of the Summary that ran out of memory is refused at admission at that heap, and each request that was answered is answered at that heap.
- A retrieval inside Tomcat with the shipped default settings refuses the frame of 5,529,600 INT elements at a retrieval heap of 440 MB, at which the build before the change runs out of memory inside Tomcat, and at 480 MB no request that passes admission runs out of memory.
- A test in the default suite drives the real `DataRetrievalServlet` and the real `PvaGetPVData` action over archived array events under limits that the declared size exceeds, finds the refusal with its reason and the following request answered, and fails on the code before the change.
- Requests within the limits answer as before (the existing tests of the memory protection pass).
- The pages `retrieval.md` and `configuration.md` of the book state the declared size of a raw request for arrays and its settings, and the limit that `retrieval.md` states for a raw retrieval of arrays of millions of elements follows the change; its statement on the heap of the engine stays; `retrieval.md` states that the declared size does not protect a `mat` request of several events.
- The default suite passes.

##### Dependencies And Decisions

- Decision Date 2026-11-12: the owner directed that this defect, found while checking the image fixture of step 5 of M5 (previous document, commit 2fe32046), is worked as its own row and kept as an issue.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).
- Decision Date: 2026-12-11. A request of one frame is part of this row: the size of one event, not the number of events, exhausts the heap.
- Decision Date: 2026-12-11. The size is declared at admission, and a request above the request budget is refused with HTTP 400 before an event is read. The declared size of one event is a fixed part plus the element count times a value for the type.
- Decision Date: 2026-12-11. The test of the default suite runs in the JVM of the suite under small limits and exhausts no heap; the exhaustion is cited from the runs of the Summary and shown again by the control runs of T2 and, inside Tomcat, by the control start of T3.
- Decision Date: 2026-12-11. The check on a Tomcat build (T3) covers the frame of 5,529,600 INT elements of the shipped fixture record `SR:GEN:IMG:BOUND` at retrieval heaps of 440 and 480 MB. SHORT and DOUBLE inside Tomcat are not executed and rest on T2.
- Decision Date: 2026-12-11. The pvAccess action is part of this row; it ran out of memory at the same heap as the servlet.
- Decision Date: 2026-12-11. The `mat` format has its own value for each type, so that the other formats keep the heaps at which they answer and only a `mat` request is refused earlier.
- Decision Date: 2026-12-11. The plan states no number for the fixed part and the values; step 2 fixes them by the method of the Summary.
- Decision Date: 2026-12-11. The array types that were not measured take the values of DOUBLE until the fixture generator writes them and they are measured.
- Decision Date: 2026-12-11. A `mat` request of several events is not part of this row, and the Summary and the book state the limit: one frame of 1,405,025 INT elements as `mat` was answered at 224 and 288 MB over a window in which json answered one event, while three frames ran out of memory at 288 MB and were answered at 320 MB, so the declared size of one event does not protect such a request.
- Decision Date: 2026-12-12. The declared size of a raw request for array PVs in a format other than `mat` is the fixed part once, plus the element count of its largest array PV times the value v of its type, plus the element count of each other array PV times a smaller value w of its type: a request for several PVs needs less heap than the sum of the PVs (two SHORT PVs answered at 192 MB, three INT PVs at 312 MB) and more than its largest PV (two INT PVs ran out of memory at 192 MB, where one answered). A `mat` request is for one PV.
- Decision Date: 2026-12-12. The values of step 2, in bytes: in the formats other than `mat`, the fixed part 9,000,000, v of INT 16.1, of SHORT 15.2 and of DOUBLE 31.3, and w of INT 8, of SHORT 4 and of DOUBLE 16, two bytes for each byte of the element; in `mat`, the fixed part 11,750,000 and v of INT 18, of SHORT 16 and of DOUBLE 31. v is not a whole number of bytes, so the settings hold it as a decimal.
- Decision Date: 2026-12-13. T3 runs its control and its refusal at 440 MB, the largest heap at which the build before the change ran out of memory inside Tomcat, instead of 448 MB, at which it answered. The values of step 2 stay: inside Tomcat they refuse the frame of 5,529,600 INT elements between 448 and 467 MB, which the retrieval could answer, and the book states it.
- Decision Date: 2026-12-13. The declared bytes of an array PV are the element count times v or w, multiplied in double precision and rounded up to a whole byte; a value that is not exact in binary, such as 16.1, can make them one byte more than the exact product (98,026,561 for the frame of 5,529,600 INT elements). The rule is kept as T2 and T3 measured it.
- M32 (Decision Date 2026-12-11): the measurement of step 2 found that a pvAccess request for two PVs whose window holds one event each returns no sample for the first PV. M32 is worked before this row, and the pvAccess runs for two PVs, which step 2 measures and T2 repeats, run on the code of M32.
- Decision Date: 2026-12-13. The owner directed that the cause of the failure of the Debian 13 job of T4 (M21) is solved, instead of rerunning the job.
- M33 (Decision Date 2026-12-12): T2 found that an HTTP answer for several PVs, written completely, ended as failed by a check of the memory pressure after its last byte. M33 is worked before this row closes, and the four cells of T2 that it left Incomplete run again on its code.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-12, the revision of the Scope, step 1, step 3, T1 and T2 for the rule of several PVs and the values of step 2
Implementation Authorization: 2026-12-12, for the revised plan; steps 1 and 2 ran under the authorization of 2026-12-11; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the plan accepted and authorized on 2026-12-11, whose step 3 added the declared size of each array PV of a request, whose T1 fixed the budget at 1 MiB and named six mutations, and whose T2 named the runs of step 2 without listing them

1. Write the test of the default suite, `src/test/org/epics/archiverappliance/retrieval/RetrievalArrayAdmissionTest.java`, in the form of `RetrievalProtectedRequestTest`: `ConfigServiceForTests` is the configuration, the real `DataRetrievalServlet` is called through `ServletTransportFixture` and the real `PvaGetPVData` through `request`, the frames are written by `AnalyzerFixtureData.generateArray` into a store of the test, and the settings of the memory protection are those under which the declared size of one frame exceeds the request budget. It asks a raw `getData` in each of the nine formats, a `getDataForPVs.json` and the pvAccess action, each followed by a request within the limits, and it asks an array PV within the budget and a scalar PV. The test gives its own fixed parts, values and budget through `deploymentSettings`, chosen so that every declared size lies far from the budget on its side, and a check table in the test lists each input, its declared size and its distance from the budget. Beside the cases above, it asks through `getDataForPVs.json` and the pvAccess action two array PVs that are each within the budget and together above it under the rule of step 3, and two array PVs that are together within it under that rule and above it if their sizes added. Run it on the code before the change and record which cases fail there. Closed by T1.
2. Fix the fixed part and the value for each type, for `mat` and for the other formats, from the heaps of the Summary: with the request budget at 0.20 of the maximum heap, the declared size of each request that ran out of memory exceeds the budget of that heap, and the declared size of each answered request does not; a heap at which the pressure check stopped the request carries no requirement. Measure by the method of the Summary what the values still need: a second element count for SHORT, for DOUBLE and for `mat`, which the Summary holds for INT only, and a request for two array PVs through `getDataForPVs` and through the pvAccess action, which decides whether the declared sizes of the PVs of one request add, as the declared size does today, or only the largest counts. Record the values and the runs in this detail. Closed by T2 and T3.
3. Change `src/main/org/epics/archiverappliance/retrieval/RetrievalMemoryProtection.java`: `Settings` carries the values of step 2, for the formats other than `mat` the fixed part and the values v and w of each type, and for `mat` the fixed part and the value v of each type, with v and w as decimals and each product multiplied in double precision and rounded up to a whole byte; `deploymentSettings` reads them under `org.epics.archiverappliance.retrieval.memory.`. `admitCurrent` and `Request.admit` take the type, the element count and the format. For a `DefaultRawPostProcessor` on an array type, the request keeps its largest array PV and, before the comparison with the budget, declares the fixed part once, the element count of its largest array PV times v, and the element count of each other array PV times w; a `mat` request declares the fixed part of `mat` plus the element count times v of `mat`. The refusal stays the HTTP 400 `Retrieval declared size ... exceeds request budget ...`. Closed by T1, T2 and T3.
4. Pass the type information and the format to the admission from `DataRetrievalServlet.determineExecutorForPostProcessing`, which the call of one PV and the two calls of `getDataForPVs` use, and from `PvaGetPVData.determineExecutorForPostProcessing`, which its three calls use and which has no `mat` format. Closed by T1, T2 and T3.
5. Bring the book in line: in `docs/book/src/retrieval.md` the table of the checks, the paragraphs on a raw read, the statement of the Image tab on a raw retrieval of one frame, and the limit that the declared size does not protect a `mat` request of several events; in `docs/book/src/configuration.md` the settings of step 3. Closed by T5.

Progress on 2026-12-11, paused for M32:

- Step 1: `src/test/org/epics/archiverappliance/retrieval/RetrievalArrayAdmissionTest.java` is written and not committed. On the code before the change it ran seven tests with four failures, the four cases above the budget, and three passes (`work/tmp/m6-impl/t1-before.log`, not tracked). Its budget of 1 MiB and the cases within the budget are set again from the values of step 2.
- Step 2: the runs are in `work/tmp/m6-step2/` (`results.txt`, `logs/`, the harness `run.bash` and `search.bash`, the probe under `src/`, identities in `sha256.txt`), not tracked; a `WINDOW` line of `results.txt` records the window of each series from the second on. The first series used 2011-02-01T23:00:00.000Z to 2011-02-02T00:00:00.000Z (`series.bash`), and the window of the first runs for two PVs (`p2-…`) is not recorded. On 2026-12-12 from 00:29 to 00:59 UTC step 2 ran again on the classes of commit badb5c39, which carry M32 (series 5 to 9 of `results.txt`). A run counts as answered only when the answer holds every event of its window: the json event count, the samples of each PV through the pvAccess action, and for `mat` the rows of `data.epochSeconds`, read after the run from the answer that the probe wrote to a file. The values are fixed as the Decisions above state.
- Step 2 results that fixed the values, each one frame of the fixtures in the windows W1 (2011-02-01T23:58:00.000Z to 23:58:45.000Z, 1,405,025 elements) and W5 (23:58:00.000Z to 23:59:15.000Z, 5,529,600 elements): `mat` of 5,529,600 elements ran out of memory at 480 (INT), 448 (SHORT) and 800 MB (DOUBLE) and answered one event at 576, 512 and 960 MB; `mat` of 1,405,025 elements answered one event at 224, 192 and 320 MB and was stopped by the pressure check 32 MB below. A json request for one frame of 1,405,025 INT elements answered at 192 and 208 MB and was stopped by the pressure check at 176 MB. A request for several PVs of 1,405,025 elements, each with one event, answered completely from these heaps on, through `getDataForPVs.json` and through the pvAccess action: two INT PVs 256 and 248 MB, three INT PVs 320 and 312 MB, two SHORT PVs 200 and 192 MB, two DOUBLE PVs 384 and 376 MB; below them `getDataForPVs.json` was stopped by the pressure check, and two and three INT PVs ran out of memory at 192 MB and two DOUBLE PVs at 248 MB. Every observation used holds the rule and the values, with a margin of at least 0.43% in the formats other than `mat` (`feasible3.pl`, `eval3.pl` and `eval3-final.txt` in `work/tmp/m6-step2/`) and of at least 6.6% in `mat` (`feasible2.pl` and `feasible2.txt`). The probe and its two scripts are kept for T2 and later measurements as `src/test/org/epics/archiverappliance/retrieval/RetrievalHeapProbe.java`, `scripts/retrieval-heap/run-probe.bash` and `scripts/retrieval-heap/bisect-heap.bash`; on 2026-12-12 at 01:28 UTC the bisection of two INT PVs through them gave the heaps of series 8 again (`work/tmp/rh-check/`).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration, servlet | `./mvnw -B -ntp -Dtest=RetrievalArrayAdmissionTest test`: over frames written by `AnalyzerFixtureData.generateArray`, under settings given through `RetrievalMemoryProtection.deploymentSettings`, which the code before the change has. For an array PV whose declared size of one frame exceeds the request budget: a raw `getData` in each of the nine formats, a `getDataForPVs.json` and the pvAccess action through the real `DataRetrievalServlet` and the real `PvaGetPVData`, each followed by a request within the limits. Beside it: an array PV within the budget, a scalar PV, an array PV whose declared size exceeds the budget as `mat` only, and through `getDataForPVs.json` and the pvAccess action two array PVs that are each within the budget and together above it under the rule of step 3, and two array PVs that are together within it under that rule and above it if their sizes added. The test gives its own fixed parts, values and budget through `deploymentSettings`, and each declared size lies away from the budget on its side by the distance its check table states. Proving runs: the test on the code before the change; the test on the tree of the change; and one run for each mutation, each made in a scratch copy of the tree by `build-mutants.py` of the `test-framework` skill, with the failing cases predicted in the mutation table before the series. The mutations are fixed when the assertions are written, one for each assertion, from these candidates: the declaration for an array removed from `Request.admit`; the type information not passed on the call of one PV, on the calls of `getDataForPVs`, and on the pvAccess action; the value of `mat` replaced by that of the other formats; the element count not used; w replaced by v, so that the sizes of the PVs add; the PVs other than the largest not counted; the fixed part counted for each PV | JDK 21, Linux | The defect is gone: each request above the budget, the pair of PVs above it under the rule included, answers HTTP 400 with the reason naming the declared size and the budget, not committed and with no body, and the pvAccess action fails with the same reason. Kept: each following request, the array PV within the budget, the scalar PV, the array PV of the `mat` case in a format other than `mat`, and the pair of PVs within the budget under the rule are answered with their events. On the code before the change the cases above the budget fail because the request is answered, and the other cases pass; the tree of the change passes every case; each mutation fails the cases predicted for it, for the predicted reason |
| T2 | Integration, one JVM per run | on the classes of the change, one JVM per run with the options of `scripts/run-local-appliance.bash`, its own `-Xmx`, the shipped default settings and no heap dump: the real servlet and the real pvAccess action over frames written by `AnalyzerFixtureData.generateArray`, with only the HTTP response substituted by one that counts the answer and discards it (`RetrievalHeapProbe` through `scripts/retrieval-heap/run-probe.bash`). A request for one frame of 5,529,600 elements reads the window W5 (2011-02-01T23:58:00.000Z to 23:59:15.000Z) and one of 1,405,025 elements the window W1 (23:58:00.000Z to 23:58:45.000Z); the request for 21 frames reads the laser fixture as INT written for the seven days 2011-02-02 to 2011-02-08 (three frames before the start of each day) over 2011-02-01T23:00:00.000Z to 2011-02-08T00:00:00.000Z, the request for 8,640 events the wave fixture written for the 24 days 2011-02-02 to 2011-02-25 (360 frames in the hour before the start of each day) over 2011-02-01T22:00:00.000Z to 2011-02-25T00:00:00.000Z, and the request for three frames of 4,915,200 elements the airy fixture as INT written for 2011-02-02 over 2011-02-01T23:00:00.000Z to 2011-02-02T00:00:00.000Z, as the stores of the Summary hold them (`work/tmp/m6-hypothesis/store/M6/many:2011.pb`, `wave:2011.pb` and `airy:2011.pb`). 86 runs: the frame of 5,529,600 elements as SHORT, INT and DOUBLE in the formats json, raw, qw, jplot, csv, txt, svg and flx and through the pvAccess action, each at the largest heap that ran out of memory and at the smallest heap that answered (54); `getData.mat` for the three types at the heap of the Summary that ran out of memory (448, 480 and 800 MB) and at the smallest heap that answered (6); the json request for the frame of 1,405,025 INT elements at 192 MB, the json requests for 21 frames and for 8,640 events at 256 MB, and the request for three frames of 4,915,200 INT elements at 256 MB as json, as raw and through the pvAccess action (6); and the runs that step 2 adds (20), one frame of 1,405,025 elements in the window W1: json SHORT at 160 MB and DOUBLE at 248 and 256 MB, `getData.mat` INT at 224, SHORT at 192 and DOUBLE at 320 MB (6), and through `getDataForPVs.json` and through the pvAccess action two INT PVs at 192 and 248 MB, three INT PVs at 192 and 312 MB, two SHORT PVs at 192 MB and two DOUBLE PVs at 248 and 376 MB (14). Before the series, three control runs on the classes before the change, a json request for each type at its largest heap that ran out of memory (416, 448 and 864 MB). Beside the series, 21 reference runs at a heap of 2 GB, one for each type in each of the formats raw, qw, jplot, csv, txt, svg and flx over W5, give the number of bytes of a complete answer in those formats. Each run records the commit and the SHA-256 of the classes and of the harness files it used | OpenJDK 21, Linux | The defect is gone: each run at a heap that ran out of memory answers HTTP 400 `Retrieval declared size ... exceeds request budget ...`, with the declared size computed by the rule and the values of step 2 and the budget at 0.20 of the maximum heap that the run prints (for a request for several PVs, which are admitted one at a time, the declared size up to the first PV that takes the request above the budget), the pvAccess action fails with the same reason, and the JVM ends with status 0 and no `OutOfMemoryError`. Kept, as two claims: no run at a heap that answered is refused at admission or runs out of memory; and each such run that the pressure check does not stop is answered completely: in json with every event of its window (one for each PV of one frame, 21 and 8,640 for the requests of the Summary), through the pvAccess action with one sample of the element count for each PV, in `mat` with the events counted from the written answer, and in the other formats with the number of bytes of the reference run of its type and format. A run that the pressure check stops at such a heap holds the first claim and leaves the second Incomplete for that run; it is not run again. Each control run runs out of memory; a control that answers leaves the series Incomplete |
| T3 | System, Tomcat | the four WARs of one build (`./mvnw -B -ntp -o -q package -DskipTests`), alone in a directory, started by `scripts/ui-appliance.sh` in its private network namespace with one generated PV, `scripts/ui-contracts/softioc-fixtures.sh` as the soft IOC, port base 27665, an engine heap of 1 GB, the shipped default settings and a run folder under `work/tmp`. The command archives `SR:GEN:IMG:BOUND` (5,529,600 elements), reads its type information, writes its two frames into the long-term store with `AnalyzerFixtureData` as `scripts/ui-contracts/contract-command.sh` does, and asks with `curl` for a window of one frame. Four starts, one at a time: the build before the change at a retrieval heap of 440 MB as the control, which first exercises every tool call and input format once on small requests and then asks one `getData.json` for the frame; the build of the change at 440 MB; the build of the change at 480 MB; and the build of the change at 2 GB, which gives the bytes of a complete answer in the formats other than json and mat for the check design table below. On the build of the change the requests are a raw `getData` in each of the nine formats, a `getDataForPVs.json`, and the pvAccess action through `pvxcall` when the control start shows that `pvxcall` can name the action, each followed by a request for the generated scalar PV; they follow a check design table written before the driver. Each start records the commit and the SHA-256 of its WARs. Not executed and kept apart in the result: SHORT and DOUBLE inside Tomcat, heaps other than 440 and 480 MB, and the pvAccess action when `pvxcall` cannot name it | OpenJDK 21, Linux, Tomcat 9.0.124, `softIocPVX` and `pvxcall` of an installed EPICS 7.0.10 tree with PVXS 1.5.3 | Control: the retrieval JVM runs out of memory on the request (`OutOfMemoryError` in its console log and the exit of the component), read before the verdicts of the other starts; a control that answers leaves T3 Incomplete. At 440 MB the line `Retrieval memory protection enabled` of the retrieval log states the budget 92,274,688, each request for the frame answers HTTP 400 with the declared size and that budget (the pvAccess action, when run, fails with the same reason), each following request answers HTTP 200 (through the pvAccess action, with the samples of its window), and the retrieval JVM is the same process at the end with no `OutOfMemoryError`. At 480 MB the line states the budget 100,663,296, `getData.mat` answers HTTP 400, and every other request answers HTTP 200 with a complete body, the json answer holding one event of 5,529,600 values (the pvAccess action, when run, returns one sample of 5,529,600 values), with no `OutOfMemoryError`. A request that passes admission and runs out of memory fails T3 and returns the values to step 2 |
| T4 | Suite | `./mvnw -B -ntp verify`; the Maven workflow on the commit | JDK 21; GitHub Actions | Pass |
| T5 | Manual | the build and the link check of the book on the commit | GitHub Actions | The retrieval and configuration pages build and state the declared size of a raw request for arrays and its settings, and the retrieval page states that it does not protect a `mat` request of several events |

Check design of T3, written before its driver. Inputs: `SR:GEN:IMG:BOUND`, type information INT with 5,529,600 elements, two frames written by `AnalyzerFixtureData` (`bound`) before the start of the UTC day of the run, read over the window from 120 s to 45 s before that start, which holds the first frame alone and no earlier event; the generated scalar PV of `ui-appliance.sh` over the last 10 minutes. The budget is the one the line `Retrieval memory protection enabled` of the retrieval log states. Expected values come from the rule and the values of step 2: the frame declares 98,026,561 bytes outside `mat` (5,529,600 times 16.1 in double precision is 89,026,560.000000015, which rounds up to 89,026,561) and 111,282,800 in `mat`.

| Start | Check | Request | Expected | Distance from the budget | State it reads, and the step that sets it |
| --- | --- | --- | --- | --- | --- |
| Control, build before the change, 440 MB | C1 | every tool call and format of the driver on the scalar PV | HTTP 200 with a body; `pvxcall` answers or names why it cannot name the action | none | the archived scalar, set by `ui-appliance.sh` |
| Control | C2 | `getData.json` for the frame | the retrieval JVM ends with `OutOfMemoryError` in its console log; read before the other starts are judged | none | the frames, written by the driver |
| Change, 440 MB | R1 to R9 | raw `getData` in json, csv, txt, svg, mat, raw, flx, jplot and qw | HTTP 400 `Retrieval declared size 98026561 exceeds request budget 92274688` (111282800 for mat), no body | 6.2% and 20.6% above | the budget, read from the retrieval log |
| Change, 440 MB | R10 | `getDataForPVs.json` for the frame | HTTP 400 with the same size and budget | 6.2% above | as R1 |
| Change, 440 MB | R11 | the pvAccess action through `pvxcall`, when C1 shows it can name the action | fails with the same reason | 6.2% above | as R1 |
| Change, 440 MB | S1 | `getData.json` of the scalar PV after each of R1 to R11 | HTTP 200 with events; the retrieval JVM is the same process at the end, with no `OutOfMemoryError` | none | the process id, read at the start and the end |
| Change, 480 MB | A1 to A8 | raw `getData` in json, csv, txt, svg, raw, flx, jplot and qw | HTTP 200 with a complete body: json one event of 5,529,600 values; the other formats the bytes of the same request on the build of the change at 2 GB | 2.6% below | the budget, read from the retrieval log |
| Change, 480 MB | A9 | `getData.mat` | HTTP 400 `Retrieval declared size 111282800 exceeds request budget 100663296` | 10.5% above | as A1 |
| Change, 480 MB | A10 | `getDataForPVs.json` for the frame | HTTP 200, one event of 5,529,600 values | 2.6% below | as A1 |
| Change, 480 MB | A11 | the pvAccess action, when C1 shows it can name the action | one sample of 5,529,600 values | 2.6% below | as A1 |
| Change, 480 MB | S2 | as S1 | as S1, and no `OutOfMemoryError` | none | as S1 |

A request that the pressure check stops at 480 MB is recorded with the bytes it wrote; it is no `OutOfMemoryError` and fails no check of admission, and its completeness is Incomplete. The bytes of A1 to A8 need a fourth start of the build of the change at 2 GB, which only answers these eight requests.

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-12 09:20 to 09:25 UTC | OpenJDK 21.0.13.1, Debian 13 | Pass | `./mvnw -B -ntp -o -Dtest=RetrievalArrayAdmissionTest test`, the test file at SHA-256 2489cf8b7c91f996 in every run, recorded before it. On a copy of commit badb5c39 with only the test added (`RetrievalMemoryProtection.java` at d64effcded4019b9): Tests run 10, Failures 6, the six cases above the budget, each answered where HTTP 400 or the pvAccess failure was expected; the four other cases passed (`work/tmp/m6-impl/t1-before-r2.log`, not tracked). On a copy of the tracked files with the change, the test and the probe (`RetrievalMemoryProtection.java` at 9e92f48914d9d73e, `DataRetrievalServlet.java` at f0baffdea9b2555b, `PvaGetPVData.java` at 42d141a8c2578177): Tests run 10, Failures 0. Eight mutations built by `build-mutants.py` from that copy, each run with the hash of the mutated file equal to the hash it was built with, failed exactly the predicted cases for the predicted reason: the declaration removed and the element count not used, the six cases above the budget; the type not passed by the servlet, its five cases; the type not passed by the pvAccess action, its two cases; the value of `mat` replaced by that of the other formats, the `mat` case; w replaced by v, the pair within the budget, refused with the declared size 11,938,550; the PVs other than the largest not counted, the pair above the budget, answered; the fixed part counted for each PV, the pair within the budget, refused with 10,919,967 (`work/tmp/m6-impl/mutations.json`, `series-t1.log` and `t1-m1.log` to `t1-m8.log`) |
| T2 | 2026-12-12 09:26 to 09:31 UTC for the series, 09:53 UTC for six runs again, 18:05 to 18:07 UTC for four cells on the code of M33 | OpenJDK 21.0.13.1, Debian 13 | Pass | `work/tmp/m6-impl/t2.bash` through `scripts/retrieval-heap/run-probe.bash` on the classes of the change (`RetrievalMemoryProtection.class` 368d637d0bae3433), the verdicts computed by `t2-judge2.pl` from the rule and the values of step 2 (`work/tmp/m6-t2/runs.txt`, `work/tmp/m6-impl/t2-judge2.txt`, not tracked). Controls: the three runs on the classes before the change ran out of memory. The defect is gone: the 40 runs at a heap that ran out of memory answered HTTP 400, or the pvAccess action failed, with the declared size and the budget the rule gives, to the byte, the JVM ending with status 0 and no `OutOfMemoryError`. The first judgement expected the whole size of a request for several PVs and failed four refusals, which stopped at the first PV above the budget; the criterion was then written into this test before six runs ran again, and all six passed (`runs-rerun.txt`, `t2-judge2-rerun.txt`). Kept: none of the 46 runs at a heap that answered was refused or ran out of memory; 42 were answered completely (json events, pvAccess samples, `mat` events, and in the other formats the bytes of the 21 reference runs at 2 GB). The four `getDataForPVs.json` runs for several PVs at 248, 312, 192 and 376 MB wrote the whole answer and were then ended by the memory check of M33; on the code of M33 they ended with status 200 and every event (M33 / T2) |
| T3 | 2026-12-13 00:05 to 01:50 UTC | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124, `softIocPVX` and `pvxcall` of EPICS 7.0.10 with PVXS 1.5.3 | Pass | `work/tmp/m6-t3/run-start.bash` and `t3-command.sh`, port base 27665, engine heap 1 GB; the build before the change has the retrieval WAR SHA-256 bfab7c91ccfcc770 (`RetrievalMemoryProtection.class` 0dfe2ab3bbffcc79), the build of the change `RetrievalMemoryProtection.class` 368d637d0bae3433 (`start-*.identity`, `start-*.log`, not tracked). C1 at the control starts, on the build before the change: the nine formats and `getDataForPVs.json` of the scalar PV answered HTTP 200; `pvxcall` answered `The requested operation is not supported pvaDataRetrievalService`, so R11 and A11 were not run. Control at 448 MB answered the frame completely (22,645,179 bytes, one event of 5,529,600 values), which led to the decision of 2026-12-13; at 384, 416, 432 and 440 MB the retrieval JVM ran out of memory and ended. The change at 440 MB (budget 92,274,688): the nine formats and `getDataForPVs.json` answered HTTP 400 `Retrieval declared size 98026561 exceeds request budget 92274688` (111282800 for `mat`), each following scalar request HTTP 200, the same process at the end and no `OutOfMemoryError`. The change at 480 MB (budget 100,663,296): json and `getDataForPVs.json` answered one event of 5,529,600 values, the seven other formats the bytes of the start at 2 GB (txt after its second line, which names the store path of each run folder), `getData.mat` HTTP 400 with 111282800, the same process and no `OutOfMemoryError` |
| T4 | 2026-12-13 08:33 to 08:47 UTC for the local run; 08:33 to 08:58 UTC and 2026-12-14 01:30 to 01:55 UTC for the Maven workflow | OpenJDK 21.0.13.1, Debian 13; GitHub Actions | Pass | Local run: `./mvnw -B -ntp -o verify` on the tree of commit ece6c274 from `git archive`: Tests run 1429, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS. Maven workflow run 49087713624 on commit ece6c274, first attempt: the JDK 21, Rocky Linux 8.10 and JDK 25 (informational) jobs passed with 1429 tests; the Debian 13 job failed one of 1429, `PVAccessMetadataTest.scanRetainsAnEmptyEnumListAcrossSkippedSamples`, `timed out waiting for PVA update` at line 366 (M21). Recheck: `gh run view 49087713624 --json jobs`. After M21: Maven workflow run 49192148065 on commit 5347f61b, first attempt: the JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) jobs passed, each with 1429 tests, 0 failures and 0 errors, `PVAccessMetadataTest` 14 of 14. Recheck: `gh run view 49192148065 --json jobs` |
| T5 | 2026-12-13 08:34 to 09:15 UTC | GitHub Actions | Pass | Pages workflow run 49087713631 on commit ece6c274: the steps `Build the book` and `Check book links` passed and the site was deployed. The published `retrieval.html` (Last-Modified 08:34:07 GMT) and `configuration.html` (08:34:08 GMT), read with `curl` at 09:14:51Z, carry the declared size of a raw request for arrays, its settings and the statement that a `mat` request of several large events is not protected |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-13 08:33 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 75d995ae (the probe and its scripts), 075f5835 (the change, its test and the book) and ece6c274 (this register). T1, T2, T3 and T5 passed.
- T4 passed with Maven workflow run 49192148065 on 5347f61b, which holds 075f5835; observed 2026-12-14 02:12 UTC.
- Issue #81: body brought in line with the change, closing comment posted, and closed as completed; observed closed at 2026-12-14 05:05:22 UTC with `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/81` (state_reason completed).

##### GitHub Projection

Title: Refuse a raw retrieval of large arrays before it exhausts the heap
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-14)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-14 05:05 UTC; `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/81` read #81 closed as completed after its body was replaced and the closing comment posted under Issue authority: title Refuse a raw retrieval of large arrays before it exhausts the heap, label bug, no milestone

#### M34 - Read cached post-processor files without losing data

Origin: 2aecc361 / M34
Identity History: none
GitHub Issue: #99 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/99)
Status: Complete

##### Summary

On 2026-12-13 the session that keeps the environment repository (jeonghanlee/epicsarchiverap-env) reported two retrieval defects found in its test of cached post-processor files on the build of tag 2026-11 (commit 0f6d1cca); this row records the report, whose two defects a run on this fork confirmed on 2026-12-14 (T1). A PV whose long-term store URL carries `&pp=<operator>` gets cached files beside its `.pb` files.

1. A retrieval with a consolidated operator (mean, min, max, std, count, median, optimized) over cached partitions answers HTTP 200 with an empty data array and logs `Skipping event stream without a desc for pv ... and post processor ...`. The cause the report gives by reading the code: `PlainPBStoragePlugin.getDataForPV` leaves its wrap flag false when cached files exist, so `CallableEventStream` does not call `wrap()`, and `DataRetrievalServlet.consolidateEventStream` sends only the consolidated stream that `wrap()` builds.
2. The choice between the cached file and the raw `.pb` is made once for each request. When one partition of the range has no cached file, its raw data is not read, and `firstSample`, `deadBand` and `ignoreflyers` lose that partition without an error (two partitions with one cached file moved away: `firstSample` from 2 to 1 sample, `deadBand` from 3,437 to 1,637).

The report also notes that `lastSample`, `firstFill`, `lastFill`, `nth` and `ncount` return an empty stream from `wrap()`, so the ETL writes no cache for them and a `pp=` entry for them has no effect and no log line. Its evidence is a run of one PV with its cached files present, moved away and restored, over eleven operators, with a PV without cached files as the control; no changed build was run. Its scripts and evidence are in the environment repository at commit b2cd698 under `tests/pp/proof/bugreport/`; the working tree of that repository no longer holds the folder. On 2026-12-13 the code of this fork at commit 8422e38c reads as the report says: `PlainPBStoragePlugin.getDataForPV` reads the cached files alone when it finds any (its comment assumes that every partition then has one) and then leaves `askingForProcessedDataButAbsentInCache` false, so `CallableEventStream` does not call `wrap()`; `DataRetrievalServlet.consolidateEventStream` sends, for an operator with a consolidated event stream, only the stream that `wrap()` builds. This code predates the fork. The third observation was not read. That session waited for the decision on a fix before it measured `mean_3600` on the long-term store; after the decision that no cached file is used it reported, on 2026-12-14, that it makes no measured run.

##### Scope

- Confirm or reject each reported defect on this fork with a run of the real retrieval over a store with cached files, then decide the change.
- Every operator is computed from the raw files at retrieval. The ETL writes no cached file, and a file that an earlier build wrote is not read; it still leaves the store with its partition.

Out of scope: the cause of `firstSample_3600` files older than their raw files; the bare `NaN` in the JSON answer of an operator, which is M36; and the heap that the ETL of commit 52bbaede needed for 29 `pp` entries, which the changed ETL no longer computes.

##### Completion Criteria

- Each reported defect is confirmed or rejected on this fork by a run of the real retrieval, with its evidence recorded in this detail.
- For each confirmed defect, the retrieval answers as the defect requires: an operator answers, beside cached files of an earlier build and without them, the answer of the same samples in a store without `pp`; a test in the default suite fails on the code before the change.
- The ETL writes no cached file and logs once for each store name and operator that the `pp` entry is not used; the documentation of `pp` says so.

##### Dependencies And Decisions

- Decision Date: 2026-12-13. The owner directed that the report is recorded as a milestone row, not in the Backlog, and that its issue is filed as a bug.
- Decision Date: 2026-12-14. The owner directed that this session works with the session of the environment repository. They agreed that this session runs the reproduction and makes any change of this fork, and that the other session supplies its setup and evidence and runs no parallel reproduction.
- Decision Date: 2026-12-14. The owner decided, as the final design, that an operator with a consolidated event stream is computed from the raw files and its cached files are not used; the session of the environment repository withdrew its preference for a cached read per partition and asked that the ETL then stops writing those files or logs that they are ignored. Reasons: a cached bin of count, std or median cannot be combined like samples, `optimized` is defined by the range of the request, and no known store depends on these files. A cached read per partition, if a user later needs it, is a new row.
- Decision Date: 2026-12-14. After the first run of the checks the owner directed that the limits of the test contract are removed (the reading of the cached files, the last event before the range, `ignoreflyers`, a compressed store, the other operators, a waveform and the retrieval over PVAccess) and that the work goes on with the revised contract; the services of the host may be restarted for it, which the in-process call of `PvaGetPVData` makes unnecessary.
- Decision Date: 2026-12-14. The revised checks showed two differences on the changed code that the design cannot remove: `deadBand` keeps the last value it wrote across partitions, so a partition computed from the raw file after one read from a cached file answers other samples than the control (same count, other times), and `firstSample_3600` over PVAccess loses the last sample before a range that starts at a partition read from a cached file (2 events against 3). The owner decided that no cached file is read or written for any operator: every operator is computed from the raw files, and a `pp` entry only logs its warning. This replaces the decision of the same day that kept the cached read for the operators without a consolidated event stream.
- Decision Date: 2026-12-14. The owner decided the rule for the sample before a range that starts without a sample: the answer of an operator starts with that sample as a point of its own, which takes no part in the values of the bins of the range; with a sample exactly at the start, no sample before the range is answered. The rule is what the operators did before this work, read from `SummaryStatsPostProcessor` and `FirstSamplePP`; it was not stated in the book. The operators follow it only for a range that starts where a partition starts; a range that starts inside a partition is M37, and the book states both.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-14
Implementation Authorization: 2026-12-14
Superseded Plan Artifacts: none

1. Reproduce each reported defect on this fork with the real retrieval over a store with cached files, and record the result. Closed by T1.
2. `PlainPBStoragePlugin.getDataForPV`: for every operator list the raw files and wrap them; no cached file is looked up. `DataRetrievalServlet` and `PvaGetPVData` both read through this method. Closed by T2, T3 and T4.
3. `PlainPBStoragePlugin.runPostProcessors`: write no file and log one warning for each store name and operator in the lifetime of the process, which names the store and the operator; a warning for each PV or each ETL run would fill the log. `postProcessorPathsOf` is not changed: it still lists the file of every `pp` operator, so a file that an earlier build wrote leaves the store with its partition. `PlainPBPostProcessorCleanupTest` takes its cached files from the test data of T3 instead of the ETL. The private code that wrote the cached files is removed, and `ETLPostProcessorTest`, which asserted the cached read, is removed. Closed by T3, T4 and T5.
4. The two `policies.py` (default and tests) no longer add `&pp=firstSample&pp=firstSample_3600` to the long-term store of the `Default` policy; a PV archived before keeps its stored URL and logs the warning. Closed by T5.
5. The description of `pp` in the Javadoc of `PlainPBStoragePlugin` and in the book states that the entry is not used, and the book states the rule for the sample before the range. T5 closes the build and the links; the text is closed by the second-person review of the change before its commit.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | the retrieval of one PV with cached files over eleven operators, with the cached files present and with one moved away, and a PV without cached files as the control | JDK 21, Linux | Each reported defect is confirmed or rejected with its evidence |
| T2 | Integration, code before the change | `RetrievalCachedPostProcessorTest` as written for T3, run on the code before the change of items 2 and 3 | JDK 21, Linux | The answer checks of the operators with a consolidated event stream fail on an empty answer in every state, because the ETL of that code writes their files; the listings of the files and the ETL check fail on those files; the checks on the control PV pass |
| T3 | Integration | `RetrievalCachedPostProcessorTest` in the default suite: the shipped `ETLJob` writes the store and the real `DataRetrievalServlet` answers, with only the HTTP transport substituted; contract below | JDK 21, Linux | Every check passes |
| T4 | Mutation | scratch copies of the changed tree, one for each row of the table below, run through T3 | JDK 21, Linux | Each copy fails the assertions that its row names, for the reason the row names |
| T5 | Suite | `./mvnw -B -ntp verify`, and the build of the book with its link check | JDK 21, Linux | No failure |
| T6 | Integration, network | `unshare -rn bash scripts/release-verification/run-integration.sh` with `RetrievalOperatorRequestTest`, `DataRetrievalServletTest`, `PvaGetPVDataTest` and `PvaOperatorMemoryNetworkTest`: the WARs of the changed code in a Tomcat, with HTTP and PVAccess over the loopback of a private network namespace | JDK 21, Linux, Tomcat 9.0.124, EPICS base 7.0.10 with pvxs 1.5.3 | No failure |
| T7 | System | the workflows of the pushed commit | GitHub Actions | Every job succeeds |

Test contract of T3, in its third form of 2026-12-14. Each state is one test method with its own stores in a temporary folder, so no check reads the state of another.

- Data: 1 Hz samples over the first three hourly partitions of the year 2011, a fixed year so that the files of an earlier build keep matching the range. The value is the second in the year, except for one sample in the middle of each hour that is 1,000,000 higher (a flyer) and a stretch of 201 samples around the boundary of the second and third hour that keeps one value. The sample at the first second of the second hour is left out, so that R3 starts without a sample. The control PV holds the same samples in a store without `pp`. A second PV and its control hold a waveform of four elements with the same times.
- Operators: retrieval is asked for one user argument for each entry of the operator registry (29), among them `firstSample_3600`, `deadBand`, `flyers_3600_3`, `ignoreflyers_3600_3`, the six 3600 s statistics, `mean_900` and `optimized_100`. The test fails when the registry does not know one of its arguments. The store of the scalar PV carries a `pp` entry for the twelve operators that have files of commit 52bbaede: with an entry for all 29 the ETL of that commit exhausted a heap of 2 GB, so T2 could not run with more. A probe on that code with one entry at a time and a heap of 512 MiB (`work/tmp/m34/mut/T2/probe-summary.txt`, not tracked) ended on the heap for `optimLastSample_100` alone and passed for the 16 other entries; that operator is defined by the range of a request, and the ETL gave it none. The changed ETL computes no operator, so the path is gone.
- States of the store, each confirmed by a listing of its files, collected with the other checks: S1, as the ETL of the changed code leaves it, the raw files alone; S2, every file that the ETL of commit 52bbaede wrote for twelve of the operators present beside the raw files (30 files; that ETL wrote no file of the six 3600 s statistics for the last partition of its run); S3, the same with the files of the second hour left out. S1 and S2 are run for a store in a folder and for a store with `compress=ZIP_PER_PV`; the waveform PV runs S1 and S2 with `firstSample_3600` and `mean_3600`.
- Ranges: R1, the first two hours from the start of the first partition; R2, from the middle of the second hour to the end of the third; R3, the second and third hour from the start of the second partition.
- Answer checks: in each state and range the data of the answer equals that of the control PV as a whole (time, value, severity, status), over `getData.json` of the real `DataRetrievalServlet` and over the real `PvaGetPVData` action called in process; only the HTTP transport and the PVAccess transport are substituted. S1 covers every operator; S2 and S3 the twelve that have files.
- Expected values that do not come from the product, on the control PV: for R1 the first hour answers `count_3600` 3600, `min_3600` 0, `max_3600` 1001800 and `mean_3600` (6478200 + 1000000) / 3600 within 1e-6; `count_3600` answers 3600 and 3599 for the two hours of R1; `firstSample_3600` answers over HTTP the values 0 and 3601 for R1 and 1005400 and 7100 for R2, and no other; `flyers_3600_3` answers for R1 the two samples in the middle of the hours and no other.
- The rule for the sample before the range, decided on 2026-12-14 and written into the book, checked here for a range that starts where a partition starts (R3): when the range starts without a sample, the answer of an operator starts with the last sample before the range as a point of its own, which takes no part in the values of the bins of the range. For R3 the control answers `mean_3600` 3599 and the means of the two hours, `count_3600` 1, 3599 and 3600, `min_3600` 3599, 3601 and 7100, `max_3600` 3599 and the two flyers, `firstSample_3600` 3599, 3601 and 7100, and `deadBand` and `ignoreflyers_3600_3` 3599 first. The expected values are computed in the test from the rule of the data, not read from an answer.
- The ETL check: its store has a name that no other test of the suite uses, because the warning is logged once for a store name in the JVM that the tests share. After the ETL run the store holds the raw files alone, and the log holds one warning for each of the twelve `pp` entries that names the store and the operator; a second ETL run of the same store adds no warning.
- The files of S2 and S3 are written by the ETL of commit 52bbaede over the same samples and kept as test data with their SHA-256 and the command that wrote them; the changed code writes no such file, and a file built by hand is not used.
- The JSON answer of `kurtosis_3600` and `skewness_3600` over R3 holds a bare `NaN`, which a JSON parser refuses; the test quotes it before parsing. This is the answer of the code before the change too and is M36.
- A retrieval through a Tomcat and a PVAccess server over the network is T6: four existing integration tests, which ask for raw data and for operators over stores without `pp`. A store with `pp` entries over the network is not run; T3 covers it at the two actions.

Mutation table of T4. X0 is the changed tree with a comment added, which must pass.

| ID | Change | Expected failing assertions |
| --- | --- | --- |
| X1 | an operator reads its cached files alone when the store holds any, as before the change | the answer checks of S2, S3, S2 zip and S2 waveform; S1, the expected values on the control PV and the ETL check pass |
| X2 | the raw files are not wrapped | the expected values on the control PV, and the answer checks of the operators with a consolidated event stream on "the control answers no event" |
| X3 | the last event of the partition before the range is read without the operator | the values of R3 on the control PV that the rule for the sample before the range gives |
| X4 | the ETL writes a file for every `pp` entry | the listing of the files of every state and of the ETL check |
| X5 | the warning is logged at every ETL run | the ETL check, on the warnings after the second run |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-14 17:20 UTC | OpenJDK 21.0.13.1, Linux, HEAD 52bbaede with one uncommitted test | Pass | both defects confirmed, see below |
| T2 | 2026-12-14 19:50 UTC | OpenJDK 21.0.13.1, Linux, a copy of the tree with the change of `PlainPBStoragePlugin` taken back | Pass | 8 of the 10 test methods fail as expected, see below |
| T3 | 2026-12-14 19:49 UTC | OpenJDK 21.0.13.1, Linux, HEAD 52bbaede with the uncommitted change | Pass | 10 test methods run, no failure, see below |
| T4 | 2026-12-14 19:51 to 19:54 UTC | OpenJDK 21.0.13.1, Linux, one copy of the changed tree for each row | Pass | X0 passes and X1 to X5 each fail the assertions predicted, see below |
| T5 | 2026-12-14 22:15 to 22:30 UTC | OpenJDK 21.0.13.1, Linux, HEAD 52bbaede with the uncommitted change | Pass | on the files as committed, after the last change of the code, the policies and the book: `./mvnw -B -ntp verify` 1439 tests, no failure, 1 skipped (the method that writes the test data), BUILD SUCCESS; `sh scripts/build-book.sh` 1365 links in 23 pages, 0 fail; the SHA-256 of the changed files was the same after the run as before it; logs `work/tmp/m34/t5-verify.log` and `t5-book.log` (not tracked) |
| T6 | 2026-12-14 20:14 to 20:35 UTC | OpenJDK 21.0.13.1, Linux, Tomcat 9.0.124, EPICS base 7.0.10 with pvxs 1.5.3, the WARs built at 20:14 UTC from HEAD 52bbaede with the uncommitted change | Pass | 14 tests, no failure: `DataRetrievalServletTest` 2, `PvaGetPVDataTest` 4, `PvaOperatorMemoryNetworkTest` 2, `RetrievalOperatorRequestTest` 6; log `work/tmp/m34/it-run.log` (not tracked) |
| T7 | 2026-12-14 23:26 to 23:48 UTC | GitHub Actions | Pass | Maven workflow run 49419384384 on commit f45797ed (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/49419384384): success; the jobs JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) all success, each with 1439 tests, 0 failures, 0 errors and 1 skipped, and `RetrievalCachedPostProcessorTest` with 11 tests, 0 failures and 1 skipped in each. Deploy docs to GitHub Pages run 49419384420 on the same commit: success. Recheck: `gh run view 49419384384 --json conclusion,jobs` |

T1 ran as `RetrievalCachedPostProcessorTest` (not committed; SHA-256 d15587ad312a7404e54b45770098ad667b71f182fa30e50c368fa247b7318da4): the shipped `ETLJob` wrote the cached files of the eleven operators from three hourly partitions of 1 Hz samples, and the real `DataRetrievalServlet` answered a range of the first two, with only the HTTP transport substituted. The control PV held the same samples without cached files and answered events of both hours for every operator. The test fails on this code. Its log is `work/tmp/m34/t1-final.log` (not tracked; SHA-256 065164489275348a4f1591c2e907c8b8f68fa8c3c6033a6fc1369bbe32496556).

- Defect 1 confirmed: mean, min, max, std, count and median over 3600 s, `mean_900` and `optimized_100` answered no event with both cached files present.
- Defect 2 confirmed: with the cached file of the second hour moved away, `firstSample_3600` answered 1 and 0 events for the two hours, `deadBand` 1800 and 0, and `ignoreflyers_3600_3` 3600 and 0; with both cached files each answered both hours.

T2 to T5 were run again after each change of the test; the results recorded are those of the last run, on `RetrievalCachedPostProcessorTest` with SHA-256 359c0ad0c4909924a24f1a0853438813d885663a941c446660bc5232643efe26 and the changed `PlainPBStoragePlugin.java` with SHA-256 9b53e133c3712fd018a5b524170621eac1580dc5417ad1d5e73857e3eb3b705e, or its form at 52bbaede for T2. After these runs the Javadoc of that file and the message of the exception that refuses `pp` with `reducedata` lost the clause on the reason, which no longer holds; no other line changed, `PlainPBStoreUrlTest`, which reads that message, passed again, and the file then has SHA-256 7f9cad4432f57904e0ea3258d67d32e297060028d747ea2b3ba8fe718dadc56c. The logs are under `work/tmp/m34/` (not tracked): `mut/T2/run.log`, `t3.log`, and `mut/<ID>/run.log` with the prediction written before the run in `mut/<ID>/prediction.txt` and the hashes of the file before and after the change in `mut/<ID>/hashes.txt`. The test has 11 methods; the one that only writes the test data is skipped.

- T2: 8 of the 10 methods fail: the listing of the files, the answer checks and the ETL check fail in every state, because that ETL writes the files and that retrieval reads them. The two methods of the expected values on the control PV pass.
- T3: together with `PlainPBPostProcessorCleanupTest`, 14 tests run, no failure, 1 skipped.
- T4: X0 passes. X1 fails 4 methods, those of S2, S3, S2 zip and S2 waveform, on the answers. X2 fails 9 methods: the expected values on the control PV, and the answer checks of the operators with a consolidated event stream on "the control answers no event". X3 fails 3 methods: for R3 the control answers 2 values where the rule gives 3 for `mean_3600`, `count_3600`, `min_3600` and `max_3600` (`count_3600` 3599 and 3600 without the 1 of the sample before the range), and the two waveform methods fail where the PVAccess action throws `UnsupportedOperationException`, as in the earlier series; the `firstSample_3600`, `deadBand` and `ignoreflyers_3600_3` checks of R3 pass under X3, because the sample before the range reaches the answer without the operator too. X4 fails the listing of the files in the 8 methods that list them. X5 fails only "warnings after a second ETL run".
- In an earlier series, with a sample at every second, X3 failed only in the two waveform methods and was not proven; the owner then decided the rule for the sample before the range (Dependencies And Decisions), the data lost its sample at the start of the second hour, and X3 is now proven by the values of R3. The `UnsupportedOperationException` comes from the change X3 alone: for the waveform PV and `mean_3600` over R2 and R3, the raw waveform sample that X3 lets through sets the type of the PVAccess answer to a waveform, and the scalar means that follow cannot be written as one (`ScalarValue.getValues` from `PvaMimeResponse.consumeEvent`). The unchanged code sends no raw sample ahead of a summary, and the same requests pass in T3.
- `ETLPostProcessorTest` asserted that retrieval reads a cached file (a pass-through operator had to answer fewer events than the raw data); in a run of the suite at 19:10 UTC it failed on the changed code with 432000 events against 432000, the one failure of 1439 tests, and was removed. Decision Date: 2026-12-14.

Observed in the runs of T1 from file names and sizes only, content not read and cause not examined: the last partition that one `ETLJob` run moved got no cached file of the six 3600 s statistics, and its `mean` (`mean_900`) and `optimized_100` files were smaller than those of the earlier partitions (83 against 99 and 98 bytes, 183 against 232 and 231 bytes).

##### Closure Evidence

- Landed on origin/master, observed 2026-12-14 23:26 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: f45797ed (the change, the tests, the test data, the book and this register). T1 to T7 passed.
- Issue #99: body brought in line with the change, closing comment posted (comment 7719346939), and closed as completed; observed closed at 2026-12-15 00:58:30 UTC with `gh issue view 99` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/99` (state_reason completed).

##### GitHub Projection

Title: Cached post-processor files lose retrieval data
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-15)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-15 00:58 UTC; `gh issue view 99` read #99 CLOSED after the body edit, the comment and the closure under Issue authority: title Cached post-processor files lose retrieval data, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-15T00:58:30Z

#### M36 - Write a value that is not a number as the same string in every JSON answer

Origin: 2aecc361 / M36
Identity History: none
GitHub Issue: #100 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/100)
Status: Complete

##### Summary

The row was first named "Answer a value that is not a number as valid JSON" and covered `getData.json` alone; on 2026-12-15 the owner chose the representation and widened it to every JSON answer that carries a sample value (Dependencies And Decisions).

`getData.json` writes the value of a sample with the text of the number: `JSONResponse.consumeEvent` writes `evnt.getSampleValue().toJSONString()`, and `ScalarValue.toJSONString` returns `value.toString()` (`VectorValue.toJSONString` does the same for each element). A value that is not a number is therefore written as a bare `NaN`, which is not JSON. On 2026-12-14 the test of M34 received `"val": NaN` from the real servlet for `kurtosis_3600` and `skewness_3600` over a range (M34 / T3), and the parser of `json-simple` refused the answer; the test quotes the token before parsing. T1 confirmed that a raw sample whose value is NaN is written the same way and an infinite value as `Infinity` or `-Infinity`. Read from the code and not run: the bundled viewer (`viewer.js`) reads `getData.json`, so `JSON.parse` of a browser fails for such a PV.

The code predates the fork. The value has been written through `toJSONString` since commit 15e46159 of 2015-02-13; the oldest commit of this repository, a949151c of 2015-05-06, already holds it. The `qw` format was given `if(valJS.equals("NaN")) { valJS = "null"; }` by commit d4b783ad of 2017-02-25 ("Return NaN's as null"); the `json` format was not.

##### Scope

The representation, for a value of type double or float: NaN is the string `"NaN"`, positive infinity `"Infinity"` and negative infinity `"-Infinity"`; every finite number is written as today. It holds for a scalar, for each element of a waveform and for each double or float field of a structure value.

- The answers that write a sample value as JSON, as read from the code on 2026-12-15:
  - `getData.json` and `getDataForPVs.json` (`JSONResponse`, through `SampleValue.toJSONString`): a bare `NaN`, `Infinity` or `-Infinity` today (T1).
  - `qw` (`QWResponse`): `null` for a scalar NaN, a bare `Infinity` and `-Infinity`, and a bare token inside a waveform, because it compares the whole text with `NaN`.
  - `jplot` (`JPlotResponse`, through `SampleValue.toString`): a bare token.
  - `getDataAtTime` of retrieval (`GetDataAtTime`) and of the engine (`GetDataAtTimeEngine`): they parse `toJSONString` back with `JSONValue.parse`, which returns `null` for a text it cannot parse, so a scalar NaN and a whole waveform with one such element are answered as `null`.
  - A structure value, the type `DBR_V4_GENERIC_BYTES`, whose sample value is a `ByteBufSampleValue` (`PBV4GenericBytes`): `ByteBufSampleValue.toJSONString` writes it through `json-simple`, which gives `null` for such a field. T3 ran a structure through `getData.json` and `getDataAtTimeForAppliance`.
- The readers of these answers in this repository handle the strings:
  - the viewer (`retrieval/staticcontent/viewer/viewer.js`), which reads `getData.json` with `response.json()` and draws only finite numbers;
  - the measure page of mgmt (`mgmt/staticcontent/js/retrieval.js`), which parses `getData.json` with `JSON.parse`;
  - the browse pages of mgmt (`mgmt/staticcontent/js/browse/api.js`), which read `getData.json` and `getDataAtTime`;
  - the sample script `docs/book/src/samples/getDataToCsv.bash`, which reads `getData.json` with `jq`; `jq` 1.7 turns a bare `NaN` into `null`.
- The book (`docs/book/src/retrieval.md`) states the representation.
- The quoting of `NaN` in `RetrievalCachedPostProcessorTest` is removed.

Out of scope:
- `csv`, `txt` and `flx`, which write the value as text and already show `NaN`.
- `svg`, whose path is not drawable with such a value; a defect of its own if it is to be handled.
- `raw`, `mat` and the pvAccess answer, which carry the binary value.
- That a summary operator over a waveform answers the value of its first element, seen in T1 and not examined.
- A JSON answer that carries no sample value (the reports and the other BPL calls).

##### Completion Criteria

- For a scalar and a waveform PV of type double and of type float, and a structure PV of type `DBR_V4_GENERIC_BYTES` with a double field, that hold NaN, positive infinity and negative infinity samples, every answer of the Scope is accepted by a strict JSON parser and carries the three strings where those values are, for raw data and for an operator; the finite values are written as before. A test in the default suite fails on the code before the change.
- Each reader of the Scope shows or writes such a sample without failing: the viewer does not draw it and lists it, the measure page counts it, the browse pages and the sample script give it as text.
- The book states the representation and names the answers it covers.
- The quoting of `NaN` in `RetrievalCachedPostProcessorTest` is removed and that test passes.

##### Dependencies And Decisions

- Decision Date: 2026-12-14. The owner directed that the finding is recorded as a milestone row and a bug.
- Decision Date: 2026-12-15. The owner chose the strings `"NaN"`, `"Infinity"` and `"-Infinity"` over `null`, because a reader tells the three apart, and directed that every JSON answer that carries a sample value follows it in this row, so that one value is not written three ways. A client that reads the answers with the `json` module of Python receives a float NaN today and will receive a string. Writing `null`, as `qw` does for a scalar NaN, was the alternative.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-15
Implementation Authorization: 2026-12-15
Superseded Plan Artifacts: none

1. Reproduce with a stored NaN sample and an infinite sample through the real servlet, raw and with an operator. Closed by T1.
2. `ScalarValue.toJSONString` and `VectorValue.toJSONString` (`src/main/org/epics/archiverappliance/data`): a `Double` or `Float` that is NaN or infinite is written as `"NaN"`, `"Infinity"` or `"-Infinity"`; any other value as today. `getData.json`, `getDataForPVs.json` and both `getDataAtTime` read the value through this method; `getDataAtTime` parses it back with `JSONValue.parse`, which then gives the string. Closed by T2, T3 and T4.
3. `QWResponse`: the replacement of `NaN` by `null` is removed, so `qw` writes what item 2 writes. `JPlotResponse`: the value is written with `toJSONString` instead of `toString`. Closed by T2, T3 and T4.
4. `ByteBufSampleValue`: a double or float field, scalar or array, that is NaN or infinite is put into the map as the string of item 2, so that `json-simple` writes it and not `null`. Closed by T2, T3 and T4.
5. The viewer (`viewer.js`) lists a string value as the string, without the quotes that `JSON.stringify` adds, and does not draw it. The measure page and the browse pages of mgmt and `getDataToCsv.bash` are changed only where T6 shows a failure. Closed by T6.
6. `docs/book/src/retrieval.md` states the representation, the answers it covers, and that a client that read a bare token, such as the `json` module of Python, now receives a string. T5 closes the build and the links; the text is closed by the second-person review before the commit.
7. `RetrievalCachedPostProcessorTest` parses its answers without quoting `NaN`. Closed by T3.
8. The title and the body of issue #100 are brought in line with the Scope under their own authority.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `getData.json` of the real `DataRetrievalServlet`, with only the HTTP transport substituted, for a scalar PV and a waveform PV that hold a NaN sample and an infinite sample, raw and with `mean_3600`; the answer is given to a JSON parser | JDK 21, Linux | The defect is confirmed or rejected for each case with its evidence |
| T2 | Integration, code before the change | `RetrievalJsonNotANumberTest` as written for T3, on a copy of the tree with the changes of items 2 to 4 taken back | JDK 21, Linux | Every answer check of a PV that holds a NaN or infinite value fails, by a refused parse or a `null` where the contract expects a string; the checks of the finite values pass |
| T3 | Integration | `RetrievalJsonNotANumberTest` in the default suite, contract below, and `RetrievalCachedPostProcessorTest` | JDK 21, Linux | Every check passes |
| T4 | Mutation | one scratch copy of the changed tree for each row of the table below, run through T3 | JDK 21, Linux | X0 passes; each other copy fails the checks its row names, for the reason it names |
| T5 | Suite | `./mvnw -B -ntp verify`, `bash scripts/ui-routine-checks.bash`, and the build of the book with its link check | JDK 21, Linux, Node | No failure |
| T6 | System, browser | the WARs of the changed code on a real appliance started by `scripts/ui-appliance.sh`, with a soft IOC that serves a scalar `ai` and a waveform of doubles given NaN, `inf` and `-inf` by `caput`; contract below | JDK 21, Linux, Tomcat 9.0.124, EPICS base 7.0.10 with pvxs 1.5.3, Chromium | Every check passes |
| T7 | System | the workflows of the pushed commit | GitHub Actions | Every job succeeds |

Test contract of T3. Each check reads only the stores that its own method writes, in a temporary folder.

- PVs, each in a store written by the shipped writer, seven samples a minute apart from the start of 2011 whose values are 1, NaN, 2, +Infinity, 3, -Infinity and 4: a scalar of type `DBR_SCALAR_DOUBLE` and one of `DBR_SCALAR_FLOAT`; a waveform of three elements of type `DBR_WAVEFORM_DOUBLE` and one of `DBR_WAVEFORM_FLOAT`, whose middle element takes the value; a structure of type `DBR_V4_GENERIC_BYTES` whose value field is a double, built as a `PVAStructure` and stored with its bytes, as `GenericStructureTest` does. A control PV of each type holds 1 to 7 and no other value.
- Answers, through the real `DataRetrievalServlet` with only the HTTP transport substituted: `getData.json` raw for every PV and with `mean_60` for the scalars; `getDataForPVs.json` with the scalar and the waveform of type double; `getData.qw` and `getData.jplot` raw for the scalars and waveforms; `getDataAtTime` of retrieval at the time of each sample, which needs the request body that `PVsMatchingParameter.getPVNamesFromPostBody` reads, added to `ServletTransportFixture`.
- Checks: each answer is parsed by `JSONValue.parseWithException` of `json-simple`, which refuses a bare token. Each value is compared with the value that the rule gives for its sample: a finite double or float is the number whose text is `Double.toString` or `Float.toString` of the stored value, as before the change; NaN is `"NaN"`, positive infinity `"Infinity"` and negative infinity `"-Infinity"`. For `mean_60` the bin of each sample holds that sample alone, so the rule gives the same value. Every answer of a control PV equals, byte for byte, the answer of the same request on the code before the change, kept in T2.
- The expected values come from the list of stored values and the rule, not from an answer.
- Not covered here: `getDataAtTime` of the engine, which answers from the buffers of a channel and is T6; the readers, which are T6.

Test contract of T6. The appliance is started by `scripts/ui-appliance.sh` in its private network namespace from a folder that holds the four WARs of one build and nothing else, given with `--war-source`; the run records the SHA-256 of the WARs and the build line of the appliance log. A soft IOC adds the records `M36:SCALAR` (`ai`, `PREC` 3) and `M36:WAVE` (`waveform` of three doubles) to the generated ones. The command archives the two PVs with `MONITOR` and, once both are being archived, gives them six steps with `caput`, the scalar the value and the waveform `1 value 2`, for the values 1, `nan`, 2, `inf`, 3 and `-inf`, each read back with `caget` before the next and two seconds apart. The driver (Node, `playwright-core`, Chromium) then runs the checks of the table; a check that a page cannot complete within its bound records the reason and the other checks run. The first two runs, on 2026-12-15, were rehearsals: the first took the WARs of an older build that `target` also held, and the second found a defect of the change in the viewer and of the driver in the address of the browse page; neither is counted.

Check design table of T6. The expected value of every check comes from the six steps that the command gives with `caput`, under the condition that the two PVs are created in this run, so that their archived samples are the six steps alone. The control run uses the WARs of commit b8276711, built from `git archive` of it, and the static content inside them.

| ID | Claim (clause) | Input and readiness | Expected | On the control |
| --- | --- | --- | --- | --- |
| C1 | `getData.json` is JSON (Completion Criteria 1) | the answer for `M36:SCALAR` over the run, after its HTTP answer ends | `JSON.parse` accepts it | fails |
| C2 | it carries the strings (CC 1) | the same answer | the last six values are 1, `"NaN"`, 2, `"Infinity"`, 3, `"-Infinity"` | fails |
| C3, C4 | the same for `M36:WAVE` (CC 1) | the answer for `M36:WAVE` | C3 parses; C4 the middle elements as in C2 | fail |
| C5 | the finite elements of a waveform stay numbers (CC 1) | the answer of C3 | the first and last element of each of the six samples are 1 and 2 | fails |
| C6 to C11 | `getDataAtTime` of retrieval is JSON and gives the step (CC 1) | for step i, a POST of both names at the time at which the command read step i back with `caget`, plus 500 ms, after its answer ends; the sample of the step lies before that time and the next step comes at least two seconds after it, a margin of 1.5 s against a time resolution of 1 ms | each answer parses and gives the value of step i for both PVs | steps 0, 2 and 4 pass, 1, 3 and 5 fail (a scalar `null`, a whole waveform `null`) |
| C12 | `getDataAtTime` at the present time, which the engine answers from its buffers (CC 1) | a POST without `at` | `"-Infinity"` for both PVs | fails (`null`) |
| C13 to C15 | `getDataToCsv.bash` writes the word (CC 2) | the script over the run for both PVs, after it exits | exit status 0; the value column of the last six rows of each file is 1, `NaN`, 2, `Infinity`, 3, `-Infinity` (for the waveform, the middle element) | C13 passes; C14 and C15 fail (an empty field, `1.7976931348623157e+308`) |
| C16 | the viewer reads the answer (CC 2) | `archViewer.html` with `M36:SCALAR` over the run; readiness: the status line is not empty, bound 60 s | the status line reads `1 signals retrieved.` | fails (`could not be read`) |
| C17 | the viewer lists the words and draws the numbers (CC 2) | the Data tab after a click; readiness: its table exists, bound 60 s | the Value column of the last six rows is 1, `NaN`, 2, `Infinity`, 3, `-Infinity` | fails |
| C18, C19 | the measure page of mgmt measures it (CC 2) | `retrieval.html`, `M36:SCALAR`, the last hour; readiness: a row in the table or a text in the error line, bound 60 s | no error; the Samples column is 6 | fail |
| C20, C21 | the browse page shows the latest value (CC 2) | `index.html#pv=M36:SCALAR&pv=M36:WAVE`; readiness: the value cell of each row has a child or a title, bound 60 s | `-Infinity` for the scalar, `array of 3` for the waveform | fail (an empty cell) |
| C22 | no page throws (CC 2) | the errors that the pages of C16 to C21 raised | none | passes |

The run on the changed code passes all 22 checks. The control run fails the checks that its column names for the reason it names; a check that fails there for another reason is examined before the run of the changed code. Size: 22 checks, two appliance runs (the control and the changed code), no rerun.

Mutation table of T4. X0 is the changed tree with a comment added, which must pass.

| ID | Change | Expected failing checks |
| --- | --- | --- |
| X1 | `ScalarValue.toJSONString` writes a scalar as before | the scalar answers of `getData.json`, `getDataForPVs.json`, `qw` and `getDataAtTime`, on a refused parse |
| X2 | `VectorValue.toJSONString` writes each element as before | the waveform answers of `getData.json`, `getDataForPVs.json`, `qw` and `getDataAtTime` |
| X3 | the rule is applied to `Double` and not to `Float` | the answers of the scalar and the waveform of type float |
| X4 | negative infinity is written as `"Infinity"` | the value of the sixth sample in every answer |
| X5 | `QWResponse` replaces `"NaN"` by `null` | the `qw` answers, on a `null` where `"NaN"` is expected |
| X6 | `JPlotResponse` writes the value with `toString` | the `jplot` answers, on a refused parse |
| X7 | `ByteBufSampleValue` puts the double as it is | the structure answers, on a `null` where a string is expected |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-15 01:17 UTC | OpenJDK 21.0.13.1, Linux, HEAD b8276711 with one uncommitted test | Pass | the defect is confirmed, see below |
| T2 | 2026-12-15 02:06 UTC | OpenJDK 21.0.13.1, Linux, HEAD b8276711 with the change of items 2 to 4 taken back | Pass | see below |
| T3 | 2026-12-15 02:07 UTC | OpenJDK 21.0.13.1, Linux, HEAD b8276711 with the uncommitted change | Pass | see below |
| T4 | 2026-12-15 02:08 to 02:10 UTC | OpenJDK 21.0.13.1, Linux, one copy of the changed tree for each row | Pass | X0 passes and X1 to X7 each fail the checks predicted, X3 after one corrected prediction, see below |
| T5 | 2026-12-15 02:09 to 02:23 UTC | OpenJDK 21.0.13.1, Node 24.16.0, Linux, HEAD b8276711 with the uncommitted change | Pass | see below |
| T6 | 2026-12-15 02:49 to 02:59 UTC | OpenJDK 21.0.13.1, Linux, Tomcat 9.0.124, EPICS base 7.0.10 with pvxs 1.5.3, Chromium headless shell 1248 through playwright-core 1.64.1 | Pass | 22 of 22 on the changed code; the control run failed the 17 checks its column names; see below |
| T7 | 2026-12-15 03:40 to 04:03 UTC | GitHub Actions | Pass | Maven workflow run 49456936272 on commit 42f4be9f (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/49456936272): success; the jobs JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) all success, each with 1449 tests, 0 failures, 0 errors and 2 skipped, and `RetrievalJsonNotANumberTest` with 4 tests, 0 failures and 1 skipped in each. Deploy docs to GitHub Pages run 49456936305 on the same commit: success. Recheck: `gh run view 49456936272 --json conclusion,jobs` |

T1 ran as `RetrievalJsonNotANumberTest` (not committed; SHA-256 7dadd8658063b565bfcb523961a8cb51df493b64c41c4fe945d82f15bef42a59): a scalar PV and a waveform PV of three elements in a store written by the shipped writer, seven samples a minute apart in 2011 whose values are 1, NaN, 2, +Infinity, 3, -Infinity and 4 (for the waveform, the middle element), and `getData.json` of the real `DataRetrievalServlet` with only the HTTP transport substituted, for raw data, `mean_60` and `mean_3600`. Its log is `work/tmp/m36/t1.log` (not tracked; SHA-256 eb0541af762bea92fb9eae687a683607c60509b36d6d2913369f3057d70df58d).

- The parser of `json-simple` refused 4 of the 6 answers: the scalar raw, `mean_60` and `mean_3600`, and the waveform raw. They hold `"val": NaN`, `"val": Infinity` and `"val": -Infinity`, and for the waveform `[1.0,NaN,2.0]`; the `mean_3600` of the scalar is a single bin with `"val": NaN`.
- The waveform with `mean_60` and `mean_3600` answered `1.0` for every bin, a number, so those two answers parsed. The value is that of the first element; whether a summary of a waveform answers its first element by design was not examined here.
- The raw scalar answer was given to the `json` module of Python 3, which read the values as `nan`, `inf` and `-inf`, and to `JSON.parse` of Node.js, which refused it at the first `NaN`. The bundled viewer reads `getData.json` with `response.json()` (`viewer.js`), which follows the same grammar as `JSON.parse`; no browser was run.

T2 to T6 ran with `RetrievalJsonNotANumberTest` of SHA-256 46fc704ff99074a6 (first 16 digits) and the changed files `JsonNumbers.java` dbd7a01d55d29957, `ScalarValue.java` 962a1df4fdc15f92, `VectorValue.java` 2ba62fe0f38ac471, `ByteBufSampleValue.java` ac957b54a34bda3a, `QWResponse.java` 96e46afcd77cc981 and `JPlotResponse.java` ca22ecc792ee5a44. The answers of the control PVs that the code of commit b8276711 gave are kept as test data under `src/test/org/epics/archiverappliance/retrieval/data/nonfinite/` (50 files and SHA256SUMS). The logs are under `work/tmp/m36/` (not tracked).

- T2 (`t2-final.log`): of the three checking methods, two fail: every answer of a PV that holds a NaN or infinite value fails, by a refused parse (`json`, `json mean_60`, `qw`, `jplot` of the scalars and waveforms; `getDataForPVs.json`) or by a `null` (`getDataAtTime` of the scalars at the samples 1, 3 and 5; of the waveforms, "the whole value is null"; the structure field in `json` and `getDataAtTime`); the method of the control PVs passes.
- T3 (`t3-final.log`): with `RetrievalCachedPostProcessorTest`, 15 tests, no failure, 2 skipped (the two methods that write test data).
- T4 (`mut/<ID>/`): X0 passes; X1 to X7 fail the checks their rows name. The first prediction of X3 named every answer of the float PVs; the run passed `json mean_60` of the float scalar, because a summary operator answers a double. The corrected prediction, kept beside the first in `mut/X3/`, was written before the same copy ran again unchanged, and the second run failed the same checks as the first.
- T5 (`t5-verify.log`, `t5-ui.log`, `t5-book.log`): `./mvnw -B -ntp verify` 1443 tests, no failure, 2 skipped, BUILD SUCCESS; `scripts/ui-routine-checks.bash` no failure; the book 1365 links in 23 pages, 0 fail. After T5 the function of item 5 in `viewer.js` was renamed from `valueText` to `nonFiniteText`, because the name was already imported from `export.js` and the page failed to load (found by T6); no other line changed, and T6 ran on the renamed file (`viewer.js` 3d977ce41cec5b90).
- T6 (`t6/control.log`, `t6/changed.log`, run folders `t6/run-control/` and `t6/run-changed/`): the WARs of the changed code (retrieval WAR 5f6703bc92008770) passed the 22 checks of the table. The control, the WARs of commit b8276711 built from a clone of it (retrieval WAR c863a71b2763488a), failed C1 to C5, C7, C9, C11, C12, C14 to C21, for the reasons the table names, and passed C6, C8, C10, C13 and C22. On the code before the change, `getDataToCsv.bash` wrote an empty field for NaN in the scalar, `null` in the waveform, and `1.7976931348623157e+308` for infinity; the measure page showed "Unexpected token 'N' ... is not valid JSON"; the browse page showed an empty value.
- Runs of T6 not counted: two rehearsals (the first took the WARs of aa-20261208-3b21978a, an older build that `target` held, which is M31; the second found the collision of `valueText` in `viewer.js` and a wrong address of the browse page in the driver), and a first series whose C6 to C11 took their times from the answer of C2, so that on the control they failed for want of a time and not for the reason of the table; the driver now takes the time at which the command read each step back.
- Not covered by a check: the JavaScript checks of the repository do not load `viewer.js` as a module, so the collision of names that T6 found would not fail them; this is outside this row.

##### Closure Evidence

- Landed on origin/master, observed 2026-12-15 03:40 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 9f534e57 (the change, the tests, the test data and the book), b4becbf9 (M31) and 42f4be9f (this register). T1 to T7 passed.
- Issue #100: title and body brought in line with the change, closing comment posted (comment 7723096076), and closed as completed; observed closed at 2026-12-15 04:09:54 UTC with `gh issue view 100` and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/100` (state_reason completed).

##### GitHub Projection

Title: JSON answers write NaN and infinity in different ways
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-15)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-15 04:10 UTC; `gh issue view 100` read #100 CLOSED after the title and body edit, the comment and the closure under Issue authority: title JSON answers write NaN and infinity in different ways, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-15T04:09:54Z

#### M31 - Use the build of the present commit when target holds more than one build

Origin: 2aecc361 / M31
Identity History: none (named "Run check-type-change.sh when target holds more than one build" until 2026-12-15)
GitHub Issue: none
Status: Complete

##### Summary

`scripts/release-verification/check-type-change.sh` starts its appliance with `scripts/run-local-appliance.bash --war-dir "${ROOT}/target"` (line 140 at commit f149e1e5), and `run-local-appliance.bash` stops when the WAR folder does not hold exactly one build (line 130). Since the integration tests use the WARs of an earlier build day of the same commit, a `package` without `clean` is enough for them, and builds of several days and commits stay in `target`; on 2026-12-09 it held six. `clean` removes them but also the evidence folders under `target` that the register cites. As a result, step 3 of the plan of M30 could not run `check-type-change.sh`.

On 2026-12-15 the same cause gave a quieter failure in M36 / T6: `scripts/ui-appliance.sh` takes the first name that the glob `"$war_folder"/*-"$war_component".war` gives (`find_war`, lines 164 to 170 at commit b8276711), which is the oldest build in name order, and started the appliance of the run with the WARs of aa-20261208-3b21978a while `target` also held those of the present commit; the run gave no warning, and its checks judged the code of another commit. `target` then held eleven builds of eight commits. The integration tests do not have the fault: `TomcatSetup.builtFinalName` (M28) uses the final name of the Maven run and otherwise the latest build day of the same commit for which all four WARs exist.

##### Scope

- One script, `scripts/select-build.sh` (POSIX `sh`, as `ui-appliance.sh`), prints the name of the build to use from a WAR folder, by the rule of `TomcatSetup.builtFinalName`: a folder that holds one build, all four WARs of it, gives that build; a folder that holds several gives the latest build day of the present commit (the commit of `git rev-parse HEAD` of the repository, matched by its first eight hexadecimal digits, the abbreviation of `pom.xml`) for which all four WARs exist; otherwise it exits with status 1 and a message that names the folder and the commit.
- `scripts/ui-appliance.sh` copies the four WARs of that build.
- `scripts/release-verification/check-type-change.sh` gives `run-local-appliance.bash` a folder of its run that holds the four WARs of that build alone.
- The documents of the two scripts, where they say how the scripts find their WARs.

Out of scope: the rule of `run-local-appliance.bash` that a WAR folder holds one build; the evidence folders under `target`; the integration tests, which have their own rule.

##### Completion Criteria

- With builds of several days and commits in `target`, `ui-appliance.sh` and `check-type-change.sh` use the build of the present commit, and the run records its name.
- A folder of one build is used as it is, whatever its commit, so that a run on the WARs of an earlier commit (the control run of a check) stays possible with `--war-source`.
- Without a complete build of the present commit, among several builds, both scripts stop before they start an appliance, with a message that names the folder and the commit.
- A test of the rule in the default checks of the repository fails on the code before the change.

##### Dependencies And Decisions

- Decision Date: 2026-12-09. The owner decided that this is recorded as its own work in the Backlog, apart from M30.
- Decision Date: 2026-12-15. After `ui-appliance.sh` took an older build in M36 / T6, the owner directed that the selection of `ui-appliance.sh` is joined to this row and fixed now; the row moved from the Backlog into the Milestone section.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-15, the owner's direction to join and fix the two selections
Implementation Authorization: 2026-12-15
Superseded Plan Artifacts: none

1. Add `scripts/select-build.sh WAR_DIR` with the rule of the Scope; it prints the build name on its standard output. Closed by T2 and T3.
2. `scripts/ui-appliance.sh`: it copies the four WARs of the name that `select-build.sh` prints, in place of the glob of `find_war`, which is removed, and prints the name it uses. Closed by T2, T3 and T4.
3. `scripts/release-verification/check-type-change.sh`: before it starts the appliance, it copies the four WARs of that name into a folder of its run and passes that folder with `--war-dir`, and its summary names the build. Closed by T1.
4. The documents of the two scripts state the rule: `scripts/release-verification/README.md`, `scripts/ui-contracts/README.md` and the comment of `WAR_SOURCE` in `scripts/ui-contracts/common.sh`; the book and `TESTING.md` do not describe how these scripts find their WARs. Closed by the second-person review before the commit and by T5.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `unshare -rn bash scripts/release-verification/check-type-change.sh` with several builds in `target` | JDK 21, Linux | The script reaches every check and uses the build of the present commit |
| T2 | Unit | `SelectBuildScriptTest` in the default suite: the shipped `select-build.sh`, copied into a git repository of the test, on folders of empty files named as WARs, in a temporary folder, against a git repository whose HEAD the test knows: (a) one build of another commit gives that build; (b) builds of several commits and days give the latest complete day of the present commit; (c) the latest day of the present commit without its `etl` WAR gives the day before; (d) several builds without the present commit stop with status 1 and a message that names the folder and the commit; (e) an empty folder stops with status 1; (f) a build whose commit has the first seven digits of the present commit and another eighth is not taken | Linux | Each case gives its expected name or status; the expected values come from the names the test creates |
| T3 | Mutation | one scratch copy of `select-build.sh` for each row below, run through T2 | Linux | X0 passes; X1 takes a build of any commit and fails (b), (d) and (f); X2 does not require all four WARs and fails (c); X3 takes the earliest day and fails (b); X4 prints the first build when none is of the present commit and fails (d) and (e) |
| T4 | System | `ui-appliance.sh` with `--war-source target`, which holds builds of several commits, and a command that prints the `Build:` line of the appliance log | JDK 21, Linux, Tomcat 9.0.124 | The line names the build of the present commit, the latest complete day |
| T5 | Static | `sh -n`, `bash -n` and ShellCheck on the changed scripts; the build of the book with its link check | Linux | No finding |
| T6 | System | the workflows of the pushed commit | GitHub Actions | Every job succeeds |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-15 03:02 to 03:05 UTC | OpenJDK 21.0.13.1, Linux, Tomcat 9.0.124, pvxs 1.5.3, `target` with 11 builds of 8 commits | Pass | 4 assertions, 4 passed, `[NOTE] build aa-20261215-b8276711`, `[VERDICT] Passed`; `OUTPUT_DIR/wars` held the four WARs of that build alone (`work/tmp/m31/t4-t1.log`, `t1-run/`, not tracked) |
| T2 | 2026-12-15 03:01 UTC | OpenJDK 21.0.13.1, Linux, git | Pass | `SelectBuildScriptTest` 6 tests, no failure, on `select-build.sh` 4ffdaf0f973797ce and the test 834992dc9a5fd63a (first 16 digits of SHA-256; `work/tmp/m31/t2.log`) |
| T3 | 2026-12-15 03:01 to 03:02 UTC | OpenJDK 21.0.13.1, Linux | Pass | X0 passed; X1 failed (b), (d) and (f), X2 (c), X3 (b), X4 (d) and (e), each as its prediction written before the run named; each copy passed `sh -n` (`work/tmp/m31/mut/`) |
| T4 | 2026-12-15 03:05 to 03:07 UTC | OpenJDK 21.0.13.1, Linux, Tomcat 9.0.124, `target` with 11 builds | Pass | `ui-appliance.sh: WARs of aa-20261215-b8276711 from .../target`; the appliance log read `Build: aa-20261215-b8276711` and the run folder held its four WARs (`work/tmp/m31/t4.log`). A first call at 03:02 stopped before the selection because the command gave no `--softioc`; it is not counted |
| T5 | 2026-12-15 03:08 UTC; 03:08 to 03:22 UTC for the suite of both rows | Linux, ShellCheck; OpenJDK 21.0.13.1, Node 24.16.0 | Pass | `sh -n` and `bash -n` of the changed scripts and ShellCheck of `select-build.sh`, `ui-appliance.sh` and `check-type-change.sh`: no finding (`work/tmp/m31/t5.log`); the book is not changed by this row. On the tree of this row and M36 together, `./mvnw -B -ntp verify` 1449 tests, no failure, 2 skipped, BUILD SUCCESS; `scripts/ui-routine-checks.bash` 256 passed, 0 failed; the book 1365 links in 23 pages, 0 fail (`work/tmp/final-verify.log`, `final-ui.log`, `final-book.log`) |
| T6 | 2026-12-15 03:40 to 04:03 UTC | GitHub Actions | Pass | Maven workflow run 49456936272 on commit 42f4be9f (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/49456936272): success; the jobs JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) all success, each with 1449 tests, 0 failures, 0 errors and 2 skipped, and `SelectBuildScriptTest` with 6 tests, 0 failures in each. Recheck: `gh run view 49456936272 --json conclusion,jobs` |

Under X3 of T3 the case (c) passes, because its later day lacks a WAR and only one day of the present commit is complete. Before the change, `ui-appliance.sh` took `aa-20261208-3b21978a` from the same `target` (M36 / T6, first rehearsal).

##### Closure Evidence

- Landed on origin/master, observed 2026-12-15 03:40 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: b4becbf9 (the scripts, the test and their documents) and 42f4be9f (this register, with the move of the row from the Backlog). T1 to T6 passed. The row has no issue.

##### GitHub Projection

Title: none
Labels: none
GitHub Milestone: none
Observed State: none
Observed Labels: none
Observed Milestone: none
Last Compared: never


#### M37 - Answer the last sample before a range as a point of its own from every operator

Origin: 2aecc361 / M37
Identity History: title widened on 2026-12-15 from "Answer the last sample before a range that starts inside a partition"
GitHub Issue: #101 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/101)
Status: Complete

##### Summary

On 2026-12-14 the owner decided, in M34, the rule for a range that starts at a time without a sample: the answer of an operator starts with the last sample before the range as a point of its own, which takes no part in the values of the bins of the range. M34 / T3 checks it for a range that starts where a partition starts. The same day the session of the environment repository reported that on its appliance of tag 2026-11 (commit 0f6d1cca) `mean_3600` over a range from the middle of an hour answered two points and none held the sample before the range, while the raw request answered that sample first.

A probe on the changed tree of M34 confirmed it with the real `DataRetrievalServlet`, only the HTTP transport substituted, on 1 Hz data in hourly partitions (the data of M34 / T3, the control PV, `to` at 02:59:59): from 01:30:00.500 `mean_3600`, `count_3600` and `firstSample_3600` answer 2 points and no point for the sample before the range, and `mean_900` answers a first point with the value 3599, the last sample of the partition before, not the sample at 01:30:00; from 01:00:00.500 and from 01:00:00.000 (the sample at 01:00:00 is left out) each answers the sample at 00:59:59 as its first point. The probe was a test method added to a scratch copy of the tree (`work/tmp/m34/mut/X0/probe-rule.log`, not tracked).

The probe M37 / T1 (2026-12-15) ran every operator of the registry on the current code and on the parent of commit 60cdeeb6 and found the defect wider: of 276 answers, 63 follow the rule. The two codes answer alike, so the change of the bin stamp of this fork takes no part. Read from the code after the probe, three steps of the reading decide the answer, each of them older than the fork:

- The store: `PlainPBStoragePlugin.getDataForPV` gives the samples of the range and adds the last event of the partition before as a stream of its own (since a949151c of 2015). The last sample before the start reaches the reading as well, even inside the partition of the start: on 2026-12-15 the raw answer of the current code started with it for starts at 01:20:00 and 01:30:00, in a store of hourly partitions and in one of a partition a year (`work/tmp/m37/review3/`, not tracked). An operator over hourly partitions loses it in the next step.
- The operator: `SummaryStatsPostProcessor`, under most of the registry and the `optimized` family, puts the sample before the start into the bin before the first bin (`firstBin - 1`) and answers that bin, stamped at its middle and summarized (a count of 1, a deviation of 0), not the sample (since 573cbfe5 of 2014; its comment says that a bin before the first gives incorrect summaries). Its step for a stream without a sample in the range runs for each stream, so the one-event stream of the partition before adds its older event as the point before the range even when a later stream holds the last sample before the start or a sample at the start. `firstSample`, `deadBand` and `ignoreflyers` answer the sample as a point of its own.
- The merge: `MergeDedupConsumer`, and its copy `PvaMergeDedupConsumer` for the pvAccess action, keep only the last event at or before the start; a bin stamped at the start, as the middle of the first bin is for a start at 01:30:00 with bins of an hour, replaces the point before it.

The probe M37 / T2 (2026-12-15) found the same defect in every other reading: a start inside a bin away from its middle, a chain of stores, several ranges in one request, a range over the end of a year, `getDataForPVs.json`, the pvAccess action, a PV of another appliance, a failover store and `MergeDedupStoragePlugin`. The Channel Archiver plugin and the engine were not run.

##### Scope

- The store, the operators and the merge, so that every operator of the registry answers the sample before a range as the rule says, through `getData` in each format and through the pvAccess action.
- A probe of the other readings of an operator answer, run as M37 / T2, but for the Channel Archiver plugin and the engine; a defect found there is recorded as a row of its own unless the owner adds it here.
- Added by the owner after M37 / T2: the summary operators over a PV with a failover store and over `MergeDedupStoragePlugin`, whose bins take the samples of the other appliance wrongly, and the bins of several ranges in one request, which count one sample more than the range holds.

Out of scope: the answer for raw data, which already starts with the last sample before the range; the Channel Archiver plugin, which needs an outside Channel Archiver server; a sample before the start that only the engine holds, which needs a running engine connected to an IOC.

##### Completion Criteria

- For a range that starts at a time without a sample, each operator of the registry answers the last sample before the range as its first point, at the time of that sample and with the value that the operator answers for that sample alone (none for an operator that answers nothing for it), for a store of one partition and one of several and for a start inside a bin, at a bin start and at the middle of a bin; the bins of the range are computed from the samples of the range alone.
- For a range that starts at a sample, no operator answers a sample before the range.
- With a failover store and with `MergeDedupStoragePlugin`, each summary operator computes every bin from the samples of both appliances that lie in the bin, as for one store.
- For several ranges in one request, the bins of each range take only the samples of that range, and each range answers the sample before it by the rule.
- `getData.json` and the pvAccess action answer alike; a test in the default suite fails on the code before the change.
- The book states the rule for every operator.

##### Dependencies And Decisions

- Decision Date: 2026-12-14. The owner directed that the finding is recorded as a row with an issue of its own and that M34 keeps its scope.
- Decision Date: 2026-12-15. After M37 / T1 the owner widened the row to every operator, the store, the operators and the merge together, and had the readings not yet run probed first.
- Decision Date: 2026-12-15. After M37 / T2 the owner added to the row the summaries over a failover store and over `MergeDedupStoragePlugin` and the bins of several ranges in one request, which the same merge and operators produce, and had the answer of `optimized` through the pvAccess action recorded as M40.
- Decision Date: 2026-12-15. The owner accepted the approach of step 3 (the samples of every source merged first, each operator run once over one ordered stream) and decided the point before the range: every operator answers, at the time of the last sample before the range, the value that it answers for that one sample alone (the sample for `mean` or `firstSample`, a count of 1 for `count`, a deviation of 0 for `std`), so that the form of each answer stays the same. The stamps of the bins and the first bin of a range that starts inside a bin stay as they are. M37 is done before M40; until M40, the pvAccess action is compared with `getData.json` by the times alone for the `optimized` family. The failover appliance, the merge plugin and another appliance are checked by a test of the default suite, not by a probe alone. The book and the other documents are brought to the rule exactly.
- Decision Date: 2026-12-15. Before step 3 the owner chose to make the point before the range in the reading, by running the operator over that one sample, and to leave the operator classes as they are, rather than to change each operator class; step 3.3 and the rows X1 and X2 of the mutation table follow it.
- Decision Date: 2026-12-15. During step 3, where a range starts inside a bin past its middle, the first bin was stamped before the point before the range and the merge dropped it; the owner decided that the event of the bin that holds samples and contains the start is stamped at the start when its middle lies before it, as 60cdeeb6 stamps the bin that contains the end, so that the answer keeps the order of time; the decision of the same day that the stamps stay as they are holds for every other bin.
- Decision Date: 2026-12-15. The owner accepted the details found in step 3: `caplotbinning` spreads the four samples of the bin that contains the start over the part of that bin from the start, in the same proportions; the pvAccess action writes a scalar in an array answer as an array of one element; the requests of several PVs (`getDataForPVs` and the pvAccess action) take the same reading, checked by P10; the range control holds one more sample, a second after the end of the range.
- Decision Date: 2026-12-16. After a paired debate the owner kept the conversion of a scalar in a raw array answer, whose removal the proposer had proposed: without it the point before the range of a float, int, short, byte or enum PV decodes as an empty array. The check P12 covers every scalar type, and the raw response takes the type of the stream from the description that its header is built from, so that no type of an earlier stream remains.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-15, steps 3 to 5 with the test contract, the case table, the check design table, the mutation table and the size below (T3 to T8); the check design table accepted again the same day in its revision that compares whole answers with the controls (P1 to P3 and P5, 1,255 and 282 checks)
Implementation Authorization: 2026-12-15, for steps 3 to 5; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the plans accepted on 2026-12-15 with step 1 and its run T1 and with step 2 and its run T2, which are done

1. Confirm by a run where the sample before the range is lost, for each operator of the registry and for a store of one partition a year, on the current code and on the code before commit 60cdeeb6. Closed by T1.
2. Read the entry points of retrieval to the end, then probe every other reading of an operator answer and a start inside a bin away from its middle, but for the Channel Archiver plugin and the engine; bring the size of T2 to the owner first. Closed by T2.
3. Change the reading so that the samples of every source are merged first and each operator runs once, over one ordered stream:
   1. Each source of a PV (the stores of its chain, another appliance, a failover appliance, the two plugins of `MergeDedupStoragePlugin`) is asked for raw samples, not for operator answers; `UnitOfRetrieval` and `MergeDedupStoragePlugin` no longer merge streams that an operator has already processed.
   2. The raw samples of all sources are merged in time order without duplicates, and the last sample at or before the start of the range is taken from that merged stream. The stores already give it: on 2026-12-15 the raw answer of the current code started with the last sample before the start for starts at 01:00:00, 01:20:00 and 01:30:00, in a store of hourly partitions and in one of a partition a year, the sample lying inside the partition of the start for the last two (`work/tmp/m37/review3/`, not tracked). Read from the code, an operator of the store of hourly partitions loses it because the one-event stream of the partition before is processed first and its step for a stream without a sample in the range fixes that event as the point before the range; the merge before the operator removes that step.
   3. The reading makes the point before the range itself and leaves the operators as they are: it runs a new instance of the operator over the last sample before the start alone and answers the first event of that run at the time of the sample, and it runs another new instance over the samples of the range alone, so that no operator receives a sample before the start and the handling of such a sample inside `SummaryStatsPostProcessor`, `FirstSamplePP`, `FirstFill`, `LastFill`, `LastSample`, `OptimizedWithLastSample` and `CAPlotBinning` no longer takes part; no point is answered when a sample lies at the start or the PV has none before it.
   4. `MergeDedupConsumer` and `PvaMergeDedupConsumer` stop choosing an event at or before the start for an operator answer and write the answer of the operator as it comes.
   5. A request with several ranges (`timeranges`) runs steps 2 and 3 for each range.
   6. `PvaGetPVData` takes the same reading as `DataRetrievalServlet` instead of its copy of it.
   7. `OperatorAnswer` tells a change of year as the collectors of the operators tell it, and the raw answer, like the pvAccess action, writes a scalar in an array answer as an array of one element and takes the type of the stream from the description its header is built from (third-person review of 2026-12-16, which found `getData.raw` with an operator answering HTTP 500; paired debate of the same day, which showed by a run that without the conversion the point of a float or int PV decodes as an empty array). `BinTimeStamp` stamps the event of the bin that holds samples and contains the start of the range at the start when its middle lies before it, for the summary, fill and `optimized` collectors; `CAPlotBinning` spreads the four samples of that bin over its part from the start; `PvaMimeResponse` writes a scalar in an array answer as an array of one element; `getDataForPVs` and the pvAccess action for several PVs take the reading of step 2 and 3.
   8. The documents state the rule exactly: in `docs/book/src/retrieval.md`, the paragraph on the sample before a range, which now states the behaviour before the change (a point of its own only at a partition start, and none inside a partition) and is not accurate even for that (the point stands at the middle of the bin before, not at the time of the sample), is replaced by the rule for every operator, with the value of the point for an operator whose bins are not sample values, and with the failover appliance, the merge plugin and several ranges in one request; the Javadoc of the classes changed in step 3 states the same.
4. Decided on 2026-12-15 (see the Decisions): the point before the range holds the value that the operator answers for that one sample alone, at its time.
5. Write the test of T3 and T6 from the check design tables below, see it fail on the code before the change (T4), then make the change of step 3 until it passes, and prove its checks by the mutation table (T5).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `getData.json` of the real `DataRetrievalServlet`, with only the HTTP transport substituted, for each operator of the registry over a range that starts inside a partition and over one that starts where a partition starts, without a sample at the start, against the values that the rule gives; run on the current code and on the parent of commit 60cdeeb6 | JDK 21, Linux | The defect is confirmed or rejected for each operator with its evidence, on each of the two codes |
| T2 | Integration | The same answers for a start inside a bin away from its middle, for a PV whose sample before the start lies in another store of its chain, for several ranges in one request, for a range over the end of a year, through `getDataForPVs.json`, through the pvAccess action, through another appliance, through a failover store and through `MergeDedupStoragePlugin` | JDK 21, Linux | The defect is confirmed or rejected for each reading with its evidence |
| T3 | Integration | `RetrievalRangeStartTest` in the default suite, from the contract and the check design table below, through the real `DataRetrievalServlet` and the real `PvaGetPVData` action, only the HTTP transport substituted | JDK 21, Linux | Every check of the table passes on the changed code |
| T4 | Integration | The tests of T3 and T6 on a copy of the code before the change | JDK 21, Linux | They fail on the checks the table names for the code before the change, for the reason it names |
| T5 | Integration | The tests of T3 and T6 on the scratch copies of the mutation table below, one run each, the failing checks of each row written before the series | JDK 21, Linux | X0 passes; each other row fails its written checks |
| T6 | Integration | `RetrievalRangeStartRemoteTest` in the default suite, from the contract and the check design table below, with the other appliance in a process of its own behind a real HTTP server | JDK 21, Linux | Every check of the table passes on the changed code, and the other appliance served each case |
| T7 | System | `./mvnw verify`, `bash scripts/ui-routine-checks.bash`, `bash scripts/ui-static-checks.bash` and the book build on the changed tree | JDK 21, Linux | All pass |
| T8 | System | The workflows of the pushed commit | GitHub Actions | All jobs pass |

Test contract of T3 and T6. Every PV holds one sample a second, on whole seconds, each with the value of its second counted from 2011-01-01 00:00:00, over the spans the table gives; a time with no sample lies in no span. Times are in UTC; a time without a date is on 2011-01-01. Every range ends at the time the table gives. The operators are the 28 arguments of the registry and their 18 no-fill variants (46). Times are compared as instants to the nanosecond. Every start without a sample lies one second after the last sample before it but in C14, where it lies 20 minutes after it; every stamp of a bin lies at least 1.5 s from the start of its range but in C3 and C7, which start on the stamp of the bin on purpose.

| Case | Test | PV and stores | Samples | Range | Sample before the range | Checks |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | T3 | A, one store of hourly partitions | 00:00:00 to 02:59:59 without 01:00:00, 01:20:00 and 01:30:00 | 01:20:00 to 02:59:59, inside a bin | 01:19:59 | P1, P7, P10, P11, P8 |
| C2 | T3 | A | as C1 | 01:00:00 to 02:59:59, at a partition and bin start | 00:59:59, in the partition before | P1, P7, P10, P11, P8 |
| C3 | T3 | A | as C1 | 01:30:00 to 02:59:59, at the middle of the bin | 01:29:59 | P1, P7, P10, P11, P8 |
| C4 | T3 | A | as C1 | 01:15:00 to 02:59:59, at a sample | none answered | P2, P7, P10, P11, P8 |
| C5 to C8 | T3 | B, one store of a partition a year | as C1 | as C1 to C4 | as C1 to C4, each inside the one partition of the store | as C1 to C4 |
| C9 | T3 | the chain: a store of hourly partitions, then one of daily partitions | the hourly store 02:00:01 to 02:59:59; the daily store 00:00:00 to 01:59:59 without 01:50:00 | 02:00:00 to 02:59:59 | 01:59:59, in the daily store | P1, P7, P10, P11, P8 |
| C10 | T3 | the chain of C9 | as C9 | 01:50:00 to 02:59:59 | 01:49:59, in the daily store | P1, P7, P10, P11, P8 |
| C11 | T3 | D, one store of hourly partitions | 00:00:00 to 02:59:59 without 00:20:00 and 01:20:00 | two ranges in one request: 00:20:00 to 00:40:00 and 01:20:00 to 01:40:00 | 00:19:59 and 01:19:59 | P5 |
| C12 | T3 | E, one store of hourly partitions | 2011-12-31 22:00:00 to 2012-01-01 01:59:59 without 2011-12-31 23:20:00 | 2011-12-31 23:20:00 to 2012-01-01 01:59:59 | 2011-12-31 23:19:59 | P1, P7, P10, P11, P8 |
| C13 | T3 | A | as C1 | 2010-12-31 23:00:00 to 00:30:00, an hour before the first sample | none, the PV has none before | P3, P7, P10, P11, P8 |
| C15 | T3 | the interleaved chain: a store of hourly partitions, then one of daily partitions | the hourly store the odd seconds of 02:00:01 to 02:59:59; the daily store 00:00:00 to 01:59:59 without 01:20:00 and the even seconds of 02:00:00 to 02:59:58, as when ETL has copied part of an hour | 01:20:00 to 02:59:59 | 01:19:59, in the daily store | P1, P7, P10, P11 (no P8: the raw reading of overlapping stores keeps its own merge, which M37 does not change) |
| C14 | T3 | F, one store of hourly partitions | 00:00:00 to 01:00:00 and 02:00:00 to 02:59:59 | 01:20:00 to 01:40:00, no sample inside | 01:00:00 | P1, P7, P10, P11, P8 |
| R1 | T6 | G, a PV of the other appliance, one store of hourly partitions there | 00:00:00 to 02:59:59 without 01:20:00, all on the other appliance | 01:20:00 to 02:59:59 | 01:19:59 | P1, P9 |
| R2 | T6 | G | as R1 | 01:15:00 to 02:59:59, at a sample | none answered | P2, P9 |
| R3 | T6 | H, a store of hourly partitions here and a failover appliance | the failover appliance 00:00:00 to 01:23:19 without 01:20:00; this appliance 01:23:20 to 02:59:59 | 01:20:00 to 02:59:59 | 01:19:59, on the failover appliance | P1, P9 |
| R4 | T6 | H | as R3 | 01:15:00 to 02:59:59, at a sample | none answered | P2, P9 |
| R5 | T6 | I, `MergeDedupStoragePlugin` with its dest here and its other on the other appliance | as R3, the dest holding the samples of this appliance | 01:20:00 to 02:59:59 | 01:19:59, on the other appliance | P1, P9 |
| R6 | T6 | I | as R5 | 01:15:00 to 02:59:59, at a sample | none answered | P2, P9 |

Expected values. The time and the value of the sample before a range come from the data and the rule. The value of the point before the range for an operator is the value of the one event that the same operator answers for a control PV that holds that sample alone, over a range that holds it; an operator that answers no event for that control (`flyers_3600_3` on 2026-12-15, the other 45 answer one) answers no point before the range, as the rule reads; the bins of a range are compared, in every case but C13, with the answer of the same operator for a control PV that holds the samples of the range and one sample a second after its end, in one store of hourly partitions on this appliance, over the same range; that sample lies in the partition of the end, so the reading finds data for a range without a sample (C14), and after the end, so it takes no part in a bin. Both controls are of that one kind for every case that uses them, the chain, the two ranges of one request and the readings of T6 included, so that no control passes through a chain, another appliance or a merge of two appliances. A control thus differs from its case in two conditions: the sample before the range, which is the factor under test, and, for C5 to C10, C15 and R1 to R6, the kind of store. The second is needed for the chain and the two appliances, which a control must not share with the case; for the store of a partition a year it does not change the bins of the range: in T1 the events at and after the start were the same in the store of hourly partitions and in that of a partition a year for all 46 operators and all three starts (138 answers each). A case and its controls run in the same build and in the same run of the test, once each. The range control has no sample before its range, so it passes through the decision of the reading for a PV without a sample before the range, as C13 does; for C13 (P3) the expected answer is therefore a new instance of the operator run in the test over the samples of the range (fifth series of T5); whether an operator computes a bin correctly from its samples is the claim of the existing operator tests, which T7 runs. The raw answer comes from the data alone.

Check design table of T3 and T6. A check runs for each case and operator it names. Each PV of the case table is written once, before its first case, and only read by the cases that name it; each case writes its own controls; so no check reads a state that another check sets.

| ID | Claim (clause) | Input | Expected | Before the change |
| --- | --- | --- | --- | --- |
| P1 | the point before the range and the bins of the range (Completion Criteria 1 and 3, Decision 2026-12-15) | C1 to C3, C5 to C7, C9, C10, C12, C14, C15, R1, R3, R5, every operator | the answer is the point before the range followed by the answer of the range control, event by event, time and value; the point before the range stands at the time of the last sample before the range with the value of the one event of the one-sample control, and is absent when that control answers none | fails for most operators of every case that T1 and T2 ran, as they found, and passes there for `deadBand`, `firstSample_3600` and `ignoreflyers_3600_3` in most cases; not run before for C14 |
| P2 | no point before a range that starts at a sample, and its bins (CC 2 and 3) | C4, C8, R2, R4, R6, every operator | no event earlier than the start, checked on the answer itself, and the answer equals the answer of the range control, event by event, time and value | fails for the store of hourly partitions (T1) and for a PV of another appliance (T2); not run before for the failover appliance and the merge plugin |
| P3 | no point before a range that starts before the first sample (keep) | C13, every operator | no event earlier than the start, checked on the answer itself, and the answer equals the answer of a new instance of the operator run in the test over the samples of the range, which does not pass through the reading that decides on the point (2026-12-16: a range control passes through it as the case does, so that X7 added the same point to both) | passes |
| P5 | each range of one request by itself (CC 4) | C11, every operator | P1 for each of the two ranges, against the controls of that range, the answer being split at 01:00:00, 20 minutes from the end of the first range and from the start of the second | fails |
| P7 | the pvAccess action answers as `getData.json` (CC 5) | the cases of T3 but C11, every operator | the same events, time and value; for the `optimized` family the times alone, until M40 | passes where `getData.json` passes, the `optimized` family of the hourly store aside |
| P8 | raw data stays as it is (keep) | the cases of T3 but C11 and C15, whose raw answers for several ranges and for overlapping stores M37 does not change, no operator | the last sample before the range when the PV has one, then every sample of the range, from the data | passes |
| P10 | `getDataForPVs.json` answers as `getData.json` (Decision 2026-12-15, the details of step 3) | the cases of T3 but C11, every operator | the same events, time and value | passes, both readings having the same defect |
| P11 | `getData.raw`, read back with the reader of the raw retrieval, answers as `getData.json` (Scope: each format; third-person review of 2026-12-16) | the cases of T3 but C11, every operator | the same events, time and value; for the `optimized` family the times alone, the raw answer holding one type, so that its point is an array of one element | passes, the two readings having the same defect |
| P12 | the raw answer of `optimized` keeps the value of the point before the range for every scalar type (paired debate of 2026-12-16) | a PV of each of the types double, float, int, short, byte and enum, one sample a second without 01:20:00 (a byte holds the second modulo 100), `getData.raw?pp=optimized_100` from 01:20:00 | the first event read back stands at 01:19:59 and is an array of one element equal to the value of the sample of 01:19:59 | first written: passes; observed in T4 and kept as the correction: fails for the six types, the code before the change answering no point, so that the first event is another |
| P9 | the other appliance served the case (exposure, T6 only) | R1 to R6, the request count of the other appliance before and after each case | it grows by at least one | passes |

P2 and P3 also check on the answer itself that no event is earlier than the start, because a defect that adds a point would add it to the range control as well (the first series of T5 showed it with X7). For the same reason the expected answer of P3, whose PV has no sample before the range, is computed in the test and not read from a range control: the control PV has no sample before the range either and passes through the decision under test. The answers are compared whole and not by the time of an event, because an operator may stamp a bin of the samples of the range before the start (the `optimized` family stamped its first bin of a range from 01:15:00 at 01:14:49 in T1); the range control stamps the same bin at the same time. P4 and P6 of the earlier table are parts of P1 and P2.

Mutation table of T5, applied to the changed code, accepted again on 2026-12-15 in a form of fifteen rows (X0 to X14) after the code of step 3 was written, and extended on 2026-12-16 by X15 and X16 after the third-person review and the paired debate. X0 is the changed tree with a comment added, which must pass. Each other row takes back one line of the change; the checks it must fail were written from its mechanism before the series, in `work/tmp/m37/t5/table.json` (not tracked), and are summarized here; a corrected prediction is kept beside the first.

| ID | Change taken back | Checks that must fail |
| --- | --- | --- |
| X1 | the reading takes the first sample before the start that the merged stream gives, not the last | P1 of C1, C3, C12, C14 and R1, and P5 of C11, for the 45 operators other than `flyers_3600_3` |
| X2 | the reading makes no point before the range | P1 of every case with a point and P5 of C11, for the same 45 operators |
| X3 | the sources are read one after the other, not merged in time order | P1 of C9 and C10 |
| X4 | one run of the operator over all ranges of a request | P5 of C11 |
| X5 | the pvAccess action for one PV keeps its own reading | P7, for the operators whose P1, P2 or P7 failed before the change |
| X6 | the merge keeps one event at or before the start again | P1 where an event of the answer is stamped at the start (C3, C7, C10, the `optimized` family, `caplotbinning`), with P5 and P7 there |
| X7 | a point is made from the first sample of the range when the PV has none before it | P3 of C13; corrected after the fifth series: for the 40 operators other than flyers_3600_3, which makes no point, and firstSample_3600, deadBand, ignoreflyers_3600_3, nth_10 and caplotbinning_3600, whose answer over the range already starts with an event at the time and value of the point, so that the answer does not change (equivalent on C13) |
| X8 | the merge drops the samples before the start for raw data too | P8 of every case with a sample before the range |
| X9 | the failover appliance is not read | P9 of R3 and R4, P1 of R3 and P2 of R4 |
| X10 | the request of several PVs keeps its own reading | P10 |
| X11 | the other plugin of `MergeDedupStoragePlugin` is not read | P9 of R5 and R6, P1 of R5 and P2 of R6 |
| X12 | the bin that contains the start is stamped at its middle again | P1 of C10 for the operators binned by the hour, and of the `optimized` family where the start lies past the middle of its bin |
| X13 | `caplotbinning` places the four samples of the bin that contains the start as in a whole bin | P1 of `caplotbinning_3600` where the start lies inside a bin, and P5 of C11 |
| X14 | the pvAccess action reads a scalar of an array answer as an array | P7 of the `optimized` family where the answer has a point before the range |
| X15 | the answer of the operator does not tell a change of year | P11 of C12 for `deadBand` and `ignoreflyers_3600_3` |
| X16 | the raw answer writes a scalar of an array answer as it is | P11 of the `optimized` family where the answer has a point before the range; corrected after the third series, where X16 failed nothing, the double PVs of the tests decoding either way: P12 for float, int, short, byte and enum, whose scalar has another wire type than a packed double |

Size: T3 15 cases (C1 to C15) by 46 operators with the checks of the case table and P12 for six types, 2,641 checks, and T6 6 cases (R1 to R6) by 46 operators, 282 checks (one check for each operator and P9 once in each case), each in one test class and one run; T4 one run of both on the code before the change; T5 seventeen copies (X0 to X16), one run each; T7 once; T8 once. A run that fails from the environment is run again once, alone. Evidence: the surefire reports and the logs of each run, with the SHA-256 of the test files and the source tree of the run, under `work/tmp/m37/` (not tracked), and the results in this table; the request count of P9 in the report of T6.

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-15 08:20 to 08:21 UTC | JDK 21, Linux | Pass | The defect is confirmed on both codes and is wider than the Summary states. A probe class added to an untracked copy of commit 392b3c07 and of commit 4ac950f3, the parent of 60cdeeb6 (one run of each, exit 0), asked `getData.json` of the real `DataRetrievalServlet`, only the HTTP transport substituted, with the 28 operator arguments of the registry and the 18 no-fill variants (46), over ranges to 02:59:59 that start at 01:30:00 (A, inside a partition and a bin, no sample), at 01:00:00 (B, at a partition and bin start, no sample) and at 01:15:00 (C, at a sample), from a store of hourly partitions and one of a partition a year; the data is one sample a second of 2011-01-01 00:00 to 03:00 with the value of its second, without 01:00:00 and 01:30:00. The judgment takes the expected answer from the rule: for A and B one point with the time and value of the last sample before the range (01:29:59, 5399; 00:59:59, 3599), for C no point before the range. Current code, 276 answers, 63 as the rule says, 213 not: (1) `deadBand`, `firstSample_3600` and `ignoreflyers_3600_3` answer A and B as the rule says, and `lastSample_3600` B, in both stores; (2) for B, 20 binned operators answer the value 3599 at 00:30:00, the middle of the bin before, `optimized_100` and `optimizedSample_100` answer it at 00:59:03.5, 14 answer another value at 00:30:00 (a count of 1, a deviation of 0) and 6 answer none, in both stores; (3) for A no point before the range from 38 operators in the hourly store and 41 in the yearly one, the hourly store answers the last sample of the partition before (3599) instead of 5399 from `lastSample_3600` and the 4 of the `optimized` family, and the yearly store answers 5399 at the middle of a bin, 01:29:14.5, from `optimized_100` and `optimizedSample_100`; (4) for C, which the rule answers with no point before the range, 39 operators of the hourly store answer one: 34 a point at 00:30:00 that summarizes the sample 3599 of the partition before (3599 from 18, 0 from 8, 1 from 2, NaN from 4, an array from 2), `lastSample_3600` that sample at 00:59:59, and the 4 of the `optimized` family a bin at 01:14:49 that starts before the range; the yearly store answers none but for those 4. The two codes answer byte for byte alike except 12 answers of `kurtosis` and `skewness` that the old code writes with a bare NaN (the defect of M36) and 16 of the `optimized` family where the old code leaves out the last part bin that 60cdeeb6 stamps at the end of the range; the change of the bin stamp takes no part in the sample before the range. Evidence: `work/tmp/m37/` (not tracked): `RangeStartProbeTest.java`, `run.bash`, `judge.pl`, `cur/` and `old/` with `identity.txt`, `probe.tsv` and `judged.tsv`, `hashes.txt` |
| T2 | 2026-12-15 09:55 to 09:56 UTC | JDK 21, Linux | Pass | The defect is confirmed on every reading probed, and the probe found defects outside the row. The entry points of retrieval were read first (`DataRetrievalServlet`, `DataSourceResolution`, `RetrievalState.getDataSources`, `PvaGetPVData`, `GetDataAtTime`, the retrieval BPL); they added several ranges in one request (`timeranges`), a range over the end of a year and the store chain that stops at the first store with an event before the start; the engine was left out by the owner with the Channel Archiver plugin. Two probe classes in an untracked copy of commit 588dfbb0, one run, exit 0, asked every operator argument of the registry and its no-fill variant (46) for 17 cases, on one sample a second with the value of its second; only the HTTP transport was substituted. The other appliance of the remote cases ran in a process of its own behind a real HTTP server, because `DataRetrievalServlet` keeps its configuration in a static field; it served 276 data requests (184 forwarded `getData.json`, 92 `getData.raw`). Two earlier runs are invalid and kept apart: in the first both servlets shared that static configuration and no request left the process, in the second the HTTP stand-in gave no query string to the forwarding of a cluster request. Results, as the number of the 46 that answer the rule: a start at 01:20:00 in hourly partitions 3 (`deadBand`, `firstSample_3600`, `ignoreflyers_3600_3`; 35 answer the last sample of the partition before, 3599, 34 of them at 00:30:00, and the 4 of the `optimized` family a bin that starts before the range), in a yearly partition 3 (19 answer 01:19:59 at another time, 18 of them at 00:30:00, the middle of the bin before); `getDataForPVs.json` and the pvAccess action answer the same points as `getData.json` in both stores; a chain whose medium term store holds the sample before, start 02:00:00 4 and start 01:50:00 3; the first of two ranges in one request 3, and the summary operators stamp the sample before it at 2010-12-31 23:30:00; a range over the end of 2011 and one that starts in 2012 3 each; a PV of another appliance, starts 01:20:00 3, 01:00:00 4, 01:15:00 (at a sample) 7, 01:30:00 3, the shapes of the local hourly store; a failover appliance that holds the sample before 3; the merge plugin 2 (`deadBand`, `ignoreflyers_3600_3`; 40 answer no point before the range). Outside the row, recorded for the owner: (a) with a failover appliance, `mean_3600` answers 3599, 4900 and 4900 and `count_3600` 1 for each bin, though the local store holds 5000 to 10799; (b) with the merge plugin, `count_3600` answers 2200 and 1 and `min_3600` 5000 and 4801 and `max_3600` 7199 and 4999: the last bin answers the samples of the other appliance, 01:20:01 to 01:23:19, which come before the samples of this appliance; (c) with several ranges in one request, the bin of each range counts 1201 for its 1200 samples; (d) the pvAccess action answers `optimized_100` in the hourly store with the mean alone, where `getData.json` and the yearly store answer the five statistics. Evidence: `work/tmp/m37/t2/` (not tracked): `RangePathsProbeTest.java`, `RangeRemoteProbeTest.java`, `RangeOtherAppliance.java`, `run.bash`, `judge.pl`, `identity.txt`, `run.log`, `other.log`, `all.tsv`, `judged.tsv`, `hashes.txt`, and the invalid runs `run-invalid-1.log`, `run-invalid-2.log` |
| T3 | 2026-12-16 18:15 UTC | JDK 21, Linux | Pass | `RetrievalRangeStartTest` on the final tree: 2,641 checks (C1 to C15 with P1 to P11, and P12 for six types), 0 failures, in the unchanged copy of the fifth series of T5 and in the default suite of T7. Earlier runs on earlier bytes are superseded. Evidence: `work/tmp/m37/t5/runs/base/`, `work/tmp/m37/t7-verify.log` (not tracked) |
| T4 | 2026-12-16 00:25, 06:40, 08:24, 17:37 and 18:29 UTC | JDK 21, Linux | Pass | The tests of T3 and T6 on commit c2649dc4, the code before the change, with the test files whose SHA-256 is in `work/tmp/m37/t4/identity.txt` (not tracked): T3 1,255 checks, 579 failed, T6 282, 252 failed, and a second run of T3 with P10, 1,853 checks, 579 failed, none of P10. Each case fails as the table names before the change: P1 fails for 41 to 45 of the 46 operators of every case and passes for `deadBand`, `firstSample_3600` and `ignoreflyers_3600_3` among others; P2 fails for C4 (35), R2 (35), R4 and R6 (43 and 44), and passes for C8; P3 and P8 pass; P5 fails for 45; P9 passes in all six. The prediction of P7, that it passes where `getData.json` passes, was wrong: the pvAccess action failed 35 and 33 operators of C3 and C7 and some of every other case, answering the point before the range at a sample and a bin after the end of the range that `getData.json` does not answer; kept beside the observation. With the final test files (C15, P2 and P3 checking that no event is earlier than the start), run again at 08:24 UTC on a copy of c2649dc4: T3 1,991 checks, 632 failed, T6 282, 252 failed; P1 of C15 fails for 45 operators; the new clause fails P2 of C4 for 39 operators and of C8 for the four of the `optimized` family, whose first bin the code before the change stamps before the start; P3, P8, P9 and P10 pass. With the final test files (P11 and P12), run at 17:37 UTC on a copy of c2649dc4: T3 2,641 checks, 638 failed, T6 282, 252 failed; P11 passes, the two readings having the same defect; P12 fails for the six types. Run again at 18:29 UTC with the final P3, whose expected answer is computed in the test: the same counts, P3 of C13 passing, the code before the change making no point for a PV without a sample before the range. Evidence: `work/tmp/m37/t4/`, `work/tmp/m37/t4b/` |
| T5 | 2026-12-16 07:58 to 18:29 UTC | JDK 21, Linux | Pass | The mutants of the table (fifteen, X0 to X14, in the first two series; seventeen, X0 to X16, from the third) built by `build-mutants.py` from a clean copy of the changed tree, each run once with the tests of T3 and T6 after the unchanged copy passed all their checks; the hash of the file each run read equals the hash recorded for its mutant in every run. First series (07:58 to 08:06): X0 passed; X1, X2, X4, X6, X9 to X14 failed the checks written for them; X5 failed them but for C8, which passed; X3 survived, the units of the chain coming in time order; X7 failed elsewhere and not P3 of C13, the range control having the same point; X8 failed its P8 and also P1 of R3 and R5. The checks were then corrected: P2 and P3 check on the answer that no event is earlier than the start, and C15 holds two stores whose samples interleave. Second series on the final bytes (08:13 to 08:22), with the corrected predictions written before it beside the first in `predictions-2.txt`: X0 passed; X1, X2, X4 to X6, X8 to X11 and X14 failed as predicted; X3 failed P1 of C15 for 34 operators; X12 and X13 failed also P2 of C4 and C8 on the new clause, predicted after the series, and the rerun of both unchanged (08:22 to 08:24) failed exactly those checks. P3 was recorded here as unproven; the fifth series corrected it: X7 changes the answer of C13 and survived because the range control held the same point, so P3 was a weak check, not an unreachable one. After the third-person review and the paired debate the code and the checks changed (P11, P12, X15, X16), and the series ran again on the final bytes. Third series (08:52 to 09:03): as the second, X15 failed P11 of C12 for deadBand and ignoreflyers_3600_3 as predicted, X16 did not build and was void, then built with the binding kept and failed nothing, the PVs being double. Fourth series on the final bytes (17:25 to 17:37), predictions in `predictions-4.txt`: X0 passed; every other row failed as predicted, X1, X2 and X6 also P12 for the six types; X16 failed P12 for float, int, short and enum and errored on byte, whose point does not parse as an array of doubles, and passed for double. Fifth series (18:15 to 18:22), after the expected answer of P3 was computed in the test over the samples of the range, predictions in `predictions-5.txt`: every row as in the fourth series but X7, which failed P3 of C13 for 40 operators where 45 were predicted; the corrected prediction is kept beside the first, and X7 run again unchanged (`rerun-5/`) failed the same 40 operators and 614 checks in all, as in the series. P3 is proven by X7. The hash each run read equals the hash of its mutant in every run. Evidence: `work/tmp/m37/t5/` (not tracked): `table.json`, `predictions-2.txt` to `predictions-5.txt`, `first/`, `second/`, `third/`, `fourth/`, `rerun-5/`, `runs/`, `rerun/`, `series.log` |
| T6 | 2026-12-16 18:15 UTC | JDK 21, Linux | Pass | `RetrievalRangeStartRemoteTest` on the final tree: 282 checks, 0 failures, the other appliance serving each case (P9 in all six), in the unchanged copy of the fifth series of T5 and in T7. Evidence: as T3 |
| T7 | 2026-12-16 18:30 to 18:45 UTC | JDK 21, Linux | Pass | On the final tree: `./mvnw -B -ntp -o verify` 4,372 tests, 0 failures, 0 errors, 2 skipped; `bash scripts/ui-routine-checks.bash` 256 tests, 0 failed; `bash scripts/ui-static-checks.bash` 566 passed, 0 failed; `sh scripts/build-book.sh` 1,365 links in 23 pages, 0 failed. Evidence: `work/tmp/m37/t7-*.log` (not tracked) |
| T8 | 2026-12-16 19:02 to 19:28 UTC | GitHub Actions | Pass | Run 49879229702 (Maven) on 8dee60cf: the jobs on Debian 13, JDK 21, Rocky Linux 8.10 and JDK 25 (informational) concluded success; run 49879229723 (Deploy docs to GitHub Pages) built and deployed the book. Recheck: `gh run view 49879229702 --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-16 21:37 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 9da7a44f (the reading, the stamp of the bin that contains the start, the raw and pvAccess answers, the tests and the book) and 8dee60cf (this register). T1 to T8 passed. Issue #101 observed CLOSED on 2026-12-16 22:09 UTC, after its body was synced to the shipped change and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Operators misplace the sample before a range
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-16)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-16 22:10 UTC; `gh issue view 101` read #101 CLOSED at 2026-12-16T22:09:11Z after its body was synced to the shipped change (section Change naming 9da7a44f, every acceptance criterion checked with its result, the first criterion stating no point for an operator that answers nothing for one sample, #104 named in Out of Scope) and one closing comment was posted under Issue authority: title Operators misplace the sample before a range, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-16T22:09:11Z

#### M38 - Fail the checks when a shipped JavaScript module does not parse

Origin: 2aecc361 / M38
Identity History: none
GitHub Issue: #102 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/102)
Status: Complete

##### Summary

On 2026-12-15 the change of M36 declared a function `valueText` in `retrieval/staticcontent/viewer/viewer.js`, which already imports `valueText` from `export.js`. A browser refuses such a module with `SyntaxError: Identifier 'valueText' has already been declared`, so the viewer did not start. The checks of the repository passed with that file: `bash scripts/ui-routine-checks.bash` ran 256 tests with no failure (M36 / T5, 2026-12-15 02:23 UTC), `bash scripts/ui-static-checks.bash` does not read the syntax of a script, and `./mvnw verify` does not load the pages. Only the browser check M36 / T6 found it. The cause, read from the scripts: `ui-routine-checks.bash` runs the Node tests of `src/test/js/analyzer`, which import the modules they test; a module that no test imports, such as `viewer.js` with its page imports, is never parsed. 74 JavaScript files are served under the `staticcontent` folders. `node --input-type=module --check < viewer.js` refused the file with the collision and accepted the corrected one (2026-12-15).

##### Scope

- A check that parses every JavaScript file served under `src/main/org/epics/archiverappliance/**/staticcontent`, as a classic script where a page or a worker loads it as one and as an ES module otherwise, and links the imports of every module without running it. It names each file that fails, with the message. The names that a module imports are judged once every file it imports, directly or through another, is served and passes.
- The check runs in the Maven workflow where Node runs today, the job on JDK 21. The Debian 13 and Rocky Linux 8.10 jobs have no Node and skip it, as they skip the routine checks.

Out of scope: the behaviour of the pages, which the browser contracts check; a module loaded by `import()`, which no served file uses (2026-12-16).

##### Completion Criteria

- The check passes on the shipped files and fails on a copy of the tree where one file holds a declaration twice, imports a name that the imported module does not export, or imports a file that the web application does not serve.
- The Maven workflow runs it.

##### Dependencies And Decisions

- Decision Date: 2026-12-15. The owner directed that the gap found in M36 is recorded as a milestone row and filed as a bug.
- Decision Date: 2026-12-16. The check links the imports of each module as well as parsing it, because a missing name or file stops a page as a syntax error does and a parse does not find it. This needs the Node option `--experimental-vm-modules`.
- Decision Date: 2026-12-16. The check runs from `scripts/ui-routine-checks.bash`, which already needs Node; `scripts/ui-static-checks.bash` also runs in the jobs that have no Node.
- Decision Date: 2026-12-16. Whether a file is a classic script is read from what loads it (a `<script>` without `type="module"`, `new Worker`, `importScripts`), not from a list of names. A file that nothing loads is checked as a module.
- Decision Date: 2026-12-16. Before #102 is closed, its body is updated from this detail: the Proposed Change of 2026-12-15 only parses the files and stops at the first failure, and its Acceptance Criteria do not name an import of a file that is not served. The update and the close each run under Issue authority.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-16, steps 1 to 4 with the test plan, its size and the table of broken copies
Implementation Authorization: 2026-12-16, for steps 1 to 4 and the checks T1 to T5; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the draft of 2026-12-15, whose one step was to bring the three choices to the owner, decided on 2026-12-16

1. Confirm on Node 22.23.5, the version of the JDK 21 job in run 49879229702 (2026-12-16), that `vm.SourceTextModule` refuses a missing name and a missing file as Node 24.16.0 did in a probe on 2026-12-16. The binary is fetched into `work/tmp` and checked against the SHA-256 that nodejs.org publishes. If it does not, stop and bring the result to the owner. Closed by T1.
2. Add `src/test/js/served-scripts.mjs`, which takes the top of the tree as its argument. It is JavaScript because only a JavaScript engine can link a module.
   1. It places the files as `pom.xml` places them in the two web applications that serve pages: for mgmt, `mgmt/staticcontent` at `ui/`; for retrieval, `retrieval/staticcontent` at `ui/` and `menu.js` of mgmt at `ui/js/`; for both, `staticcontent` at `ui/comm/`. An import is resolved in that layout, so a path that the browser would not find fails.
   2. It reads the classic scripts from the pages and from the literal addresses of `new Worker` (relative to the page) and `importScripts` (relative to the worker), and fails when an address names a file that is not served.
   3. It parses each classic script with `vm.Script` and each other file with `vm.SourceTextModule`, then links every module in each web application that serves it. No module is evaluated.
   4. It prints each failing file with its message and goes on to the next; the names that a module imports are judged once every file it imports is served and passes (wording corrected on 2026-12-16 after the second-person review). It prints the counts of modules and classic scripts, and ends with status 1 when a file fails or when it finds no file.
3. Run it from `scripts/ui-routine-checks.bash` before the Node tests, under the same rule for a missing or old Node, and describe it in the header of that script. Closed by T2 to T4.
4. State the check in `docs/book/src/building.md` and in the list of checks in `docs/book/src/interface.md`. Closed by T5.

##### Test Plan

Size: one check of 74 files, nine broken copies, two versions of Node.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Static | the probe of 2026-12-16 on the shipped files and on copies of X1 to X3, before the check is written | Linux, Node 22.23.5 | The shipped files pass and each copy is refused, naming `viewer.js` |
| T2 | Static | `bash scripts/ui-routine-checks.bash` as it is before the change, on the copy of X1 | Linux, Node 24.16.0 | It ends with status 0: the defect is reproduced |
| T3 | Static | `bash scripts/ui-routine-checks.bash` on the changed tree (X0) | Linux, Node 22.23.5 and 24.16.0 | Status 0, 68 modules and 6 classic scripts with no failure, and every Node test passes |
| T4 | Static | the same command, run from each broken copy of the changed tree in the table below, after T3 | Linux, Node 22.23.5 and 24.16.0 | Each copy ends with status 1 for the failure its row names, and for no other |
| T5 | System | `bash scripts/ui-static-checks.bash` and `sh scripts/build-book.sh` on the changed tree | Linux | Both pass |
| T6 | System | the Maven workflow and the docs workflow of the pushed commit | GitHub Actions | Every job passes, and the log of the JDK 21 job shows the counts of T3 |

The broken copies of T4, one change each. The expected failure follows from the rule that the change breaks.

| Copy | Change | Expected failure |
| --- | --- | --- |
| X1 | `viewer.js` declares `valueText`, which it imports, a second time (the defect of M36) | `viewer.js`: the identifier has already been declared |
| X2 | `viewer.js` imports `noSuchName` from `./export.js` | `viewer.js`: `./export.js` does not provide the name |
| X3 | `viewer.js` imports from `./no-such-file.js` | `viewer.js`: the file is not served |
| X4 | `browse/format.js` imports `../comm/js/aa/timezone.js`, one folder short | `browse/format.js`: the file is not served |
| X5 | `menu.js`, a classic script of the pages, ends with `export {};` | `menu.js`: unexpected `export`, which a parse as a module would accept |
| X6 | `browse/names-worker.js`, loaded by `new Worker`, ends with `export {};` | `names-worker.js`: unexpected `export` |
| X7 | `uFuzzy.iife.min.js`, loaded by `importScripts`, ends with `export {};` | `uFuzzy.iife.min.js`: unexpected `export` |
| X8 | a new file `staticcontent/js/aa/unused.js`, which nothing loads, declares a name twice | `unused.js`: the identifier has already been declared |
| X9 | `browse.js` starts the worker `js/browse/no-such-worker.js` | `browse.js`: the worker is not served |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-16 23:00 UTC | Linux, Node 22.23.5 (archive checked against the SHA-256 of nodejs.org) | Pass | the probe (SHA-256 cef8abab15101281), 74 files of commit 35f7818b: status 0; the copies of X1 to X3: status 1, each naming `viewer.js` (`work/tmp/m38/t1.log`, not tracked) |
| T2 | 2026-12-16 23:00 UTC | Linux, Node 24.16.0 | Pass | `bash scripts/ui-routine-checks.bash` of commit 35f7818b (SHA-256 4e26f1c36b0a39af) on its copy of X1: 256 tests, no failure, status 0, so the defect is reproduced (`work/tmp/m38/t2.log`, not tracked) |
| T3 | 2026-12-16 23:41 UTC | Linux, Node 22.23.5 and 24.16.0 | Pass | `ui-routine-checks.bash` at SHA-256 ed65d7c5a70cf96f and `served-scripts.mjs` at 94cc3464ee96ad98, commit 35f7818b with the uncommitted change: on both, 68 modules and 6 classic scripts, 0 failed, then 256 tests, no failure, status 0 (`work/tmp/m38/t4.log`, not tracked) |
| T4 | 2026-12-16 23:41 UTC | Linux, Node 22.23.5 and 24.16.0 | Pass | the files of T3, in the same series: each of X1 to X9 ended with status 1 on both versions, and its whole output was the Node version, the failure line written for it before the run and the counts (`work/tmp/m38/t4.log` and `t4/`, not tracked). The run of 23:02 UTC on the earlier `served-scripts.mjs` (5a6ecfe4baf39c43) compared the failure lines alone and missed a stack trace that followed the failure line of X3; the second-person review of 2026-12-16 found it, and this run replaces that one |
| T5 | 2026-12-16 23:41 to 23:42 UTC | Linux | Pass | `bash scripts/ui-static-checks.bash`: 566 passed, 0 failed; `sh scripts/build-book.sh`: 1365 links in 23 pages, 0 fail (`work/tmp/m38/t5.log`, not tracked) |
| T6 | 2026-12-17 03:03 UTC | GitHub Actions, Node 22.23.5 in the JDK 21 job | Pass | commit d5ec725a: Maven run 49960726841, the jobs JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10 concluded success; the JDK 21 log shows 68 modules and 6 classic scripts, 0 failed, then 256 tests, no failure; the Debian 13 and Rocky Linux 8.10 logs show the notice that Node is not installed and the check is skipped. Docs run 49960726859: build and deploy concluded success. Recheck: `gh run view <run-id> --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-17 03:33 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: d5ec725a (the check, its call, the book and this register). T1 to T6 passed. Issue #102 observed CLOSED on 2026-12-17 03:33 UTC, after its body was synced to the shipped change and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Shipped JavaScript modules are not checked for syntax
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-17)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-17 03:33 UTC; `gh issue view 102` read #102 CLOSED at 2026-12-17T03:33:03Z after its body was synced to the shipped change (section Change naming d5ec725a, every acceptance criterion checked with its result, the import of a file that is not served added to the second criterion) and one closing comment was posted under Issue authority: title Shipped JavaScript modules are not checked for syntax, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-17T03:33:03Z

#### M39 - Summarize a waveform as a waveform or say that an operator uses its first element

Origin: 2aecc361 / M39
Identity History: none
GitHub Issue: #103 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/103)
Status: Complete

##### Summary

A summary operator such as `mean_60` over a waveform PV answers the summary of the first element of each sample and nothing else. Observed on 2026-12-15 in M36 / T1: a waveform of three elements whose samples were `[1, x, 2]` answered `1.0` for every bin of `mean_60` and `mean_3600`. The cause, read from the code: the collectors of `SummaryStatsPostProcessor` read the value of a sample with `getValue()`, and `VectorValue.getValue()` returns the first element (`src/main/org/epics/archiverappliance/data/VectorValue.java`, `return values.get(0)`). `stats` (`Statistics`) and the `optimized` family read it in the same way; the array that they answer for a bin (`SummaryStatsVectorCollector`) holds the statistics of the first elements, not the elements of the waveform (corrected on 2026-12-16 by T1; the row said before that they collect the whole array). The book does not say what a summary operator computes for an array PV, so a reader takes the answer for the summary of the waveform. The code predates the fork.

##### Scope

- What each of the 28 operators of the registry answers for an array PV of double values, stated in the book. T1 found three groups:
  - The answer is computed from the first element of each sample alone: `mean`, `median`, `min`, `max`, `std`, `variance`, `popvariance`, `rms`, `jitter`, `kurtosis`, `skewness`, `errorbar`, `stats`, `linear`, `loess`, `caplotbinning`, `count`, which leaves out a sample whose first element is NaN, and `optimized` and `optimLastSample` when the range holds more samples than the number of points.
  - The samples are chosen by their first element and answered as whole arrays: `flyers`, `ignoreflyers` and `deadBand`.
  - Whole arrays are answered: `firstSample`, `lastSample`, `firstFill`, `lastFill`, `nth`, and `optimized` and `optimLastSample` when the range holds no more samples than the number of points. `ncount` counts the samples.
- A test in the default suite that holds each operator to the statement.
- Not run, and so not stated in the book, which names this limit: the 18 variants with `Sample` appended, an array of another type than double, among them a string array, and an empty array (recorded on 2026-12-16 after the second-person review).

Out of scope: a change of an answer; what the pvAccess action answers for the `optimized` family over a store of hourly partitions, which is M40; the Waveform tab of the viewer, which reads raw frames.

##### Completion Criteria

- The book states for each operator what it answers for an array PV of double values.
- A test in the default suite holds each operator to the statement, through `getData.json` and the pvAccess action, and fails on a copy of the code where an operator reads another element or answers one element in place of the array.

##### Dependencies And Decisions

- Decision Date: 2026-12-15. The owner directed that the observation of M36 / T1 is recorded as a milestone row and filed as a bug.
- Decision Date: 2026-12-16. The operators keep their answer for an array PV and the book states it. `VectorValue.getValue()` states that it returns the first value, and that answer is right for a PV whose stored data a type change turned into arrays of one element. A value for each element was not chosen because the answer grows with the array and `stats` and the `optimized` family would need a new form; a refusal with HTTP 400 was not chosen because it fails requests that are answered today, those for arrays of one element among them.
- Decision Date: 2026-12-16. As no answer changes, the criterion of a test that fails on the code before the change is replaced by a test of the stated answers that fails on broken copies of the code.
- Decision Date: 2026-12-16. Before #103 is closed, its body is updated from this detail: it says that `stats` and `optimized` collect a whole array, leaves them out of scope, and asks for a test that fails on the code before the change. The update and the close each run under Issue authority.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-16, both steps with the test plan and its size
Implementation Authorization: 2026-12-16, for both steps and the checks T2 to T4; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the draft of 2026-12-15, whose one step was to run each operator and bring the three ways to the owner, done by T1 and decided on 2026-12-16

1. State the three groups of the Scope in `docs/book/src/retrieval.md`, after the table of the operators: which answers come from the first element alone, which samples are chosen by it and answered whole, and which answers are whole arrays; that the array of `stats` and of the `optimized` family holds statistics and not elements; and that a summary of the whole array needs the raw data. Closed by T4.
2. Add `src/test/org/epics/archiverappliance/retrieval/RetrievalWaveformOperatorTest.java`, with the stores and the rules of the probe of T1: a waveform PV of two elements and two scalar PVs that hold its first and its second element, in a store of a partition a year. Each case asks `getData.json` and the pvAccess action, and the list of the cases is compared with the registry, so that a new operator without a stated answer fails. Closed by T2 and T3.

No file under `src/main` changes.

##### Test Plan

Size: T1 30 cases for three PVs, 90 requests, one run; T2 the same cases through two readings, 180 requests, one test class, one run; T3 two broken copies, one run of that class each; T4 and T5 once.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `getData.json` of the real `DataRetrievalServlet`, with only the HTTP transport substituted, for a waveform PV whose elements differ and for two scalar PVs that hold one element each, with each operator of the registry; `optimized` and `optimLastSample` with fewer and with more samples than points | JDK 21, Linux | What each operator answers is recorded with its evidence |
| T2 | Integration | `RetrievalWaveformOperatorTest`, through `getData.json` as in T1 and the pvAccess action called in the process | JDK 21, Linux | Each operator answers as its group of the Scope states, through both readings |
| T3 | Integration | T2 on two copies of the tree: X1, `VectorValue.getValue()` returns the last element; X2, `Nth` answers an array of the first element alone in place of the sample value | JDK 21, Linux | X1 fails in every case of the first two groups, and in no other; X2 fails in `nth` alone |
| T4 | System | `./mvnw -B -ntp clean verify` and `sh scripts/build-book.sh` on the changed tree | JDK 21, Linux; Docker | Both pass |
| T5 | System | the Maven workflow and the docs workflow of the pushed commit | GitHub Actions | Every job passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-17 05:44 UTC | JDK 21.0.13.1, Linux | Pass | the probe (SHA-256 74fc2338b1dbb923) on commit de899e4a: the 28 operators of the registry in 30 cases, each as predicted from the code before the run, none that could not be judged. In the first bin, where the second element reaches 300, `max_600` answers 10.75, the maximum of the first element (`work/tmp/m39/full/`, not tracked) |
| T2 | 2026-12-17 06:23 UTC | JDK 21.0.13.1, Linux | Pass | `RetrievalWaveformOperatorTest` (SHA-256 af54e25437fdee04) on commit de899e4a with the uncommitted change: 61 tests, the 30 cases through `getData.json` and through the pvAccess action and the comparison with the registry, no failure (`work/tmp/m39/t2/`, not tracked) |
| T3 | 2026-12-17 06:24 UTC | JDK 21.0.13.1, Linux | Pass | the test of T2 on clones of commit de899e4a, one change each: X1 failed in the 44 tests written for it before the run, and in no other; X2 failed in the two tests of `nth_7`, each with the array of one element where the stored array was expected. The first copy of X2 put a scalar value into an event of an array type, so the answer was empty and the tests failed for that reason; that run is void, and the copy was corrected to an array of one element and run once more (`work/tmp/m39/t3/`, `X2b` the corrected copy, not tracked) |
| T4 | 2026-12-17 06:25 to 06:42 UTC | JDK 21.0.13.1, Linux; Docker | Pass | `sh scripts/build-book.sh`: 1365 links in 23 pages, 0 fail; `./mvnw -B -ntp clean verify`: 4433 tests, no failure, 2 skipped, with the files of T2 and `retrieval.md` at SHA-256 7f1277b87bf1c3af (`work/tmp/m39/t4/`, not tracked). After the second-person review changed sentences of `retrieval.md` (SHA-256 265caf34f83776d9), the book was built again at 2026-12-17 07:19 UTC: 1365 links in 23 pages, 0 fail; the Maven run does not read the book (`work/tmp/m39/t4/book3.log`) |
| T5 | 2026-12-17 07:53 UTC | GitHub Actions | Pass | commit 9a44c979: Maven run 50000927552, the jobs JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10 concluded success; the JDK 21 log shows `RetrievalWaveformOperatorTest` with 61 tests and no failure, and 4433 tests in all, no failure, 2 skipped. Docs run 50000927543: build and deploy concluded success. Recheck: `gh run view <run-id> --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-17 08:41 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 9a44c979 (the book text, the test and this register). T1 to T5 passed. Issue #103 observed CLOSED on 2026-12-17 08:41 UTC, after its body was synced to the shipped change and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Summary operators use only the first element of a waveform
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-17)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-17 08:41 UTC; `gh issue view 103` read #103 CLOSED at 2026-12-17T08:41:14Z after its body was synced to the shipped change (the answers of the 28 operators, the corrected cause for `stats` and the `optimized` family, section Change naming 9a44c979 with the two ways not chosen, every acceptance criterion checked with its result, the cases not run and #104 named in Out of Scope) and one closing comment was posted under Issue authority: title Summary operators use only the first element of a waveform, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-17T08:41:14Z

#### M40 - Answer optimized through the pvAccess action as getData.json does

Origin: 2aecc361 / M40
Identity History: none
GitHub Issue: #104 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/104)
Status: Complete

##### Summary

Observed on 2026-12-15 in M37 / T2, on the current code with the real `PvaGetPVData` action called in the process: for the same PV, range and operator `optimized_100`, the pvAccess action answers each bin of a store of hourly partitions with one number, the mean (for the first bin 4803.5), while it answers the same bin of a store of a partition a year, and `getData.json` answers it for both stores, with the five statistics (mean, deviation, minimum, maximum, count: `[4803.5, 1.87, 4801.0, 4806.0, 6.0]`). T1 found on 2026-12-17 that the current code answers the statistics for both stores. The cause, read from the code and confirmed by T3 on 2026-12-17: `PvaMimeResponse` writes each value by the type of the stream description that `processingPV` receives, so a description of scalar type turns the array of statistics into its first element, the mean. The code before commit 9da7a44f passed the description of the first stream; for a range that starts at a time without a sample, in a store of hourly partitions, that was the one-event stream of the sample before the range, of scalar type. A range that starts at a sample did not show the defect. Since 9da7a44f `PvaGetPVData.answerWithOperator` passes the description of the answer of the operator. Evidence: `work/tmp/m37/t2/all.tsv` (not tracked), the cases `pva-0120-PARTITION_HOUR` and `pva-0120-PARTITION_YEAR`.

##### Scope

- What the pvAccess action answers for `optimized`, `optimizedSample`, `optimLastSample` and `optimLastSampleSample`, for each kind of store.

Out of scope: what an operator answers for the sample before a range, which is M37. The test of this row still reads that point, because the defect shows only when the answer starts with it, and holds the pvAccess action to the form that M37 gave it.

##### Completion Criteria

- For each of these operators and for a store of hourly partitions and one of a partition a year, the pvAccess action answers each bin with the statistics that `getData.json` answers; a test in the default suite fails on the code before commit 9da7a44f.

##### Dependencies And Decisions

- Decision Date: 2026-12-15. The owner directed that the finding of M37 / T2 is recorded as a row of its own and filed as a bug.
- Decision Date: 2026-12-17. No file under `src/main` changes, because T1 found the answers equal on the current code. A test of the comparison is added to the default suite and shown to fail on the code before commit 9da7a44f; closing on the result of T1 alone was not chosen, because the tests of today compare only the times of these answers and would not find the defect again.
- Decision Date: 2026-12-17. Before #104 is closed, its body is updated from this detail: it does not name the cause or the commit that removed the defect. The update and the close each run under Issue authority.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-17, the one step with the test plan, its purpose and its size; the revision of the input and of T2 and T3 was accepted on 2026-12-17 after the first run of T3
Implementation Authorization: 2026-12-17, for the step and the checks T2 to T4, and again on 2026-12-17 for the revised step and checks; each commit and push runs under its own delegation trigger
Superseded Plan Artifacts: the draft of 2026-12-15, whose one step was to find where the statistics are lost, done by T1 and by reading `PvaMimeResponse` on 2026-12-17; the step of 2026-12-17 whose range started at a sample, which the first run of T3 showed not to reach the defect

1. Add `src/test/org/epics/archiverappliance/retrieval/RetrievalPvaOptimizedTest.java`, with two PVs as in the probe of T1 but without the sample of 01:20:00: one sample a second for three hours, each holding its second, in a store of hourly partitions and in one of a partition a year; for each of the four operators with 100 points, over a range that starts at 01:20:00, where the PVs hold no sample, two tests: the bins, where the pvAccess action answers at the time of every bin of `getData.json` the same statistics, at least five values, and no event more than `getData.json` does; and the point before the range, which `getData.json` answers as the number 4799 at 01:19:59 and the pvAccess action as an array of that one number. The defect needs such a start: the code before 9da7a44f passed the description of the one-event stream before the range, of scalar type, to `PvaMimeResponse`. Closed by T2 and T3.

No file under `src/main` and no page of the book changes: the retrieval page already states that the pvAccess action answers as `getData.json` does.

##### Test Plan

Purpose of T2 and T3, stated on 2026-12-17 before they run: the new test fails when the pvAccess action loses the statistics of the `optimized` family.

Size: T1 eight cases, one run; T2 eight cases with two tests each, 16 tests, one test class, one run; T3 one run of that class on the commit before 9da7a44f; T4 and T5 once. Before the revision, T2 and T3 ran once each with a range that started at a sample, and one probe of the start at 01:20:00 ran on both commits.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | The pvAccess action, called in the process, and `getData.json` of the real `DataRetrievalServlet`, only the HTTP transport substituted, for the four operators over a store of hourly partitions and one of a partition a year | JDK 21, Linux | Where the two answers differ is recorded with its evidence |
| T2 | Integration | `RetrievalPvaOptimizedTest` on the changed tree | JDK 21, Linux | The 16 tests pass |
| T3 | Integration | T2 on a clone of commit c2649dc4, the parent of 9da7a44f, with the test class and the two helper classes it extends and uses, `RangeStartAnswers` and `RangeStartStores`, which 9da7a44f added | JDK 21, Linux | The four bin tests of the store of hourly partitions fail, each with one number where the statistics are expected. Notes that decide no result: the four bin tests of the store of a partition a year, which the observation of 2026-12-15 lets pass, and the eight tests of the point before the range, which fail there because that code answers no such point, the defect that 9da7a44f removed |
| T4 | System | `./mvnw -B -ntp clean verify` on the changed tree | JDK 21, Linux | It passes |
| T5 | System | the Maven workflow of the pushed commit | GitHub Actions | Every job passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-17 09:07 UTC | JDK 21.0.13.1, Linux | Pass | the probe (SHA-256 61dcdc7038d1e320) on commit d414f107: in the eight cases the answer of the pvAccess action equals that of `getData.json`, 102 events each with five statistics, six for `optimLastSample`; the control, `mean` through the pvAccess action against `optimized` through JSON, was reported as different. No difference is left to record (`work/tmp/m40/full/`, not tracked) |
| T2 | 2026-12-17 09:35 UTC | JDK 21.0.13.1, Linux | Pass | `RetrievalPvaOptimizedTest` (SHA-256 0fee104f311c2ebf) on commit d414f107 with the uncommitted change: 16 tests, no failure (`work/tmp/m40/t2b/`, not tracked). Before the revision, 2026-12-17 09:28 UTC: the test with a range that started at a sample (SHA-256 725873445767b1bf) passed its eight cases on commit d414f107 (`work/tmp/m40/t2/`, not tracked) |
| T3 | 2026-12-17 09:36 UTC | JDK 21.0.13.1, Linux | Pass | the test of T2 on a clone of c2649dc4 with the two helper classes: the four bin tests of the store of hourly partitions failed, each with one number where the statistics were expected (for `optimized_100`, 4803.5 where `[4803.5, 1.87, 4801.0, 4806.0, 6.0]` was expected). Notes: the four bin tests of the store of a partition a year passed, and the eight tests of the point before the range failed because `getData.json` answered no such point there; 12 of 16 tests failed in all (`work/tmp/m40/t3b/`, not tracked). Before the revision, 2026-12-17 09:28 UTC: Failed. The same test passed all eight cases on a clone of c2649dc4, so it did not show its purpose (`work/tmp/m40/t3/`, not tracked). A probe of 09:31 UTC with the range from 01:20:00 (SHA-256 7492cf28594a154f) found on c2649dc4 one number for each bin in the four cases of the store of hourly partitions and the statistics in the four of the store of a partition a year, and on d414f107 the statistics in all eight with the point before the range as stated in the plan (`work/tmp/m40/start-old/` and `start-current/`, not tracked) |
| T4 | 2026-12-17 09:36 to 09:51 UTC | JDK 21.0.13.1, Linux | Pass | `./mvnw -B -ntp clean verify` with the test of T2: 4449 tests, no failure, 2 skipped (`work/tmp/m40/t4/`, not tracked) |
| T5 | 2026-12-17 17:29 UTC | GitHub Actions | Pass | commit b6e3b527: Maven run 50108664312, the jobs JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10 concluded success; the JDK 21 log shows `RetrievalPvaOptimizedTest` with 16 tests and no failure, and 4449 tests in all, no failure, 2 skipped. Recheck: `gh run view 50108664312 --json jobs` |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-17 17:33 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: b6e3b527 (the test and this register); 9da7a44f, which removed the defect, landed on 2026-12-16. T1 to T5 passed. Issue #104 observed CLOSED on 2026-12-17 17:33 UTC, after its body was synced to the shipped state and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: pvAccess action answers optimized with the mean alone
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-17)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-17 17:33 UTC; `gh issue view 104` read #104 CLOSED at 2026-12-17T17:33:10Z after its body was synced to the shipped state (the cause, section Change naming 9da7a44f and b6e3b527, both acceptance criteria checked with their results, the form of the point before a range named in Out of Scope) and one closing comment was posted under Issue authority: title pvAccess action answers optimized with the mean alone, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-17T17:33:10Z

#### M7 - Verify the handling of several aliases of one record in storage, management and retrieval

Origin: 2aecc361 / M7
Identity History: none
GitHub Issue: #93 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/93)
Status: Complete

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

- PVAccess (decided on 2026-12-17): a record with two aliases archived through `pva://`, with its listing, its retrieval by each name and its deletion.

Out of scope: changes to the appliance code or to the book (each is a row of its own when a defect or a gap is found); the Analyzer; a cluster of several appliances.

##### Completion Criteria

- Each path of the Scope has run on the packaged appliance and the soft IOC, and the table gives for it the request, the observed response and the stored files or configuration.
- The table says for each path whether the behavior is the one that the code and the book describe, and every difference is classified with its evidence.
- Every defect found has a row of its own, and the book's description of aliases matches the table or the difference is recorded as a row.

##### Dependencies And Decisions

- none: the study needs no other row and no external gate.
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M20).
- Decision Date: 2026-12-17. PVAccess PVs are in the study: the record with two aliases is also archived through `pva://`. A cluster of several appliances is not.
- Decision Date: 2026-12-17. A defect found is not repaired in this row; it becomes a row of its own, as the Scope says.
- Decision Date: 2026-12-17. The soft IOC of the study runs inside the private network namespace of `scripts/ui-appliance.sh`. The first form of this decision let the driver start a second soft IOC there; at the rehearsal of 2026-12-17 it became one IOC: a wrapper given to `--softioc` adds the database of the study to the soft IOC that the script starts and stops, because two Channel Access servers on one port answer a unicast search only some of the time. `ioc-runner --local` was not chosen: its IOC runs under the user systemd manager, outside that namespace, so the appliance would have to run on the loopback of the host without isolation. The soft IOC is `softIocPVX` of an installed EPICS 7.0.10 environment with pvxs.
- Decision Date: 2026-12-17. Three rules of the expected behavior, which neither the code nor the book states, decided by the owner so that the study can judge a difference: (1) an answer carries the real name of the PV, whichever name the request used; (2) a request for a field of an alias, such as `.HIGH`, is answered as the same request for the real name, a refusal of a format included; (3) an alias of a PVAccess PV behaves as an alias of a Channel Access PV on every path of the Scope.
- Decision Date: 2026-12-17. The two differences that T1 found are classified. The second alias that `archivePV` does not register is a defect and is row M41. The name that an answer carries is a documentation gap and is row M42: the appliance answers with the name of the request, consistently, and `getPVStatus` gives the real name beside it as `pvNameOnly`; a change of that would break a client that asks by an alias. Rule 1 of the expected behavior is withdrawn for that reason, after the behavior was seen; rules 2 and 3 stand and held.
- Decision Date: 2026-12-17. The two paths that T1 did not observe, a resume and a change of the archive parameters through a registered alias, run in this row, in one more run of six observations (the rows M4 to M6 of the check design), not in M41.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-17, the four steps and the purpose of T1; the check design table with its expected responses and its size, 107 observations, one rehearsal and one run, was accepted on 2026-12-17
Implementation Authorization: 2026-12-17, for step 1, and on 2026-12-17 for steps 2 to 4 after the table was accepted; each commit, push and issue change runs under its own delegation trigger
Superseded Plan Artifacts: the draft of 2026-12-07, whose first step was to settle the owner decisions, settled on 2026-12-17

1. Write the check design table of the study into this detail, before any driver code: one row for each observation, with the request, the state it needs and the step that sets it, and the expected response with its source in the code or in the book. The owner accepts the table and its size. Check: the table is in this detail.
2. Write the fixture database and the driver under `work/tmp/m7/`, from the table. The database holds, for Channel Access, a record without an alias and three records with two aliases each (archived by the real name, by each alias in turn, and by the real name with the `alias` parameter), and for PVAccess one record with two aliases. The driver runs as the command of `scripts/ui-appliance.sh`: it waits for a record to answer, runs the observations in the order of the table and writes each request with its response. The soft IOC is the one that the script starts and stops, with the database of the study added by a wrapper given to `--softioc` (changed at the rehearsal; see the decision of 2026-12-17). No file of the repository changes; a driver that is to be kept becomes a row of its own. Check: T1.
3. Rehearse once the parts that the run depends on and that no check of this repository has used: the soft IOC with the database of the study, an archive request for an alias, and a stop and a start of the appliance on the same run folder inside the namespace. If the script cannot restart the appliance, stop and bring the choice to the owner. Check: the rehearsal log.
4. Run the series once, write the table of results, classify each difference, open a row for each defect, and compare the book with the table. Check: T1, T2.

##### Test Plan

Purpose of T1, stated on 2026-12-17 before it runs: to record what the appliance does for a record with several aliases on each path of the Scope, so that each difference from what the code and the book say can be classified.

Size: the 107 observations of the check design table below in one run (the soft IOC 1, archiving 8, listing and details 12, retrieval 58, management 6, stored files 1, restart 4, deletion 7, PVAccess 10), one rehearsal of the three parts named in step 3, and one run of the series; the rehearsal took the four launches that the result of T1 names. A second run of the six observations M4 to M6 was added on 2026-12-17 by the decision of that day. A run that fails from the environment is run again once, alone.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | On a local appliance in a private network namespace (`scripts/ui-appliance.sh`) with a `softIocPVX` whose records have two aliases, run each path of the Scope through the management and retrieval calls and read back the responses, the stored files and the configuration | Local appliance of the build of the present commit, one soft IOC of an installed EPICS 7.0.10 environment with pvxs | Every observation of the check design table has run; its request, response and stored files are recorded; no path is replaced by a stub. A difference from the expected response is a finding of the study, not a failure of T1; an observation that could not be made leaves T1 Incomplete |
| T2 | Documents | Compare the Aliases section of `docs/book/src/operating.md` and the alias notes of `docs/book/src/scripting.md` with the table | Local | The book states what the table shows, or each difference is a row of its own |

###### Check design of T1

Fixture: one `softIocPVX` with calc records that count once a second and hold `HIGH`. `M7:ca0` has no alias. `M7:ca1`, `M7:ca2`, `M7:ca3` and `M7:pva1` each have the aliases `<name>:a` and `<name>:b`. "The three names" of a record are its real name and its two aliases. An expected response comes from the code, from the book or from the rules that the owner decided on 2026-12-17, as its row names. Every request, HTTP status and body is kept under `work/tmp/m7/<run>/obs/`, in files named by the ID. A wait is a poll of `getPVStatus` for the requested name with a bound of 300 seconds; reaching the bound is recorded for that row and the series goes on.

| ID | Count | Request | State it needs, and the step that sets it | Expected response | Source |
| --- | --- | --- | --- | --- | --- |
| S1 | 1 | `caget` and `pvxget` of the three names of `M7:ca2` and of `M7:pva1` | the soft IOC of the script, with the database of the study | each name answers; otherwise the series stops as Incomplete | the fixture |
| A1 | 1 | `archivePV?pv=M7:ca0` | S1 | `Being archived` after the wait | control |
| A2 | 1 | `archivePV?pv=M7:ca1` | S1 | archived as `M7:ca1` | `ArchivePVAction` |
| A3 | 1 | `archivePV?pv=M7:ca2:a` | S1 | archived as `M7:ca2`, with the alias `M7:ca2:a` | `ArchivePVState`, the `NAME` field; `operating.md`, Aliases |
| A4 | 1 | `archivePV?pv=M7:ca2:b` | A3 archived | no second PV; the alias `M7:ca2:b` is added to `M7:ca2` | `ArchivePVState.convertAliasToRealWorkflow` |
| A5 | 1 | `archivePV` by POST with `pv` `M7:ca3` and `alias` `M7:ca3:a` | S1 | archived as `M7:ca3`, with the alias `M7:ca3:a` | `ArchivePVAction`, `registerAliasesIfAny` |
| A6 | 3 | `addAlias`, `removeAlias`, then `addAlias` again, each with `pv=M7:ca3&aliasname=M7:ca3:b` | A5 archived | `status` `ok` each time; `getAllAliases` after each shows the alias present, absent, present | `AddAliasAction`, `RemoveAliasAction` |
| L1 | 1 | `getAllAliases` | A1 to A6 | exactly the four aliases of `M7:ca2` and `M7:ca3` and the two of `M7:pva1`, which P registers before, each with its real name; none of `M7:ca1` | `GetAllAliasesAction`; the appliance learns an alias only from a request |
| L2 | 1 | `getAllPVs?pv=M7:*` | A1 to A6 | the four real names and the four aliases | `scripting.md`, `getAllPVs` |
| L3 | 3 | `getPVStatus` for the three names of `M7:ca2` | A4 | `Being archived` for each, and each answer carries `M7:ca2` | `PVNames`; rule 1 |
| L4 | 3 | `getPVDetails` for the three names of `M7:ca2` | A4 | by the real name, the line of the aliases with both; by an alias, the line that names it as an alias, and the details of `M7:ca2` | `PVDetails` |
| L5 | 3 | `getPVTypeInfo` for the three names of `M7:ca2` | A4 | the type information of `M7:ca2` each time | `GetPVTypeInfo` |
| L6 | 1 | `getPVStatus?pv=M7:ca1:a` | A2 | not archived: the appliance does not know this alias | `scripting.md`, the aliases that the appliance has not discovered |
| R1 | 54 | `getData.<format>` for the nine formats (`json`, `raw`, `csv`, `txt`, `jplot`, `qw`, `mat`, `svg`, `flx`), the three names of `M7:ca2`, without a field and with `.HIGH`, over the time since A3 | A4, and 30 seconds of samples, waited for by the driver | without a field: HTTP 200 and the samples of `M7:ca2`, and the whole answer is the same for the three names, with the name `M7:ca2` where a format carries a name. With `.HIGH`: the whole answer for an alias equals the answer for `M7:ca2.HIGH` in the same format, its HTTP status included | `PVNames`, `DataRetrievalServlet`; `operating.md` says that retrieval works under both names; rules 1 and 2 |
| R2 | 3 | `getDataAtTime` by POST for each of the three names of `M7:ca2`, at the present time | as R1 | the value of `M7:ca2` under the key `M7:ca2` | `GetDataAtTime`; rule 1 |
| R3 | 1 | `getData.json?pv=M7:ca1:a` | A2 | HTTP 404, no type information for the name | `DataRetrievalServlet` |
| M1 | 2 | `pauseArchivingPV?pv=M7:ca2:b`, then `getPVStatus?pv=M7:ca2` | A4 | `ok`, then `Paused` | `PauseArchivingPV` |
| M2 | 2 | `resumeArchivingPV?pv=M7:ca2:a`, then `getPVStatus?pv=M7:ca2` | M1 | `ok`, then `Being archived` | `ResumeArchivingPV` |
| M3 | 2 | `changeArchivalParameters?pv=M7:ca2:b&samplingperiod=2`, then `getPVTypeInfo?pv=M7:ca2` and `getAllAliases` | M2 | `ok`; the sampling period of `M7:ca2` is 2; the four aliases are unchanged | `ChangeArchivalParamsAction` |
| M4 | 2 | in the added run: `pauseArchivingPV?pv=M7:ca2:a`, then `getPVStatus?pv=M7:ca2` | A3 archived, in a new run of S1 and A3 | the pause is confirmed for `M7:ca2`, then `Paused` | `PauseArchivingPV` |
| M5 | 2 | `resumeArchivingPV?pv=M7:ca2:a`, then `getPVStatus?pv=M7:ca2` after the wait | M4 | the resume is confirmed for `M7:ca2`, then `Being archived` | `ResumeArchivingPV` |
| M6 | 2 | `changeArchivalParameters?pv=M7:ca2:a&samplingperiod=2&samplingmethod=MONITOR`, then `getPVTypeInfo?pv=M7:ca2` and `getAllAliases` | M5 | the change is confirmed; the sampling period of `M7:ca2` is 2; the alias `M7:ca2:a` is unchanged | `ChangeArchivalParamsAction` |
| F1 | 1 | the list of the files under the stores of the run folder whose path holds `ca2` | R1 | files named from `M7:ca2` only, none from an alias | the data are kept under the real name (`operating.md`) |
| T1 | 4 | stop and start the appliance on the same run folder; then `getAllAliases`, `getPVStatus?pv=M7:ca2:a`, and `getData.json` for `M7:ca2:a` and `M7:ca2:b` over the time since A3 | M3 | the four aliases; `Being archived`; the samples from before and after the restart | `DefaultConfigService`, the `PVAliases` table read at startup |
| D1 | 3 | `pauseArchivingPV` and `deletePV?pv=M7:ca3`, then `getAllAliases` and the files of `ca3` | T1 | `ok`; the aliases of `M7:ca3` are gone, those of `M7:ca2` remain; the files of `M7:ca3` remain | `DeletePV` |
| D2 | 3 | `pauseArchivingPV` and `deletePV?pv=M7:ca2:a&deleteData=true`, then `getAllAliases` and the files of `ca2` | D1 | `ok`; `M7:ca2` is deleted and no alias remains; its files are gone | `DeletePV`, an alias is changed to the real name |
| D3 | 1 | `getData.json?pv=M7:ca2:b` | D2 | HTTP 404 | `DataRetrievalServlet` |
| P1 | 1 | `archivePV?pv=pva://M7:pva1:a` | S1 | archived as `M7:pva1`, with the alias `M7:pva1:a`, as A3 for Channel Access | rule 3 |
| P2 | 4 | `getAllAliases`, and `getPVStatus` for the three names of `M7:pva1` | P1 | the alias `M7:pva1:a` with the real name `M7:pva1`; `Being archived` for `M7:pva1` and `M7:pva1:a`, each answer carrying `M7:pva1`; not archived for `M7:pva1:b`, which the appliance does not know yet | rules 1 and 3; L6 |
| P3 | 1 | `addAlias?pv=M7:pva1&aliasname=M7:pva1:b` | P2 | `status` `ok` | `AddAliasAction`; rule 3 |
| P4 | 3 | `getData.json` for the three names of `M7:pva1` | P3, and 30 seconds of samples | HTTP 200 and the same whole answer for the three names, with the name `M7:pva1` | rules 1 and 3 |
| P5 | 1 | `pauseArchivingPV` and `deletePV` for `M7:pva1:b` with `deleteData=true`, then `getAllAliases` | P4 | `ok`; `M7:pva1` is deleted and no alias of it remains | `DeletePV`; rule 3 |

107 observations in 29 rows, and the six of M4 to M6, added on 2026-12-17 for a run of their own. The order is S, A, L, R, M, F, T, D. The rows of P are spread over it: P1 runs with A, P2 and P3 before L, P4 with R, so that the restart also passes over the PVAccess PV, and P5 last, after D.

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-17 19:19 to 19:26 UTC | Local appliance of build aa-20261217-d414f107 with Tomcat 9.0.124, `softIocPVX` of EPICS 7.0.10 | Pass | the driver (SHA-256 557942b914f73a5b) and the fixture (075875e54c0f8fec) on commit e0de21ea: the 107 observations ran, none could not be made, and the appliance restarted in the namespace (`work/tmp/m7/full/`, not tracked). As expected: A1 to A3, A5, A6, L1 without `M7:ca2:b`, L2, L4 and L5 for the real name and the first alias, L6, R3, F1, the restart with the aliases and the samples from before it, D1 to D3, P1, P3 and P5, P2 and P4 apart from the name of difference 2, and the answers for `.HIGH`, equal for the real name and the alias in every format but `qw`, whose answer carries the name of the request. Difference 1 (row M41): after A4 the alias `M7:ca2:b` is in no listing and its status stays `Initial sampling`; every request by it fails, also after the restart (HTTP 404 for the details, the type information and the data, `Unable to pause`, an empty `getDataAtTime`). Difference 2 (row M42): `getPVStatus`, `getData` as `json`, `txt`, `jplot`, `qw` and `mat`, and `getDataAtTime` carry the name of the request, for Channel Access and PVAccess; `raw`, `csv`, `svg` and `flx` carry no name and are equal. Not observed: a resume and a change of the archive parameters through a registered alias, because M1 and M3 used `M7:ca2:b`, so nothing was paused for M2 to resume. A pause through a registered alias was seen before D2. The added run of 2026-12-17 21:52 to 21:58 UTC observed them, with the driver at SHA-256 868d07d2b40e9791 and the same fixture and build: M4, the pause through `M7:ca2:a` was confirmed for `M7:ca2` and its status was `Paused`; M5, the resume was confirmed and the status was `Being archived`; M6, the change was confirmed, the sampling period of `M7:ca2` was 2.0 and the alias was unchanged. Each as expected (`work/tmp/m7/supplement/`, not tracked). Note: `.HIGH` answers no data for the real name either. Before the run, four launches: two that reached no observation (the launcher passed its arguments to the EPICS setup; a Tomcat path that was not usable), a rehearsal that showed the wrapper, the alias request and the restart and found the retrieval address unescaped in the driver, and a rehearsal of the corrected driver with every kind of call (`work/tmp/m7/rehearsal-3/`, `rehearsal-4/`) |
| T2 | 2026-12-17 21:16 UTC | Local | Pass | the Aliases section of `operating.md` and the alias notes of `scripting.md` read against the results of T1: the book states the archiving under the real name, the `PVAliases` table, retrieval and management under both names, the alias names in `getAllPVs`, and that the appliance does not resolve an alias it has not discovered, each as observed. It does not state the two differences, which are rows M41 and M42 |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-18 00:39 UTC, after the push, with `git fetch` and `git rev-parse HEAD @{upstream}`: de46127c (the study, its results and the rows M41 and M42). No file under `src/main` and no page of the book changed. T1 and T2 passed. The defect and the documentation gap are issues #105 and #106, created under Issue authority on 2026-12-18. Issue #93 observed CLOSED on 2026-12-18 01:23 UTC, after its body was synced to the study and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Verify the handling of several aliases of one record in storage, management and retrieval
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-18)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-18 01:23 UTC; `gh issue view 93` read #93 CLOSED at 2026-12-18T01:23:38Z after its body was synced to the study (section Study with the table of the paths, section Differences naming #105 and #106, every acceptance criterion checked with its result, PVAccess named as added) and one closing comment was posted under Issue authority: title Verify the handling of several aliases of one record in storage, management and retrieval, label enhancement, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-18T01:23:38Z

#### M8 - Verify the proxy to an external Archiver Appliance

Origin: 2aecc361 / M8
Identity History: none
GitHub Issue: #65 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/65)
Status: Complete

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
- Decision Date: 2026-12-18. The owner directed the plan, the test plan, the test and its run in one request. The test is an integration test of the repository (tag `integration`), run by `scripts/release-verification/run-integration.sh` in a private network namespace; the default suite does not run it.
- Decision Date: 2026-12-18. The appliances of the test run the shipped config service (`TomcatSetup.withProductionConfig()`). With `ConfigServiceForTests`, the default of `TomcatSetup`, the appliance does not find by name a PV archived while it runs, so the name match through the proxy cannot be judged; the owner directed that this is recorded as a defect of its own, M43 (issue #107), and is not repaired in this row.
- Decision Date: 2026-12-18. The test also asks for a range whose last hour holds no sample. `DataRetrievalServlet.checkIfPVisServedByExternalServer` reads only the last hour of the requested range to learn the type of the PV, so such a range may answer HTTP 404 although the external appliance holds data in it. A defect found there is recorded as a row of its own and is not repaired in this row.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-18, the two steps, the check design table and the size, in the owner's request for the plan, the test plan, the test and its run
Implementation Authorization: 2026-12-18, for the test and the checks T1 to T3 in the same request; each commit, push and issue change runs under its own delegation trigger
Superseded Plan Artifacts: the draft of 2026-10-12, whose two steps this plan keeps and makes concrete

1. Add `src/test/org/epics/archiverappliance/retrieval/ExternalArchiverProxyTest.java`, tagged `integration` and `localEpics`, from the check design table below: two appliances from `TomcatSetup.setUpFailoverWithWebApps` with `withProductionConfig()` (dest on port 17665, other on 17669), the shipped IOC fixture `UnitTestPVs.db` through `SIOCSetup`, every call through the HTTP interfaces of the two appliances. Closed by T1.
2. Show that the test can fail: on a clone of the tree whose proxy of `getData` never asks an external server, the data checks fail and the others pass. Closed by T2.

No file under `src/main` and no page of the book changes in this row.

##### Test Plan

Purpose of T1 and T2, stated on 2026-12-18 before they run: to show on the real appliances whether a PV that only an external Archiver Appliance archives is served through this appliance, for data, name match and value at a time, until the server is removed.

Size: one test class with the nine checks of the table in one run (T1), one run of it on one broken clone (T2), `./mvnw -B -ntp clean verify` once (T3), and the workflows of the pushed commit (T4). A run that fails from the environment is run again once, alone.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | `ExternalArchiverProxyTest` through `scripts/release-verification/run-integration.sh` | JDK 21, Tomcat 9.0.124, `softIocPVX` of EPICS 7.0.10 | Each check of the table answers as its row states; a check of X5 that does not is a finding of the study recorded as its own row |
| T2 | Integration | T1 on a clone of the tree where `checkIfPVisServedByExternalServer` asks no external server | as T1 | X2 and X5 fail for want of data; X3, X4 and X6 to X8 pass |
| T3 | System | `./mvnw -B -ntp clean verify` on the changed tree | JDK 21, Linux | It passes, and the new test is compiled and left out of the default suite |
| T4 | System | the Maven workflow of the pushed commit | GitHub Actions | Every job passes |

###### Check design of T1

`P` is `UnitTestNoNamingConvention:sine` of the shipped fixture, archived on other only. `t0` is the time before P is archived and `t1` a time at least 20 seconds after other reports it `Being archived`. `D` is `http://localhost:17665` and `O` is `http://localhost:17669`; the address that dest registers is `O/retrieval`, the `data_retrieval_url` of other. Expected values come from the completion criteria of this row and from the section Two appliances for critical PVs of `docs/book/src/redundancy.md`; the answer of other to the same request is the expected answer of dest.

| ID | Request | State it needs, and the step that sets it | Expected response | Source |
| --- | --- | --- | --- | --- |
| X0 | `D/retrieval/data/getData.json` for P over `t0` to `t1` | P archived on other, nothing registered on dest | HTTP 404: dest does not know P | control; `DataRetrievalServlet` |
| X1 | `D/mgmt/bpl/addExternalArchiverServer` with `O/retrieval` and `ARCHAPPL_PBRAW`, then `addExternalArchiverServerArchives` with `pbraw`, then `getExternalArchiverServers` | X0 | `Connected` `ok` from both calls, and the listing holds `O/retrieval` | `redundancy.md` |
| X2 | `getData.json` for P over `t0` to `t1` from D and from O | X1 | HTTP 200 from D, and the events of D equal those of O | criteria; `redundancy.md` |
| X3 | `retrieval/bpl/getMatchingPVs?pv=UnitTestNoNamingConvention:*` from O and from D | X1 | P is in the answer of O and in the answer of D | criteria; `GetMatchingPVs` |
| X4 | `getDataAtTime` by POST with `includeProxies=true` for P at `t1` from D and from O | X1 | the value and the time of D equal those of O | criteria; `GetDataAtTime`; `docs/book/src/retrieval.md` |
| X5 | `getData.json` for P over `t0` to `t1` plus two hours, from D and from O | X1 | HTTP 200 from D, and the events of D equal those of O | `redundancy.md`, the same range is fetched; the decision of 2026-12-18 |
| X6 | `getData.json` for `M8:noSuchPV` from D | X1 | HTTP 404 | criteria |
| X7 | `D/mgmt/bpl/removeExternalArchiverServer` with `O/retrieval` and `pbraw`, then `getExternalArchiverServers` | X2 to X6 | the call answers, and the listing does not hold `O/retrieval` | criteria |
| X8 | `getData.json` for P over `t0` to `t1` and `getMatchingPVs` from D | X7 | HTTP 404, and P is not in the match | criteria |

Corrections of the table after its first runs, each with its reason:

- X4, the request. Original: `getDataAtTime` by POST for P at `t1`. New: the same with `includeProxies=true`. `docs/book/src/retrieval.md` states that `getDataAtTime` asks the external servers only with `includeProxies=true`, whose default is false; the first run omitted it and dest answered no value. The expected response is unchanged.
- X3, the request. Original: the name match from D only. New: from O and from D. The answer of O is the expected answer of D, as for the other checks, and an empty answer of O now fails the check by its own message.
- The environment of T1 and T2: the shipped config service, by the decision of 2026-12-18 above.

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-18 08:57 to 09:01 UTC | JDK 21, Tomcat 9.0.124, `softIocPVX` of EPICS 7.0.10, the WARs of 6d7c1234, the shipped config service, a private network namespace | Passed: X0 to X8 passed, `Tests run: 1, Failures: 0`. A PV that only the external appliance archives is served through dest for data, name match and value at a time, also over a range whose last hour holds no sample, and no longer after the removal. Four earlier runs of the same day led to the corrections of the table: about 05:46 UTC, X3 and X4 failed (X4 for want of `includeProxies=true`, an error of the test); 05:47 to 05:51 UTC, X3 failed and other itself answered `[]` to the name match; 08:36 to 08:40 UTC with `ConfigServiceForTests`, `getAllPVs` of other listed P and every form of its name match answered `[]`; 08:49 to 08:53 UTC with the shipped config service, every form answered P and X0 to X8 passed | `work/tmp/m8/t1-final/` and, for the earlier runs, `t1/`, `t1b/`, `t1c/`, `t1d/` beside it (not tracked); SHA-256 of the test file begins 41bff419a824 |
| T2 | 2026-12-18 09:01 to 09:05 UTC | as T1, on a clone of 6d7c1234 whose `checkIfPVisServedByExternalServer` reads `if (false && index.equals("pbraw"))`, with WARs built from the clone | Passed as predicted: X2 and X5 failed with HTTP 404 from dest, and X0, X1, X3, X4 and X6 to X8 passed. The `retrieval.war` that dest ran has the SHA-256 of the WAR built from the clone. X0, X1, X3, X4 and X6 to X8 have no mutation of their own and are unproven by this run | `work/tmp/m8/t2/` (not tracked) |
| T3 | 2026-12-18 09:05 to 09:22 UTC | JDK 21, Linux | Passed: `BUILD SUCCESS`, `Tests run: 4449, Failures: 0, Errors: 0, Skipped: 2`; `ExternalArchiverProxyTest` is compiled and not run | `work/tmp/m8/t3/verify.log` (not tracked) |
| T4 | 2026-12-18 17:33 UTC | GitHub Actions | Passed: the jobs JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10 concluded success, each with `BUILD SUCCESS` and `Tests run: 4449, Failures: 0, Errors: 0, Skipped: 2`. The log of the run does not name `ExternalArchiverProxyTest`: the workflow runs no integration test, so T1 and T2 remain the evidence for the checks of the table | commit 0f2be395: Maven run 50345739237. Recheck: `gh run view 50345739237 --json jobs` for the conclusion of each job, and `gh run view 50345739237 --log` for the test counts and the test classes that ran |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-18 20:03 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: 0f2be395 (the test and this register) and 04029261 (the result of T4 in this register). T1 to T4 passed. The proxy works as the completion criteria describe; the defect that T1 found in the test config service is the Backlog row M43 (issue #107). Issue #65 observed CLOSED on 2026-12-18 18:17 UTC, after its body was synced to the shipped state and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: The proxy to an external Archiver Appliance is not tested
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-18)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-18 20:03 UTC; `gh issue view 65` read #65 CLOSED at 2026-12-18T18:17:46Z after its body was synced to the shipped state (the present state of the proxy, section Change naming 0f2be395, section Result with the table of the nine checks, every acceptance criterion checked with its result, #107 named for the test config service) and one closing comment was posted under Issue authority: title The proxy to an external Archiver Appliance is not tested, label enhancement, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-18T18:17:46Z; earlier record: 2026-10-28 00:36 PDT; `gh issue list` read #65 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:38Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M9 - Mail delivery for the alert checks

Origin: 2aecc361 / M9
Identity History: none
GitHub Issue: #64 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/64)
Status: Complete

##### Summary

The three alert scripts (checkConnectedPVs.py, checkTypeChangedPVs.py, storageSizeCheck.py) send their alerts by mail through the emailHandler.py helper. On 2026-10-04 the owner made them on-demand checks in M37 (previous document, commit bfb0dc71) that report by stdout and exit status and send no mail, and moved emailHandler.py and mail delivery here. Today the helper reads its JSON configuration (named by `ARCHAPPL_NAGIOS_EMAIL_CONFIG`, default `/arch/tools/config/archappl_email_config`) at import, before the calling script parses its arguments; opens its SMTP connection without a timeout; and names only the first recipient in the To header while sending to all.

##### Scope

Provide mail delivery for the alert checks as an option on top of their stdout and exit-status contract: configuration read after argument parsing, a per-connection timeout, credentials kept off the command line, and a defined failure status. The three checks gain the option; without it each check answers as before.

Out of scope: what the alert checks report and their exit status without the option (M37 (previous document, commit bfb0dc71)); a mail for a check that prints no alert.

##### Completion Criteria

- Mail delivery has a defined configuration, timeout and failure contract and is verified by sending through a real SMTP endpoint; a configuration or SMTP failure is reported and reflected in the exit status.
- Every recipient is named in the `To` header and receives the mail.
- The SMTP login is read from a netrc file and appears on no command line.
- Without the mail option each of the three checks answers as before.
- The scripting page documents the mail option, and `emailHandler.py` is removed.

##### Dependencies And Decisions

- Origin: split from M37 (previous document, commit bfb0dc71) by the owner on 2026-10-04; unassigned until the owner assigns it.
- M37 (previous document, commit bfb0dc71): the alert checks and their stdout and exit-status contract come from M37 (previous document, commit bfb0dc71).
- Decision carried from M37 (previous document, commit bfb0dc71) (Decision Date 2026-10-04): emailHandler.py reads its configuration after the calling script has parsed its arguments.
- Decision Date: 2026-11-02 (D5). This row is part of release Ghost.
- Decision Date: 2026-12-18. Mail is sent by `curl` through its SMTP support from the Bash checks, and `docs/book/src/samples/emailHandler.py` is removed. The decision of 2026-10-04 above then holds for the configuration of the mail in the Bash checks.
- Decision Date: 2026-12-18. A command option of each check enables mail; without the option no mail is sent.
- Decision Date: 2026-12-18. The SMTP login is kept in a netrc file that only its owner can read.
- Decision Date: 2026-12-18. The scripting page documents the mail option, as the issue asks; the completion criteria name it.
- Decision Date: 2026-12-18. The case `storageSizeCheck-alert` of the real-appliance runner, which failed in T5 and fails the same way on the code before the change, is the Backlog row M44 and is not repaired in this row; T5 closes on the other five cases.
- Decision Date: 2026-12-18. A case with the login given after STARTTLS is added to T3; a run against a mail server other than the receiver of the tests is not required: the loopback receiver of the tests, which a check reaches by SMTP over TCP, is the real SMTP endpoint that the completion criteria name.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-18, the five points below, the four steps and the size of the test plan, in the owner's answer to the draft
Implementation Authorization: 2026-12-18, for the four steps and the checks T1 to T5 in the same answer; each commit, push and issue change runs under its own delegation trigger
Superseded Plan Artifacts: the two steps recorded with the row, which this plan makes concrete after the decisions of 2026-12-18

Accepted with the plan on 2026-12-18:

- The option is `--mail FILE`. FILE is a JSON object: `from` (one address), `to` (an array of at least one address), `url` (`smtp://host[:port]` or `smtps://host[:port]`), `starttls` (optional boolean; true requires TLS on an `smtp://` connection), `netrc_file` (optional path of the login). `ARCHAPPL_NAGIOS_EMAIL_CONFIG` is no longer read.
- A mail is sent when the check prints an alert, also when it then exits 3. Its body is the alert text of stdout and its subject is the first line of that text. A check without an alert opens no SMTP connection.
- No new exit status. A FILE that cannot be read, is not such an object, or names a `netrc_file` that others can read is refused with exit 2 before any request. A mail that cannot be sent is reported on stderr and the check exits 3; the alert is still printed on stdout.
- The SMTP transfer is limited by the `--timeout` of the check.
- The tests are new cases in the three existing files `src/test/pythontests/test_check_connected_pvs_bash.py`, `test_check_type_changed_pvs_bash.py` and `test_storage_size_check_bash.py`, and the SMTP receiver is the `MailSink` of `src/test/pythontests/verify_bash_samples.py`, extended to record the envelope, to demand a login, to stay silent and to offer STARTTLS with a certificate made for the test. No new Python file is added.

1. `docs/book/src/samples/archiverClient.bash`: one function that reads and validates FILE, and one that builds the message (`From`, `To` with every recipient, `Subject`, `Date`, plain text in UTF-8) and sends it with one `curl` call (`--mail-from`, one `--mail-rcpt` for each recipient, `--netrc-file`, `--max-time`, `--ssl-reqd` when asked, no curl configuration file). Closed by T1 to T3.
2. `checkConnectedPVs.bash`, `checkTypeChangedPVs.bash` and `storageSizeCheck.bash` of the same folder: the option `--mail FILE`, read after the arguments are parsed and before the request, in the usage text and the header comment, and the mail of the alert. Closed by T1, T2 and T4.
3. Remove `docs/book/src/samples/emailHandler.py` with `git rm`. `verify_bash_samples.py` reads the helper of the original scripts from git at `d1cd363c`, not from the tree. Closed by T5.
4. `docs/book/src/scripting.md`: the section Run the alert checks states the option, the keys of FILE, the netrc file and the exit status, in place of "They send no mail"; the section Other sample scripts no longer names `emailHandler.py`; the exit status table keeps its rows. `TESTING.md` names the mail cases beside the client boundary tests. Closed by T6.

##### Test Plan

Size: about twelve new test cases in the three existing test files, and one more for the login after STARTTLS by the decision of 2026-12-18, run once with the whole set of `test_*_bash.py` (T1 to T4); one run of T1 on a scratch change (T4); one run of the real-appliance runner for the three alert checks (T5); the book build and the workflows of the pushed commit (T6). A run that fails from the environment is run again once, alone. The Maven workflow does not run the Python tests, so T1 to T5 are the evidence for the mail.

Each check runs the shipped script as a subprocess; only the HTTP server of the appliance and the SMTP receiver are stand-ins, both on loopback TCP.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Client boundary | Each of the three checks with `--mail FILE` and an alert, against the loopback SMTP receiver with two recipients; each check with `--mail FILE` and no alert; each check without the option | Bash, `curl`, `jq`; loopback HTTP and SMTP | One mail for an alert: both recipients in the envelope and in `To`, `From` and `Subject` as configured, the body equal to stdout, exit 1; no SMTP connection without an alert; without the option the output and exit status of the existing cases |
| T2 | Client boundary | A check with an alert against a refused port and against a receiver that accepts and never answers; a check with a FILE that is missing, is not JSON, has an empty `to`, or names a `netrc_file` that others can read | as T1 | Exit 3 within the timeout with the reason on stderr and the alert on stdout; exit 2 with the reason on stderr and no HTTP request for each bad FILE |
| T3 | Client boundary | A check with an alert against a receiver that demands a login, with the login in a netrc file, while the command lines of the child processes are read during the transfer; the same through STARTTLS with `starttls` true, and against a receiver without STARTTLS | as T1; a certificate made for the test | The receiver gets the login of the netrc file and the mail; no command line holds the password; with `starttls` true the mail arrives over TLS, and without STARTTLS on the receiver the check exits 3 and sends nothing |
| T4 | Static and regression | `bash -n` and `shellcheck -x` on every file of `docs/book/src/samples`; `python3 -m unittest discover -s src/test/pythontests -p 'test_*_bash.py'`; T1 once more on a scratch change that names only the first recipient in `To` | Bash, ShellCheck, Python 3 | No finding; every test passes; on the scratch change the `To` assertion of T1 fails |
| T5 | System | `verify_bash_samples.py` with `--script` for the three alert checks on the local appliance, after `emailHandler.py` is removed from the tree | JDK 21, Tomcat 9.0.124, `softIocPVX` | Every case passes as before the change |
| T6 | System | The book build with its link check, and the workflows of the pushed commit | mdBook; GitHub Actions | The book builds, its links resolve, and every job passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-19 01:50 to 01:52 UTC | Bash 5.2.37, `curl` 8.14.1, `jq` 1.7, Python 3.13.5, OpenSSL 3.5.10; loopback HTTP and SMTP | Passed. For an alert each of the three checks sent one mail whose envelope and `To` header name both recipients, with `From` as configured, the first line of the alert as `Subject` and the body equal to stdout, and exited 1; `checkConnectedPVs.bash` also mailed the alert of a check that then exits 3. Without an alert each check exited 0 and the receiver saw no connection. The cases without the option passed as before; the usage line asserted by two of them now names `[--mail FILE]`, and the exit status line asserted by the third names the mail file and the mail not sent | The cases `test_mail_carries_the_alert_to_every_recipient`, `test_mail_without_an_alert_opens_no_smtp_connection` and `test_mail_is_sent_with_the_alert_of_an_incomplete_check` of `src/test/pythontests/test_check_connected_pvs_bash.py`, `test_check_type_changed_pvs_bash.py` and `test_storage_size_check_bash.py`. Recheck: `python3 -m unittest discover -s src/test/pythontests -p 'test_*_bash.py'` |
| T2 | 2026-12-19 01:50 to 01:52 UTC | as T1 | Passed. Against a refused port the check exited 3 with `error: mail failed` on stderr and the alert on stdout; against a receiver that accepts and never answers, with `--timeout 1`, it exited 3 in less than 5 seconds with `error: mail timed out after 1 seconds` and the alert on stdout. Twelve bad FILE cases each exited 2 with a reason on stderr, no stdout and no HTTP request: a missing file, a folder, a text that is not JSON, an empty `to`, a `to` with an entry that is no address, a `to` that is no array, a `from` with a line break, an `http://` URL, a `starttls` that is no boolean, a `netrc_file` of mode 644, one of mode 660 and one that is missing | `test_mail_that_cannot_be_sent_exits_3_within_the_timeout_and_prints_the_alert` and `test_invalid_mail_file_exits_2_before_any_request` of `test_check_type_changed_pvs_bash.py`. Recheck: as T1 |
| T3 | 2026-12-19 01:50 to 01:52 UTC | as T1; a certificate for 127.0.0.1 made by `openssl req -x509` and given to `curl` through `CURL_CA_BUNDLE` | Passed. A receiver that refuses `MAIL` before `AUTH PLAIN` got the login of the netrc file and one mail; the command lines of the processes that named the SMTP URL were read from `/proc` every 20 ms during a transfer held for one second, the `curl` call was among them, and none held the password. Without the netrc file the same receiver got no login and no mail, and the check exited 3. With `starttls` true the mail arrived on a connection that the receiver had upgraded to TLS; against a receiver without STARTTLS the check exited 3 after one connection and no mail. A receiver that offers and takes a login only after STARTTLS got the login of the netrc file on the upgraded connection and one mail; without `starttls` in FILE it got no login and no mail, and the check exited 3. Not verified: `smtps://`, and a mail server other than the receiver of the tests | `test_login_comes_from_the_netrc_file_and_appears_on_no_command_line`, `test_login_refused_without_the_netrc_file_exits_3`, `test_starttls_is_required_when_the_mail_file_asks_for_it` and `test_login_is_given_on_the_connection_upgraded_by_starttls` of `test_check_type_changed_pvs_bash.py`. Recheck: as T1 |
| T4 | 2026-12-18 21:24 and 2026-12-19 01:50 to 01:52 UTC | Bash 5.2.37, ShellCheck 0.10.0, Python 3.13.5 | Passed. `bash -n` and `shellcheck -x` reported nothing for the eleven Bash files of `docs/book/src/samples`. `Ran 125 tests`, `OK`, and the run printed no warning. On a copy of the samples and the tests whose `To` header named only the first recipient, the three test files ran 30 tests with 5 failures, each the `From`, `To` and `Subject` assertion of a case that checks a delivered mail; the other 25 passed | Recheck: the two commands of the section Bash sample scripts of `TESTING.md`; for the scratch change, `"To: ${ARC_MAIL_TO[0]}"` in place of `"To: $recipients"` in `arc_mail_send` |
| T5 | 2026-12-18 21:25 to 21:33 UTC | JDK 21, Tomcat 9.0.124, `softIocPVX` of EPICS 7.0.10, the WARs of 6d7c1234, ports moved with `--port-base` and `--ca-port` | Passed for five of the six cases; the sixth is M44 by the decision of 2026-12-18. With `emailHandler.py` removed from the tree, the runner read the helper of the originals from git and five cases passed: `checkTypeChangedPVs-empty`, `checkConnectedPVs-quiet`, `checkConnectedPVs-alert`, `checkTypeChangedPVs-changed` and `storageSizeCheck-quiet`. `storageSizeCheck-alert` failed with `matches neither the mail nor the readback within rounding`, and again in the one run alone that the plan allows. The same case failed the same way on a clone of a6d3567b, the code before the change. In each of the three runs the estimate of the server for one PV moved by more than the 0.5 % that the runner allows between the mail of the original, the stdout of the replacement and the report read after it: 7.99, 7.82 and 7.78 GB/year; 8.80, 9.13 and 9.02; 9.60, 9.11 and 8.96. Each run ended with the launcher at exit 143, the IOC at exit 0 and no owned JVM left | Recheck: `python3 src/test/pythontests/verify_bash_samples.py <new folder> --script checkConnectedPVs --script checkTypeChangedPVs --script storageSizeCheck`, as the section Bash sample scripts of `TESTING.md` describes |
| T6 | 2026-12-19 02:20 to 02:45 UTC | GitHub Actions; mdBook 0.5.4 in the image that the Pages workflow pins | Passed. The Pages workflow built the book, its step Check book links printed `checked 1369 links in 23 pages, 0 fail`, and the jobs Build the mdBook site and Deploy to GitHub Pages concluded success. In the Maven workflow the jobs JDK 21, Rocky Linux 8.10, Debian 13 and JDK 25 (informational) concluded success, each with `BUILD SUCCESS` and `Tests run: 4449, Failures: 0, Errors: 0, Skipped: 2`; the workflow runs no Python test, so T1 to T5 remain the evidence for the mail | commit ead53271: Pages run 50430960284 and Maven run 50430960366. Recheck: `gh run view <run-id> --json jobs` for the conclusion of each job and step, `gh run view 50430960366 --log` for the test counts, and `gh api repos/jeonghanlee/epicsarchiverap-maven/actions/jobs/155604039250/logs` for the line of the link check |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-19 05:03 UTC with `git fetch` and `git rev-parse HEAD @{upstream}`: ead53271 (the option, the removal of `emailHandler.py`, the tests, the book and this register) and ccfa2b28 (the result of T6 in this register). T1 to T4 and T6 passed. T5 passed for five of its six cases; the sixth, `storageSizeCheck-alert`, is the Backlog row M44 by the decision of 2026-12-18. Not verified, as T3 records: an `smtps://` URL, and a mail server other than the receiver of the tests. Issue #64 observed CLOSED on 2026-12-19 05:03 UTC, after its body was synced to the shipped state and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Mail delivery for the alert checks
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-19)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-19 05:03 UTC; `gh issue view 64` read #64 CLOSED at 2026-12-19T05:02:58Z, and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/64 --jq .state_reason` read `completed`, after its body was synced to the shipped state (the option and the removal of the helper, section Change naming ead53271, section Result with the table of the eleven checks and what was not verified, every acceptance criterion checked with its result, the case `storageSizeCheck-alert` of the runner named as out of scope) and one closing comment was posted under Issue authority: title Mail delivery for the alert checks, label enhancement, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-19T05:02:58Z; earlier record: 2026-10-28 00:36 PDT; `gh issue list` read #64 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:36Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M10 - Show each selected signal in its own small canvas in a grid

Origin: 2aecc361 / M10
Identity History: none
GitHub Issue: #79 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/79)
Status: Complete

##### Summary

The Trend of the Analyzer draws the selected signals overlaid in one plot, with one value axis for each unit; the option Split by unit stacks one panel for each unit, so signals of the same unit still overlay. A person who monitors several signals at once cannot see how each one progresses without the others in the way. This row adds an option that draws each selected signal in a small canvas of its own, in a grid (the owner's example is nine signals in three rows of three), over the same time range, beside the overlaid plot. It was asked for on 2026-11-07 (D6) and stands after the last phase of the Analyzer; the plan is a draft for the plan review.

##### Scope

- A third choice of the Split option of the Trend: None (the present overlaid view and the default), By unit (the present Split by unit) or By signal (the grid). The address parameter `split` carries it with the new value `signal`, declared in `docs/analyzer-address.openapi.json` and written and read as its other values are.
- In the grid, one small canvas for each selected signal on the reusable canvas of `design-chart-canvas.md`, with its own value axis, its display name and unit, and the settings the signal already has (width, dash, gap, decimals); the time range, hover, cursors and navigation follow the common range of the page. The fill between two signals is not drawn in the grid, because the two signals are in different canvases.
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
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M20), which settles the release that D6 left open.
- Decision Date: 2026-12-19. The option is the value `signal` of the address parameter `split`, beside `none` and `unit`, and no new parameter is added: the address already has a parameter `grid` for the grid lines, and one parameter keeps the split by unit and the split by signal from being chosen together. In the Options tab the check box Split by unit becomes a choice of None, By unit and By signal.
- Decision Date: 2026-12-19. The grid has no limit of canvases. It has as many columns as fit, three at most, and one at least; more signals add rows and the page scrolls down.
- Decision Date: 2026-12-19. Each canvas has the automatic value range of its own signal. A range fixed for a unit holds for every canvas of that unit.
- Decision Date: 2026-12-19. A navigation gesture on one canvas moves the time range of every canvas, also while the gesture runs; the completed gesture retrieves once.
- Decision Date: 2026-12-19. The lines of a Trend tool (slow trend, limits, threshold) are drawn in the grid on the canvas of their signal only: a canvas tells the overlay the names of its signals, which adds `names` to the overlay contract of `docs/design-chart-canvas.md`. Before the change a run of `grid` on the WARs of the tree drew the slow trend of `SR:RF:CAV1:POWER` on the canvas of `SR:RF:CAV2:POWER` as well.
- Decision Date: 2026-12-19. The bundle of `docs/analyzer-mockup` is not rebuilt in this row; that is the Backlog row M45. No webpack was found on the machine of the work, and the bundle already differed from its sources at commit 254c3a59, before this row.
- Consequence of the third decision, read from `chart/gestures.js` (the ranges are kept by unit): a value range dragged or boxed on one canvas is the range of its unit and so of every canvas of that unit, and the address needs no new range parameter. T2 ran the drag along an axis; the box was not run.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-19, the four steps and the size of the test plan, in the owner's answer to the reviewed draft; revised on 2026-12-19, in the owner's answer to the report of the implementation, by the two decisions of that date on the Trend tools and on the mockup
Implementation Authorization: 2026-12-19, for the four steps and the checks T1 to T5 in the same answer, and for the revised plan in the owner's answer of the same date to the report of the implementation; each commit, push and issue change runs under its own delegation trigger
Superseded Plan Artifacts: the four steps recorded with the row, which this plan makes concrete after the decisions of 2026-12-19

The plan below follows the decisions of 2026-12-19. Its two layout numbers are computed from `viewer.css` and `chart/draw.js` and are not measured: a drawing is at least 320 px wide, and the Trend is about 1048 px wide in a window of 1440 px with the settings beside it and about 672 px in a window of 720 px, which gives three and two columns; T2 measures them.

1. `staticcontent/js/aa/chart/state.js`, `widget.js` and `draw.js`: the choice `signal` of `split`. `draw.js` makes one panel for each drawn signal, in the order of the signals, with the value scale of that signal alone unless the unit has a fixed range; every panel has the same width and margins, the caption of its signal (display name and unit) and its own time labels; the columns are the least of three and the number of 320 px drawings that fit the host. The legend, the cursor table and the range strip stay one for the chart. `staticcontent/css/chart.css` lays the panels out in the columns. A canvas carries the names of the signals of its panel for the overlay, and `retrieval/staticcontent/viewer/trend-tools.js` draws the lines of a Trend tool on the canvas of its signal only. Closed by T1, T2 and T4.
2. `retrieval/staticcontent/viewer/viewer.js`: the choice None, By unit, By signal in the Options tab in place of the check box Split by unit. The SVG export keeps the canvases one under another, as it does for the split by unit. `docs/analyzer-address.openapi.json`: the value `signal` in the enum of `split`. Closed by T2 and T3.
3. `scripts/ui-contracts/regress/m2/t1-driver.cjs`: its two steps that check and clear the check box Split by unit choose By unit and None in the new control; its checks are unchanged. A new run `grid` of `scripts/ui-contracts/regress/run-regress.sh`, of the kind `legacy`: a folder `scripts/ui-contracts/regress/grid` with a driver in Node with playwright-core and a command script, as the folder `m2` has them, one more line in the list of runs of the runner with the result line the run is expected to print, and the row of the run and the number of runs in `scripts/ui-contracts/regress/README.md`. The function `validate` of `m2/t4-driver.cjs`, which checks a written address against the declaration, moves to a module that this driver and the new driver both read. The count of the runs in `scripts/ui-contracts/README.md`. Closed by T2 to T4.
4. `docs/book/src/retrieval.md` (the row of the Options tab, the table of the address, and what the grid does with the value ranges and the fill), the section Analyzer of `mgmt/staticcontent/help.html`, `docs/design-chart-canvas.md` and the option line of `docs/design-analyzer.md`. Closed by T5.

##### Test Plan

Size: about four new Node cases for the address (T1); one new browser driver of about 25 checks, run once on the packaged Analyzer (T2 and T3); one run each of the regression runs `m2t3` and `m3step3t` (T4); the book build, the static checks, the default suite once and the workflows of the pushed commit (T5). A run that fails from the environment is run again once, alone.

The browser checks run the WARs built from the changed tree, which `WAR_SOURCE` of `scripts/ui-contracts/common.sh` names, on one appliance with a soft IOC of the shipped fixtures and drive Chromium with real mouse and keyboard input; nothing of the page is replaced.

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Module | New cases in `src/test/js/analyzer` on `chart/state.js`: an address with `split=signal` is read and written back, an unknown value of `split` gives the default, and the enum of `split` in `docs/analyzer-address.openapi.json` holds the three values; run with `bash scripts/ui-routine-checks.bash` | Node | Every case passes, with the cases that exist |
| T2 | Browser interaction | `bash scripts/ui-contracts/regress/run-regress.sh LABEL grid`, whose driver does this on the packaged Analyzer: select ten archived signals of the fixture, two of them of one unit with different magnitudes, and choose By signal; drive zoom, pan, the cursors, a pin, hide and remove on one canvas, and during a pan drag, before the mouse button is released, read the time labels of another canvas; drag a value range on the axis of one of the two signals of one unit, then clear it; count the requests; repeat the layout at 1440, 720 and 320 px; choose By unit and None again | JDK 21, Tomcat 9.0.124, Chromium; one appliance and a soft IOC with at least ten archived PVs | The run prints `match`. Ten canvases, each with one signal, its name and its unit, in three, two and one columns; the two signals of one unit have different automatic ranges, the dragged range holds for both, and clearing it returns both; a gesture on one canvas moves the time range of every canvas, the other canvases already during the drag, and a completed range change retrieves one batch; the two cursors show on every canvas and a pin on the canvas of its signal; the line of a Trend tool shows on the canvas of its signal only; a hidden or removed signal leaves the grid; changing the split retrieves nothing; no page-wide horizontal overflow; By unit and None draw as before |
| T3 | Browser address round trip | In the same run `grid`: copy the address of a grid view and reload it; open an address without `split` and one with an invalid value; check every written address with the function `validate` that step 3 of the plan moves out of `scripts/ui-contracts/regress/m2/t4-driver.cjs` | Same packaged Analyzer | The grid is restored with its settings; an address without `split` opens the overlaid view; an invalid value falls back to the default; every written address is valid against the declaration |
| T4 | Regression | `bash scripts/ui-contracts/regress/run-regress.sh LABEL m2t3 m3step3t` with the changed drivers, on the WARs built from the changed tree; `m3step3t` holds the Trend tools of the overlaid view | Same appliance setup | The three result lines of `m2t3` and the line of `m3step3t` that `scripts/ui-contracts/regress/README.md` names |
| T5 | Documents and suite | `sh scripts/build-book.sh`; `bash scripts/ui-static-checks.bash`; `./mvnw -B -ntp clean verify`; the workflows of the pushed commit | Docker; JDK 21; GitHub Actions | The book builds with its links; the checks and the suite pass; every job passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-19T10:02Z (2026-12-19 02:02 PST) | Node 24.16.0, Linux | Passed | `bash scripts/ui-routine-checks.bash`: `tests 260`, `pass 260`, `fail 0`; four of the cases are the new ones of `src/test/js/analyzer/split-address.test.mjs` |
| T2 | 2026-12-19T09:53Z (2026-12-19 01:53 PST) | JDK 21.0.13, Tomcat 9.0.124, Chromium headless shell 156.0.8078.4 driven by playwright-core 1.64.1, `softIocPVX` of pvxs 1.5.3 on EPICS 7.0.10, Linux; WARs `aa-20261219-254c3a59` built with `./mvnw -B -ntp clean package -DskipTests` from the changed tree at 2026-12-19T09:40Z (2026-12-19 01:40 PST), with `chart/draw.js`, `viewer.js` and `trend-tools.js` inside the retrieval WAR equal by SHA-256 to the files of the tree | Passed | `bash scripts/ui-contracts/regress/run-regress.sh LABEL grid`: `== grid exit 0 match`, `checks 32, failed 0, page errors 0`. Ten canvases, each captioned with its signal and unit; three columns at 1440 px, two at 720 px, one at 320 px, the page never wider than the window; `SR:RF:CAV1:POWER` and `SR:RF:CAV2:POWER` (kW) with different automatic ticks, one range dragged on the axis of the first held for both, and Undo returned both; during a pan drag on the first canvas every other canvas showed the moved time labels with 0 requests, and the release retrieved 10; a box zoom retrieved 10; both cursors on every canvas with one table of ten rows; a Shift+click pinned a sample of the signal of its canvas, drawn there only; the tooltip of a canvas read ten signals; the slow trend of `SR:RF:CAV1:POWER` was drawn on its canvas only, where the run before the change of the overlay, at 2026-12-19T09:39Z (2026-12-19 01:39 PST), had failed this one check with the line on both kW canvases; a hidden and a removed signal left the grid; with the Y projection every canvas drew its histogram in three columns; By unit drew six panels and None one, with 0 requests; Plot as SVG wrote nine canvases one under another. The run was made five times: the first failed two checks of the value range, after which the driver scrolls a canvas into the window before it uses the mouse and `draw.js` draws three time labels in a narrow plot; the later runs followed added checks and the change of the overlay |
| T3 | 2026-12-19T09:53Z (2026-12-19 01:53 PST) | The run of T2 | Passed | In the same run: the grid is written as `split=signal`; a reload restored nine canvases and wrote the same address; an address with `split=signal`, `legend=table` and a width opened ten canvases with them; an address without `split` and one with `split=grid` opened one canvas and wrote no `split`; five written addresses were valid against `docs/analyzer-address.openapi.json` by `validateAddress` of `scripts/ui-contracts/regress/address-validator.cjs` |
| T4 | 2026-12-19T10:01Z (2026-12-19 02:01 PST) for `m2t3`, 2026-12-19T09:46Z (2026-12-19 01:46 PST) for `m3step3t` | The WARs and tools of T2 | Passed | `== m2t3 exit 0 match`: `checks 67, failed 0, page errors 0`, `checks 19, failed 0, page errors 0`, `checks 25, failed 0, page errors 0`. `== m3step3t exit 0 match`: `checks 57, failed 0, page errors 0` |
| T5 | 2026-12-19T10:02Z (2026-12-19 02:02 PST) for the book and the static checks; 2026-12-19T09:22Z (2026-12-19 01:22 PST) for the local suite; 2026-12-19T11:02Z (2026-12-19 03:02 PST) for the workflows | Docker with mdbook v0.5.4; JDK 21.0.13; Linux; GitHub Actions on commit cf230d92 | Passed | `sh scripts/build-book.sh`: `checked 1369 links in 23 pages, 0 fail`. `bash scripts/ui-static-checks.bash`: `[PASS] Interface files (passed=566 failed=0)`. `./mvnw -B -ntp clean verify`: `Tests run: 4449, Failures: 0, Errors: 0, Skipped: 2`, `BUILD SUCCESS`; it ran before the change of the overlay in `chart/draw.js` and `viewer/trend-tools.js`, and the Maven workflow ran the suite on the commit. Maven workflow, run 50476943059 on cf230d92: its four jobs (Debian 13, Rocky Linux 8.10, JDK 21, JDK 25 informational) ended `success`, each with `Tests run: 4449, Failures: 0, Errors: 0, Skipped: 2` and `BUILD SUCCESS`. Pages workflow, run 50476943068 on cf230d92: both jobs `success`, `checked 1369 links in 23 pages, 0 fail`. Recheck: `gh run view 50476943059 --repo jeonghanlee/epicsarchiverap-maven --json conclusion,jobs` and the same for 50476943068 |

##### Closure Evidence

- Landed on origin/master, observed 2026-12-19 11:23 UTC (2026-12-19 03:23 PST) with `git fetch` and `git rev-parse HEAD origin/master`: cf230d92 (the choice By signal, the run `grid`, the Node cases, the book, the help page, the design documents and this register) and f7bb2580 (the result of T5 in this register). T1 to T5 passed. Not verified, as the body of the issue records: Plot as PNG in the grid, a value range typed in the Axes tab or chosen by a box in the grid, and touch input in the grid. The rebuild of the bundle of the Analyzer mockup is the Backlog row M45 by the decision of 2026-12-19. Issue #79 observed CLOSED on 2026-12-19 11:21 UTC (2026-12-19 03:21 PST), after its body was synced to the shipped state and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Show each selected signal in its own small canvas in a grid
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-19)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-19 11:21 UTC (2026-12-19 03:21 PST); `gh issue view 79` read #79 CLOSED at 2026-12-19T11:21:46Z, and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/79 --jq .state_reason` read `completed`, after its body was synced to the shipped state (the choice By signal of Split in place of a layout option, section Change naming cf230d92, section Result with the table of the eleven checks and what was not verified, every acceptance criterion checked with its result, the bundle of the mockup named as out of scope) and one closing comment was posted under Issue authority: title Show each selected signal in its own small canvas in a grid, label enhancement, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-19T11:21:46Z; earlier record: 2026-11-07 18:20 UTC; `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/79` read #79 OPEN, title Show each selected signal in its own small canvas in a grid, label enhancement, assignee jeonghanlee and milestone none; remote updated_at 2026-11-07T18:19:59Z. The body records the problem, the proposed change, the acceptance criteria and the exclusions of this detail; the points to settle at the plan review are not in it.

#### M11 - Archive an array PV of millions of elements within the engine heap

Origin: 2aecc361 / M11
Identity History: none
GitHub Issue: #82 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/82)
Status: Complete

##### Summary

On 2026-11-12 the engine, with a heap of 256 MB, ran out of memory while it archived the image PVs of step 5 of M5 (previous document, commit 2fe32046) (arrays of up to 5,529,600 elements, archived as `DBR_WAVEFORM_INT`). Its heap dump holds arrays whose lengths are those of the code of `PBVectorInt(DBR)` and of `LineEscaper.escapeNewLines`: `Object[5,529,600]`, the list of boxed values; `int[3,392,918]` and `int[5,089,378]`, the growth of the protobuf list by size * 3 / 2 + 1; `byte[19,660,813]`, the message (`val` is `repeated sfixed32 [packed]`, 4 bytes an element); and `byte[39,321,626]`, the buffer that `escapeNewLines` allocates at twice the message. Together the large arrays were about 202 MB of the 256 MB heap. The conversion holds about 44 bytes an element at its peak (an estimate from the code, to be measured), about 243 MB for one waveform of 5,529,600 elements. The same pattern is in the other vector types (`PBVectorByte` escapes through the same doubled buffer) and in the PVA path. `ArchiveChannel.addValueToBuffer` (line 574) reads `getSampleValue()` for each event; today an event built from a value already holds its parsed message, but an event that keeps only the escaped bytes, as this row makes it, would be parsed there at once and keep the parsed message. The plan review of 2026-12-20 found that the element count is not the only read on the path of an archived event: `MetaInfo.computeRate` reads `getSampleValue()` for each event of both protocols; `ArchiveChannel.addValueToBuffer`, `SampleBuffer.add` and `AppendDataStateData` read `getEventTimeStamp()`; `PVMetrics.addConnectionLostRegainedFields` calls `addFieldValue` three times on the first sample after startup, `EPICS_V4_PV.fromStructure` calls `setFieldValues` on every event and `EPICS_V3_PV.attachPendingMetadata` on a PV with archived fields; and `sampleWrittenIntoStores` reads `getFields()`. Each of these parses the message, and a field addition also rebuilds it through the builder and the doubled escape buffer. `VectorShort` and `VectorEnum` are `sint32` (a varint for each element), `VectorChar` is `bytes`.

##### Scope

- Build the archived event of every numeric array type (byte, short, int, enum, float, double; Channel Access and PV Access) with no object for each element and no protobuf list: the message is written once into one array of its computed size, and the escape step counts and then fills one exact-size array. The event keeps the escaped bytes and, as plain fields, its time, severity, status and element count, and is wire-identical to the one the generated builder produces.
- From its reception to its write into the file, the engine parses no archived event of these types: the element count (`ArchiveChannel.addValueToBuffer`, `MetaInfo.computeRate`) and the time (`ArchiveChannel`, `SampleBuffer.add`, `AppendDataStateData`) are read from the plain fields; a field added with `addFieldValue` or `setFieldValues` is written into the escaped bytes at the place the builder gives it, by one copy into an array of the new exact size; the fields are read back (`getFields`, `hasFieldValues`, `getFieldValue`, `isActualChange`) from a record the event keeps. The values, and the setters of repeat count, severity and status, which nothing calls on the path of an archived event, still parse the message.
- Add no limit on the element count in this row.

Out of scope: the retrieval of large arrays (issue #81); the heap size of a deployment; a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once (M16).

##### Completion Criteria

- For each numeric type on both paths, with no field, with fields set by `setFieldValues` and with fields added by `addFieldValue` after it, the raw form equals byte for byte the one built before the change, on small arrays with nonzero severity and status, with negative values and with values whose bytes include 0x0A, 0x0D and 0x1B; the time, severity, status, element count, values and fields read from that raw form equal the input.
- A test in the default suite converts, with the real class, an integer waveform of 5,529,600 elements whose every byte is 0x0A, 0x0D or 0x1B; the bytes the conversion thread allocates (the thread allocation counter, the input array created before the measured window) are at most 12 an element and a constant of 4096, and the same measure on the code before the change exceeds it. A field addition on that event allocates at most 8 bytes an element and a constant of 4096.
- A test shows, for Channel Access and for PV Access, that an event that went through the rate computation, the attachment of fields, the fields of the first sample after startup and the sample buffer of the engine has its message unparsed; the same test fails on the code before the change.
- The same conversion of one such waveform completes in a forked JVM with a heap of 256 MB; the minimum heap found by decreasing -Xmx is recorded in the milestone with the content used, the JVM and its options. This is a measurement, not a limit of the product.
- A local appliance whose engine has a heap of 256 MB archives, over Channel Access, a waveform of 5,529,600 elements of a soft IOC that the record serves once (the memory kept by buffered events is M16): the PV reaches Being archived, the engine log holds no `OutOfMemoryError`, and the event read from the file of the PV has the 5,529,600 values that `caget` reads from the record. The same run on the code before the change fails with `OutOfMemoryError`; when one such PV does not make it fail, the run of both codes archives together the number of such PVs, at most 4, at which it does, and the number is recorded.
- The default suite passes.

##### Dependencies And Decisions

- Decision Date 2026-11-13: the owner settled this row after a paired debate of two discussants of different models over the proposed wording, and chose the recommendation: the fix of the conversion is this row, a maximum element count for archiving, the memory kept by buffered events and the number of large conversions alive at once are another row (M16). The bound of at most 12 bytes an element rests on the message of 4 bytes an element (`sfixed32` packed) and the escape step at most doubling it.
- Decision Date 2026-12-20: after the review of the plan against the code, the owner chose the recommendation on three points. The row covers the whole path of an archived event, from its reception to its write into the file, not only the constructors and the element count. A run on a real appliance with an engine heap of 256 MB is a completion criterion, because the conversion alone does not pass the path on which the failure of 2026-11-12 happened. The bound of 12 bytes an element is read with a constant of at most 4096 bytes for the fields outside the array, and the input array is created outside the measured window.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-20, the plan of commit 6e6fa630
Implementation Authorization: 2026-12-20, for the plan of commit 6e6fa630
Superseded Plan Artifacts: none

1. On the code before the change, measure the bytes that the conversion thread allocates on the worst-case waveform, see the test of the unparsed message fail, and see the engine of a local appliance with a heap of 256 MB fail on the waveform of 5,529,600 elements, raising the number of such PVs archived together from 1 to at most 4 until it fails (`src/test`, the files of T5). When it does not fail with 4, that criterion is reported to the owner as not met and its wording is not changed. Closed by the first halves of T2, T3 and T5.
2. Add one writer of the message of a numeric array and one exact-size escape (`src/main/edu/stanford/slac/archiverappliance/PB`): the fixed-width types (int, float, double) from their computed size, the varint types (short, enum) after a pass that counts their bytes, and byte as `bytes`. The constructors from `DBR` and from `PVAStructure` of `PBVectorByte`, `PBVectorShort`, `PBVectorInt`, `PBVectorEnum`, `PBVectorFloat` and `PBVectorDouble` use it and keep the time, severity, status and element count as plain fields. Closed by T1, T2 and T4.
3. In the same six classes, read the time, severity, status and fields without parsing, and write a field added by `addFieldValue` or `setFieldValues` into the escaped bytes before the `fieldactualchange` field, by one copy. The setters of repeat count, severity and status keep the parse. Closed by T1, T2 and T3.
4. Give `DBRTimeEvent` a read of the element count that the six classes answer from their plain field, and use it in `ArchiveChannel.addValueToBuffer` and `MetaInfo.computeRate`. Closed by T3.
5. Correct the statement of the book on the archiving of arrays of millions of elements (`docs/book/src/retrieval.md`) where this row changes it. Closed by `sh scripts/build-book.sh` in T6.

Size, stated before the tests are built: T1 about 20 cases in one test class and one series of 5 mutated copies of the changed classes, run once; T2 one case, measured once before and once after the change; T3 two cases, run once before and once after; T4 about 6 runs of a forked JVM; T5 runs of a local appliance of about 10 minutes each, one to four on the code before the change (one for each number of PVs tried) and one on the changed code; T6 one local run and the workflows of the commit.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | for each of the six types on both paths, with no field, with `setFieldValues` and with `addFieldValue` after it: the raw form against the one of the generated builder and `LineEscaper.escapeNewLines`, on small arrays with nonzero severity and status, negative values and the bytes 0x0A, 0x0D and 0x1B; the time, severity, status, element count, values and fields read back from the raw form by the reading constructor. Five mutated copies of the changed classes (a severity left out, 0x0D not escaped, a wrong size of a varint, a field written after `fieldactualchange`, a wrong element count) each make the named case fail | JDK 21, the default suite; the mutated copies in a scratch copy of the tree | byte for byte equal and the read values equal; each mutated copy fails the case named for it |
| T2 | Unit | the real conversion of an integer waveform of 5,529,600 elements whose every byte is escaped, the input array created before the window, with the allocated bytes of the conversion thread read from `ThreadMXBean`; then one field addition on that event, measured the same way. The counter is the sum of what the thread allocated, not the heap it needs | JDK 21, the default suite | conversion: at most 12 bytes an element and 4096; field addition: at most 8 bytes an element and 4096; the code before the change exceeds the first |
| T3 | Unit | an event of each protocol through `MetaInfo.computeRate`, the attachment of fields, the fields of the first sample after startup and the sample buffer of the engine, with the real classes | JDK 21, the default suite | the message stays unparsed; the code before the change fails |
| T4 | Measurement | the conversion of T2 in a forked JVM with a heap of 256 MB, then under decreasing -Xmx values | JDK 21, its options recorded | completes at 256 MB; the minimum heap is recorded |
| T5 | System | `scripts/ui-appliance.sh --count 1 --engine-heap 256m` in its private network namespace, with two files added for this row under `scripts/release-verification`: a soft IOC wrapper given with `--softioc`, which also loads a database of waveform records of `FTVL` `LONG` and `NELM` 5529600 that do not process again after the start (`SCAN` `Passive`), and a command file given as COMMAND. The command file sends the PVs to `archivePV` of `AA_MGMT_URL`, waits for `Being archived` from `getPVStatus` for at most 300 s, searches the engine log of `AA_RUN_DIR` for `OutOfMemoryError`, and compares the values that `caget` reads from each record with those that `edu.stanford.slac.archiverappliance.PlainPB.utils.PB2JSON` (the classes of the build, a JVM of its own with a heap of 2 GB) prints from the file of the PV in the short-term store of the run folder. The content of the record is the one the IOC starts with; the bytes of escaped content are the claim of T1 and T2, not of this check. One run on the code before the change for each number of PVs from 1 until it fails, at most 4; one run on the changed code with that number | a local appliance on Tomcat 9.0.124, JDK 21, EPICS 7.0.10 | changed code: every PV Being archived, no `OutOfMemoryError`, each event with 5,529,600 values equal to those of `caget`; code before the change: `OutOfMemoryError` in the engine log |
| T6 | Suite | `./mvnw -B -ntp clean verify`; `sh scripts/build-book.sh`; the Maven and Pages workflows on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-20 08:48 UTC (2026-12-20 00:48 PST); the series of mutated copies 08:51 UTC (00:51 PST); the final tree in the run of `./mvnw -B -ntp clean verify` that ended 19:23 UTC (11:23 PST) | JDK 21.0.13, `./mvnw -B -ntp test -Dtest=VectorRawFormTest`; the mutated copies in a scratch copy of the tree | Passed | `VectorRawFormTest`: 17 cases, 0 failed (the 12 cases of six types on two paths, each with no field, after `setFieldValues` and after `addFieldValue`, and 5 cases of the edges). The unchanged scratch copy passed 17 of 17; each of the 5 mutated copies failed the cases written down before the series: the severity left out, 2 cases on the bytes; 0x0D not escaped, 15 cases on the bytes and `aSetterThatParsesKeepsTheBytesOfTheBuilder` with a parse exception, which the first prediction had as a difference of bytes (the prediction was corrected and the same copy run again at 09:15 UTC (01:15 PST) with the same result); a wrong size of a varint, the 4 cases built from 16-bit values with `IllegalStateException`; a field written after `fieldactualchange`, 13 cases on the bytes; a wrong element count, 11 cases. The reviews then changed `VectorRawForm.setFields`, which now adds to its record of fields only after it has replaced the bytes, and removed an unused import from `PBVectorInt`, `PBVectorFloat` and `PBVectorDouble`; the final tree passed the 17 cases in the default suite, and the series of mutated copies, none of which changes that method, was not run again |
| T2 | code before the change 2026-12-20 08:41 UTC (2026-12-20 00:41 PST); changed code, the final tree, in the run of `./mvnw -B -ntp clean verify` that ended 19:23 UTC (11:23 PST) | JDK 21.0.13; code before the change `./mvnw -B -ntp test -Dtest=VectorConversionAllocationTest`, changed code the default suite | Passed | `VectorConversionAllocationTest`, 5,529,600 elements of the value 0x0A0D1B0A. Code before the change (the main code of commit 6e6fa630): the conversion allocated 312,795,168 bytes, 56.57 an element, and the field addition 110,592,736 bytes, 20.00 an element; both assertions failed. Changed code: the conversion 66,355,560 bytes, 12.0001 an element (bound 66,359,296), the field addition 44,237,160 bytes, 8.0001 an element (bound 44,240,896) |
| T3 | code before the change 2026-12-20 09:15 UTC (2026-12-20 01:15 PST), in a scratch copy of the tree with the main code of commit 6e6fa630; changed code 09:15 UTC (01:15 PST), and the final tree in the run of `./mvnw -B -ntp clean verify` that ended 19:23 UTC (11:23 PST) | JDK 21.0.13, `./mvnw -B -ntp test -Dtest=LargeArrayEventPathTest`; the final tree the default suite | Passed | `LargeArrayEventPathTest` feeds one monitor update to the PV of a channel that the engine created; the Channel Access channel archives the field `HOPR`, whose value a control response gives. The channels do not connect: the test gives the Channel Access PV a subscription object in place of the one a connection makes, and calls for the PV Access PV the preparation that its subscription makes from the first read. Code before the change: both cases found the event in the buffer with the fields of the first sample and the attached field (`HOPR`; `alarm.severity`) and failed on `the message of the buffered event is unparsed`. Changed code: 2 cases, 0 failed, in both runs |
| T4 | 2026-12-20 08:52 UTC (2026-12-20 00:52 PST) | OpenJDK 21.0.13.1, the default collector (G1), no option but `-Xmx`; the JVM that surefire forks, `./mvnw -B -ntp test -Dtest=VectorConversionAllocationTest -DargLine=-XmxNm` | Passed | The test of T2, which is the conversion of 5,529,600 elements of the value 0x0A0D1B0A and one field addition while the input array is alive, completed with 256, 208, 184, 176 and 168 MB and ended with `Java heap space` with 160 and 128 MB: the minimum found is 168 MB. 7 runs. They were not run again after the reviews changed `VectorRawForm.setFields`, which this test does not call, and removed an unused import from three classes, whose instructions `javap -c -p` prints unchanged |
| T5 | code before the change 2026-12-20 08:43 and 08:46 UTC (2026-12-20 00:43 and 00:46 PST); changed code 08:53 UTC (00:53 PST); the final tree 19:27 UTC (11:27 PST) | `scripts/ui-appliance.sh --count 1 --engine-heap 256m` with `large-array-softioc.sh` and `large-array-command.sh`; Tomcat 9.0.124, JDK 21.0.13, `softIoc` and `caget` of EPICS 7.0.10 | Passed | Code before the change (the WARs of commit 6e6fa630): 1 PV did not make it fail, `checks 3, failed 0`; with 2 PVs the engine log holds `Terminating due to java.lang.OutOfMemoryError: Java heap space` and no PV was archived, `checks 4, failed 4`. Changed code with the same 2 PVs: both Being archived after 95 s, no `OutOfMemoryError`, each file with one event of 5,529,600 values equal to those of `caget`, `checks 4, failed 0`. The number of PVs is 2. The `PBVectorInt` class in the engine WAR of each run was compared by SHA-256 with the tree it was built from (66cd1131 before, 36064a4b after). The reviews then changed `VectorRawForm.setFields`, gave `large-array-command.sh` a failed check for an archive request that is not answered, and removed an unused import from `PBVectorInt`, `PBVectorFloat` and `PBVectorDouble`. The final tree, with the WARs that the run of `clean verify` of T6 built and the same 2 PVs: both Being archived after 90 s, no `OutOfMemoryError`, each file with one event of 5,529,600 values equal to those of `caget`, `checks 4, failed 0`; the `VectorRawForm` and `PBVectorInt` classes in the engine WAR equal those of the build by SHA-256 (7c136f7f, 9bd97b87). The runs on the code before the change used the command file without that failed check. After the run on the final tree one comment line of `large-array-command.sh` was corrected (its exit status on a usage error is 2); no command line of the file changed |
| T6 | local, the final tree, 2026-12-20 19:23 UTC (11:23 PST), the book 17:39 UTC (09:39 PST); the workflows on commit 5d06537a 2026-12-21 01:00 UTC (2026-12-20 17:00 PST) for Pages and 01:23 UTC (17:23 PST) for Maven | JDK 21.0.13; GitHub Actions | Passed | `./mvnw -B -ntp clean verify`: `Tests run: 4469, Failures: 0, Errors: 0, Skipped: 2`, `BUILD SUCCESS`; `sh scripts/build-book.sh`: `checked 1369 links in 23 pages, 0 fail`. Pages run 50704406532: the jobs Build the mdBook site and Deploy to GitHub Pages concluded success, and the step Check book links printed `checked 1369 links in 23 pages, 0 fail`. Maven run 50704406709: the jobs Debian 13, Rocky Linux 8.10, JDK 21 and JDK 25 (informational) concluded success, each with `BUILD SUCCESS` and `Tests run: 4469, Failures: 0, Errors: 0, Skipped: 2`, and each ran `VectorRawFormTest` (17), `VectorConversionAllocationTest` (1) and `LargeArrayEventPathTest` (2) with no failure. Recheck: `gh run view <run-id> --json jobs` for the conclusions and `gh run view <run-id> --log` for the counts |

##### Closure Evidence

- Landing: commit 5d06537a, pushed to `origin/master` on 2026-12-21 00:59 UTC (2026-12-20 16:59 PST). Observed on 2026-12-21 03:59 UTC (2026-12-20 19:59 PST) with `git fetch` and `git rev-parse HEAD origin/master`, which printed 5d06537a twice, and with `git diff --stat origin/master 5d06537a`, which printed nothing: `origin/master` holds the 20 changed paths of the commit. T1 to T6 passed. Not verified, as the body of the issue records: the archiving of such an array over PV Access on a running appliance, an appliance run with a record whose bytes the storage format escapes, and a PV that updates more than once; T4 and the series of mutated copies of T1 were not run again on the final tree. The limits on such arrays are M16 (issue #94). Issue #82 observed CLOSED on 2026-12-21 02:41 UTC (2026-12-20 18:41 PST), after its body was synced to the shipped state and a closing comment was posted under Issue authority.

##### GitHub Projection

Title: Archive an array PV of millions of elements within the engine heap
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2026-12-21 (2026-12-20 PST))
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-21 02:41 UTC (2026-12-20 18:41 PST); `gh issue view 82` read #82 CLOSED at 2026-12-21T02:41:17Z, and `gh api repos/jeonghanlee/epicsarchiverap-maven/issues/82 --jq .state_reason` read `completed`, after its body was synced to the shipped state (the wider scope of the whole path of an archived event, section Change naming 5d06537a, section Result with the table of the nine checks, the minimum heap of 168 MB and what was not verified, the six completion criteria of this detail each checked with its result, the limits named as issue #94) and one closing comment was posted under Issue authority: title Archive an array PV of millions of elements within the engine heap, label bug, assignee jeonghanlee, milestone none, one comment, body equal to the prepared text; remote updatedAt 2026-12-21T02:41:17Z; earlier record: 2026-11-13 18:35 UTC; `gh issue view 82` read #82 OPEN after its creation under Issue authority: title Archive an array PV of millions of elements within the engine heap, label bug, assignee jeonghanlee and milestone none; remote updated_at 2026-11-13T18:35:34Z

#### M12 - Modernize the retained state-changing sample scripts

Origin: 2aecc361 / M12
Identity History: none
GitHub Issue: #63 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/63)
Status: Complete

##### Summary

M37 (previous document, commit bfb0dc71) originally held fourteen retained sample scripts. On 2026-10-04 the owner kept the read-only and alert groups in M37 (previous document, commit bfb0dc71) and moved the two groups that change appliance state here: recovery selection (abortNeverConnectedPVs.py, resumePausedPVsMatchingPattern.py) and storage and configuration (consolidatePausedPVs.py, consolidateArchivedData.py, changeArchiveStore.py, addPostProcessingOperator.py, removeMetaFields.py). M37 (previous document, commit bfb0dc71)'s Summary records their current defects: no timeouts, HTTP 200 taken as success, the unchecked pause, consolidate and resume sequence with an unconditional resume, the full PVTypeInfo post with override=true, and the getAllPVs default limit of 500.

The plan review of 2026-12-21 (2026-12-20 PST) read the seven scripts against the server actions they call. `addPostProcessingOperator.py` appends `pp=mean_3600` to the store named `LTS`, and the appliance no longer uses `pp` on a store: `PlainPBStoragePlugin.runPostProcessors` writes no file and logs a warning, `docs/book/src/configuration.md` states it, and a store that carries both `pp` and `reducedata` is refused. `pauseArchivingPV` and `resumeArchivingPV` store the changed `PVTypeInfo` before they call the engine and the ETL; when one of these does not answer `ok`, the answer is HTTP 200 with neither `status` nor `validation`. A rejection (a PV that is not archived, already paused or not paused) is HTTP 200 with `validation`. `abortArchivingPV` answers HTTP 200 with `status` `ok` or `no`. `consolidateDataForPV` runs the consolidation inside the request and answers `status` `ok` when it ends; an unknown PV is HTTP 400, and a PV that is not paused, a store that the PV does not have and a failure of the ETL are HTTP 200 with `validation`. `putPVTypeInfo` answers the stored `PVTypeInfo` and reports its errors as HTTP 500. `arc_post_json` of `archiverClient.bash` sends no query parameter, and `putPVTypeInfo` needs `pv` and `override`.

The probe of step 2 ran on 2026-12-21 05:03 to 05:05 UTC (2026-12-20 21:03 to 21:05 PST) on a local appliance of `scripts/run-local-appliance.bash` (the WAR files `aa-20261220-6e6fa630-*.war`, built from the tree that commit 5d06537a records, Tomcat 9.0.124, `softIocPVX` with `src/resources/test/UnitTestPVs.db`), with `curl` against the management URL. Each action gave the answer read from the code: `abortArchivingPV` `{"status":"ok","desc":...}` for a pending request and `status` `no` for a second abort and for an archived PV; `pauseArchivingPV` `status` `ok` with `engine_status` and `etl_status`, then `{"validation":"PV <name> is already paused"}`, and `Unable to pause PV <name>` for an unknown PV; `resumeArchivingPV` `status` `ok` with `engine_status`, then `PV <name> is not paused` and `Unable to resume PV <name>`; `consolidateDataForPV` `{"status":"ok","desc":"Successfully consolidated PV <name> into MTS"}` (the file of the PV left `sts` and one file was in `mts`), again `ok` on a second call, `validation` for a PV that is not paused and for a store `NOPE`, HTTP 400 for an unknown PV; `getPVTypeInfo` HTTP 404 for an unknown PV; `putPVTypeInfo` the stored document with `override=true`, HTTP 500 without `override`, with another PV name and with a body that is not JSON. `getPVStatus` reads `Paused`, `Being archived` and `Not being archived`, and `[]` for a pattern that matches nothing. `getNeverConnectedPVs` gives `pvName`, `startOfWorkflow` and `startOfWorkflowEpochSeconds` for each request, and lists a PV for some seconds after it has connected, with `currentState` `ARCHIVING`. An unknown outcome repeats: with the engine JVM stopped by `SIGSTOP`, `pauseArchivingPV` did not answer within the 5 s of the client, `getPVTypeInfo` already read `paused` `true`, `getPVStatus` did not answer either, and after `SIGCONT` the PV read `Paused`. A consolidation that the client abandons goes on: with the ETL JVM stopped, `consolidateDataForPV` did not answer within 5 s, and after `SIGCONT` the file of the PV left `sts` without another request. HTTP 200 without `status` was not produced and stays read from the code. The fixture has one appliance, so the answer of a report for an appliance that does not answer was not read; `GetUrlContent.combineJSONArrays` logs the error and leaves that appliance out.

##### Scope

Replace six of these scripts by Bash scripts of the same names (`.bash`) that meet the contract M37 (previous document, commit bfb0dc71) defines for its scripts (the management URL ending in `/bpl`, per-request `--timeout`, results on stdout and diagnostics on stderr), reusing `archiverClient.bash`, while keeping each script's target selection, request order, side effects and final state explicit: `abortNeverConnectedPVs`, `resumePausedPVsMatchingPattern`, `consolidatePausedPVs`, `consolidateArchivedData`, `changeArchiveStore` and `removeMetaFields`. Document each in the scripting page.

- Exit status: 0 when every change was made and confirmed; 1 when a request failed or the appliance rejected one, and the state of every PV is known; 2 for invalid arguments or input, before any request; 3 when the outcome of a change is not known (a change request that timed out, an answer of HTTP 200 without `status`, a readback that fails or does not show the change); 3 takes precedence over 1.
- A second run with the same arguments on the state that the first run left ends in that state and exits 0; `changeArchiveStore` and `removeMetaFields` post nothing when there is nothing to change.
- A change counts as made only when the answer says `status` `ok` (for `putPVTypeInfo`, the stored `PVTypeInfo`) and a readback shows it: `getPVStatus` after a pause or a resume, `getNeverConnectedPVs` after an abort, `getPVTypeInfo` after a change of type info, where only the intended field may differ from the one read before.
- A script goes on to the next PV after a rejection and stops at the first outcome that is not known. `consolidateArchivedData` resumes only a PV that it paused itself, and does not resume a PV whose consolidation has an unknown outcome: it leaves the PV paused, names it on stderr and exits 3.
- `arc_post_json` of `archiverClient.bash` takes query parameters; its three present callers keep their behavior. The file also gains the functions the six scripts share (`arc_change`, `arc_unanswered`, `arc_pv_state`, `arc_typeinfo_get`, `arc_same_json`, `arc_typeinfo_put`, `arc_read_names`, `arc_parse_options`, `arc_prepare`); `arc_request` keeps the exit status of `curl` in `ARC_CURL_RC` and is otherwise unchanged.
- A change request that was not sent because no connection could be made changed nothing: the script reports it on stderr, stops and exits 1. A change request that was sent and not answered has an unknown outcome. Of the HTTP answers other than 200, only 400, 404 and 500, which the appliance gave in the probe, are a refusal; any other status may come from a proxy while the appliance acted, and its outcome is not known.
- Invalid input that is refused before any request also covers an option given twice and, for `consolidateArchivedData.bash`, a name with a wildcard or a comma in the file. `abortNeverConnectedPVs.bash` counts on stderr the requests without `startOfWorkflowEpochSeconds`, does not abort them and exits 1; after a refused abort it reads the list again and reports a PV that has left it on stdout without counting a failure.
- Intentional changes from the originals, each with its reason: the management URL is the first argument and `--timeout SEC` is accepted, as in every Bash sample; `consolidateArchivedData.bash` takes `BPL_URL STORE (--pv NAME | --file FILE)` and `changeArchiveStore.bash` takes `[--dry-run] [--old OLD --new NEW] BPL_URL (--pv NAME | --file FILE)` in place of `-u`, `-s`, `-p`, `-f`, `-o`, `-n` and `-t`, because the two take one PV or a file and the long names say which; the debug option `-d` is gone, because `-d` already means a percentage in `checkConnectedPVs.bash` and the request and the answer of a failure go to stderr; an `abortArchivingPV` answer with `status` `no` is a refusal, because only `ok` says that a request was aborted; `abortNeverConnectedPVs.bash` reads the age of a request from `startOfWorkflowEpochSeconds`, because the text of `startOfWorkflow` carries a time zone abbreviation that the client may read differently from the appliance.
- Remove `addPostProcessingOperator.py` without a replacement.

Out of scope: the M37 (previous document, commit bfb0dc71) scripts; the eight commands delivered by M17 (previous document, commit bfb0dc71); server corrections, which take their own scope when a script exposes a defect, the answer of pause and resume without `status` included; a script that sets `reducedata` on a store.

##### Completion Criteria

- Each of the six scripts has a defined input, response, dependency, timeout and failure contract, reports an application-level rejection as exit 1 and an uncertain outcome as exit 3, and does not report success on HTTP 200 alone.
- `addPostProcessingOperator.py` is removed, and the scripting page says that `pp` on a store is not used.
- The tests of the Bash samples that existed before this row pass unchanged on the changed `archiverClient.bash`.
- Each keeps the procedure recorded in M17 (previous document, commit bfb0dc71)'s function map, and every intentional change from the legacy behavior is named with its reason.
- Each is verified by executing its shipped entry point against the real appliance and the shipped IOC fixture, with the original and the replacement compared on the same fixtures before the original is removed; the scripting page documents each.

##### Dependencies And Decisions

- Origin: split from M37 (previous document, commit bfb0dc71) by the owner on 2026-10-04; unassigned until the owner assigns it.
- M37 (previous document, commit bfb0dc71): the language (Bash), the per-request timeout and the shared mechanics come from M37 (previous document, commit bfb0dc71).
- Decisions carried from M37 (previous document, commit bfb0dc71) (Decision Date 2026-10-04): consolidateArchivedData.py checks the result of each step and resumes only the PVs it paused itself; addPostProcessingOperator.py requests getAllPVs with an explicit limit; the three type-info scripts keep posting the complete PVTypeInfo with override=true, add a readback that confirms only the intended field changed, and document that a concurrent change between read and post can be overwritten.
- Constraints carried from the research: the two consolidation scripts end in different states and stay separate procedures; removeMetaFields.py has no internal pause or resume; no automatic retry of a mutation.
- Decision Date: 2026-11-02 (D5). The owner moved this row from release Ahsoka to release Ghost; D15 (previous document, commit 2fe32046) no longer names it.
- Decision Date 2026-12-21 (2026-12-20 PST): after the review of the plan against the code, the owner chose the recommendation on five points. `addPostProcessingOperator.py` is removed, because the setting it adds is not used; this replaces the decision of 2026-10-04 on its `getAllPVs` limit, and two scripts, not three, change type info. An outcome that is not known is exit 3, as `archiverClient.bash` already defines it, beside 0, 1 and 2. A consolidation whose outcome is not known is not followed by a resume. The tests are added to the Python files of `src/test/pythontests`, which hold the tests of the earlier Bash samples. The size of the tests is the one stated under the Implementation Plan.
- Decision Date 2026-12-21 (2026-12-20 PST): the owner had the test plan read against the test rules and chose the additions: a series of mutated copies for the checks of T1, the answers of T1 taken from a real appliance where it gives them, a second run of each script and the earlier cases of the callers of `arc_post_json` on the real appliance, and a real case of an unknown outcome when the probe of step 2 finds one that repeats. The owner then had a second real case added, D6 of the check design, so that the missing resume after a consolidation of unknown outcome is observed on a real appliance.
- Decision Date 2026-12-21 (2026-12-20 PST): before the driver of T2 was written the owner chose four points that the plan did not state. A check that fails is recorded and the run goes on, and the run ends with a failure status. Before the run that counts, each of the six scripts is rehearsed once alone on a local appliance; a rehearsal is not counted, and a change of a script in a rehearsal requires T1 and its series again. R1 to R3 use five further PVs of the fixture and patterns with `?`. The wording of D1 is corrected as the check design records.
- Decision Date 2026-12-21 (2026-12-20 PST): the implementation made five choices that the plan did not state, and three delegated third-person reviews read them (conformance to the plan, behavior by execution, the operator). The owner decided: the shared functions stay in `archiverClient.bash`; the command forms stay as implemented; a change request that could not be sent is exit 1 and stops the script, not exit 3. The refusal for `status` `no` and the use of `startOfWorkflowEpochSeconds` were found reasonable by the three reviews and stay. The owner also accepted the findings of the reviews: only HTTP 400, 404 and 500 are a refusal; a request without `startOfWorkflowEpochSeconds` is reported and makes the exit status 1; a wildcard name in the file of `consolidateArchivedData.bash` and an option given twice are refused before any request; after a refused abort the list is read again; the book states the limit of `status` `no` in a cluster; `ARC_OPTS` is declared global.
- Decision Date 2026-12-21: the checks of T2 had been recorded as passed without one of them having been seen failing. The owner had this corrected and accepted the size: one series of mutated copies of the scripts for the 23 checks of the check design, one mutation for a check and one for two checks where the same change fails both, about 18 to 20 copies; one run of the unchanged copy through the same entry point first, with every case of T2, then one run on the real appliance for each mutated copy with the cases of its script, about 2 hours in all, and once again alone for a copy whose run failed on the environment; the failing check and its reason are written for each copy before the series; `verify_bash_samples.py` reads the folder of the scripts from `ARC_SAMPLES_DIR`, as the tests of T1 do. A check that no change reaches is recorded as unproven with the reason. 22 copies were built, more than accepted, because only R2 and R3 share a change.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-21 (2026-12-20 PST), the plan of this detail as written on that date; the series of mutated copies for the checks of T2, 2026-12-21
Implementation Authorization: 2026-12-21 (2026-12-20 PST), for the plan accepted on that date; for the series of mutated copies of T2, 2026-12-21
Superseded Plan Artifacts: none

1. Give `arc_post_json` of `docs/book/src/samples/archiverClient.bash` query parameters as `name=value` arguments after the JSON file, URL-encoded as `arc_get` does. Closed by T1 (its new cases in `test_archiver_client_bash.py`) and T3.
2. Before the driver code of T2, write in this detail the check design table of the run on the real appliance (for each check: the claim and its clause, the input, the state it reads and the step that sets it, the source of the expected value), and read from a local appliance with a probe: whether a `consolidateDataForPV` request that the client abandons at its timeout goes on in the ETL; what `getNeverConnectedPVs` and `getPausedPVsReport` answer for an appliance that does not answer; the answer of each action the scripts call, for its change and for each rejection, kept as the answers that the server of T1 gives; and whether an unknown outcome (a change request that times out, or HTTP 200 without `status`) can be produced on the appliance in a way that repeats. The scripting page states the first two. An answer that the appliance did not give in the probe is marked in the test file as read from the code.
3. Recovery selection: `abortNeverConnectedPVs.bash` (`getNeverConnectedPVs`, then `abortArchivingPV` for each request older than `--older DAYS`, default 7, 0 for all, and a readback of the report) and `resumePausedPVsMatchingPattern.bash` (`getPVStatus` for the pattern, then `resumeArchivingPV` for each PV that reads `Paused`, and a readback of its status). Closed by T1 and T2.
4. Consolidation: `consolidatePausedPVs.bash` (`getPausedPVsReport`, then `consolidateDataForPV` into the named store for each; the PVs stay paused) and `consolidateArchivedData.bash` (for one PV or the PVs of a file: the status, a pause when the PV is not paused, the consolidation, and a resume of a PV it paused). Closed by T1 and T2.
5. Type info: `changeArchiveStore.bash` (replaces a text in every entry of `dataStores`; with a mode that prints the proposed entries and posts nothing; without the two texts it prints the present entries and posts nothing, as the original does) and `removeMetaFields.bash` (empties `archiveFields`; no pause or resume inside). Both read the `PVTypeInfo`, post it whole with `override=true` and compare the answer and a readback with the one read, field by field. Closed by T1 and T2.
6. After T2 has compared each original with its replacement, remove the six originals and `addPostProcessingOperator.py` with `git rm`. Closed by T4.
7. Rewrite the section Other sample scripts and the section Bash sample scripts of `docs/book/src/scripting.md`: the six scripts with their commands, the exit status 3, the two facts of step 2, that a change of type info can overwrite a concurrent change, that `abortArchivingPV` answers `status` `no` in a cluster also when an appliance did not answer, and that `pp` on a store is not used. Closed by T5.

Size, stated before the tests are built: T1 about 8 cases for each of the six scripts and 3 for `arc_post_json`, about 50 cases in six new test files and one existing file, run once, and one series of about 13 mutated copies (2 for the path of each script, made in the script or in the function of `archiverClient.bash` that it calls, 1 for `arc_post_json`), run once after one run of the unchanged copy; T2 for each script 2 or 3 cases and one second run, 21 cases and two cases of an unknown outcome in `verify_bash_samples.py`, the 23 checks of the check design below, in one run of about 40 minutes on a local appliance, run once, and once again alone for a case that a probe shows to have failed on the environment, and, added on 2026-12-21, one series of about 18 to 20 mutated copies for its 23 checks (22 were built), one run of the unchanged copy with every case and one run for each mutated copy with the cases of its script, about 2 hours; T3 the existing test files of the Bash samples, run once, the cases of `unarchivedPVs` and `archivedPVsNotInList` in the run of T2 and one run of `verify_archive_status.py`; T4 one run of `./mvnw -B -ntp clean verify`; T5 one run of the commands of the page and one build of the book, and the workflows of the commit.

Check design of T2, written before its driver code. Every check runs on the appliance of the run, whose 20 fixture PVs are being archived when the cases start; `<p>` is the prefix of the run. R1 to R3 archive five further PVs of the fixture, `<p>test_100` to `<p>test_102` and `<p>test_110` and `<p>test_111`, because a pattern knows only `*` and `?` and none selects three of the 20. A check records Passed, Failed or Incomplete and the run goes on; a check that needs the state an earlier check left is Incomplete when that state is not confirmed. The files under `sts` are partitioned by the hour, so a check that reads them does not start in the last 4 minutes of an hour. A check uses PVs that no other check of the run uses, sets the state it needs with direct requests to the management URL and confirms it with `getPVStatus`, `getPVTypeInfo`, `getNeverConnectedPVs`, `getPausedPVsReport` or the list of files under `stores` before it acts, and reads the result the same way, not from the output of the script. Where the original and the replacement both run, the check restores and confirms that state between the two. "As the original" means the state that the original left in the same check.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| A1 | An abort is made and confirmed (Scope, change counts as made) | `--older 0`; two names that no IOC serves | pending list holds both names; set by `archivePV` and a wait for the list | neither name in the list, as the original; replacement: `Aborted <pv>` twice, exit 0 (Scope, exit status) |
| A2 | The age rule selects by `--older` (step 3) | default `--older`, requests some seconds old against a limit of 7 days | pending list holds both names; set as in A1 | list unchanged and no output, as the original; exit 0 |
| A3 | A second run ends in the same state (Scope, second run) | `--older 0` after A1 | pending list without the names; left by A1 and confirmed | list unchanged, no output, exit 0 (Scope) |
| R1 | A resume is made and confirmed (Scope) | pattern that matches two paused PVs and one archived PV | the two read `Paused`, the third `Being archived`; set by `pauseArchivingPV` | all three `Being archived`, as the original; replacement: `Resumed <pv>` twice, exit 0 |
| R2 | A PV that is not paused is not touched (step 3) | pattern that matches only archived PVs | they read `Being archived`; confirmed | status unchanged, no output, exit 0, as the original |
| R3 | Second run (Scope) | the pattern of R1 after R1 | all three `Being archived`; left by R1 and confirmed | unchanged, no output, exit 0 |
| P1 | A consolidation is made and the PVs stay paused (step 4) | store `MTS` | exactly two PVs in the paused report, each with a file under `sts`; set by a wait for the file and `pauseArchivingPV` | no file of the two under `sts`, a file under `mts`, both `Paused`, as the original; replacement: `Consolidated <pv> into MTS` twice, exit 0 |
| P2 | A refusal is exit 1 and the next PV is tried (Scope; an intentional change, the original exits 0) | store `NOPE` | the two PVs of P1 paused; confirmed | files and status unchanged; two refusals on stderr; exit 1 (Scope, exit status; the answer `Cannot find storage` of the probe) |
| P3 | Second run (Scope) | store `MTS` after P1 | as P1 left it; confirmed | files and status unchanged, exit 0 |
| D1 | Pause, consolidate and resume of an archived PV (step 4) | `--pv` of a PV that reads `Being archived` with a file under `sts` | set by a wait for the file; confirmed | the bytes read from the file under `sts` before the run are no longer under `sts` (no file, or a new file that does not begin with them), the file under `mts` has grown, `Being archived`, as the original; replacement: `<pv>: consolidated into MTS`, exit 0 |
| D2 | A PV that was paused stays paused (Decision of 2026-10-04; an intentional change, the original resumes it) | `--pv` of a paused PV with a file under `sts` | set by `pauseArchivingPV`; confirmed | file moved as in D1; the PV reads `Paused`; `; left paused` on stdout; exit 0 (Scope) |
| D3 | A PV that is not archived is refused (Scope) | `--pv <p>nosuch` | `getPVStatus` reads `Not being archived`; confirmed | no PV changes status; exit 1, as the original exits 1 |
| D4 | Second run (Scope) | the input of D1 after D1 | as D1 left it; confirmed | status `Being archived`, files under `sts` and `mts` as before the run or moved to `mts`, exit 0 |
| D5 | An unknown outcome stops the script, exits 3 and leaves the PV paused (Scope; Decision of 2026-12-21) | `--file` with two paused PVs, `--timeout 5`, the ETL JVM stopped by `SIGSTOP` | both `Paused` with a file under `sts`; set by `pauseArchivingPV`; the state `T` of the ETL process is read before the run | exit 3; the first PV named on stderr as left paused; the second PV keeps its file under `sts` after `SIGCONT` and a wait, which shows that no request was sent for it; both read `Paused`. The exposure is the state `T` and the missing answer; without it the check is Incomplete |
| D6 | No resume follows a consolidation of unknown outcome for a PV the script paused itself (Scope; Decision of 2026-12-21) | `--pv` of a PV that reads `Being archived` with a file under `sts`, `--timeout 5`; the script is given the URL of a forwarding proxy of the runner, which passes every request to the management URL unchanged, keeps the order of the requests, and sends `SIGSTOP` to the ETL JVM just before it passes `consolidateDataForPV` on | set by a wait for the file; confirmed; the proxy records the time of the signal and the state `T` of the ETL process | exit 3; the requests the proxy kept hold `pauseArchivingPV` and `consolidateDataForPV` and no `resumeArchivingPV`; the PV reads `Paused`; after `SIGCONT` and a wait the file has left `sts`, which shows that the consolidation went on. Without the recorded signal and state `T` the check is Incomplete. Afterwards the check resumes the PV and confirms `Being archived` |
| S1 | Without the two texts nothing changes (step 5) | `--pv` of one PV | its `PVTypeInfo`; read before | `PVTypeInfo` equal to the one read; the three entries of `dataStores` on stdout; exit 0 |
| S2 | A text is replaced in `dataStores` and only there (Scope, readback) | `--old hold=2 --new hold=3` | `PVTypeInfo` whose `MTS` entry holds `hold=2`; read before | `PVTypeInfo` equal to the one read but for `hold=3` in that entry, as the original; exit 0 |
| S3 | The mode that prints only posts nothing (step 5) | the input of S2 with `--dry-run` | as S2 before its change; restored by `putPVTypeInfo` and confirmed | `PVTypeInfo` equal to the one read; the proposed entries on stdout; exit 0 |
| S4 | An unknown PV is exit 1 (Scope) | `--pv <p>nosuch` | `getPVTypeInfo` answers HTTP 404; confirmed | exit 1, as the original exits 1 |
| S5 | Second run (Scope) | the input of S2 after S2 | as S2 left it; confirmed | `PVTypeInfo` unchanged; `<pv>: unchanged`; exit 0 |
| M1 | The archived fields are removed and nothing else changes (Scope, readback) | one PV with six archived fields | its `PVTypeInfo`; read before | `PVTypeInfo` equal to the one read but for an empty `archiveFields`, as the original; `<pv>: removed` with the six names; exit 0 |
| M2 | An unknown PV is exit 1 (Scope) | `<p>nosuch` | `getPVTypeInfo` answers HTTP 404; confirmed | exit 1, as the original exits 1 |
| M3 | Second run (Scope) | the input of M1 after M1 | as M1 left it; confirmed | `PVTypeInfo` unchanged; `<pv>: no fields archived`; exit 0 |

Not covered on the real appliance, and covered by T1 only: a refused abort and a refused resume, which the selection of the two scripts does not reach on an appliance that answers; HTTP 200 without `status`; an HTTP status other than 200, 400, 404 and 500; a request that could not be sent. After S2, S5, M1 and M3 the check restores the `PVTypeInfo` it read and confirms it. The wording of D1 was corrected on 2026-12-21 (2026-12-20 PST), before the driver was written: it read "no file under `sts`", which the resume makes depend on the moment of the reading, because the engine writes a new file some seconds later; its purpose, that the data read before the run left `sts` for `mts`, is unchanged. Where the original has already left a file under `mts`, P1, D1 and D2 require that this file has grown.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Client boundary | `python3 -m unittest`, run in `src/test/pythontests`, on one new file `test_<script>_bash.py` for each of the six scripts and on `test_archiver_client_bash.py`, with the server and the answers they share in `bash_change_fixture.py`: each shipped entry point runs as a subprocess against a loopback HTTP server that answers the valid answer, a rejection with `validation`, HTTP 200 without `status`, a malformed body, HTTP 500, a delay beyond `--timeout`, a readback that fails and one that does not show the change; invalid arguments are given with no server. The answers are those of step 2. The server keeps every request it received. A series of mutated copies of the scripts, built in a scratch copy of the tree from a table written before the series (the change and the case expected to fail), covers for each script two of: HTTP 200 without `status` taken as success, the readback left out, a request sent after an unknown outcome, a resume after a consolidation of unknown outcome, exit 1 in place of 3, a post in the mode that prints only; and for `arc_post_json` the query parameters left out of the request | Bash, `curl`, `jq`, Python 3; loopback endpoints | each case gives the output, the order of requests and the exit status of the contract (0, 1, 2, 3); no request is sent for exit 2; no change request follows an unknown outcome; the modes that print only send no POST; the unchanged copy passes and each mutated copy fails the case named for it |
| T2 | Real appliance | `verify_bash_samples.py` with new cases: on the appliance of the launcher and the shipped IOC fixture, each original (read from git) and its replacement run on the same inputs, with the state restored and confirmed between the two, and the resulting state read independently (`getPVStatus`, `getPVTypeInfo`, `getNeverConnectedPVs`, the files of the stores). The cases cover for each script its change, one rejection and a second run of the replacement on the state its first run left; and the two unknown outcomes of the check design, D5 and D6; only HTTP transport between the script and the management URL passes through the forwarding proxy of D6. The expected state of each intentional change (the readback, the resume of only a PV the script paused, the exit status) is written in the check design table from the Scope of this detail, not taken from the original. The run records the SHA-256 of each script, of `archiverClient.bash` and of the WARs. A series of mutated copies of the scripts, built in a scratch copy of the folder of the scripts from a table written before the series (the change, the check expected to fail and its reason) and given to the runner with `ARC_SAMPLES_DIR`, proves the 23 checks: the unchanged copy runs first with every case, then each mutated copy with the cases of its script on the same WARs | JDK 21, Tomcat 9.0.124, the local appliance of `scripts/run-local-appliance.bash` on a port base that no other appliance of the host uses, `softIocPVX` | where the procedure is kept, the replacement leaves the state the original leaves; for each intentional change, the state and the exit status of the check design table; a rejection is exit 1; a second run ends in the state that the first run left and is exit 0; the unchanged copy passes every check and each mutated copy fails the check written for it, for the reason written |
| T3 | Regression | `python3 -m unittest` on the test files of the Bash samples that existed before this row, unchanged; on the real appliance, the cases of `unarchivedPVs` and `archivedPVsNotInList` of `verify_bash_samples.py` in the run of T2 and `verify_archive_status.py` for `archivePVList.bash`, the three callers of `arc_post_json` | Bash, `curl`, `jq`, Python 3; the environment of T2 | Pass |
| T4 | Integration | `./mvnw -B -ntp clean verify`; `shellcheck` and `bash -n` on the six scripts and `archiverClient.bash` | JDK 21, wrapper Maven | Build and the default suite pass; no finding |
| T5 | Documentation | Execute the scripting page's commands for these scripts verbatim on the appliance of T2; `sh scripts/build-book.sh`; the Maven and Pages workflows on the commit | T2 environment; pinned book tools; GitHub Actions | Commands reproduce the documented output and state; Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-21 06:13 UTC (2026-12-20 22:13 PST); the series of mutated copies 06:07 to 06:11 UTC (22:07 to 22:11 PST) | Bash 5, `curl` 8.14.1, `jq`, Python 3.13, `python3 -m unittest` run in `src/test/pythontests`; loopback endpoints; the mutated copies of `docs/book/src/samples` in a scratch folder, given to the tests with `ARC_SAMPLES_DIR` | Passed | The seven test modules ran 82 cases, 0 failed: 61 new cases in six new files (`test_abort_never_connected_pvs_bash` 13, `test_resume_paused_pvs_matching_pattern_bash` 10, `test_consolidate_paused_pvs_bash` 8, `test_consolidate_archived_data_bash` 10, `test_change_archive_store_bash` 11, `test_remove_meta_fields_bash` 9), which is more than the about 50 stated because the cases of the review findings were added (an HTTP status that is no refusal, a request that could not be sent, a request without an age, a PV that left the list after a refused abort, an option given twice, a wildcard in the file), and 21 in `test_archiver_client_bash`, 3 of them new for `arc_post_json`. The answers of the server are those of the probe; HTTP 200 without `status` and the statuses 502, 503 and 504 are marked or chosen as not given by the appliance. Series of 13 mutated copies, built by `build-mutants.py` from a table written before the series: the unchanged copy passed 82 of 82; each mutated copy failed exactly the cases written for it, by an assertion and with no error, and the file each run read had the SHA-256 recorded for the copy. In the scripts: the exit after an abort that is not confirmed removed, 2 cases; no stop after an unknown outcome in `abortNeverConnectedPVs.bash`, 3 cases, and in `consolidatePausedPVs.bash`, 2 cases; a resume read back as `Paused` accepted, 1 case; the return after a consolidation of unknown outcome removed, so that a resume follows, 1 case; a PV that was paused treated as paused by the script, 2 cases; a post in the mode that prints only, 1 case; a post for a PV without fields, 1 case. In `archiverClient.bash`: HTTP 200 without `status` taken as `ok`, 4 cases in four scripts; a request that was not answered returned as a refusal, 6 cases in six scripts; the comparison of the answer of `putPVTypeInfo` left out, 1 case; the comparison of the readback left out, 2 cases; the query parameters of `arc_post_json` left out, 5 cases. SHA-256 of the files tested: `archiverClient.bash` 7666875d, `abortNeverConnectedPVs.bash` c4ab1797, `resumePausedPVsMatchingPattern.bash` b660586f, `consolidatePausedPVs.bash` 68c600ed, `consolidateArchivedData.bash` 160d212b, `changeArchiveStore.bash` 815207dd, `removeMetaFields.bash` 6c621f46 |
| T2 | 2026-12-21 09:06 to 09:12 UTC (01:06 to 01:12 PST); the six rehearsals 08:36 to 09:05 UTC (00:36 to 01:05 PST); the unchanged copy of the series 18:34 to 18:40 UTC (10:34 to 10:40 PST) and its 22 mutated copies 18:41 to 20:13 UTC (10:41 to 12:13 PST) | OpenJDK 21.0.13.1, Tomcat 9.0.124, the local appliance of `scripts/run-local-appliance.bash` on port base 18765 with the WAR files `aa-20261220-6e6fa630-*.war`, `softIocPVX` of PVXS 1.5.3 with `src/resources/test/UnitTestPVs.db`, Python 3.13 with `requests`, `pytz` and `dateutil` for the originals | Passed | `verify_bash_samples.py` with `--script` for the six scripts, `unarchivedPVs` and `archivedPVsNotInList`: 30 comparisons, 0 Failed, 0 Incomplete, of which the 23 checks of the check design (A 3, R 3, P 3, D 6, S 5, M 3); the launcher ended with 143, the IOC with 0, and no JVM of the run was left. The originals were read from commit d1cd363c and are equal to the files of the tree. D5: the ETL JVM read state `T` at 09:10:04 UTC before the script started and again when it ended; the script ran 5.036 s with `--timeout 5`, ended with 3 and named the first PV as left paused; after `SIGCONT` the file of the first PV left `sts`, the file of the second PV was still under `sts` 15 s later, and both read `Paused`. D6: the forwarding proxy stopped the ETL JVM and read state `T` at 09:10:26 UTC, before it passed `consolidateDataForPV` on; it kept `getPVStatus`, `pauseArchivingPV`, `getPVStatus` and `consolidateDataForPV`, and no `resumeArchivingPV`, also 15 s after the file had left `sts`; the script ended with 3; after `SIGCONT` the appliance answered the request the script had abandoned with HTTP 200 and the file left `sts`; the PV read `Paused`, and `Being archived` after the resume of the check. A `putPVTypeInfo` that changes `dataStores` or `archiveFields` left every other field of the `PVTypeInfo` as read, `modificationTime` included (S2, M1). SHA-256 of the files run: `archiverClient.bash` 7666875d, `abortNeverConnectedPVs.bash` c4ab1797, `resumePausedPVsMatchingPattern.bash` b660586f, `consolidatePausedPVs.bash` 68c600ed, `consolidateArchivedData.bash` 160d212b, `changeArchiveStore.bash` 815207dd, `removeMetaFields.bash` 6c621f46, the files of T1; the WARs engine b241ddc8, etl 1f7bc3e4, mgmt 7c9d54b7, retrieval 155c2e06. The six rehearsals found one fault of the driver, a `limit` of -1 that `getPausedPVsReport` refuses with HTTP 400, and no fault of a script; one rehearsal reached a check that reads `sts` 36 s before the end of an hour and waited 96 s for the next one. The run took 6 minutes, not the 40 stated. Series of mutated copies, run after the checks had been recorded as passed without one of them seen failing: `verify_bash_samples.py` then read the folder of the scripts from `ARC_SAMPLES_DIR` (SHA-256 of the runner b09faaff, read after the series; the file was last modified at 18:33:21 UTC, before the first run of the series), and every run used the WARs of the run above. The unchanged copy, with every case, passed 30 of 30 with the script hashes above. 22 mutated copies built by `build-mutants.py` from a table written before the series, with the result of every check and the text of each failure written for each copy beforehand; each ran once with the cases of its script, the script it ran had the SHA-256 recorded for the copy, and every check of every run had the result written for it, 22 of 22. `abortNeverConnectedPVs.bash`: the abort not sent, A1 failed with exit 3 and both names pending, A3 Incomplete; the age rule selecting every request, A2 failed with both requests aborted, A1 Incomplete; a line printed for an empty list, A3 failed on stdout. `resumePausedPVsMatchingPattern.bash`: the resume not sent, R1 failed with exit 3 and both PVs paused, R3 Incomplete; every matching PV resumed, R2, R3 and R1 failed with exit 1 and the refusal `is not paused`. `consolidatePausedPVs.bash`: the consolidation not sent, P1 failed on the files under `sts` and `mts`, P2 failed with exit 0, P3 Incomplete; a refusal not counted, P2 failed with exit 0; exit 1 after the loop, P3 and P1 failed on the exit status. `consolidateArchivedData.bash`: the consolidation not sent, D1 and D2 failed on the files, D5 and D6 Incomplete for want of their exposure (the script ended after 0.043 s; the proxy saw no consolidation request); a PV that was paused treated as paused by the script, D2 failed with `Being archived`; a refused PV not counted, D3 failed with exit 0; a consolidated PV reported as refused, D4, D1 and D2 failed with exit 1; no stop after an unknown outcome, D5 failed with exit 1 and the file of the second PV gone from `sts`, D6 failed with exit 1; no return after a consolidation of unknown outcome, D6 failed with `resumeArchivingPV` among the requests of the proxy, D5 failed. `changeArchiveStore.bash`: the first entry printed only, S1 failed; the post never sent, S2 failed on `dataStores`, S5 Incomplete; a post with `--dry-run`, S3 failed on the changed `PVTypeInfo`; an unreadable `PVTypeInfo` taken as no failure, S4 failed with exit 0; a PV without OLD posted again, S5 failed on stdout. `removeMetaFields.bash`: the post not sent, M1 failed on `archiveFields`, M3 Incomplete; an unreadable `PVTypeInfo` as exit 0, M2 failed; a PV without fields posted, M3 failed on stdout. Each of the 23 checks failed in at least one copy for the reason written. Unproven: the series fails one assertion of a check, not each of them; the series holds no copy for the assertion of the checks of a second run (A3, R3, P3, D4, S5, M3) that the state is unchanged; R3 has no copy of its own and failed with R2. Two runs of the series were void and run again: the wait of the series runner for free ports was faulty, the port probe of `verify_bash_samples.py` failed and no appliance was started. |
| T3 | the loopback part 2026-12-21 06:13 UTC (2026-12-20 22:13 PST); on the real appliance 09:06 to 09:21 UTC (01:06 to 01:21 PST) | Bash 5, `curl` 8.14.1, `jq`, Python 3.13; the environment of T2 | Passed | The ten test files of the Bash samples that existed before this row ran 128 cases, 0 failed, on the files of T1. Nine are unchanged; `test_archiver_client_bash.py` gained the 3 cases of T1 and reads the samples folder from `ARC_SAMPLES_DIR` when it is set. On the real appliance the run of T2 passed the 3 cases of `archivedPVsNotInList` and the 4 of `unarchivedPVs`, each original against its replacement, and `verify_archive_status.py` passed its 22 checks, which run `archivePVList.bash`, on a second appliance of the same build, which it stopped at its end |
| T4 | 2026-12-21 09:22 to 09:39 UTC (01:22 to 01:39 PST); again on the final tree 20:36 to 20:53 UTC (12:36 to 12:53 PST) | OpenJDK 21.0.13.1, Maven 3.9.16 of the wrapper, ShellCheck 0.10.0, Bash 5; the tree after `git rm` of the six originals and `addPostProcessingOperator.py` | Passed | `./mvnw -B -ntp clean verify` ended with BUILD SUCCESS in 16:17 min: 4469 tests, 0 failures, 0 errors, 2 skipped, and the three enforcer rules and the dependency analysis passed. `shellcheck -x` on `archiverClient.bash` and the six scripts gave no finding, and `bash -n` accepted the seven files. After that run `verify_bash_samples.py` (`ARC_SAMPLES_DIR`, the case `documentedChange`), `docs/book/src/scripting.md` and this document changed, so the three were run again on the final tree, with the page at SHA-256 56a21b45 and the runner at fc8c9679: `./mvnw -B -ntp clean verify` ended with BUILD SUCCESS in 16:23 min, 4469 tests, 0 failures, 0 errors, 2 skipped; `shellcheck -x` gave no finding and `bash -n` accepted the seven files. Only the T4 row of this document changed after that run |
| T5 | local part 2026-12-21 20:24 to 20:29 UTC (12:24 to 12:29 PST); the workflows on commit 0ad0f677 21:49 UTC (13:49 PST) for Pages and 22:13 UTC (14:13 PST) for Maven | the environment of T2 with the WARs of its run; `sh scripts/build-book.sh` with the pinned book image, mdbook 0.5.4; GitHub Actions | Passed | `verify_bash_samples.py --script documentedChange` executes the four command blocks of the section Bash scripts that change the appliance of `docs/book/src/scripting.md` (SHA-256 2cebb9e9 at the run; a second-person pass then changed three sentences outside the command blocks, which are unchanged, and the page is at 56a21b45) verbatim, in page order, in one `bash -e` on the appliance: exit 0, nothing on stderr, and the 19 lines the page states (`Aborted` for two pending requests, `Resumed` for two paused PVs of the pattern, `Consolidated ... into MTS` for the two PVs left paused, `consolidated into MTS` for one PV, `consolidated into MTS; left paused` and `consolidated into MTS` for the two PVs of the file, the three entries of `dataStores` as read, as proposed and as stored with `hold=3`, `removed HIHI HIGH LOW LOLO LOPR HOPR`); read independently afterwards: no request pending, the resumed PVs and the consolidated PVs `Being archived`, the two others `Paused`, the bytes read before gone from `sts` and the files under `mts` grown, the `PVTypeInfo` equal to the one read but for `dataStores`, an empty `archiveFields` and `modificationTime`; the launcher ended with 143, the IOC with 0. A first run failed on the check, which had expected an unchanged `modificationTime`: the pause and the resume of the consolidation command store the `PVTypeInfo`; the check was corrected and run once more. This check was not shown failing by a changed page. `sh scripts/build-book.sh`: `checked 1401 links in 23 pages, 0 fail`, and `checked 1403 links in 23 pages, 0 fail` after the pass. The seven test modules of T1 ran again after the change of the runner: 82 cases, 0 failed. Pages run 50907188644 on commit 0ad0f677: the jobs Build the mdBook site and Deploy to GitHub Pages concluded success, and the step Check book links printed `checked 1403 links in 23 pages, 0 fail`. Maven run 50907188834: the jobs Debian 13, Rocky Linux 8.10, JDK 21 and JDK 25 (informational) concluded success, each with `BUILD SUCCESS` and `Tests run: 4469, Failures: 0, Errors: 0, Skipped: 2`. Recheck: `gh run view <run-id> --json jobs` for the conclusions and `gh run view <run-id> --log` for the counts |

##### Closure Evidence

- Landing: commit 0ad0f677, pushed to `origin/master` on 2026-12-21 21:48 UTC (13:48 PST). Observed at 21:48 UTC (13:48 PST) with `git fetch` and `git rev-parse HEAD origin/master`, which printed 0ad0f677 twice, and with `git diff --stat origin/master 0ad0f677`, which printed nothing: `origin/master` holds the 25 changed paths of the commit. T1 to T5 passed. Not verified, as the rows of T2 and T5 record: the series of mutated copies of T2 fails one assertion of each check and holds no copy for the assertion of the checks of a second run that the state is unchanged; the check of the commands of the page was not shown failing by a changed page; the answer of a report for an appliance that does not answer and an HTTP 200 answer without `status` are read from the code. Issue #63 observed CLOSED on 2026-12-21 22:52 UTC (14:52 PST), after its body was synced to the shipped state and a closing comment was posted under Issue authority; the body read back equal to the text sent.

##### GitHub Projection

Title: State-changing sample scripts lack a timeout and outcome contract
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-21)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-21 22:52 UTC (14:52 PST); `gh issue view 63` read #63 CLOSED, label enhancement, milestone none, remote updatedAt 2026-12-21T22:52:02Z, one comment, the body equal to the projected text; earlier record: 2026-10-28 00:36 PDT; `gh issue list` read #63 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:34Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M13 - Appliance status as PVA PVs

Origin: 2aecc361 / M13
Identity History: none
GitHub Issue: #66 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/66)
Status: Complete

##### Summary

The System pages show the appliance's own measures (event rate, dropped samples, write load, stored data and free space, process heap, host load). They are not archived PVs: the appliance keeps a few hours of the process measures in memory and serves them through mgmt calls, and the Operations tab draws them itself, so the viewer, which reads archived PVs from retrieval, cannot show them. The appliance already runs PVA servers: retrieval and mgmt create PVs on the `PVAServer` of `core-pva` (`retrieval/pva/PvaDataRetrievalServlet.java`, `mgmt/pva/`).

The measures do not lie in one place, as the plan review of 2026-12-22 (2026-12-21 PST) read from the code. The engine holds the event rate, the data rate, the PV counts and the seconds of the last write (`EngineMetrics`) and a counter of dropped samples in each channel (`PVMetrics`); the ETL holds, for each store, the total and the usable space of the file system the store lies on (`StorageWithLifetime`), not the size of the data stored; each of the four web applications measures its heap and the load average of the host once a minute (`ProcessMetrics`). The Operations page reads them through mgmt reports. Its total of dropped samples is the sum of per-PV reports read with `limit=1000`, so it is too small when more than 1000 PVs dropped samples. Its heap chart leaves mgmt out: `ProcessMetricsChartData` holds the line for mgmt as a comment since the import of 2015, with no reason recorded, while the page text speaks of four processes. The series it names `system_load (%)` is the load average, not a percentage.

A probe on 2026-12-22 (2026-12-21 PST) (a clone of commit 548b1cdc with one test PV added to the mgmt `PvaServlet`, updated each second; the WARs of that clone on the local launcher, whose four components are four JVMs, with `EPICS_PVA_AUTO_ADDR_LIST=NO` and `EPICS_PVA_ADDR_LIST=127.0.0.1`) showed the premise: `pvxget` of PVXS 1.5.3 read the PV as `epics:nt/NTScalar:1.0` with a double value; `archivePV` with `pva://` reached `Being archived` after 96 s with `usePVAccess` true and `DBR_SCALAR_DOUBLE`; retrieval answered 34 samples whose values and seconds rose by 1. In one JVM a `PVAClient` read the PV of a `PVAServer` of the same class loader, with the address list of `pom.xml`, which adds the multicast group `224.0.1.1,1@127.0.0.1`. Not read by the probe: a client and a server of two web applications in one Tomcat, the layout of the integration tests; more than one search with the unicast address alone; whether an update that changes only the alarm severity is archived.

The first two readings of step 1 ran on 2026-12-22 01:04 to 01:15 UTC (2026-12-21 17:04 to 17:15 PST), on three starts of the launcher with the WARs of the probe clone, whose test PV rose by 1 each second for ten seconds and then kept its value with alarm severity 3 for ten seconds, its time stamp advancing each second. In each start `pvxget` read the PV, `archivePV` with `pva://` reached `Being archived` after 100, 102 and 101 s, with the connection first established 96 to 98 s after the request, and the launcher ended with 143. An update that changes only the severity is archived: retrieval answered every second as a sample of its own (55, 54 and 54 samples in the window read), with severity 3 and the kept value in the ten seconds of the kept phase and severity 0 with the rising value in the others. The third reading, of the viewer and the Operations page for the check design of T5, is the next paragraph.

The third reading of step 1 ran on 2026-12-24 03:31 to 03:48 UTC (2026-12-23 19:31 to 19:48 PST), and 04:04 to 04:08 UTC (20:04 to 20:08 PST), as four starts of one appliance by `scripts/ui-appliance.sh --count 10 --working-tree --source-root` on a copy of the tree (`diff -r` empty before each start), with the soft IOC `scripts/ui-contracts/regress/m3/softioc-m3.sh`, Tomcat 9.0.124, Chromium 156.0.8078.4 and playwright-core 1.64.1. One start was planned; the second and the third read what the start before had left unread, and the fourth, which the owner ordered, read the axis of one signal; two of its five readings, of a PV the start had not archived, read nothing and are a fault of the probe. The WARs were built from the working tree at 03:28 UTC (19:28 PST) by `./mvnw -B -ntp -o package -DskipTests` as `aa-20261224-548b1cdc` (SHA-256 mgmt 0f6e9d941efff3ba, retrieval a0e11bd9800d4945, engine 752ea31ac772b7c2, etl dc50092b9b1242a0). In them `StatusPVs.class` (57965d7ac5229069), `GetApplianceProps.class` (be649ab7c81f8af0), `operations.js`, `widget.js`, `draw.js`, `series.js` and `viewer.js` equal those of the tree by SHA-256. The mgmt WAR of T3 and T4 (3122b3d0f9edb0f6) holds other bytes of the two classes (26efa8c2f3d1e6cc and 91eac9fee0a3fef8), and its `GetApplianceProps.class` does not hold the name `status_pv_prefix`; its `PvaServlet.class`, the `BPLServlet.class` of mgmt and of the engine and the two `DroppedEventsTotals.class` are the bytes of the new WARs. The probe judged nothing, no start reported a page error, and no value it read is an expected value of T5. It read:

- Samples: `AnalyzerFixtureData` wrote the history of `SR:GEN:SINE`, `SR:GEN:SLOW` and `SR:GEN:NORMAL` (unit V, a sample every 10, 60 and 10 s) and of `SR:GEN:BASIS:01` (mm) into the LTS store of the run, each with the CSV file of its rows; the history ends at 00:00 UTC of the day. Over a window of 20 minutes `getData.json` answered 121, 21, 121 and 121 samples, and the first and the last values of the three signals in V equal the CSV rows of the same seconds in every digit.
- Data of the drawing: an address without `interval` requests `meanSample_2` of each PV and draws each sample 1 s after its time; `sample=raw` alone requests the means and the raw samples; with `interval=raw` only the raw samples are requested, and the first sample of the window is drawn at the left edge of the plot.
- Control: the checkbox `Stacked areas` is in `#displayOptions` from the load of the page and is visible only after the tab `Options` of the settings is chosen. Checked, it draws three `path.stack` and writes `stack=true` into the address; unchecked, it removes both. With `stack=true` in the address it is checked.
- Drawing: one `svg[data-chart-canvas]` for each panel and one `path.stack` for each layer, in the order of the `pv` of the address, the first at the bottom; the fill follows the position, not the name, and an address with the order reversed reverses the layers. The `d` of a layer holds only `M`, `L` and `Z` with three decimals, and a step line gives two vertices at a time. Each grid line is a `line.grid` whose `y1` is the height of its value, and its label is a `text.axis` 4 px below it, an integer with U+2212 for the minus sign. The scales read were 4.65, 5.2 and 6.93 px for 1 V.
- Marks: each sample is a `path.dot` with `transform=translate(x,y)`, not rounded, its stroke that of its series. A Shift+click on a sample, or `pin=NAME@time` in the address, draws a `g.pin` with such a transform and the own value of the sample with three decimals as its text, and adds a line to `.tool-pins`. The pointer over the plot shows `circle.hover-point` and the tooltip `.canvas-tip` with the own value of each signal; the page shows times in the zone of the browser.
- Units: with a signal in mm added, one panel holds the axis of V on the left and that of mm on the right, each with its own layers.
- Smooth: with `stack=true&shape=smooth` the layers and the lines hold only `M`, `L` and `Z`, the note `A stacked drawing draws a smooth line as a straight one.` is a `p.chart-note` in `#trend-chart` under the plot, and the address keeps `shape=smooth`. Without `stack` the lines hold `C` and no note is shown.
- Split: with `stack=true&split=signal` three signals give three panels and one signal one panel, without a `path.stack` and without a note.
- Axis: the axis of `SR:GEN:SLOW` and `SR:GEN:NORMAL` drawn without stacking starts at 0 as well, so these two signals do not show that a stacked axis holds zero. `SR:GEN:SLOW` alone does: its axis carries the labels 7 to 11 without stacking and 0 to 12 with `stack=true`, where it is drawn as one `path.stack`.
- Operations page: the row `Samples per second` holds one link `History` with the address `analyzer.html?pv=ArchApp%3Aappliance0%3Aengine%3AeventRate&from=...&to=...&stack=true`, `from` and `to` 24 hours apart; the page reads `/bpl/getApplianceProperties`. The link opens the viewer of retrieval with `1 signals retrieved.`, `Stacked areas` checked and one `path.stack`. The PV had been sent to `archivePV` with `pva://` and was `Being archived`, with the four fixture PVs, 90 s after the request in each start.
- Card: on the Analyzer the Line row of the card of the chart options ends with the sentence on Stacked areas. The Operations page holds a button of that card; the probe did not open it.
- Tools: every call the driver of T5 is to use ran once (the launcher with `--source-root`, the generator, the address, the tab and the checkbox, the pointer, Shift+click, the link followed), and `build-mutants.py` built one copy from one row with its two hashes.
- Not read: the rule of the names in the link, which needs a prefix or an identity with a character outside a PV name, and the card of a chart without the tools on a real page.

The publisher of step 3 was read on a real appliance on 2026-12-22 02:02 to 02:18 UTC (2026-12-21 18:02 to 18:18 PST): the launcher with the WARs of the working tree, 20 PVs of `src/resources/test/UnitTestPVs.db` archived over Channel Access. `pvxget` read `ArchApp:appliance0:engine:pvCount` 20, `engine:connectedPVCount` 20, `engine:writePeriod` 10, the four heap PVs and `host:loadAverage` 1.3916, where `/proc/loadavg` read 1.39 and the reports of the same minute the same values, each with severity 0 and its unit. The first reading, 10 s after the servlet starts, found the three components still answering HTTP 500 and gave INVALID; the process measures need the first minute of each component. The ETL names no store until some minutes after the first PV is archived: its storage report answered `[]` up to 332 s after the archive request and the three stores at 347 s, and 48 s after ready on a second start with the PVs already archived; the PVs of a store exist from that answer on, and then `store:STS:totalSpace` read 1967844524032, the size `df -B1` gives for the store folder. The fixture PVs post faster than their sampling period, so `engine:droppedBuffer` rose (5088, later 12512 after the second start). These reports are kept as the fixtures of T1 in `src/resources/test/status-pvs`.

The Node cases of step 4 ran on 2026-12-22 21:44 UTC (13:44 PST) with Node of the host: `node --test` of `src/test/js/analyzer/stack-address.test.mjs` (SHA-256 37a42bf931775872) and `stack-layers.test.mjs` (SHA-256 8aee8e7f9c24d0bd), 8 cases, passed on the working tree (`state.js` 6cda0a16170a0eeb, `series.js` d28c8770ce2d7a3b). The expected layers of the 4 cases of `stackLayers` were worked by hand from the samples and the rule of `heldObservation` before the first run, and the first run passed. One series of 5 mutated copies, built by `build-mutants.py` from a table written before the series, each copy with the SHA-256 recorded for it, each failing the cases predicted and no other: the reading of `stack` fixed to false, address cases 1 and 3; `stack` written for every value, address cases 2 and 3; the low of a layer fixed to 0, the four layer cases; the interpolation left out, layer case 2 alone; the end of a run before a gap not honoured, layer case 3 alone. Unproven: address case 4 (the declaration) and the reading of the values `1`, `True` and the empty value; in layer case 4 the three clauses of a missing value, which only the copy of the low reaches. `bash scripts/ui-routine-checks.bash` then passed 275 tests, `bash scripts/ui-static-checks.bash` 566, and `./mvnw -B -ntp -q -o compile` ended with 0 with the key `status_pv_prefix` in `GetApplianceProps`. The link of the Operations page has not been read on a real page; the WARs of T3 and T4 do not hold the key.

The Node cases of step 4 ran again after the review, on 2026-12-23 00:18 to 00:19 UTC (2026-12-22 16:18 to 16:19 PST) with Node of the host. Before the correction (`series.js` d28c8770ce2d7a3b) the 11 cases (`stack-address.test.mjs` SHA-256 38aa5fe350206ef4, 5 cases; `stack-layers.test.mjs` SHA-256 cb6d0f0c1711152e, 6 cases) gave 8 passed and 3 failed: the gap case, the case of a run that ends while the series above has no sample, and the case of a signal without a value, each for the second entry it expects. After it (`series.js` 2c418da4d48775a0, `state.js` 6cda0a16170a0eeb, `draw.js` 72d56133de5b2820) the 11 cases passed. The expected layers of the changed and of the added cases were worked by hand before the run. One series of 8 mutated copies of these bytes, built by `build-mutants.py` from a table written before the series, the unchanged copy passing 11 of 11 first, each copy with the SHA-256 recorded for it, each failing the cases predicted and no other: the reading of `stack` fixed to false, the case of `stack=true` and the case of `split`; `stack` written for every value, the case of the default, the case that removes `stack` and the case of `split`; `stack` left out of the parameters that are cleared, the case that removes `stack` alone; the low of a layer fixed to 0, five layer cases, all but the gap in the only series; the interpolation left out, the interpolated case alone; the end of a run before a gap not honoured, the gap case alone; a run not ended where the next run of the series starts, the gap in the only series alone; the times where a value ends not limited to those before the last sample, the six layer cases. Unproven: the case of the declaration and the reading of the values `1`, `True` and the empty value; in the case of a signal without a value the three clauses one by one; and `split=signal` with one drawn signal, which is in `draw.js`. A run of the d3 bundle that is not a kept check drew a layer with two entries at one time with the three curves of `draw.js` (step, straight, smooth); the paths of the area and of the line hold no NaN. `bash scripts/ui-routine-checks.bash` then passed 278 tests and `bash scripts/ui-static-checks.bash` 566. The link of the Operations page has not been read on a real page.

The Node cases of step 4 ran a third time after the second review, on 2026-12-23 01:49 to 01:50 UTC (2026-12-22 17:49 to 17:50 PST) with Node of the host. Before the correction (`series.js` 2c418da4d48775a0) the 12 cases (`stack-address.test.mjs` SHA-256 38aa5fe350206ef4, 5 cases; `stack-layers.test.mjs` SHA-256 16988eeebc4d0224, 7 cases) gave 11 passed and 1 failed: the added case, whose gap is 1.001 s, for the entry of the series at the time its value ends and for the first of the two entries of the layer above it. After it (`series.js` 9bd808208592928c, `draw.js` 7640b955fc2e6fd7, `state.js` 6cda0a16170a0eeb) the 12 cases passed. The expected layers of the added case were worked by hand before the run. One series of 9 mutated copies of these bytes, built by `build-mutants.py` from a table written before the series, the unchanged copy passing 12 of 12 first, each copy with the SHA-256 recorded for it, each failing the cases predicted and no other: the eight copies of the series before it failed the cases they failed then, and the added case failed with two of them, the low of a layer fixed to 0 (six layer cases) and the times where a value ends not limited to those before the last sample (the seven layer cases); the ninth copy, which decides the end of the last run by the difference of the two times, failed the added case alone. The runner cut the output of two copies, the two with the most failures; both ran again alone with the output kept whole, and the failing cases were read from that. Unproven as before, and also the values the axis of a stacked unit is made from, which are in `draw.js`. A run that is not a kept check compared 20000 generated sets of series (seed 20261223, half of them with values below zero, with gaps that are and that are not a whole number of milliseconds): of 568624 pairs of a series and a time of the drawing, the layer and `heldObservation()` differ at 6633, each of them the end time of a gap that is not a whole number; no entry lies outside the extent of zero and the tops of all entries, and in 466 sets an entry lies outside the extent of zero and the first entries alone. `bash scripts/ui-routine-checks.bash` then passed 279 tests and `bash scripts/ui-static-checks.bash` 566. After the third review the header comment of `stack-layers.test.mjs` was corrected (SHA-256 9742210d7d81648a; the lines that are not comments are unchanged, compared with `diff`); on 2026-12-23 06:02 UTC (2026-12-22 22:02 PST) the 12 cases passed on these bytes and `bash scripts/ui-routine-checks.bash` passed 279 tests. The series of mutated copies was not run again.

The checks of step 4 ran a fourth time after the fourth review, on 2026-12-23 08:45 to 09:07 UTC (00:45 to 01:07 PST), with Node and OpenJDK 21 of the host. Two samples at one time: before the correction (`series.js` 9bd808208592928c; `stack-layers.test.mjs` c378de10c6285697, 8 cases) the 13 Node cases gave 12 passed and 1 failed, the added case, for a second entry of the upper layer at that time; after it (`series.js` bc91348d616b799b) the 13 passed, and one series of 10 mutated copies of these bytes, the unchanged copy passing 13 of 13 first, each failed the cases predicted and no other; the tenth copy, which lists an end for every run that another follows, failed the added case alone. The low of a layer: the two added cases failed before the function existed with "layerLowAt is not a function", which reproduces no defect, because the defect is in `draw.js`. On the final bytes (`series.js` 8cc010421745bac6, `draw.js` 279b8e57cb926bf8, `state.js` 6cda0a16170a0eeb; `stack-address.test.mjs` 38aa5fe350206ef4, 5 cases; `stack-layers.test.mjs` 81f75be3ef4a28a4, 10 cases) the 15 cases passed, and one series of 12 mutated copies ran, built by `build-mutants.py`, the unchanged copy passing 15 of 15 first, each copy with the SHA-256 recorded for it. Nine failed the cases written before the series. Three predictions were wrong, because the rows of the earlier series had not been derived again against the two added cases, which read the runs of `stackLayers`; they are kept beside the corrected ones, and the same copies ran again unchanged with the corrected result: the low of a layer fixed to 0 also fails the interpolated case of the low (0.75 where 1.75 is expected), the interpolation left out also fails that case (1 where 1.5 is expected), and the times where a value ends not limited also fail the held case of the low (a number where none is expected after the last entry). The two added copies: the low read without interpolation failed the interpolated case of the low alone, and the entry at the time itself not read failed the held case of the low alone. Unproven: that the low is none outside the runs, and the use of the low for a pin, which is in `draw.js`. The names: on `StatusPVs.java` before the correction, `./mvnw -B -ntp -o test -Dtest=StatusPVsTest` gave 16 cases, 15 passed and 1 failed, the added case at its second assertion (`StatusPVsTest.java` line 344, after the count of the names), for a name that holds the dots. After it (`StatusPVs.java` ad22178402a80b15, `StatusPVsTest.java` 147f6efd8d7a6a4e) the 16 passed. One mutated copy in a scratch copy of the tracked and new files, the unchanged copy passing 16 of 16 first and the file read having the SHA-256 recorded for the copy: the identity taken as it is failed the added case alone, at the same assertion. The rule of the link (`operations.js` 0e828b1b927b5bae) is executed by no kept check; a run of its expression that is not a kept check gave `LBNL_AA:app_lbl_gov:engine:eventRate` and left `ArchApp:appliance0:engine:eventRate` as it is. T3 and T4 ran on WARs built before this correction and were not run again: with the prefix `ArchApp` and the identities `appliance0` and `appliance1` the rule changes no name. That `archivePV` refuses a name with such a dot was read in `PVNames.java` and `ArchivePVAction.java` and not executed. `bash scripts/ui-routine-checks.bash` then passed 282 tests and `bash scripts/ui-static-checks.bash` 566.

The checks of step 4 ran a fifth time after the fifth review, on 2026-12-23 17:46 to 18:19 UTC (09:46 to 10:19 PST), with Node 24.16.0 of the host. A run that ends at the time the next one starts: before the rewrite (`series.js` 8cc010421745bac6; `stack-layers.test.mjs` 6efaae83bdf9c709, 12 cases) the 12 Node cases of the layers gave 10 passed and 2 failed, the two added cases: held, the first run of the lower series held one entry and none at the shared time; interpolated, the low of the layer above read 6 between the two times where 5 is expected. The third defect of that input, the sample of the first value drawn at the height of the second, was read on those bytes from the tops of the layer, which held one value, 7, for the time of both samples; the case of the heights reads a function that did not exist before the rewrite and so reproduces nothing there. On the final bytes (`series.js` ae789573915d9242, `draw.js` ae82de669bee101c, `state.js` 6cda0a16170a0eeb; `stack-address.test.mjs` 38aa5fe350206ef4, 5 cases; `stack-layers.test.mjs` a294c2b22166baa1, 19 cases) the 24 cases passed. The expected layers of the 10 earlier cases were worked again by hand from the rule and agreed with the first run of the rewritten code; so did those of the 8 added chosen cases. The 19th case draws 20,000 sets from the seed 20261223 (22,268 series with two samples at one time, 38,828 runs, held and interpolated) and compares, with values computed from the samples without the runs, the layers between the times, the entries at every time, the value every sample is drawn at and three kinds of pin; that comparison of the entries, of the samples and of the pins follows the rule as the same author wrote it a second time, and the comparison between the times does not. One series of 20 mutated copies ran, built by `build-mutants.py`, the unchanged copy passing 24 of 24 first, each copy with the SHA-256 recorded for it: the 3 of `state.js`, the 2 of `layerLowAt` whose lines the rewrite kept, and 15 of the rewritten lines. Each failed the cases written before the series and no other. The series ran three times: on a test file whose comparison code had another form (7a4e956bf87cf3b7), on that file before its last chosen case was added (1a9972e82a81f48b), each time with every copy failing the cases written for it, and on the final bytes after the unchanged copy passed again; the run recorded here is the last. In the first two runs two copies were failed by the generated case alone, because no chosen case held two samples of one run at one time: every sample of a run that leaves taken for its last (set 5, held: a sample drawn at 14 where 12 is expected), and the arriving value read from the last sample at a time (set 2, held: a pin at 5.5 where 8.5 is expected). The owner then added a chosen case, of two connected samples at one time in a series and in the one above it; the predictions of all 20 copies were derived again against it before the last run, and three name it: those two copies, in which the first sample of the upper series is drawn at 7 where 3 is expected, and the copy without a leaving sum. The plan named 18 copies and counted the two of `layerLowAt` among the lines that go; they stay, and the case of the pin of a sample holds one assertion more than planned, without which the copy that never looks for the sample of a pin passed it. Against the code before the rewrite, on 4,714 sets without two samples at one time (seed 77), run once on the final bytes and not kept as a check: held, the layers between the times are the same everywhere; interpolated, they differ at 3,038 places, each in an interval at whose end a lower signal starts; of 26,947 samples, in each shape 948 are drawn at another value, 707 where a lower value ends at the time and the run of the sample goes on and 241 where a lower signal starts at the time and the sample is the last of its run. `bash scripts/ui-routine-checks.bash` passed 291 and `bash scripts/ui-static-checks.bash` 566 on the final bytes. The link (`operations.js` bc5ee1fedb40bff3): a run of its pattern, read from the file and not a kept check, gave `p:h_x:engine:eventRate` for an identity with one character outside the Basic Multilingual Plane, and left `:appliance0:engine:eventRate` as it is. Unproven: the call of `layerHeight` and everything else in `draw.js`, and the rule of the link in `operations.js`, which no kept check executes. T1, T3 and T4 did not run again: `StatusPVs.java` and `PvaServlet.java` have the bytes of their last run.

The checks of step 4 ran a sixth time after the sixth review, on 2026-12-23 19:40 to 19:42 UTC (11:40 to 11:42 PST), with Node 24.16.0 of the host. A sample alone above a sample alone: on the code before the correction (`series.js` ae789573915d9242) the 28 Node cases gave 24 passed and 4 failed, the three added chosen cases that hold a sample alone above a series that has a sample at its time without going on, and the generated case. In the first, the samples of the upper series were drawn at 3, 3 and 5 where 5, 5 and 5 are expected; in the second, above a run that ends with two connected samples of 1 and 6, at 4 where 9 is expected; in the third, above a run of 4 that ends where a sample alone of 0 follows, at 7 where 3 is expected. The fourth added chosen case, of a value below zero and a zero, and the added assertion of the case of the sample alone, on a run that ends the gap after its last sample, passed on that code and rest on their mutated copies. On the final bytes (`series.js` a6fabe19f0c4951e; `stack-layers.test.mjs` c52b08fabe665311, 23 cases; `draw.js`, `state.js` and `stack-address.test.mjs` as in the fifth run) the 28 cases passed. The generated case draws its values from -3 to 5 with the same seed and the same counts of sets, and computes the value of a series at a time from its last sample there. One series of 24 mutated copies ran, the unchanged copy passing 28 of 28 first, each copy with the SHA-256 recorded for it: the 20 of the fifth run, whose predictions were derived again against the added cases before the series (five of them name added cases, and the copy that leaves the arriving value out of the sum at the time is built on the changed line), and 4 added ones: the sum at the time as it was before the correction (the three reproducing cases and the generated case), a last sample of zero read as no sample (the case of the zero: 7 where 3 is expected), the first of the connected samples taken for the last (the case of the two connected samples: 4 where 9 is expected), and a leaving value stacked as its size (the case of the value below zero: 5 where 1 is expected). Each of the 24 failed the cases written before the series and no other; none is failed by the generated case alone. `bash scripts/ui-routine-checks.bash` passed 295 and `bash scripts/ui-static-checks.bash` 566 on the final bytes. Unproven, as after the fifth run: the call of `layerHeight` and everything else in `draw.js`, and the rule of the link in `operations.js`. Finding 1 of the sixth review, that with Line Smooth the low of a layer and the top of the layer below it are two curves, is open and nothing of that drawing is changed.

The corrections after the seventh review were read on 2026-12-23 20:28 to 20:34 UTC (12:28 to 12:34 PST) by two probes that are not kept checks, in Chromium 156.0.8078.4 with playwright-core 1.64.1: `draw.js` drawn alone on a page, and the page of the Analyzer (`archViewer.html`, `viewer.js`) with the three HTTP answers of the appliance (`getApplianceInfo`, `getMetadata`, `getData.json`) supplied by the browser route, each on a copy of the code before the correction and on a copy of the final bytes (`draw.js` f489f813879695bf, `widget.js` 319f5192628deb98). Before the correction, stacked with Line Smooth, plot of 900 by 250: with A at 1, 4, 9, 0 and B at 0, 1, 6 from the third time of A, a quarter into the interval after the start of B the area of A reached up to 58.25 and the area of B lay from 90 to 97.5, inside it; with A at 0, 10, 0 and B at 0, 0, 20, halfway to the second sample the area of B lay from 159 to 174.25, under the top of A at 159. Drawn straight the two areas of the first input met (75.75 and 75.5, read every quarter of a pixel) and B had no area at that place in the second. On the final bytes every path of the stacked drawing with Line Smooth equals that of Line Straight, on those two inputs and on 300 sets drawn from the seed 20261223 (4,214 paths, values from -3 to 5, lost connections and samples at one time; before the correction 294 of the 300 sets differed); the note is on the page with Smooth and absent with Straight; a drawing that is not stacked keeps its curves, with the same paths as before the correction. On the page of the Analyzer, opened with `shape=smooth` and `stack=true`, the paths equal those of `shape=line`, the address and the Line option keep `smooth`, the card of the chart options holds the sentence on Stacked areas, and Plot as SVG and Plot as PNG gave files with the SHA-256 of those saved with `shape=line` (7f0d465bf30a0287 and e8eb3d716281dcdf); the note is not in the SVG. No page reported an error. `bash scripts/ui-routine-checks.bash` passed 295 and `bash scripts/ui-static-checks.bash` 566, and `sh scripts/build-book.sh` checked 1403 links with 0 failed. No kept check executes `draw.js`: the straight drawing of Smooth and its note are unproven until T5 holds them. `series.js` and the Node cases are unchanged, so the series of mutated copies did not run again.

The recommendation of the eighth review was read on 2026-12-24 01:32 UTC (2026-12-23 17:32 PST) by one probe that is not a kept check, in Chromium 156.0.8078.4, on a copy of the final bytes (`widget.js` b11f94c8005201b0; `diff -r` of the copy against the shared files printed nothing). On the Analyzer page, with `shape=smooth` and `stack=true`, the Line row of the card of the chart options ends with "With Stacked areas, Smooth is drawn as Straight, with a note." and the note is under the plot. On a chart built by `createChart` without `tools`, the Line row ends with "Points draws the samples only." and the page holds no Stacked areas control. No page reported an error. After it, in the same minute, the 28 Node cases of step 4 passed, `bash scripts/ui-routine-checks.bash` passed 295 and `bash scripts/ui-static-checks.bash` 566, and `sh scripts/build-book.sh` checked 1403 links with 0 failed. No kept check reads the card with and without the tools.

The assertions of the Node cases of step 4 that the records above name as unproven were proved on 2026-12-24 21:09 UTC (13:09 PST), by the order of the owner: one series of 11 mutated copies built by `build-mutants.py` from a table written with its predictions before the series, in a copy of the static content, of `src/test/js` and of `docs/analyzer-address.openapi.json` (`state.js` 6cda0a16170a0eeb, `series.js` a6fabe19f0c4951e, the declaration 69664785450adff3, `stack-address.test.mjs` 38aa5fe350206ef4, `stack-layers.test.mjs` c52b08fabe665311, the bytes of the tree). The unchanged copy passed 28 of 28; the file each run read had the SHA-256 recorded for its copy; each copy failed the cases written for it and no other, the case it was written for at the assertion named. The declaration: the default of `stack` given as true failed the case of the declaration at the schema, and the parameter left out of the list of the page failed it at the list. The reading of the address: `stack=1`, `stack=True`, the empty value and `stack=false` read as true each failed the case of the default at its own query, and an address without `stack` read as stacked failed it at `pv=A` and with it the two cases that read an address without the parameter. The case of a signal without a value, one copy for each clause: the last run of a series never ended, where A keeps its value after 25 (with the three other cases that hold a time later than the gap after a last sample); a series given the value of its first sample before it, where C gets entries at 0 and 10 (with the four other cases in which a series starts after another); a series without a sample given a layer of no height, where D gets a run (with the generated sets). The low outside the runs given as 0 failed the case of the held low at -1 and 41 and the case of the pin at 20. What the records name beside these, the call of `layerHeight` and the rest of `draw.js` and the rule of the link in `operations.js`, is what T5 took or names as not covered.

Step 5 was written on 2026-12-25 09:37 to 09:50 UTC (01:37 to 01:50 PST): the page `docs/book/src/status-pvs.md` (8125306e2b903dd2), a reference page with the form of the names, the key of the prefix, the 18 measures with their units and meanings, the conditions of INVALID, and the archiving with `pva://`; its entry in `SUMMARY.md`, the key `mgmt.pva.StatusPVs.prefix` in the list of `configuration.md`, the term Status PV in the glossary and one item under Monitoring in `operating.md`. The three commands of the page ran as it shows them on one appliance of `scripts/ui-appliance.sh` with the WARs `aa-20261224-548b1cdc` of `target`, and the outputs of the page are those of that run: `pvxget` of `ArchApp:appliance0:engine:pvCount` answered the structure with the value 2; `getApplianceProperties` answered `status_pv_prefix` `ArchApp`; `archivePV` with `pva://` answered `Archive request submitted`, `getPVStatus` read `Being archived` with `appliance` `appliance0` 90 s later, and the PV then read 3. `sh scripts/build-book.sh` checked 1463 links in 24 pages with 0 failed. The page had its second-person pass on 2026-12-25.

The Operations page is served by mgmt with `connect-src 'self'`, the archived samples are served by retrieval on another port, and mgmt has no call that answers samples to a browser; `analyzer.html` forwards to the viewer of retrieval for the same reason.

##### Scope

Publish the status measures of the table below as PVA PVs on the PVA server of mgmt, updated every 60 s, so that an operator archives them through `pva://` on the same appliance and the viewer plots them over any span.

- The publisher runs in mgmt. Every 60 s it reads the reports that the Operations page reads, each component with a time limit of 5 s of its own, and its own process measures. The totals of dropped samples come from a new mgmt call, `getDroppedEventsTotals`, that reads a new engine report of the counters of every channel, with no limit, and adds the PVs that the engine paused for a type change, which have no channel.
- A PV is named `<prefix>:<identity>:<measure>`, with an underscore in place of every character of the prefix and of the identity that the name of a PV of the appliance cannot hold. The prefix is the key `org.epics.archiverappliance.mgmt.pva.StatusPVs.prefix` of `archappl.properties`, default `ArchApp`; the identity is the appliance identity. Each PV is an `epics:nt/NTScalar:1.0` with a double value, the time of the reading, an alarm and its unit.
- When a component does not answer within its time limit, its measures keep their value and take the alarm severity INVALID; the measures of the other components are updated.
- The status PVs are PVs like any other once they are archived: the PV counts and the event rate include them.
- The appliance does not request their archiving by itself. The book lists the names and the procedure with `archivePV`.
- The Samples lost table of the Operations page and the Samples dropped row of the System page read those totals, so they no longer end at 1000 PVs, and a sample that the report of the slow PVs repeats is counted once.
- The Trend of the viewer of retrieval gains a stacked area drawing of the selected signals (`d3` `stack` and `area`, which the vendored bundle holds), and the Operations page links to the viewer with the event rate PVs of the appliances of the cluster drawn that way.

| Measure | Unit | Source | Meaning |
| --- | --- | --- | --- |
| `engine:eventRate` | events/s | engine metrics | the sample rates of all channels added up |
| `engine:dataRate` | bytes/s | engine metrics | the storage rates of all channels added up |
| `engine:pvCount`, `engine:connectedPVCount`, `engine:disconnectedPVCount`, `engine:pausedPVCount` | count | engine metrics | the channels of the engine and their connection state |
| `engine:writeSeconds`, `engine:writePeriod` | s | engine metrics | the seconds of the last write of all sample buffers, and the period between two writes |
| `engine:droppedTimestamp`, `engine:droppedBuffer`, `engine:droppedTypeChange` | count | the new totals | samples dropped since the engine started, for a wrong time stamp, by buffer overflow and after a type change; 0 again after a restart of the engine; a PV that the engine paused for a type change has lost its count with its channel |
| `store:<name>:totalSpace`, `store:<name>:availableSpace` | bytes | ETL storage metrics | the size and the usable space of the file system of the store `<name>`; stores on one file system report the same values |
| `engine:heapUsedPercent`, `etl:heapUsedPercent`, `retrieval:heapUsedPercent`, `mgmt:heapUsedPercent` | % | process metrics of each component | the used share of the maximum heap at the last reading of the component |
| `host:loadAverage` | load | process metrics of mgmt | the load average of the host of mgmt over one minute |

With the three stores of the default policy these are 22 PVs for an appliance.

Out of scope: a separate soft IOC fed from the mgmt calls; Channel Access names for the measures; monitoring whether the appliance runs, which stays outside it because a self-archived measure records nothing while the appliance is down; the size of the data stored in each store, which the appliance does not compute and which would take a row of its own; a stacked drawing of the stores; an automatic archive request at startup; the heap chart of the Operations page, which leaves mgmt out.

##### Completion Criteria

- Each measure of the table is a PVA PV with the name, type, unit and update period stated, readable with a PVA client that is not the appliance.
- An operator archives them with `archivePV` and `pva://`, and the viewer plots them from retrieval.
- A component that does not answer shows as severity INVALID on its measures and on no other, in the PV and in the archived samples.
- The totals of dropped samples of the Operations page and of the System page equal the sum over all channels when more than 1000 PVs dropped samples.
- The Trend draws the selected signals as stacked areas, and the Operations page opens it with the event rates of the appliances.
- Two appliances of a cluster publish names that differ by the identity.
- The PVA services of mgmt and retrieval that existed before answer as before; a stopped appliance leaves no thread of the publisher; a restarted appliance publishes again.
- The book states the names, units, meanings and the archive procedure. The default suite, the integration test and the workflows pass.

##### Dependencies And Decisions

- Origin: recorded on 2026-10-12 at the owner's direction, who chose publication by the appliance's own PVA server over a separate soft IOC.
- Decision Date 2026-10-13: the stacked areas of the event rate and the stored data over time are part of this item, because the history they need is what this item archives.
- D8 (Decision Date 2026-11-16): the row is part of release Ghost (M20).
- Decision Date 2026-12-22 (2026-12-21 PST): after the plan review against the code and the probe, the owner chose: mgmt publishes every measure from the reports the Operations page reads; the measures are the numeric ones of the table, with the heap of mgmt included; the name carries a prefix set in `archappl.properties` and the appliance identity; the update period is 60 s; the operator requests the archiving; a measure of a component that does not answer keeps its value with severity INVALID; the status PVs count in the PV counts and the event rate. The total of dropped samples is read from the engine over all channels, and the cut at 1000 PVs in the Operations page is repaired in this row. The stores are published as the file system values that the ETL reports, and the stacked drawing shows the event rate only; this narrows the decision of 2026-10-13, whose stored data by store the appliance does not compute. The stacked drawing lies in the viewer of retrieval with a link from the Operations page, because the Operations page cannot read archived samples.
- Decision Date 2026-12-22 (2026-12-21 PST): while step 2 was read the owner chose two points. The Samples dropped row of the System page reads the same totals as the Operations page, because it sums the same reports with the same limit and counts the samples of the slow PVs a second time. The totals are made in mgmt, which adds to the counters of the engine the PVs that the engine paused for a type change, so that the pages and the status PVs show the count the Type change report shows.
- Decision Date 2026-12-22 (2026-12-21 PST), before the driver of T3: the owner chose four points. The driver is a Bash script with a Perl program for the comparison of JSON and time stamps, under `scripts/ui-contracts/regress/m13/`. C11 pauses and deletes the 10 Hz record of C10 before the restart, because that record would raise the total again and add a PV to the counts. The readiness of C1 waits for the store PVs, which exist only after the ETL names its stores, for at most 10 minutes, and at the bound C1 judges what it finds. The run of T3 is about 35 minutes, not 20. Corrected with them, from the Scope: a stopped ETL makes `etl:heapUsedPercent` INVALID as well as the store PVs, which the row of C9 had left out.
- Decision Date 2026-12-22 (2026-12-21 PST), after two probes in the private namespace: the owner chose two points. The values and time stamps are read with `pvget -M json` and `pvmonitor -M json` of EPICS base 7.0.10 and the type and unit with `pvxget`, because the PVXS tools print a double with six digits, which cannot show the equality C5 and C8 claim. The clause of C1 that no other PV carries the prefix is removed and recorded as not verified by T3, because no client gets the list of PVs of the mgmt server, and the readiness of C1 is that each name answers `pvxget`.
- Decision Date 2026-12-22, after a probe of the layout of T4: the owner chose two points. Case 1 of T4 holds when both names answer and the two channels are connected to different server addresses, because without the comparison of the addresses the case could not fail. T4 gains one mutated copy, which leaves the identity out of the names, so that cases 1 and 2 are seen failing; case 3 is not proved by it.
- Decision Date 2026-12-22, before the code of step 4: the owner chose five points. The stacked drawing has its own boolean address parameter `stack` (default false) and a checkbox among the display settings of the Trend, independent of `split`. The visible signals of one unit are stacked in series order, the first at the bottom, each unit on its own axis; with `split=signal` nothing is stacked. A signal that holds no value at a time adds nothing there and its own layer is not drawn there, so that the sum of the others stays visible. Only the drawing is cumulative: the tooltip, the legend, the statistics and the cursor table keep the own value of each signal; the value axis is linear and holds zero; the fill between two signals, the min-max band, the running average and its band are not drawn while stacked. The link of the Operations page stands beside Samples per second, is always shown, and opens `analyzer.html` with the event rate PV of each appliance of the cluster, `stack=true` and the last 24 hours. How the page learns the prefix of the names is open: the owner accepted a new call of mgmt on the statement that mgmt had no call that could answer it, and `getApplianceProperties`, which the page already reads, was found after that. The size accepted with these points is 4 Node cases for the reading and the writing of the parameter; the Java cases of the prefix wait for its source.
- Decision Date 2026-12-22, after the viewer part of step 4: the owner chose three points. The page learns the prefix from `getApplianceProperties`, which gains a key that holds it; no call is added. The Y projection is drawn while stacked as without it, a histogram of the own values of each signal, and the book says that its bars do not follow the stacked areas. The function that computes the layers gets 4 Node cases whose expected values are worked by hand (held values, interpolated values, a gap, a signal without a value), and the Node cases of step 4 get one series of 5 mutated copies, 2 for the address parameter and 3 for the function. Two choices made while the drawing was written stand: a fixed range of a unit applies while stacked, and a straight or smooth line stacks interpolated values where a step line stacks held values. No Java case was accepted for the key; the link is read by T5.
- Decision Date 2026-12-23 (2026-12-22 PST), after the review of step 4: the owner accepted five findings of the review. A layer holds a second entry at a time where the value of a series below it ends before the last sample of the drawing, so that it stands on that series at that time and not after it; the first form computed a layer at the sample times alone, and a layer stood on an ended series until its own next sample. The value axis of a stacked unit holds zero unless the unit has a fixed range. A chart with `split=signal` stacks nothing also when one signal is drawn. "Is always shown" in the decision before the code of step 4 means that the link does not depend on whether the PVs are archived; the page shows no link when it has not read the prefix of the names or the appliances of the cluster, because it cannot build the address. The Node cases of step 4 gain three: one writes a chart that is not stacked onto parameters that hold `stack=true`, one has a gap in the only series, and one is the example of the review, which with the gap case and the case of a signal without a value failed on the code before the correction. The series of mutated copies is run again as 8 copies, 3 for the address parameter and 5 for the function. The correction of `split=signal` is in `draw.js`, which no Node case executes; it is read by T5. Where a series starts while a straight or smooth line is drawn, the layer above it rises from the time before over the interval and not at the start; this is not corrected.
- Decision Date 2026-12-23 (2026-12-22 PST), after the second review of step 4: the owner accepted three findings of the review. The value of a series ends, after its last sample, at the sum of the time of that sample and its gap, and the series has its value up to and at that time; the first correction decided this by the difference of the two times, which for a gap that is not a whole number of milliseconds could leave the series without a value at the time up to which the layers above stood on it. `heldObservation()` of `cursors.js` keeps the difference and is not changed, so a cursor at exactly that time can read no value where the layer has one. The value axis of a stacked unit is made from zero and the tops of all entries of the layers, the second entries included; made from the first entries alone it could leave a second entry outside the axis when values are below zero. The book and the comment of `draw.js` say that with a straight or smooth line a layer above a signal that starts, at its first sample or after a gap, rises onto it over the interval before that sample; the drawing is not changed. The Node cases of step 4 gain one, with a gap of 1.001 s, which failed on the code before the correction, and the series of mutated copies is run again as 9 copies. The correction of the axis is in `draw.js`, which no Node case executes; it shows only with values below zero under a series whose value ends, which the status PVs do not give.
- Decision Date 2026-12-23 (2026-12-22 PST), after the third review of step 4: the owner accepted two findings of the review, both of text. The entry point names 5 Node cases of the address parameter, which with the 7 of the layers are the 12 of step 4. The header comment of `stack-layers.test.mjs` states the rule the expected layers are worked from, with the end of a value at the time of the last sample plus the gap, and names where `heldObservation()` can differ from it.
- Decision Date 2026-12-23, after the fourth review of step 4: the owner accepted three findings of the review and chose their corrections. The last sample of a run is a time where the value of a series ends only when the next run starts at a later time; with two samples at one time, the second after a lost connection, the value goes on and the layers above stand on it. A pin of a stacked signal whose time is not a time of the layers, as after a zoom that changes the resolution, is drawn at its own value on the low of the layer of its signal at that time, read from the runs of the layer; at a time outside the runs it is drawn at its own value. The name of a status PV carries an underscore in place of every character of the prefix and of the identity that the name of a PV of the appliance cannot hold: without `ARCHAPPL_MYIDENTITY` the identity is the canonical host name, whose dots `archivePV` reads as the start of a field name, so that the PVs of such an appliance could be published and not archived. The link of the Operations page builds the names by the same rule. This changes the rule of the names of step 3. Size: three more Node cases, the series of mutated copies run again as 12, one more case of `StatusPVsTest` and one mutated copy of `StatusPVs.java`. The book of step 5 states the rule of the names.
- Decision Date 2026-12-23, after the fifth review of step 4: the owner accepted its four findings and asked for a correction of the layers that leaves no case out. `stackLayers` is written again on one rule in place of the rules for the end of a value and for two samples at one time. A run of connected samples ends at its last sample when another run follows, and at that sample plus the gap when none does. At every time a series has an arriving value, that of the run that started before the time and has not ended before it, and a leaving value, that of the run that started at or before the time and ends after it; either can be absent, and of several samples at one time the arriving value is the first and the leaving value the last. A layer stands on the sum of the arriving values of the series before it and on the sum of their leaving values, with one entry where the two agree. Every sample is an entry of its layer: the last sample at a time of a run that leaves stands on the leaving sum, any other sample of a run that arrives on the arriving sum, and a sample of a run that does neither on the sum of the values the series before it have at that time. A pin with the time and the value of a sample is drawn with it, with the last of two such samples; any other pin stands on the low of its layer at its time, read in the last run that holds the time, and on zero outside the runs. This replaces the pin rule of the fourth review. It changes the drawing in two ways the owner accepted: a straight or smooth layer above a signal that starts steps onto it at its first sample and no longer rises over the interval before it, so the sentence of the book on that rise is removed; and a sample at the time a lower value ends is drawn on the sum after that end when its run goes on, and a sample that is the last of its run at the time a lower signal starts on the sum before that start. The pattern of the link takes one character outside the Basic Multilingual Plane as one, as `StatusPVs` does, and an empty prefix gives a link, because `StatusPVs` publishes under it. Size: 7 more chosen Node cases of the layers, one case over 20,000 sets drawn from a seed, the 10 earlier cases with their expected layers worked again by hand, and one series of 18 mutated copies; after the first runs the owner added one chosen case, of two connected samples at one time. Before the acceptance the plan and its size were reviewed four times in the session that wrote them, twice as the work of a stranger and twice from the seat of the owner; no other reader has reviewed them.
- Decision Date 2026-12-23, after the sixth review of step 4: the owner accepted its findings 2, 3 and 4 and asked for one rule for every sample; finding 1, on the Smooth line of the stacked drawing, goes to the next review and nothing of that drawing is changed. The value a series has at a time itself, on which a sample of a run that neither arrives nor leaves stands, is that of its last sample at the time or, with no sample there, its leaving value, or else its arriving one. This replaces the sum of the decision after the fifth review, which read the leaving value or else the arriving one, so that a sample alone between two lost connections added nothing to a sample alone above it. Two more inputs change with it: above a run that ends with two connected samples at one time, and above a run that is followed at the time it ends by a sample alone, a sample alone stands on the last sample and not on the arriving value. A connected sample above a sample alone stands as before on the arriving and the leaving sum, which hold nothing of a sample alone: it lies on the line of its run. Size: 4 more chosen Node cases of the layers, one more assertion in the case of the sample alone, the values of the generated case drawn from -3 to 5, 4 more mutated copies and one series of 24.
- Decision Date 2026-12-23, after the seventh review of step 4: its two findings are on Line Smooth in a stacked drawing (the low of a layer and the top of the layer below it are two curves; a layer can be drawn thinner than nothing between samples). After a debate of two readers on different models, who both took this rule and added the note, the owner had the corrections made: a stacked drawing draws Line Smooth as straight lines, because a curve through the sums is not the sum of the curves of the signals, and the layers are computed on the straight lines already. The chart says so in a note under the plot, as it does when a stacked drawing changes the scale; the card of the chart options and the book say it; the address and the Line option keep the choice, and a drawing that is not stacked keeps its curve. Not taken: stacking a curve computed for every signal, which needs curve and path code of its own, and making Smooth unavailable while stacked, which drops a choice held in an address. Size: no kept check is added, the two probes are read once and T5 takes the straight drawing of Smooth and its note into its check design. The owner accepted on the same date the size of the tests after the sixth review as they ran.
- Decision Date 2026-12-24 (2026-12-23 PST), after the eighth review of step 4: the review returned no finding to correct and one recommendation, which the owner had applied. The card of the chart options is shared by every chart, and only a chart with the tools of the Analyzer has Stacked areas; the sentence on Stacked areas is in the Line row of the card only on such a chart, as the rows on the time window follow the time controls. Size: no kept check is added and one probe is read once.
- Decision Date 2026-12-24 (2026-12-23 PST), after the second-person passes on the documents of step 4: the owner had what the passes left applied as recommended. The description of `stack` in `docs/analyzer-address.openapi.json` says that with shape smooth the areas are drawn with straight lines, and the paragraph of the book on Stacked areas is wrapped again without a change of a word.
- Decision Date 2026-12-24 (2026-12-23 PST), after the third reading of step 1: the owner decided five points as recommended. A height read from the page equals the expected one within 0.001 px. The check design of T5 is accepted with 11 checks and one series of 12 mutated copies. T5 checks that the axis of a stacked unit holds zero, after one more start of the probe that reads an input which shows it. T3 and T4 run again unchanged on the WARs of the working tree, because their mgmt WAR held older bytes of `StatusPVs` and `GetApplianceProps`; the series of mutated copies of T3 does not run again, its checks being unchanged. The rule of the names in the link stays outside T5 and is held by no kept check, because a check of it needs a launcher option for the prefix, which is outside this row.
- Decision Date 2026-12-24, after the three series of T5: the owner decided two points as recommended. `t5-series.bash` keeps taking the builder of the mutated copies from `BUILD_MUTANTS`, the `build-mutants.py` of the test-framework skill, as the series of M42 did; `scripts/ui-contracts/waveform/build-mutants.pl` reads a table in Perl and copies the static content alone, and is not changed for it. The driver of T5 gives the verdict Failed and exit status 1 when a page reports an error, as `grid-driver.cjs` and the driver of M42 do; T5 runs once more on the working tree with that driver and the series are not run again.
- Decision Date 2026-12-25 (2026-12-24 PST), after the copies for every assertion: the owner directed four points. The two checks that the copies showed weak are strengthened. What the series used is kept as tracked files, the tables with their predictions and the runners, because it is used again when a check changes. The names of the files say what they check and hold no milestone ID, check label or issue number; the committed folders of earlier rows are M47. The README says for each entry point when it is run.
- Decision Date 2026-12-25, after T7: the owner confirmed the acceptance and the authorization recorded for item 6 of the plan, for T7, for the two strengthened checks and for M47, and ordered that every row of the system, cluster and browser tables runs with the tracked runners.
- Decision Date 2026-12-25, after the second-person pass on the closing record: two clauses of the seventh completion criterion had no check, that the PVA services of mgmt and retrieval that existed before answer as before, and that a stopped appliance leaves no thread of the publisher. The owner chose to check them before the row is closed and not to record them as not verified: T8.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-22 (2026-12-21 PST), the plan of this detail as written on that date, with its measures, names, tolerances and size; the revision of the check design of T3 and of its size recorded in the decision before the driver of T3, accepted on the same date; the check design of T4 and its mutated copy, accepted on 2026-12-22; the five points of step 4 and the Node cases of its address parameter, accepted on 2026-12-22; the three points after the viewer part of step 4, with the 4 Node cases of the layers and the 5 mutated copies, accepted on 2026-12-22; the five findings of the review of step 4, with three more Node cases and the series of 8 mutated copies, accepted on 2026-12-23 (2026-12-22 PST); the three findings of the second review of step 4, with one more Node case and the series of 9 mutated copies, accepted on 2026-12-23 (2026-12-22 PST); the two findings of the third review, of text, accepted on 2026-12-23 (2026-12-22 PST); the three findings of the fourth review with their corrections, among them the rule of the names, with three more Node cases, the series of 12 mutated copies, one more case of T1 and one mutated copy, accepted on 2026-12-23; the four findings of the fifth review, with the layers written again on one rule, 8 more Node cases and the series of 18 mutated copies, accepted on 2026-12-23, and one more chosen Node case, accepted on the same date; findings 2, 3 and 4 of the sixth review, with 4 more chosen Node cases and the series of 24 mutated copies, accepted on 2026-12-23; the two findings of the seventh review, with Line Smooth drawn straight in a stacked drawing and its note, accepted on 2026-12-23; the recommendation of the eighth review, accepted on 2026-12-24 (2026-12-23 PST); the check design of T5 with its tolerance, its 11 checks and its 12 mutated copies, and the second run of T3 and T4, accepted on 2026-12-24 (2026-12-23 PST); 12 more mutated copies of T5, ordered on 2026-12-24; the page error in the verdict of the driver of T5 and one more run of T5, accepted on 2026-12-24; the copies X25 for it and X26 for the checkbox of C4, ordered on 2026-12-24; the copies of C11 of T3, ordered on 2026-12-24; one copy for each unproven assertion of C1 to C10 of T3, of the Node cases of step 4, of T1, of T2 and of T4, ordered on 2026-12-24; item 6 of the plan and T7, accepted on 2026-12-25 (2026-12-24 PST)
Implementation Authorization: 2026-12-22 (2026-12-21 PST), for the plan accepted on that date and for its revision before the driver of T3; 2026-12-22 for the check design of T4; 2026-12-22 for step 4 on its five points, and on the same date for the source of the prefix, the key of `getApplianceProperties`; 2026-12-23 (2026-12-22 PST) for the five findings of the review of step 4, and on the same date for the three findings of its second review and the two of its third; 2026-12-23 for the three findings of its fourth review and their corrections; 2026-12-23 for the four findings of its fifth review, the rewrite of the layers and its tests, and on the same date for one more chosen case; 2026-12-23 for findings 2, 3 and 4 of its sixth review; 2026-12-23 for the two findings of its seventh review; 2026-12-24 (2026-12-23 PST) for the recommendation of its eighth review; 2026-12-24 (2026-12-23 PST) for the check design of T5, its driver and its series, and for the second run of T3 and T4; 2026-12-24 for the copies X13 to X24 of T5; 2026-12-24 for the page error in the verdict of the driver of T5 and one more run of T5; 2026-12-24 for the copies X25 and X26 and their series; 2026-12-24 for the copies of C11 of T3 and their runs; 2026-12-24 for the copies of C1 to C10 of T3, of the Node cases of step 4, of T1, of T2 and of T4, and their runs; 2026-12-25 (2026-12-24 PST) for item 6 of the plan and T7
Superseded Plan Artifacts: the plan of two steps recorded on 2026-10-12, whose first step left the measures, the names and the period to the owner

1. Before the driver of T3: read on the probe clone whether an update that changes only the alarm severity is archived through `pva://`, and with what severity retrieval answers it; read three starts of the launcher for the time until the engine connects to a mgmt PV with the unicast address list; read the real viewer and the Operations page for the facts the check design of T5 assumes. Write the results into this detail. A result that contradicts the Scope returns to the owner.
2. Engine: a report of the three totals of dropped samples over every channel. mgmt: the call `getDroppedEventsTotals`, which answers the totals of each appliance with the PVs paused for a type change added, and names the appliances that did not answer. `system/judge.js` computes the totals of the cluster from it, and `operations.js` and `system.js` show them. Closed by T2.
3. mgmt: the publisher of the status PVs on the `PVAServer` of `PvaServlet`, with the key of the prefix, the time limit for each component and the severity rule; it stops with the servlet. Closed by T1 and T3.
4. Viewer: the stacked area drawing of the Trend with its address parameter, and the link of the Operations page. Closed by T5.
5. Book: the names, units and meanings, the key of the prefix, the archive procedure, the meaning of INVALID, and that the counters start again with the engine. Closed by T6.
6. Test files (revision of 2026-12-25 (2026-12-24 PST)): the files of T3 and of T5 move from `scripts/ui-contracts/regress/m13` to the folders `status-pvs` and `stacked-trend` beside it, under names that say what they check and hold no milestone ID or check label; the mutation tables of T1 to T5 and of the Node cases of step 4, each row with its prediction, and the runners of their series become tracked files there; the README of `scripts/ui-contracts/regress` states for each entry point what it checks, when it is run, what it needs, how long it takes and how its verdict is read. Two checks are strengthened: the two cases of `StatusPVsTest` whose answer is not HTTP 200 answer a report that can be read, and the second text of the case of the appliances in `dropped-totals.test.mjs` is compared as a whole. Closed by T7.

Size, stated before the tests are built: T1 about 15 cases in one test class and one series of 6 mutated copies; T2 about 5 cases and 2 mutated copies; T3 the 11 checks of the check design in one run of about 35 minutes on a local appliance in the private namespace of `scripts/ui-appliance.sh`, after one rehearsal that is not counted, and one series of one mutated copy for each check that a change of the shipped code reaches, about 10 runs of about 15 minutes; T4 one integration test of 3 cases on two appliances, run once after one probe that is not counted, and one mutated copy run once; step 4 5 Node cases for the reading and the writing of the address parameter, 10 Node cases for the layers and their lows, and one series of 12 mutated copies for the two, run again as a whole after the first, the second and the fourth review, and one more case of T1 with one mutated copy after the fourth; after the fifth review 19 Node cases for the layers, one of them over 20,000 sets drawn from a seed, and one series of 18 mutated copies, run as 20; after the sixth review 23 Node cases for the layers and one series of 24 mutated copies; T5 a browser contract of about 8 checks, one run, after a probe of the real page, and one series of about 6 mutated copies; T6 one run of the default suite, of the static and routine checks of the UI and of the book build, and the workflows of the commit. A run that a probe shows to have failed on the environment is run once more, alone.

Check design of T3, written before its driver code. One appliance of the launcher layout (four JVMs) in the private network namespace, so that no PVA server of another appliance answers; `K` PVs of the soft IOC at 1 Hz are being archived when the checks start; `N` is the number of status PVs; the checks read the type and the unit with `pvxget` of PVXS and the values and time stamps with `pvget -M json` and `pvmonitor -M json` of EPICS base, which print every digit of a double where the PVXS tools print six; none is the client of the appliance. A check records Passed, Failed or Incomplete and the run goes on. The tolerances are proposed here and are part of what the owner accepts.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| C1 | Every measure is a PV of the stated form (Scope, name and type) | the names built from the table, the prefix and the identity | the appliance ready, which is that each of the `N` names answers `pvxget`, waited for at most 10 minutes because the store PVs exist only after the ETL names its stores; at the bound the check judges what it finds | each of the `N` names answers an `epics:nt/NTScalar:1.0` with a double value, a time stamp, an alarm and the unit of the table |
| C2 | The update period is 60 s (Scope) | 6 minutes of `pvxmonitor` on every name | none set | each name gives 5 to 7 updates whose time stamps lie 60 s apart within 2 s |
| C3 | The PV counts include the status PVs (Scope) | `archivePV` of the `N` names with `pva://`, then a wait for `Being archived` | `K` PVs archived and confirmed before; set by the check | `engine:pvCount` and `engine:connectedPVCount` read `K + N` at the second update after the last PV is archived; `engine:disconnectedPVCount` and `engine:pausedPVCount` read 0; source: the PV list of the IOC and the table |
| C4 | The event rate is that of the channels (Scope) | the state of C3 | confirmed | `engine:eventRate` lies within 10 % of `K * 1 + N / 60`; source: the scan period of the IOC database and the update period; the rate is an estimate of the engine, hence the tolerance |
| C5 | The store PVs are the file system values (Scope) | `df -B1 --output=size,avail` of each store folder, read within 5 s of an update | none set | `totalSpace` equals the size; `availableSpace` lies within 1 % of the available bytes |
| C6 | The load average is that of the host (Scope) | `/proc/loadavg` read every 5 s over two update periods | none set | each `host:loadAverage` update lies between the lowest and the highest first field read in the 60 s before it and one reading step of 5 s more, widened by 0.05 |
| C7 | The heap PVs are published for the four components (Scope) | the four names | none set | each value lies above 0 and at most 100 and changes over 6 updates; no outside value exists for the heap of another JVM, and the equality with the report is the claim of T1 |
| C8 | The archived samples are the published updates (Completion Criteria) | 6 minutes after C3; `getData.json` of every name | the state of C3 | for each name the samples of retrieval in the window equal, in time stamp and value, the updates that `pvxmonitor` recorded in it |
| C9 | A component that does not answer is INVALID on its measures only (Scope) | `SIGSTOP` to the ETL JVM for three update periods, then `SIGCONT` | state `T` of the process read before and at the end of the stop; set by the check | the measures of the ETL, which are the two PVs of each store and `etl:heapUsedPercent`, show severity 3 with their value unchanged from the second update of the stop; every other PV is updated with severity 0; the archived samples of the measures of the ETL carry severity 3 in the stop; after `SIGCONT` severity 0 returns within two updates. Without the recorded state `T` the check is Incomplete |
| C10 | The totals of dropped samples are those of the channels (Scope) | one IOC record that posts at 10 Hz, archived with a sampling period of 1 s | set by the check; the per-PV report read with the largest limit | `engine:droppedBuffer` is above 0 and equals the sum of the per-PV report read in the same minute, within the drops of one update period; the two other totals read 0 |
| C11 | A stopped appliance leaves no thread of the publisher, and a restarted appliance publishes again and the engine archives on (Completion Criteria) | the 10 Hz record of C10 paused and deleted, then a stop and a start of the appliance on the same run folder | set by the check; the log of mgmt read after the stop and before the start, and without its line `pvaMgmtService Shutdown complete.` the check is Incomplete | among the threads that Tomcat names as left by the web application mgmt at its stop, none is named `StatusPVs` (added on 2026-12-25; the probe of that date read four other thread names there); every name answers again, the three totals read 0, the PV counts read `K + N`, and retrieval answers samples of every name from after the start |

Not covered by T3 and covered elsewhere or recorded as not verified: that no other PV carries the prefix, because the PVA server of mgmt answers no request for its list of PVs (`pvxlist` does not find the server, and `pvlist` finds it and gets no list), so that only the case of T1 on the list of names reads it; more than 1000 PVs with dropped samples (T2); the equality of each value with its report, a report that answers malformed text and the time limit of a component (T1); two appliances (T4); the stacked drawing (T5); a host with stores on different file systems, a stopped engine (the engine cannot archive its own failure) and a stopped retrieval, which are not verified.

Check design of T4, written before its test code after a probe of 2026-12-22 17:50 to 17:55 UTC (09:50 to 09:55 PST) on the layout. Two appliances of `TomcatSetup`, `appliance0` and `appliance1`, each one Tomcat with its four web applications, in the private network namespace of `run-integration.sh`; the three cases share the cluster and each sets what it reads. The probe read: the test's `PVAClient` connected to `ArchApp:appliance0:engine:pvCount` at `127.0.0.1:5075` and to `ArchApp:appliance1:engine:pvCount` at `127.0.0.1:34401`; a reading of the first minute has severity INVALID, so that case 2 judges the type and the unit and not the severity; `archivePV` with `pva://` and `appliance=<identity>` reached `Being archived` after 96 to 100 s with the `appliance` of `getPVStatus` equal to the identity; the retrieval of each appliance answered two samples of each name, and each PV read 1 at the update after its archiving.

| Case | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| 1 | Two appliances publish names that differ by the identity (Completion Criteria) | `ArchApp:<identity>:engine:pvCount` of the two identities | the two appliances started; each name waited for at most 120 s | both names connect, and the server addresses of the two channels differ |
| 2 | A PVA client that is not the appliance reads each measure (Completion Criteria) | the 16 names of fixed measure of each identity, built from the table of the Scope; the store PVs exist only minutes later and are left out | the first name of each identity waited for at most 120 s, the others for 30 s | each answers an `epics:nt/NTScalar:1.0` with a double value and the unit of the table |
| 3 | Each appliance archives one of its own status PVs (Completion Criteria); mgmt and the engine in one JVM | `archivePV` of `pva://ArchApp:<identity>:engine:pvCount` with `appliance=<identity>`, sent to the mgmt of that identity | the request of the case; `Being archived` waited for at most 240 s, then the sample and the value for at most 90 s | `getPVStatus` answers `Being archived` with `appliance` equal to the identity; the retrieval of that appliance answers at least one sample of the name; the PV reads 1 with severity 0, the one channel the case archived |

Mutated copy of T4, its prediction written before its run: `StatusPVs` builds the names as `<prefix>:<measure>`, without the identity. Cases 1 and 2 fail because no name with an identity answers within 120 s; case 3 fails as well, because the name it asks to archive never connects, so that the status is not `Being archived` after 240 s.

Check design of T5, written on 2026-12-24 (2026-12-23 PST) after the third reading of step 1 and before its driver code, and accepted by the owner on that date with its size. The tolerance `TOL`, which the plan did not state, is 0.001 px by the decision of that date: a coordinate of a path is rounded to three decimals, so it lies at most 0.0005 px from the height drawn. One appliance of the WARs of the change, started by `scripts/ui-appliance.sh --working-tree` with the soft IOC `m3/softioc-m3.sh`; the command script, `stacked-trend/command.sh`, archives the fixture PVs and `pva://ArchApp:appliance0:engine:eventRate`, waits for `Being archived` for at most 300 s and writes the history with `AnalyzerFixtureData`. The signals are A `SR:GEN:SLOW` (a sample every 60 s), B `SR:GEN:SINE` and C `SR:GEN:NORMAL` (every 10 s), unit V, in this order unless a check names another. The window is 20 minutes and ends 10 minutes before 00:00 UTC of the day of the run, the end of the written history, so that no live sample lies in it; every address of the driver, `stacked-trend/driver.cjs`, holds `interval=raw`. The chosen times are 90, 210, 330 and 450 s after the start of the window, where B and C hold a sample and A does not, and 120 and 360 s, where the three do. At the first four the held value of A and its value on the straight line differ by 0.074 to 0.103 V in the CSV rows, at least 0.34 px on the smallest scale the probe read, 4.65 px for 1 V, and 0.51 px on the scale it read for the address of C3. The expected values come from the CSV rows the generator wrote and from the decisions named, never from an answer of the viewer. The height of a value is the one on the straight line through two grid lines of its unit and the values of their labels: the claim is that the drawing agrees with the axis the page shows. A height read from the page equals the expected one when the two differ by at most `TOL`. Each check opens its own address and so sets every state it reads; it waits, for at most 60 s, until `#message` reads `N signals retrieved.` or names a failure, and a wait that reaches its bound is recorded for its check and the run goes on. The verdict of a run is Failed when a check failed or a page reported an error, Incomplete when neither and a check is incomplete, and Passed otherwise.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| C1 | The samples in the store are those written; a condition of the other checks, not a claim of the change | `getData.json` of A, B and C over the window | none set | the times and the values equal the CSV rows of the window; when they do not, T5 is Incomplete |
| C2 | The signals of a unit are stacked in series order, the first at the bottom; a step line stacks the held values; a layer stands on the arriving and on the leaving sum (decisions of 2026-12-22 and after the fifth review) | `pv=A&pv=B&pv=C&stack=true` | set by the address | three `path.stack`; at each chosen time the vertices of layer k at that time are the heights of the arriving and of the leaving sum of the first k-1 signals (its low) and of the first k (its top), with held values; computed from the CSV rows |
| C3 | A straight line stacks the values on the straight lines between the samples (decision after the viewer part) | the address of C2 with `shape=line` | set by the address | at each chosen time layer k holds one vertex at the sum of the first k-1 signals and one at the sum of the first k, the value of A taken on the straight line between its two CSV rows |
| C4 | The checkbox of the display settings switches the drawing and the address parameter (decision of 2026-12-22) | the address of C2 without `stack`; the tab `Options`; the checkbox checked, then unchecked | set by the check: the tab chosen and the checkbox read before each action | before: no `path.stack` and no `stack` in the address; checked: the heights of C2 at the chosen times and `stack=true` in the address; unchecked: as before |
| C5 | The order is that of the series (decision of 2026-12-22) | `pv=C&pv=B&pv=A&stack=true` | set by the address | the heights of C2 computed for the order C, B, A |
| C6 | A sample and a pin are drawn at the height its layer gives, and the text of the pin keeps the own value (decisions of 2026-12-22 and after the fifth review) | the addresses of C2 and of C3, each with `pin=B@` the time 210 s after the start | set by the address | the `path.dot` of B and of C at each chosen time stands at the leaving sum (step) or at the sum (straight) of its layer; the `g.pin` stands at the time of its sample and at the height of the same sum, computed from the CSV rows as for the mark, and its text is the CSV value with three decimals, the `PREC` of the fixture record |
| C7 | The value axis of a stacked unit is linear and holds zero, and is made from zero and the tops of the layers (decision of 2026-12-22; record of step 4) | (a) `pv=A&stack=true`, and the same address without `stack` as the control; (b) the address of C2 | set by the address | (a) stacked, the height of zero lies between the lowest and the highest grid line, and grid lines of equally spaced labels are equally spaced; in the control the height of zero lies outside them, and a control that holds zero makes the check Incomplete; (b) every vertex of every layer lies between the lowest and the highest grid line |
| C8 | A stacked drawing draws Line Smooth as straight lines and says so under the plot; the address keeps the choice and a drawing that is not stacked keeps its curve (decision after the seventh review) | the address of C2 with `shape=smooth`, and the same without `stack` | set by the address | stacked: the layers and the lines hold only `M`, `L` and `Z`, the heights are those of C3, a `p.chart-note` under the plot names the smooth line and the straight one, and the address holds `shape=smooth`; not stacked: the lines hold `C` and no such note is shown |
| C9 | With `split=signal` nothing is stacked, also with one drawn signal (decision of 2026-12-22; row of T5) | `pv=A&pv=B&pv=C&stack=true&split=signal`, and the same with A alone | set by the address | three panels, and one panel, without a `path.stack`; the marks of each signal at the chosen times stand at its own CSV value on the axis of its panel |
| C10 | Each unit is stacked on its own axis (decision of 2026-12-22) | the address of C2 with `SR:GEN:BASIS:01` (mm) as the fourth `pv` | set by the address | the three layers of V as in C2 on the axis of V; the layer of mm stands at each chosen time on the height of zero of the axis of mm, its top at its own CSV value |
| C11 | The Operations page links, beside Samples per second, to the viewer with the event rate PV of each appliance of the cluster, the stacked drawing and the last 24 hours (decision of 2026-12-22; row of T5) | the Operations page of mgmt, the link read and then followed by a click | set by the command script: the event rate PV `Being archived` | one link `History` in the row `Samples per second`; its address is `analyzer.html` with one `pv` for each identity that `getAppliancesInCluster` answers, `ArchApp:<identity>:engine:eventRate` (the prefix is the default of the Scope, the run setting none), `stack=true`, `to` minus `from` 86,400,000 ms and `to` between the clock readings of the driver before the page load and after the link is read; followed, the viewer of retrieval reads `1 signals retrieved.`, `Stacked areas` is checked and one `path.stack` is drawn |

Not covered by T5: the rule of the names in the link, which no kept check holds, because the launcher sets neither a prefix nor an identity with a character outside a PV name; the layers at a lost connection, at a gap and at two samples at one time, which the Node cases of step 4 hold on the function and no check holds on a page; the tooltip, the legend, the statistics, the cursor table and the Y projection, of which only the text of a pin is read; a fixed range of a unit and the note of a scale that is not linear; the card of the chart options, which the probes read and no kept check holds; and the heights of a drawing of means, which is what the link of the Operations page opens.

Mutated copies of T5, each a copy of the tree with one change, built by `build-mutants.py` and given to the launcher with `--source-root`, one start each; the checks that fail are written for every row before the series, and the series starts after the unchanged copy has passed every check. Each run, of the unchanged copy and of a mutated one, records the SHA-256 of the changed file as the appliance serves it and compares it with the hash `build-mutants.py` recorded for the copy; a run whose hashes differ counts for nothing.

| Copy | File | Change | Check it is written for |
| --- | --- | --- | --- |
| X1 | `draw.js` | the low of every layer is drawn at zero | C2 |
| X2 | `draw.js` | a sample and a pin are drawn at the own value while stacked | C6 |
| X3 | `draw.js` | the layers of a straight line are computed on held values | C3 |
| X4 | `draw.js` | Line Smooth keeps its curve while stacked | C8 |
| X5 | `draw.js` | the note on the smooth line is not added | C8 |
| X6 | `draw.js` | `split=signal` does not switch the stacking off | C9 |
| X7 | `draw.js` | the axis of a stacked unit is made from the own values | C7 |
| X8 | `state.js` | `stack` is not read from the address | C2 |
| X9 | `viewer.js` | the checkbox does not change the display state | C4 |
| X10 | `operations.js` | the link carries no `stack` | C11 |
| X11 | `operations.js` | the link names another measure than the event rate | C11 |
| X12 | `series.js` | the layers are computed in the reverse order of the series | C5 |
| X13 | `draw.js` | the layers of a unit are computed over the signals of every unit | C10, the layer of mm |
| X14 | `draw.js` | three drawn signals are stacked without `stack` | C4, the state before the click; C8, the drawing that is not stacked |
| X15 | `viewer.js` | the checkbox only switches the stacking on | C4, the second click |
| X16 | `draw.js` | the axis of a stacked unit is a square root scale | C7, the equal spacing |
| X17 | `state.js` | an address with `stack` is written without `shape` | C8, the address |
| X18 | `draw.js` | three signals are not split by signal | C9, the panels |
| X19 | `operations.js` | the row holds the link twice | C11, the single link |
| X20 | `operations.js` | the row of the link has another name | C11, the row |
| X21 | `operations.js` | the link opens another page of mgmt | C11, the page |
| X22 | `operations.js` | the link spans 12 hours | C11, the 24 hours |
| X23 | `operations.js` | the link ends one hour before the present | C11, the clock readings |
| X24 | `viewer.js` | the message of the retrieval has other words | C2 and C9, the message |
| X25 | `viewer.js` | an error is thrown in a timer after the message of the retrieval is written | no check; the verdict Failed of the driver for a page error |
| X26 | `viewer.js` | the checkbox is built checked whatever the display state | C4, the checkbox before the first click |

Size of T5 as accepted on 2026-12-24 (2026-12-23 PST), in place of the about 8 checks and about 6 mutated copies stated before the tests were built: 11 checks in one run of about 6 minutes on the unchanged tree, after one rehearsal that is not counted, and one series of 12 mutated copies, one start of about 5 minutes each. The growth comes from what the decisions of step 4 left to T5. C10 and the copies X5 and X11 are the ones the row of T5 does not ask for. The copies X13 to X24 were added on 2026-12-24 by the order of the owner, one series of 12 more starts, for the assertions that no copy of the first twelve had made fail. One run more on the unchanged tree after the driver was given the verdict Failed for a page error, and one copy, X25, with its unchanged copy for that verdict, both ordered on 2026-12-24; and one copy, X26, with its unchanged copy for the checkbox of C4, ordered on the same date. T7, by the revision of 2026-12-25 (2026-12-24 PST), its size written here after its runs and not stated before them: the two Node tables and the two tables of the unit test classes on every row, 35, 27, 46 and 19 copies; the cluster table, the system table and the browser table on the unchanged tree and one row each. By the decision of 2026-12-25 after T7, stated before the runs: one run more of each of the three tables on every row, 41, 9 and 26 copies, each after its unchanged copy, in one night. T8, stated before its runs: one run of eight integration test classes; one probe that is not counted, read from a run folder of the same day; one expected value more in C11, one row more in the system table, and one run of the system checks on the unchanged tree and one of that row.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit, client boundary | the real publisher against a loopback HTTP server that answers the reports of the three components as a real appliance gave them (kept as files from the run of step 1), a report with separators of thousands, a malformed report, a component that answers after its time limit and one that refuses the connection; the PVs read with a `PVAClient`. A series of mutated copies from a table written before the series: a measure read from the wrong field, a separator of thousands not removed, the severity not set after a time limit, the severity set on every measure, the value cleared with the severity, the prefix or the identity left out | JDK 21, the default suite; the mutated copies in a scratch copy of the tree | each measure equals the value of its report; a late or failed component gives INVALID on its measures only, with the value kept; the unchanged copy passes and each mutated copy fails the cases written for it |
| T2 | Unit, and Node | the engine totals over the metrics of 1500 channels of which 1200 hold samples dropped for a wrong time stamp, against the sums written in the test; the mgmt totals of an appliance with the PVs paused for a type change, counted from the type information of a real configuration service; the routines of `system/judge.js` that make the totals of the cluster, the judgement of the System page and a row of the Samples lost table, with per-PV reports cut at 1000 rows. A series of mutated copies from a table written before the series: the engine totals ended at 1000 channels; a paused PV counted under the type change; the paused PVs not added; a PV that is not paused counted as paused; a row filled from the rows of the report; the PVs of the cluster counted once for each kind | JDK 21, the default suite; `scripts/ui-routine-checks.bash` | the totals equal the sums over all channels; the pages show them; the unchanged copy passes and each mutated copy fails the cases written for it |
| T3 | System | the check design above on a local appliance started by `scripts/ui-appliance.sh` in its private network namespace, with the WARs of the change, their SHA-256 recorded; one rehearsal before the run that counts. A series of one mutated copy for each check that a change of the shipped code reaches, each run with the checks it is written for; the failing check and its reason are written before the series | JDK 21, Tomcat 9.0.124, `softIocPVX` and `pvxget` of PVXS 1.5.3, `pvget` and `pvmonitor` of EPICS base 7.0.10, `EPICS_PVA_AUTO_ADDR_LIST=NO` and `EPICS_PVA_ADDR_LIST=127.0.0.1` | every check passes; each mutated copy fails the check written for it, for the reason written; a check that no change reaches is recorded as unproven with the reason |
| T4 | Integration | a new test on two appliances of `TomcatSetup` (one Tomcat for the four web applications of each): the names of the two differ by the identity, a `PVAClient` of the test reads each, and each appliance archives one of its own status PVs through `pva://` | JDK 21, Tomcat 9.0.124, the integration profile through `scripts/release-verification/run-integration.sh` | the three cases pass; this is also the layout of one JVM for mgmt and the engine, which the probe did not read |
| T5 | System, browser | a browser contract on a real appliance: signals with known samples written into a store, the Trend opened with the stacked drawing by its address parameter and by its control, and the link of the Operations page followed. The check design table is written into this detail after the probe of step 1 and before the driver. It takes what the decisions of step 4 leave to T5: the link of the Operations page, read on a real page; a chart with `split=signal` and one drawn signal, which stacks nothing; and Line Smooth of a stacked drawing, drawn as straight lines with its note. The records of step 4 name as unproven, for the check design to take or to name as not covered: the call of `layerHeight` and the height a sample and a pin are drawn at, the values the axis of a stacked unit is made from, and the rule of the names in the link. A series of mutated copies of the viewer modules | JDK 21, Tomcat 9.0.124, Chromium, `scripts/ui-appliance.sh` | at each of the chosen times the top of each layer is the sum of the signals below and of its own, read from the drawn path and computed from the samples written; the link opens the viewer with the event rate PVs of the appliances and the stacked drawing on; each mutated copy fails its check |
| T6 | Suite | `./mvnw -B -ntp clean verify`; `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; `sh scripts/build-book.sh`; the Maven and Pages workflows on the commit | JDK 21, wrapper Maven; GitHub Actions | Pass |
| T7 | Unit, system | The tracked series runners on the tracked tables: the Node cases and the two unit test classes on every row; the system checks, the cluster test and the browser contract on the unchanged tree and one row each, and then, by the decision of 2026-12-25 after the first runs, on every row; the two strengthened checks on the unchanged tree and on the rows that could not fail them before | JDK 21, Node, Tomcat 9.0.124, Chromium, `scripts/ui-appliance.sh`, the `build-mutants.py` that `BUILD_MUTANTS` names | The unchanged tree passes; every row fails as it names |
| T8 | Integration, system | The integration tests of the PVA services that existed before the change, `PvaTest`, `PvaGetArchivedPVsTest` and `PvaGetPVStatusTest` of mgmt and `PvaGetPVDataTest`, `PvaGetPVDataFixtureTest`, `PvaCallLimiterNetworkTest`, `PvaMemoryNetworkTest` and `PvaOperatorMemoryNetworkTest` of retrieval, by `scripts/release-verification/run-integration.sh` on the WARs of the change; the system checks with the added expected value of C11, and one row of the system table that leaves the timer of the publisher running at the stop | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3, `scripts/ui-appliance.sh` | The eight classes pass; the eleven checks pass; the row fails C11 on the thread of the publisher |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-22 02:19 to 02:27 UTC (2026-12-21 18:19 to 18:27 PST) | OpenJDK 21, `./mvnw -B -ntp -o test -Dtest=StatusPVsTest`, with the PVA address list of `pom.xml`; the mutated copies in a scratch copy of the tracked and new files | Passed | `mgmt.pva.StatusPVsTest`: 15 cases, 0 failed, against a real `PVAServer` read by a `PVAClient`, the three components a loopback HTTP server that answers the seven reports kept from the real appliance. Series of 8 mutated copies of `StatusPVs.java` built by `build-mutants.py` from a table written before the series, after the unchanged copy passed 15 of 15; the file each run read had the SHA-256 recorded for the copy. Six failed exactly the cases written: a separator of thousands not removed, 1 case; the severity not set after a failed reading, 2 cases; the severity set on every measure, 3 cases; the value cleared with the severity, 2 cases; the identity left out of the name, 14 cases (the list of names, and 13 that find no channel); the first reading published in place of the last, 4 cases. Two predictions were wrong, are kept beside the corrected ones, and the same copies were run again unchanged with the corrected result: the event rate read from the field of the data rate failed 3 cases where 2 were written, because a third case asserts the kept event rate; the PVs not closed failed 1 case where 2 were written, because the `PVAServer` of core-pva 5.0.5 accepts a second PV of a name it serves. The plan stated 6 copies and 8 were run. Weak, as the third copy shows: the four cases whose first reading fails cannot tell a severity set by the failure from the INVALID every PV starts with; the two cases with a good reading first can. SHA-256: `StatusPVs.java` f0df6051, `PvaServlet.java` 3a863e6a, `StatusPVsTest.java` 040e06e7. Not verified by T1: the scheduling of `PvaServlet` and its stop, which T3 reads. After the fourth review of step 4, on 2026-12-23 09:03 to 09:07 UTC (01:03 to 01:07 PST), the class holds 16 cases; the added one names a prefix and an identity with dots and reads a PV by its name with underscores. It failed alone on the bytes before the rule of the names, the 16 passed after it (`StatusPVs.java` ad221784, `StatusPVsTest.java` 147f6efd, `PvaServlet.java` 3a863e6a), and one mutated copy, the identity taken as it is, failed the added case alone. By the order of the owner, on 2026-12-24 21:13 to 21:29 UTC (13:13 to 13:29 PST), one series of 37 mutated copies of `StatusPVs.java`, one for each assertion of the 16 cases that no earlier copy was known to have made fail, built by `build-mutants.py` from a table written with its predictions before the series, in a clone holding the change (`StatusPVs.java` ad22178402a80b15, `StatusPVsTest.java` 147f6efd8d7a6a4e): the unchanged file passed 16 of 16, the file each run read had the SHA-256 recorded for its copy, and each copy failed the cases written for it and no other, the case it was written for with the message of the assertion named. Before the first update: the type name of the structure, a PV that starts without an alarm, and the message `no reading yet`, each the first case alone. The engine measures: `engine:dataRate`, `engine:pvCount`, `engine:connectedPVCount`, `engine:disconnectedPVCount`, `engine:pausedPVCount`, `engine:writeSeconds` and `engine:writePeriod` each read from another field of the report, and the units `events/s`, `bytes/s`, `count` and `s` each changed, the case of the engine measures at that measure or unit (and, for `engine:writePeriod`, the case of the report without that measure). A good reading published with severity MINOR, the 13 cases that assert NO_ALARM after a good reading. Each of the three totals of dropped samples changed, the case of the totals at that total (and the kept value of `engine:droppedBuffer` in the case of the report that is not JSON). The stores: `totalSpace` read from the usable space, `availableSpace` read from the size, the unit `bytes`, and one more store PV, which failed the three cases that count the names. The heap of the engine, of the ETL, of retrieval and of mgmt each 100 higher, the load with its sign changed and the unit `%`, the case of the heaps at that measure (and the cases that read the same value again). The limit of a component at 2 s and at 9 s, the duration of the update outside 4 to 7 s; the message of a failed reading; the time stamp kept by a failed reading; a missing measure read as 0; a message beside a good reading; a component without a process reading read as 0; the names kept after the close. Weak, as the 37th copy shows, which reads every answer but HTTP 404 and failed no case, as predicted: the two answers of the cases that are not HTTP 200 have an empty body, which is no JSON, so these cases cannot tell the check of the status from a body that cannot be read. Item 6 of the plan gave the two answers a report that can be read, and T7 records that the copy then fails both cases |
| T2 | 2026-12-22 01:46 to 01:48 UTC (2026-12-21 17:46 to 17:48 PST) | OpenJDK 21, `./mvnw -B -ntp -o test -Dtest=DroppedEventsTotalsTest`; Node, `node --test` and `bash scripts/ui-routine-checks.bash`; the mutated copies in a scratch copy of the tracked and new files | Passed | `engine.bpl.reports.DroppedEventsTotalsTest` 2 cases and `mgmt.bpl.reports.DroppedEventsTotalsTest` 3 cases, 0 failed; `src/test/js/analyzer/dropped-totals.test.mjs` 7 cases, 0 failed. Beside them `DroppedEventsTypeChangeReportRowsTest` 5 and `StaticContentBPLCallsTest` 1 passed, `bash scripts/ui-routine-checks.bash` passed 267 of 267 and `bash scripts/ui-static-checks.bash` passed=566 failed=0. Series of 6 mutated copies built by `build-mutants.py` from a table written before the series, after the unchanged copy passed the 5 and the 7 cases; the file each run read had the SHA-256 recorded for the copy, and each copy failed exactly the cases written for it, with the value predicted: the engine totals ended at 1000 channels, `timestamp pvs` 1000 where 1200 was expected; a paused PV counted under the type change, `typeChange pvs` 10 where 5; the paused PVs not added, 5 where 7; a PV that is not paused counted, 3 where 2; a row filled from the rows of the report, two cases with 1000 PVs where 1200 and where none was expected; the PVs counted once for each kind, two cases with 1209 where 1205 and 1207 where 1203. The plan stated 2 mutated copies and 6 were run, one for each routine the decision of the same day added. SHA-256 of the files tested: engine `DroppedEventsTotals.java` 339034f1, mgmt `DroppedEventsTotals.java` 7e028d9b (step 3 then made its two static methods public, 75766372, and the 5 Java cases passed again on it at 02:27 UTC (18:27 PST)), `system/judge.js` db8f0895. Not verified by T2: the two calls on a running appliance, which C10 of T3 reads, and the drawing of the two pages in a browser. By the order of the owner, on 2026-12-24 21:15 to 21:33 UTC (13:15 to 13:33 PST), one copy for each assertion that the six copies above did not make fail, built by `build-mutants.py` from tables written with their predictions before the runs; the file each run read had the SHA-256 recorded for its copy. Java, in a clone holding the change (engine `DroppedEventsTotals.java` 339034f12a4bdafa, mgmt 757663728fb3c47b, the test of the engine ac6b81fe9c9c5752, of mgmt 27c124e6d04d4104): the unchanged files passed the 2 and the 3 cases, and 15 copies each failed the cases written for it and no other, with the message of the assertion named. Engine: the PVs and the samples of each of the three kinds written one higher, six copies, each failing the two cases at that total (1201, 151, 6 PVs; 2401, 301, 21 samples); every channel counted as one that dropped, 1500 where 1234. Mgmt: a PV paused for any reason counted, 4 where 2; the instance under another name; the totals of the wrong time stamps and of the buffer each left out; `paused` one higher; the samples of the type change 0; the paused PVs not added to the PVs, 1234 where 1236; the PVs one higher. Node (`system/judge.js` db8f0895cb9c5064, `dropped-totals.test.mjs` 90b46592217d5be8, the bytes of the tree): the unchanged copy passed 7 of 7, and 25 copies failed the cases written for them: the PVs and the samples of a kind taken from the last appliance; the buffer totals and the type change totals not read; the samples not added up; the appliances that did not answer not counted; a missing answer and an answer without a list read, each an error at its input; the kind, the PVs and the samples of the judgement; its words, the separators of thousands, the plural of the samples, of the PVs and of the appliances; the appliances not named beside the holes; the words of a failed call; a text when every appliance answered; the PV with the fewest samples named as the worst; the worst PV of an empty report; the samples of a row read from its PVs; and the PVs, the samples and the absent rows of the report of the slow PVs. One prediction was wrong and is kept beside the corrected one, and the copy ran again unchanged with the corrected result: the plural of the PVs fails the case of the judgement alone, because the second text of the case of the appliances is matched only at its end. Not asserted by that case, and so without a copy: the singular forms `1 sample was` and `1 PV`. Item 6 of the plan compares that text as a whole, and T7 records the two copies that then fail the case at it |
| T3 | 2026-12-22 05:22 to 08:40 UTC (2026-12-21 21:22 to 2026-12-22 00:40 PST); second run 2026-12-24 04:08 to 04:37 UTC (2026-12-23 20:08 to 20:37 PST); the copies of C11 2026-12-24 10:32 to 11:43 UTC (02:32 to 03:43 PST) and of C1 to C10 21:25 to 23:56 UTC (13:25 to 15:56 PST) | OpenJDK 21.0.13.1, Tomcat 9.0.124, `softIocPVX` and `pvxget` of PVXS 1.5.3, `pvget` and `pvmonitor` of EPICS base 7.0.10; one appliance of the launcher layout in the private network namespace of `scripts/ui-appliance.sh`, 20 PVs of the soft IOC at 1 Hz and 22 status PVs | Passed | Driver `scripts/ui-contracts/regress/m13/` (`t3-run.bash`, `t3-command.bash`, `t3-judge.pl`, `softioc-m13.sh`), written from the check design. The run that counts, 07:08 to 07:37 UTC (2026-12-21 23:08 to 23:37 PST): checks 11, passed 11, failed 0, incomplete 0. C1 22 names; C2 6 updates for each name, gaps 59.970 to 60.025 s; C3 counts 42, 42, 0, 0; C4 event rate 20.54 for 20.37 expected; C5 `totalSpace` 1967844524032 equal to `df` for the three stores, `availableSpace` within 12 kB of it; C6 5 updates inside the host readings; C7 the four heaps between 17 and 89 %, none constant; C8 6 samples equal to the updates for each of the 22 names; C9 the 7 measures of the ETL with severity 3 and the value kept over the stop of 188 s (process state `T` before and at its end), their archived samples INVALID, the 15 others valid, severity 0 again after it; C10 `engine:droppedBuffer` 1199 equal to the sum of the per-PV report, the two other totals 0; C11 after the restart counts 42 and 42, the three totals 0, samples of every name. SHA-256 of the WARs: mgmt 3122b3d0, engine 9118fd60, etl 19772460, retrieval ff84ade3; of the driver: `t3-command.bash` b5c3c83d, `t3-judge.pl` 40836acd, `t3-run.bash` 582039f6, `softioc-m13.sh` 29892a62. Before it: the rehearsal, 05:22 to 05:52 UTC (21:22 to 21:52 PST), 11 of 11, not counted; and a first whole run, 05:53 to 06:22 UTC (21:53 to 22:22 PST), 11 of 11, with `t3-command.bash` c3edc30f. That file changed after it in one place: the mutated copy of C9 showed that the span of the stop could begin in the second of the update the check had just waited for, so that this update, read before the stop, counted as the first of the stop; on unchanged code that fails C9 whenever a value of the ETL changed at that update. The span now begins one second later, and the whole run was repeated; the repeated run is the one that counts. Series of 10 mutated copies of `StatusPVs.java`, built by `build-mutants.py` from a table written before the series with the failing check and its reason for each, the WARs of each copy built by the wrapper Maven in a clone holding the change, each copy run with its one check; the file of each copy had the SHA-256 recorded for it. Each failed its check for the reason written: C1, the unit of `engine:pvCount` another text, one line names that measure; C2, a period of 90 s, 4 updates with gaps of 90.000 s for each name; C3, `engine:pausedPVCount` read from the total, 42 where 0 is expected; C4, the event rate read from the data rate, 525.28; C5, `totalSpace` read from the usable space, for the three stores; C6, the load read from the heap of mgmt, 35 to 74 against host readings below 3; C7, the first process reading published, each of the four heaps constant; C8, every second update with a time stamp 120 s in the past, 3 samples for 5 updates for each name; C9, the severity not set, the 7 measures of the ETL with severity 0 in the stop, in the PV and in the archive; C10, the buffer total read from the total of wrong time stamps, 0 where the report sums to 1119. The copies of C1 to C5 ran with `t3-command.bash` c3edc30f, whose code for those checks is the same; the copy of C9 ran with both and failed with both. Five copies started at once the first time, and four of them (C6, C7, C8, C10) did not start: the launcher ended with `Startup timed out after 180 seconds`; they were run again, three and two at a time, and started. Control: the unchanged file built in the same clone passed 11 of 11, 08:11 to 08:40 UTC (00:11 to 00:40 PST). After that series C11 was unproven, no change of the code of this row being specific to a restart (the totals are 0 because the engine process is new, and the names are those C1 reads); it was proved on 2026-12-24, as the end of this record states. After that series, in each of C1 to C10 every assertion but the one its copy failed was unproven; they were proved on 2026-12-24, as the end of this record states. The run took 29 minutes, the plan stated about 35. Not verified by T3: what the check design lists. Second run, by the decision of 2026-12-24 (2026-12-23 PST), because the mgmt WAR of the first run (3122b3d0f9edb0f6) holds older bytes of `StatusPVs` and `GetApplianceProps` than the tree: the same four files of the check (`t3-command.bash` b5c3c83d8cc23631, `t3-judge.pl` 40836acd826d0021, `t3-run.bash` 582039f671eda920, `softioc-m13.sh` 29892a628aa73581), unchanged, on the WARs `aa-20261224-548b1cdc` built from the working tree (mgmt 0f6e9d941efff3ba, retrieval a0e11bd9800d4945, engine 752ea31ac772b7c2, etl dc50092b9b1242a0), 20 PVs of the IOC and 22 status PVs: `checks 11, passed 11, failed 0, incomplete 0`, `VERDICT Passed`, exit 0, in 29 minutes. The series of mutated copies did not run again. Copies for C11, by the order of the owner, 2026-12-24 10:32 to 11:43 UTC (02:32 to 03:43 PST): one copy of `StatusPVs.java` for each assertion of C11, the prediction of each written before the builds, each built to WARs by the wrapper Maven in a clone holding the change and run with C11 alone, three appliances at a time, with the same four files of the check; no copy is specific to a restart, each changes a value that C11 reads after the restart. Control: the WARs of the unchanged file (`StatusPVs.java` ad22178402a80b15, mgmt WAR 66b9bf6049e8b09b) passed C11 run alone, counts 42 and 42, the three totals 0, samples of every name. Each copy failed C11 on the line written for it and on no other: `engine:pvCount` read from the paused count, 0 where 42 is expected (mgmt WAR c21bcfaf4c925c82); `engine:connectedPVCount` read from the disconnected count, 0 where 42 is expected (d37f1150b0e4f858); the total of wrong time stamps published as 1 (216ed18922f02b98), the total of buffer overflows published as 1 (b93bc2a8c9f889fb) and the total of type changes published as 1 (893703f65c134d4b), each 1 where 0 is expected; every update with a time stamp 1200 s in the past, 22 names without a sample at or after the restart with the five values as expected (533222b992c44f96). One more copy, every update with a time stamp one hour in the past (26dc368bb269c64a), had a wrong prediction: beside the 22 names without a sample it gave `engine:droppedTimestamp` 98, because the engine keeps the first sample of a channel and drops each later one whose time stamp lies more than 1800 s before its clock (`server_ioc_drift_seconds`), counting it; with the prediction corrected from that rule it ran again unchanged and gave the same lines, and the copy of 1200 s was written after it so that the line of the samples fails alone. In C11 the wait for the names after the restart ends the check as Incomplete at its bound and is no assertion. Copies for the other assertions of C1 to C10, by the order of the owner, 2026-12-24 21:25 to 23:56 UTC (13:25 to 15:56 PST): 24 copies, 20 of `StatusPVs.java` and 4 of `JSONResponse.java` of retrieval, where no change of the publisher can make the archive differ from the PV, each built to WARs in the same clone from a table written with its predictions before the builds, and 4 of the copies of C11 run with another check; each ran with its one check and the same four files of the check, three appliances at a time. Control: the WARs of the unchanged files (mgmt 66b9bf6049e8b09b) passed the eleven checks in one run of all of them, 21:25 to 21:55 UTC (13:25 to 13:55 PST). Each copy failed its check on the lines written for it. C1: the structure under another type name, the value field under another name, the structure without the alarm and without the time stamp, each 22 lines, one for each measure, that name the line of `pvxget` that is missing. C2: a period of 63 s, 5 updates with gaps of 63.0 s for each name; the publisher stopped after its seventh reading, 0 updates for each name. C3: `engine:disconnectedPVCount` read from the total, 42 where 0; `engine:pvCount` read from the paused count, 0 where 42; `engine:connectedPVCount` read from the disconnected count, 0 where 42. C4: the event rate read from the paused count, 0 where at least 18.33 is expected. C5: `availableSpace` read from the size, 1967844524032 against 380101775360 available bytes; `availableSpace` halved, 189374984192 against 378749964288. C6: the load with its sign changed, 5 updates near -2.5 against host readings from 2.0 to 2.9. C7: the heap of the engine 100 higher, 118 to 146; with its sign changed, -19 to -46; the three other heaps as expected. C8: the samples of the JSON answer under another key, `retrieval gave no data` for each name; the seconds written one higher; the nanoseconds written as 0; a 1 written before every value, 120.48 against 20.48; each for the 22 names. C9: every PV made INVALID by a component without a reading, the 15 names that are not of the ETL with severities 0 3 0 3 0 3 in the stop; a measure without a reading published as -1, the 7 measures of the ETL with the value before the stop and then -1; a measure of the ETL that keeps INVALID, severities after the stop 3 3; the severity of the JSON answer written as 0, archived severities 0 0 for 2 updates; the samples of severity 3 left out of the JSON answer, no archived sample for 2 updates. C10: the buffer total doubled, 2238 above the 1119 of the report; halved, 581 against 1165, further below than its growth of 240 in one update; the total of wrong time stamps published as 1 and the total of type changes published as 1, with the buffer total equal to the sum of the report. One prediction was wrong in its form and is kept beside the corrected one: with the seconds one higher the first run compared each update with the sample of the update before it, because the shift had moved the sample of the update before the span into it; the copy ran again unchanged, 23:40 to 23:56 UTC (15:40 to 15:56 PST), and compared each update with its own sample one second later, the other of the two results the corrected prediction names. Without a copy, because no change fails it alone: in C2 more than 7 updates, since eight updates in 360 s have a gap below 58 s; in C10 a total of 0, which with a report above 0 also fails the comparison with the sum, as the copy of 2026-12-22 did. The bounds that end a check as Incomplete are no assertions |
| T4 | 2026-12-22 18:38 to 18:43 UTC (10:38 to 10:43 PST); the mutated copy 18:44 to 18:53 UTC (10:44 to 10:53 PST); second run 2026-12-24 06:40 to 06:45 UTC (2026-12-23 22:40 to 22:45 PST) | OpenJDK 21.0.13.1, Debian 13, Tomcat 9.0.124 with `conf_original`, the private network namespace of `scripts/release-verification/run-integration.sh`; the four WARs `aa-20261222-548b1cdc` of the working tree, the bytes of T3 (mgmt SHA-256 3122b3d0f9edb0f6) | Passed | `unshare -rn bash scripts/release-verification/run-integration.sh LOG StatusPVsClusterTest` with `src/test/org/epics/archiverappliance/mgmt/pva/StatusPVsClusterTest.java` (SHA-256 35b458e52a95c93f): Tests run 3, Failures 0, Errors 0, Skipped 0 in 238.8 s, BUILD SUCCESS, `mvn exit 0`. The mutated copy, a clone of commit 548b1cdc with the change copied over it, `StatusPVs.java` building the names without the identity (SHA-256 652acb7dbc4b4719) and its own WARs (mgmt 7dbc19b6090c7fe4), with the same test file: Tests run 3, Failures 3. Cases 1 and 2 failed as predicted, with `ArchApp:appliance0:engine:pvCount did not answer within 120 s` and `ArchApp:appliance0:engine:eventRate did not answer within 120 s`; the prediction had named `engine:pvCount` for both, and case 2 asks first for `engine:eventRate`. Case 3 failed as predicted on the status, `Initial sampling` after 240 s. Not seen failing: in case 1 the comparison of the two server addresses, in case 2 the type and the unit, in case 3 the `appliance` of the status, the sample and the value 1; the equality of archived samples with the updates was seen failing in T3 (C8). The probe of 17:50 to 17:55 UTC (09:50 to 09:55 PST) is not counted. Recheck: the same command on the built WARs. Second run, by the decision of 2026-12-24 (2026-12-23 PST), with the same test file (35b458e52a95c93f) on the WARs `aa-20261224-548b1cdc` of the working tree (mgmt 0f6e9d941efff3ba), by the same command: Tests run 3, Failures 0, Errors 0, Skipped 0 in 258.4 s, BUILD SUCCESS, `mvn exit 0`. The mutated copy did not run again. Copies for the assertions not seen failing, by the order of the owner, 2026-12-24 23:56 to 2026-12-25 00:41 UTC (2026-12-24 15:56 to 16:41 PST): 8 copies built by `build-mutants.py` from a table written with its predictions before the builds, each built to WARs in a clone holding the change and run by the same command with the same test file (35b458e52a95c93f), one after the other. Control: the unchanged clone, Tests run 3, Failures 0. Each copy failed the cases written for it and no other, at the assertion named: the structure under another type name, case 2 at the type name of `engine:eventRate`; the value field under another name, case 2 at the type of the value and case 3 with an error, its PV having no value to read; the unit of `engine:pvCount` changed, case 2 at that unit; `engine:pvCount` read from the paused count, case 3 at the value, 0 where 1; a good reading published with severity MINOR, case 3 at the severity, 1 where 0; a JSON answer of retrieval without samples, case 3 at the samples; `getPVStatus` naming another appliance, case 3 at the `appliance` of the status; the PVA server of `appliance0` serving the names of both identities, case 1 at the comparison of the two server addresses, both `127.0.0.1:5075`, and case 3 at the value of the name of `appliance1`. No assertion of the three cases is left without a copy that made it fail, but the three that only say that an answer exists (the address of the first channel, the answer of `archivePV` and that of `getPVStatus`) |
| T5 | 2026-12-24 09:35 to 09:40 UTC (01:35 to 01:40 PST) for the run with the final driver, the fourth series 09:51 to 10:00 UTC (01:51 to 02:00 PST) and the fifth 10:12 to 10:21 UTC (02:12 to 02:21 PST); the run before it 06:36 to 06:40 UTC (2026-12-23 22:36 to 22:40 PST); the rehearsal 04:37 to 04:42 UTC (20:37 to 20:42 PST); the two series 04:42 to 05:40 UTC and 05:40 to 06:36 UTC (20:42 to 22:36 PST) | OpenJDK 21, Tomcat 9.0.124, `softIocPVX` of PVXS 1.5.3, Node 24, Chromium 156.0.8078.4 with playwright-core 1.64.1; one appliance of `scripts/ui-appliance.sh --working-tree` in its private network namespace for each run; the WARs `aa-20261224-548b1cdc` of the working tree (mgmt 0f6e9d941efff3ba, retrieval a0e11bd9800d4945, engine 752ea31ac772b7c2, etl dc50092b9b1242a0) | Passed | `bash scripts/ui-contracts/regress/m13/t5-run.bash RUN_DIR` with `t5-driver.cjs` (SHA-256 7775bc8fd2ca34c5), `t5-command.sh` (f0aee4cea0df2738), `t5-run.bash` (f0c22d7807572606) and `m3/softioc-m3.sh` (9a24296cfee619b1) on the static content of the working tree: the five PVs `Being archived` 90 s after the request, the eleven checks C1 to C11 Passed, `declared 11, ran 11, failed 0, incomplete 0, page errors 0`, `VERDICT Passed`, exit 0; the appliance served `draw.js` f489f813879695bf, `series.js` a6fabe19f0c4951e, `state.js` 6cda0a16170a0eeb, `viewer.js` 0518b7a468f9f722 and `operations.js` bc5ee1fedb40bff3, the bytes of the tree. The rehearsal, which is not counted, passed the eleven checks with the driver d97483ec5077b7e3. Series of the 12 mutated copies of `t5-mutants.json` (2108d6baf4c2a3ca) by `t5-series.bash` (c22b18523d82c132), the checks named for each copy written in the table before the first series. First series, with the driver d97483ec5077b7e3: the unchanged copy X0 passed the eleven checks, eleven copies failed exactly the checks named for them, and X9 ended Incomplete: its C4 stopped in the `check()` call of playwright, which waits 30 s for a checked state that the changed code never gives. That was a fault of the check: C4 clicks the checkbox instead and judges the address and the drawing after a bound of 5 s. Second series, on the final bytes: X0 passed the eleven checks and each of the 12 copies failed exactly the checks named for it: X1 C2 C3 C4 C5 C8 C10; X2 C6; X3 C3 C6 C8; X4 C8; X5 C8; X6 C9; X7 C7; X8 C2 C3 C5 C6 C7 C8 C10 C11; X9 C4; X10 C11; X11 C11; X12 C2 C3 C4 C5 C6 C8 C10. In every run of both series the appliance served the changed file with the hash recorded for the copy, and no page error was reported; the first line of each failed check of the eleven copies is the same in the two series, and names the difference its change makes (the low of a layer at the height of zero, the marks at the own values, the held sums in a straight drawing, a curve in the paths, no note, one layer in each panel of the split, the height of zero outside the grid lines, no layer from the address, the address without `stack=true` after the click, a link without `stack`, a link to `engine:dataRate`, the layers in the reverse order). Two series ran where the size named one. After them no copy had made these assertions fail: the layer of mm of C10; in C4 the state before the click and the removal of the layers and of `stack` by the second click; in C7 the equal spacing of the grid lines; in C8 that the address keeps `shape=smooth`, and the curve and the absent note of the drawing that is not stacked; in C9 the number of panels; in C11 the single link, its row, its page, the 24 hours and the clock readings, and the page the link opens; and the message of the retrieval in C2 and C9. Third series, 2026-12-24 07:09 to 08:22 UTC (2026-12-23 23:09 to 2026-12-24 00:22 PST), by the order of the owner, of the copies X13 to X24 added to the table (513af90056e7ffb3) with their checks written before it, the driver and the three scripts unchanged: X0 passed the eleven checks, and each copy failed exactly the checks named for it, on the assertion it was written for: X13 C10 (the layer of mm); X14 C4 (three layers before the click and after the second) and C8 (no curve and the note in the drawing that is not stacked); X15 C4 (three layers after the second click); X16 C7 (the spacing) and C2 C3 C4 C5 C6 C8 C10; X17 C8 (no `shape=smooth` in the address); X18 C9 (one panel); X19 C11 (two links); X20 C11 (the row); X21 C11 (the page of the link and the page it opens); X22 C11 (12 hours); X23 C11 (`to` one hour before the readings); X24 C2 C3 C5 C6 C8 C9 C10 C11 (the message). In every run the appliance served the changed file with the hash recorded for the copy, and no page error was reported. After the three series one assertion of C4 was unproven, that the checkbox is not checked before the first click. A fifth series, 2026-12-24 10:12 to 10:21 UTC (02:12 to 02:21 PST), proved it with the copy X26 of `t5-mutants.json` (b8c410d4a51259cd, 26 rows), written with its prediction before the run: `viewer.js` builds the checkbox checked whatever the display state. With the driver 3a9a991dbe4f34f7 and `t5-series.bash` e4aea2eeb8f17490 the unchanged copy X0 passed the eleven checks, and X26 failed C4 alone, its first line `the checkbox is checked before the check sets it`, with no page error; the appliance served `viewer.js` aada14560a08676b, the hash recorded for the copy. No assertion of the eleven checks is left without a copy that made it fail. C1 is a condition and has no copy. After the series the driver was changed by the decision of 2026-12-24 to give the verdict Failed and exit status 1 when a page reports an error (SHA-256 3a9a991dbe4f34f7; against 7775bc8fd2ca34c5 the header comment, the verdict, the exit status and one printed line for each page error differ, and no check differs). With it the run on the working tree was repeated once, with the same WARs, `t5-command.sh`, `t5-run.bash` and soft IOC: the eleven checks C1 to C11 Passed, `declared 11, ran 11, failed 0, incomplete 0, page errors 0`, `VERDICT Passed`, exit 0, and the appliance served the five files with the hashes of the tree. The three series ran with the driver 7775bc8fd2ca34c5 or the one before it and were not run again; none of their runs reported a page error, so the change gives each of them the verdict it had. A fourth series, 2026-12-24 09:51 to 10:00 UTC (01:51 to 02:00 PST), proved it with the copy X25 of `t5-mutants.json` (9dd39fdaa278ac93, 25 rows), written with its prediction before the run: `viewer.js` throws an error in a timer after it writes the message of the retrieval, which no check reads. `t5-series.bash` (e4aea2eeb8f17490) was changed for it: the name `page-error` in the table stands for a run in which a page reported an error, and the series compares it as it compares the failed checks; the comparison of the checks is not changed, and the three earlier series ran with c22b18523d82c132. With the driver 3a9a991dbe4f34f7 the unchanged copy X0 passed the eleven checks with `page errors 0`, and X25 passed the eleven checks, reported `page errors 68`, `VERDICT Failed` and exit 1, and was judged `X25 failed as named: page-error`; the appliance served `viewer.js` 2aca85b9027bfb71, the hash recorded for the copy. Not verified by T5: what the check design lists as not covered. Recheck: `bash scripts/ui-contracts/regress/stacked-trend/run.bash <new folder>`, the name of `t5-run.bash` since 2026-12-25, with the environment the README of `scripts/ui-contracts/regress` names |
| T6 | 2026-12-25 09:51 to 10:06 UTC (01:51 to 02:06 PST) for the local part; 18:42 to 19:08 UTC (10:42 to 11:08 PST) for the workflows | OpenJDK 21, Maven of the wrapper, Node 24; GitHub Actions | Passed | The local part, on the working tree with the page of step 5 and the files of T7: `./mvnw -B -ntp clean verify` ended with BUILD SUCCESS in 14:54 min, Tests run 4490, Failures 0, Errors 0, Skipped 2; `bash scripts/ui-routine-checks.bash` ended with 0 (tests 295 pass 295 fail 0); `bash scripts/ui-static-checks.bash` passed 566; `sh scripts/build-book.sh`, run at 09:50 UTC (01:50 PST), checked 1463 links in 24 pages with 0 failed. The workflows on commit 28f96701, which carries the change in four commits (57e66c39 the code and its tests, 6ccd93d5 the checks, f4fe53e1 the book, 28f96701 this register): Maven workflow run 51830963767 (https://github.com/jeonghanlee/epicsarchiverap-maven/actions/runs/51830963767), success, the jobs JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25 (informational) all success, each with 4490 tests, 0 failures, 0 errors and 2 skipped; Pages workflow run 51830963671, success, the jobs `Build the mdBook site` and `Deploy to GitHub Pages`, and the published page https://jeonghanlee.github.io/epicsarchiverap-maven/status-pvs.html answered HTTP 200 with Last-Modified 18:42:51 GMT, read with `curl` at 19:08 UTC (11:08 PST). Recheck: `gh run view 51830963767 --json jobs` |
| T7 | 2026-12-25 01:01 to 03:54 UTC (2026-12-24 17:01 to 19:54 PST) for the first runs; 10:41 to 18:15 UTC (02:41 to 10:15 PST) for the runs of every row of the three tables | OpenJDK 21, Node 24, Tomcat 9.0.124, Chromium 156.0.8078.4 with playwright-core 1.64.1, `softIocPVX` of PVXS 1.5.3, EPICS base 7.0.10; `build-mutants.py` of the test-framework skill | Passed | The files moved and took new names: `m13/t3-run.bash`, `t3-command.bash`, `t3-judge.pl` and `softioc-m13.sh` are `status-pvs/run.bash` (6a2cdc4df288049d), `command.bash` (274120941283cd6e), `judge.pl` (f7d5ffb1662b51fe) and `softioc.sh` (5f742815e8f5dfed); `m13/t5-run.bash`, `t5-command.sh`, `t5-driver.cjs`, `t5-series.bash` and `t5-mutants.json` are `stacked-trend/run.bash` (8e8d3d7f3d9280fb), `command.sh` (b80bc3410efdb785), `driver.cjs` (238fb240700549bc), `series.bash` (6c74203f900d3c1b) and `mutants.json` (b8c410d4a51259cd, the same bytes). Beside the names in comments and messages, the variables `T3_CHECKS`, `T3_COUNT`, `T3_PREFIX`, `T3_IDENTITY` and `T5_CHECKS` are `STATUS_CHECKS`, `STATUS_PV_COUNT`, `STATUS_PREFIX`, `STATUS_IDENTITY` and `TREND_CHECKS`, the record `M13:FAST` is `STATUS:FAST`, and the results of a run lie in `status-pvs` and `stacked-trend/results.json` of its folder; no check changed. The records of T3 and T5 above keep the names their runs used. New: `series-common.bash` (8be96aaf8ee5b409), `series-node.bash` (b01f5017437c28b3), `series-maven.bash` (11bfdf0c9e8d9684), `status-pvs/series-system.bash` (9690e2b2a22d0836) and six tables, which hold the rows of the earlier series and of those of 2026-12-24, each with its prediction: `status-pvs/mutants-system.json` 41 rows (5afc91b1379b4e49), `mutants-unit.json` 46 (401851fd00987b89), `mutants-dropped-totals.json` 19 (e4cc08defcd16ed2), `mutants-cluster.json` 9 (1a1d44aae596ac81), `mutants-dropped-totals-page.json` 27 (b0e116705994a4dc), `stacked-trend/mutants-layers.json` 35 (f267d717656cf105). Every row of the four tables of `src/main` applies to the tree: `build-mutants.py` built 41, 9, 46 and 19 copies. The two strengthened checks, `StatusPVsTest.java` 11243de15c971776 and `dropped-totals.test.mjs` 4c492359b3ef9a79. Runs, each after its unchanged copy passed: `series-node.bash` on the layers, 28 cases passed and 35 of 35 rows failed as named; on the totals of the pages, 7 cases passed and 27 of 27, among them the plural of the samples and of the PVs, which now fail the case of the appliances at its whole text; `series-maven.bash` on `StatusPVsTest`, 16 cases passed and 46 of 46, among them the row that reads every answer but HTTP 404, which now fails the two cases whose answer is not HTTP 200; on `DroppedEventsTotalsTest`, 5 cases passed and 19 of 19; on `StatusPVsClusterTest`, 3 cases passed and the one row run, the unit of `engine:pvCount`, failed case 2 as named; `status-pvs/series-system.bash`, the eleven checks passed on the renamed files, `checks 11, passed 11, failed 0, incomplete 0`, and the one row run, the event rate read from the paused count, failed C4 as named; `stacked-trend/series.bash`, the eleven checks passed with `page errors 0`, and the one row run, the checkbox built checked, failed C4 as named. Two rows of the totals of the pages differed in a first run of that table and were corrected before the run that counts: the samples not added up also fails the case of the appliances, because the strengthened text names the samples, 0 where 1 (the earlier prediction, two cases, is kept in this record); and the row of the PVs counted once for each kind had taken a note of its earlier table as a third case. Not run in these first runs with the tracked runners, and started on every row at 10:41 UTC (02:41 PST) by the decision of 2026-12-25: the other 40 rows of the system table, 8 of the cluster table and 25 of the browser table. Their changes ran under the earlier runners, as the records of T3, T4 and T5 state, with three differences: the row of the cluster table that leaves the identity out of the names changes the present line of `StatusPVs.java`, where the copy of 2026-12-22 changed the line before the rule of the names; the four rows of the system table that name C11 with C3 or C10 ran each check in a run of its own and never the two in one run; and `series-system.bash` ran one appliance at a time, so its `SERIES_JOBS` above 1 had not run. The runs of every row, with the same runners and tables (the SHA-256 above), the WARs of each copy built in a clone of the working tree and, for the browser table, the WARs `aa-20261225-548b1cdc` of `target`: `status-pvs/series-system.bash` with `SERIES_JOBS=3`, ended 15:06 UTC (07:06 PST), the unchanged clone passed the eleven checks and 41 of 41 rows failed as named, among them the four rows that name C11 with C3 or C10, each in one run of its two checks; `series-maven.bash` on the cluster table, ended 15:59 UTC (07:59 PST), 3 cases passed and 9 of 9 rows failed as named, among them the row that leaves the identity out of the present line; `stacked-trend/series.bash`, ended 18:15 UTC (10:15 PST), the eleven checks passed with `page errors 0` and 26 of 26 rows failed as named, the row of the page error by its verdict. So every row of the seven tables has failed as it names under its tracked runner. One observation without a cause: the last run of the browser table ended its driver at 17:44:32 UTC (09:44:32 PST) and stopped its appliance two seconds later, and the series ended 31 minutes after that; the logs of the run hold nothing for that time, the 25 runs before it took about 5 minutes each, and the result of the row was written at 17:44:34 UTC (09:44:34 PST). `bash scripts/ui-static-checks.bash` passed 566. Recheck: the runners with the tables, as the README of `scripts/ui-contracts/regress` states |
| T8 | 2026-12-25 19:26 to 21:00 UTC (11:26 to 13:00 PST) | OpenJDK 21, Tomcat 9.0.124 with `conf_original`, EPICS base 7.0.10 with PVXS 1.5.3; the private network namespaces of `scripts/release-verification/run-integration.sh` and of `scripts/ui-appliance.sh` | Passed | The PVA services that existed before, 19:27 to 19:54 UTC (11:27 to 11:54 PST): `unshare -rn bash scripts/release-verification/run-integration.sh LOG` with the eight classes on the WARs `aa-20261225-155ca1d8`, built from commit 155ca1d8 by `./mvnw -B -ntp -o package -DskipTests` (SHA-256 mgmt b3cc9fc52774d17c, retrieval 67c0d76fdb72b36f, engine 71ece94ae642cdfc, etl ceda51575ee110eb): Tests run 18, Failures 0, Errors 0, Skipped 0, BUILD SUCCESS, `mvn exit 0`; `PvaGetPVDataTest` 4, `PvaGetPVDataFixtureTest` 1, `PvaCallLimiterNetworkTest` 1, `PvaMemoryNetworkTest` 4 and `PvaOperatorMemoryNetworkTest` 2 of retrieval, `PvaGetArchivedPVsTest` 1, `PvaGetPVStatusTest` 1 and the four classes of the suite `PvaTest` 1 each of mgmt. The thread of the publisher: a run folder of the same day, read before the check was changed and not counted, showed that Tomcat names in the log of mgmt the threads that the web application left at its stop (`Event bus`, `Log4j2-TF-2-Scheduled-1`, `TCP receiver` and `TCP sender` of the PVA server), none named `StatusPVs`. C11 of `status-pvs/command.bash` (cdbb75f5dac5dca2) reads that log after the stop and before the start; `status-pvs/mutants-system.json` (79672a8afa268808, 42 rows) holds the row for it, written with its prediction before the runs: the stop of the PVA service of mgmt without the `shutdownNow()` of the timer (`PvaServlet.java` 723e9632a4689cff against 3a863e6aea2f9fe9). `status-pvs/series-system.bash`, 19:55 to 20:41 UTC (11:55 to 12:41 PST): the unchanged clone (mgmt WAR 79c3a222554fe75f) passed the eleven checks, C11 with `threads of the publisher among the 8 that Tomcat names as left by mgmt at its stop: 0`; the row (mgmt WAR f5cda06622832763) failed C11 with `threads of the publisher among the 9 that Tomcat names as left by mgmt at its stop: 1`, the thread `StatusPVs` among the names, as predicted, and also with `engine:droppedBuffer 350.0, expected 0`, which was not predicted. That line was examined before the next run: the archived samples of the run hold `engine:droppedBuffer` 0 at the four readings after the restart, 20:36:42 to 20:39:42 UTC (12:36:42 to 12:39:42 PST), and 350 at 20:40:42 UTC (12:40:42 PST), where `engine:writeSeconds` is 0.98 after 0.01 to 0.04, and the log of the engine names the full sample buffer of each of the 20 PVs of the IOC once; the change of the row acts at the stop of the earlier process and reaches none of this, so the line was taken as a fault of the environment, a write of the engine held back for about 20 s on a host that ran other work. The row ran again alone, 20:43 to 21:00 UTC (12:43 to 13:00 PST), with the same WARs: C11 failed on the line of the thread alone, 1 where 0, with `engine:droppedBuffer` 0 and `engine:writeSeconds` at most 0.02. Observed with it and not followed further: the line of C11 on `engine:droppedBuffer` can fail on an unchanged tree when a write of the engine is held back after the restart; in the runs of C11 of this row it did so once. Recheck: the two commands with their environment, as the README of `scripts/ui-contracts/regress` and the header of `run-integration.sh` state |

##### Closure Evidence

- Landing: commits 57e66c39 (the code and its tests), 6ccd93d5 (the checks, the mutation tables and the series runners), f4fe53e1 (the book) and 28f96701 (this register), pushed to `origin/master` on 2026-12-25 18:42 UTC (10:42 PST); 155ca1d8 (the workflow results in this register), pushed at 19:18 UTC (11:18 PST); 7cfec1f2 (the stop of the publisher in the restart check, with its row of the mutation table) and 87c40433 (the results of T8 in this register), pushed at 21:21 UTC (13:21 PST). Observed at 21:54 UTC (13:54 PST) with `git fetch` and `git rev-parse HEAD '@{upstream}'`, which printed 87c40433 twice, and with `git diff --stat origin/master 87c40433`, which printed nothing: `origin/master` holds the 60 changed paths of the commits. T1 to T8 passed. The Maven workflow on 87c40433, run 51849829686, succeeded at 21:49 UTC (13:49 PST) with its four jobs; the number of its tests was not read. Not verified, as the check designs and the rows of T3, T5, T7 and T8 record: the replacement of characters in the names of the link of the Operations page on a page; the layers at a lost connection, at a gap and at two samples at one time on a page, which the Node cases hold on the function; the tooltip, the legend, the statistics, the cursor table and the Y projection of a stacked chart; that no other PV carries the prefix, because the PVA server of mgmt answers no request for its list; an appliance whose stores lie on different file systems; a stopped engine and a stopped retrieval; and the 31 minutes without a log entry at the end of the last run of the browser table. Not verified on a page either, and by the decision of 2026-12-25 checked in a browser by M48: the drawing of the totals of dropped samples on the System and Operations pages, which T2 holds on the functions and the restart and totals checks on the calls; a fixed range of a unit and the note of a scale that is not linear in a stacked drawing; the card of the chart options; and the heights of a stacked drawing of means, which is what the link of the Operations page opens. Known of the checks: the line of the restart check on `engine:droppedBuffer` failed once on a host that held back a write of the engine, and the README of `scripts/ui-contracts/regress` says how such a run is told. Issue #66 observed CLOSED on 2026-12-25 21:54 UTC (13:54 PST), closed at 19:18:18Z by the `Closes #66` footer of 155ca1d8 on its push, after its body was replaced with the shipped state under Issue authority; the body was replaced once more at 21:56 UTC (13:56 PST) with the two acceptance items that T8 checked, and read back equal to the text sent, the issue still CLOSED.

##### GitHub Projection

Title: Appliance status measures are not archived PVs
Labels: enhancement
GitHub Milestone: none
Observed State: CLOSED (2026-12-25)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-26 23:20 UTC (15:20 PST); the body of the closed issue was replaced with `gh issue edit 66`: the acceptance item on the totals of dropped samples names the reading of the two pages with 1040 PVs, the Verification section names the page checks of commits f41d4f78 and daee0f2c with their 19 rows, and the paragraph on what is not verified holds the items of the Closure Evidence above that no later check covers; `gh issue view 66 --json title,body,labels,milestone,assignees,state,closedAt,updatedAt,comments` read it back CLOSED, closedAt 2026-12-25T19:18:18Z, label enhancement, assignee jeonghanlee, milestone none, no comment, updatedAt 2026-12-26T23:20:01Z, the ten acceptance items checked, the body equal to the one sent; earlier record: 2026-12-25 21:56 UTC (13:56 PST); the body of the closed issue was replaced with `gh issue edit 66`, with two more acceptance items (no thread of the publisher after a stop; the PVA services that existed before), commit 7cfec1f2 beside the checks and 204 rows of the mutation tables; `gh issue view 66 --json title,body,labels,milestone,assignees,state,closedAt,updatedAt,comments` read it back CLOSED, closedAt 2026-12-25T19:18:18Z, label enhancement, assignee jeonghanlee, milestone none, no comment, updatedAt 2026-12-25T21:56:10Z, the ten acceptance items checked, the body equal to the one sent; earlier record: 2026-12-25 19:21 UTC (11:21 PST); `gh issue view 66` read #66 CLOSED, closedAt 2026-12-25T19:18:18Z, label enhancement, milestone none, no comment, remote updatedAt 2026-12-25T19:18:18Z; earlier record: 2026-12-25 19:16 UTC (11:16 PST); the body was replaced with `gh issue edit 66` by a body written from this detail, with what was done, the eight acceptance items checked each with its result, what was not verified, and the scope left out; `gh issue view 66 --json title,body,labels,milestone,assignees,state,updatedAt` read it back OPEN, label enhancement, assignee jeonghanlee, milestone none, updatedAt 2026-12-25T19:16:46Z, the body equal to the one sent; earlier record: 2026-10-28 00:36 PDT; `gh issue list` read #66 OPEN, label enhancement, milestone none, remote updatedAt 2026-10-26T18:56:40Z, no difference of metadata from the Observed fields; earlier record: 2026-10-26 11:57 PDT; filed from the draft body with `gh issue create`, read back OPEN with label enhancement and assignee jeonghanlee

#### M14 - Measure the thread and valve limits and the remaining qualification cells of the retrieval protection

Origin: 2aecc361 / M14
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
| T1 | Integration, measurement | The load driver at 512 MiB and 2 GiB, `maxThreads` 200 and 40, concurrency raised until the connector saturates or the valve refuses | JDK 21, Tomcat 9.0.124, built WARs | A table of busy threads, response times, memory decisions and refusals per step; no OutOfMemoryError |
| T2 | Integration | `ValveConcurrencyTest` and the console check at the chosen default | same | The valve refuses above the default and admits below it; the console pages answer 200 below it |
| T3 | Integration, measurement | The qualification cells: Serial; Parallel and ZGC at 2 GiB and 4 GiB; pressure after commit; overshoot and headroom at the defaults; summary-pair admission at 2 GiB and 4 GiB with a transport-stage hold | same, with the collectors and heaps named | Each cell recorded with its result, or recorded as not measured with the reason |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, built WARs | Pending | none |
| T2 | Not run | JDK 21, Tomcat 9.0.124, built WARs | Pending | none |
| T3 | Not run | JDK 21, Tomcat 9.0.124, built WARs, the collectors and heaps named | Pending | none |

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

#### M15 - Study dynamic configuration reload and immediate API application

Origin: 2aecc361 / M15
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

#### M16 - Decide the limits on the array PVs that the engine archives

Origin: 2aecc361 / M16
Identity History: none
GitHub Issue: #94 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/94)
Status: Open

##### Summary

The debate that settled M11 left three questions outside it: a maximum element count for archiving (an operator's means to refuse one PV with a reason, since `EPICS_CA_MAX_ARRAY_BYTES` limits every PV of a client together and does not apply to the PVA path), the memory that buffered events keep (the sum of the element count, the rate and the length of the sample buffer, which a maximum for one PV does not bound), and the number of large conversions alive at once (the heap dump shows the arrays of several PVs alive together). A maximum with the default unlimited does nothing until it is set, so it needs a default that rests on the sizes of a site; M11 gives the measurements to choose it.

##### Scope

- Decide which of the three is worked, with the cost of one conversion and of one buffered event measured in M11.
- For a maximum element count: the default and the reason a PV above it is refused.

Out of scope: the conversion itself (M11); the retrieval of large arrays (issue #81); the heap size of a deployment.

##### Completion Criteria

- The owner decides the scope and the limits, and this row then names its completion criteria, test plan and plan; until then no check is defined.

##### Dependencies And Decisions

- M11: the measurements that this row needs.
- Decision Date 2026-11-13: the owner set these questions apart from M11 in one row whose scope is not settled, status Open until the owner decides.
- D7 (Decision Date 2026-11-16): the row is not part of release Ahsoka, and the release that carries it is not set; the book of release Ahsoka states the limit on arrays of millions of elements (`docs/book/src/retrieval.md`).

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. After M11, measure the memory kept by one buffered event and by the sample buffer of a PV of 5,529,600 elements at 1 Hz.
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
Labels: enhancement
GitHub Milestone: none
Observed State: open
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-07 08:27 UTC with `gh issue view 94`, updated 2026-12-07T08:27:35Z

#### G1 - Ansible tools ready for the integrated 24-hour campaign

Origin: 2aecc361 / G1
GitHub Issue: none
Status: Open

##### Summary

ansible-provision reports readiness of the actual collection, comparison and terminal-handling tools needed by M17 after their corrections. The condition is a report for this campaign, not closure of every Ansible follow-up issue. Affects M17.

##### Completion Criteria

- Required corrected tools demonstrate real-path capture, source/process/time selection, final handling and input/output comparison against retained or bounded real observations.
- The report identifies tools, supported scopes and unresolved limitations sufficiently to prepare M17 without treating a collector/evaluator failure as product failure.
- ETL/journal verdicts remain independent and original unsuccessful records remain preserved.

##### Verification Results

| Observed At | Result | Evidence |
| --- | --- | --- |
| Not run | Pending | No readiness report for the combined corrected-build campaign |

##### Closure Evidence

- none

#### M17 - Integrated 24-hour ETL, journal and sample-buffer verification

Origin: 2aecc361 / M17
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

#### M18 - Archiving continues across a change of the record

Origin: 2aecc361 / M18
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

#### M19 - Verify signal storage and important-signal delivery under client overload

Origin: 2aecc361 / M19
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
- Decision Date: 2026-10-31 (D4). The owner decided that this row is not part of release Ahsoka. It is the higher-level requirement; the sample buffer work that M30 (previous document, commit 2fe32046) does for the policies in the release and M18 does after it implements one part of it, and what M30 (previous document, commit 2fe32046) measures (buffer losses against event rates on the real path) is an input for the plan of this row. The row stays a long-term plan.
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

#### M20 - Release Ghost

Origin: 2aecc361 / M20
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

Release Ghost is the long-term release that follows release Ahsoka and release 2026-11. It carries the rows that the owner moved out of release Ahsoka or left outside it: M14, M18, M12, M9, M8, M19, M17 and M15, and the external gate G1 (D5), and M13, M10 and M7 (D8). Its version, branch, order and tests are not planned; the owner sets them when the rows named here are Complete or retired. The owner chose on 2026-11-02 to hold this release as a row of this register; the rule of one canonical document for each release line asks for a document of its own once the release is opened.

##### Scope

- Each of the rows named in the Summary is Complete, or retired by a recorded owner decision, in its own detail before this row starts its checks; the gate G1 is Complete.

Out of scope: every row of release Ahsoka.

##### Completion Criteria

- The rows named in the Summary are Complete or retired by a recorded owner decision.
- When the release is opened, the owner has set its version and its branch, and its rows and its release sections are in a canonical document of their own.

##### Dependencies And Decisions

- D5 (Decision Date 2026-11-02): the name Ghost, the rows it carries, and the choice to hold it as a row of this register.
- D8 (Decision Date 2026-11-16): the release also carries M13, M10 and M7.
- D12 (Decision Date 2026-12-07): release 2026-11 is Complete and this document is the reset of it; the rows are worked on master one at a time, from the easiest, before this row starts.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. When the rows named in the Summary are Complete or retired, the owner sets the version, the branch and the order of the rows; its rows move to a canonical document of their own, in which the release sections (Integrated Verification, Production Environment Tests, Version Changes, Release Execution and Release Verification) are written with the `release-cycle` procedure. This row is therefore an ordinary row and carries none of those sections: this register has no final release detail.

##### Closure Evidence

- none

##### GitHub Projection

none: this row has no issue.

#### M25 - Move the appliance to Tomcat 11

Origin: 2aecc361 / M25
Identity History: none
GitHub Issue: none (tracked in this register only)
Status: Deferred

##### Summary

The build compiles against `tomcat-servlet-api` of Tomcat 9 (`pom.xml`), whose servlet API is in the package `javax.servlet`. Tomcat 11 implements the Jakarta Servlet API in the package `jakarta.servlet`, so the move changes every class that uses the servlet API, the test fixture `TomcatSetup`, the launcher `scripts/run-local-appliance.bash`, and the pages of the manual that name the Tomcat version. The owner decided that the move is made in release 2027-02 or release 2027-03, before the support of Tomcat 9.0 ends on 2027-03-31 (D14).

##### Scope

- Build against the servlet API of Tomcat 11 and move every `javax.servlet` use to `jakarta.servlet`.
- Run the fixture, the launcher and the integration profile on Tomcat 11, and name Tomcat 11 in the manual.

Out of scope: the Tomcat that the environment repository (jeonghanlee/epicsarchiverap-env) installs, which is changed there.

##### Completion Criteria

- The build compiles against the servlet API of Tomcat 11 and no `javax.servlet` import is left.
- The default suite and the integration profile pass on Tomcat 11.

##### Dependencies And Decisions

- D14 (Decision Date 2026-12-07) defers this row to release 2027-02 or release 2027-03.
- Transition: Deferred on 2026-12-07 by D14; it returns to Not started when the work of that release opens.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. List every use of the servlet API and of Tomcat classes in the code, the tests, the scripts and the manual.
2. Move them to Tomcat 11 and run the checks (T1, T2).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | `./mvnw -B -ntp clean verify` against the servlet API of Tomcat 11 | JDK 21, Linux | The default suite passes |
| T2 | Integration | the integration profile through `scripts/release-verification/run-integration.sh` with `TOMCAT_HOME` set to a Tomcat 11 folder | JDK 21, Linux | Every integration test passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Linux | Pending | none |
| T2 | Not run | JDK 21, Linux | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

none: this row has no issue.

#### M29 - Redesign the startup coordination of the four web applications

Origin: 2aecc361 / M29
Identity History: none
GitHub Issue: #96 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/96)
Status: Not started

##### Summary

The four web applications of an appliance coordinate their startup by HTTP calls. Every web application schedules its startup task on its own startup executor 10 s after it is initialized and every 20 s after that (`DefaultConfigService.java` lines 378 to 401 at commit af0e7d76). mgmt runs its own post startup on that executor (`MgmtPostStartup`). etl, engine and retrieval call `/mgmt/bpl/webAppReady` every 20 s (`NonMgmtPostStartup`); mgmt answers 503 until its own startup is complete, and then calls the `/postStartup` of the caller (`WebappReady`), so three threads wait on each other: the startup executor of the caller, a request thread of mgmt and a request thread of the caller. `GetUrlContent` creates its HTTP client with `HttpClients.createDefault()` and sets no timeout. mgmt also polls `/startupState` of the components every 20 s until it has recorded all three. On 2026-12-09 neither Tomcat 9 nor Tomcat 11 offers an order or a dependency between web applications: a Host starts its contexts on one thread or several (`startStopThreads`) with no documented order, `crossContext` works only inside one Tomcat while the documented installation runs one Tomcat for each web application (`docs/book/src/install-bundle.md`), and `HealthCheckValve` (present in Tomcat 9.0.124) reports whether the containers are available, not whether the application reached `STARTUP_COMPLETE`. Systems that run several services together coordinate them without remote calls into each other's startup: Docker Compose orders services from outside with `depends_on` and `condition: service_healthy`; Elasticsearch forms a cluster, publishes a cluster state to every node, and lets a caller wait for a state with a timeout; Spring Boot and Kubernetes expose a readiness state that the application sets itself.

##### Scope

- Compare, for the four web applications, the startup coordination by an outside order (systemd or Compose), by a shared cluster state (a Hazelcast map that each component writes and mgmt reads), and by a readiness state that each component exposes; name for each what it replaces in the present code, what it needs from the installation, and its risks.
- With the owner's choice, replace the HTTP startup handshake (`webAppReady`, `/postStartup`, the 20 s polling) and give every wait a timeout.
- Replace the check of `StartupWithShortValveThresholdsTest` on the thread of the post startup, which belongs to the present handshake, with a check of the chosen way; keep its check that each component reports `STARTUP_COMPLETE` when mgmt reports that all have started up.

Out of scope: the defect fixed by M24, which this row builds on; the move to Tomcat 11, which is M25.

##### Completion Criteria

- A comparison of the three ways, with the parts of the present code each replaces, is recorded and the owner has chosen one.
- The chosen way replaces the HTTP startup handshake; no startup wait is left without a timeout; the default suite and the integration profile pass on Tomcat 11.

##### Dependencies And Decisions

- Decision Date: 2026-12-09. The owner decided that the startup coordination is redesigned as its own row after the move to Tomcat 11 (M25), and that M24 fixes the present defect with a small change first.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Write the comparison of the Scope and bring it to the owner for a choice.
2. Revise this plan with the chosen way before any code is changed.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | `./mvnw -B -ntp clean verify` | JDK 21, Linux, Tomcat 11 | The default suite passes |
| T2 | Integration | the whole integration profile through `scripts/release-verification/run-integration.sh` | JDK 21, Linux, Tomcat 11 | Every integration test passes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Linux, Tomcat 11 | Pending | none |
| T2 | Not run | JDK 21, Linux, Tomcat 11 | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Redesign the startup coordination of the four web applications
Labels: enhancement
GitHub Milestone: none
Observed State: open
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-09 17:56 UTC with `gh issue view 96`, updated 2026-12-09T17:56:02Z

#### M48 - Check the dropped totals and the stacked chart limits on real pages

Origin: 2aecc361 / M48
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

M13 is Complete with four things recorded as not verified on a page. The functions and the calls behind them are checked; no kept check opens the page that shows them. The method exists: the browser contract of M13, `scripts/ui-contracts/regress/stacked-trend/driver.cjs`, opens the Analyzer of retrieval and the Operations page of mgmt (`/ui/operations.html`) in Chromium with playwright-core on an appliance of `scripts/ui-appliance.sh`, and its series proves its checks. What is missing is the checks of these four things and, for the first, an appliance on which more than 1000 PVs have dropped samples.

##### Scope

- The Samples lost table of the Operations page and the Samples dropped row of the System page show the totals of `getDroppedEventsTotals` when more than 1000 PVs have dropped samples, read on the real pages in a browser.
- A stacked drawing of the Trend with a fixed range of a unit, and with a scale of a unit that is not linear: what is drawn and the note under the plot.
- The card of the chart options: the sentence on Stacked areas, on a chart with the tools of the Analyzer and on a chart without them.
- A stacked drawing of means, which an address without `interval=raw` gives and which the link of the Operations page opens: the heights of the layers.

Out of scope: a change of the shipped code, unless a check fails, and then the failure is reported before anything is changed; the rule of the names in the link for a prefix or an identity with a character outside a PV name, which needs a launcher option; the layers at a lost connection, at a gap and at two samples at one time on a page; the tooltip, the legend, the statistics, the cursor table and the Y projection of a stacked chart; the other things the Closure Evidence of M13 names as not verified.

##### Completion Criteria

- Each of the four things of the Scope holds a kept browser check on a real appliance, and the check passes.
- Each assertion of those checks is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction.
- The expected values come from the specification, from inputs the run writes, and from answers of the appliance that the driver reads apart from the page (the report of dropped samples without a limit, the means of retrieval); none comes from the page.
- The README of `scripts/ui-contracts/regress` states for each new entry point what it checks, when it is run and what it needs; no new file or folder name holds a milestone ID or a check label.

##### Dependencies And Decisions

- Decision Date: 2026-12-25. After the second-person pass on the closing record of M13 named four things that its Closure Evidence had left out of what is not verified, the owner directed that they are checked in a browser and not only recorded, in a row of their own that is worked after M13 is closed.
- Decision Date: 2026-12-26 (2026-12-25 PST). Of three ways for more than 1000 PVs to drop samples (records of 10 Hz archived with a period of 1 s; records of 1 Hz archived with a period of 10 s; records with a wrong time stamp), the owner chose records of 1 Hz archived with a period of 10 s.
- Decision Date: 2026-12-26 (2026-12-25 PST). The owner accepted the check design of T1 with its size, and of its two open points chose the second driver in `stacked-trend`, selected by a variable that `command.sh` and `series.bash` read, and the events that retrieval answers the driver as the means of L5.
- Decision Date: 2026-12-26. A third-person pass on the test code found two assertions without a mutated copy: that `axisScale[V]=linear` shows no note (L2), and that a row of the Samples lost table shows no number of samples while no PV dropped one (D2). The owner had a row added for each, Y10 and P9: the size is 19 mutated copies and 21 runs in place of 17 and 19.
- Decision Date: 2026-12-26. A second-person pass found that the third completion criterion named the specification and the inputs the run writes alone, where the accepted check design takes the samples of D3 and D4 from the report read without a limit and the means of L5 from retrieval. The owner had the criterion name those answers of the appliance as well.
- Decision Date: 2026-12-26. A second-person pass on the closing record counted nine kinds of lines in the two drivers that no mutated copy reaches, and the owner first chose a row for each. Read again against the test-framework skill, most of them are not assertions on a claim but conditions on the evidence a check reads, which that skill has recorded as Incomplete and not counted as an assertion; a mutated copy that stops at one proves nothing about a claim. The owner decided: no row is added for them; where a driver recorded such missing evidence as Failed, it records Incomplete; and the two series run again on the changed drivers, 21 runs, as the size allows after a change of the test bytes.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-25, the plan of commit 87dcadfb; the check design of T1 with its size and its two choices, 2026-12-26 (2026-12-25 PST)
Implementation Authorization: 2026-12-25, for the plan of commit 87dcadfb, whose step 3 writes the drivers from the accepted check design
Superseded Plan Artifacts: none

1. Read from the real pages, with a probe that changes nothing, each fact the check design will assume: where the two pages show the totals, the controls of a fixed range and of the scale of a unit, the card of the chart options, and what an address without `interval=raw` draws. Closed by T1.
2. Choose with the owner how an appliance comes to hold more than 1000 PVs with dropped samples, and write the check design table into this detail, with the size of the checks, of the mutated copies and of the runs, for acceptance before any driver is written. Closed by T1.
3. Write the drivers from the table, beside `scripts/ui-contracts/regress/stacked-trend` for the three things of the chart and in a folder named for the pages of the totals, with their rows in tracked mutation tables and their entries in the README. Closed by T1 and T2.
4. Record in this detail which of the things M13 names as not verified are then checked. Closed by T1.

Size: stated with the check design of step 2, before the tests are built.

Read in step 1 on 2026-12-25, 22:53 to 22:59 UTC (14:53 to 14:59 PST), with probes that changed no shipped file, on one appliance of `scripts/ui-appliance.sh` with the WARs of `aa-20261225-155ca1d8` (`git diff --stat 155ca1d8 87dcadfb -- src pom.xml` printed nothing), the history of `stacked-trend/command.sh` and one more record, `STATUS:FAST` at 10 Hz; Chromium 156.0.8078.4, a window of 1440 by 1100 px. No page reported an error. The ten served files a check of this row can depend on (`widget.js`, `draw.js`, `series.js`, `state.js` and `viewer.js` of retrieval; `widget.js`, `draw.js`, `operations.js`, `system.js` and `system/judge.js` of mgmt) had the SHA-256 of the working tree.

- Means: an address without `interval` requests `getData.json?pv=meanSample_N(PV)` for each signal and then holds `sample=PTNS`. N was 2 for a window of 1200 s, 6 for 3600 s, 31 for 21600 s and 124 for 86400 s, the span divided by 700 and rounded up, as the retrieval page of the book states. An event is stamped at the middle of its bin (3, 9 and 21 s after the start with N 6), and a layer holds each mean from its stamp to the next (the first vertices of a layer lay at 3.001, 9 and 21.001 s). With N 31 and 124 the answer began with an event at the start of the window. The history has a sample every 10 s or 60 s, so with N 2 every mean is one sample and the heights equal those of the raw drawing; a bin holds several samples only from a window of some hours.
- History link of the Operations page: `analyzer.html?pv=ArchApp%3Aappliance0%3Aengine%3AeventRate&from=...&to=...&stack=true`, a window of 24 hours that ends at the time the page was drawn, so N is 124.
- Fixed range: the tab Axes (`#axesTab`) holds one form for each unit (`form.axis-form[data-unit="V"]`) with Minimum (`#axis-0-low`), Maximum (`#axis-0-high`), Apply and Auto. Apply with 0 and 50 wrote `axisMin[V]=0` and `axisMax[V]=50` into the address, the axis read 0 to 50 and the layers kept their values on it; no note. With 5 and 20 the axis read 5 to 20 and the paths ran from -66.48 to 285.33 px, beyond the plot (12 to 220 px). Auto removed both parameters.
- Scale: the select Scale V of that form wrote `axisScale[V]=log`, `symlog` or `sqrt`; the select Y scale of the tab Options wrote `yscale=log`, `symlog` or `sqrt`. Each of the six, with `stack=true`, left the axis labels and the layers as with a linear scale and showed under the plot (`#trend-chart .chart-note`) "V: a stacked drawing needs a linear scale, so linear is shown."; `linear` and no choice showed no note. Without the stack, `yscale=log` drew the labels -5, 0, 5, 10, 15 and 20 at uneven heights with the note "V: the log scale needs values above zero, so symmetric log is shown."
- Card of the chart options: on the Analyzer the button "About Chart options: how is the line drawn?" is shown in the tab Options and opens `#infoCard` (role dialog), whose row Line ends "With Stacked areas, Smooth is drawn as Straight, with a note." The Operations page holds one chart, Load of the host (`ops-load-chart`), built without the tools; its button of the same name is hidden until Options (`#ops-load-optionsToggle`) and then the tab Chart (`#ops-load-tabChart`) are clicked, and the row Line of its card ends "Points draws the samples only."
- Totals with no dropped sample: the table `#droppedTable` of the Operations page held four rows (Wrong time stamp, Buffer overflow, Type change, Slow PVs with dropped samples), each with 0 PVs, "-", "-" and "Nothing to do."; the row Samples dropped of `#summary` on the System page read 0, Normal (`st ok`) and "No PV reports a dropped sample."
- Totals with one PV dropping: `STATUS:FAST`, archived with a period of 1 s, dropped its first sample within 55 s. The row Buffer overflow then read 1 PV (class `warn`), `STATUS:FAST` and 36 samples, and 276 after 36 s on the same page without a reload. The System page read "328 from 1 PV", Problem (`st bad`) and "328 samples were dropped from 1 PV. The stored data has holes.", and 488 after 26 s. `getDroppedEventsTotals` rose by 8 to 9 samples a second in that time: the number of samples does not stand still while the record posts, and the number of PVs does while the PVs are archived (a paused PV leaves the totals, see the reading of step 2). The Operations page draws again every 30 s and the System page every 20 s.

Read in step 2 on 2026-12-26, 00:39 to 00:43 UTC and 00:52 to 00:55 UTC (2026-12-25, 16:39 to 16:43 and 16:52 to 16:55 PST), on two starts of one appliance of the same WARs with 20 records `DROP:01` to `DROP:20` of 1 Hz, archived by one `archivePV` request with `samplingperiod` 10 and `MONITOR`:

- The 20 PVs read `Being archived` 85 s after the request, in both starts. The engine reports a sample buffer capacity of 2 for such a PV, and each PV dropped 8 samples in every 10 s: `getDroppedEventsTotals` rose by 160 samples in 10 s, all under `buffer`. The engine writes one warning for each PV in each write period in which its buffer was full (360 lines for 20 PVs in three minutes).
- `pauseArchivingPV` with the 20 names emptied the totals (0 PVs, 0 samples) and both pages read 0 and Normal; after `resumeArchivingPV` the count began again from 0. A pause therefore gives no state in which the numbers stand.
- A gate does: with the records written as `CALC` `A+B`, `INPB` a record `DROP:GATE`, a record changes, and so posts, only while the gate is 1. With the gate at 0 the 20 PVs were archived in the same 85 s and the totals stayed 0. `pvxput DROP:GATE 1` made all 20 drop within 15 s; `pvxput DROP:GATE 0` at 200 samples left the totals at 20 PVs and 200 samples for the 70 s read. `getPVsByDroppedEventsBuffer?limit=2147483647` then answered 20 rows that sum to 200, the row Buffer overflow of the Operations page read 20 and 200, and the System page read "200 from 20 PVs", Problem and "200 samples were dropped from 20 PVs. The stored data has holes."
- The retrieval page of the book states the size of a bin and the stamp at its middle; it does not state where a bin starts.

Check design of T1, written on 2026-12-26 (2026-12-25 PST) before its driver code and accepted by the owner on that date with its size. Two contracts, each one appliance of `scripts/ui-appliance.sh --count 10 --working-tree --source-root`, Chromium with playwright-core, a window of 1440 by 1100 px. A check whose condition or control does not hold is Incomplete; a page error makes the run Failed.

The totals on the pages, in a folder `scripts/ui-contracts/regress/dropped-pages`. Its soft IOC wrapper writes `DROP:GATE` (0 at the start) and 1040 gated records of 1 Hz, `DROP:0001` to `DROP:1040`; its command script archives the 1040 with a period of 10 s by one request and waits for `Being archived`. The number 1040 is 40 above the limit of 1000 rows of the reports the page reads. After D2 the driver opens the gate, waits until the report read with `limit=2147483647` holds 1040 rows whose least `eventsDropped` is 10, and closes the gate. Every number of a page is compared as a number, its group separators removed.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| D1 | The state of the claim exists; a condition of D3 and D4, not a claim of the change | after the gate is closed: `getDroppedEventsTotals` twice, 10 s apart; `getPVsByDroppedEventsBuffer` with `limit=1000` and with `limit=2147483647` | set by the driver: the gate opened and closed with `pvxput`, each value read back with `pvxget` | both readings of the totals name 1040 PVs under `buffer` and the same samples; the report answers 1000 rows with the limit of 1000 and 1040 rows without it, each of at least 10 samples; otherwise the run is Incomplete |
| D2 | While no PV dropped a sample the pages say so (control of D3 and D4; the book: the Overview shows a Problem verdict while any PV dropped a sample) | the Operations page and the System page, loaded while the 1040 PVs are archived and the gate is still 0 | set by the command script: the PVs `Being archived`; the driver reads the totals at 0 PVs before and after each page | the four rows of `#droppedTable` read 0 PVs and no number of samples; the row Samples dropped of `#summary` reads 0 and the verdict Normal (`st ok`) |
| D3 | The Samples lost table of the Operations page counts every PV and every sample when more than 1000 PVs dropped samples (the fourth completion criterion of M13) | the Operations page, loaded after D1 | set by the driver in D1: the gate closed; the totals read before and after the page are equal, otherwise Incomplete | the row Buffer overflow reads 1040 PVs, the number of records the run archived, and the sum of `eventsDropped` over the 1040 rows of the report read without the limit; a count of the 1000 rows the page read would give 1000 PVs and at least 400 samples fewer; the rows Wrong time stamp and Type change read 0 PVs |
| D4 | The row Samples dropped of the System page equals the sum over all channels (the same criterion) | the System page, loaded after D1 | as D3 | the value reads that sum of samples and 1040 PVs, the verdict is Problem (`st bad`), and the detail names the same two numbers |

The limits of the stacked drawing, with the setup of `stacked-trend/command.sh` (the generated history; the signals A `SR:GEN:SLOW`, B `SR:GEN:SINE` and C `SR:GEN:NORMAL`, unit V; the window of 20 minutes and the six chosen times of the check design of T5 of M13, with `interval=raw`, unless a check names another). A height is compared within 0.001 px, as in that design.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| L1 | A fixed range of a unit applies while stacked, and the axis then need not hold zero (the book on Stacked areas; decision of 2026-12-22 of M13) | `pv=A&pv=B&pv=C&stack=true&axisMin[V]=5&axisMax[V]=20`; the same address without the two parameters as the control | set by the address | the lowest label of the value axis is 5 on the lowest grid line and the highest is 20 on the highest; at each chosen time the layers hold the heights of C2 of M13, computed from the CSV rows on that axis, also where they lie beyond the plot; in the control the lowest label is 0, and a control that reads 5 to 20 makes the check Incomplete |
| L2 | A stacked unit is drawn on a linear scale whatever scale is asked, and a note under the plot says so (the book: the value axis of a stacked unit is linear; decision after the seventh review of step 4 of M13) | the address of C2 with `axisScale[V]=log`, with `axisScale[V]=symlog`, with `axisScale[V]=sqrt` and with `yscale=log`; controls: `axisScale[V]=linear`, and `yscale=log` without `stack` | set by the address | each of the four: grid lines of equally spaced labels are equally spaced, the layers hold the heights of C2, and one `p.chart-note` under the plot names the unit V and the word linear; with `axisScale[V]=linear` no note is shown; the control without the stack draws labels that are not equally spaced, and one that draws them equally spaced makes the check Incomplete |
| L3 | On a chart with the tools of the Analyzer the row Line of the card of the chart options holds the sentence on Stacked areas, which says that Smooth is drawn as Straight (decisions after the seventh and the eighth review) | the Analyzer with the address of C2; the tab Options; the button "About Chart options" | set by the check: the tab chosen, the button seen and clicked, the card `#infoCard` read once it is shown | the `dd` of the `dt` Line holds one sentence with the words Stacked areas, Smooth and Straight |
| L4 | On a chart without the tools the row holds no such sentence (decision after the eighth review) | the Operations page of mgmt, the chart Load of the host: Options, the tab Chart, the button of the same name | set by the check: each control seen before it is clicked | the `dd` of Line names Smooth and holds no word Stacked |
| L5 | A stacked drawing of means stands each layer on the sum of the means below it, as it does with samples (the book on Stacked areas and on the Automatic interval) | `pv=A&pv=B&pv=C&stack=true` without `interval`, over the 24 hours that end 10 minutes before the end of the history, the window of the History link | set by the address | each of the three requests of the page names `meanSample_124`, 86400 divided by 700 and rounded up; at six stamps in the middle third of the window, layer k holds the heights of the arriving and of the leaving sum of the held means of the first k-1 signals and of the first k; the means are the events that `getData.json` answers the driver for the same three requests |

The two points the design left open, as the owner decided them on the same date (the first of each): (1) where the checks L1 to L5 live. A second driver in `stacked-trend`, chosen by a variable that `command.sh` and `series.bash` read with the present file as the default, repeats no setup and changes one line of each of the two files, so the unchanged copy and one row of the present table run once more; a folder of its own repeats the setup of about 45 lines and leaves the present contract untouched; added to `driver.cjs`, the checks change the bytes its 26 rows are bound to, and those rows run again. (2) the source of the means of L5. The events that retrieval answers the driver are read apart from the page and need no rule of the bins, and the operator is held by its own tests; computed from the CSV rows, they need a rule for where a bin starts, which the book does not state and the owner would decide.

Size, in proportion to four things that one row of M13 left unread: 9 checks (D1 to D4, L1 to L5); 17 mutated copies, each one run of its contract on one appliance, 8 of `judge.js` and `operations.js` for D2 to D4 and 9 of `draw.js`, `widget.js`, `series.js` and `viewer.js` for L1 to L5, each row with its prediction before the series; one rehearsal of each contract on the unchanged tree before its series, which for the totals also reads the time 1040 PVs need to be archived and to drop, and the form of a number above 999; one unchanged copy at the head of each series. That is 2 rehearsals and 19 runs, about 10 minutes a run of the totals and 6 of the chart. A rerun is allowed for a run the environment made Incomplete, once and alone, for a row whose prediction was corrected from the mechanism, and after a change of the test bytes; any other rerun is a change of this size. By the decision of 2026-12-26 after the third-person pass on the test code, the size became 19 mutated copies, 9 for D2 to D4 and 10 for L1 to L5, and 21 runs.

Step 3 was written on 2026-12-26 (2026-12-25 PST): `stacked-trend/limits.cjs` with `stacked-trend/mutants-limits.json` (10 rows, Y1 to Y10), the folder `dropped-pages` (`run.bash`, `softioc.sh`, `command.sh`, `driver.cjs`, `series.bash` and `mutants.json` with 9 rows, P1 to P9), and the entries of both in the README. `stacked-trend/command.sh` runs the driver file that `TREND_DRIVER` names, by one changed line and one comment line; `stacked-trend/series.bash` takes the table and the results file of that driver, by a block of seven lines, one comment line and two changed lines, more than the one line the design named. Three wordings of the design were corrected to what was built, none of them an expected value or a tolerance. The design said that the command script opens and closes the gate; the driver does, so that the check sets the state it reads. The design counted rows of `system.js`; the 9 rows of the totals change `judge.js` (7) and `operations.js` (2), where the claims of D2 to D4 are computed and drawn. And `limits.cjs` holds two conditions the table did not name: L1 and L2 are Incomplete when the samples of the store are not the CSV rows, and L4 when mgmt does not serve the `widget.js` that retrieval serves. Without a row, because they are conditions on the evidence a check reads and not assertions on a claim, and since the change of the drivers on 2026-12-26 each makes its check Incomplete: in `limits.cjs` the message of the retrieval, an axis that is not read, a layer whose path holds a command other than M, L and Z, a card that is not shown after the click, a row Line of L4 that does not name Smooth, the stamps of L5, and the controls of L1 and L2; in `dropped-pages/driver.cjs` the number of rows of the Samples lost table, a row of that table or the row Samples dropped that is not read, totals that are not zero before the gate opens or that move while a page is read, and the state of D1. Also without a row: a control of a page that is not shown within its bound (the tab Options, the button of the card, Options and the tab Chart of the chart Load of the host) fails its check, because the state of the page explains it. The number of layers belongs to the assertion on their heights, which Y8 fails.

Rehearsals on the unchanged tree on 2026-12-26 (2026-12-25 PST), with the WARs of `aa-20261225-155ca1d8` and the static content of the working tree, Chromium 156.0.8078.4: `limits.cjs`, 01:08 to 01:12 UTC (17:08 to 17:12 PST), `declared 5, ran 5, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`. `dropped-pages`: a first start at 01:08 UTC ended before the appliance, because `softioc.sh` was not executable, a fault of the new file that its mode 755 corrects; the second, 01:17 to 01:24 UTC (17:17 to 17:24 PST), read the 1040 PVs `Being archived` 180 s after the request, held the gate open for 15 s, in which the 1040 PVs dropped 11480 samples and the report of 1000 rows summed to 11040, and ended `declared 4, ran 4, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`; the engine wrote 2080 warnings of a full buffer. The form of a number above 999, which the size names as a reading of this rehearsal, was not kept by it, because a passing line holds the numbers and not the text of the page; the series kept it: the row Buffer overflow of P1 read `1,000` and `10,040`, groups of three digits with a comma. After the change of the two drivers by the last decision of 2026-12-26, each was rehearsed once more on the unchanged tree, 18:59 to 19:05 UTC (10:59 to 11:05 PST): `limits.cjs` `declared 5, ran 5, failed 0, incomplete 0, page errors 0`; `dropped-pages` `declared 4, ran 4, failed 0, incomplete 0, page errors 0`, with the 1040 PVs `Being archived` after 170 s, 11460 samples dropped and 11020 in the report of 1000 rows. What the changed drivers record was seen on the real path in three runs of the review of that change, 19:09 to 19:18 and 20:34 to 20:39 UTC (11:09 to 11:18 and 12:34 to 12:39 PST), each on a copy of the tree with one change; two ended Incomplete and the third, in which a difference was seen as well, Failed: with the step line drawn as a curve, L1, L2 and L5 ended Incomplete and L3 and L4 passed; with the row of the System page under another name, D2 and D4 ended Incomplete and D1 and D3 passed; with a row Line that holds the word Stacked and not the word Smooth, L4 ended Failed with both lines. The test code then had a third-person pass, whose two rows more are the decision of 2026-12-26 above, and a second one without a finding; the series ran after it, and T1 holds their result.

Step 4, on 2026-12-26: of what the Closure Evidence of M13 names as not verified on a page, four things hold a kept check after this row. D3 and D4 read the totals of dropped samples on the Operations and on the System page with 1040 PVs dropping; L1 and L2 read a fixed range of a unit and the note of a scale that is not linear in a stacked drawing; L3 and L4 read the card of the chart options with and without the tools; L5 reads the heights of a stacked drawing of means over the 24 hours of the History link. The other things that evidence names stay not verified.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System, browser | The browser checks of the four things on a real appliance of `scripts/ui-appliance.sh`, from the check design of step 2, and the series of their mutated copies | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Every check passes on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-26 20:39 to 21:43 UTC (12:39 to 13:43 PST) for the series on the drivers as they stand; 10:08 to 11:15 UTC (02:08 to 03:15 PST) for the first series; the rehearsals 01:08 to 01:24 UTC (2026-12-25 17:08 to 17:24 PST) and 18:59 to 19:05 UTC (10:59 to 11:05 PST) | OpenJDK 21, Tomcat 9.0.124, Chromium 156.0.8078.4 with playwright-core 1.64.1, EPICS base 7.0.10 with PVXS 1.5.3; the WARs of `aa-20261225-155ca1d8` with the static content of the working tree or of the mutated copy | Passed | On the drivers that record missing evidence as Incomplete: `stacked-trend/series.bash` with `TREND_DRIVER=limits.cjs`, `X0 passed: declared 5, ran 5, failed 0, incomplete 0, page errors 0` and `series: 10 copies, 10 failed as named` (Y1 L1; Y2, Y3, Y4 and Y10 L2; Y5 and Y7 L3; Y6 L4; Y8 L1, L2 and L5; Y9 L5), ended 21:26 UTC; `dropped-pages/series.bash`, `X0 passed: declared 4, ran 4, failed 0, incomplete 0, page errors 0` and `series: 9 copies, 9 failed as named` (P1, P2 and P3 D3; P4, P5 and P8 D4; P6 and P9 D2; P7 D2 and D3), ended 21:43 UTC. The failing lines of every row, read in its results file, are those its reason names: P1 read 1,000 PVs and 14,040 samples where the 1040 PVs had dropped 14,600; P9 read a 0 in the Dropped cell of each row before the gate opened; Y1 read an axis from 0 to 30; Y9 requested `meanSample_247`; Y10 showed the note at `axisScale[V]=linear`; Y4 failed on the missing note at `yscale=log`, with the line of its control added. No row ended Incomplete, a run whose appliance serves another file than the copy is printed as void and none was, and no run was repeated. The first series, on the drivers of commit f41d4f78, gave the same 19 lines; with it ran `stacked-trend/series.bash OUT X1` on the present driver after the change of `command.sh` and `series.bash`, 10:08 to 10:18 UTC: `X0 passed: declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `X1 failed as named: C2 C3 C4 C5 C8 C10`. The test files of the last series, by the first 12 digits of their SHA-256 read before it and again when this row was written: in `stacked-trend`, `limits.cjs` 5798979b468e, `mutants-limits.json` 24742adbc81a, `command.sh` fa4224c4f7d4, `series.bash` bf95c548b6ba, `run.bash` 8e8d3d7f3d92; in `dropped-pages`, `run.bash` 78605cc69649, `softioc.sh` 502ef805b0ca, `command.sh` becbf35839ab, `driver.cjs` 162c653bb803, `series.bash` d62d5066463a, `mutants.json` 83914e94071f |
| T2 | 2026-12-26 22:40 to 23:07 UTC (14:40 to 15:07 PST) on the commit that carries the changed drivers; 18:04 to 18:31 UTC (10:04 to 10:31 PST) on the commits before | Node 24 on the committed tree; GitHub Actions | Passed | On 226df8e5: `bash scripts/ui-static-checks.bash`, `[PASS] Interface files (passed=566 failed=0)`; `bash scripts/ui-routine-checks.bash`, 295 tests, 295 pass, 0 fail; the Maven workflow, run 52019612485, succeeded at 23:06 UTC (15:06 PST) with its four jobs (Debian 13, JDK 21, Rocky Linux 8.10, and JDK 25, which is informational). On 321dfae8, before the two drivers were changed: the same two local results, and the Maven workflow, run 51986918164, succeeded at 18:29 UTC (10:29 PST) with its four jobs. No commit of this row changes a file under `docs/book`, so the Pages workflow did not run |

##### Closure Evidence

- Landing: commits f41d4f78 (the two drivers, their mutation tables and runners, and the README) and 321dfae8 (this register), pushed to `origin/master` on 2026-12-26 18:04 UTC (10:04 PST); daee0f2c (the two drivers record missing evidence as Incomplete) and 226df8e5 (this register), pushed at 22:40 UTC (14:40 PST). Observed at 23:07 UTC (15:07 PST) with `git fetch` and `git rev-parse HEAD '@{upstream}'`, which printed 226df8e5 twice, and with `git diff --stat origin/master 226df8e5`, which printed nothing: `origin/master` holds the 12 changed paths of the four commits. T1 and T2 passed. The four completion criteria: each of the four things of the Scope holds a kept check that passes (D3 and D4; L1 and L2; L3 and L4; L5); each assertion of those checks on a claim failed on a mutated copy, 19 rows as named, in the series on the drivers as they stand, and what has no row, the conditions on the evidence a check reads, which make it Incomplete, and the controls of a page, is listed with step 3 by the decision of 2026-12-26; the expected values come from the sources the third criterion names; the README states for each of the two entry points what it checks, when it is run and what it needs, and no new name holds a milestone ID or a check label. This row has no GitHub issue. Not verified, and outside this row: the other things the Closure Evidence of M13 names; and `stacked-trend/driver.cjs`, the driver of M13, records missing evidence as Failed as the two drivers of this row did, which this row does not change.

#### M49 - Record missing evidence as Incomplete in the stacked-trend driver

Origin: 2aecc361 / M49
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

The browser contract of the stacked drawing, `scripts/ui-contracts/regress/stacked-trend/driver.cjs` (checks C1 to C11), records a check as Failed also when it could not read what it compares: a message of the retrieval other than the expected one, an axis that is not read, a layer whose path holds a command other than M, L and Z. In the other direction, a control of a page that is not shown (the tab Options or the checkbox Stacked areas of C4) stops its check, which the driver then records as Incomplete with the line "the check stopped". The two drivers of M48 record missing evidence as Incomplete, keep Failed for a difference that was seen, and record a control that is not shown within its bound as Failed, by the decision of 2026-12-26 of M48 and the test-framework skill. Two drivers of one folder then follow different rules. On an unchanged tree the verdicts do not differ; they differ when a page is broken.

##### Scope

- `driver.cjs` records a check as Incomplete when only evidence is missing, as Failed when a difference from the expected value was seen, with the missing evidence named beside it, and as Failed when a control of a page is not shown within its bound.
- The last series of M13 ended one run with 31 minutes without a log entry, which was not explained and whose log no longer exists. For each run of the series of this row, the time between its last line and its end is read and recorded.
- The mutation table `stacked-trend/mutants.json` (26 rows): each row still fails as named. A row that failed only through a line that becomes missing evidence gets a change that reaches the claim, or its assertion is listed as not proven with the reason.

Out of scope: a new check; a change of the shipped code; the other drivers of `scripts/ui-contracts/regress`; the renaming of the committed folders, which is M47.

##### Completion Criteria

- Each line of `driver.cjs` that records a result is of one of the three kinds of the Scope, and the header of the file states the rule.
- On the unchanged tree the eleven checks pass.
- Each of the 26 rows fails as named on the changed driver, or is rewritten or listed as the Scope says, with its prediction written before the series.
- The README of `scripts/ui-contracts/regress` states the rule once for the drivers that follow it.
- The time between the last line and the end of each of the 27 runs of the series is recorded with T1, with what it shows of the 31 minutes of the last series of M13.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. The owner chose to change `driver.cjs` to the rule of the two drivers of M48 now, in a row of its own, over leaving it as recorded in the Closure Evidence of M48 and over a Backlog row.
- Decision Date: 2026-12-27 (2026-12-26 PST). For the row X24, a first proposal took it out of the table and a second one gave the runner a prediction of Incomplete; read against the test-framework skill, neither holds: the message of the page is the sign a wait ends on and an explanation beside a result, a check judges its own evidence after the bound, and the design of C11 names the message as an expected value. The owner accepted that reading: X24 keeps its change and names C11, the runner is not changed, and the size is the one written with step 2. Seen with it and not changed by this row: `limits.cjs` of M48 records another message alone as Incomplete.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-27 (2026-12-26 PST), the plan of commit 03ffb8be
Implementation Authorization: 2026-12-27 (2026-12-26 PST), for the plan of commit 03ffb8be
Superseded Plan Artifacts: none

1. Read each line of `driver.cjs` that records a result and sort it into the three kinds; write the list into this detail. Closed by T1.
2. For each of the 26 rows, derive from its change which line it fails through; write into this detail the rows that fail only through a line of missing evidence, each with its rewritten change or the reason it is not proven, before any run. Closed by T1.
3. Change `driver.cjs` and its header, and the sentence of the README. Closed by T1 and T2.
4. After the review of the test code, run `stacked-trend/series.bash` once: the unchanged copy and the 26 rows; read for each run the time between its last line and its end. Closed by T1.

Size: no new check; one driver changed; 26 rows, of which step 2 names those that change; one rehearsal on the unchanged tree and one series of 27 runs, about 5 minutes a run. A rerun is allowed for a run the environment made Incomplete, once and alone, for a row whose prediction was corrected from the mechanism, and after a change of the test bytes. The size is accepted with the list of step 2.

Step 1, read on 2026-12-27 (2026-12-26 PST) in `stacked-trend/driver.cjs` as commit 03ffb8be holds it. The lines that record a result are of five kinds today:

- Missing evidence recorded as Failed, which becomes Incomplete: no axis with two labelled values (the layers of C2, C3, C4, C5, C8 and C10, the marks of C6 and of C9, both parts of C7); a layer whose path holds a command other than M, L and Z where the heights of the layers are read (C2, C3, C4, C5, C8, C10) or their vertices (part (b) of C7). The marks of C9 and part (b) of C7 were added to this list by the review of the test code.
- The message of the retrieval, recorded as Failed when it is not the expected one (C2, C3, C5, C6, C8, C9, C10). It is the sign the page gives when a retrieval ends, and the driver waits for it for at most 60 s. By the test-framework skill a check judges what it reads once that bound is reached, and writes the message of the page beside a value that is absent or wrong; the message decides nothing by itself. These lines become that: the message is written beside a result that is Failed or Incomplete.
- A difference that was seen, which stays Failed: the number of layers, their heights, the marks and the pin, the address and the state of the checkbox, the axis of C7, the curve, the note and the address of C8, the panels of C9, the layers of C10, and of C11 the number of links, their row, page, names, parameters and span, and after the link is followed the page, the checkbox, the layers and the message, which the check design of C11 names as an expected value.
- A control that is not shown, which stops its check and is recorded as Incomplete with "the check stopped", and becomes Failed: the tab Options and the checkbox Stacked areas of C4.
- Incomplete already, which stays: C1, the condition of the others; the control of C7 that holds zero as well; a check that stops for another reason.

Step 2, derived on the same date from the change of each of the 26 rows of `mutants.json` and the lines above. 25 rows keep their prediction: X1 to X23 and X26 fail through a difference that was seen (X4 also meets the path command of a layer, which C8 reads as a claim of its own), and X25 through the page error. One row changes its prediction and keeps its change: X24 writes another message of the retrieval. Its drawing is whole, so C2, C3, C5, C6, C8, C9 and C10 judge their own evidence after the bound and pass, and C11 fails on the message its design names: X24 names C11 alone in place of eight checks. No row reaches the tab or the checkbox of C4, so that kind has no row, as in the two drivers of M48.

Size, accepted by the owner on 2026-12-27 (2026-12-26 PST) with this list: one driver changed, with its header; `mutants.json` keeps its 26 rows, one with another prediction; the README with the rule; one rehearsal on the unchanged tree and one series of 27 runs (the unchanged copy and 26 rows): 28 runs, about 5 minutes each, and longer for X24, whose pages wait 60 s for a message that does not come. The reruns allowed are those named above.

Step 3 was written on 2026-12-27 (2026-12-26 PST): `driver.cjs` records each result by one rule (`settle`), reads an axis or a path that is not read as missing evidence, writes the message of the page beside a result that is not Passed, keeps the message of C11 as a difference, and fails C4 when its tab or its checkbox is not shown within 15 s; its header states the rule. `mutants.json` names C11 alone for X24 and is otherwise unchanged. The README states the rule for the three browser drivers.

The test code was reviewed on the same date in two passes that ran the driver on changed copies of the tree, with the WARs named below. The first pass found the two lines that the list of step 1 now holds: part (b) of C7 counted a path that is not read as vertices outside the grid lines, and C9 took a panel whose axis is not read for one without the marks of its signal, and each recorded Failed. Both record missing evidence since, and C4, C7 and the second page of C8 write the message of the page beside a result that is not Passed, as the other checks do. The driver since then has the SHA-256 `407b39144da33cb8825e1744dab878afc3637721733bd9243ce95d39753022ed`. What the runs showed:

- On that driver, started between 04:44:00 and 04:44:05 UTC (2026-12-26 20:44:00 to 20:44:05 PST): a copy whose step line is drawn as a curve ends C2, C4, C5, C7 and C10 Incomplete and the six others Passed, `VERDICT Incomplete`, exit status 3; a copy whose value labels are not read ends C2 to C10 Incomplete and C1 and C11 Passed, `VERDICT Incomplete`, exit status 3; the second copy with another message of the retrieval, run with C4 and C7, ends both Incomplete with the message of the page beside each.
- On the driver before that correction, whose C4 differs only in that it wrote no message: a copy without the tab Options (01:04 UTC, 2026-12-26 17:04 PST) and a copy without the label Stacked areas (04:27 UTC, 2026-12-26 20:27 PST), each run with C4, end it Failed with `the tab Options is not shown` and `the checkbox Stacked areas is not shown in the tab Options`; the copy of X24, run with C2 and C11 (01:04 to 01:06 UTC, 2026-12-26 17:04 to 17:06 PST), ends C2 Passed and C11 Failed with `followed: message: 1 signals read.`.

Rehearsal of that driver on the unchanged tree, the rerun that the size allows after a change of the test bytes, 04:39 to 04:44 UTC (2026-12-26 20:39 to 20:44 PST), with the WARs of `aa-20261225-155ca1d8` (`git diff --stat 155ca1d8 HEAD -- src pom.xml` printed nothing) and the static content of the working tree: `declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`. The rehearsal of the driver before the review, 00:54 to 00:59 UTC (2026-12-26 16:54 to 16:59 PST), ended the same way.

Step 4 ran once, 06:18 to 08:31 UTC (2026-12-26 22:18 to 2026-12-27 00:31 PST), and T1 holds its result. The time between the last line of a run and its end is read from the files of the series: the last line from the time at which `OUT/ID.log` was last written, the end from the time at which `OUT/ID.results.json` was written, which `series.bash` copies when `run.bash` returns. It is 1.7 to 2.2 s in 26 runs and 8.1 s in X13, and T1 holds the value of each run; the next run starts 0.2 to 0.3 s after that copy, and the series ended at 08:31:09 UTC, the second in which the results of its last run were copied. Of the 31 minutes of the last series of M13: this series, run by `series.bash` on the same 26 rows, shows no wait after a run, so the 31 minutes did not occur again; their cause stays unread, because the logs of that series no longer exist.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System, browser | `stacked-trend/run.bash` on the unchanged tree and `stacked-trend/series.bash` with `mutants.json` on the changed driver | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | The eleven checks pass on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-27 06:18 to 08:31 UTC (2026-12-26 22:18 to 2026-12-27 00:31 PST) for the series; the rehearsal 04:39 to 04:44 UTC (2026-12-26 20:39 to 20:44 PST) | OpenJDK 21, Tomcat 9.0.124, Chromium 156.0.8078.4 with playwright-core 1.64.1, EPICS base 7.0.10 with PVXS 1.5.3; the WARs of `aa-20261225-155ca1d8` with the static content of the working tree or of the mutated copy | Passed | `stacked-trend/run.bash` on the unchanged tree: `declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`. `stacked-trend/series.bash`: `X0 passed: declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `series: 26 copies, 26 failed as named`: X1 C2, C3, C4, C5, C8 and C10; X2 C6; X3 C3, C6 and C8; X4, X5 and X17 C8; X6 and X18 C9; X7 C7; X8 C2, C3, C5, C6, C7, C8, C10 and C11; X9, X15 and X26 C4; X10, X11 and X19 to X24 C11; X12 C2, C3, C4, C5, C6, C8 and C10; X13 C10; X14 C4 and C8; X16 C2, C3, C4, C5, C6, C7, C8 and C10; X25 the page error. Every failed check of every row, read in its results file, holds a difference that was seen: the heights of layers or marks (X1, X2, X3, X12, X13, X16), `layers read 0, expected 3` (X8), `6 of 6 paths hold a command other than M, L and Z` in C8 (X4, the one failed check that also holds a line of missing evidence, the heights that are not read), `notes read []` (X5), `3 signals: layers 1,1,1` (X6), `the height of zero 580.000 lies outside the grid lines` (X7), `the address holds no shape=smooth` (X17), `3 signals: panels read 1` (X18), the address or the checkbox of C4 (X9, X26), layers of C4 drawn before the checkbox is set or after it is cleared (X14, X15), the link of C11 (X10, X11, X19 to X23), and for X24 `followed: message: 1 signals read.` alone, with C1 to C10 passed. No row ended Incomplete, a run whose appliance serves another file than the copy is printed as void and none was, and no run was repeated. A run took 4.2 to 5.2 minutes and X24 19.2 minutes; the time between the last line of a run and the copy of its results is 1.7 to 2.2 s in 26 runs and 8.1 s in X13, in the order of the runs, in seconds: X0 1.8, X1 2.0, X10 2.1, X11 2.1, X12 2.2, X13 8.1, X14 2.0, X15 1.9, X16 2.0, X17 1.9, X18 2.0, X19 2.0, X2 2.0, X20 1.8, X21 2.1, X22 2.0, X23 2.0, X24 1.7, X25 2.0, X26 1.9, X3 2.0, X4 1.9, X5 2.0, X6 2.1, X7 1.9, X8 2.0, X9 2.1. The test files, by the first 12 digits of their SHA-256 read before the series and again after it: `driver.cjs` 407b39144da3, `mutants.json` 400cdc02d50a, `command.sh` fa4224c4f7d4, `series.bash` bf95c548b6ba, `run.bash` 8e8d3d7f3d92 |
| T2 | 2026-12-27 08:33 UTC (00:33 PST) for the two local suites; 09:30 UTC (01:30 PST) for the workflow | Node v24.16.0; GitHub Actions | Passed | On the bytes of commit ca1ec3cf before it was made: `bash scripts/ui-static-checks.bash` passed 566 with none failed, and `bash scripts/ui-routine-checks.bash` 295 tests with 295 passed. The Maven workflow run 52085413329 on commit fb3859a6 ended `success`, with its four jobs (JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25, informational) successful. Recheck: `gh run view 52085413329` |

##### Closure Evidence

- Landing: commits ca1ec3cf (the driver, its mutation table and the README) and fb3859a6 (this register), pushed to `origin/master` on 2026-12-27 09:04 UTC (01:04 PST). Observed at 10:39 UTC (02:39 PST) with `git fetch` and `git rev-parse HEAD '@{upstream}'`, which printed fb3859a6 twice, and with `git diff --stat origin/master HEAD`, which printed nothing: `origin/master` holds the four changed paths of the two commits. T1 and T2 passed.
- The five completion criteria: every line of `driver.cjs` that records a result is of one of the three kinds, with C1, the condition of the others, Incomplete as step 1 lists it, and the header of the file states the rule; the eleven checks pass on the unchanged tree (T1); each of the 26 rows failed as named, with the prediction of X24, the one that changed, written in step 2 and in `mutants.json` before the series (T1); the README states the rule once for the three browser drivers; T1 holds the time between the last line and the end of each of the 27 runs, and step 4 what it shows of the 31 minutes of M13. This row has no GitHub issue.
- Not verified: the cause of the 31 minutes without a log entry of the last series of M13, whose logs no longer exist. Of the lines of `driver.cjs` that write missing evidence or the message of the page, no run reached these: the message of the page beside a result of C2, C3, C5, C6, C8, C9 or C10, which the runs showed beside C4 and C7 only (step 3); the line that records C7 Incomplete when the axis of its control holds zero as well; the line that records C1 Incomplete when retrieval does not answer the CSV rows, and the one that then records the checks which need those rows Incomplete; and the line that records a check that stops. The controls of C4 that are not shown have no row of the mutation table; the runs on changed copies of step 3 show them. `stacked-trend/limits.cjs` records another message of the retrieval alone as Incomplete, which this row does not change.

#### M50 - Check the readouts of a stacked chart on a real page

Origin: 2aecc361 / M50
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

The book says of Stacked areas that the tooltip, the legend and the cursors show the own value of each signal, not the sum, and that the Y projection uses the own values. No check reads any of them on a stacked chart: the browser contract of M13 reads the layers, the marks and the text of a pin.

##### Scope

- On the Analyzer, with the signals of `stacked-trend/command.sh` stacked: the values of the tooltip at a chosen time, the values of the legend, the cursor table and the bars of the Y projection, each against the own values of the signals from the CSV rows of the generated history, as the book says.
- The value axis of a stacked unit (`draw.js`): it holds zero, the tops of the layers and the own values of its signals, so that every sample of the window is in a bar of the Y projection.
- The statistics table of the same chart, against the statistics of the own values of the signals: the decision of 2026-12-22 of M13 keeps the own value of each signal in the tooltip, the legend, the statistics and the cursor table. The book has no sentence on the statistics of a stacked chart.
- With a fixed range of a unit on the same stacked chart: the table Visible range, the table of the legend and the Y projection count the samples inside the range, as the book says of the Visible range statistics and of the Projection tab.
- The sentence of `docs/book/src/retrieval.md` that names the tooltip, the legend and the cursors as showing the own value of each signal on a stacked chart: it names the statistics table as well.

Out of scope: the same readouts of a chart that is not stacked; a change of the shipped code other than the value axis of a stacked unit, unless a check fails, and then the failure is reported before anything is changed.

##### Completion Criteria

- Each of the five readouts holds a kept browser check on a real appliance, and the check passes; so does the check of the fixed range.
- Each assertion of those checks on a claim is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction; a check that cannot read its evidence ends Incomplete.
- The README of `scripts/ui-contracts/regress` states what the entry point checks, when it is run and what it needs.
- The book names the statistics table among the readouts that show the own value of each signal on a stacked chart.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. Of the things the Closure Evidence of M13 names as not verified, the owner directed that each one that can be verified is verified, and that one that cannot be verified today becomes a row that first makes it verifiable.
- Decision Date: 2026-12-28 (2026-12-27 PST). The owner set the order: M50, then M51 to M54 in number order, then M14; accepted this plan with the change of its third-person review and the work on the sentence of the book; and authorized its implementation.
- Decision Date: 2026-12-28 (2026-12-27 PST), after step 1 found that the Y projection of a stacked chart leaves out the samples outside the axis of the sums. The owner accepted the check design of step 2 with its size, and chose that the value axis of a stacked unit also holds the own values of its signals, over a sentence of the book that the projection counts the samples inside the axis alone. This changes the decision of M13 that makes that axis from the tops of the layers.
- Decision Date: 2026-12-28 (2026-12-27 PST), before the change of the axis. It reaches two kept checks: the control of L1 of `limits.cjs`, which read an axis from 0 without a range, and the row X7 of `mutants.json`, whose change is the changed line. The owner chose that the control of L1 reads an axis that holds zero, the condition of the book, over one that only differs from the range; and the runs after the review of the test code: the series of `readouts.cjs` with a row that takes the change back, 9 runs after its rehearsal; the unchanged copy and X7 for `driver.cjs`, whose bytes do not change; and the whole series of `limits.cjs`, 11 runs, whose bytes change: 23 runs.
- Decision Date: 2026-12-28 (2026-12-27 PST), after the review of the test code found five conditions of `readouts.cjs` that no row of its table fails: the time the tooltip names, the time of a cursor reading, the time difference of the cursors, the unit after a value, and the column Unit. The owner chose a row for each, as the accepted design names those values, over taking the conditions out: the table holds 13 rows, its series 14 runs, and the three series 27.
- Decision Date: 2026-12-28. After the runs that reached every line of the driver, one thing stayed not verified: what the statistics and the Y projection of a stacked unit count when the unit has a fixed range. The owner directed that it is verified in this row: the check R7 with its row, and the series of `readouts.cjs` once more, because the bytes of the driver change.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-28 (2026-12-27 PST), the plan of commit a3f4a340 with the statistics decided as in M13 and the sentence of the book added
Implementation Authorization: 2026-12-28 (2026-12-27 PST), for that plan
Superseded Plan Artifacts: none

1. Read from the real page, with a probe that changes nothing, where each of the five readouts is shown on a stacked chart, the state in which it exists (the tool, the tab or the option that shows it) and the form of its numbers. Closed by T1.
2. Write the check design table into this detail, with the size of the checks, of the mutated copies and of the runs, for acceptance before a driver is written. Closed by T1.
3. Write the driver as a further driver of `stacked-trend` chosen by `TREND_DRIVER`, with its mutation table and its entry in the README, and add the statistics table to the sentence of the book. By the decisions of 2026-12-28: change the value axis of a stacked unit in `draw.js`, with the control of L1 and the row X7 that follow it. Closed by T1 and T2.
4. After the review of the test code, run the series that the last decision of 2026-12-28 names, each once. Closed by T1.

Size: stated with the check design of step 2, before the tests are built.

Step 1, read on 2026-12-28 (2026-12-27 PST) by two throwaway probes on one appliance each, with the four signals and the history of `stacked-trend/command.sh`, the window of `driver.cjs`, the address parameter `stack=true`, Chromium 156.0.8078.4 in the zone UTC, on the static content of commit a3f4a340:

- Tooltip: a pointer over the plot shows a box with the time and one row for each signal, its name, value and unit.
- Legend values: the default legend lists the names alone; `legend=table` in the address shows a table with one row for each signal and the columns that `legendStats` names.
- Cursor table: shown once a cursor is set, by `cursor1` and `cursor2` in the address: of each signal the value and time each cursor reads, the time difference and the value difference.
- Statistics: the table Visible range stands under the chart without any option and again in the Data tab. The table Summary above it is computed by the viewer from a request of its own and is not a readout of the chart.
- Y projection: `yproj=1` in the address draws the bars and one mean line for each signal; its table is the table Visible range.
- Numbers: three decimals from 1 up, four below 1, the exponent form below 0.001.

Found by the second probe and not changed: on the stacked chart the Y projection leaves samples out. The bins are those of the value axis of the unit (`projection.js`), and the stacked axis of V runs from 0 to 30, so the 59 of the 121 samples of `SR:GEN:SINE` that are below zero are in no bar; without stacking the axis runs from -5 to 20 and all 121 are counted. The table Visible range counts 121 in both. The book says of the Y projection that it uses the own values, and the decision of 2026-12-22 of M13 calls it a histogram of the own values of each signal. What the stacked chart does with such samples the owner decided on the same date: the third decision above.

Check design of T1, written on 2026-12-28 (2026-12-27 PST) before its driver code. One driver, `stacked-trend/readouts.cjs`, chosen by `TREND_DRIVER`, on the appliance, window and signals of `driver.cjs`; `SLOW` holds a sample each 60 s, the others each 10 s. A check is Failed when a difference from its expected value was seen or a readout that the address asks for is not shown within its bound, and Incomplete when it could not read what it compares; the message of the page is written beside such a result. A shown number agrees with the expected one within half a unit of its last shown digit, or when both are below 1e-9.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| R1 | The store holds the history; a condition of the others, not a claim | the events retrieval answers for the four signals in the window | read by the driver | the rows of the CSV files of the generator |
| R2 | The tooltip shows the own value of each signal, not the sum (the book on Stacked areas) | the pointer at 242 s and at 482 s after the start; every signal holds a sample at 240 s and at 480 s, so the nearest sample and the last sample at or before are the same, 2 s behind the pointer, where a pixel is about 1.3 s and the middle between two samples is 5 s | the box, after the pointer is moved | its time within 2 s of the chosen one; one row for each signal with the CSV value at 240 s or 480 s |
| R3 | The legend shows the own values (the same) | `legend=table` with the seven columns | set by the address | Min, Max, Mean, Median, Std dev, Last and Samples of the CSV rows of the window; Std dev is the sample standard deviation, which the book leaves open and this design fixes |
| R4 | The cursors show the own values (the same) | `cursor1` at 240 s and `cursor2` at 480 s after the start | set by the address | the CSV values at the two times, their times, 240 s, and the second value less the first |
| R5 | The table Visible range holds the statistics of the own values (decision of 2026-12-22 of M13) | the address of R2 | drawn with the chart | Samples, Min, Mean, Median, Max, Std dev and Unit of the CSV rows of the window |
| R6 | The Y projection is a histogram of the own values with a line at their mean (the book; the same decision) | `yproj=1` | set by the address; the value interval of each bar from the labels of its axis | each bar as wide as the share of the CSV samples in its interval against the fullest bar, a sample within 1e-9 of an edge on either side; every sample of the window in a bar; the mean line at the mean |

Mutation table `stacked-trend/mutants-readouts.json`, each row one change of the shipped code with its prediction: the tooltip writes the stacked value (R2); the legend is given the stacked values (R3); the cursor table reads the stacked values (R4); the value difference of the cursors is the sum of the two (R4); the table Visible range is given the stacked values (R5); the bars are made from the stacked values (R6); the mean line is made from the stacked values (R6).

Size: six checks, one of them a condition; one new driver with its mutation table of 7 rows; the entry of the README and the sentence of the book; one rehearsal on the unchanged tree and one series of 8 runs (the unchanged copy and 7 rows), about 5 minutes each. A rerun is allowed for a run the environment made Incomplete, once and alone, for a row whose prediction was corrected from the mechanism, and after a change of the test bytes. A change of the shipped code for the Y projection is not in this size.

Step 3, first part, written on 2026-12-28 (2026-12-27 PST): `stacked-trend/readouts.cjs` (R1 to R6; `READOUT_CHECKS` limits a run) and `stacked-trend/mutants-readouts.json` with 7 rows, Q1 to Q7, each of which applies to the tree and leaves a file that parses. One row differs from the list of the design: the bars and the mean line are made from one list of values, so Q6 gives the projection the drawn values and names R6 with R3 and R5, which read the same list, and Q7 puts the line at the median. The driver sets the zone of the browser to UTC, in which it writes its expected times.

Run of the driver on the tree before the change of the axis, 05:54 to 05:58 UTC (2026-12-27 21:54 to 21:58 PST), with the WARs of `aa-20261225-155ca1d8` and the static content of commit a3f4a340: R1 to R5 Passed, and R6 Failed with `SR:GEN:SINE: 58 of 121 samples lie in no bar, the first -0.15679269490150965` and no other line; `declared 6, ran 6, failed 1, incomplete 0, page errors 0`. The check fails on the defect it was written for, before the change. It counts 58 and not 59 because one sample below zero lies within 1e-9 of the edge of the first bar.

Step 3, second part, written on the same date after the two decisions above. `draw.js` makes the value axis of a stacked unit from zero, the tops of the layers and the own values of its signals. `limits.cjs`: the control of L1 reads an axis that holds zero. `mutants.json`: X7 names the changed line and leaves the axis the own values alone, the change it made before. `mutants-limits.json`: the reason of Y1 names the axis as it is made. `mutants-readouts.json`: Q8 takes the own values out of the axis again and names R6, so the table holds 8 rows. The README holds the entry point, the checks R1 to R6 and the row of the table, counts four browser drivers under the verdict rule, and says of C7 that the axis holds every layer; the comment of `command.sh` names the driver. The book says that the axis of a stacked unit holds the own values, and names the Visible range statistics among the readouts that show them.

The 26, 10 and 8 rows of the three tables apply to the changed tree. `bash scripts/ui-static-checks.bash` passed 566 and `bash scripts/ui-routine-checks.bash` 295 of 295; `series-node.bash` with `stacked-trend/mutants-layers.json`, which names no line of `draw.js`, printed `series: 35 copies, 35 failed as named`.

Rehearsals on the changed tree, 06:08 to 06:12 UTC (2026-12-27 22:08 to 22:12 PST), each on one appliance with the WARs of `aa-20261225-155ca1d8`, which served the changed `draw.js` (SHA-256 `bfe55cd0493350071c4c934bbb8dd933e2bca33bec74e2b7f6b56a90e45c9a1d`): `readouts.cjs` `declared 6, ran 6, failed 0, incomplete 0, page errors 0`; `driver.cjs` `declared 11, ran 11, failed 0, incomplete 0, page errors 0`; `limits.cjs` `declared 5, ran 5, failed 0, incomplete 0, page errors 0`; each `VERDICT Passed`. R6, which failed before the change, passes after it. The rehearsals of `driver.cjs` and `limits.cjs` are two runs more than the 23 of the decision.

After the first pass of that review, by the last decision above: `mutants-readouts.json` holds Q9 to Q13 (the time of the tooltip, R2; the time of a cursor reading, R4; the time difference, R4; the unit after a value, R2 and R4; the column Unit, R5), `readouts.cjs` records the hash of `statistics.js`, which Q13 changes, and an unused variable of R2 is gone. The 13 rows apply to the changed tree. The second pass of the review had no finding, and the driver was rehearsed once more on the changed tree, 06:18 to 06:22 UTC (2026-12-27 22:18 to 22:22 PST): `declared 6, ran 6, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`.

Step 4 ran once, the three series side by side, 06:23 to 07:21 UTC (2026-12-27 22:23 to 23:21 PST): 27 runs, and T1 holds their result.

Check R7, designed on 2026-12-28 before its code, by the last decision above. It joins `readouts.cjs` and reads one page.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| R7 | With a fixed range of a unit, the statistics and the Y projection of a stacked drawing count the samples inside the range (the book: Visible range counts the displayed samples inside the time and value ranges; the histogram and the table of the Projection tab count the samples inside a chosen value range) | `yproj=1`, `legend=table` with the seven columns, `axisMin[V]=5` and `axisMax[V]=20`; in the window `SLOW` lies inside the range with its 21 samples, `SINE` outside it with all 121, `NORMAL` holds 120 inside and one 0.097 below 5, and the unit mm has no range | set by the address | the table Visible range and the table of the legend: the statistics of the CSV values from 5 to 20 for the signals of V and of every value for mm, and 0 samples for a signal with none inside; the Y projection as in R6 over those values, and no bar and no mean line for a signal with none inside. The other cells of a signal with no sample inside are not compared, because the book states no form for them. A sample within 1e-9 of an end of the range makes the check Incomplete, because the book states no rule for it |

Its row Q14 lets the projection ignore the range (R7). Four rows of the table gain R7 beside what they name, because R7 reads the same lists on its page: Q2 (the legend), Q5 (the table), Q6 (the drawn values) and Q7 (the mean line). Q8 does not: the axis of V is the fixed range.

Size of this addition: one check and one row, so 7 checks and 14 rows; one rehearsal on the unchanged tree; the series of `readouts.cjs` once more, 15 runs; and three runs on changed copies for the lines of R7 that no row reaches.

R7, written on 2026-12-28 from its design above: `readouts.cjs` holds the check, and the comparison of the Y projection is one function that R6 and R7 share; `mutants-readouts.json` holds Q14 and names R7 beside Q2, Q5, Q6 and Q7; the README lists seven checks and 14 rows. Rehearsal on the unchanged tree, 09:33 to 09:37 UTC (01:33 to 01:37 PST): `declared 7, ran 7, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`. The change of the driver was read whole before the series, and only the lines it replaces are gone. The series ran once, 09:37 to 10:42 UTC (01:37 to 02:42 PST), and T1 holds its result. Three runs beside it, 09:38 to 09:43 UTC (01:38 to 01:43 PST), reach the lines of R7 that no row reaches: on the copy whose tables and tooltip have another class or label, R7 Failed with `the table Visible range is not shown` and `the table of the legend is not shown`; on the copy whose tables hold another title and whose bars have another class, R7 Failed with `no column Median` for both tables and `no bar of the Y projection is shown`; and with the range from 8 to 20, where a sample of `SR:GEN:SLOW` is 8, R7 Incomplete with `a sample of SR:GEN:SLOW lies at an end of the range, where the book states no rule`.

Runs on changed copies with the driver as it stands (SHA-256 `c231f06728aa72928409fa1e778a030c0cb49699ed602e58569b55b05d59c613`), 19:44 to 19:55 UTC (2026-12-28 11:44 to 11:55 PST), reach every line of it that records a result other than a difference of a value, but for the line of a sample at an end of the range, which the run with the range from 8 to 20 above reached:

- A copy that gives the tooltip, the table of the legend, the cursor table and the tables of statistics another class or label: R2 Failed with `no tooltip is shown` at both times; R3, R4 and R5 Failed with `the table of the legend is not shown`, `the table of the cursors is not shown` and `the table Visible range is not shown`; R6 Incomplete with `the color of a signal was not read` for both units; R7 Failed with the two lines of the tables that are not shown.
- A copy whose value labels are not read and whose message of the retrieval differs, run with R6: Incomplete with `no axis with two labelled values was read` for both units and `the page shows the message: 4 signals read.` beside it.
- A copy whose tables hold another title for Median and the names in lower case, whose bars and grid lines have another class, and whose message differs: R2 Incomplete with `no plot was read`; R3 Failed with `no column Median`; R4 Failed with `rows read 0` for each signal; R5 Failed with `no column Median` and `rows read 0` for each signal; R6 Failed with `no bar of the Y projection is shown`; R7 Failed with those lines of both tables and of the bars; each with the message of the page beside it.
- A copy that draws no bar for one signal, run with R6: Failed with `SR:GEN:SLOW: no bar`.
- A copy that puts every sample of a unit in one bin, run with R6: Incomplete with `the height of a bin was not read from 1 bars` for both units.
- The unchanged tree after the history of `SR:GEN:SLOW` was removed from the LTS store of the run: R1 Incomplete with `SR:GEN:SLOW: retrieval answers 0 samples, the CSV file holds 21, or a time or a value differs`, and R2 to R7 Incomplete with `the samples of the store are not the CSV rows (R1)`.
- A copy whose chart disappears when the tooltip is shown, run with R2: Incomplete with `the check stopped: page.evaluate: TypeError: Cannot read properties of null (reading 'scrollIntoView')`.
- The driver with no appliance to answer it: `readouts.cjs: TypeError: fetch failed` and exit status 3.
- A copy of the driver that leaves `stack=true` out of its address, on the unchanged tree: `declared 7, ran 7, failed 0, incomplete 0, page errors 0` and `VERDICT Passed`, so the same readouts hold the own values, and the samples inside a fixed range, on a chart that is not stacked.

The same copies gave the same lines for R1 to R6 on the driver before R7, 07:55 to 08:00 and 09:09 to 09:24 UTC (2026-12-27 23:55 to 2026-12-28 00:00 and 01:09 to 01:24 PST).

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System, browser | The browser checks of the five readouts on a real appliance of `scripts/ui-appliance.sh`, and the series of their mutated copies; after the change of `draw.js`, the contracts of `driver.cjs` and `limits.cjs` on the changed tree with the runs the decision of 2026-12-28 names | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Every check passes on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-28 09:37 to 10:42 UTC (01:37 to 02:42 PST) for the series of `readouts.cjs` with R7; 06:23 to 07:21 UTC (2026-12-27 22:23 to 23:21 PST) for the three series before it; the rehearsals 06:08 to 06:12 and 06:18 to 06:22 UTC (22:08 to 22:12 and 22:18 to 22:22 PST); the run before the change 05:54 to 05:58 UTC (21:54 to 21:58 PST) | OpenJDK 21, Tomcat 9.0.124, Chromium 156.0.8078.4 with playwright-core 1.64.1, EPICS base 7.0.10 with PVXS 1.5.3; the WARs of `aa-20261225-155ca1d8` with the static content of the working tree or of the mutated copy | Passed | Before the change of the axis `readouts.cjs` ended R1 to R5 Passed and R6 Failed with `SR:GEN:SINE: 58 of 121 samples lie in no bar`. On the changed tree, `stacked-trend/series.bash` with each driver: `readouts.cjs`, `X0 passed: declared 6, ran 6, failed 0, incomplete 0, page errors 0` and `series: 13 copies, 13 failed as named` (Q1 and Q9 R2; Q2 R3; Q3, Q4, Q10 and Q11 R4; Q12 R2 and R4; Q5 and Q13 R5; Q6 R3, R5 and R6; Q7 and Q8 R6); `limits.cjs`, `X0 passed: declared 5, ran 5, failed 0, incomplete 0, page errors 0` and `series: 10 copies, 10 failed as named` (Y1 L1; Y2, Y3, Y4 and Y10 L2; Y5 and Y7 L3; Y6 L4; Y8 L1, L2 and L5; Y9 L5); `driver.cjs` with the row X7, `X0 passed: declared 11, ran 11, failed 0, incomplete 0, page errors 0` and `X7 failed as named: C7`. The failing lines of the rows of `readouts.cjs`, read in their results files, name the difference each change makes: Q1 and Q3 read 10.068 V, the sum, where `SR:GEN:SINE` holds 0.8817 V; Q2 and Q5 read the statistics of the tops of the layers, 121 samples for `SR:GEN:SLOW`; Q4 reads a value difference of 17.700 V for -0.6728 V; Q6 finds no sample of `SR:GEN:SINE` in a bar, and the statistics of the sums in the legend and in the table; Q7 reads the mean line of three signals at another height; Q8 reads `58 of 121 samples lie in no bar`, the line of the tree before the change; Q9 reads a tooltip one minute late; Q10 a cursor reading at 23:35:00 for 23:34:00; Q11 `2400.0 s` for 240 s; Q12 the values without a unit; Q13 `Unit: expected V, read -`. X7 reads the height of zero outside the grid lines and 57 vertices outside them; Y1 reads an axis from -10 to 30 where the range is 5 to 20, the axis a stacked unit of these signals has without a range since the change. No row ended Incomplete, none was void, and no run was repeated; a run took 4.1 to 4.6 minutes. The files, by the first 12 digits of their SHA-256 read before the series and again after them: `draw.js` bfe55cd04933, `readouts.cjs` 46bcd59aefde, `mutants-readouts.json` a0197cc1f66a, `limits.cjs` eec552662609, `mutants-limits.json` 58043ce30bc9, `driver.cjs` 407b39144da3, `mutants.json` c85964b42c40, `command.sh` 8c5f72d183be, `series.bash` bf95c548b6ba, `run.bash` 8e8d3d7f3d92. After R7 joined `readouts.cjs`, its series ran once more: `X0 passed: declared 7, ran 7, failed 0, incomplete 0, page errors 0` and `series: 14 copies, 14 failed as named`, the 13 rows with the checks above, R7 beside those of Q2, Q5, Q6 and Q7, and Q14 R7. Q14 reads `Visible range: SR:GEN:SINE Samples: expected 0, read 121` and 121 for the 120 of `SR:GEN:NORMAL`, in both tables; on the page of R7, Q6 reads `SR:GEN:SINE: 10 bars and 1 mean lines for a signal without a sample`, and Q7 the mean lines at another height. No row ended Incomplete, none was void, and no run was repeated; a run took 4.1 to 4.6 minutes. The files of that series, read before and after it: `readouts.cjs` c231f06728aa, `mutants-readouts.json` cfe776c870a1, `command.sh` 099fca448359, which differs in its comment alone, and the others as above |
| T2 | 2026-12-28 10:43 UTC (02:43 PST) for the two local suites and 20:47 UTC (12:47 PST) for the workflow, on the commits that add R7; before them 07:23 UTC (2026-12-27 23:23 PST) for the suites and 07:29 and 07:53 UTC (23:29 and 23:53 PST) for the workflows | Node v24.16.0; GitHub Actions | Passed | On the bytes of commit 995ae8a4 before it was made: `bash scripts/ui-static-checks.bash` passed 566 with none failed, and `bash scripts/ui-routine-checks.bash` 295 tests with 295 passed; on commit f4020610 the Maven workflow run 52378059000 ended `success`, with its four jobs successful. Before them, on the bytes of commit f15d5122 before it was made: `bash scripts/ui-static-checks.bash` passed 566 with none failed, and `bash scripts/ui-routine-checks.bash` 295 tests with 295 passed. On commit bc39c5c3 the Maven workflow run 52248080808 ended `success`, with its four jobs (JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25, informational) successful, and the workflow Deploy docs to GitHub Pages, run 52248080793, ended `success`; the published page `retrieval.html` of the book, read at 07:54 UTC (23:54 PST), holds the changed paragraph. Recheck: `gh run view 52378059000`, `gh run view 52248080808` and `gh run view 52248080793` |

##### Closure Evidence

- Landing: commits f15d5122 (the change of `draw.js`, the driver `readouts.cjs` with its table, what follows the change in `limits.cjs` and the two other tables, the README and the book) and bc39c5c3 (this register), pushed to `origin/master` on 2026-12-28 07:28 UTC (2026-12-27 23:28 PST); commits 995ae8a4 (the check R7 with its row) and f4020610 (this register), pushed at 20:21 UTC (12:21 PST). Observed at 20:48 UTC (12:48 PST) with `git fetch` and `git rev-parse HEAD '@{upstream}'`, which printed f4020610 twice, and with `git diff --stat origin/master HEAD`, which printed nothing: `origin/master` holds the 10 changed paths of the four commits. T1 and T2 passed.
- The completion criteria: each of the five readouts holds a kept check that passes (R2 the tooltip, R3 the legend, R4 the cursors, R5 the table Visible range, R6 the Y projection), and R7 holds the fixed range; each condition of those checks failed on a mutated copy, 14 rows as named, and a check that cannot read its evidence ends Incomplete, which the runs on changed copies show for R1, R2, R6 and R7; the README states what the entry point checks, when it is run and what it needs; the book names the Visible range statistics among the readouts that show the own value of each signal. The value axis of a stacked unit holds the own values of its signals, and the row Q8, which takes them out, fails R6. Every line of `readouts.cjs` that records a result was reached by a run on the driver as it stands, but for one: the line of a sample at an end of the range, which a copy of the driver with the range from 8 to 20 reached. This row has no GitHub issue.
- Read once more on the real page, by one probe run on 2026-12-28, 21:03 to 21:07 UTC (13:03 to 13:07 PST), whose readings were compared with the CSV rows of that run; no kept check holds these three. With the tooltip of the nearest line: one row with the own value of its signal, at three heights of the pointer. With the tooltip order ascending and descending: the four rows in that order of their own values. With two cursors between two samples, 245 s and 485 s after the start: each reading of the four signals is the own value of the sample whose time it names, at 240 s and 480 s. With a range dragged on the axis of V from 6 to 19: the address holds it as 6.000005 to 19.000001, within the 0.215 V of a pixel, and the table Visible range counts 21, 0, 118 and 121 samples, those of the CSV rows inside that range. The readouts of a chart that is not stacked are read by the contracts of `m2`, `m3` and `grid`, and passed the seven checks in one run of a copy of the driver.

#### M51 - Check the status PVs with each store on its own file system and with a stopped engine and retrieval

Origin: 2aecc361 / M51
Identity History: title changed on 2026-12-29 (2026-12-28 PST) from "Check the status PVs with stores on two file systems and with a stopped engine and retrieval"
GitHub Issue: none
Status: Complete

##### Summary

Two claims of the status PVs were read on one arrangement only. Check C5 of `scripts/ui-contracts/regress/status-pvs` compares the two PVs of each store with the file system of its folder, but the three stores of the run lie on one file system, so the three pairs of values are equal and a store paired with the file system of another would pass. Check C9 stops the ETL process and reads the severity INVALID on its measures and on no other; the engine and the retrieval were not stopped.

##### Scope

- A run in which the three stores lie on three file systems of different sizes: each store PV equals the size and the usable space of its own file system, and no two of the three sizes are equal.
- A stop of the engine process and a stop of the retrieval process, each as C9 stops the ETL: the measures of that component show the severity INVALID with their values kept, and no other measure does.

Out of scope: a change of the shipped code, unless a check fails, and then the failure is reported before anything is changed; a change of `scripts/ui-appliance.sh`, and when the probe finds that the wrapper needs one, that is reported before anything is changed; a store on a file system of another kind than the one the probe mounts; a stop of the mgmt process, which publishes the status PVs and reads its own measures inside its process (`StatusPVs.java`), so that a stopped mgmt publishes nothing: the unit test `StatusPVsTest` reads the severity INVALID on the measures of the mgmt.

##### Completion Criteria

- The three arrangements each hold a kept system check on a real appliance, and the check passes.
- Each assertion of those checks on a claim is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction.
- The README states for each entry point what it checks, when it is run and what it needs.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. Of the things the Closure Evidence of M13 names as not verified, the owner directed that each one that can be verified is verified, and that one that cannot be verified today becomes a row that first makes it verifiable.
- Decision Date: 2026-12-29 (2026-12-28 PST), after the review of this plan. The owner chose three file systems of different sizes, one for each store, over one store on a second file system: with two, the two stores that share a file system give equal values, and no changed copy can fail a check that pairs one of them with the other.
- Decision Date: 2026-12-29 (2026-12-28 PST). The owner chose that a wrapper of `status-pvs` enters the namespace and mounts the file systems before it starts the launcher, over an option of `scripts/ui-appliance.sh`: every contract runs on the bytes of the launcher.
- Decision Date: 2026-12-29 (2026-12-28 PST), after the probe. The owner accepted the check design of T1 with its size and chose `command.bash` and `run.bash` as the place of the checks, over a driver of its own: the C5 of every run reads three file systems, and all rows of `mutants-system.json` run again.
- Decision Date: 2026-12-29. The owner accepted the findings above the floor of the third-person and the second-person review of the test code, among them a 47th row for the number of archived samples of the other PVs; and after the runs on the corrected bytes the correction of the window and of the rounds of `stop_component`, and a folder of its own for the samples of C11.
- Decision Date: 2026-12-29. The owner decided what C13 requires of the archive when the engine itself was stopped, in place of the check design: updates of the stop can be missing; a sample that was archived carries the severity of its update; and when the engine goes on, it archives on. C9 and C12 require every sample as before.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-29 (2026-12-28 PST)
Implementation Authorization: 2026-12-29 (2026-12-28 PST), for the probe of step 1, and after the check design for the checks, the table, the README and the rehearsal; the series follows the review of the test code
Superseded Plan Artifacts: none

Test contract of T1, written before the probe. What it is to show: that the store PVs follow the file system of their own store, and that a component that does not answer is INVALID on its own measures only, for the two components that C9 does not stop. The expected values come from `docs/book/src/status-pvs.md` and the Completion Criteria of M13; a reading of the probe is not a source of them.

| Claim | Clause | Arrangement, and the reading that shows it is in place | Passed when |
| --- | --- | --- | --- |
| Stores | The two PVs of a store are the size and the usable space of the file system of that store | the three store folders on three file systems; `df` in the namespace reads three sizes of which no two are equal, and three values of available bytes of which no two lie within 1 % | for each store, `totalSpace` equals the size and `availableSpace` lies within 1 % of the available bytes, the comparison accepted for C5 in M13 |
| Stopped retrieval | A component gives no reading when it does not answer within 5 s; its measures keep their last value and are INVALID, the others are not affected, and the next reading it answers returns them to no alarm; an archived sample carries the severity the PV had | `SIGSTOP` to the process for three update periods, then `SIGCONT`; its state reads `T` after the stop and before the end of it | `retrieval:heapUsedPercent` is INVALID with its value kept from the second update of the stop, every other PV has no alarm, the archived samples of the stop carry the severity of the updates, and no alarm returns within two updates |
| Stopped engine | as above | as above, on the engine | the twelve measures `engine:` as above, and every other PV has no alarm; each archived sample whose time lies in the stop carries the severity of the update of that time |

A claim is Failed when a difference from these values was seen, and Incomplete when its arrangement was not shown to be in place or a reading is missing. The book does not say whether the updates of a stop reach the archive when the engine itself was stopped; M13 took it that they do not. If the probe finds samples missing, the owner decides the rule before the check is designed.

Not covered here: a component that refuses the connection, answers other text or answers another status than 200, which `StatusPVsTest` reads.

| Safeguard of the test-framework skill | What applies |
| --- | --- |
| Evidence volume | Not a risk of its own: the files are those of C8 and C9, for a run of the same length |
| Expected results | The table above |
| Time comparison | An update and its archived sample are compared by seconds and nanoseconds, as `judge.pl` does; the window of a stop opens one second after the stop and closes before the process continues |
| Fault exposure | The readings of the arrangement in the table above, kept with the run and read before the verdict |
| Measurement meaning | The usable space moves while the run writes: `df` is read within 5 s of an update. The file system of the run folder is shared with the host; the two others are not |
| Source identity | The SHA-256 of the WARs and of the test files of each run, and for a copy the `mutated_sha256` of its row |
| Case coverage | Three stores by two values; two components by their own and the other measures, in the PV and in the archive, in the stop and after it |

1. Read, with a probe that changes nothing in the tree: one appliance in one run of about 30 minutes, with its scripts and files under `work/tmp`, and its readings written into this detail. It is run once more, alone, only if it failed on the environment. It reads:
   - whether a wrapper that enters a user, a network and a mount namespace, mounts two file systems for the folders of the MTS and the LTS and sets `AA_UI_APPLIANCE_INNER` starts the appliance of the unchanged `scripts/ui-appliance.sh`. Read before this plan, at 2026-12-28T23:52Z (2026-12-28 15:52 PST): on this host a tmpfs mounts inside a namespace of `unshare -rnm` and is not seen outside it. The launcher enters a namespace of its own only when `AA_UI_APPLIANCE_INNER` is not set, and `scripts/run-local-appliance.bash`, which it starts, keeps a store folder that exists;
   - what the ETL reports for each store against `df`, and how far the usable space of each moves within one period. A tmpfs that is nearly empty has an available space within 1 % of its size, so that a PV with the one value in place of the other would pass on it: the probe mounts each tmpfs beside the store, fills a part of it, and binds a folder of it to the store, and reads whether the ETL reports the file system through that binding;
   - for a stop of the retrieval and then of the engine: the severity and the value of every PV, whether the engine keeps its connections to the status PVs over the stop or makes them again, which updates of the stop are archived and with which severity, and what the PV counts and the dropped totals read afterwards;
   - whether a new update of `host:loadAverage` is a sign that a round of readings has ended, because `StatusPVs.update` reads the mgmt last.

   It stops, and is reported before anything else is done, when the launcher would need a change or when a reading contradicts the book. Closed by T1.
2. Write the check design into this detail, in the form of the table of T3 in M13, with its size, for acceptance before the checks are written. It holds the rule for the archived samples of a stopped engine and one of two places for the checks, which the owner chooses with it:
   - in `status-pvs/command.bash` and `run.bash`: C5 reads three file systems in every run and the two stops are checks beside C9. The bytes that the 42 rows of `mutants-system.json` ran on change, so the whole series runs again; its last whole run, 41 rows with three appliances at a time, took 4 h 25 min (2026-12-25 10:41 to 15:06 UTC, 02:41 to 07:06 PST);
   - in a driver of its own beside them, with `judge.pl` unchanged: only the new rows run, the helpers of `command.bash` are written twice, and the C5 of the regular run stays as weak as it is.

   A row for each assertion, its failing check derived from the change before it runs. Among them for the stores: `totalSpace` from another store, `availableSpace` from another store, and the `FileStore` that `ETLMetricsForLifetime` keeps for each root folder kept for all folders alike, which the STS and the MTS share. The predictions of the rows of C5 and C9 that exist are derived again for the new arrangement. Closed by T1.
3. Write the checks, their rows and the entries of the README. Closed by T1 and T2.
4. Rehearse on the unchanged tree: every check passes, and each line that gives Incomplete is reached by a real run in which its arrangement is not in place (one file system for all stores, a process that was not stopped). Closed by T1.
5. After the review of the test code, run the series once on the final bytes, after the unchanged copy has passed every check. Closed by T1.

Size: the probe is one run, as step 1 states. The size of the checks, the rehearsal and the series is stated with the check design of step 2, before the tests are built.

Step 1, read on 2026-12-29 03:35 to 04:05 UTC (2026-12-28 19:35 to 20:05 PST) in one run on one appliance: the WARs `aa-20261225-155ca1d8` (SHA-256 mgmt b3cc9fc52774d17c, engine 71ece94ae642cdfc, etl ceda51575ee110eb, retrieval 67c0d76fdb72b36f; `src/main` differs from that commit in `draw.js` only), 20 PVs of the IOC and the 22 status PVs archived.

- The unchanged `scripts/ui-appliance.sh` starts its appliance in a namespace that a wrapper entered with `unshare -rnm`. The STS lay on the ext4 of the run folder, 1967844524032 bytes; the MTS on a tmpfs of 256 MiB of which 64 MiB were filled, the LTS on one of 512 MiB of which 192 MiB were filled, each through a bound folder. No process was left after the run.
- The ETL reports the file system of each store through the binding. In three rounds every `totalSpace` equalled the size of `df`, and every `availableSpace` lay within 0.001 % of the available bytes. In the 225 reports of the ETL that named the stores, read every 5 s, no total differed and the available bytes differed by at most 0.0363 % (STS). The available bytes moved within 62 s by at most 0.17 % on the STS, 0.33 % on the MTS and not at all on the LTS.
- The retrieval stopped for three rounds: `retrieval:heapUsedPercent` INVALID in each with its value kept, the 21 other PVs without an alarm, no alarm in the second update after it.
- The engine stopped for three rounds: its twelve measures INVALID in each with their values kept, the ten other PVs without an alarm, no alarm in the second update after it. All 66 updates of that stop were in the archive afterwards, with their time, value and severity, as were the 66 of the stop of the retrieval and the 352 others since the PVs were archived. The engine kept its one connection to the status PVs: the details of the two PVs read count 0 losses, and its log closes the channels only at its shutdown. In this run the updates of the stop reached the archive; the series below shows that they do not always.
- The stop of the engine raised `engine:droppedBuffer` from 0 to 3360, the samples of the 20 PVs of the IOC that its buffers could not take; the PV counts stayed at 42.
- `host:loadAverage` was the last of the 22 updates in each of the 22 rounds read whole, also in the stops; a round lasted at most 0.02 s, and 5.01 s when the retrieval was stopped.

The connections were also read with `ss`, which gave no line; the counts of the details and the log of the engine answer that question.

Check design of T1, written on 2026-12-29 (2026-12-28 PST) before its code, for acceptance with its size. It takes the first of the two places of step 2, `command.bash` and `run.bash`, which is proposed; the owner decides it. `run.bash` enters the namespaces, mounts the two file systems of step 1 and starts the unchanged launcher, so that every run of the checks has the three file systems. The checks run in the order C1 to C8 and C10 as they are, then C9, C12, C13 and C11: a stop of the engine raises the dropped total that C10 reads, and C11 starts the appliance again. The three stops wait for rounds, each ended by an update of `host:loadAverage`; the other checks wait as before.

| Check | Claim and its clause | Input | State read, and the step that sets it | Expected value and its source |
| --- | --- | --- | --- | --- |
| C5, changed | The PVs of a store are the size and the usable space of its file system (book, the measures) | `df -B1` of each store folder, read within 5 s of an update | three sizes of which no two are equal, and three values of available bytes of which no two lie within 1 %; set by `run.bash`, read by the check. Without it the check is Incomplete | as now: `totalSpace` equals the size, `availableSpace` lies within 1 % of the available bytes of the same store; source: `df`. The nearest two values of the arrangement differ by a factor of 1.67; the reports of the probe lay within 0.04 % of `df` |
| C9, changed | A component that does not answer is INVALID on its measures only, and an archived sample carries the severity the PV had (book, When a value is INVALID; M13, Completion Criteria) | `SIGSTOP` to the ETL for three rounds, then `SIGCONT` | state `T` after the stop and before its end; set by the check. Without it the check is Incomplete | as now, and the archived samples of the other PVs in the stop are the updates with severity 0; source: the book |
| C12, new | as C9 | the same on the retrieval | as C9 | as C9, with `retrieval:heapUsedPercent` as the measure of the component |
| C13, new | as C9 | the same on the engine | as C9 | as C9, with the twelve measures `engine:` as those of the component |

The rows, each with the check it fails derived from the change:

| Row | Change | Fails |
| --- | --- | --- |
| `m9`, `c9n`, `c9v`, `c9a`, `c9c`, existing | the severity not set; every PV INVALID; the value lost; the archived severity 0; the archived samples of severity 3 left out: all in code that the three components share | C9, C12 and C13, each with the message of the row |
| `c9r`, existing, its change widened from the ETL to every component | a measure that was INVALID once keeps that severity | C9, C12 and C13 |
| new | the JSON answer of retrieval writes the severity as 3 | C9, C12 and C13, on the archived samples of the other PVs |
| new, added after the review of 2026-12-29 | the JSON answer of retrieval leaves out the samples of severity 0 | C9, C12 and C13, on the number of archived samples of the other PVs |
| new | `totalSpace` of every store is that of the first | C5, on the MTS and the LTS |
| new | `availableSpace` of every store is that of the first | C5, on the MTS and the LTS |
| new | `ETLMetricsForLifetime` returns the `FileStore` it holds for any root folder | C5, on the STS or the MTS, which share one such object; the one that asked first is right |

The predictions of `m5`, `c5u` and `c5l` stay: with the filled file systems the size and the available bytes of each store differ by a quarter or more.

Size: two new checks and two changed, 13 in all; a table of 46 rows, the 42 with 6 of them changed and 4 new, and a 47th added after the review, so that the series has 48 runs. One rehearsal of the 13 checks on the unchanged tree, about 45 minutes, and up to four short runs that reach the lines that give Incomplete. One series of 47 runs with three appliances at a time, estimated at 5.5 hours from the 4 h 25 min of the last one. A rerun is allowed for a run the environment made Incomplete, once and alone, for a row whose prediction was corrected from the mechanism, and after a change of the test bytes. In a driver of its own the size would be three new checks and about 10 rows, and the C5 of the regular run would stay as it is.

Step 3, written on 2026-12-29 07:09 to 07:10 UTC (2026-12-28 23:09 to 23:10 PST): `status-pvs/run.bash` (613231b7c46c552d), `command.bash` (62bb52810bfd0bf5), `judge.pl` (393d8f2de1e8eb1a), `mutants-system.json` (71b6d3444d6c4bed, 46 rows) and the entries of the README. The new rows are `c5t`, `c5s` and `c5f` for C5 and `c9o` for the archived samples of the other PVs. `c9r` differs from the design in one point: it keeps the severity only after a time limit, because the first readings of a start answer HTTP 500 and would have made the measures of every component stay INVALID before any stop. `build-mutants.py` built the 46 copies, and the sources of `m9`, `c9n`, `c9r`, `c9o`, `c5t`, `c5s` and `c5f` compile.

Step 4, on the bytes of step 3 and the WARs of step 1:

- Rehearsal on the unchanged tree, 2026-12-29 07:10 to 07:51 UTC (2026-12-28 23:10 to 23:51 PST), 41 minutes: `checks 13, passed 13, failed 0, incomplete 0`, `VERDICT Passed`. C11 passed after the three stops, with `engine:droppedBuffer` 0 after the restart. No process was left.
- A copy of `run.bash` that mounts nothing: C5 Incomplete, `the stores do not lie on three file systems that differ in size and in available bytes`, with the three stores equal to `df`. This is the arrangement on which C5 passed before.
- A copy of `command.bash` that sends no `SIGSTOP` and waits 6 s before `df`: C5 Incomplete, read more than 5 s after the update; C9, C12 and C13 Incomplete, each process in state `Sl`.
- A copy of `run.bash` with a wrong size: `the file system of the store mts was not mounted`, exit status 2.
- `judge.pl stopped` on the records of the probe: both stops Passed; the records cut to end with the stop, to begin with it, and a window of two updates, Incomplete each with its line; the samples of one other PV with one severity set to 3, and with one sample left out, Failed on that PV.

Static checks 566 passed, routine checks 295 passed, on the same tree.

Check before the review, 2026-12-29 08:06 to 08:18 UTC (00:06 to 00:18 PST): the WARs of the row `c5f`, built from a clone, gave C5 Failed on the bytes of step 3, with the STS at the size of the MTS, and C5 Passed on the bytes of the commit before. A `SIGTERM` to `command.bash` while the ETL was stopped ended the run with status 143 and left no process.

After the review of 2026-12-29: `judge.pl` (a29568c6dfff6490) gives Failed when a difference was seen beside a missing reading, and Incomplete when retrieval gave no readable answer; `command.bash` (bf6712234ce428cf) gives C9, C12 and C13 Incomplete when the status PVs were not archived; `run.bash` (ee936f3a703bcdc4) ends with status 2 when the namespaces are refused; `mutants-system.json` (a8f291ece0ac2440) holds the row `c9s`. Each of these was reached: the first two on the records of the probe, the third with an archive bound of 0 s, the fourth in a namespace that allows no other, and `c9s` failed C12 on every other PV whose three updates lay in the window.

Those runs showed two defects of `stop_component`:

- The end of the window was a whole second read after the third round, so an update of the same second lay after it. In the run of `c9s` the third update of `host:loadAverage` at 1798533817.489 fell outside a window that ended at 1798533817, which gives Incomplete on an unchanged tree.
- The rounds were counted with a new `pvget` each time. While the retrieval is stopped its PVA server can hold the UDP port 5076 on which a client searches: `ss` showed 213120 bytes waiting on its socket, `pvget` of `host:loadAverage` gave Timeout after 5 s, and answered at once when the process went on. The stop then lasted 1055 s in place of 182 s. The connected `pvmonitor` received every update over the same time.

Corrected by the decision of 2026-12-29, `command.bash` fd50589a0d4cfa9e: the window ends with the end of its last second; the rounds are counted in the record of the connected `pvmonitor`; and the samples of C11 go to `data-after-restart`, because they replaced those of C8, C9, C12 and C13. Runs of 2026-12-29 09:02 to 09:57 UTC (01:02 to 01:57 PST), four at a time and the last one alone:

- C9, C12 and C13 in one run: Passed, and `judge.pl` gives the same three verdicts again on the samples the run kept.
- C12 in two runs of its own: Passed, the stops 183 s and 184 s, with 169920 bytes waiting on the port of the stopped retrieval in each, the condition of the second defect.
- The row `c9n`: C9, C12 and C13 Failed on the measures of the other components, as it names; there `host:loadAverage` is posted twice in a round and is counted once.
- C11 in the first of these runs: Failed, `engine:pvCount 41.0, expected 42`, because the appliance had lost a PV, as the next paragraph states. C11 alone, once more: Passed.

Observed, and outside this row: mgmt can lose the configuration of a PV when the SQLite database is slow. The pool of the database holds one connection, as `persistence.md` of the book sets it (`maxActive` 1, `maxWait` 10000). When it is busy for more than 10 s, the listener of `DefaultConfigService` that writes a new `PVTypeInfo` logs `Exception persisting pvTypeInfo` with a `PoolExhaustedException` and does not try again. The engine archives the PV until the appliance stops, and it is gone after the next start. With four appliances writing to one disk this happened to one PV in one run and to three in another; their databases held 41 and 39 of 42 PVs. It is issue #111.

Series, 2026-12-29 10:07 to 15:37 UTC (02:07 to 07:37 PST), three appliances at a time, on `run.bash` ee936f3a703bcdc4, `command.bash` fd50589a0d4cfa9e, `judge.pl` a29568c6dfff6490 and `mutants-system.json` a8f291ece0ac2440, unchanged from its start to its end: `X0 passed: checks 13, passed 13, failed 0, incomplete 0`; `series: 47 copies, 47 failed as named`; none void or Incomplete. The lines of every row were compared with its prediction. Each row shows the difference it predicts. Six show more, for three causes that are not the change of the row:

- C13 of `m9`, `c9n`, `c9a` and `c9o`: one or two of the three updates of the stop of the engine are not in the archive. When the engine continues, the `TCP Alive Timer` of its pvAccess client can act before the updates that wait on the connection are read; the client then makes the connection again and gets the present value only. The log of the engine shows the timer and the new connection in each of the four. Of the 13 runs with a stopped engine so far, 4 lost updates, so C13 as it is can fail on an unchanged tree. In each of the 13, every PV whose samples the answer of retrieval showed had at least one sample of the stop; the rows `c9c` and `c9s` hide a part of them, and `c9a` and `c9o` rewrite their severity.
- C11 of `r5`: `STATUS:FAST`, which C11 deletes before the restart, was archived again after it (43 PVs, `engine:droppedBuffer` 2693). `deletePV` answered `ok`, the appliance stopped before mgmt handled the removal in its listener, and the database kept the PV; the log names no error. The pause before it, also answered `ok`, had not reached the database either. This is issue #112.
- C11 of `r6`: 7 PVs were lost at the start as issue #111 describes, 35 in place of 42. The row `m4` lost 7 as well, which its check does not read.

Length of the stop, asked by the owner and measured on 2026-12-29 20:20 to 21:41 UTC (12:20 to 13:41 PST) on the WARs of step 1: the engine stopped for 10, 20 and 40 s and for 1 to 8 min, each length once on each of three appliances, 33 stops, 27 of them with updates of the status PVs.

- The client library of pvAccess (`core-pva` 5.0.5) and that of Channel Access (CAJ in `jca` 2.4.12) take 30 s without a sign of life as a lost connection by default (`EPICS_PVA_CONN_TMO`, `EPICS_CA_CONN_TMO`). The connection to the status PVs was kept in each stop of 10 s and made again in 19 of the 30 longer ones, from 20 s to 8 min; two of the three stops of 8 min kept it. The time before the stop without a message counts too.
- With the connection kept, every update of the stop was archived. With a new one the updates before the last can be missing, up to 6 of 7.
- In each of the 27 stops the last update was archived for every status PV, with its severity. After each of the 33 stops the next two updates of every status PV were archived.
- The 20 PVs of the IOC at 1 Hz kept all samples of a stop of 10 s. Of a stop of 40 s and more a PV kept 14 to 59 samples in the mean of a run, whatever the length of the stop; the sample buffer of the engine holds 20. After each stop the first sample came within 1.0 s and the next minute held all 60.

`judge.pl` 4a6cd7b65c93b3ee reads the decision of 2026-12-29 on the stopped engine as: every archived sample of the stop is an update with its severity, the last update of the stop is archived, and so are the two updates after it. C9 and C12 require every sample as before.

The new verdict was read on the kept evidence, with no new run of the series: each of the 35 stops of the series and of three runs before it gives the verdict it had, with the reason its row names and without the lines of lost updates; of the 18 stops of 3 to 8 min on the unchanged product it passes all, where the verdict before it failed 13; the other verdicts of `judge.pl` on the evidence of the 48 runs are the same bytes, 194 of 194. In `mutants-system.json` 57120082f4cd00f2 the reasons of 8 rows name C13 as it is judged; no change of a row is different.

Last runs on the unchanged product, 2026-12-29 21:43 to 22:33 UTC (13:43 to 14:33 PST), three appliances at a time, on `run.bash` ee936f3a703bcdc4, `command.bash` fd50589a0d4cfa9e and `judge.pl` 4a6cd7b65c93b3ee: the 13 checks in one run, `checks 13, passed 13, failed 0, incomplete 0`; and C13 in six runs of its own, all Passed. In five of the six the engine had lost updates of the stop.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System | The system checks of the three arrangements on a real appliance of `scripts/ui-appliance.sh`, and the series of their mutated copies | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Every check passes on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-29 10:07 to 22:33 UTC (02:07 to 14:33 PST) | OpenJDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3; WARs `aa-20261225-155ca1d8`, and those the series built | Passed | The 13 checks pass on the unchanged product on the final bytes, and C13 in six more runs. Each of the 47 rows failed the checks it names for the reason it names: the series on the judge before the decision on C13, and the final `judge.pl` on the evidence that series kept. The runs, the files and their SHA-256 are in the Implementation Plan above. Recheck: `status-pvs/run.bash` and `status-pvs/series-system.bash`, as the README of `scripts/ui-contracts/regress` states |
| T2 | 2026-12-30 02:52 UTC (2026-12-29 18:52 PST) for the two local suites, 02:26 to 02:51 UTC (18:26 to 18:51 PST) for the workflow | Node v24.16.0; GitHub Actions | Passed | On a clone at commit 5bf4394d: `bash scripts/ui-static-checks.bash` passed 566 with none failed, and `bash scripts/ui-routine-checks.bash` 295 tests with 295 passed. On the same commit the Maven workflow run 52662852178 ended `success`, with its four jobs (JDK 21, Debian 13, Rocky Linux 8.10 and JDK 25, informational) successful; no file of the book changed, so the workflow Deploy docs to GitHub Pages did not run. Recheck: `gh run view 52662852178` |

##### Closure Evidence

- Landing: commits ab71ed27 (the checks, their table, the judge and the README) and 5bf4394d (this register), pushed to `origin/master` on 2026-12-30 02:26 UTC (2026-12-29 18:26 PST). Observed at 02:52 UTC (18:52 PST) with `git fetch` and `git rev-parse HEAD '@{upstream}'`, which printed 5bf4394d twice, and with `git diff --stat '@{upstream}' HEAD`, which printed nothing: `origin/master` holds the 7 changed paths of the two commits. T1 and T2 passed.
- The completion criteria: C5 reads each store against its own file system, and C12 and C13 stop the retrieval and the engine as C9 stops the ETL; each assertion of those checks on a claim failed on a mutated copy, 47 rows as named; the README states what the entry point checks, when it is run and what it needs. This row has no GitHub issue. The two defects of the appliance that its runs found are issues #111 and #112, which M55 repairs.

#### M52 - Check the link names of the Operations page with a prefix outside a PV name

Origin: 2aecc361 / M52
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

The Operations page builds the PV names of its History link from the prefix of the status PVs and the identity of each appliance, and writes an underscore for every character that a PV name cannot hold (`NOT_OF_A_PV_NAME` in `operations.js`). The publisher holds the same rule under a unit test. No check reads the link on a page with such a character, because the prefix comes from the key `org.epics.archiverappliance.mgmt.pva.StatusPVs.prefix` of `archappl.properties` and `scripts/ui-appliance.sh` has no option that sets a key of that file, and no Node case holds the rule of the page.

##### Scope

- A way for `scripts/ui-appliance.sh` to start its appliance with a given key of `archappl.properties`.
- A browser check on an appliance whose prefix holds a character that a PV name cannot hold: the names of the link equal the names the appliance publishes, read with a PVA client, and the link opens the viewer with those PVs.

Out of scope: an identity with such a character, unless the probe shows that the launcher can set it by the same way; a change of the rule itself.

##### Completion Criteria

- The launcher starts an appliance with the given key, and its help text names the option.
- The check holds on a real appliance and passes, and each of its assertions on a claim is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction.
- The README states what the entry point checks, when it is run and what it needs.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. Of the things the Closure Evidence of M13 names as not verified, the owner directed that each one that can be verified is verified, and that one that cannot be verified today becomes a row that first makes it verifiable.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read how `scripts/ui-appliance.sh` and the launcher it calls write `archappl.properties`, and choose with the owner the form of the option. Closed by T1.
2. Write the check design into this detail, with its size, for acceptance before the check is written. Closed by T1.
3. Write the option, the check with its rows, and the entries of the README. Closed by T1 and T2.
4. After the review of the test code, run its series once. Closed by T1.

Size: stated with the check design of step 2, before the tests are built.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System, browser | The browser check of the link on a real appliance started with a prefix that holds a character outside a PV name, and the series of its mutated copies | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Every check passes on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Pending | none |
| T2 | Not run | Node; GitHub Actions | Pending | none |

##### Closure Evidence

- none

#### M53 - Check the stacked layers of a broken series on a real page

Origin: 2aecc361 / M53
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

The decisions of M13 after the fifth and the sixth review of its step 4 say where a layer stands when a series below it lost its connection, has a gap, or holds two samples at one time. The Node cases of `stack-layers.test.mjs` hold those rules on the function `stackLayers`. No check draws such a history on a page: the generated history of `AnalyzerFixtureData` has a sample at every step of each signal, and none of its kinds writes a lost connection, a gap or two samples at one time.

##### Scope

- A history, written into the store of a real appliance, in which one signal lost its connection, one has a gap longer than the gap of its drawing, and one holds two samples at one time.
- A browser check of the stacked drawing of that history: the layers at chosen times against the heights the decisions of M13 give, computed from the samples the run wrote.

Out of scope: a change of the rules or of the shipped code, unless a check fails, and then the failure is reported before anything is changed.

##### Completion Criteria

- The history is written by a tracked tool, and the samples in the store are those written.
- The check holds on a real appliance and passes, and each of its assertions on a claim is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction.
- The README states what the entry point checks, when it is run and what it needs.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. Of the things the Closure Evidence of M13 names as not verified, the owner directed that each one that can be verified is verified, and that one that cannot be verified today becomes a row that first makes it verifiable.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read how a stored sample carries a lost connection and how the viewer reads it, how the gap of a drawing is set, and what the retrieval answers for two samples at one time; then choose with the owner how the history is written, a further kind of `AnalyzerFixtureData` or another tracked tool. Closed by T1.
2. Write the check design into this detail, with its size, for acceptance before the driver is written. Closed by T1.
3. Write the tool, the driver as a further driver of `stacked-trend` chosen by `TREND_DRIVER`, its mutation table and its entry in the README. Closed by T1 and T2.
4. After the review of the test code, run its series once. Closed by T1.

Size: stated with the check design of step 2, before the tests are built.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System, browser | The browser check of the layers of the broken history on a real appliance, and the series of its mutated copies | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Every check passes on the unchanged tree; every row fails as it names |
| T2 | Suite | `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | Node; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, Chromium with playwright-core, EPICS base 7.0.10 with PVXS 1.5.3 | Pending | none |
| T2 | Not run | Node; GitHub Actions | Pending | none |

##### Closure Evidence

- none

#### M54 - Make the status PVs an appliance serves readable as a list

Origin: 2aecc361 / M54
Identity History: none
GitHub Issue: #110 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/110)
Status: Not started

##### Summary

M13 claims that the management PVA server serves the status measures of the table under the prefix. That no other PV carries the prefix cannot be read today: a client can ask for a PV by its name, but the server answers no request for the list of its PVs, and no call of the management names them, although `StatusPVs.names()` holds the names. This row is the one thing of the Closure Evidence of M13 that cannot be verified without a change, so it first makes the list readable and then checks it.

##### Scope

- A way for a client outside the appliance to read the names of the PVs that the management PVA server serves under the status prefix.
- A system check in `scripts/ui-contracts/regress/status-pvs`: the names read that way are the measures of the table, each once, and no other.

Out of scope: a list of the PVs of the retrieval PVA server; a change of the names or of the measures.

##### Completion Criteria

- The way is in the shipped code, with a unit test, and the book names it on the page of the status PVs.
- The system check holds on a real appliance and passes, and each of its assertions on a claim is shown to fail on a mutated copy of the shipped code, by a row of a tracked table with its prediction.
- The default suite and the workflows pass.

##### Dependencies And Decisions

- Decision Date: 2026-12-26. Of the things the Closure Evidence of M13 names as not verified, the owner directed that each one that can be verified is verified, and that one that cannot be verified today becomes a row that first makes it verifiable.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read what the PVA server of `core-pva` answers to a request for its list (`pvxlist` with the address of the server) and whether it can be made to answer, and what a call of the management could return from `StatusPVs.names()`; then choose the way with the owner. Closed by T1.
2. Write the change and its tests into this plan, with the check design of the system check and its size, for acceptance before the code is written. Closed by T1 and T2.
3. Write the change, its unit test, the system check with its rows, and the page of the book. Closed by T1, T2 and T3.
4. After the review, run the series the size names. Closed by T2.

Size: stated with the plan of step 2, before the tests are built.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | The unit test of the way the list is read, by the Maven command the plan of step 2 names | JDK 21 | Pass; every row of its mutation table fails as it names |
| T2 | System | The system check of the list on a real appliance of `scripts/ui-appliance.sh`, and the series of its mutated copies | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | The check passes on the unchanged tree; every row fails as it names |
| T3 | Suite | `./mvnw -B -ntp clean verify`; `bash scripts/build-book.sh`; the workflows on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21 | Pending | none |
| T2 | Not run | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Pending | none |
| T3 | Not run | JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: The status PVs of an appliance cannot be read as a list
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-12-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-28 23:41 UTC (15:41 PST); `gh issue view 110` read #110 OPEN after its creation under Issue authority: title The status PVs of an appliance cannot be read as a list, label enhancement, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M55 - Keep every acknowledged change of a PV over a restart

Origin: 2aecc361 / M55
Identity History: none
GitHub Issue: #111 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/111) and #112 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/112)
Status: Complete

##### Summary

The management can tell an operator that a PV is archived, paused or deleted, and lose that change at the next start. Two causes were found by the runs of M51 on 2026-12-29. A write of the configuration that fails is logged and given up (#111): four runs lost 1, 3, 7 and 7 of 42 PVs. And a request answers `ok` before the write, so that a stop right after it loses the change (#112): a pause and a removal were both lost, and the PV was archived again. Both lie between `DefaultConfigService`, which changes the `TYPEINFO` map, and the listeners of that map, which write the database.

##### Scope

- A change that a request answers with `ok` is in the database: the start, the pause, the resume, the removal, the rename and the change of the sampling of a PV, and the requests and aliases that `DefaultConfigService` writes itself.
- A write that fails is tried again, and when it cannot be made the operator is told: by the answer of the request, or, for a change no request waits for, in the reports of the management.
- A normal stop of the management writes the changes that still wait.

Out of scope: a loss of power or a kill of the process; the number of connections for MariaDB; the loss of samples while the engine is stopped.

##### Completion Criteria

- For each kind of change of the Scope a test holds the database connection, and the present code fails it: the request does not answer `ok` before the write, and the change is in the database once the connection is free or the request names the failure.
- On a real appliance a pause and a removal, each followed at once by a stop and a start, leave the PV as the request made it, and 42 PVs archived while the database is held for more than 10 s are all there after a restart.
- The book states what the answer `ok` means and what an operator does when a write cannot be made.
- The default suite, the integration tests without the three classes of M56 and the two memory classes of M58, and the workflows pass; #111 and #112 are closed.

##### Dependencies And Decisions

- Decision Date: 2026-12-29. The owner directed that both defects are bugs and are repaired, each with its issue.
- Decision Date: 2026-12-29. The owner set this row before M52, after M51: a PV can be lost in operation. Its step 1, which changes no shipped code, is authorized.
- Decision Date: 2026-12-29, after step 1. The owner chose one writer that keeps a change until it is in the database, over a write in the request.
- Decision Date: 2026-12-30 (2026-12-29 PST). Several appliances run as a cluster are out of scope: this project does not support them (`docs/book/src/index.md`, `installing.md`). The probe with two appliances that the plan names ran, and a check between appliances was written on its result and removed.
- Decision Date: 2026-12-30. The change was reviewed by three agents and by Codex before its commit. The owner accepted the 14 findings and their repair in this row, with about 12 more cases, and directed that the loss of a pause by a metadata update of the engine, which stands in the code since 2015, is a row of its own (M57).
- Decision Date: 2026-12-30. A third-person pass by an agent on the repaired code found one must-fix and four minor defects; the owner directed their repair in this row: `modifyStoreURLForPV` with an alias wrote a second row for the PV; a pause or a resume that the engine failed was answered as in effect; the restart of the archive workflow did not wait; a change lost by a stop was answered as tried again; and the single PV actions of the Browse PVs page stopped half way.
- Decision Date: 2026-12-30. The owner kept the retries without an end and at most 10 s apart, and directed that the log holds one line for all waiting changes once a minute.
- Decision Date: 2026-12-30. The owner took the three classes of M56 out of the integration tests that close this row: they fail in the same way on 5bf4394d, which does not hold the change.
- Decision Date: 2026-12-31 (2026-12-30 PST). A direct third-person pass found that the repair for a pause or a resume that the engine failed had reached the request for one PV only. The owner directed the repair of the request for several PVs and a short proof of its checks: the new cases on the code before and after the repair, the rows of the changed file, the default suite and one run on a real appliance. The other 48 rows of the unit table and the integration profile are not run again.
- Decision Date: 2026-12-31. The owner directed that everything not verified on the final code is verified: the whole unit table, the system checks and their mutated copies, the pages, the other checks, the integration profile, and a refusal by the real engine and ETL.
- Decision Date: 2027-01-01 (2026-12-31 PST). A second-person pass found that a pause or a resume that the engine or ETL did not confirm, while the database was held, answered nothing of the configuration that was not saved. The owner directed that the reason of such a row says it, and that the integration profile is not run again.
- Decision Date: 2027-01-01 (2026-12-31 PST). The owner took `RetrievalWorkerPressureNetworkTest` and `RetrievalAdmissionNetworkTest` out of the integration tests that close this row and moved them to M58: their failures are of a pressure condition that a run does not reach or does not end, and the change touches no file of the retrieval or of the stores.
- Decision Date: 2027-01-01 (2026-12-31 PST). A third-person pass found that the pages showed no reason of a refused pause and that the Archive PVs page called its PV unchanged. The owner directed the repair in this row.
- Decision Date: 2027-01-01. A third-person pass found that the pause and resume clients lost the reason of a refused row. The owner directed the repair in this row.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-30 (2026-12-29 PST), with the design of step 3, the 30 s a request waits and the row on the System page
Implementation Authorization: 2026-12-30 (2026-12-29 PST)
Superseded Plan Artifacts: none

1. Read, without a change of the shipped code: what holds the one SQLite connection for more than 10 s when several PVs are archived on a busy disk; which changes reach the map from the engine and not from a request (`ArchiveEngine`, `MetaInfo`); which appliance of a cluster writes a change; how a request that waits behaves in the workflow that starts PVs; and whether the change can be read with MariaDB, for which the repository has no test. Closed by T1.
2. Choose the design with the owner from what step 1 read. Two are known now:
   - the management writes the database in the request, before the map changes, and answers the failure; the listeners write only what comes from the engine;
   - one writer keeps the latest state of each PV until it is in the database, tries again after a failure, and is emptied at a stop; a request waits for it for a bounded time and answers the failure after that.

   The first is the smaller change. The second also covers a change that no request waits for. Step 1 speaks for the second: the PVs of #111 are lost in the workflow, where no request can be answered with a failure. Closed by T1.
3. Write the change, the check design of its tests and their size into this plan, for acceptance before the code is written. Closed by T1 and T2.
4. Write the tests first and see them fail on the present code, then the change, then the page of the book. Closed by T1, T2 and T3.

Size: with the design of step 3 below.

Step 1, read on 2026-12-29 22:33 to 22:55 UTC (14:33 to 14:55 PST), with the shipped code unchanged (WARs `aa-20261225-155ca1d8`), on seven appliances that each archived 20 PVs of an IOC and the 22 status PVs. `strace` read the time of each sync of the files of mgmt, and `jstack` once a second the threads that held or awaited the connection.

| Appliances | Sync of the write-ahead log | PVs in the database |
| --- | --- | --- |
| four, started together | median 0.02 s; 0.45 to 0.96 s while the requests were written; one of 4.05 s | 42 of 42 in each |
| one, each sync delayed by 1 s | 1.0 s | 42 of 42 |
| one, each sync delayed by 2 s | 2.0 s | 42 of 42 |
| one, the first sync of each thread delayed by 12 s | 12.0 s once a thread, else 0.02 s | 23 of 42 |

- What holds the connection is one write whose sync the disk does not finish. A write that is only slow loses nothing at 2 s: at most five threads wait at a time, the threads that run the listeners among them. One sync longer than the 10 s of `maxWait` loses the change of every other thread that waits then, four at a time in this run.
- The appliance that lost 19 PVs reported all 42 as archived, and the check of its counts passed. Nothing but the log names the loss.
- Three kinds of change have no request that waits for them: `archivePV` answers when the request is noted, and the workflow of mgmt adds the PV later; the engine pauses a PV on its own decision (`ArchiveEngine.pauseArchivingPV` with a reason); and the engine changes the metadata of a PV (`MetaInfo`). The engine has no database of its own: its changes reach it through the listeners of mgmt only.
- The delay makes the loss repeatable without a load on the disk, so T2 can use it.
- Not read: a run with MariaDB.
- A stop can end the event threads of Hazelcast before a listener has run: on a `SIGTERM` Hazelcast shuts down in a JVM shutdown hook of its own, beside the stop of Tomcat. In the run of #112 the listener never ran. A change must not depend on its listener to be written.

Design of step 3, written on 2026-12-29 for acceptance, on the choice of one writer.

The writer, a new class of `config/persistence` in mgmt with one thread:

- It holds the changes that are not in the database: for each PV the latest configuration, or its removal, as it was when the change was made; for each archive request and each alias the same. A newer change of a key takes the place of the older one.
- It writes them in the order in which they came. A write that fails stays, is logged when it first fails and once a minute after that, and is tried again after 1 s, then at growing distances of at most 10 s. Another key is not held back by it.
- It tells whether a change is in the database, how many are not and how old the oldest is.
- At a stop it writes until nothing is left, for at most 30 s, before the cluster is left, and then logs each change it could not write as an error with its name.

`DefaultConfigService` of mgmt gives the writer its own changes at once, in `updateTypeInfoForPV`, `removePVFromCluster`, `addToArchiveRequests`, `updateArchiveRequest`, `archiveRequestWorkflowCompleted`, `addAlias` and `removeAlias`. The listeners give it the changes that came from the engine or from another appliance: an event that is the echo of an own change is dropped, and an event that came before a later own change is dropped too, so that an old state never replaces a new one.

The requests: pause, resume, removal, rename, the change of the sampling, of the store and of the metadata fields, the import and the change of the type wait for the writer before they answer, for at most 30 s. When the change is not in the database by then, the answer holds no `ok` but names the PV and says that the change is in effect, is not saved and is tried again. `archivePV` answers as now, because its PV is added later; the writer keeps that change.

The operator reads the number of changes that are not saved, and the age of the oldest, in the report of the management and in a row of the System page.

Files: the new writer; `DefaultConfigService.java`; `ConfigService.java` for the wait; the actions of `mgmt/bpl` named above; the report and the System page; `persistence.md`, `operating.md` and the pages of the calls in the book.

Revision of 2026-12-30, after the review, in place of the parts of the design that it names:

- After each change of a map, by `DefaultConfigService` or by an event, the present value of the key is read from the map and handed to the writer, under one lock. An event needs no comparison with the own changes, so none is dropped, and no older state follows a newer one. An archive request and an alias take the same way; nothing is written beside the writer.
- An answer whose change is in effect and not in the database holds `"saved": "no"` beside its sentence, so that a client tells it from a refusal. `addAlias`, `removeAlias`, `skipAliasCheck`, `abortArchivingPV` and `archivePV` of a PV that is archived already wait as well. The calls that mgmt makes to itself, the sample clients and the console read the member; the default timeout of the sample clients that send a change is 60 s.
- A stop first waits for the running pass of the archive requests, for at most 5 s. After the close of the writer a change is named in the log as lost, and a wait for it returns that it is not written. An error of any kind in a write counts as a failed write. A change that the stop loses is answered as a refusal without `saved`; `putPVTypeInfo` answers it with HTTP 500.
- The log names a change once, when its write first fails, and has one line for all changes that wait once a minute, in place of a line for each change once a minute: a database that refuses thousands of changes at once would fill the log.
- The removal of a PV ends its open archive request. Found by W2: a PV removed within the 10 s between two passes of the workflow after it was archived was archived again after a stop and a start.

Tests, written first and seen failing on the present code:

| Check | Claim | How the write is held | Expected |
| --- | --- | --- | --- |
| Unit, one case for each kind of change: a new PV, a changed one, a removal, an archive request, an alias | A change whose first write fails is in the database later | the one connection of a real `tomcat-jdbc` pool on a real SQLite file, taken by the test for longer than the `maxWait` of the pool | the row is as the change made it, after the connection is free |
| Unit | A later change of a PV wins, also over a late event of an older one | as above | the last state is in the database |
| Unit | A change that cannot be written does not hold back another PV | a persistence that refuses one key | the other is written |
| Unit | A stop writes what is left, and names what it cannot write | the connection freed during the stop; then never | the rows are there; the log names each change |
| Unit, for a pause, a resume and a removal | No `ok` before the change is in the database | the connection held for longer than the wait | no `ok`, the PV named; `ok` when the connection is free in time |
| System | 42 PVs archived while the database is slow are there after a restart | `strace` delays the first sync of each thread of mgmt by 12 s, as in step 1 | 42 PVs in the database and in the engine; the present code gave 23 |
| System | A pause and a removal, each answered `ok` and followed at once by a stop and a start, last | `strace` delays each sync by 2 s | the paused PV is paused, the removed PV is gone |
| System | The number of changes not saved is shown | a delay of 12 s | above 0 during it, 0 after it |

Size: about 14 unit cases with a table of about 14 mutated copies, under a minute each; three system checks in one new contract, one run on the present code and one on the changed code, about 25 minutes each, and a table of 3 mutated copies; the default suite, the book and the workflows. A rerun is allowed for a run the environment made Incomplete, once and alone, for a row whose prediction was corrected from the mechanism, and after a change of the test bytes. Before the code is written, one probe with two appliances of a cluster reads which of them writes a change.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | The shipped `DefaultConfigService` and `MySQLPersistence` on a real SQLite file whose one connection the test holds, for each kind of change of the Scope | JDK 21 | Fail on the present code, pass with the change |
| T2 | System | On a real appliance of `scripts/ui-appliance.sh`: a pause and a removal followed at once by a stop and a start, and 42 PVs archived while the database is held | JDK 21, Tomcat 9.0.124, SQLite, EPICS base 7.0.10 with PVXS 1.5.3 | Every PV is after the start as its request made it |
| T3 | Suite | `./mvnw -B -ntp clean verify`; `bash scripts/build-book.sh`; the integration tests; the workflows on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-31 05:08 UTC to 2027-01-01 07:03 UTC (2026-12-30 21:08 to 2026-12-31 23:03 PST) | OpenJDK 21, SQLite | Passed | `ConfigChangeWriterTest` 16 and `UnwrittenConfigurationTest` 15 cases pass: `X0 passed: 31 cases`, 2027-01-01 07:03 UTC. The table `config-write/mutants-unit.json` da7b0ccd0d923211 has 66 rows, and each failed the cases it names: 27 on the product code of the change as it is now, 2027-01-01 01:42 to 03:44 UTC, which are every row that `ConfigurationAnswer.java`, `BulkPauseResumeUtils.java`, `PauseArchivingPV.java` and `ResumeArchivingPV.java` had then and the rows `given-up` and `no-limit-answer`; `refused-noted-when-saved` with its case, 07:03 UTC; and the other 38 between 2026-12-31 11:48 and 23:58 UTC, before a refused pause or resume said that its change is not saved and on the test class without the assertions of that sentence. The cases of several PVs and the assertions of that sentence failed on the code before their repairs, 2026-12-31 05:08 and 2027-01-01 01:41 UTC. The cases use classes of the change, so they do not compile on the code before it; the copies put its behavior back one part at a time. The wait of `deletePV` for the aliases it removes has no row, because its wait for the PV hides it. Recheck: `series-maven.bash`, as the README of `scripts/ui-contracts/regress` states |
| T2 | 2026-12-30 02:02 UTC to 2027-01-01 06:29 UTC (2026-12-29 18:02 to 2026-12-31 22:29 PST) | OpenJDK 21, Tomcat 9.0.124, SQLite, EPICS base 7.0.10 with PVXS 1.5.3 | Passed | On the code before a refused pause or resume said that its change is not saved, 2026-12-31 11:08 to 11:48 UTC, `config-write/series.bash`: W1, W2 and W3 passed on the unchanged clone and each of the 4 mutated copies of `mutants-system.json` 0277fbd7949fb12d failed the check it names. One pause and one resume of three PVs in one call each, 07:41 to 07:44 UTC: every row held `status` `ok` beside `engine_status` `ok` with the name of its PV, and for the pause `etl_status` `ok`. With a debugger that set one argument of the shipped method to null once, so that the real engine or ETL answered `failed` for the first of three PVs, for a pause and for a resume, with the database free and held: the row of that PV held no `status` and no `saved` but the reason (11:00 UTC); on the WARs of the code before the repair of that request it held `status` `ok`, or `saved` `no` with the database held (11:05 UTC). After such a refusal the configuration keeps the change, as on the code before the repair: the refused paused PV read `Being archived` and the refused resumed PV `Appliance assigned`. In Chromium, 15:29 to 15:39 UTC, with the database locked, observed once and not judged by the driver: the Archive PVs page read `Paused 3. 3 changes are not in the configuration database yet.`, the Browse PVs page `3 PVs resumed, 3 of them not in the configuration database yet.`, Stop archiving and Rename of one running PV showed the sentence of the unsaved change, and the only errors were two answers of HTTP 404 of the retrieval to the Trend request of the removed PV. Earlier, on the code before the repair of that request, 03:43 to 03:47 UTC: the three checks passed with 42 PVs. On the code before the change (WARs `aa-20261225-155ca1d8`) the three checks failed: 15 of 40 PVs were missing after the restart, the removed PV was back, and no number was reported; that run used the `command.bash` 7d9cceb0e2f305fb, whose W1 did not judge the PVs in the database before the stop. On the final code, 2027-01-01 06:26 to 06:29 UTC, in Chromium with the static content of the working tree and a refusal forced as above, one of three PVs: the Archive PVs page read `Paused 2. 1 failed (first: <pv>: Either the engine or ETL did not return a valid status for <pv>).`, the Browse PVs page showed that reason with what the engine answered for a pause of several PVs, and with the reason alone for a pause of one PV, and neither page reported an error. The Operations page takes the reason from the same function and was not opened with a refusal |
| T3 | 2026-12-31 19:38 UTC to 2027-01-01 11:17 UTC (2026-12-31 11:38 to 2027-01-01 03:17 PST) | OpenJDK 21; GitHub Actions | Passed | On commit 03906810, 2027-01-01 10:47 to 11:17 UTC (02:47 to 03:17 PST), the workflows passed: `Maven` on JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10, and `Deploy docs to GitHub Pages`. On the code as it is now. The tests of the sample clients, 2027-01-01 09:57 to 10:00 UTC: 295 tests, 0 failures, 2 skipped; the new case of the pause and resume clients failed on the code before their repair. On a clone, `./mvnw -B -ntp -o clean verify`, 10:00 to 10:24 UTC: 4521 tests, 0 failures, 0 errors, 2 skipped; `bash scripts/build-book.sh`: 1477 links, 0 failed. `bash scripts/ui-routine-checks.bash`, 06:20 UTC: 304 passed, 0 failed; `bash scripts/ui-static-checks.bash`: passed 566, failed 0. The integration profile ran 2026-12-31 19:38 to 23:51 UTC on the code before a refused pause or resume said that its change is not saved and before the repairs of the pages and of the clients that followed; by the decision of 2027-01-01 it was not run again. Its result: 182 tests, 2 failures, 0 errors; the three classes of M56 and `RetrievalAdmissionNetworkTest` passed. `LiveRetrievalBoundsTest` failed with `target aged out of actual engine buffer`, a condition that the test needs before it can judge the bound, in a part of the appliance that the change does not touch, and passed alone, 23:58 to 00:01 UTC. `RetrievalWorkerPressureNetworkTest.snapshotWorkersStopWhileReadingUnderPressure` failed with "Incomplete target pressure exposure"; it belongs to M58. |

##### Closure Evidence

- Commits 76cc2871 (the change) and 03906810 (the record), landed on origin/master 2027-01-01 10:47 UTC (02:47 PST).
- The workflows of 03906810 passed (T3).
- #111 and #112 closed as completed, observed 2027-01-01 11:27 UTC (03:27 PST) with `gh issue view`, each with its body brought to the shipped change and a closing comment.

##### GitHub Projection

Title: A PV can disappear after a restart when its configuration was not written to the database (#111); A pause or a removal of a PV answered with ok is lost when the appliance stops right after it (#112)
Labels: bug
GitHub Milestone: none
Observed State: CLOSED (2027-01-01), both
Observed Labels: bug, both
Observed Milestone: none
Last Compared: 2027-01-01 11:27 UTC (03:27 PST); both closed as completed under Issue authority, each body equal to the prepared text

#### M56 - Make three failover tests independent of the date

Origin: 2aecc361 / M56
Identity History: none
GitHub Issue: none
Status: Complete

##### Summary

`FailoverETLTest`, `FailoverRetrievalTest` and `MergeDataFromExternalStoreTest` generate one sample every 2 s for the whole month that holds the day 62 days before now, and read them back from 90 days before now. When that day is the 29th, the 30th or the 31st, the month begins more than 90 days before now and its first hours lie outside the request. On 2026-12-30 the day is 2026-10-29: at 05:55 UTC `FailoverETLTest` expected 1339200 events and got 1328546, 10654 events or 5 h 55 min less, the time since the midnight 90 days before. The retrieval answers the range it was asked for. By the calendar the tests fail on about 30 days of a year, among them 2026-12-30 to 2027-01-01.

Read in the integration profile of M55 on 2026-12-30: the three tests failed on the change of M55, and in the same way on commit 5bf4394d, which does not hold it.

##### Scope

- The requests of the three tests that read the generated month begin at the start of that month.

Out of scope: `src/main`; the other tests that request 90 days, whose data do not begin at a month, unless the reading of step 1 finds the same fault in them, and then it is reported before anything is changed.

##### Completion Criteria

- The three tests pass on a date on which they fail before the change, and the number of events they expect is unchanged.
- No request of the three tests that reads the generated month has a start that depends on the day of the month.

##### Dependencies And Decisions

- Decision Date: 2026-12-30. The owner directed that the defect is recorded and is worked after M55.
- Decision Date: 2026-12-31 (2026-12-30 PST). The owner accepted the plan and authorized its implementation as soon as the checks of M55 have ended.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-31 (2026-12-30 PST), with the run of the integration profile of M55 as the run before the change
Implementation Authorization: 2026-12-31 (2026-12-30 PST)
Superseded Plan Artifacts: none

1. Read every request of `src/test` that begins a fixed number of days before now, and name those whose data can begin before it. Closed by T1.
2. Take the start of the request from the start of the generated month in the three tests. Closed by T1 and T2.

Size: no new test; before the change the three classes as they ran in the integration profile of M55 on 2026-12-31 UTC, and one run of the three classes after it, about 4 minutes, on a date up to 2027-01-01 UTC, or on the next such date, 2027-01-30.

Step 1, read on 2026-12-31 (2026-12-30 PST). Five classes generate from the day 62 days before now. The three of this row read the month back from 90 days before now. `FailoverScoreAPITest` also requests from 90 days before now, but generates one sample a day from the start of the day 62 days before now, so its data never begin before the request; it passed in the integration profile on 2026-12-31 UTC. `FailoverETLServerDownTest` generates the whole month and reads the stores from two years before now. Searched: every call of `minusDays`, `minusMonths`, `minusWeeks`, `minusHours`, `minusSeconds` and `minus` under `src/test` on a time taken from now. The other requests found begin 365 days or more before now, or read samples that the test archives while it runs (`EGUChangeTest` from 100 days, `CnxLostTest` from 366 days) or that it generates at most 7 days before now. None of them reads data that begin at the start of a month.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | The three classes through `scripts/release-verification/run-integration.sh` on a date on which the day 62 days before now is the 29th or later | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | They fail on the number of events before the change and pass after it |
| T2 | Suite | The workflows on the commit | GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-31 00:40 to 03:38 UTC (2026-12-30 16:40 to 19:38 PST) | OpenJDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Passed | The day 62 days before 2026-12-31 is 2026-10-30. Before the change, in the integration profile of M55, the three classes failed at 00:40, 00:42 and 00:44 UTC: `FailoverETLTest` got 1294781 of 1339200 events, `MergeDataFromExternalStoreTest` 1294739 and `FailoverRetrievalTest` 1294663. The 44419, 44461 and 44537 missing events, one for each 2 s, are 24 h 40 min 38 s, 24 h 42 min 2 s and 24 h 44 min 34 s: the time from the start of October to the moment 90 days before each request. After the change, on the same day and the same clone, `run-integration.sh` with the three classes, 03:33 to 03:38 UTC: 3 tests, 0 failures, `mvn exit 0`. The change touches the start of five requests and no line that generates or counts the events (FailoverETLTest.java b04e3837b71f0fbb, FailoverRetrievalTest.java d238f849d3d98472, MergeDataFromExternalStoreTest.java 71e26c988fa14604) |
| T2 | 2026-12-31 07:16 to 2027-01-01 11:17 UTC (2026-12-30 23:16 to 2027-01-01 03:17 PST) | OpenJDK 21; GitHub Actions | Passed | On commit 03906810, 2027-01-01 10:47 to 11:17 UTC (02:47 to 03:17 PST), the workflows passed: `Maven` on JDK 21, JDK 25, Debian 13 and Rocky Linux 8.10, and `Deploy docs to GitHub Pages`. On clones with the changed tests beside the change of M55: the default suite, 4520 tests, 0 failures, 2 skipped (07:16 to 07:41 UTC), and the integration profile, 19:38 to 23:51 UTC, in which the three classes passed and two tests of other subjects failed (M55 T3). |

##### Closure Evidence

- Commit 954fdc2d, landed on origin/master 2027-01-01 10:47 UTC (02:47 PST).
- The three classes passed after the change on a date on which they failed before it (T1), and the workflows passed (T2).

#### M57 - Keep a pause that meets a metadata update of the engine

Origin: 2aecc361 / M57
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

The engine writes the metadata of a Channel Access PV into its configuration when a limit, the units, the precision or the host changed: at each connection and once a day. `MetaInfo.updateTypeInfo` reads the whole configuration of the PV, changes the metadata and puts the whole configuration back. When the management pauses the PV between that read and that write, the engine puts the old state back, and the PV is not paused, in memory and in the database, although the pause was answered with `ok`. The requests of the management read and write in the same way, so any two of them, or a removal and an update of the engine, can meet as well.

Read in the code during the review of M55 on 2026-12-30, not reproduced. The read and the write stand in the import of the sources of 2015 (a949151c). c959153a (#47) and f3f458e7 (#70) made more changes reach them: before, the units and an absent host; since then every limit, the precision and the host. M55 changes neither.

##### Scope

- A change of the metadata by the engine leaves every other member of the configuration as it is at the time of the write, and does not bring a removed PV back.
- The changes of the management and of the engine to one PV do not undo each other.

Out of scope: the write to the database, which is M55.

##### Completion Criteria

- A test places a pause, and a removal, between the read and the write of the metadata, fails on the present code and passes after the change.
- The default suite and the workflows pass.

##### Dependencies And Decisions

- Decision Date: 2026-12-30. The owner directed that the defect is recorded as a row of its own, next after M55, and then set M56 before it, because the fault of M56 shows on some dates only.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Reproduce the loss with a test that holds the engine between the read and the write. Closed by T1.
2. Name every place that reads a configuration, changes it and puts it back, and choose with the owner between a change made inside the map entry and a compare and replace. Closed by T1.
3. Write the change and its tests. Closed by T1 and T2.

Size: with the choice of step 2.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Unit | The shipped configuration service on a real Hazelcast member, with a pause and a removal placed between the read and the write of the metadata | JDK 21 | Fail before the change, pass after it |
| T2 | Suite | `./mvnw -B -ntp clean verify`; the workflows on the commit | JDK 21; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21 | Pending | none |
| T2 | Not run | JDK 21; GitHub Actions | Pending | none |

##### Closure Evidence

- none

#### M58 - Make the memory pressure test try again when its condition is not reached

Origin: 2aecc361 / M58
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

`frontSnapshotPropagatesWorkerPressureAndRecovers` and `snapshotWorkersStopWhileReadingUnderPressure` of `RetrievalWorkerPressureNetworkTest` check that a snapshot request whose workers read a store is ended by memory pressure. They load the heap until its use passes the pressure threshold (60 %). On the way it passes the admission threshold (50 %), where tasks that have not started are refused. When every reader has ended by then, no reader meets the pressure, and the test fails with a message that begins with "Incomplete": its condition was not reached, which says nothing of the product.

`RetrievalAdmissionNetworkTest` fails in a second way, seen in the integration profile of M55 that began on 2026-12-30 at 23:14 UTC (15:14 PST): one request of its pair was refused by memory pressure, the attempt was given up, and the other request, which the test then reads to its end, was ended by memory pressure as well, so that the test failed with `IOException: closed` at its line 206. The class passed alone and in the profile that began on 2026-12-31 at 19:38 UTC (11:38 PST).

On 2026-12-30, 11:55 to 12:24 UTC (03:55 to 04:24 PST), the two cases ran eight times on the WARs of 5bf4394d and eight times on those of M55, in turn: 7 of 16 cases failed on the first and 10 of 16 on the second. One of the 7 failed on another line, the answer after the load (line 362 at 5bf4394d), with HTTP 503. Earlier on that day 12 of 12 cases had passed on the first and 4 of 14 on the working copy of M55 before its review. In the integration profile of M55, `frontSnapshotPropagatesWorkerPressureAndRecovers` failed in the run that began on 2026-12-30 at 23:14 UTC (15:14 PST), and `snapshotWorkersStopWhileReadingUnderPressure` in the run that began on 2026-12-31 at 19:38 UTC (11:38 PST). Why the share differs between the runs was not found; every jar of the WARs is the same, and the store readers and the memory protection are not changed.

##### Scope

- An attempt whose condition was not reached is given up, drained and repeated within a fixed number of attempts, as M27 decided for `RetrievalAdmissionNetworkTest`, and each attempt is written to the evidence folder with its reason.
- The answer of HTTP 503 after the load, seen once, is read and named as a fault of the test or of the product.
- `RetrievalAdmissionNetworkTest` takes a request that memory pressure ends while it is read after a given up attempt as a part of that attempt.

Out of scope: `src/main`; the thresholds; the other memory network tests.

##### Completion Criteria

- An attempt that did not reach the condition starts the next one; every check after the condition was reached fails the test at once.
- When no attempt reaches the condition, the test fails and says so.
- The two cases pass 16 runs in a row on the present code. With the 7 of 16 failed cases of 5bf4394d, 32 cases without a failure come by chance with a probability below 0.001, if the cases are independent.
- With the change of M55 and without it the number of attempts is compared, and the result is recorded in this row.
- A check that ends the second request of a given up pair by memory pressure fails `RetrievalAdmissionNetworkTest` on the present code and passes after the change.

##### Dependencies And Decisions

- Decision Date: 2026-12-30. The owner directed that the test is a row of its own.
- Decision Date: 2027-01-01 (2026-12-31 PST). The owner moved the two memory classes out of the completion criterion of M55 into this row.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read the run whose answer after the load was HTTP 503, and name its cause. Closed by T1.
2. Put the load and the wait for the pressure of both cases into an attempt loop that tells the three outcomes apart: the condition reached, the condition not reached, a fault. Closed by T1 and T2.
3. Repeat the comparison of the two sets of WARs with the changed test and compare the attempts. Closed by T1.
4. Make the reading of the second request of a given up pair in `RetrievalAdmissionNetworkTest` a part of that attempt. Closed by T4.

Size: no new case; 16 runs of the two cases on the present code and 8 on 5bf4394d, about 2 minutes each, and one mutated copy whose workers do not end under pressure; for the admission test, one run before and one after the change of a check that ends the second request of a given up pair.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | The two cases through `scripts/release-verification/run-integration.sh`, 16 runs on the present code and 8 on the WARs of 5bf4394d | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Every run passes; the evidence names each attempt |
| T2 | Integration | The two cases on a copy whose store readers do not check the memory pressure | as T1 | Both fail after the condition was reached, not as an attempt without it |
| T3 | Suite | The workflows on the commit | GitHub Actions | Pass |
| T4 | Integration | `RetrievalAdmissionNetworkTest` with the second request of a given up pair ended by memory pressure | as T1 | It fails on the present code and passes after the change |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Pending | none |
| T2 | Not run | as T1 | Pending | none |
| T3 | Not run | GitHub Actions | Pending | none |
| T4 | Not run | as T1 | Pending | none |

##### Closure Evidence

- none

#### M59 - Return the result of the tests from run-integration.sh

Origin: 2aecc361 / M59
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

`scripts/release-verification/run-integration.sh` writes the status of Maven into its log as `mvn exit N` and then ends with `|| true`, so it always exits with 0 once Maven was to start. On 2026-12-30 the integration profile had 3 failures of 182 tests and the script exited with 0. The same `|| true` hides a log that cannot be written and a `PVXS_BIN` without `softIocPVX`. The script has done so since it was tracked (1813c672), its README does not state the status, and the exit status 0 that `docs/release-2026-11-precheck.md` records for Release Verification 6 and 8 could not have been another; their results rest on the test counts beside it.

##### Scope

- The script exits with the status of Maven.
- It stops with the status 2 before Maven starts when the log cannot be written or `softIocPVX` is not in `PVXS_BIN`, as it does for `conf_original`.
- Its header and its README state the exit status.

Out of scope: the selection of the tests; the line `mvn exit N`, which stays; the record of the past release.

##### Completion Criteria

- A failed test, a log in a folder that does not exist and a `PVXS_BIN` without `softIocPVX` each give a status other than 0, and a passing test gives 0.
- The end of the Channel Access repeaters (M30) works as before, and its status does not replace that of Maven.
- `series-maven.bash`, which calls the script and reads the reports of the tests, gives the same lines for a passing and a failing copy.

##### Dependencies And Decisions

- Decision Date: 2026-12-30. The owner directed that the repair of the script is planned.

##### Implementation Plan

Plan Status: accepted
Plan Acceptance: 2026-12-30
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Before the change, run the four cases of T1 and see the three that must not give 0 give 0. Closed by T1.
2. In `run-integration.sh`, open the log and look for `softIocPVX` before Maven starts, with the status 2 and a message for each; take away `|| true`; keep the status of Maven and end with it. The exit handler of M30 stays as it is. Closed by T1 and T2.
3. State the exit status in the header of the script and in `scripts/release-verification/README.md`. Closed by T1.

Size: four short runs before the change and four after it, about a minute each; one row of `status-pvs/mutants-cluster.json` through `series-maven.bash`, about 12 minutes with its unchanged copy.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Script | The script with a class that passes, a class that fails (a copy of the tree with one changed expected value), a log in a folder that does not exist, and a `PVXS_BIN` without `softIocPVX` | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Before the change 0 four times; after it 0, the status of Maven, 2 and 2; no `CARepeater` of the namespace is left |
| T2 | Script | `series-maven.bash` with `status-pvs/mutants-cluster.json` and one row | as T1 | `X0 passed` and the row fails as named |
| T3 | Suite | `shellcheck`; the workflows on the commit | GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, EPICS base 7.0.10 with PVXS 1.5.3 | Pending | none |
| T2 | Not run | as T1 | Pending | none |
| T3 | Not run | GitHub Actions | Pending | none |

##### Closure Evidence

- none

## Backlog

Backlog rows are unassigned, use the same schema, and are excluded from the release tally.

### Work

| Group | ID | Work unit | Type | Status | Ready | Deps | Done when / Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Scripts and checks | M22 | Read the informational JDK 25 job of the Maven workflow | Milestone | Complete | No | D13 | Retired on 2026-12-07 by D13: the JDK 25 job stays informational and its later results are not read under this row; the result of the job on the Maven run after its commit is recorded; [detail](#m22---read-the-informational-jdk-25-job-of-the-maven-workflow) |
| Scripts and checks | M23 | Find why the push of 99ec67bc started no Maven run | Milestone | Not started | Yes | | The cause of the missing Maven run on the push of 99ec67bc is named, or the next push of a path outside `paths-ignore` is observed to start a Maven run and the missing run is recorded as not reproduced; [detail](#m23---find-why-the-push-of-99ec67bc-started-no-maven-run) |
| Appliance defects | M35 | Check whether the monitor race of core-pva affects the appliance | Milestone | Not started | Yes | | Whether a PVA server of the appliance serves a monitor on a value that it updates is established from the code, and if one does, the loss of an update to a new monitor is confirmed or rejected on it by a run; [detail](#m35---check-whether-the-monitor-race-of-core-pva-affects-the-appliance) |
| Appliance defects | M41 | Register a second alias given to archivePV for an archived PV | Milestone | Not started | Yes | | `archivePV` for a second alias of a PV that is archived adds the alias, or answers that it did not, and leaves no request in `Initial sampling`; a test fails on the code before the change; [detail](#m41---register-a-second-alias-given-to-archivepv-for-an-archived-pv) |
| Documentation | M42 | State in the book which name an answer carries for a request by an alias | Milestone | Not started | Yes | | The Aliases section of the book states that an answer carries the name of the request and where the real name is found; [detail](#m42---state-in-the-book-which-name-an-answer-carries-for-a-request-by-an-alias) |
| Scripts and checks | M43 | Make an appliance of the test config service hold the state of the shipped one for a registered PV | Milestone | Not started | Yes | | On an appliance started with `ConfigServiceForTests`, the name match answers a PV archived while the appliance runs, and a test fails on the code before the change; [detail](#m43---make-an-appliance-of-the-test-config-service-hold-the-state-of-the-shipped-one-for-a-registered-pv) |
| Scripts and checks | M44 | Compare the storage rates in the runner of the Bash samples against an estimate that moves | Milestone | Not started | Yes | | The case `storageSizeCheck-alert` of `verify_bash_samples.py` passes in three runs in a row on a local appliance, and fails when the replacement prints a rate that the appliance did not report; [detail](#m44---compare-the-storage-rates-in-the-runner-of-the-bash-samples-against-an-estimate-that-moves) |
| Documentation | M45 | Rebuild the chart bundle of the Analyzer mockup from the present chart modules | Milestone | Not started | Yes | | `docs/analyzer-mockup/shared-chart.js` is built from the chart modules of the tree, `shared-chart-sources.json` records their hashes, and `verify-canvas.cjs` passes on it; or the owner decides that the mockup is no longer kept in step; [detail](#m45---rebuild-the-chart-bundle-of-the-analyzer-mockup-from-the-present-chart-modules) |
| Platform | M46 | Move the MariaDB client to 3.5.11 | Milestone | Not started | Yes | | `pom.xml` pins `mariadb-java-client` 3.5.11 and `LICENCES/NOTICE` names its jar and its license source; the runtime dependency tree differs from the one before in the driver line only, each WAR holds the 3.5.11 jar and no 3.5.10 jar, a configuration read and written through `MySQLPersistence` on a MariaDB server passes with the new driver, and the default suite and the Maven workflow pass; [detail](#m46---move-the-mariadb-client-to-3511) |
| Tests | M47 | Name the committed folders of the regression contracts for what they check | Milestone | Not started | Yes | | The folders `m2`, `m3`, `m4`, `m5` and `m42` of `scripts/ui-contracts/regress` and the files in them carry names that say what each checks and hold no milestone ID or check label; every tracked text that names one of the old paths names the new one; the regression runner and the static checks pass; [detail](#m47---name-the-committed-folders-of-the-regression-contracts-for-what-they-check) |

### Backlog Details

#### M22 - Read the informational JDK 25 job of the Maven workflow

Origin: 2aecc361 / M22
Identity History: none
GitHub Issue: none (tracked in this register only)
Status: Complete

##### Summary

Commit 99ec67bc added the job "Build and test on JDK 25 (informational)" to `.github/workflows/maven.yml`. JDK 25 is the next long-term support release of Java. The job runs `./mvnw -B -ntp clean verify` on Temurin 25 with `continue-on-error: true`, so a failure shows in the job and does not fail the workflow; the sources still compile for release 21. The first result is the Maven run 47905275181 (`workflow_dispatch` on 184905eb, completed 2026-12-07T20:20:15Z), whose JDK 25 job concluded success. No other run of the job exists.

##### Scope

- Read the conclusion of the JDK 25 job on the Maven runs that follow, through the conclusion of the job and not through the conclusion of the workflow.
- Record a failure of the job with its cause as separate work for the owner's direction, and record the owner's decision on whether the job stays informational.

Out of scope: a change of the Java release of the sources, and a change of the required jobs.

##### Completion Criteria

- The conclusion of the JDK 25 job is recorded for the Maven runs that follow its commit, with the run IDs.
- Each failure of the job is recorded as separate work with its cause, or no failure is observed.
- The owner has decided whether the job stays informational, with the decision date.

##### Dependencies And Decisions

- D13 (Decision Date 2026-12-07): the job stays informational and its later results are not read under this row.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read the JDK 25 job of each Maven run that follows its commit.
2. Record the results and the failures, and ask the owner for the decision on the job.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Suite | `gh run view <run-id> --json jobs` for each Maven run after 99ec67bc, reading the job "Build and test on JDK 25 (informational)" | GitHub Actions | Every conclusion is recorded with its run ID |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | 2026-12-07T20:20:15Z | GitHub Actions | Waived after one run | Run 47905275181 on 184905eb: the JDK 25 job concluded success; the reading of later runs is waived by the retirement in Closure Evidence. Recheck: `gh run view 47905275181 --json jobs` |

##### Closure Evidence

- Retired on 2026-12-07 by the owner's decision D13: the JDK 25 job stays informational as commit 99ec67bc added it, and the results of later Maven runs are not read under this row.
- Waived checks: T1 for the Maven runs after 184905eb, and the first and second Completion Criteria for those runs.
- Observed before the retirement: run 47905275181 on 184905eb, JDK 25 job concluded success. Recheck: `gh run view 47905275181 --json jobs`.

##### GitHub Projection

none: this row has no issue.

#### M23 - Find why the push of 99ec67bc started no Maven run

Origin: 2aecc361 / M23
Identity History: none
GitHub Issue: none (tracked in this register only)
Status: Not started

##### Summary

Commit 99ec67bc changed `.github/workflows/maven.yml`, a path that `paths-ignore` of the workflow does not list, and was pushed to master. The workflow was active, but no Maven run was created for that commit: a query by head commit found none, and the run list held none 36 minutes after the push. The Maven run 47905275181 exists only because a `workflow_dispatch` was run on master afterwards. The cause is not established.

##### Scope

- Find the cause of the missing run, from the workflow file, the repository settings and the push events of the following commits.
- Observe whether the next push of a path outside `paths-ignore` starts a Maven run.

Out of scope: a change of the workflow triggers before the cause is known.

##### Completion Criteria

- The cause is named with its evidence, or the next push of a path outside `paths-ignore` is observed to start a Maven run and the missing run of 99ec67bc is recorded as not reproduced.

##### Dependencies And Decisions

- none

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Read the trigger section of `.github/workflows/maven.yml` and the repository Actions settings.
2. At the next push of a path outside `paths-ignore`, read the runs of that commit.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Manual | at the next push to master of a path outside `paths-ignore`, `gh run list --workflow maven.yml --commit <sha>` | GitHub Actions | A Maven run of event push exists for the commit |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

none: this row has no issue.

#### M35 - Check whether the monitor race of core-pva affects the appliance

Origin: 2aecc361 / M35
Identity History: none
GitHub Issue: #109 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/109)
Status: Not started

##### Summary

M21 found that the PVA server of `core-pva` 5.0.5 loses an update for a new monitor: `MonitorHandler` creates a `MonitorSubscription`, which takes its copy of the value and sends it, before `ServerPV.registerSubscription()`, so a `ServerPV.update()` between the two does not reach that monitor, which keeps the old value until a later update. M21 changed the test only. Whether a PVA server of the appliance is exposed to this has not been examined.

##### Scope

- Find from the code whether a PVA server of the appliance serves a monitor on a value that it updates.
- If one does, confirm or reject the loss on it by a run, and bring the way to handle it to the owner.

Out of scope: the test of M21; a change of `core-pva`.

##### Completion Criteria

- The record names each PVA server of the appliance and whether a client can monitor a value that it updates, and for each that can, the observed result of an update during the setup of a monitor.

##### Dependencies And Decisions

- none

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Find the uses of `org.epics.pva.server` in the appliance and name the values that each server updates.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Code reading | the uses of `org.epics.pva.server` under `src/main` | the repository | Each server and each value it updates is named, or no such value exists |
| T2 | Fault injection | for a server that T1 names with an updated value: stop the server between the copy and the registration of a new monitor, update the value, and read what the monitor receives | JDK 21, Linux | The monitor receives the updated value; an old value confirms the loss |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | the repository | Pending | none |
| T2 | Not run | JDK 21, Linux | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: core-pva loses an update while a monitor is set up
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-12-28)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-28 23:41 UTC (15:41 PST); `gh issue view 109` read #109 OPEN after its creation under Issue authority: title core-pva loses an update while a monitor is set up, label bug, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M41 - Register a second alias given to archivePV for an archived PV

Origin: 2aecc361 / M41
Identity History: none
GitHub Issue: #105 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/105)
Status: Not started

##### Summary

Observed on 2026-12-17 in M7 / T1, on a local appliance of build aa-20261217-d414f107 with a soft IOC whose record `M7:ca2` has the aliases `M7:ca2:a` and `M7:ca2:b`: `archivePV?pv=M7:ca2:a` archived `M7:ca2` and registered the alias. A later `archivePV?pv=M7:ca2:b` answered `Archive request submitted`, and the alias was in no answer of `getAllAliases` or `getAllPVs` afterwards; `getPVStatus?pv=M7:ca2:b` answered `Initial sampling` 30 seconds later, and a request for its data two minutes later, after a restart, answered HTTP 404. Every request by that name failed, also after a restart of the appliance: HTTP 404 from `getPVDetails`, `getPVTypeInfo` and `getData`, `Unable to pause PV M7:ca2:b`, `Unable to change the archival parameters`, and an empty `getDataAtTime`. `addAlias` for a second alias worked (`M7:ca3:b`, `M7:pva1:b`). The code reads as if the alias were added: `ArchivePVState.convertAliasToRealWorkflow` calls `addAlias` when the real name is archived already. The cause is not read yet. Evidence: `work/tmp/m7/full/obs/` (not tracked), the observations A4, A4-aliases, L3, L4, L5, R1, M1, M3 and T1.

##### Scope

- What `archivePV` does for an alias of a PV that is archived already, for Channel Access and PVAccess, and what remains of the request.

Out of scope: an alias that the appliance has not been given, which it does not discover; the name that an answer carries, which is M42.

##### Completion Criteria

- `archivePV` for a second alias of an archived PV registers the alias, or answers that it did not, and no request stays in `Initial sampling`; a test in the default suite or a recorded run on the real appliance fails on the code before the change.
- A change of the archive parameters through the second alias is observed once that alias is registered; M7 observes a resume and a change through a registered first alias.

##### Dependencies And Decisions

- Decision Date: 2026-12-17. The owner classified the difference that M7 / T1 found as a defect with a row of its own.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Find by reading `ArchivePVAction` and `ArchivePVState` and by a run why the alias is not added and where the request stays, and bring the change to the owner. Closed by T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | On a local appliance with a soft IOC whose record has two aliases, as in M7 / T1: `archivePV` for the first alias, then for the second, with the log of mgmt and of the engine kept | Local appliance, one soft IOC | Where the second request stops is recorded with its evidence |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Local appliance, one soft IOC | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: archivePV does not register a second alias of an archived PV
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-12-18)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-18 01:21 UTC; `gh issue view 105` read #105 OPEN after its creation under Issue authority: title archivePV does not register a second alias of an archived PV, label bug, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M42 - State in the book which name an answer carries for a request by an alias

Origin: 2aecc361 / M42
Identity History: none
GitHub Issue: #106 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/106)
Status: Not started

##### Summary

Observed on 2026-12-17 in M7 / T1: for a request by an alias, the answer carries the name of the request, not the real name. `getPVStatus?pv=M7:ca2:a` answers `pvName` `M7:ca2:a` and `pvNameOnly` `M7:ca2`; `getData` as `json`, `txt`, `jplot`, `qw` and `mat` carries `M7:ca2:a`; `getDataAtTime` answers under the key `M7:ca2:a`; a PVAccess PV behaves the same. The samples are equal to those of the real name, and `raw`, `csv`, `svg` and `flx` carry no name. With a field, as in `M7:ca2:a.HIGH`, the `json` answer carries the real name. The Aliases section of `docs/book/src/operating.md` says that retrieval and the management calls work under both names and does not say which name an answer carries.

##### Scope

- The Aliases section of the book: the name that an answer carries for a request by an alias, with and without a field, and where the real name is found.

Out of scope: a change of the name that the appliance answers; the alias that `archivePV` does not register, which is M41.

##### Completion Criteria

- The book states which name an answer carries for a request by an alias and where the real name is found, as M7 / T1 observed it.

##### Dependencies And Decisions

- Decision Date: 2026-12-17. The owner classified the difference that M7 / T1 found as a documentation gap: the appliance keeps answering with the name of the request, and the book states it.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. State the names in the Aliases section of `docs/book/src/operating.md`, from the observations of M7 / T1. Closed by T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Documents | `sh scripts/build-book.sh`, and the new text read against the observations of M7 / T1 | Local, Docker | The book builds with its links, and each statement matches an observation |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Local, Docker | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: The book does not say which name an answer carries for a request by an alias
Labels: documentation
GitHub Milestone: none
Observed State: OPEN (2026-12-18)
Observed Labels: documentation
Observed Milestone: none
Last Compared: 2026-12-18 01:21 UTC; `gh issue view 106` read #106 OPEN after its creation under Issue authority: title The book does not say which name an answer carries for a request by an alias, label documentation, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M43 - Make an appliance of the test config service hold the state of the shipped one for a registered PV

Origin: 2aecc361 / M43
Identity History: none
GitHub Issue: #107 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/107)
Status: Not started

##### Summary

Observed on 2026-12-18 in M8 / T1, on the build of 6d7c1234: an appliance that `TomcatSetup` starts with `ConfigServiceForTests`, its default, lists a PV archived while it runs in `getAllPVs`, and answers `[]` to every form of the name match (`mgmt/bpl/getMatchingPVsForThisAppliance` and `retrieval/bpl/getMatchingPVs`, by glob and by regex). The same appliance started with `TomcatSetup.withProductionConfig()` answers the PV to each. The archive of the PV, its data and its value at a time answered the same with both, and so did its data and its value at a time through the proxy to an external appliance; the name match through the proxy was empty with `ConfigServiceForTests`, because the external appliance had no name to answer. Read from the code, not separated by a run: `ConfigServiceForTests.registerPVToAppliance` adds the name to `pvsForThisAppliance`; `ArchivePVState` then calls `updateTypeInfoForPV`, and `DefaultConfigService.updatePVSForThisAppliance` fills the name index `parts2PVNamesForThisAppliance` and calls `applianceAggregateInfo.addInfoForPV` only for a name that is not yet in `pvsForThisAppliance`. A search of `src/test` for `getMatchingPVs`, `getPVsForApplianceMatchingRegex` and `SearchForPVsRegex` on 2026-12-18 found only the test of M8. Evidence: `work/tmp/m8/t1c/` and `work/tmp/m8/t1d/` (not tracked).

##### Scope

- The registration of a PV in `ConfigServiceForTests`, for an appliance in Tomcat and for a unit test without a cluster: the name index and the aggregate information of the appliance.
- What was not examined when the row was recorded: a PV loaded from the persistence at startup, `SampleRetrievalState`, and which existing tests read the name match or the aggregate information.

Out of scope: the intended differences of `ConfigServiceForTests`, which are the type information of the `--ArchUnitTest` names and the shorter delays; a change of `SampleRetrievalState`, unless its examination shows a difference in what an appliance answers.

##### Completion Criteria

- On an appliance started with `ConfigServiceForTests`, `getMatchingPVsForThisAppliance` and `getMatchingPVs` answer a PV archived while the appliance runs; a test fails on the code before the change.
- The totals of the aggregate information of the appliance (`mgmt/bpl/getAggregatedApplianceInfo`: `totalPVCount`, `totalEventRate`, `totalStorageRate`) count such a PV, shown by a run that reads them before and after the PV is archived.
- Each item that was not examined is examined and its result is recorded in the issue.
- The unit tests and the integration tests that use `ConfigServiceForTests` pass as before.

##### Dependencies And Decisions

- Decision Date: 2026-12-18. The owner classified the empty name match that M8 / T1 found as a defect of the test config service with a row of its own.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Separate by a run which statement leaves the name index empty, examine the three items that were not examined, and bring the change of `ConfigServiceForTests` to the owner. Closed by T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Integration | On an appliance started by `TomcatSetup` with `ConfigServiceForTests` and the shipped IOC fixture: `archivePV`, then `getAllPVs`, the name match and the aggregate information (`mgmt/bpl/getAggregatedApplianceInfo`), with the log of mgmt kept | JDK 21, Tomcat 9.0.124, `softIocPVX` | The statement that leaves the name index empty is recorded with its evidence |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, `softIocPVX` | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: ConfigServiceForTests leaves the name match empty for a PV archived at run time
Labels: bug
GitHub Milestone: none
Observed State: OPEN (2026-12-18)
Observed Labels: bug
Observed Milestone: none
Last Compared: 2026-12-18 20:35 UTC; `gh issue view 107` read #107 OPEN after its body was edited under Issue authority, so that its acceptance criterion on the aggregate information names the totals as the completion criteria of this row do: title ConfigServiceForTests leaves the name match empty for a PV archived at run time, label bug, assignee jeonghanlee, milestone none, no comment, body equal to the prepared text; remote updatedAt 2026-12-18T20:35:35Z; earlier record: 2026-12-18 09:23 UTC; `gh issue view 107` read #107 OPEN after its creation under Issue authority: title ConfigServiceForTests leaves the name match empty for a PV archived at run time, label bug, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M44 - Compare the storage rates in the runner of the Bash samples against an estimate that moves

Origin: 2aecc361 / M44
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

Observed on 2026-12-18 in M9 / T5, on a local appliance with the WARs of 6d7c1234: the case `storageSizeCheck-alert` of `src/test/pythontests/verify_bash_samples.py` failed with `matches neither the mail nor the readback within rounding` in three runs out of three, two on the tree of M9 and one on a clone of a6d3567b, the code before M9. The case accepts a rate that `storageSizeCheck.bash` prints when it lies within 0.5 % of the rate in the mail of the Python original or of the rate in a `getStorageRateReport` read after the script ran. In each run the rate of one PV in these three readings, taken within seconds of each other, was 7.99, 7.82 and 7.78 GB/year; 8.80, 9.13 and 9.02; 9.60, 9.11 and 8.96. The script prints what the appliance reports at the time of its own request, so the case judges the movement of the estimate and not the script. The other five cases of the three alert checks passed in the same runs.

##### Scope

- The comparison of the rates in `storage_size_check_cases` of `verify_bash_samples.py`.
- What was not examined when the row was recorded: how the engine computes `storageRate_GBperYear` and why it moves by several percent within seconds about two minutes after the archiving starts; whether the case passed in earlier runs because the PVs had been archived longer.

Out of scope: `storageSizeCheck.bash` and the estimate of the appliance, unless the examination shows a defect in one of them, which then takes a row of its own.

##### Completion Criteria

- The case `storageSizeCheck-alert` passes in three runs in a row of `verify_bash_samples.py --script storageSizeCheck` on a local appliance.
- The case still fails when the replacement prints a rate that the appliance did not report, shown by a run on a scratch change of `storageSizeCheck.bash`.
- Each item that was not examined is examined and its result is recorded in this detail.

##### Dependencies And Decisions

- Decision Date: 2026-12-18. The owner directed that the failure of this case, which M9 / T5 found and which the code before M9 shows as well, is a row of its own and is not repaired in M9.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Examine how the estimate is computed and how fast it settles, and bring a rule of comparison to the owner. Closed by T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | System | `verify_bash_samples.py --script storageSizeCheck` three times in a row, and once on a scratch change of `storageSizeCheck.bash` that prints another rate | JDK 21, Tomcat 9.0.124, `softIocPVX` | The three runs pass, and the run on the scratch change fails in `storageSizeCheck-alert` |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, Tomcat 9.0.124, `softIocPVX` | Pending | none |

##### Closure Evidence

- none

#### M45 - Rebuild the chart bundle of the Analyzer mockup from the present chart modules

Origin: 2aecc361 / M45
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

Observed on 2026-12-19 in M10: `docs/analyzer-mockup/shared-chart.js` is a bundle of the chart modules of `src/main/org/epics/archiverappliance/staticcontent/js/aa/chart`, built by `docs/analyzer-mockup/build-chart.cjs` with webpack, and `shared-chart-sources.json` records the SHA-256 of each module it was built from. At commit 254c3a59, before M10 changed a chart module, the recorded hash of `chart/draw.js` already differed from the file (`git show 254c3a59:src/main/org/epics/archiverappliance/staticcontent/js/aa/chart/draw.js | sha256sum` against the entry of the JSON file), so the bundle was behind its sources. M10 changed `chart/draw.js` again, the one module of the bundle that it touched, and did not rebuild it: no webpack was found on the machine of the work. `docs/analyzer-mockup/README.md` says to run `build-chart.cjs` after a change of the chart modules, and `verify-canvas.cjs` checks the bundle against the recorded hashes.

##### Scope

- The bundle `shared-chart.js` and `shared-chart-sources.json` of `docs/analyzer-mockup`.
- What was not examined when the row was recorded: which other modules of the list differ, since which commit the bundle is behind, and whether `verify-canvas.cjs` passes on a rebuilt bundle.

Out of scope: the chart modules and the pages of the appliance.

##### Completion Criteria

- `node docs/analyzer-mockup/build-chart.cjs` has rebuilt the bundle and the hashes from the tree, and `node docs/analyzer-mockup/verify-canvas.cjs` passes on it; or a dated owner decision says that the mockup is no longer kept in step with the chart modules, and its README says so.

##### Dependencies And Decisions

- Decision Date: 2026-12-19. The owner directed that the rebuild of the mockup bundle is a Backlog row of its own and is not part of M10.
- To settle at the plan review (owner decision): whether webpack is installed for this build, and where.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Settle the owner decision above, rebuild the bundle with `build-chart.cjs` and run the canvas check. Closed by T1.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Browser | `node docs/analyzer-mockup/build-chart.cjs`, then `node docs/analyzer-mockup/verify-canvas.cjs` | Node, webpack, playwright-core, Chromium | The build names the modules it bundled, and the canvas check passes with the bundle equal to the recorded hashes |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Node, webpack, playwright-core, Chromium | Pending | none |

##### Closure Evidence

- none

#### M46 - Move the MariaDB client to 3.5.11

Origin: 2aecc361 / M46
Identity History: none
GitHub Issue: #108 (https://github.com/jeonghanlee/epicsarchiverap-maven/issues/108)
Status: Not started

##### Summary

`pom.xml` pins `org.mariadb.jdbc:mariadb-java-client` 3.5.10 (line 240, runtime scope), and `LICENCES/NOTICE` names its jar (line 81) and the source of its license text (line 148). Four GitHub advisories, published on 2026-10-30, name the range from 3.5.0 to before 3.5.11 and 3.5.11 as the first patched version: GHSA-h599-m3w5-9m7x (medium, a rogue server can drive large heap allocations from lengths it declares), GHSA-fhx5-2xqw-2cgm (medium, the file check of `LOAD DATA LOCAL INFILE` could be satisfied by text inside a quoted identifier), GHSA-grfq-r75j-rw9x (medium, a server could switch `character_set_results` away from UTF-8 without the client noticing) and GHSA-4jq2-8v3c-97w8 (low, XA `recover()` trusted lengths that the server supplies). Each concerns a client connected to a malicious or compromised server. Read on 2026-12-22 (2026-12-21 PST) with `gh api /advisories/<id>`; Dependabot alerts are disabled for this repository, so it shows none of them. The appliance loads this driver when its configuration database is MariaDB, which `MySQLPersistence` reads through the DataSource `jdbc/archappl` (`docs/book/src/persistence.md`); the installed appliance sets up MariaDB, and the local launcher and the tests use SQLite, JDBM2 or memory, so no test of this repository connects through the driver.

##### Scope

- `pom.xml`: the version of `mariadb-java-client`, 3.5.10 to 3.5.11.
- `LICENCES/NOTICE`: the jar name and the URL of the license text, after the text of the upstream `LICENSE` at tag 3.5.11 is compared with `LICENCES/mariadb_license.txt`.
- One connection check of `MySQLPersistence` through the driver on a MariaDB server, because no test connects through it.

Out of scope: any other dependency; enabling Dependabot alerts for this repository; whether an appliance of a site is exposed to a malicious database server; a tracked test with a MariaDB server, which would take a row of its own.

##### Completion Criteria

- `pom.xml` pins 3.5.11, and no 3.5.10 of this driver is named outside this document.
- The runtime dependency tree differs from the tree before the change in the line of the driver only.
- `LICENCES/NOTICE` names `mariadb-java-client-3.5.11.jar` and the license URL of tag 3.5.11, and the upstream text at that tag equals `LICENCES/mariadb_license.txt`.
- Each of the four WARs holds `mariadb-java-client-3.5.11.jar` and no other version of it.
- A `PVTypeInfo` written and read back through `MySQLPersistence` on a MariaDB server is equal, with 3.5.10 and with 3.5.11.
- The default suite and the Maven workflow pass.

##### Dependencies And Decisions

- Decision Date: 2026-12-22 (2026-12-21 PST). The owner directed that the change is a row of the Backlog and that the plan of M13 is written first. The same change is intended in the repository that carries the source of this one, so that a later merge stays clean.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. Before the change, keep the runtime dependency tree and run the connection check with 3.5.10. Closed by T1 and T3.
2. Change the version in `pom.xml`, and the two lines of `LICENCES/NOTICE` after the comparison of the license text. Closed by T1 and T2.
3. Run the connection check with 3.5.11 and the default suite. Closed by T3 and T4.

Size, stated before the checks are built: T1 two runs of one Maven goal and one `diff`; T2 one download, one `cmp` and one listing of each of the four WARs; T3 one throwaway program run twice, once with each driver version, on one MariaDB server in a container, with one control run that must fail (a wrong password); T4 one run of the default suite and the Maven workflow of the commit. No series of mutated copies: T1, T2 and T4 compare whole outputs with existing tools, and the program of T3 is not kept.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Static | `./mvnw -B -ntp dependency:tree -Dscope=runtime` on the tree before and after the change, and `diff` of the two outputs | JDK 21, wrapper Maven | The two trees differ in the line of `mariadb-java-client` only, 3.5.10 against 3.5.11 |
| T2 | Static | `cmp` of the upstream `LICENSE` at tag 3.5.11 of `mariadb-connector-j` with `LICENCES/mariadb_license.txt`; `unzip -l` of each of the four built WARs | `curl`, `cmp`, `unzip` | The texts are equal; each WAR lists `mariadb-java-client-3.5.11.jar` and no other version of it |
| T3 | Integration | A throwaway program that gives `MySQLPersistence` a DataSource of the driver on a MariaDB server holding the schema `src/main/org/epics/archiverappliance/config/persistence/archappl_mysql.sql`, writes a `PVTypeInfo`, an alias and an archive request, reads them back and lists the keys; run with the jar of 3.5.10 and with the jar of 3.5.11 on the class path, each on an empty database; before them one run with a wrong password | JDK 21; a MariaDB server in a container on the loopback interface, its version and image digest recorded; the two driver jars with their SHA-256 | Each of the two runs reads back what it wrote and the two outputs are equal; the run with the wrong password fails with an access error, which shows that the program connects through the driver |
| T4 | Suite | `./mvnw -B -ntp clean verify`; the Maven workflow on the commit | JDK 21, wrapper Maven; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | JDK 21, wrapper Maven | Pending | none |
| T2 | Not run | `curl`, `cmp`, `unzip` | Pending | none |
| T3 | Not run | JDK 21; a MariaDB server in a container | Pending | none |
| T4 | Not run | JDK 21, wrapper Maven; GitHub Actions | Pending | none |

##### Closure Evidence

- none

##### GitHub Projection

Title: Raise the MariaDB JDBC driver to 3.5.11 for four new advisories
Labels: enhancement
GitHub Milestone: none
Observed State: OPEN (2026-12-28)
Observed Labels: enhancement
Observed Milestone: none
Last Compared: 2026-12-28 23:41 UTC (15:41 PST); `gh issue view 108` read #108 OPEN after its creation under Issue authority: title Raise the MariaDB JDBC driver to 3.5.11 for four new advisories, label enhancement, assignee jeonghanlee, milestone none, body equal to the prepared text

#### M47 - Name the committed folders of the regression contracts for what they check

Origin: 2aecc361 / M47
Identity History: none
GitHub Issue: none
Status: Not started

##### Summary

`scripts/ui-contracts/regress` holds the tracked folders `m2`, `m3`, `m4`, `m5` and `m42`, 48 files, named after rows of this document, with files named after steps and checks of those rows (`step6-driver.cjs`, `t4-driver.cjs`). An M ID and a T label are local to one canonical document and can name other work after a reset, and neither says what a script checks. The files of M13 took names for what they check on 2026-12-25 (2026-12-24 PST), in the folders `status-pvs` and `stacked-trend`; the committed folders keep the old form until this row.

##### Scope

- The five folders and their files under `scripts/ui-contracts/regress`, renamed with `git mv`.
- Every tracked text that names one of the old paths: `scripts/ui-contracts/regress/README.md`, `run-regress.sh`, the scripts that call each other, the book, and the present rows of this document that give a path as a command to check again.
- For each entry point, in the README: what it checks, when it is run, what it needs, how long it takes and how its verdict is read.

Out of scope: a change of what a contract checks; `scripts/ui-contracts/waveform` and `grid`, which are named for what they check; records of earlier canonical documents, which stay as their commits hold them.

##### Completion Criteria

- No tracked file or folder under `scripts/ui-contracts` carries a milestone ID, a step number of a row or a check label in its name.
- No tracked text names an old path, but the Verification Results of rows that are Complete, which keep the path their run used and say so once.
- The regression runner passes on the renamed files, and the static checks pass.

##### Dependencies And Decisions

- Decision Date: 2026-12-25 (2026-12-24 PST). The owner directed that names of test files say what they check and hold no milestone ID, that the files of M13 are renamed with that row, and that the committed folders are a row of the Backlog.

##### Implementation Plan

Plan Status: draft
Plan Acceptance: none
Implementation Authorization: none
Superseded Plan Artifacts: none

1. List the five folders with what each file checks, and propose the new names to the owner. Closed by T1.
2. Rename with `git mv`, and change every tracked text that names an old path. Closed by T1 and T2.
3. Write the entries of the README. Closed by T2.

Size, stated before the checks are built: T1 one search of the tracked files for the old names; T2 one run of the regression runner and of the static and routine checks of the UI, and the workflows of the commit.

##### Test Plan

| Label | Layer | Method | Environment | Expected Result |
| --- | --- | --- | --- | --- |
| T1 | Static | `git grep` of the tracked files for each old folder and file name | Git | No line but those of the Verification Results of rows that are Complete |
| T2 | Suite | `bash scripts/ui-contracts/regress/run-regress.sh LABEL` on the renamed files, `LABEL` a name for the run folders; `bash scripts/ui-static-checks.bash`; `bash scripts/ui-routine-checks.bash`; the workflows on the commit | JDK 21, Tomcat 9.0.124, Chromium, `scripts/ui-appliance.sh`; GitHub Actions | Pass |

##### Verification Results

| Label | Observed At | Environment | Result | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Not run | Git | Pending | none |
| T2 | Not run | JDK 21, Tomcat 9.0.124, Chromium, `scripts/ui-appliance.sh`; GitHub Actions | Pending | none |

##### Closure Evidence

- none

## History

| Reset Date | Prior State Commit |
| --- | --- |
| 2026-12-07 | 2aecc36190d849d120e6a4b624681ce88b3ce3c7 |
