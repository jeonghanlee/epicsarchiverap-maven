#!/bin/bash
# Runs Maven test classes on a clone of the working tree and on each mutated copy of a mutation table, and compares the
# cases that failed with those each row names. Run it when one of the test classes or its table changes.
# A table with run set to integration builds the WARs of each tree and runs its classes through
# scripts/release-verification/run-integration.sh, in a private network namespace.
# Usage: series-maven.bash TABLE OUT [ID...]
# TABLE is a mutation table with tree (src/main) and tests (the value of -Dtest); a case is named by its class without
# org.epics.archiverappliance, a dot and its method. OUT is a new folder; ID limits the copies (default all).
# Environment: BUILD_MUTANTS, the build-mutants.py of the test-framework skill; JDK 21; the local Maven repository filled,
# because Maven runs offline; for run integration also EPICS_BIN, PVXS_BIN and TOMCAT_HOME, as run-integration.sh names them.
# Output: OUT/ID.log for the unchanged clone X0 and for each copy, and one line for each on stdout.
# Exit status: 0 every copy failed the cases named for it, 1 one did not or X0 did not pass, 2 a usage error.
set -u
if [[ $# -lt 2 ]]; then sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
REPO="${REPO:-$(cd "${DRIVER_DIR}/../../.." && pwd)}"
readonly REPO
# shellcheck source=scripts/ui-contracts/regress/series-common.bash
source "${DRIVER_DIR}/series-common.bash"
TABLE="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
readonly TABLE
readonly OUT="$2"
shift 2
[[ -f "${TABLE}" ]] || series_die "no table ${TABLE}"
[[ ! -e "${OUT}" ]] || series_die "${OUT} exists"
mkdir -p "${OUT}" || exit 2
TREE="$(series_field "${TABLE}" tree)"
TESTS="$(series_field "${TABLE}" tests)"
MODE="$(series_field "${TABLE}" run)"
readonly TREE TESTS MODE
[[ -n "${TREE}" && -n "${TESTS}" ]] || series_die 'the table names no tree or no tests'
series_clone "${OUT}/clone" || series_die 'the clone was not made'
series_copies "${OUT}/clone/${TREE}" "${TABLE}" "${OUT}/copies" "$@"

# Runs the test classes in the clone and writes the names of the cases that failed: ID
function run_tests {
    local id="$1"
    mkdir -p "${OUT}/reports-before/${id}"
    mv "${OUT}"/clone/target/surefire-reports/TEST-*.xml "${OUT}/reports-before/${id}/" 2> /dev/null
    if [[ "${MODE}" == integration ]]; then
        mkdir -p "${OUT}/wars-before/${id}"
        mv "${OUT}"/clone/target/aa-*.war "${OUT}/wars-before/${id}/" 2> /dev/null
        if ( cd "${OUT}/clone" && ./mvnw -B -ntp -o package -DskipTests ) > "${OUT}/${id}.build.log" 2>&1; then
            ( cd "${OUT}/clone" && unshare -rn bash scripts/release-verification/run-integration.sh "${OUT}/${id}.run.log" "${TESTS}" ) > "${OUT}/${id}.log" 2>&1
        fi
    else
        ( cd "${OUT}/clone" && ./mvnw -B -ntp -o test "-Dtest=${TESTS}" ) > "${OUT}/${id}.log" 2>&1
    fi
    perl -0ne '
        while (/<testcase\b([^>]*[^\/])>\s*<(?:failure|error)\b/g) {
            my $attributes = $1;
            my ($name) = $attributes =~ /\bname="([^"]*)"/;
            my ($class) = $attributes =~ /\bclassname="([^"]*)"/;
            $class =~ s/^org\.epics\.archiverappliance\.//;
            print qq{$class.$name\n};
        }
    ' "${OUT}"/clone/target/surefire-reports/TEST-*.xml > "${OUT}/${id}.failed" 2> /dev/null
    grep -c '<testcase ' "${OUT}"/clone/target/surefire-reports/TEST-*.xml 2> /dev/null | awk -F: '{ sum += $NF } END { print sum + 0 }' > "${OUT}/${id}.count"
}

run_tests X0
if [[ -s "${OUT}/X0.failed" || "$(< "${OUT}/X0.count")" == 0 ]]; then
    printf 'X0 did not pass every case: %s cases ran, failed: %s\n' "$(< "${OUT}/X0.count")" "$(paste -sd '|' "${OUT}/X0.failed")"
    exit 1
fi
printf 'X0 passed: %s cases\n' "$(< "${OUT}/X0.count")"
status=0; copies=0; as_named=0
for folder in "${OUT}"/copies/*/; do
    id="$(basename "${folder}")"
    file="${TREE}/$(series_file "${folder}")"
    copies=$((copies + 1))
    if ! { cp "${OUT}/clone/${file}" "${OUT}/unchanged-file" && cp "${folder}src/$(series_file "${folder}")" "${OUT}/clone/${file}"; }; then series_die "cannot apply ${id}"; fi
    if series_same_bytes "${folder}" "${OUT}/clone/${file}"; then
        run_tests "${id}"
        if [[ "$(< "${OUT}/${id}.count")" == 0 ]]; then printf '%s void: no case ran, the copy may not compile\n' "${id}"; status=1
        elif series_judge "${id}" "${folder}" "${OUT}/${id}.failed"; then as_named=$((as_named + 1)); else status=1; fi
    else
        printf '%s void: the clone does not hold the bytes recorded for the copy\n' "${id}"; status=1
    fi
    cp "${OUT}/unchanged-file" "${OUT}/clone/${file}" || series_die "cannot restore ${file}"
done
printf 'series: %s copies, %s failed as named\n' "${copies}" "${as_named}"
exit "${status}"
