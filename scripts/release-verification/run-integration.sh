#!/usr/bin/env bash
# Runs named integration tests of the default Maven project inside a private network namespace: a private loopback, Channel Access and
# PV Access restricted to it, Tomcat 9 and softIocPVX from the locations named below. The WARs must already be built in target/ by
# "./mvnw clean package".
# Usage:  unshare -rn bash scripts/release-verification/run-integration.sh LOG_FILE TEST_CLASS[,TEST_CLASS...]
# Environment (required): EPICS_BIN  folder with the EPICS base tools (caget, ...)
#                         PVXS_BIN   folder with softIocPVX
#                         TOMCAT_HOME  Tomcat 9 folder
# Environment (optional): JAVA_HOME  JDK 21 folder (default /usr/lib/jvm/java-21-openjdk-amd64)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
: "${EPICS_BIN:?set EPICS_BIN to the folder with the EPICS base tools}"
: "${PVXS_BIN:?set PVXS_BIN to the folder with softIocPVX}"
: "${TOMCAT_HOME:?set TOMCAT_HOME to the Tomcat 9 folder}"

log="${1:?usage: run-integration.sh LOG_FILE TEST_CLASS[,TEST_CLASS...]}"
tests="${2:?usage: run-integration.sh LOG_FILE TEST_CLASS[,TEST_CLASS...]}"

cd "${ROOT}"
ip link set lo up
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
    ./mvnw -B -ntp -o test -P integration -Dtest="${tests}" 2>&1 && rc=0 || rc=$?
    echo "mvn exit ${rc}"
    date -u +%FT%TZ
} > "${log}" 2>&1 || true
