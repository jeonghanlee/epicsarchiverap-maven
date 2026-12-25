#!/bin/bash
# The system checks of the status PVs (C1 to C11, listed in the README of scripts/ui-contracts/regress), run inside the private network
# namespace of scripts/ui-appliance.sh on one appliance whose soft IOC is softioc.sh. Each check records Passed, Failed
# or Incomplete with what it found, and the run goes on.
# Environment: AA_MGMT_URL, AA_RUN_DIR, AA_PV_COUNT (from ui-appliance.sh); REPO; TOMCAT_HOME; PVXS_BIN (pvxget);
# EPICS_BASE_BIN (pvget, pvmonitor); STATUS_CHECKS, the checks to run (default all); STATUS_PREFIX and STATUS_IDENTITY, the two parts
# of the PV names before the measure (default ArchApp and appliance0).
# Output: AA_RUN_DIR/status-pvs holds the readings, results.tsv and the summary. Exit status: 0 all passed, 1 a check failed,
# 3 no check failed and one is incomplete, 2 a usage error.
set -u

readonly PERIOD=60
readonly COMPONENT_LIMIT=5
readonly STORES='STS MTS LTS'
readonly FAST_PV='STATUS:FAST'
readonly READY_BOUND=600
readonly ARCHIVE_BOUND=300
readonly ALL_CHECKS='C1 C2 C3 C4 C5 C6 C7 C8 C9 C10 C11'
# The measures and their units, as the specification of the status PVs states them.
readonly MEASURES='engine:eventRate events/s
engine:dataRate bytes/s
engine:pvCount count
engine:connectedPVCount count
engine:disconnectedPVCount count
engine:pausedPVCount count
engine:writeSeconds s
engine:writePeriod s
engine:droppedTimestamp count
engine:droppedBuffer count
engine:droppedTypeChange count
engine:heapUsedPercent %
etl:heapUsedPercent %
retrieval:heapUsedPercent %
mgmt:heapUsedPercent %
host:loadAverage load'

for needed in AA_MGMT_URL AA_RUN_DIR AA_PV_COUNT REPO TOMCAT_HOME PVXS_BIN EPICS_BASE_BIN; do
    [[ -n "${!needed:-}" ]] || { printf 'command.bash: %s is not set\n' "${needed}" >&2; exit 2; }
done
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
readonly JUDGE="${DRIVER_DIR}/judge.pl"
readonly CHECKS="${STATUS_CHECKS:-${ALL_CHECKS}}"
readonly BASE="${STATUS_PREFIX:-ArchApp}:${STATUS_IDENTITY:-appliance0}"
readonly OUT="${AA_RUN_DIR}/status-pvs"
readonly K="${AA_PV_COUNT}"
mkdir -p "${OUT}/data" || exit 2

monitor_pid=''
sampler_pid=''
launcher_pid=''
etl_pid=''

