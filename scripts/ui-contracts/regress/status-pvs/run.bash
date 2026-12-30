#!/bin/bash
# Runs the system checks of the status PVs once: one appliance of the WARs, started by scripts/ui-appliance.sh with the soft
# IOC softioc.sh, then command.bash. The script enters private user, network and mount namespaces first and puts the MTS and
# the LTS on a tmpfs each, 256 MiB and 512 MiB, so that the three stores lie on three file systems.
# Usage: run.bash RUN_DIR
# Environment: WAR_SOURCE, folder of the WARs (default REPO/target); TOMCAT_HOME, Tomcat 9; T1_SOFTIOC, softIocPVX;
# PVXS_BIN, folder of pvxget; EPICS_BASE_BIN, folder of pvget and pvmonitor; STATUS_PV_COUNT, PVs of the IOC to archive (default 20);
# STATUS_CHECKS, the checks to run (default all). The SHA-256 of each WAR is written to RUN_DIR.wars.sha256.
# Needs unshare and mount. Exit status: that of command.bash, 2 on a usage error, when the namespaces are refused or when a
# file system was not mounted.
set -u
if [[ $# -ne 1 ]]; then sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
if [[ -z "${STATUS_PVS_INNER:-}" ]]; then
    unshare -rnm true || { printf 'run.bash: the user, network and mount namespaces were refused\n' >&2; exit 2; }
    export STATUS_PVS_INNER=1
    exec unshare -rnm bash "$0" "$1"
fi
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

# Puts the folder of a store on a tmpfs of its own. A part of the file system is filled outside the folder, so that its size and
# its available bytes differ: STORE SIZE FILLED
function mount_store {
    local store="$1" size="$2" filled="$3"
    local system="${RUN_DIR}/file-systems/${store}" folder="${RUN_DIR}/appliance/stores/${store}"
    if ! { mkdir -p "${system}" "${folder}" && mount -t tmpfs -o "size=${size}" tmpfs "${system}" \
        && head -c "${filled}" /dev/zero > "${system}/filled" && mkdir "${system}/store" && mount --bind "${system}/store" "${folder}"; }; then
        printf 'run.bash: the file system of the store %s was not mounted\n' "${store}" >&2
        exit 2
    fi
}
mount_store mts 256M 64M
mount_store lts 512M 192M

# The launcher enters a namespace of its own unless this variable is set.
export AA_UI_APPLIANCE_INNER=1
exec sh "${REPO}/scripts/ui-appliance.sh" --count "${STATUS_PV_COUNT:-20}" --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
    --softioc "${DRIVER_DIR}/softioc.sh" --run-dir "${RUN_DIR}" -- bash "${DRIVER_DIR}/command.bash"
