# Documentation for the EPICS Archiver Appliance

- `book/`: the manual, an mdBook that `.github/workflows/pages.yml` builds and publishes to GitHub Pages on every push to the `master` branch that changes it.
- `diagrams/`: the D2 sources of the figures of `book/src/search-port.md`. The rendered SVG files are in `book/src/images/`.
- `design-*.md`: design notes. `design-etl-pass-scheduler.md` describes the scheduler of the ETL passes (ETL moves data from one store to the next), which is implemented. `design-analyzer.md` describes the analyzer, which is planned.
- `milestone-2aecc361.md` and `CLOSED_DOORS.md`: the work register and the examined candidates left unchanged.
- `release-2026-11-precheck.md`: the results of running the methods of Release Verification 5 to 8 of `docs/milestone-2026-11.md` at commit 2aecc361 on `master`, before the branch `release-2026-11` exists. The results of the release verification itself are in that document.
- `archiverap-carry-d12382d1.md`: the selection of upstream changes for adoption into this project.
- The protocol buffer schema of the stored samples is `src/main/edu/stanford/slac/archiverappliance/PB/EPICSEvent.proto`.
