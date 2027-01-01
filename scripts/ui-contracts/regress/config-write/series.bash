#!/bin/bash
# Runs the system checks of the configuration database on the WARs of a clone of the working tree, which must pass every check,
# and on the WARs of each mutated copy of mutants-system.json, one appliance after the other, and compares the checks that
# failed with those each row names. Run it when run.bash, command.bash, softioc.sh or the table changes.
# Usage: series.bash OUT [ID...]
# OUT is a new folder; ID limits the copies (default all).
# Environment: BUILD_MUTANTS, the build-mutants.py of the test-framework skill; the environment of run.bash; JDK 21 and the
# local Maven repository filled.
# Output: OUT/ID.log for the unchanged clone X0 and for each copy, and one line for each on stdout.
# Exit status: 0 every copy failed the checks named for it, 1 one did not or X0 did not pass, 2 a usage error.
set -u
if [[ $# -lt 1 ]]; then sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
REPO="${REPO:-$(cd "${DRIVER_DIR}/../../../.." && pwd)}"
export REPO
# shellcheck source=scripts/ui-contracts/regress/series-common.bash
source "${DRIVER_DIR}/../series-common.bash"
readonly TABLE="${DRIVER_DIR}/mutants-system.json"
readonly OUT="$1"
shift
[[ ! -e "${OUT}" ]] || series_die "${OUT} exists"
mkdir -p "${OUT}/wars" "${OUT}/runs" || exit 2
TREE="$(series_field "${TABLE}" tree)"
readonly TREE
series_clone "${OUT}/clone" || series_die 'the clone was not made'
series_copies "${OUT}/clone/${TREE}" "${TABLE}" "${OUT}/copies" "$@"

# Builds the WARs of the clone as it stands, runs the checks on them and writes the checks that did not pass; 1 when the build
# fails: ID
function run_checks {
    local id="$1" component
    mkdir -p "${OUT}/wars/${id}" "${OUT}/wars-before/${id}"
    mv "${OUT}"/clone/target/aa-*.war "${OUT}/wars-before/${id}/" 2> /dev/null
    ( cd "${OUT}/clone" && ./mvnw -B -ntp -o package -DskipTests ) > "${OUT}/${id}.build.log" 2>&1 || return 1
    for component in mgmt engine etl retrieval; do
        cp "${OUT}"/clone/target/aa-*-"${component}".war "${OUT}/wars/${id}/" || return 1
    done
    WAR_SOURCE="${OUT}/wars/${id}" bash "${DRIVER_DIR}/run.bash" "${OUT}/runs/${id}" > "${OUT}/${id}.log" 2>&1
    sed -n -e 's/^\[ Failed *\] //p' -e 's/^\[ Incomplete *\] \(.*\)/\1 (Incomplete)/p' "${OUT}/${id}.log" > "${OUT}/${id}.failed"
    grep -q '^VERDICT ' "${OUT}/${id}.log" || printf 'no verdict\n' >> "${OUT}/${id}.failed"
    return 0
}

run_checks X0 || series_die 'the WARs of the unchanged clone were not built'
if ! grep -q '^VERDICT Passed$' "${OUT}/X0.log"; then
    printf 'X0 did not pass every check: %s\n' "$(grep -E '^(checks|VERDICT)' "${OUT}/X0.log" | paste -sd ';' -)"
    exit 1
fi
printf 'X0 passed: %s\n' "$(grep '^checks ' "${OUT}/X0.log")"
status=0; copies=0; as_named=0
for folder in "${OUT}"/copies/*/; do
    id="$(basename "${folder}")"
    file="${TREE}/$(series_file "${folder}")"
    copies=$((copies + 1))
    if ! { cp "${OUT}/clone/${file}" "${OUT}/unchanged-file" && cp "${folder}src/$(series_file "${folder}")" "${OUT}/clone/${file}"; }; then series_die "cannot apply ${id}"; fi
    if ! series_same_bytes "${folder}" "${OUT}/clone/${file}"; then printf '%s void: the clone does not hold the bytes recorded for the copy\n' "${id}"; status=1
    elif ! run_checks "${id}"; then printf '%s void: the copy does not build\n' "${id}"; status=1
    elif series_judge "${id}" "${OUT}/copies/${id}" "${OUT}/${id}.failed"; then as_named=$((as_named + 1))
    else status=1; fi
    cp "${OUT}/unchanged-file" "${OUT}/clone/${file}" || series_die "cannot restore ${file}"
done
printf 'series: %s copies, %s failed as named\n' "${copies}" "${as_named}"
exit "${status}"
