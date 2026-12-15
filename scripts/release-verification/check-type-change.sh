#!/usr/bin/env bash
# Checks the type, the unit and the precision that the appliance stores for SR:BPM:03:Y around changeTypeForPV, inside a private network
# namespace. softIocPVX serves the record as a scalar double (calc, unit mm, precision 3) and one local appliance archives it; the IOC
# restarts with RECORD_CHANGE=Types (the same name as a longin, unit mm, no precision), and the type of the PV becomes DBR_SCALAR_INT
# between pauseArchivingPV and resumeArchivingPV. getPVTypeInfo is read before the restart and after the first event that follows the
# resume; when EVENT_TIMEOUT seconds pass without one, it is read as it is then and the summary carries a NOTE. The WARs must already be
# built in target/ by "./mvnw package"; when target holds several builds, scripts/select-build.sh chooses that of the present commit, and
# its four WARs are copied into OUTPUT_DIR/wars, the folder the appliance starts from. The summary names the build.
# Usage:  unshare -rn bash scripts/release-verification/check-type-change.sh
# Environment (required): PVXS_BIN     folder with softIocPVX
#                         TOMCAT_HOME  Tomcat 9 folder
#                         OUTPUT_DIR   folder to create; it receives the records of the run and the appliance run folder
# Environment (optional): JAVA_HOME    JDK 21 folder (default /usr/lib/jvm/java-21-openjdk-amd64)
#                         IOC_DIR      folder with st.cmd and its databases (default src/resources/test)
# Exit status: 0 every check passed, 1 a check failed, 2 the run did not reach every check, 130 or 143 after SIGINT or SIGTERM.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
readonly ROOT
readonly PV="SR:BPM:03:Y"
readonly NEW_TYPE="DBR_SCALAR_INT"
readonly EXPECTED_BEFORE="DBR_SCALAR_DOUBLE mm 3"
readonly EXPECTED_CHANGE="200 ok ${NEW_TYPE}"
readonly EXPECTED_AFTER="${NEW_TYPE} mm"
readonly EXPECTED_PRECISION="0"
readonly PORT_BASE=17665
readonly LOOPBACK_ADDRESS="127.0.0.1"
readonly MGMT_URL="http://${LOOPBACK_ADDRESS}:${PORT_BASE}/mgmt/bpl"
readonly IOC_READY_LINE="iocRun: All initialization complete"
readonly IOC_START_TIMEOUT=30
readonly ARCHIVE_TIMEOUT=180
readonly EVENT_TIMEOUT=60
readonly POLL_SECONDS=2
readonly DEFAULT_JAVA_HOME="/usr/lib/jvm/java-21-openjdk-amd64"
readonly DEFAULT_IOC_DIR="${ROOT}/src/resources/test"

TEST_TOTAL=0
TEST_PASSED=0
TEST_FAILED=0
TEST_COMPLETE=0
FAILED_DETAILS=()
INCOMPLETE_DETAILS=()
NOTES=()
BUILD=""
OUT=""
IOC_DIR="${IOC_DIR:-${DEFAULT_IOC_DIR}}"
IOC_PID=""
APPLIANCE_PID=""
HTTP_CODE=""
FIELD=""

function mark_incomplete {
    INCOMPLETE_DETAILS+=("$1")
}

# Ends the run as incomplete; call it from the main shell only, never inside a command substitution.
function die {
    mark_incomplete "$1"
    exit 2
}

function print_divider {
    printf "%s\n" "------------------------------------------------------------"
}

