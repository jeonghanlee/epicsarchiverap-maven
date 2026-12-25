#!/bin/bash
# Runs Node test files on an unchanged copy of the files a mutation table names and on each mutated copy, and compares
# the cases that failed with those each row names. Run it when one of the test files or its table changes.
# Usage: series-node.bash TABLE OUT [ID...]
# TABLE is a mutation table with paths (the files and folders to copy, relative to the repository) and tests (the test
# files); OUT is a new folder; ID limits the copies (default all).
# Environment: BUILD_MUTANTS, the build-mutants.py of the test-framework skill; node in PATH.
# Output: OUT/ID.tap for the unchanged copy X0 and for each copy, and one line for each on stdout.
# Exit status: 0 every copy failed the cases named for it, 1 one did not or X0 did not pass, 2 a usage error.
set -u
if [[ $# -lt 2 ]]; then sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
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
mkdir -p "${OUT}/tree" || exit 2
while IFS= read -r path; do
    if ! { mkdir -p "${OUT}/tree/$(dirname "${path}")" && cp -R "${REPO}/${path}" "${OUT}/tree/${path}"; }; then series_die "cannot copy ${path}"; fi
done < <(series_field "${TABLE}" paths)
mapfile -t TESTS < <(series_field "${TABLE}" tests)
[[ ${#TESTS[@]} -gt 0 ]] || series_die 'the table names no tests'
series_copies "${OUT}/tree" "${TABLE}" "${OUT}/copies" "$@"

# Runs the test files in one tree and writes the names of the cases that failed: ID TREE
function run_tests {
    local id="$1" tree="$2"
    ( cd "${tree}" && node --test --test-reporter=tap "${TESTS[@]}" ) > "${OUT}/${id}.tap" 2>&1
    sed -n 's/^not ok [0-9]* - //p' "${OUT}/${id}.tap" > "${OUT}/${id}.failed"
}

run_tests X0 "${OUT}/tree"
if [[ -s "${OUT}/X0.failed" ]] || ! grep -q '^ok ' "${OUT}/X0.tap"; then
    printf 'X0 did not pass every case: %s\n' "$(paste -sd '|' "${OUT}/X0.failed")"
    exit 1
fi
printf 'X0 passed: %s cases\n' "$(grep -c '^ok ' "${OUT}/X0.tap")"
status=0; copies=0; as_named=0
for folder in "${OUT}"/copies/*/; do
    id="$(basename "${folder}")"
    copies=$((copies + 1))
    if ! series_same_bytes "${folder}" "${folder}src/$(series_file "${folder}")"; then printf '%s void: the copy does not hold the bytes recorded for it\n' "${id}"; status=1; continue; fi
    run_tests "${id}" "${folder}src"
    if series_judge "${id}" "${folder}" "${OUT}/${id}.failed"; then as_named=$((as_named + 1)); else status=1; fi
done
printf 'series: %s copies, %s failed as named\n' "${copies}" "${as_named}"
exit "${status}"
