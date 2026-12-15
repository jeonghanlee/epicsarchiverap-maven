#!/bin/bash
# Sourced by run.sh and waveform/run-series.sh: resolves the locations and the tools of one contract run.
# Every value can be set from the environment; an unset tool variable is searched for as written below, and a run stops with one line naming
# the variable to set when nothing is found.
#   REPO              repository root (default: two folders above this file)
#   WORK              folder for run folders, logs and inputs (default: REPO/work/ui-contracts; work/ is not tracked)
#   WAR_SOURCE        folder of built WARs (default: REPO/target); ui-appliance.sh takes the one build it holds, or else the
#                     latest complete build day of the present commit (scripts/select-build.sh)
#   JAVA_HOME         JDK 21 (default: the JDK of the first java in PATH, when it is version 21)
#   T1_SOFTIOC        softIocPVX binary (default: softIocPVX, else softIoc, in PATH)
#   TOMCAT_HOME       Tomcat 9 folder, relative to REPO or absolute (default: the newest REPO/work/*/apache-tomcat-9* folder)
#   PLAYWRIGHT_CORE   playwright-core folder, read by the Node drivers (default: the newest REPO/work/tools/playwright-*/node_modules/playwright-core)
#   CHROME_PATH       Chromium headless shell (default: the newest chrome-headless-shell of ~/.cache/ms-playwright)
# prepare_environment also writes WORK/classpath.txt, the class path of the fixture generator, when it is absent (offline Maven repository).

CONTRACTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${REPO:-$(cd "${CONTRACTS_DIR}/../.." && pwd)}"
WORK="${WORK:-${REPO}/work/ui-contracts}"
WAR_SOURCE="${WAR_SOURCE:-${REPO}/target}"
export REPO

function newest_match {
    local pattern="$1" found=""
    # shellcheck disable=SC2012
    found="$(ls -d ${pattern} 2> /dev/null | sort -V | tail -n 1)"
    printf '%s' "${found}"
    [[ -n "${found}" ]]
}

function need {
    printf 'common.sh: %s\n' "$1" >&2
    return 1
}

function resolve_tools {
    local java_bin="" version=""
    if [[ -z "${JAVA_HOME:-}" ]]; then
        java_bin="$(command -v java)" || need "no java in PATH: set JAVA_HOME to a JDK 21" || return 1
        JAVA_HOME="$(dirname "$(dirname "$(readlink -f "${java_bin}")")")"
    fi
    version="$("${JAVA_HOME}/bin/java" -version 2>&1 | sed -n '1s/.*version "\([0-9]*\).*/\1/p')"
    [[ "${version}" == 21 ]] || need "JAVA_HOME=${JAVA_HOME} is not a JDK 21: set JAVA_HOME" || return 1
    export JAVA_HOME
    if [[ -z "${T1_SOFTIOC:-}" ]]; then
        T1_SOFTIOC="$(command -v softIocPVX || command -v softIoc)" || need "no softIocPVX or softIoc in PATH: set T1_SOFTIOC" || return 1
    fi
    [[ -x "${T1_SOFTIOC}" ]] || need "T1_SOFTIOC=${T1_SOFTIOC} is not executable: set T1_SOFTIOC" || return 1
    export T1_SOFTIOC
    if [[ -z "${TOMCAT_HOME:-}" ]]; then
        TOMCAT_HOME="$(newest_match "${REPO}/work/*/apache-tomcat-9*/")" || need "no Tomcat 9 folder found under ${REPO}/work: set TOMCAT_HOME" || return 1
        TOMCAT_HOME="${TOMCAT_HOME%/}"
    fi
    [[ -d "${TOMCAT_HOME}" || -d "${REPO}/${TOMCAT_HOME}" ]] || need "TOMCAT_HOME=${TOMCAT_HOME} is not a folder: set TOMCAT_HOME" || return 1
    if [[ -z "${PLAYWRIGHT_CORE:-}" ]]; then
        PLAYWRIGHT_CORE="$(newest_match "${REPO}/work/tools/playwright-*/node_modules/playwright-core")" || need "no playwright-core found under ${REPO}/work/tools: set PLAYWRIGHT_CORE" || return 1
    fi
    [[ -d "${PLAYWRIGHT_CORE}" ]] || need "PLAYWRIGHT_CORE=${PLAYWRIGHT_CORE} is not a folder: set PLAYWRIGHT_CORE" || return 1
    export PLAYWRIGHT_CORE
    if [[ -z "${CHROME_PATH:-}" ]]; then
        CHROME_PATH="$(newest_match "${HOME}/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")" || need "no chrome-headless-shell found under ${HOME}/.cache/ms-playwright: set CHROME_PATH" || return 1
    fi
    [[ -x "${CHROME_PATH}" ]] || need "CHROME_PATH=${CHROME_PATH} is not executable: set CHROME_PATH" || return 1
    export CHROME_PATH
    return 0
}

function prepare_class_path {
    mkdir -p "${WORK}" || return 1
    if [[ ! -s "${WORK}/classpath.txt" ]]; then
        (cd "${REPO}" && ./mvnw -B -ntp -o -q dependency:build-classpath "-Dmdep.outputFile=${WORK}/classpath.txt") || {
            need "cannot write ${WORK}/classpath.txt with the offline Maven repository" || return 1
        }
    fi
    GEN_CP="target/test-classes:target/classes:$(< "${WORK}/classpath.txt")"
    export GEN_CP
    return 0
}

function prepare_environment {
    resolve_tools || return 1
    prepare_class_path || return 1
    return 0
}
