# shellcheck shell=bash disable=SC2034
# SC2034: the constants are used by the scripts that source this file.
# Shared mechanics for the Bash sample clients: argument validation, input reading,
# one HTTP request per call through curl, JSON response checks and diagnostics.
# Source this file from a client script; it defines functions and constants only.

# A second source of this file is a no-op, so the constants stay defined once.
if [[ -n "${ARC_CLIENT_LOADED:-}" ]]; then
    return 0
fi
readonly ARC_CLIENT_LOADED=1

readonly ARC_EXIT_OK=0
readonly ARC_EXIT_FAILED=1
readonly ARC_EXIT_USAGE=2
readonly ARC_EXIT_INCOMPLETE=3
# A change waits up to 30 s for the configuration database before the appliance answers.
readonly ARC_DEFAULT_TIMEOUT=60
readonly ARC_MAX_TIMEOUT=86400
readonly ARC_JSON_TYPE="application/json"

ARC_TMP=""
ARC_HTTP_STATUS=""
ARC_CURL_RC=0
ARC_TIMEOUT="$ARC_DEFAULT_TIMEOUT"
ARC_HELP=0
ARC_BPL=""
ARC_ARGS=()
declare -gA ARC_OPTS=()
ARC_MAIL_FROM=""
ARC_MAIL_URL=""
ARC_MAIL_STARTTLS=""
ARC_MAIL_NETRC=""
ARC_MAIL_TO=()

# jq program that yields true for a stream of exactly one valid mail settings object.
readonly ARC_MAIL_CHECK='
def address: type == "string" and test("\\A[^\\s<>,;\"@]+@[^\\s<>,;\"@]+\\z");
length == 1 and (.[0]
    | type == "object"
    and (.from | address)
    and (.to | type == "array" and length > 0 and all(.[]; address))
    and (.url | type == "string"
        and test("\\Asmtps?://([A-Za-z0-9._-]+|\\[[0-9A-Fa-f:.]+\\])(:[0-9]{1,5})?/?\\z"))
    and (.starttls | . == null or type == "boolean")
    and (.netrc_file | . == null or (type == "string" and length > 0)))'

# Prints one line with its label on stderr, with bytes outside printable ASCII shown as "?".
arc_diagnostic() {
    local LC_ALL=C
    local label="$1" message="$2"
    printf '%s: %s\n' "$label" "${message//[^[:print:]]/?}" >&2
}

arc_error() {
    arc_diagnostic error "$*"
}

arc_warning() {
    arc_diagnostic warning "$*"
}

# Fails unless every external tool the clients use is on PATH.
arc_require_tools() {
    local tool
    for tool in curl jq iconv; do
        if ! command -v "$tool" >/dev/null 2>&1; then
            arc_error "required tool not found: $tool"
            return 1
        fi
    done
}

# Creates a private temporary directory in ARC_TMP, removed when the calling shell exits.
# It installs the EXIT trap, replacing any EXIT trap the caller set before.
arc_make_tmp() {
    ARC_TMP="$(mktemp -d)" || return 1
    trap 'rm -rf -- "$ARC_TMP"' EXIT
}

