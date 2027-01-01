#!/bin/bash
# The system checks of the configuration database (W1 to W3, listed in the README of scripts/ui-contracts/regress). run.bash starts
# this script on one appliance of scripts/ui-appliance.sh whose soft IOC is softioc.sh. strace holds each sync that the
# management makes of its database, so that a write takes as long as on a disk that does not answer.
# Environment: AA_MGMT_URL, AA_RUN_DIR (from ui-appliance.sh); REPO; TOMCAT_HOME; SAVED_PV_COUNT, the records of softioc.sh.
# Output: AA_RUN_DIR/config-write holds the readings, results.tsv and the summary. Exit status: 0 all passed, 1 a check failed,
# 3 no check failed and one is incomplete, 2 a usage error.
set -u

# A sync held for longer than the 10 s a thread waits for the database connection (maxWait of the Resource).
readonly LONG_HOLD=12
# A sync held for long enough that an answer given before the write comes well before it.
readonly SHORT_HOLD=2
readonly ARCHIVE_BOUND=600
readonly WRITTEN_BOUND=60
readonly READY_BOUND=300
readonly RESTORED_BOUND=300

for needed in AA_MGMT_URL AA_RUN_DIR REPO TOMCAT_HOME SAVED_PV_COUNT; do
    [[ -n "${!needed:-}" ]] || { printf 'command.bash: %s is not set\n' "${needed}" >&2; exit 2; }
done
readonly OUT="${AA_RUN_DIR}/config-write"
readonly DATABASE="${AA_RUN_DIR}/appliance/config/archappl.sqlite"
readonly PAUSED='SAVED:01'
readonly REMOVED='SAVED:02'
mkdir -p "${OUT}" || exit 2

sampler_pid=''
tracer_pid=''
launcher_pid=''

