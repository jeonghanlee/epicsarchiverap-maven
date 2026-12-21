#!/usr/bin/env bash
# Removes the fields archived with one PV (HIHI, LOLO and the like), which a policy sets and
# which add a Channel Access connection each. One GET /getPVTypeInfo reads the PVTypeInfo; when
# archiveFields is not empty the script posts the complete PVTypeInfo with an empty
# archiveFields to /putPVTypeInfo with override=true and confirms that the answer and a second
# read equal the document sent. The post replaces the whole PVTypeInfo: a change someone else
# made between the read and the post is overwritten.
# The engine applies the change when the PV is next resumed: pause the PV before this script
# and resume it afterwards. The script does not pause or resume.
# "<pv>: removed <fields>" or "<pv>: no fields archived" goes to stdout.
#
# Usage: removeMetaFields.bash [--timeout SEC] BPL_URL PV
# Exit status: 0 no field archived, or removed and confirmed, 1 a request failed or was refused,
#              2 invalid arguments, 3 the outcome of the change is not known.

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
        "usage: $(basename -- "$0") [--timeout SEC] BPL_URL PV" \
        "Remove the fields archived with PV. Pause the PV before and resume it afterwards." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  PV             one PV name" \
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
    local pv fields rc
    arc_parse_options "" "" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 2 )) || usage
    pv="${ARC_ARGS[1]}"
    if [[ -z "$pv" ]]; then
        arc_error "PV is empty"
        exit "$ARC_EXIT_USAGE"
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    arc_typeinfo_get "$ARC_TIMEOUT" "$ARC_TMP/info.json" "$ARC_BPL" "$pv" || exit "$ARC_EXIT_FAILED"
    fields="$(jq -r '.archiveFields | join(" ")' "$ARC_TMP/info.json")"
    if [[ -z "$fields" ]]; then
        printf '%s: no fields archived\n' "$pv"
        exit "$ARC_EXIT_OK"
    fi
    jq '.archiveFields = []' "$ARC_TMP/info.json" > "$ARC_TMP/proposed.json" || exit "$ARC_EXIT_FAILED"
    arc_typeinfo_put "$ARC_TIMEOUT" "$ARC_BPL" "$pv" "$ARC_TMP/proposed.json"
    rc=$?
    if (( rc == 3 )); then
        exit "$ARC_EXIT_INCOMPLETE"
    fi
    (( rc == 0 )) || exit "$ARC_EXIT_FAILED"
    printf '%s: removed %s\n' "$pv" "$fields"
}

main "$@"