# Validates an HTTP(S) management base URL ending in /bpl, without credentials,
# query, fragment or whitespace, and prints it without trailing slashes.
arc_bpl_url() {
    local value="$1" stripped port
    local pattern='^https?://([A-Za-z0-9._-]+|\[[0-9A-Fa-f:.]+\])(:([0-9]{1,5}))?(/[^?#[:space:]@]*)?$'
    if [[ ! "$value" =~ $pattern ]]; then
        return 1
    fi
    port="${BASH_REMATCH[3]}"
    if [[ -n "$port" ]] && (( 10#$port < 1 || 10#$port > 65535 )); then
        return 1
    fi
    stripped="$value"
    while [[ "$stripped" == */ ]]; do
        stripped="${stripped%/}"
    done
    [[ "$stripped" == */bpl ]] || return 1
    printf '%s\n' "$stripped"
}

# Validates an HTTP(S) data retrieval base URL, such as the data_retrieval_url of appliances.xml,
# without credentials, query, fragment or whitespace, and prints it without trailing slashes.
arc_retrieval_url() {
    local value="$1" stripped port
    local pattern='^https?://([A-Za-z0-9._-]+|\[[0-9A-Fa-f:.]+\])(:([0-9]{1,5}))?(/[^?#[:space:]@]*)?$'
    if [[ ! "$value" =~ $pattern ]]; then
        return 1
    fi
    port="${BASH_REMATCH[3]}"
    if [[ -n "$port" ]] && (( 10#$port < 1 || 10#$port > 65535 )); then
        return 1
    fi
    stripped="$value"
    while [[ "$stripped" == */ ]]; do
        stripped="${stripped%/}"
    done
    printf '%s\n' "$stripped"
}

# Validates a timeout in seconds: a decimal number greater than 0 and at most 86400.
# Prints nothing; the return status is the result.
arc_timeout() {
    local value="$1"
    [[ "$value" =~ ^([0-9]+(\.[0-9]*)?|\.[0-9]+)$ ]] || return 1
    LC_ALL=C awk -v t="$value" -v max="$ARC_MAX_TIMEOUT" 'BEGIN { exit !(t + 0 > 0 && t + 0 <= max) }'
}

# Reads a UTF-8 CSV file whose first column names a PV. Surrounding whitespace is
# removed, blank lines are skipped, and a row whose first column is empty is
# rejected. Fills ARC_NAMES with the names and ARC_ROWS with the trimmed rows.
arc_read_rows() {
    local file="$1" content line row name number=0
    ARC_NAMES=()
    ARC_ROWS=()
    if [[ -d "$file" || ! -r "$file" ]]; then
        arc_error "cannot read PV file: $file"
        return 1
    fi
    # The file is read once, so a pipe or process substitution works as input.
    if ! content="$(iconv -f UTF-8 -t UTF-8 < "$file" 2>/dev/null && printf x)"; then
        arc_error "PV file is not valid UTF-8: $file"
        return 1
    fi
    content="${content%x}"
    while IFS= read -r line || [[ -n "$line" ]]; do
        number=$((number + 1))
        line="${line%$'\r'}"
        row="$(arc_trim "$line")"
        [[ -n "$row" ]] || continue
        name="$(arc_trim "${row%%,*}")"
        if [[ -z "$name" ]]; then
            arc_error "line $number: the first column is empty"
            return 1
        fi
        ARC_NAMES+=("$name")
        ARC_ROWS+=("$row")
    done <<< "$content"
}

# Prints the argument without leading and trailing whitespace.
arc_trim() {
    local text="$1"
    text="${text#"${text%%[![:space:]]*}"}"
    text="${text%"${text##*[![:space:]]}"}"
    printf '%s' "$text"
}

# Performs one HTTP request and stores the body in a file. Requires HTTP 200.
# Usage: arc_request <timeout> <outfile> <url> [curl arguments...]
# curl's own message goes to <outfile>.err, so place <outfile> under ARC_TMP.
# Redirects are not followed; a transport error, timeout, truncated body or other
# status is reported on stderr and returns 1. curl configuration files are ignored.
# URL globbing is disabled, preserving the supplied path and one request per call.
arc_request() {
    local timeout="$1" outfile="$2" url="$3" status rc
    shift 3
    ARC_HTTP_STATUS=""
    status="$(curl -q --globoff --silent --show-error --proto '=http,https' --max-time "$timeout" \
        --header "Accept: $ARC_JSON_TYPE" --output "$outfile" --write-out '%{http_code}' \
        "$@" -- "$url" 2>"$outfile.err")"
    rc=$?
    ARC_CURL_RC=$rc
    if (( rc == 28 )); then
        arc_error "request timed out after $timeout seconds"
        return 1
    fi
    if (( rc != 0 )); then
        arc_error "request failed: $(head -n 1 "$outfile.err")"
        return 1
    fi
    ARC_HTTP_STATUS="$status"
    if [[ "$status" != "200" ]]; then
        arc_error "HTTP $status; expected 200"
        return 1
    fi
}

# GET <action> with URL-encoded query parameters given as name=value arguments.
# Usage: arc_get <timeout> <outfile> <base> <action> [name=value...]
arc_get() {
    local timeout="$1" outfile="$2" base="$3" action="$4" pair
    local -a args=(--get)
    shift 4
    for pair in "$@"; do
        args+=(--data-urlencode "$pair")
    done
    arc_request "$timeout" "$outfile" "$base/$action" "${args[@]}"
}

# POST a JSON document from a file to <action> with Content-Type exactly application/json.
# Query parameters given as name=value arguments are added to the URL, each value URL-encoded.
# Usage: arc_post_json <timeout> <outfile> <base> <action> <jsonfile> [name=value...]
arc_post_json() {
    local timeout="$1" outfile="$2" base="$3" action="$4" jsonfile="$5" pair encoded query=""
    shift 5
    for pair in "$@"; do
        encoded="$(jq -rn --arg value "${pair#*=}" '$value | @uri')" || return 1
        query+="${query:+&}${pair%%=*}=$encoded"
    done
    arc_request "$timeout" "$outfile" "$base/$action${query:+?$query}" \
        --header "Content-Type: $ARC_JSON_TYPE" --data-binary "@$jsonfile"
}

# Classifies a change request that arc_request failed, from the HTTP status and the exit status
# of curl. Returns 1 for HTTP 400, 404 and 500, the answers the appliance gives when it refuses.
# Returns 3 for any other HTTP status, which a proxy or a gateway may have given while the
# appliance acted, and for a request that was sent and not answered. Returns 4 when curl could
# not resolve or reach the host (5, 6, 7): the request was not sent.
arc_unanswered() {
    case "$ARC_HTTP_STATUS" in
        400|404|500)
            return 1
            ;;
        "")
            ;;
        *)
            arc_error "$1 answered HTTP $ARC_HTTP_STATUS, which is not a refusal of the appliance; its outcome is not known"
            return 3
            ;;
    esac
    case "$ARC_CURL_RC" in
        5|6|7)
            arc_error "$1 was not sent: no connection to the appliance"
            return 4
            ;;
    esac
    arc_error "$1 was not answered; its outcome is not known"
    return 3
}

# Sends one change request with GET and reads its answer.
# Usage: arc_change <timeout> <outfile> <base> <action> [name=value...]
# Returns 0 when the answer is one JSON object whose "status" is "ok", or whose "saved" is "no":
# that change is in effect and not in the configuration database yet, which stderr says with the
# text of the appliance. Returns 1 when the
# appliance refused the change: HTTP 400, 404 or 500, a "validation" text or another
# "status"; the reason goes to stderr. Returns 3 when the outcome is not known: a request that
# was sent and not answered (a timeout or a broken connection), or an HTTP 200 answer that says
# neither. Returns 4 when the request was not sent because no connection could be made: nothing
# changed, and the caller stops.
arc_change() {
    local outfile="$2" action="$4" kind
    if ! arc_get "$@"; then
        arc_unanswered "$action"
        return $?
    fi
    kind="$(jq -r -s 'if length != 1 or (.[0] | type) != "object" then "unknown"
        elif .[0].status == "ok" then "ok"
        elif .[0].saved == "no" then "unsaved: \(.[0].validation)"
        elif (.[0].validation | type) == "string" then "refused: " + .[0].validation
        elif (.[0].status | type) == "string" then "refused: status " + .[0].status
        else "unknown" end' "$outfile" 2>/dev/null)" || kind=unknown
    case "$kind" in
        ok)
            return 0
            ;;
        unsaved:*)
            arc_warning "$action: ${kind#unsaved: }"
            return 0
            ;;
        refused:*)
            arc_error "$action $kind"
            return 1
            ;;
    esac
    arc_error "$action answered HTTP 200 without a status; its outcome is not known"
    return 3
}