function log { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
function post { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "${AA_MGMT_URL}/bpl/$1"; }
function get { curl -s --noproxy '*' -m 120 "${AA_MGMT_URL}/bpl/$1"; }
function now { date +%s; }

# Records the verdict of one check: the word, and the lines of what was found.
function record {
    local check="$1" word="$2" found="$3"
    printf '%s\t%s\t%s\n' "${check}" "${word}" "${found//$'\n'/ | }" >> "${OUT}/results.tsv"
    printf '[ %-10s ] %s\n' "${word}" "${check}"
    printf '%s\n' "${found}" | sed 's/^/        /'
}

function stop_sampler {
    if [[ -n "${sampler_pid}" ]]; then kill "${sampler_pid}" 2> /dev/null; wait "${sampler_pid}" 2> /dev/null; sampler_pid=''; fi
}
function stop_tracer {
    if [[ -n "${tracer_pid}" ]]; then kill "${tracer_pid}" 2> /dev/null; wait "${tracer_pid}" 2> /dev/null; tracer_pid=''; fi
}

# shellcheck disable=SC2317  # run by the trap below
function cleanup {
    trap - EXIT
    stop_sampler
    stop_tracer
    if [[ -n "${launcher_pid}" ]]; then kill -TERM "${launcher_pid}" 2> /dev/null; wait "${launcher_pid}" 2> /dev/null; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Holds the syncs of the management for SECONDS each, all of them or the first of each thread, and records them: NAME SECONDS [when=1]
function hold_syncs {
    local name="$1" seconds="$2" which="${3:-}" mgmt_pid waited=0
    mgmt_pid="$(pgrep --ns $$ --nslist net -f 'instances/mgmt/conf/logging.properties' | head -n 1)"
    strace -f -ttt -T -y -e trace=fsync,fdatasync -e signal=none -e "inject=fsync,fdatasync:delay_enter=$(( seconds * 1000000 ))${which:+:${which}}" \
        -p "${mgmt_pid}" -o "${OUT}/${name}.sync" 2> "${OUT}/${name}.err" &
    tracer_pid=$!
    until grep -q 'attached' "${OUT}/${name}.err"; do
        if (( waited >= 30 )) || ! kill -0 "${tracer_pid}" 2> /dev/null; then log "strace did not attach: $(head -n 1 "${OUT}/${name}.err")"; return 1; fi
        sleep 1; waited=$(( waited + 1 ))
    done
}

# The number of finished syncs of a trace that took SECONDS or longer: NAME SECONDS
function held_syncs {
    awk -v least="$2" 'match($0, /<[0-9.]+>$/) { if (substr($0, RSTART + 1, RLENGTH - 2) + 0 >= least) n++ } END { print n + 0 }' "${OUT}/$1.sync"
}

# The changes that the management reports as not saved, or nothing when it reports no such number.
function unsaved { get getInstanceMetrics | sed -n 's/.*"MGMT_unsavedChanges":"\([0-9]*\)".*/\1/p'; }

# The names of the file whose status is the text given, by getPVStatus: FILE STATUS
function names_with_status {
    { printf '['; sed 's/.*/{"pv":"&"}/' "$1" | paste -sd ,; printf ']'; } | post 'getPVStatus?reporttype=short' \
        | grep -o '{[^}]*}' | grep -F "\"status\":\"$2\"" | sed -n 's/.*"pvName":"\([^"]*\)".*/\1/p' | sort
}

# Waits until every name of the file is Being archived; 1 at the bound: FILE BOUND
function wait_archived {
    local count deadline
    count="$(wc -l < "$1")"
    deadline=$(( $(now) + $2 ))
    while (( $(names_with_status "$1" 'Being archived' | wc -l) < count )); do
        (( $(now) < deadline )) || return 1
        sleep 5
    done
    return 0
}

port_base="$(printf '%s' "${AA_MGMT_URL}" | sed -n 's#.*:\([0-9]*\)/mgmt$#\1#p')"
: > "${OUT}/results.tsv"
awk -v count="${SAVED_PV_COUNT}" 'BEGIN { for (i = 1; i <= count; i++) printf "SAVED:%02d\n", i }' > "${OUT}/names.txt"
log "${SAVED_PV_COUNT} PVs to archive; reported as not saved before: $(unsaved)"

# ---- PVs archived while the first sync of each thread is held --------------------------------------------------
held=0
if hold_syncs archive "${LONG_HOLD}" when=1; then held=1; fi
( while :; do printf '%s %s\n' "$(now)" "$(unsaved)"; sleep 1; done ) > "${OUT}/unsaved.txt" &
sampler_pid=$!
{ printf '['; sed 's/.*/{"pv":"&","samplingperiod":"1","samplingmethod":"MONITOR"}/' "${OUT}/names.txt" | paste -sd ,; printf ']'; } | post archivePV > "${OUT}/archive.json"
archived=0
if wait_archived "${OUT}/names.txt" "${ARCHIVE_BOUND}"; then archived=1; fi
log "all archived: ${archived}"
deadline=$(( $(now) + WRITTEN_BOUND ))
last="$(unsaved)"
while [[ "${last}" != 0 ]] && (( $(now) < deadline )); do sleep 2; last="$(unsaved)"; done
stop_sampler
stop_tracer
long_syncs="$(held_syncs archive "${LONG_HOLD}")"
most="$(awk '$2 != "" && $2 + 0 > most { most = $2 + 0 } $2 != "" { read = 1 } END { print read ? most + 0 : "none" }' "${OUT}/unsaved.txt")"
sqlite3 -readonly "${DATABASE}" "SELECT pvName FROM PVTypeInfo WHERE pvName LIKE 'SAVED:%' ORDER BY pvName" > "${OUT}/database-before-stop.txt"
log "syncs held for ${LONG_HOLD} s: ${long_syncs}; most changes reported as not saved: ${most}, at the end: ${last:-none}"

# ---- a pause and a removal, each answered, then a stop at once --------------------------------------------------
get "pauseArchivingPV?pv=${REMOVED}" > "${OUT}/pause-before-removal.json"
if ! hold_syncs requests "${SHORT_HOLD}"; then held=0; fi
get "pauseArchivingPV?pv=${PAUSED}" > "${OUT}/pause.json" &
pause_pid=$!
get "deletePV?pv=${REMOVED}&deleteData=false" > "${OUT}/removal.json" &
removal_pid=$!
wait "${pause_pid}" "${removal_pid}"
old_launcher="$(pgrep --ns $$ --nslist net -o -f 'run-local-appliance.bash')"
kill -TERM "${old_launcher}"
while kill -0 "${old_launcher}" 2> /dev/null; do sleep 1; done
wait "${tracer_pid}" 2> /dev/null; tracer_pid=''
short_syncs="$(held_syncs requests "${SHORT_HOLD}")"
cp "${AA_RUN_DIR}/appliance/instances/mgmt/logs/console.log" "${OUT}/mgmt-before-restart.log"
log "answers: pause $(< "${OUT}/pause.json"); removal $(< "${OUT}/removal.json"); syncs held for ${SHORT_HOLD} s: ${short_syncs}"

bash "${REPO}/scripts/run-local-appliance.bash" --war-dir "${AA_RUN_DIR}/wars" --port-base "${port_base}" --tomcat-home "${TOMCAT_HOME}" \
    "${AA_RUN_DIR}/appliance" > "${AA_RUN_DIR}/appliance-restart.log" 2>&1 &
launcher_pid=$!
started=0
deadline=$(( $(now) + READY_BOUND ))
while (( $(now) < deadline )); do
    if get getApplianceInfo | grep -q dataRetrievalURL; then started=1; break; fi
    sleep 2
done
grep -v -x -e "${PAUSED}" -e "${REMOVED}" "${OUT}/names.txt" > "${OUT}/kept.txt"
wait_archived "${OUT}/kept.txt" "${RESTORED_BOUND}" || true
names_with_status "${OUT}/kept.txt" 'Being archived' > "${OUT}/kept-after.txt"
printf '%s\n' "${PAUSED}" "${REMOVED}" > "${OUT}/requested.txt"
get "getPVStatus?pv=${PAUSED},${REMOVED}" > "${OUT}/requested-after.json"
paused_after="$(names_with_status "${OUT}/requested.txt" Paused | paste -sd ' ' -)"
removed_after="$(names_with_status "${OUT}/requested.txt" 'Not being archived' | paste -sd ' ' -)"
log "after the restart: $(wc -l < "${OUT}/kept-after.txt") of $(wc -l < "${OUT}/kept.txt") PVs archived; ${PAUSED} and ${REMOVED}: $(< "${OUT}/requested-after.json")"

# ---- verdicts --------------------------------------------------------------------------------------------------
missing="$(comm -23 <(sort "${OUT}/kept.txt") "${OUT}/kept-after.txt" | paste -sd ' ' -)"
unwritten="$(comm -23 <(sort "${OUT}/names.txt") <(sort "${OUT}/database-before-stop.txt") | paste -sd ' ' -)"
found="${long_syncs} syncs held for ${LONG_HOLD} s; missing in the database before the stop: ${unwritten:-none}; missing after the restart: ${missing:-none}"
if (( ! held || ! archived || ! started || long_syncs == 0 )); then record W1 Incomplete "held ${held}, archived ${archived}, started ${started}; ${found}"
elif [[ -n "${unwritten}${missing}" ]]; then record W1 Failed "${found}"
else record W1 Passed "${found}"; fi

found="answer to the pause: $(tr -d '\n' < "${OUT}/pause.json")"$'\n'"answer to the removal: $(tr -d '\n' < "${OUT}/removal.json")"$'\n'
found+="after the restart paused: ${paused_after:-none}, expected ${PAUSED}; not archived: ${removed_after:-none}, expected ${REMOVED}"
found+=$'\n'"syncs held for ${SHORT_HOLD} s from the requests to the end of the stop: ${short_syncs}"
# Without a held sync a lost change is a finding, because nothing was written, and a kept one proves nothing.
if (( ! held || ! archived || ! started )); then record W2 Incomplete "held ${held}, archived ${archived}, started ${started}; ${found}"
elif [[ "${paused_after}" != "${PAUSED}" || "${removed_after}" != "${REMOVED}" ]] \
    || ! grep -q '"status":"ok"' "${OUT}/pause.json" || ! grep -q '"status":"ok"' "${OUT}/removal.json"; then record W2 Failed "${found}"
elif (( short_syncs == 0 )); then record W2 Incomplete "no sync was held; ${found}"
else record W2 Passed "${found}"; fi

found="most changes reported as not saved while a sync was held: ${most}, expected above 0; after the last write: ${last:-none}, expected 0"
if (( ! held || ! archived || long_syncs == 0 )); then record W3 Incomplete "held ${held}, archived ${archived}; ${found}"
elif [[ "${most}" != none && "${most}" != 0 && "${last}" == 0 ]]; then record W3 Passed "${found}"
else record W3 Failed "${found}"; fi

passed="$(grep -c $'\tPassed\t' "${OUT}/results.tsv")"
failed="$(grep -c $'\tFailed\t' "${OUT}/results.tsv")"
incomplete="$(grep -c $'\tIncomplete\t' "${OUT}/results.tsv")"
verdict=Passed; status=0
if (( failed )); then verdict=Failed; status=1; elif (( incomplete )); then verdict=Incomplete; status=3; fi
printf 'checks %d, passed %d, failed %d, incomplete %d\nVERDICT %s\n' "$(wc -l < "${OUT}/results.tsv")" "${passed}" "${failed}" "${incomplete}" "${verdict}" | tee "${OUT}/summary.txt"
exit "${status}"
