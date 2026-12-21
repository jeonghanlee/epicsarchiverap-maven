#!/usr/bin/env bash
# Consolidates the data of every paused PV into one store. One GET /getPausedPVsReport lists
# the paused PVs; for each, one GET /consolidateDataForPV moves its data from the stores before
# STORE into STORE. The PVs stay paused. The appliance runs the consolidation inside the
# request, so give --timeout the time one PV may need; a consolidation whose request timed out
# goes on in the appliance.
# "Consolidated <pv> into <store>" goes to stdout for each PV the appliance reports as done.
# A PV the appliance refuses is reported on stderr and the next one is tried. The script stops
# at the first consolidation whose outcome is not known. The report drops an appliance that
# does not answer.
#
# Usage: consolidatePausedPVs.bash [--timeout SEC] BPL_URL STORE
# Exit status: 0 every paused PV consolidated, 1 a request failed or a consolidation was
#              refused, 2 invalid arguments, 3 the outcome of a consolidation is not known.

set -o nounset -o pipefail

SCRIPT_DIR="$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")"
# shellcheck source=archiverClient.bash
if ! source "$SCRIPT_DIR/archiverClient.bash"; then
    printf 'error: cannot load %s\n' "$SCRIPT_DIR/archiverClient.bash" >&2
    exit 1
fi

# Prints the usage text; with "help" on stdout and exit 0, otherwise on stderr and exit 2.
usage() {
    local text
    text="$(printf '%s\n' \
        "usage: $(basename -- "$0") [--timeout SEC] BPL_URL STORE" \
        "Consolidate the data of every paused PV into STORE; the PVs stay paused." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  STORE          name of the store to consolidate into, for example MTS" \
        "  --timeout SEC  limit for each request, one consolidation included, greater than 0 and at most $ARC_MAX_TIMEOUT (default $ARC_DEFAULT_TIMEOUT)" \
        "Exit status: 0 every change made and confirmed, 1 a request failed or was refused, 2 invalid arguments, 3 an outcome is not known.")"
    if [[ "${1:-}" == help ]]; then
        printf '%s\n' "$text"
        exit "$ARC_EXIT_OK"
    fi
    printf '%s\n' "$text" >&2
    exit "$ARC_EXIT_USAGE"
}

main() {
    local store pv failures=0 rc
    local -a paused=()
    arc_parse_options "" "" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 2 )) || usage
    store="${ARC_ARGS[1]}"
    if [[ -z "$store" ]]; then
        arc_error "STORE is empty"
        exit "$ARC_EXIT_USAGE"
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    arc_get "$ARC_TIMEOUT" "$ARC_TMP/paused.json" "$ARC_BPL" getPausedPVsReport || exit "$ARC_EXIT_FAILED"
    arc_json_check "$ARC_TMP/paused.json" \
        'type == "array" and all(.[]; type == "object" and (.pvName | type == "string" and length > 0))' \
        'a paused PV report array of objects with pvName' || exit "$ARC_EXIT_FAILED"
    mapfile -t paused < <(jq -r '.[].pvName' "$ARC_TMP/paused.json")
    for pv in "${paused[@]}"; do
        arc_change "$ARC_TIMEOUT" "$ARC_TMP/consolidate.json" "$ARC_BPL" consolidateDataForPV "pv=$pv" "storage=$store"
        rc=$?
        if (( rc == 1 )); then
            arc_error "not consolidated: $pv"
            failures=1
            continue
        fi
        if (( rc == 4 )); then
            arc_error "stopped at $pv"
            exit "$ARC_EXIT_FAILED"
        fi
        if (( rc != 0 )); then
            arc_error "stopped at $pv"
            exit "$ARC_EXIT_INCOMPLETE"
        fi
        printf 'Consolidated %s into %s\n' "$pv" "$store"
    done
    exit "$failures"
}

main "$@"
