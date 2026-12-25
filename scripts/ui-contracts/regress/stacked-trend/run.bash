#!/bin/bash
# Runs the browser contract of the stacked drawing once: one appliance of the WARs in the private network namespace of
# scripts/ui-appliance.sh, with the soft IOC m3/softioc-m3.sh and the static content of a source tree, then command.sh in it.
# Usage: run.bash RUN_DIR [SOURCE_ROOT]
# SOURCE_ROOT is a copy of src/main/org/epics/archiverappliance whose static content the appliance serves (default: the working tree).
# Environment: the locations of ../../common.sh (WAR_SOURCE, TOMCAT_HOME, JAVA_HOME, T1_SOFTIOC, PLAYWRIGHT_CORE, CHROME_PATH);
# TREND_CHECKS, the checks to run (default all). The SHA-256 of each WAR is written to RUN_DIR.wars.sha256.
# Exit status: that of command.sh, 2 on a usage error.
set -u
if [[ $# -lt 1 || $# -gt 2 ]]; then sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
readonly RUN_DIR="$1"
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
# shellcheck source=scripts/ui-contracts/common.sh
source "${DRIVER_DIR}/../../common.sh"
readonly SOURCE_ROOT="${2:-${REPO}/src/main/org/epics/archiverappliance}"
[[ ! -e "${RUN_DIR}" ]] || { printf 'run.bash: %s exists\n' "${RUN_DIR}" >&2; exit 2; }
[[ -d "${SOURCE_ROOT}/staticcontent" ]] || { printf 'run.bash: %s holds no staticcontent\n' "${SOURCE_ROOT}" >&2; exit 2; }
prepare_environment || exit 2
sha256sum "${WAR_SOURCE}"/*.war > "${RUN_DIR}.wars.sha256" || exit 2
cd "${REPO}" || exit 2
exec sh scripts/ui-appliance.sh --count 10 --working-tree --source-root "${SOURCE_ROOT}" --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
    --softioc "${DRIVER_DIR}/../m3/softioc-m3.sh" --run-dir "${RUN_DIR}" --settle 0 -- sh "${DRIVER_DIR}/command.sh"
