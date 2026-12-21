#!/usr/bin/env bash
# Consolidates the data of named PVs into one store and leaves each PV as it found it.
# For each PV: one GET /getPVStatus reads its status; a PV that reads "Being archived" is
# paused with GET /pauseArchivingPV and its status is read again; GET /consolidateDataForPV
# moves its data from the stores before STORE into STORE; a PV that this script paused is
# resumed with GET /resumeArchivingPV and its status is read again. A PV that was already
# paused stays paused. A PV in any other state is refused.
# The appliance runs the consolidation inside the request, so give --timeout the time one PV
# may need. When the outcome of a consolidation is not known the PV is left paused, because the
# consolidation may still run in the appliance, and the script stops.
# "<pv>: consolidated into <store>" goes to stdout, with "; left paused" for a PV that was
# paused before. A refused step is reported on stderr and the next PV is tried.
#
# Usage: consolidateArchivedData.bash [--timeout SEC] BPL_URL STORE (--pv NAME | --file FILE)
# Exit status: 0 every PV consolidated and back in its state, 1 a request failed or a step was
#              refused, 2 invalid arguments or input, 3 the outcome of a step is not known.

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
        "usage: $(basename -- "$0") [--timeout SEC] BPL_URL STORE (--pv NAME | --file FILE)" \
        "Pause, consolidate into STORE and resume each PV; a PV that was paused stays paused." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  STORE          name of the store to consolidate into, for example MTS" \
        "  --pv NAME      one PV name" \
        "  --file FILE    UTF-8 file with one PV name per line; a line starting with # is a comment" \
        "  --timeout SEC  limit for each request, one consolidation included, greater than 0 and at most $ARC_MAX_TIMEOUT (default $ARC_DEFAULT_TIMEOUT)" \
        "Exit status: 0 every change made and confirmed, 1 a request failed or was refused, 2 invalid arguments, 3 an outcome is not known.")"
    if [[ "${1:-}" == help ]]; then
        printf '%s\n' "$text"
        exit "$ARC_EXIT_OK"
    fi
    printf '%s\n' "$text" >&2
    exit "$ARC_EXIT_USAGE"
}

# Handles one PV. Returns 0 when done, 1 when a step failed or was refused and the state of the
# PV is known, 3 when the outcome of a step is not known, 4 when a step was not sent because no
# connection could be made.
consolidate_one() {
    local pv="$1" store="$2" state paused_here=0 rc result=0
    state="$(arc_pv_state "$ARC_TIMEOUT" "$ARC_TMP/status.json" "$ARC_BPL" "$pv")" || return 1
    case "$state" in
        Paused)
            ;;
        "Being archived")
            arc_change "$ARC_TIMEOUT" "$ARC_TMP/pause.json" "$ARC_BPL" pauseArchivingPV "pv=$pv" || return $?
            if ! state="$(arc_pv_state "$ARC_TIMEOUT" "$ARC_TMP/status.json" "$ARC_BPL" "$pv")" || [[ "$state" != Paused ]]; then
                arc_error "the pause of $pv is not confirmed by its status"
                return 3
            fi
            paused_here=1
            ;;
        *)
            arc_error "$pv reads \"$state\"; only a PV that is being archived or paused is consolidated"
            return 1
            ;;
    esac
    arc_change "$ARC_TIMEOUT" "$ARC_TMP/consolidate.json" "$ARC_BPL" consolidateDataForPV "pv=$pv" "storage=$store"
    rc=$?
    if (( rc == 3 )); then
        arc_error "$pv is left paused"
        return 3
    fi
    if (( rc == 4 )); then
        (( paused_here )) && arc_error "$pv is left paused"
        return 4
    fi
    (( rc == 0 )) || result=1
    if (( paused_here )); then
        arc_change "$ARC_TIMEOUT" "$ARC_TMP/resume.json" "$ARC_BPL" resumeArchivingPV "pv=$pv"
        rc=$?
        if (( rc == 1 || rc == 4 )); then
            arc_error "$pv is left paused"
            return "$rc"
        fi
        (( rc == 0 )) || return 3
        if ! state="$(arc_pv_state "$ARC_TIMEOUT" "$ARC_TMP/status.json" "$ARC_BPL" "$pv")" || [[ "$state" == Paused ]]; then
            arc_error "the resume of $pv is not confirmed by its status"
            return 3
        fi
    fi
    (( result == 0 )) || return 1
    if (( paused_here )); then
        printf '%s: consolidated into %s\n' "$pv" "$store"
    else
        printf '%s: consolidated into %s; left paused\n' "$pv" "$store"
    fi
}

main() {
    local store pv failures=0 rc
    arc_parse_options "--pv --file" "" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 2 )) || usage
    store="${ARC_ARGS[1]}"
    if [[ -z "$store" ]]; then
        arc_error "STORE is empty"
        exit "$ARC_EXIT_USAGE"
    fi
    if [[ -n "${ARC_OPTS[--pv]+set}" && -n "${ARC_OPTS[--file]+set}" ]] \
        || [[ -z "${ARC_OPTS[--pv]+set}" && -z "${ARC_OPTS[--file]+set}" ]]; then
        arc_error "give exactly one of --pv and --file"
        exit "$ARC_EXIT_USAGE"
    fi
    if [[ -n "${ARC_OPTS[--pv]+set}" ]]; then
        if [[ -z "${ARC_OPTS[--pv]}" || "${ARC_OPTS[--pv]}" == *[*?,]* ]]; then
            arc_error "--pv takes one PV name without wildcards or commas"
            exit "$ARC_EXIT_USAGE"
        fi
        ARC_NAMES=("${ARC_OPTS[--pv]}")
    else
        arc_read_names "${ARC_OPTS[--file]}" || exit "$ARC_EXIT_USAGE"
        for pv in "${ARC_NAMES[@]}"; do
            if [[ "$pv" == *[*?,]* ]]; then
                arc_error "the file names a PV with a wildcard or a comma: $pv"
                exit "$ARC_EXIT_USAGE"
            fi
        done
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    for pv in "${ARC_NAMES[@]}"; do
        consolidate_one "$pv" "$store"
        rc=$?
        if (( rc == 3 )); then
            arc_error "stopped at $pv"
            exit "$ARC_EXIT_INCOMPLETE"
        fi
        if (( rc == 4 )); then
            arc_error "stopped at $pv"
            exit "$ARC_EXIT_FAILED"
        fi
        if (( rc != 0 )); then
            arc_error "not consolidated: $pv"
            failures=1
        fi
    done
    exit "$failures"
}

main "$@"
