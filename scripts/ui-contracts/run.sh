#!/bin/bash
# Runs one contract driver on one appliance: bash run.sh LABEL DRIVER [EXPECT]
#   LABEL   name of the run; the run folder is WORK/LABEL and the log is WORK/LABEL.log
#   DRIVER  driver path relative to this folder, such as waveform/step3-driver.cjs
#   EXPECT  optional expected-value script relative to this folder, such as waveform/expect3.pl
# Locations and tools come from common.sh and can be overridden from the environment (WORK, WAR_SOURCE, TOMCAT_HOME, ...).
set -u
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
label="${1:?label}"
driver="${2:?driver}"
expect="${3:-}"
status=0
# APPLIANCE_OPTIONS adds launcher options, such as "--retrieval-heap 1g --engine-heap 1g" for the contracts that archive large images.
read -r -a extra_options <<< "${APPLIANCE_OPTIONS:-}"
prepare_environment || exit 1
cd "${REPO}" || exit 1
CONTRACT_DIR="${CONTRACTS_DIR}" DRIVER="${driver}" EXPECT="${expect}" sh scripts/ui-appliance.sh --count 10 "${extra_options[@]}" --war-source "${WAR_SOURCE}" \
    --working-tree --tomcat-home "${TOMCAT_HOME}" --softioc "${CONTRACTS_DIR}/softioc-fixtures.sh" --run-dir "${WORK}/${label}" \
    --settle 0 -- sh "${CONTRACTS_DIR}/contract-command.sh" > "${WORK}/${label}.log" 2>&1 || status=$?
printf 'exit %s\n' "${status}"
grep -E '^VERDICT|^declared' "${WORK}/${label}.log"
exit "${status}"
