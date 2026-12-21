#!/usr/bin/env bash
# Aborts the archive requests of PVs that never connected. One GET /getNeverConnectedPVs lists
# the pending requests; for each request that started at least --older DAYS ago, one GET
# /abortArchivingPV aborts it, and a second read of the list confirms that the PV left it.
# "Aborted <pv>" goes to stdout for each confirmed abort. When the appliance refuses an abort and
# the PV has left the list, "No pending request for <pv>" goes to stdout; when it is still in
# the list the refusal is reported on stderr. The next request is tried in both cases. A request
# without startOfWorkflowEpochSeconds has no known age: it is counted on stderr and not aborted. The script stops at the first abort
# whose outcome is not known. The list drops an appliance that does not answer.
#
# Usage: abortNeverConnectedPVs.bash [--timeout SEC] [--older DAYS] BPL_URL
# Exit status: 0 every selected request aborted and confirmed, 1 a request failed or an abort
#              was refused, 2 invalid arguments, 3 the outcome of an abort is not known.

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
        "usage: $(basename -- "$0") [--timeout SEC] [--older DAYS] BPL_URL" \
        "Abort the archive requests of PVs that never connected." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  --timeout SEC  limit for each request, greater than 0 and at most $ARC_MAX_TIMEOUT (default $ARC_DEFAULT_TIMEOUT)" \
        "  --older DAYS   abort requests that started at least DAYS days ago, a whole number; 0 aborts all (default 7)" \
        "Exit status: 0 every change made and confirmed, 1 a request failed or was refused, 2 invalid arguments, 3 an outcome is not known.")"
    if [[ "${1:-}" == help ]]; then
        printf '%s\n' "$text"
        exit "$ARC_EXIT_OK"
    fi
    printf '%s\n' "$text" >&2
    exit "$ARC_EXIT_USAGE"
}

# Reads the list of pending requests into a file and checks its form.
read_pending() {
    arc_get "$ARC_TIMEOUT" "$1" "$ARC_BPL" getNeverConnectedPVs || return 1
    arc_json_check "$1" 'type == "array" and all(.[]; type == "object" and (.pvName | type == "string" and length > 0))' \
        'an array of pending requests with pvName' || return 1
}

main() {
    local older pv now failures=0 rc undated
    local -a selected=()
    arc_parse_options "--older" "" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 1 )) || usage
    older="${ARC_OPTS[--older]:-7}"
    if [[ ! "$older" =~ ^[0-9]{1,5}$ ]]; then
        arc_error "--older must be a whole number of days from 0 to 99999"
        exit "$ARC_EXIT_USAGE"
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    read_pending "$ARC_TMP/pending.json" || exit "$ARC_EXIT_FAILED"
    now="$(date +%s)"
    mapfile -t selected < <(jq -r --argjson now "$now" --argjson older "$((10#$older))" '.[]
        | select($older == 0 or ((.startOfWorkflowEpochSeconds // "" | tonumber? // null) as $start
            | $start != null and $now - $start >= $older * 86400))
        | .pvName' "$ARC_TMP/pending.json")
    undated="$(jq --argjson older "$((10#$older))" '[.[] | select($older != 0
        and (.startOfWorkflowEpochSeconds // "" | tonumber? // null) == null)] | length' "$ARC_TMP/pending.json")"
    if (( undated > 0 )); then
        arc_error "$undated pending requests have no startOfWorkflowEpochSeconds; their age is not known and they are not aborted"
        failures=1
    fi
    for pv in "${selected[@]}"; do
        arc_change "$ARC_TIMEOUT" "$ARC_TMP/abort.json" "$ARC_BPL" abortArchivingPV "pv=$pv"
        rc=$?
        if (( rc == 1 )); then
            if read_pending "$ARC_TMP/after.json" \
                && jq -e --arg pv "$pv" 'all(.[]; .pvName != $pv)' "$ARC_TMP/after.json" >/dev/null; then
                printf 'No pending request for %s\n' "$pv"
                continue
            fi
            arc_error "not aborted: $pv"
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
        if ! read_pending "$ARC_TMP/after.json" \
            || ! jq -e --arg pv "$pv" 'all(.[]; .pvName != $pv)' "$ARC_TMP/after.json" >/dev/null; then
            arc_error "the abort of $pv is not confirmed by the list of pending requests; stopped"
            exit "$ARC_EXIT_INCOMPLETE"
        fi
        printf 'Aborted %s\n' "$pv"
    done
    exit "$failures"
}

main "$@"
