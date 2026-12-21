#!/usr/bin/env bash
# Replaces a text in the data store URLs of named PVs, or prints them. For each PV, one GET
# /getPVTypeInfo reads its PVTypeInfo. Without --old and --new the script prints the entries of
# dataStores and changes nothing. With them it replaces every occurrence of OLD by NEW in every
# entry; with --dry-run it prints the proposed entries and posts nothing; otherwise it posts
# the complete PVTypeInfo to /putPVTypeInfo with override=true and confirms that the answer and
# a second read equal the document sent. A PV whose entries do not hold OLD is left alone.
# The post replaces the whole PVTypeInfo: a change someone else made between the read and the
# post is overwritten. The stored data is not moved; the new URL must name where it is.
# "<pv>: <entry>" goes to stdout for each entry. A PV the appliance refuses is reported on
# stderr and the next one is tried. The script stops at the first post whose outcome is not known.
#
# Usage: changeArchiveStore.bash [--timeout SEC] [--dry-run] [--old OLD --new NEW] BPL_URL (--pv NAME | --file FILE)
# Exit status: 0 every PV printed, or changed and confirmed, 1 a request failed or was refused,
#              2 invalid arguments or input, 3 the outcome of a change is not known.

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
        "usage: $(basename -- "$0") [--timeout SEC] [--dry-run] [--old OLD --new NEW] BPL_URL (--pv NAME | --file FILE)" \
        "Print the data store URLs of each PV, or replace OLD by NEW in them." \
        "  BPL_URL        management BPL base URL, for example http://localhost:17665/mgmt/bpl" \
        "  --pv NAME      one PV name" \
        "  --file FILE    UTF-8 file with one PV name per line; a line starting with # is a comment" \
        "  --old OLD      text to replace in every data store URL; needs --new" \
        "  --new NEW      replacement text; needs --old" \
        "  --dry-run      print the proposed URLs and change nothing" \
        "  --timeout SEC  limit for each request, greater than 0 and at most $ARC_MAX_TIMEOUT (default $ARC_DEFAULT_TIMEOUT)" \
        "Exit status: 0 every change made and confirmed, 1 a request failed or was refused, 2 invalid arguments, 3 an outcome is not known.")"
    if [[ "${1:-}" == help ]]; then
        printf '%s\n' "$text"
        exit "$ARC_EXIT_OK"
    fi
    printf '%s\n' "$text" >&2
    exit "$ARC_EXIT_USAGE"
}

# Handles one PV. Returns 0 when printed or changed, 1 when a request failed or was refused,
# 3 when the outcome of the post is not known, 4 when the post was not sent.
change_one() {
    local pv="$1" replace="$2" old="$3" new="$4" dry_run="$5"
    arc_typeinfo_get "$ARC_TIMEOUT" "$ARC_TMP/info.json" "$ARC_BPL" "$pv" || return 1
    if (( ! replace )); then
        jq -r --arg pv "$pv" '.dataStores[] | $pv + ": " + .' "$ARC_TMP/info.json"
        return 0
    fi
    jq --arg old "$old" --arg new "$new" '.dataStores |= map(split($old) | join($new))' \
        "$ARC_TMP/info.json" > "$ARC_TMP/proposed.json" || return 1
    if arc_same_json "$ARC_TMP/info.json" "$ARC_TMP/proposed.json"; then
        printf '%s: unchanged\n' "$pv"
        return 0
    fi
    if (( ! dry_run )); then
        arc_typeinfo_put "$ARC_TIMEOUT" "$ARC_BPL" "$pv" "$ARC_TMP/proposed.json" || return $?
    fi
    jq -r --arg pv "$pv" '.dataStores[] | $pv + ": " + .' "$ARC_TMP/proposed.json"
}

main() {
    local pv failures=0 rc replace=0 old="" new="" dry_run=0
    arc_parse_options "--pv --file --old --new" "--dry-run" "$@" || usage
    (( ARC_HELP )) && usage help
    (( ${#ARC_ARGS[@]} == 1 )) || usage
    if [[ -n "${ARC_OPTS[--old]+set}" || -n "${ARC_OPTS[--new]+set}" ]]; then
        if [[ -z "${ARC_OPTS[--old]+set}" || -z "${ARC_OPTS[--new]+set}" || -z "${ARC_OPTS[--old]}" ]]; then
            arc_error "give both --old and --new, and --old must not be empty"
            exit "$ARC_EXIT_USAGE"
        fi
        replace=1
        old="${ARC_OPTS[--old]}"
        new="${ARC_OPTS[--new]}"
    fi
    [[ -n "${ARC_OPTS[--dry-run]+set}" ]] && dry_run=1
    if (( dry_run && ! replace )); then
        arc_error "--dry-run needs --old and --new"
        exit "$ARC_EXIT_USAGE"
    fi
    if [[ -n "${ARC_OPTS[--pv]+set}" && -n "${ARC_OPTS[--file]+set}" ]] \
        || [[ -z "${ARC_OPTS[--pv]+set}" && -z "${ARC_OPTS[--file]+set}" ]]; then
        arc_error "give exactly one of --pv and --file"
        exit "$ARC_EXIT_USAGE"
    fi
    if [[ -n "${ARC_OPTS[--pv]+set}" ]]; then
        if [[ -z "${ARC_OPTS[--pv]}" ]]; then
            arc_error "--pv takes one PV name"
            exit "$ARC_EXIT_USAGE"
        fi
        ARC_NAMES=("${ARC_OPTS[--pv]}")
    else
        arc_read_names "${ARC_OPTS[--file]}" || exit "$ARC_EXIT_USAGE"
    fi
    arc_prepare "${ARC_ARGS[0]}" || exit $?

    for pv in "${ARC_NAMES[@]}"; do
        change_one "$pv" "$replace" "$old" "$new" "$dry_run"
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
            arc_error "not changed: $pv"
            failures=1
        fi
    done
    exit "$failures"
}

main "$@"
