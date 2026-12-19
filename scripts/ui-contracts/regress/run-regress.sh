#!/bin/bash
# Integration run of the browser contracts and drivers of the Analyzer, one appliance at a time, on the WARs of WAR_SOURCE:
# the three contracts of the Waveform page, the drivers of M3, M4 and M2 of release Ahsoka, the driver of the Trend split by signal, the contract
# of step 6 of M5 and the contract of M42.
# Usage: bash run-regress.sh LABEL [NAME...]    run the named runs (default: all, in the order of the list), WORK/LABEL-NAME is the run folder
#        bash run-regress.sh --list             print the names, the kinds and the expected result lines
# For each run it prints the result lines of the log beside the expected ones and the word match or DIFFERS; the exit status is 1 when a run
# differs or fails to start. Locations and tools come from ../common.sh (REPO, WORK, WAR_SOURCE, TOMCAT_HOME, ...). The contract of
# the Peaks view needs ROOT (ROOT_BIN or root in PATH), as does the M42 contract.
set -u
source "$(dirname "${BASH_SOURCE[0]}")/../common.sh"
readonly REGRESS_DIR="${CONTRACTS_DIR}/regress"

# name|kind|folder under regress (or the driver of a contract)|command or expect script|soft IOC|expected result lines (joined by ;)
readonly RUNS=(
    "step3-contract|contract|waveform/step3-driver.cjs|waveform/expect3.pl||declared 106, ran 106, failed 0, not run none, incomplete 0;VERDICT Passed"
    "step4-contract|contract|waveform/step4-driver.cjs|waveform/expect4.pl||declared 64, ran 64, failed 0, not run none, incomplete 0;VERDICT Passed"
    "step5-contract|image|waveform/step5-driver.cjs|waveform/expect5.pl||declared 49, ran 49, failed 0, not run none, incomplete 0;VERDICT Passed"
    "m3step3|legacy|m3/step3|step3-command.sh|m3/softioc-m3.sh|checks 47, failed 0, page errors 0"
    "m3step3t|legacy|m3/step3t|step3t-command.sh|m3/softioc-m3.sh|checks 57, failed 0, page errors 0"
    "m3step4|legacy|m3/step4|step4-command.sh|m3/softioc-m3.sh|checks 46, failed 0, page errors 0"
    "m3step5|legacy|m3/step5|step5-command.sh|m3/softioc-m3.sh|checks 59, failed 0, page errors 0"
    "m3step6|legacy|m3/step6|step6-command.sh|m3/softioc-m3.sh|checks 29, failed 0, page errors 0"
    "m4step3|legacy|m4/step3|step3-command.sh|m3/softioc-m3.sh|checks 41, failed 0, page errors 0"
    "m4step4|legacy|m4/step4|step4-command.sh|m3/softioc-m3.sh|checks 40, failed 5, page errors 0"
    "m4step5|legacy|m4/step5|step5-command.sh|m3/softioc-m3.sh|checks 61, failed 0, page errors 0"
    "m4step6|legacy|m4/step6|step6-command.sh|m3/softioc-m3.sh|checks 19, failed 0, page errors 0"
    "m4step7|legacy|m4/step7|step7-command.sh|m3/softioc-m3.sh|checks 20, failed 0, page errors 0"
    "m2t3|legacy|m2|t3-command.sh|m2/softioc-with-fixture.sh|checks 67, failed 0, page errors 0;checks 19, failed 0, page errors 0;checks 25, failed 0, page errors 0"
    "grid|legacy|grid|grid-command.sh|m2/softioc-with-fixture.sh|checks 32, failed 0, page errors 0"
    "m5step6|step6|m5/step6|contract-command.sh|m5/step6/softioc-m5.sh|declared 21, ran 22, failed 0, not run none, incomplete 0;VERDICT Passed"
    "m42step5|working|m42|step5-command.sh|m3/softioc-m3.sh|checks 50, failed 0, page errors 0"
)

# The result lines of a log, joined by ';'.
function result_lines {
    local log="$1"
    grep -E '^(checks|declared|VERDICT)' "${log}" 2> /dev/null | paste -sd ';' -
}

