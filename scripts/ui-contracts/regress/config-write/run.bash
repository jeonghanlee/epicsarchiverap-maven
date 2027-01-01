#!/bin/bash
# Runs the system checks of the configuration database once: one appliance of the WARs, started by scripts/ui-appliance.sh with
# the soft IOC softioc.sh, then command.bash in its private network namespace.
# Usage: run.bash RUN_DIR
# Environment: WAR_SOURCE, folder of the WARs (default REPO/target); TOMCAT_HOME, Tomcat 9; T1_SOFTIOC, softIocPVX.
# The SHA-256 of each WAR is written to RUN_DIR.wars.sha256.
# Needs strace and a kernel that lets a user trace a process it started (kernel.yama.ptrace_scope 0).
# Exit status: that of command.bash, 2 on a usage error or when a tool or a setting is missing.
set -u
if [[ $# -ne 1 ]]; then sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
readonly RUN_DIR="$1"
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
REPO="${REPO:-$(cd "${DRIVER_DIR}/../../../.." && pwd)}"
WAR_SOURCE="${WAR_SOURCE:-${REPO}/target}"
for needed in TOMCAT_HOME T1_SOFTIOC; do
    [[ -n "${!needed:-}" ]] || { printf 'run.bash: %s is not set\n' "${needed}" >&2; exit 2; }
done
command -v strace > /dev/null || { printf 'run.bash: strace is required\n' >&2; exit 2; }
if [[ -r /proc/sys/kernel/yama/ptrace_scope && "$(< /proc/sys/kernel/yama/ptrace_scope)" != 0 ]]; then
    printf 'run.bash: kernel.yama.ptrace_scope is not 0, so strace cannot attach to the management\n' >&2
    exit 2
fi
[[ ! -e "${RUN_DIR}" ]] || { printf 'run.bash: %s exists\n' "${RUN_DIR}" >&2; exit 2; }
export REPO TOMCAT_HOME T1_SOFTIOC SAVED_PV_COUNT=40
sha256sum "${WAR_SOURCE}"/*.war > "${RUN_DIR}.wars.sha256" || exit 2
exec sh "${REPO}/scripts/ui-appliance.sh" --count 5 --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
    --softioc "${DRIVER_DIR}/softioc.sh" --run-dir "${RUN_DIR}" -- bash "${DRIVER_DIR}/command.bash"
