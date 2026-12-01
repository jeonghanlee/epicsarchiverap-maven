#!/bin/bash
# One mutation series of the contract of the Image tab (step 5): the unchanged tree first, then each mutated copy of
# the static content (--source-root), one appliance run each. Per run it keeps the log, the results file and the SHA-256 of the files the
# appliance served, beside the SHA-256 recorded for the copy, then removes the run folder. Mutant copies are built beforehand:
#   perl build-mutants.pl ./mutations5.pl REPO/src/main/org/epics/archiverappliance WORK/waveform/mutants5 [ID...]
# Usage: run-series5.sh SERIES_NAME ID...   (WAR_SOURCE selects the WARs; the output is
# WORK/waveform/series/SERIES_NAME)
set -u
source "$(dirname "${BASH_SOURCE[0]}")/../common.sh"
readonly SERIES="${1:?series name}"
shift
readonly MUTANTS="${WORK}/waveform/mutants5"
readonly OUT="${WORK}/waveform/series/${SERIES}"
readonly RUN="${WORK}/series-${SERIES}-run"

# The Image tab archives large frames: the heaps of the engine and the retrieval are raised, and the picture fixtures are added.
read -r -a appliance_options <<< "${APPLIANCE_OPTIONS:---retrieval-heap 1g --engine-heap 1g}"
export KINDS_EXTRA="${KINDS_EXTRA:-SR:GEN:IMG:LASER=laser SR:GEN:IMG:ALS=als SR:GEN:IMG:AIRY=airy SR:GEN:IMG:SCREEN=screen SR:GEN:IMG:BOUND=bound}"

function run_one {
    local id="$1" status root_option=()
    if [[ "${id}" != baseline ]]; then
        root_option=(--source-root "${MUTANTS}/${id}/root")
    fi
    rm -rf "${RUN}"
    CONTRACT_DIR="${CONTRACTS_DIR}" DRIVER=waveform/step5-driver.cjs EXPECT=waveform/expect5.pl sh scripts/ui-appliance.sh --count 10 "${appliance_options[@]}" \
        --working-tree "${root_option[@]}" --war-source "${WAR_SOURCE}" --tomcat-home "${TOMCAT_HOME}" \
        --softioc "${CONTRACTS_DIR}/softioc-fixtures.sh" --run-dir "${RUN}" --settle 0 -- sh "${CONTRACTS_DIR}/contract-command.sh" \
        > "${OUT}/${id}.log" 2>&1
    status=$?
    printf 'exit=%s\n' "${status}" > "${OUT}/${id}.status"
    cp "${RUN}/contract5-results.json" "${OUT}/${id}-results.json" 2> /dev/null
    find "${RUN}/appliance/instances" -name image.js -path '*webapps*' -exec sha256sum {} \; 2> /dev/null > "${OUT}/${id}.served-sha256"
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
