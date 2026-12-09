#!/usr/bin/env bash
# Runs integration tests of the default Maven project inside a private network namespace: a private loopback, Channel Access and
# PV Access restricted to it, Tomcat 9 and softIocPVX from the locations named below. The WARs must already be built in target/ by
# "./mvnw clean package". With test classes named, it runs those classes; with none named, it runs the whole integration profile with
# the test selection of the profile.
# Usage:  unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE [TEST_CLASS[,TEST_CLASS...]]
# Environment (required): EPICS_BIN  folder with the EPICS base tools (caget, ...)
#                         PVXS_BIN   folder with softIocPVX
#                         TOMCAT_HOME  Tomcat 9 folder that holds conf_original, a copy of its unchanged conf folder
# Environment (optional): JAVA_HOME  JDK 21 folder (default /usr/lib/jvm/java-21-openjdk-amd64)
# Needs: unshare, ip, pkill (procps-ng, with --ns).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
: "${EPICS_BIN:?set EPICS_BIN to the folder with the EPICS base tools}"
: "${PVXS_BIN:?set PVXS_BIN to the folder with softIocPVX}"
: "${TOMCAT_HOME:?set TOMCAT_HOME to the Tomcat 9 folder}"

log="${1:?usage: run-integration.sh LOG_FILE [TEST_CLASS[,TEST_CLASS...]]}"
tests="${2:-}"

# TomcatSetup builds the conf folder of every test appliance from conf_original.
if [[ ! -d "${TOMCAT_HOME}/conf_original" ]]; then
    printf 'run-integration.sh: %s does not exist; copy the unchanged conf folder of the Tomcat there first\n' \
        "${TOMCAT_HOME}/conf_original" >&2
    exit 2
fi

mvn_args=(-B -ntp -o test -P integration)
if [[ -n "${tests}" ]]; then
    mvn_args+=("-Dtest=${tests}")
fi

cd "${ROOT}"
ip link set lo up

# A Channel Access client JVM of a test starts a repeater JVM that outlives it and keeps the namespace alive; only the
# processes of this private network namespace match. The handler is set after the loopback is up, so that a run outside
# a private namespace, which fails there, never ends the repeaters of the host. INT and TERM become an exit so that the
# handler runs then too.
cleanup() {
    trap - EXIT INT TERM
    pkill --ns "$$" --nslist net -f 'com\.cosylab\.epics\.caj\.CARepeater' 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

export EPICS_CA_AUTO_ADDR_LIST=NO EPICS_CA_ADDR_LIST=127.0.0.1
export EPICS_PVA_AUTO_ADDR_LIST=NO EPICS_PVA_ADDR_LIST=127.0.0.1
export JAVA_HOME="${JAVA_HOME:-/usr/lib/jvm/java-21-openjdk-amd64}"
export TOMCAT_HOME
export PATH="${PVXS_BIN}:${EPICS_BIN}:${PATH}"
# The namespace maps the user to root, whose home Java would take; every JVM keeps the home of the user instead.
export JAVA_TOOL_OPTIONS="-Duser.home=${HOME}"

{
    date -u +%FT%TZ
    git rev-parse HEAD
    command -v softIocPVX
    printf './mvnw %s\n' "${mvn_args[*]}"
    ./mvnw "${mvn_args[@]}" 2>&1 && rc=0 || rc=$?
    echo "mvn exit ${rc}"
    date -u +%FT%TZ
} > "${log}" 2>&1 || true
