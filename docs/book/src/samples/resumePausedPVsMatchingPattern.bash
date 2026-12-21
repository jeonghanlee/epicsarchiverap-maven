#!/usr/bin/env bash
# Resumes the paused PVs whose names match a pattern. One GET /getPVStatus with the pattern
# lists the matching PVs; for each one that reads "Paused", one GET /resumeArchivingPV resumes
# it, and a second read of its status confirms that it no longer reads "Paused".
# "Resumed <pv>" goes to stdout for each confirmed resume. A PV the appliance refuses to resume
# is reported on stderr and the next one is tried. The script stops at the first resume whose
# outcome is not known.
#
# Usage: resumePausedPVsMatchingPattern.bash [--timeout SEC] BPL_URL PATTERN
# Exit status: 0 every matching paused PV resumed and confirmed, 1 a request failed or a resume
#              was refused, 2 invalid arguments, 3 the outcome of a resume is not known.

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
        "usage: $(basename -- "$0") [--timeout SEC] BPL_URL PATTERN" \
        "Resume the paused PVs whose names match PATTERN." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  PATTERN        PV name pattern with * and ?, for example ROOM:*" \
        "  --timeout SEC  limit for each request, greater than 0 and at most $ARC_MAX_TIMEOUT (default $ARC_DEFAULT_TIMEOUT)" \
        "Exit status: 0 every change made and confirmed, 1 a request failed or was refused, 2 invalid arguments, 3 an outcome is not known.")"
    if [[ "${1:-}" == help ]]; then
        printf '%s\n' "$text"
        exit "$ARC_EXIT_OK"
    fi
    printf '%s\n' "$text" >&2
    exit "$ARC_EXIT_USAGE"
}

main() {
    local pattern pv state failures=0 rc
    local -a paused=()
    arc_parse_options "" "" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 2 )) || usage
    pattern="${ARC_ARGS[1]}"
    if [[ -z "$pattern" ]]; then
        arc_error "PATTERN is empty"
        exit "$ARC_EXIT_USAGE"
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    arc_get "$ARC_TIMEOUT" "$ARC_TMP/status.json" "$ARC_BPL" getPVStatus "pv=$pattern" || exit "$ARC_EXIT_FAILED"
    arc_json_check "$ARC_TMP/status.json" \
        'type == "array" and all(.[]; type == "object" and (.pvName | type == "string" and length > 0) and (.status | type == "string"))' \
        'a status array of objects with pvName and status' || exit "$ARC_EXIT_FAILED"
    mapfile -t paused < <(jq -r '.[] | select(.status == "Paused") | .pvName' "$ARC_TMP/status.json")
    for pv in "${paused[@]}"; do
        arc_change "$ARC_TIMEOUT" "$ARC_TMP/resume.json" "$ARC_BPL" resumeArchivingPV "pv=$pv"
        rc=$?
        if (( rc == 1 )); then
            arc_error "not resumed: $pv"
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
        if ! state="$(arc_pv_state "$ARC_TIMEOUT" "$ARC_TMP/after.json" "$ARC_BPL" "$pv")" || [[ "$state" == Paused ]]; then
            arc_error "the resume of $pv is not confirmed by its status; stopped"
            exit "$ARC_EXIT_INCOMPLETE"
        fi
        printf 'Resumed %s\n' "$pv"
    done
    exit "$failures"
}

main "$@"