function log { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
function post { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "${AA_MGMT_URL}/bpl/$1"; }
function get { curl -s --noproxy '*' -m 120 "$1"; }
function now { date +%s; }
function iso { date -u -d "@$1" +%Y-%m-%dT%H:%M:%S.000Z; }
function want { [[ " ${CHECKS} " == *" $1 "* ]]; }
function want_any { local check; for check in "$@"; do want "${check}" && return 0; done; return 1; }

# Records the verdict of one check: the word, and the lines of what was found.
function record {
    local check="$1" word="$2" found="$3"
    printf '%s\t%s\t%s\n' "${check}" "${word}" "${found//$'\n'/ | }" >> "${OUT}/results.tsv"
    printf '[ %-10s ] %s\n' "${word}" "${check}"
    printf '%s\n' "${found}" | sed 's/^/        /'
}

# Records what a judging command of judge.pl printed: its first line is the verdict.
function record_judged {
    local check="$1" judged="$2"
    record "${check}" "$(printf '%s\n' "${judged}" | sed -n '1p')" "$(printf '%s\n' "${judged}" | sed '1d')"
}

function stop_readers {
    if [[ -n "${monitor_pid}" ]]; then kill -INT "${monitor_pid}" 2> /dev/null; wait "${monitor_pid}" 2> /dev/null; monitor_pid=''; fi
    if [[ -n "${sampler_pid}" ]]; then kill "${sampler_pid}" 2> /dev/null; wait "${sampler_pid}" 2> /dev/null; sampler_pid=''; fi
}

# shellcheck disable=SC2317  # run by the trap below
function cleanup {
    trap - EXIT
    [[ -z "${etl_pid}" ]] || kill -CONT "${etl_pid}" 2> /dev/null
    stop_readers
    if [[ -n "${launcher_pid}" ]]; then kill -TERM "${launcher_pid}" 2> /dev/null; wait "${launcher_pid}" 2> /dev/null; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# NAME SECS NANOS VALUE SEVERITY of one PV, or nothing when it does not answer.
function reading { "${EPICS_BASE_BIN}/pvget" -M json -w "${COMPONENT_LIMIT}" "${BASE}:$1" 2> /dev/null | perl "${JUDGE}" read; }
function value_of { reading "$1" | awk '{ print $4 }'; }
function seconds_of { reading "$1" | awk '{ print $2 }'; }
function equals { awk -v a="$1" -v b="$2" 'BEGIN { exit !(a != "" && a + 0 == b + 0) }'; }

# Waits until the time stamp of a measure has changed COUNT times, the sign that the publisher has read again; 1 at the bound.
function wait_updates {
    local measure="$1" count="$2" bound="$3" last seen=0 waited=0 stamp
    last="$(seconds_of "${measure}")"
    while (( seen < count )); do
        (( waited < bound )) || return 1
        sleep 2; waited=$(( waited + 2 ))
        stamp="$(seconds_of "${measure}")"
        if [[ -n "${stamp}" && "${stamp}" != "${last}" ]]; then last="${stamp}"; seen=$(( seen + 1 )); fi
    done
    return 0
}

function names_json {
    local scheme="$1" name first=1
    printf '['
    while read -r name; do
        (( first )) || printf ','
        printf '{"pv":"%s%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "${scheme}" "${name}"; first=0
    done
    printf ']'
}

# Waits until the appliance reports each name of the file as Being archived; 1 at the bound.
function wait_archived {
    local file="$1" count waited=0 found
    count="$(wc -l < "${file}")"
    while :; do
        found="$(names_json '' < "${file}" | post 'getPVStatus?reporttype=short' | grep -o 'Being archived' | wc -l)"
        (( found < count )) || return 0
        (( waited < ARCHIVE_BOUND )) || return 1
        sleep 5; waited=$(( waited + 5 ))
    done
}

# Waits until each status PV answers pvxget, the sign that the publisher has created the store PVs; 1 at the bound.
function wait_names {
    local waited=0 answered
    while :; do
        answered="$(xargs "${PVXS_BIN}/pvxget" -w "${COMPONENT_LIMIT}" < "${OUT}/names.txt" 2> /dev/null | grep -c 'struct "')"
        (( answered < N )) || return 0
        (( waited < READY_BOUND )) || return 1
        sleep 10; waited=$(( waited + 10 ))
    done
}

function fetch_samples {
    local from="$1" to="$2" name
    while read -r name; do
        get "${retrieval}/data/getData.json?pv=${name}&from=$(iso "${from}")&to=$(iso "${to}")" > "${OUT}/data/${name}.json"
    done < "${OUT}/names.txt"
}

{
    printf '%s\n' "${MEASURES}"
    for store in ${STORES}; do printf 'store:%s:totalSpace bytes\nstore:%s:availableSpace bytes\n' "${store}" "${store}"; done
} > "${OUT}/measures.txt"
awk -v base="${BASE}" '{ print base ":" $1 }' "${OUT}/measures.txt" > "${OUT}/names.txt"
N="$(wc -l < "${OUT}/names.txt")"
readonly N
: > "${OUT}/results.tsv"
retrieval="$(get "${AA_MGMT_URL}/bpl/getApplianceInfo" | sed -n 's/.*"dataRetrievalURL":"\([^"]*\)".*/\1/p' | sed 's#\\/#/#g; s#/bpl/\{0,1\}$##; s#/data/\{0,1\}$##')"
port_base="$(printf '%s' "${AA_MGMT_URL}" | sed -n 's#.*:\([0-9]*\)/mgmt$#\1#p')"
log "checks ${CHECKS}; ${K} PVs of the IOC, ${N} status PVs; retrieval ${retrieval}"

ready=0
if wait_names; then ready=1; fi
log "each status PV answers: ${ready}"

if want C1; then
    xargs "${PVXS_BIN}/pvxget" -w "${COMPONENT_LIMIT}" < "${OUT}/names.txt" > "${OUT}/c1-pvxget.txt" 2>&1
    wrong=''
    while read -r measure unit; do
        block="$(awk -v name="${BASE}:${measure}" '$0 == name { on = 1; next } /^[^ ]/ { on = 0 } on' "${OUT}/c1-pvxget.txt")"
        for line in 'struct "epics:nt/NTScalar:1.0"' 'value double = ' 'alarm.severity int32_t = ' 'timeStamp.secondsPastEpoch int64_t = ' "display.units string = \"${unit}\""; do
            [[ "${block}" == *"${line}"* ]] || wrong+="${measure}: no line ${line}"$'\n'
        done
    done < "${OUT}/measures.txt"
    if [[ -z "${wrong}" ]]; then record C1 Passed "${N} names answer an NTScalar with a double value, a time stamp, an alarm and the unit of the table"
    else record C1 Failed "${wrong%$'\n'}"; fi
fi

# shellcheck disable=SC2046  # one argument for each name
stdbuf -oL "${EPICS_BASE_BIN}/pvmonitor" -M json $(< "${OUT}/names.txt") > "${OUT}/monitor.txt" 2> "${OUT}/monitor.err" &
monitor_pid=$!
( while :; do printf '%s %s\n' "$(date +%s.%N)" "$(cut -d ' ' -f 1 /proc/loadavg)"; sleep 5; done ) > "${OUT}/loadavg.txt" &
sampler_pid=$!
window_from="$(now)"
window_to=$(( window_from + 6 * PERIOD ))

archived=0
counts_at="${window_from}"
if want_any C3 C4 C8 C9 C11; then
    names_json 'pva://' < "${OUT}/names.txt" | post archivePV > "${OUT}/archive-status-pvs.json"
    if wait_archived "${OUT}/names.txt" && wait_updates engine:pvCount 2 $(( 3 * PERIOD )); then archived=1; fi
    counts_at="$(now)"
    log "status PVs archived and read twice since: ${archived}"
fi

if want C3; then
    found=''; wrong=0
    for pair in "engine:pvCount $(( K + N ))" "engine:connectedPVCount $(( K + N ))" 'engine:disconnectedPVCount 0' 'engine:pausedPVCount 0'; do
        read -r measure expected <<< "${pair}"
        value="$(value_of "${measure}")"
        found+="${measure} ${value:-no answer}, expected ${expected}"$'\n'
        equals "${value}" "${expected}" || wrong=1
    done
    if (( ! archived )); then record C3 Incomplete "the status PVs were not archived within the bound"$'\n'"${found%$'\n'}"
    elif (( wrong )); then record C3 Failed "${found%$'\n'}"
    else record C3 Passed "${found%$'\n'}"; fi
fi

if want C4; then
    value="$(value_of engine:eventRate)"
    expected="$(awk -v k="${K}" -v n="${N}" -v period="${PERIOD}" 'BEGIN { printf "%.4f", k + n / period }')"
    found="engine:eventRate ${value:-no answer}, expected ${expected} within 10 %"
    if (( ! archived )); then record C4 Incomplete "the status PVs were not archived within the bound; ${found}"
    elif awk -v v="${value}" -v e="${expected}" 'BEGIN { exit !(v != "" && v >= 0.9 * e && v <= 1.1 * e) }'; then record C4 Passed "${found}"
    else record C4 Failed "${found}"; fi
fi

if want C5; then
    found=''; wrong=0; late=0
    wait_updates store:STS:totalSpace 1 $(( 2 * PERIOD ))
    updated="$(now)"
    for store in ${STORES}; do
        read -r size available <<< "$(df -B1 --output=size,avail "${AA_RUN_DIR}/appliance/stores/${store,,}" | sed -n '2p')"
        total="$(value_of "store:${store}:totalSpace")"
        usable="$(value_of "store:${store}:availableSpace")"
        found+="${store}: totalSpace ${total:-no answer} against ${size}; availableSpace ${usable:-no answer} against ${available}"$'\n'
        equals "${total}" "${size}" || wrong=1
        awk -v v="${usable}" -v e="${available}" 'BEGIN { exit !(v != "" && v >= 0.99 * e && v <= 1.01 * e) }' || wrong=1
    done
    (( $(now) - updated <= COMPONENT_LIMIT )) || late=1
    if (( late )); then record C5 Incomplete "the file systems were read more than ${COMPONENT_LIMIT} s after the update"$'\n'"${found%$'\n'}"
    elif (( wrong )); then record C5 Failed "${found%$'\n'}"
    else record C5 Passed "${found%$'\n'}"; fi
fi

if want C10; then
    printf '%s\n' "${FAST_PV}" > "${OUT}/fast.txt"
    names_json '' < "${OUT}/fast.txt" | post archivePV > "${OUT}/archive-fast.json"
    fast=0
    if wait_archived "${OUT}/fast.txt" && wait_updates engine:droppedBuffer 2 $(( 3 * PERIOD )); then fast=1; fi
    before="$(value_of engine:droppedBuffer)"
    wait_updates engine:droppedBuffer 1 $(( 2 * PERIOD ))
    get "${AA_MGMT_URL}/bpl/getPVsByDroppedEventsBuffer?limit=2147483647" > "${OUT}/c10-report.json"
    total="$(value_of engine:droppedBuffer)"
    sum="$(perl "${JUDGE}" sum "${OUT}/c10-report.json")"
    timestamp="$(value_of engine:droppedTimestamp)"
    type_change="$(value_of engine:droppedTypeChange)"
    found="engine:droppedBuffer ${total:-no answer} after ${before:-no answer} one update earlier; the per-PV report sums to ${sum}; engine:droppedTimestamp ${timestamp:-no answer}, engine:droppedTypeChange ${type_change:-no answer}"
    if (( ! fast )); then record C10 Incomplete "${FAST_PV} was not archived within the bound; ${found}"
    elif awk -v t="${total}" -v b="${before}" -v s="${sum}" 'BEGIN { exit !(t != "" && b != "" && s ~ /^[0-9]+$/ && t > 0 && s >= t && s - t <= t - b) }' \
        && equals "${timestamp}" 0 && equals "${type_change}" 0; then record C10 Passed "${found}"
    else record C10 Failed "${found}"; fi
fi

if want_any C2 C6 C7; then
    while (( $(now) < window_to + COMPONENT_LIMIT )); do sleep 5; done
fi
archived_from=$(( counts_at + 1 ))
archived_to=$(( archived_from + 6 * PERIOD ))
if want C8; then
    while (( $(now) < archived_to + COMPONENT_LIMIT )); do sleep 5; done
fi

stop_from=''; stop_to=''; state_before=''; state_end=''
if want C9; then
    etl_pid="$(pgrep --ns $$ --nslist net -f 'instances/etl/conf/logging.properties' | head -n 1)"
    wait_updates engine:pvCount 1 $(( 2 * PERIOD ))
    kill -STOP "${etl_pid}"
    sleep 1
    # The update just waited for carries a time before this second, and the next one comes a period later.
    stop_from=$(( $(now) + 1 ))
    state_before="$(ps -o stat= -p "${etl_pid}")"
    wait_updates engine:pvCount 3 $(( 5 * PERIOD ))
    sleep $(( 2 * COMPONENT_LIMIT ))
    state_end="$(ps -o stat= -p "${etl_pid}")"
    stop_to="$(now)"
    kill -CONT "${etl_pid}"
    log "ETL process ${etl_pid} stopped from ${stop_from} to ${stop_to}: state ${state_before} then ${state_end}"
    wait_updates engine:pvCount 2 $(( 4 * PERIOD ))
    sleep $(( 2 * COMPONENT_LIMIT ))
    etl_pid=''
fi

# The engine holds the last samples in its buffers, and retrieval reads them from there.
sleep $(( 2 * COMPONENT_LIMIT ))
stop_readers
perl "${JUDGE}" updates "${OUT}/monitor.txt" > "${OUT}/updates.txt"
if want_any C8 C9; then fetch_samples "${window_from}" "$(now)"; fi

if want C2; then record_judged C2 "$(perl "${JUDGE}" period "${OUT}/updates.txt" "${window_from}" "${window_to}" "${OUT}/names.txt")"; fi
if want C6; then record_judged C6 "$(perl "${JUDGE}" load "${OUT}/updates.txt" "${OUT}/loadavg.txt" $(( window_from + PERIOD + 10 )) "${window_to}" "${BASE}:host:loadAverage")"; fi
if want C7; then
    record_judged C7 "$(perl "${JUDGE}" heap "${OUT}/updates.txt" "${window_from}" "${window_to}" "${BASE}:engine:heapUsedPercent" "${BASE}:etl:heapUsedPercent" "${BASE}:retrieval:heapUsedPercent" "${BASE}:mgmt:heapUsedPercent")"
fi
if want C8; then
    if (( archived )); then record_judged C8 "$(perl "${JUDGE}" archived "${OUT}/updates.txt" "${OUT}/data" "${archived_from}" "${archived_to}" "${OUT}/names.txt")"
    else record C8 Incomplete 'the status PVs were not archived within the bound'; fi
fi
if want C9; then
    grep -E ':(store:[A-Z]+:[A-Za-z]+|etl:heapUsedPercent)$' "${OUT}/names.txt" > "${OUT}/etl-names.txt"
    if [[ "${state_before}" != T* || "${state_end}" != T* ]]; then record C9 Incomplete "the ETL process was not in state T: ${state_before:-none} then ${state_end:-none}"
    else record_judged C9 "$(perl "${JUDGE}" stopped "${OUT}/updates.txt" "${OUT}/data" "${stop_from}" "${stop_to}" "${OUT}/names.txt" "${OUT}/etl-names.txt")"; fi
fi

if want C11; then
    get "${AA_MGMT_URL}/bpl/pauseArchivingPV?pv=${FAST_PV}" > "${OUT}/c11-pause.json"
    get "${AA_MGMT_URL}/bpl/deletePV?pv=${FAST_PV}&deleteData=true" > "${OUT}/c11-delete.json"
    old_launcher="$(pgrep --ns $$ --nslist net -o -f 'run-local-appliance.bash')"
    kill -TERM "${old_launcher}"
    while kill -0 "${old_launcher}" 2> /dev/null; do sleep 2; done
    # The stop of the PVA service of mgmt and the threads Tomcat names as left by mgmt, read before the start writes the log again.
    grep -E 'pvaMgmtService Shutdown complete|web application \[mgmt\] appears to have started a thread' \
        "${AA_RUN_DIR}/appliance/instances/mgmt/logs/console.log" > "${OUT}/c11-mgmt-stop.txt" 2> /dev/null
    service_stopped="$(grep -c 'pvaMgmtService Shutdown complete' "${OUT}/c11-mgmt-stop.txt")"
    threads_left="$(grep -c 'appears to have started a thread' "${OUT}/c11-mgmt-stop.txt")"
    publisher_left="$(grep -c 'thread named \[StatusPVs\]' "${OUT}/c11-mgmt-stop.txt")"
    restarted="$(now)"
    bash "${REPO}/scripts/run-local-appliance.bash" --war-dir "${AA_RUN_DIR}/wars" --port-base "${port_base}" --tomcat-home "${TOMCAT_HOME}" "${AA_RUN_DIR}/appliance" > "${AA_RUN_DIR}/appliance-restart.log" 2>&1 &
    launcher_pid=$!
    again=0
    if wait_names && wait_updates engine:pvCount 4 $(( 6 * PERIOD )); then again=1; fi
    found=''; wrong=0
    for pair in "engine:pvCount $(( K + N ))" "engine:connectedPVCount $(( K + N ))" 'engine:droppedTimestamp 0' 'engine:droppedBuffer 0' 'engine:droppedTypeChange 0'; do
        read -r measure expected <<< "${pair}"
        value="$(value_of "${measure}")"
        found+="${measure} ${value:-no answer}, expected ${expected}"$'\n'
        equals "${value}" "${expected}" || wrong=1
    done
    found+="threads of the publisher among the ${threads_left} that Tomcat names as left by mgmt at its stop: ${publisher_left}, expected 0"$'\n'
    (( publisher_left == 0 )) || wrong=1
    sleep $(( 2 * COMPONENT_LIMIT ))
    fetch_samples "${restarted}" "$(now)"
    judged="$(perl "${JUDGE}" after "${OUT}/data" "${restarted}" "${OUT}/names.txt")"
    found+="samples after the start at ${restarted}: $(printf '%s\n' "${judged}" | sed -n '1p'); $(printf '%s\n' "${judged}" | sed '1d' | grep -c ': no sample') names without one"
    [[ "${judged}" == Passed* ]] || wrong=1
    if (( ! again )); then record C11 Incomplete "the status PVs did not answer again within the bound"$'\n'"${found}"
    elif (( ! service_stopped )); then record C11 Incomplete "the log of mgmt holds no line of the stop of its PVA service"$'\n'"${found}"
    elif (( wrong )); then record C11 Failed "${found}"
    else record C11 Passed "${found}"; fi
fi

passed="$(grep -c $'\tPassed\t' "${OUT}/results.tsv")"
failed="$(grep -c $'\tFailed\t' "${OUT}/results.tsv")"
incomplete="$(grep -c $'\tIncomplete\t' "${OUT}/results.tsv")"
verdict=Passed; status=0
if (( failed )); then verdict=Failed; status=1; elif (( incomplete )); then verdict=Incomplete; status=3; fi
printf 'checks %d, passed %d, failed %d, incomplete %d\nVERDICT %s\n' "$(wc -l < "${OUT}/results.tsv")" "${passed}" "${failed}" "${incomplete}" "${verdict}" | tee "${OUT}/summary.txt"
exit "${status}"