# Prints the status that getPVStatus reports for one PV name without wildcards.
# Usage: arc_pv_state <timeout> <outfile> <base> <pv>
arc_pv_state() {
    local timeout="$1" outfile="$2" base="$3" pv="$4"
    arc_get "$timeout" "$outfile" "$base" getPVStatus "pv=$pv" || return 1
    arc_json_check "$outfile" \
        'type == "array" and length == 1 and (.[0] | type == "object" and (.status | type == "string"))' \
        'a status array with one object' || return 1
    jq -r '.[0].status' "$outfile"
}

# Reads the PVTypeInfo of one PV into a file.
# Usage: arc_typeinfo_get <timeout> <outfile> <base> <pv>
arc_typeinfo_get() {
    local timeout="$1" outfile="$2" base="$3" pv="$4"
    arc_get "$timeout" "$outfile" "$base" getPVTypeInfo "pv=$pv" || return 1
    arc_json_check "$outfile" \
        'type == "object" and (.pvName | type == "string") and (.dataStores | type == "array" and all(.[]; type == "string")) and (.archiveFields | type == "array" and all(.[]; type == "string"))' \
        'a PVTypeInfo object with pvName, dataStores and archiveFields' || return 1
}

# Succeeds when two files each hold exactly one JSON value and the two values are equal.
arc_same_json() {
    jq -e -n --slurpfile a "$1" --slurpfile b "$2" \
        '($a | length) == 1 and ($b | length) == 1 and $a[0] == $b[0]' >/dev/null 2>&1
}