# Prints one line for a finished run and returns 1 when it differs from the expected lines.
function report_run {
    local name="$1" code="$2" log="$3" expected="$4" got verdict="match"
    got="$(result_lines "${log}")"
    if [[ "${got}" != "${expected}" ]]; then
        verdict="DIFFERS"
    fi
    printf '== %s exit %s %s\n   got:      %s\n   expected: %s\n' "${name}" "${code}" "${verdict}" "${got:-none}" "${expected}"
    [[ "${verdict}" == match ]]
}

# One appliance run of a command script: kind legacy runs on the WAR content, the other kinds on the static content of the working tree.
function appliance_run {
    local name="$1" kind="$2" folder="$3" command="$4" softioc="$5" run_dir="$6" log="$7"
    local tree_option=() driver_option=()
    if [[ "${kind}" != legacy ]]; then
        tree_option=(--working-tree)
    fi
    if [[ "${kind}" == step6 ]]; then
        driver_option=("CONTRACT_DIR=${REGRESS_DIR}/${folder}" "DRIVER=contract-driver.cjs")
    fi
    (
        cd "${REPO}" || exit 2
        env "DRIVER_DIR=${REGRESS_DIR}/${folder}" "${driver_option[@]}" sh scripts/ui-appliance.sh --count 10 "${tree_option[@]}" \
            --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" --softioc "${REGRESS_DIR}/${softioc}" --run-dir "${run_dir}" --settle 0 \
            -- sh "${REGRESS_DIR}/${folder}/${command}" > "${log}" 2>&1
    )
}

function run_named {
    local label="$1" entry="$2" name kind folder command softioc expected code=0 log run_dir
    IFS='|' read -r name kind folder command softioc expected <<< "${entry}"
    log="${WORK}/${label}-${name}.log"
    run_dir="${WORK}/${label}-${name}"
    printf '== %s start %s\n' "${name}" "$(date +%T)"
    case "${kind}" in
        contract)
            bash "${CONTRACTS_DIR}/run.sh" "${label}-${name}" "${folder}" "${command}" > /dev/null || code=$?
            ;;
        image)
            KINDS_EXTRA="SR:GEN:IMG:LASER=laser SR:GEN:IMG:ALS=als SR:GEN:IMG:AIRY=airy SR:GEN:IMG:SCREEN=screen SR:GEN:IMG:BOUND=bound" \
                APPLIANCE_OPTIONS="--retrieval-heap 1g --engine-heap 1g" \
                bash "${CONTRACTS_DIR}/run.sh" "${label}-${name}" "${folder}" "${command}" > /dev/null || code=$?
            ;;
        *)
            appliance_run "${name}" "${kind}" "${folder}" "${command}" "${softioc}" "${run_dir}" "${log}" || code=$?
            ;;
    esac
    report_run "${name}" "${code}" "${log}" "${expected}"
}

function main {
    local label="${1:-}" entry name kind expected wanted status=0 found
    local -a names=()
    if [[ "${label}" == --list ]]; then
        for entry in "${RUNS[@]}"; do
            IFS='|' read -r name kind _ _ _ expected <<< "${entry}"
            printf '%-15s %-9s %s\n' "${name}" "${kind}" "${expected}"
        done
        return 0
    fi
    [[ -n "${label}" ]] || { printf 'usage: run-regress.sh LABEL [NAME...] | --list\n' >&2; return 2; }
    shift
    names=("$@")
    for wanted in "${names[@]}"; do
        found=0
        for entry in "${RUNS[@]}"; do
            [[ "${entry%%|*}" == "${wanted}" ]] && found=1
        done
        [[ "${found}" -eq 1 ]] || { printf 'run-regress.sh: no run named %s (see --list)\n' "${wanted}" >&2; return 2; }
    done
    prepare_environment || return 1
    for entry in "${RUNS[@]}"; do
        name="${entry%%|*}"
        if [[ "${#names[@]}" -gt 0 ]]; then
            found=0
            for wanted in "${names[@]}"; do
                [[ "${wanted}" == "${name}" ]] && found=1
            done
            [[ "${found}" -eq 1 ]] || continue
        fi
        run_named "${label}" "${entry}" || status=1
    done
    printf '== run-regress end %s status %s\n' "$(date +%T)" "${status}"
    return "${status}"
}

main "$@"
exit $?
