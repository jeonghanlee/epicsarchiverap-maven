#!/bin/bash
# Runs the system checks of the status PVs once: one appliance of the WARs in the private network namespace of
# scripts/ui-appliance.sh, with the soft IOC softioc.sh, then command.bash in it.
# Usage: run.bash RUN_DIR
# Environment: WAR_SOURCE, folder of the WARs (default REPO/target); TOMCAT_HOME, Tomcat 9; T1_SOFTIOC, softIocPVX;
# PVXS_BIN, folder of pvxget; EPICS_BASE_BIN, folder of pvget and pvmonitor; STATUS_PV_COUNT, PVs of the IOC to archive (default 20);
# STATUS_CHECKS, the checks to run (default all). The SHA-256 of each WAR is written to RUN_DIR.wars.sha256.
# Exit status: that of command.bash, 2 on a usage error.
set -u
if [[ $# -ne 1 ]]; then sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
readonly RUN_DIR="$1"
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
REPO="${REPO:-$(cd "${DRIVER_DIR}/../../../.." && pwd)}"
WAR_SOURCE="${WAR_SOURCE:-${REPO}/target}"
for needed in TOMCAT_HOME T1_SOFTIOC PVXS_BIN EPICS_BASE_BIN; do
    [[ -n "${!needed:-}" ]] || { printf 'run.bash: %s is not set\n' "${needed}" >&2; exit 2; }
done
[[ ! -e "${RUN_DIR}" ]] || { printf 'run.bash: %s exists\n' "${RUN_DIR}" >&2; exit 2; }
export REPO TOMCAT_HOME T1_SOFTIOC PVXS_BIN EPICS_BASE_BIN
sha256sum "${WAR_SOURCE}"/*.war > "${RUN_DIR}.wars.sha256" || exit 2
exec sh "${REPO}/scripts/ui-appliance.sh" --count "${STATUS_PV_COUNT:-20}" --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
    --softioc "${DRIVER_DIR}/softioc.sh" --run-dir "${RUN_DIR}" -- bash "${DRIVER_DIR}/command.bash"