# Posts a complete PVTypeInfo with override=true and confirms it: the answer and a second read
# must both equal the document sent, so that only the fields the caller changed differ from
# the document it read. HTTP 503 is the answer to a change that is in effect and not in the
# configuration database yet: the second read alone confirms it, and stderr says so. A change made by someone else between the read and the post is overwritten.
# Usage: arc_typeinfo_put <timeout> <base> <pv> <jsonfile>
# The work files are written beside <jsonfile>. Returns 0 when stored and confirmed, 1 when the
# appliance refused with HTTP 400, 404 or 500, 3 when the outcome is not known,
# 4 when the post was not sent because no connection could be made.
arc_typeinfo_put() {
    local timeout="$1" base="$2" pv="$3" jsonfile="$4" unsaved=0
    if ! arc_post_json "$timeout" "$jsonfile.answer" "$base" putPVTypeInfo "$jsonfile" "pv=$pv" override=true 2>"$jsonfile.err"; then
        if [[ "$ARC_HTTP_STATUS" != 503 ]]; then
            cat "$jsonfile.err" >&2
            arc_unanswered putPVTypeInfo
            return $?
        fi
        unsaved=1
    elif ! arc_same_json "$jsonfile" "$jsonfile.answer"; then
        arc_error "the answer of putPVTypeInfo differs from the document sent; its outcome is not known"
        return 3
    fi
    if ! arc_get "$timeout" "$jsonfile.readback" "$base" getPVTypeInfo "pv=$pv" \
        || ! arc_same_json "$jsonfile" "$jsonfile.readback"; then
        arc_error "the PVTypeInfo read back differs from the document sent; its outcome is not known"
        return 3
    fi
    if (( unsaved )); then
        arc_warning "putPVTypeInfo: the change of $pv is in effect, but it is not in the configuration database yet"
    fi
}