function print_summary {
    local detail
    printf "\n"
    print_divider
    printf "%s\n" "TYPE CHANGE CHECK OF ${PV}"
    printf "  %-20s : %d\n" "Total Assertions" "${TEST_TOTAL}"
    printf "  %-20s : %d\n" "Passed" "${TEST_PASSED}"
    printf "  %-20s : %d\n" "Failed" "${TEST_FAILED}"
    printf "  %-20s : %d\n" "Incomplete Reasons" "${#INCOMPLETE_DETAILS[@]}"
    for detail in "${NOTES[@]}"; do
        printf "  [NOTE] %s\n" "${detail}"
    done
    for detail in "${FAILED_DETAILS[@]}"; do
        printf "  [FAIL] %s\n" "${detail}"
    done
    for detail in "${INCOMPLETE_DETAILS[@]}"; do
        printf "  [INCOMPLETE] %s\n" "${detail}"
    done
    if [[ ${TEST_FAILED} -gt 0 ]]; then
        printf "%s\n" "[VERDICT] Failed"
    elif [[ ${#INCOMPLETE_DETAILS[@]} -gt 0 ]]; then
        printf "%s\n" "[VERDICT] Incomplete"
    else
        printf "%s\n" "[VERDICT] Passed"
    fi
    print_divider
}

# Stops the IOC and the appliance, writes the summary to the output and to result.txt, and maps the outcome to the exit status.
function handle_exit {
    local rc=$?
    trap - EXIT
    set +e
    stop_ioc
    stop_appliance
    if [[ ${TEST_COMPLETE} -ne 1 && ${#INCOMPLETE_DETAILS[@]} -eq 0 ]]; then
        mark_incomplete "the run ended with status ${rc} before every check ran"
    fi
    if [[ ${rc} -ne 130 && ${rc} -ne 143 ]]; then
        if [[ ${TEST_FAILED} -gt 0 ]]; then
            rc=1
        elif [[ ${#INCOMPLETE_DETAILS[@]} -gt 0 ]]; then
            rc=2
        fi
    fi
    if [[ -n "${OUT}" ]]; then
        print_summary | tee "${OUT}/result.txt"
    else
        print_summary
    fi
    exit "${rc}"
}

# Starts softIocPVX on st.cmd of IOC_DIR with RECORD_CHANGE set to $1 and waits for the line that ends iocInit in the log $2.
function start_ioc {
    local record_change="$1" log="$2" waited=0
    (cd "${IOC_DIR}" && RECORD_CHANGE="${record_change}" exec softIocPVX -S st.cmd) > "${log}" 2>&1 < /dev/null &
    IOC_PID=$!
    until grep -qF "${IOC_READY_LINE}" "${log}"; do
        kill -0 "${IOC_PID}" 2>/dev/null || die "the IOC exited before it was ready: ${log}"
        [[ ${waited} -lt ${IOC_START_TIMEOUT} ]] || die "the IOC was not ready after ${IOC_START_TIMEOUT} s: ${log}"
        sleep 1
        waited=$((waited + 1))
    done
}

function stop_ioc {
    [[ -n "${IOC_PID}" ]] || return 0
    kill -TERM "${IOC_PID}" 2>/dev/null || true
    wait "${IOC_PID}" 2>/dev/null || true
    IOC_PID=""
}

# Copies the four WARs of the build that scripts/select-build.sh chooses from target into OUT/wars, a folder of that build alone.
function select_wars {
    local component
    BUILD=$(sh "${ROOT}/scripts/select-build.sh" "${ROOT}/target") || die "no build to use in ${ROOT}/target"
    mkdir -p "${OUT}/wars"
    for component in mgmt engine etl retrieval; do
        cp "${ROOT}/target/${BUILD}-${component}.war" "${OUT}/wars/" || die "cannot copy the ${component} WAR of ${BUILD}"
    done
    NOTES+=("build ${BUILD}")
}

# Starts the local appliance in the run folder OUT/appliance and waits until the launcher writes "ready"; the launcher bounds the start.
function start_appliance {
    local run_dir="${OUT}/appliance"
    bash "${ROOT}/scripts/run-local-appliance.bash" --war-dir "${OUT}/wars" --tomcat-home "${TOMCAT_HOME}" --port-base "${PORT_BASE}" \
        "${run_dir}" > "${OUT}/appliance.log" 2>&1 < /dev/null &
    APPLIANCE_PID=$!
    until [[ -f "${run_dir}/status" && "$(< "${run_dir}/status")" == "ready" ]]; do
        kill -0 "${APPLIANCE_PID}" 2>/dev/null || die "the appliance launcher exited before it was ready: ${OUT}/appliance.log"
        sleep "${POLL_SECONDS}"
    done
}

function stop_appliance {
    [[ -n "${APPLIANCE_PID}" ]] || return 0
    kill -TERM "${APPLIANCE_PID}" 2>/dev/null || true
    wait "${APPLIANCE_PID}" 2>/dev/null || true
    APPLIANCE_PID=""
}

# Calls the management action $2 for the PV with the further query parameters, keeps the body in OUT/$1.json and the HTTP status in HTTP_CODE.
function api {
    local name="$1" action="$2" arg
    local -a query=(--data-urlencode "pv=${PV}")
    shift 2
    for arg in "$@"; do
        query+=(--data-urlencode "${arg}")
    done
    HTTP_CODE=$(curl -sS -G -o "${OUT}/${name}.json" -w '%{http_code}' "${query[@]}" "${MGMT_URL}/${action}") \
        || die "no answer from ${MGMT_URL}/${action}"
    printf '%s\t%s\t%s\t%s\n' "$(date -u +%FT%TZ)" "${name}" "${action}" "${HTTP_CODE}" >> "${OUT}/http.tsv"
}

# Prints the text value of the key $2 of the JSON object in the file $1, or of the first object when the file holds an array.
# The status is not zero when the file holds no such JSON or no such key.
function json_field {
    perl -MJSON::PP -e '
        use strict;
        use warnings;
        my ($file, $key) = @ARGV;
        open(my $in, "<:raw", $file) or die "$file: $!\n";
        my $text = do { local $/; <$in> };
        my $data = JSON::PP->new->decode($text);
        $data = $data->[0] if ref $data eq "ARRAY";
        ref $data eq "HASH" or die "$file: no JSON object\n";
        defined $data->{$key} && !ref $data->{$key} or die "$file: no text value for $key\n";
        print $data->{$key};
    ' "$1" "$2"
}

# Sets FIELD to the value of the key $2 in the file $1, or to "(absent)".
function read_field {
    FIELD=$(json_field "$1" "$2" 2>/dev/null) || FIELD="(absent)"
}

function require_typeinfo {
    json_field "$1" pvName > /dev/null || die "no type information in $1"
}

# Prints a whole number without its fraction of zeros ("3.0" as "3"); any other text is printed as it is.
function whole_number {
    if [[ "$1" =~ ^([0-9]+)\.0+$ ]]; then
        printf '%s' "${BASH_REMATCH[1]}"
    else
        printf '%s' "$1"
    fi
}

# Polls getPVStatus into OUT/$1.json until the engine is connected and reports an event at or after the epoch second $2.
# Returns 1 when $3 seconds pass without such an event.
function wait_for_event {
    local name="$1" since="$2" bound="$3" deadline status connected last
    deadline=$((SECONDS + bound))
    while true; do
        api "${name}" getPVStatus
        read_field "${OUT}/${name}.json" status
        status="${FIELD}"
        read_field "${OUT}/${name}.json" connectionState
        connected="${FIELD}"
        read_field "${OUT}/${name}.json" lastEventEpochSeconds
        last="${FIELD}"
        if [[ "${status}" == "Being archived" && "${connected}" == "true" && "${last}" =~ ^[0-9]+$ && ${last} -ge ${since} ]]; then
            return 0
        fi
        [[ ${SECONDS} -lt ${deadline} ]] || return 1
        sleep "${POLL_SECONDS}"
    done
}

# Counts one check: PASS on one line, FAIL with the expected value, the actual value and the file that holds the answer.
function expect {
    local name="$1" want="$2" got="$3" evidence="$4"
    TEST_TOTAL=$((TEST_TOTAL + 1))
    if [[ "${got}" == "${want}" ]]; then
        printf "[ PASS ] %s = %s\n" "${name}" "${got}"
        TEST_PASSED=$((TEST_PASSED + 1))
        return 0
    fi
    printf "[ FAIL ] %s\n" "${name}"
    printf "  Expected : %s\n" "${want}"
    printf "  Actual   : %s\n" "${got}"
    printf "  Evidence : %s\n" "${evidence}"
    TEST_FAILED=$((TEST_FAILED + 1))
    FAILED_DETAILS+=("${name} (expected ${want}, actual ${got})")
}

function main {
    local tool path since type units precision code status

    [[ -n "${PVXS_BIN:-}" ]] || die "set PVXS_BIN to the folder with softIocPVX"
    [[ -n "${TOMCAT_HOME:-}" ]] || die "set TOMCAT_HOME to the Tomcat 9 folder"
    [[ -n "${OUTPUT_DIR:-}" ]] || die "set OUTPUT_DIR to the folder to create for the records"
    export JAVA_HOME="${JAVA_HOME:-${DEFAULT_JAVA_HOME}}"
    export EPICS_CA_AUTO_ADDR_LIST=NO EPICS_CA_ADDR_LIST="${LOOPBACK_ADDRESS}"
    export EPICS_PVA_AUTO_ADDR_LIST=NO EPICS_PVA_ADDR_LIST="${LOOPBACK_ADDRESS}"
    export PATH="${PVXS_BIN}:${PATH}"
    for tool in softIocPVX curl perl ip sha256sum git; do
        path=$(command -v "${tool}") || die "${tool} is not in PATH"
        [[ -x "${path}" ]] || die "${path} is not executable"
    done
    perl -MJSON::PP -e 1 2>/dev/null || die "perl cannot load the module JSON::PP"
    [[ -r "${IOC_DIR}/st.cmd" ]] || die "no st.cmd in IOC_DIR=${IOC_DIR}"
    IOC_DIR="$(cd "${IOC_DIR}" && pwd)"
    ip link set lo up 2>/dev/null || die "cannot bring the loopback up: run the script under unshare -rn"
    mkdir "${OUTPUT_DIR}" || die "cannot create OUTPUT_DIR=${OUTPUT_DIR}: its parent must exist and the folder must not"
    OUT="$(cd "${OUTPUT_DIR}" && pwd)"

    {
        date -u +%FT%TZ
        git -C "${ROOT}" rev-parse HEAD
        command -v softIocPVX
    } > "${OUT}/run.txt"
    select_wars
    sha256sum "${BASH_SOURCE[0]}" "${ROOT}/scripts/run-local-appliance.bash" "${IOC_DIR}/st.cmd" "${IOC_DIR}"/ConsoleChartPVs*.db \
        "${ROOT}/scripts/select-build.sh" "${OUT}"/wars/*.war > "${OUT}/sources.sha256"

    printf "Step: archive %s from the default records\n" "${PV}"
    start_ioc "" "${OUT}/ioc-default.log"
    start_appliance
    since=$(date +%s)
    api archive archivePV
    wait_for_event status-before "${since}" "${ARCHIVE_TIMEOUT}" \
        || die "no event of ${PV} was archived within ${ARCHIVE_TIMEOUT} s: ${OUT}/status-before.json"
    api typeinfo-before getPVTypeInfo
    require_typeinfo "${OUT}/typeinfo-before.json"
    read_field "${OUT}/typeinfo-before.json" DBRType
    type="${FIELD}"
    read_field "${OUT}/typeinfo-before.json" units
    units="${FIELD}"
    read_field "${OUT}/typeinfo-before.json" precision
    precision=$(whole_number "${FIELD}")
    expect "1 type, unit and precision before the change" "${EXPECTED_BEFORE}" "${type} ${units} ${precision}" "${OUT}/typeinfo-before.json"

    printf "Step: restart the IOC with RECORD_CHANGE=Types and change the type to %s\n" "${NEW_TYPE}"
    stop_ioc
    start_ioc Types "${OUT}/ioc-types.log"
    api pause pauseArchivingPV
    api change-type changeTypeForPV "newtype=${NEW_TYPE}"
    code="${HTTP_CODE}"
    read_field "${OUT}/change-type.json" status
    status="${FIELD}"
    read_field "${OUT}/change-type.json" newType
    expect "2 answer of changeTypeForPV" "${EXPECTED_CHANGE}" "${code} ${status} ${FIELD}" "${OUT}/change-type.json"
    since=$(date +%s)
    api resume resumeArchivingPV
    if ! wait_for_event status-after "${since}" "${EVENT_TIMEOUT}"; then
        NOTES+=("no event of ${PV} within ${EVENT_TIMEOUT} s of the resume; checks 3 and 4 judge the type information as it was then")
    fi
    api typeinfo-after getPVTypeInfo
    require_typeinfo "${OUT}/typeinfo-after.json"
    read_field "${OUT}/typeinfo-after.json" DBRType
    type="${FIELD}"
    read_field "${OUT}/typeinfo-after.json" units
    units="${FIELD}"
    read_field "${OUT}/typeinfo-after.json" precision
    precision=$(whole_number "${FIELD}")
    expect "3 type and unit after the change" "${EXPECTED_AFTER}" "${type} ${units}" "${OUT}/typeinfo-after.json"
    expect "4 precision after the change" "${EXPECTED_PRECISION}" "${precision}" "${OUT}/typeinfo-after.json"
    TEST_COMPLETE=1
}

trap handle_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
main
