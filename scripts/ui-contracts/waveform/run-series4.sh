#!/bin/bash
# One mutation series of the contract of the Difference, Spectrum and Peaks views (step 4): the unchanged tree first, then each mutated copy of
# the static content (--source-root), one appliance run each. Per run it keeps the log, the results file and the SHA-256 of the files the
# appliance served, beside the SHA-256 recorded for the copy, then removes the run folder. Mutant copies are built beforehand:
#   perl build-mutants.pl ./mutations4.pl REPO/src/main/org/epics/archiverappliance WORK/waveform/mutants4 [ID...]
# Usage: run-series4.sh SERIES_NAME ID...   (WAR_SOURCE selects the WARs; ROOT must be reachable as for expect4.pl; the output is
# WORK/waveform/series/SERIES_NAME)
set -u
source "$(dirname "${BASH_SOURCE[0]}")/../common.sh"
readonly SERIES="${1:?series name}"
shift
readonly MUTANTS="${WORK}/waveform/mutants4"
readonly OUT="${WORK}/waveform/series/${SERIES}"
readonly RUN="${WORK}/series-${SERIES}-run"

function run_one {
    local id="$1" status root_option=() f
    if [[ "${id}" != baseline ]]; then
        root_option=(--source-root "${MUTANTS}/${id}/root")
    fi
    rm -rf "${RUN}"
    CONTRACT_DIR="${CONTRACTS_DIR}" DRIVER=waveform/step4-driver.cjs EXPECT=waveform/expect4.pl sh scripts/ui-appliance.sh --count 10 \
        --working-tree "${root_option[@]}" --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
        --softioc "${CONTRACTS_DIR}/softioc-fixtures.sh" --run-dir "${RUN}" --settle 0 -- sh "${CONTRACTS_DIR}/contract-command.sh" \
        > "${OUT}/${id}.log" 2>&1
    status=$?
    printf 'exit=%s\n' "${status}" > "${OUT}/${id}.status"
    cp "${RUN}/contract4-results.json" "${OUT}/${id}-results.json" 2> /dev/null
    {
        for f in waveform.js array.js spectrum.js search.js; do
            find "${RUN}/appliance/instances" -name "${f}" -path '*webapps*' -exec sha256sum {} \; 2> /dev/null
        done
    } > "${OUT}/${id}.served-sha256"
    rm -rf "${RUN}"
    return 0
}

mkdir -p "${OUT}"
prepare_environment || exit 1
cd "${REPO}" || exit 1
for id in baseline "$@"; do
    run_one "${id}"
done
printf 'done\n' > "${OUT}/finished"