# Reads PV names from a file, one per line; a line that starts with "#" is a comment.
# Fills ARC_NAMES. Returns 1 for an unreadable file or one without a name.
arc_read_names() {
    local name
    local -a kept=()
    arc_read_rows "$1" || return 1
    for name in "${ARC_NAMES[@]}"; do
        [[ "$name" == '#'* ]] || kept+=("$name")
    done
    if (( ${#kept[@]} == 0 )); then
        arc_error "no PV name in file: $1"
        return 1
    fi
    ARC_NAMES=("${kept[@]}")
}

# Parses the options every change script takes and leaves the other arguments in ARC_ARGS.
# --timeout SEC sets ARC_TIMEOUT; -h and --help set ARC_HELP=1. An option named in
# <value-options> (space separated) takes a value, one named in <flag-options> takes none;
# both are stored in the associative array ARC_OPTS under the option name. An option given
# twice is an error.
# Usage: arc_parse_options "<value-options>" "<flag-options>" "$@"
arc_parse_options() {
    local with_value=" $1 " flags=" $2 " timeout_given=0
    shift 2
    ARC_TIMEOUT="$ARC_DEFAULT_TIMEOUT"
    ARC_HELP=0
    ARC_ARGS=()
    ARC_OPTS=()
    while (( $# > 0 )); do
        case "$1" in
            -h|--help)
                ARC_HELP=1
                return 0
                ;;
            --)
                shift
                ARC_ARGS+=("$@")
                return 0
                ;;
            --timeout)
                (( $# >= 2 )) || { arc_error "option --timeout needs a value"; return 1; }
                (( ! timeout_given )) || { arc_error "option --timeout is given twice"; return 1; }
                timeout_given=1
                ARC_TIMEOUT="$2"
                shift 2
                ;;
            -*)
                if [[ -n "${ARC_OPTS[$1]+set}" ]]; then
                    arc_error "option $1 is given twice"
                    return 1
                fi
                if [[ "$with_value" == *" $1 "* ]]; then
                    (( $# >= 2 )) || { arc_error "option $1 needs a value"; return 1; }
                    ARC_OPTS["$1"]="$2"
                    shift 2
                elif [[ "$flags" == *" $1 "* ]]; then
                    ARC_OPTS["$1"]=1
                    shift
                else
                    arc_error "unknown option: $1"
                    return 1
                fi
                ;;
            *)
                ARC_ARGS+=("$1")
                shift
                ;;
        esac
    done
}

# Checks the tools, the BPL URL and the timeout a change script was given, and creates ARC_TMP.
# Stores the validated URL in ARC_BPL. Returns 2 for invalid input and 1 when no
# temporary directory can be made.
arc_prepare() {
    arc_require_tools || return "$ARC_EXIT_USAGE"
    if ! ARC_BPL="$(arc_bpl_url "$1")"; then
        arc_error "BPL URL must be an http or https URL ending in /bpl, without credentials, query or fragment"
        return "$ARC_EXIT_USAGE"
    fi
    if ! arc_timeout "$ARC_TIMEOUT"; then
        arc_error "timeout must be greater than 0 and at most $ARC_MAX_TIMEOUT seconds"
        return "$ARC_EXIT_USAGE"
    fi
    arc_make_tmp || return "$ARC_EXIT_FAILED"
}

# Succeeds when the file holds exactly one JSON value for which the jq filter yields true.
# Usage: arc_json_check <file> <jq filter> <description>
arc_json_check() {
    local file="$1" filter="$2" what="$3"
    if ! jq -e -s "length == 1 and (.[0] | $filter)" "$file" >/dev/null 2>&1; then
        arc_error "invalid or unexpected response: expected $what"
        return 1
    fi
}

# Writes the names given as arguments as a JSON array of strings to a file.
arc_json_names() {
    local outfile="$1"
    shift
    if (( $# == 0 )); then
        printf '[]\n' > "$outfile"
        return
    fi
    printf '%s\0' "$@" | jq -R -s 'split("\u0000") | .[:-1]' > "$outfile"
}

# Sorts lines from stdin in byte order, as Python's sorted() orders str values.
arc_sort() {
    LC_ALL=C sort
}

# Reads the mail settings of a --mail FILE into ARC_MAIL_FROM, ARC_MAIL_TO, ARC_MAIL_URL,
# ARC_MAIL_STARTTLS and ARC_MAIL_NETRC. FILE holds one JSON object: "from", one address; "to",
# an array of at least one address; "url", smtp://host[:port] or smtps://host[:port];
# "starttls", an optional boolean that requires TLS on the connection; "netrc_file", the
# optional path of a netrc file with the SMTP login, which only its owner may read.
# An unreadable or invalid FILE or netrc file is reported on stderr and returns 1.
arc_mail_config() {
    local file="$1" listing
    if [[ -d "$file" || ! -r "$file" ]]; then
        arc_error "cannot read mail file: $file"
        return 1
    fi
    if ! jq -e -s "$ARC_MAIL_CHECK" "$file" >/dev/null 2>&1; then
        arc_error "mail file must hold one JSON object with from, to and url, and optionally starttls and netrc_file: $file"
        return 1
    fi
    ARC_MAIL_FROM="$(jq -r '.from' "$file")"
    ARC_MAIL_URL="$(jq -r '.url' "$file")"
    ARC_MAIL_STARTTLS="$(jq -r '.starttls // false' "$file")"
    ARC_MAIL_NETRC="$(jq -r '.netrc_file // ""' "$file")"
    mapfile -t ARC_MAIL_TO < <(jq -r '.to[]' "$file")
    if [[ -z "$ARC_MAIL_NETRC" ]]; then
        return 0
    fi
    if [[ ! -f "$ARC_MAIL_NETRC" || ! -r "$ARC_MAIL_NETRC" ]]; then
        arc_error "cannot read netrc file: $ARC_MAIL_NETRC"
        return 1
    fi
    # Characters 4 to 9 of the long listing are the permissions of the group and of others.
    if ! listing="$(ls -ldL -- "$ARC_MAIL_NETRC")" || [[ "${listing:4:6}" != "------" ]]; then
        arc_error "netrc file must be accessible by its owner only: $ARC_MAIL_NETRC"
        return 1
    fi
}

# Mails a text file to every address of ARC_MAIL_TO with one curl call to ARC_MAIL_URL.
# The first line of the text is the subject, with bytes outside printable ASCII shown as "?",
# and the whole text is the body, as plain UTF-8 text. The To header names every recipient.
# The login comes from ARC_MAIL_NETRC when it is set, so it appears on no command line.
# The transfer is limited to <timeout> seconds. A transport error, a refusal by the server or a
# timeout is reported on stderr and returns 1. curl configuration files are ignored.
# The work files are written under ARC_TMP.
# Usage: arc_mail_send <timeout> <textfile>
arc_mail_send() {
    local LC_ALL=C
    local timeout="$1" textfile="$2" subject="" recipients address rc
    local -a args=()
    IFS= read -r subject < "$textfile"
    subject="${subject//[^[:print:]]/?}"
    printf -v recipients '%s, ' "${ARC_MAIL_TO[@]}"
    recipients="${recipients%, }"
    for address in "${ARC_MAIL_TO[@]}"; do
        args+=(--mail-rcpt "$address")
    done
    if [[ "$ARC_MAIL_STARTTLS" == true ]]; then
        args+=(--ssl-reqd)
    fi
    if [[ -n "$ARC_MAIL_NETRC" ]]; then
        args+=(--netrc-file "$ARC_MAIL_NETRC")
    fi
    {
        printf '%s\n' "From: $ARC_MAIL_FROM" "To: $recipients" "Subject: $subject" "Date: $(date -R)" \
            "MIME-Version: 1.0" "Content-Type: text/plain; charset=UTF-8" "Content-Transfer-Encoding: 8bit" ""
        cat -- "$textfile"
    } | awk '{ sub(/\r$/, ""); printf "%s\r\n", $0 }' > "$ARC_TMP/mail.eml"
    curl -q --silent --show-error --proto '=smtp,smtps' --max-time "$timeout" \
        --mail-from "$ARC_MAIL_FROM" "${args[@]}" --upload-file "$ARC_TMP/mail.eml" \
        -- "$ARC_MAIL_URL" >/dev/null 2>"$ARC_TMP/mail.err"
    rc=$?
    if (( rc == 28 )); then
        arc_error "mail timed out after $timeout seconds"
        return 1
    fi
    if (( rc != 0 )); then
        arc_error "mail failed: $(head -n 1 "$ARC_TMP/mail.err")"
        return 1
    fi
}

# Prints an alert text file on stdout and mails it when arc_mail_config has read a mail file.
# Returns 1 when the mail could not be sent; the text is printed in either case.
# Usage: arc_alert <timeout> <textfile>
arc_alert() {
    local timeout="$1" textfile="$2"
    cat -- "$textfile"
    if [[ -z "$ARC_MAIL_URL" ]]; then
        return 0
    fi
    arc_mail_send "$timeout" "$textfile"
}
