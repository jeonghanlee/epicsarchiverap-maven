#!/bin/sh
# The soft IOC of ui-appliance.sh with SAVED_PV_COUNT more records of 1 Hz, SAVED:01 onwards, which command.bash archives.
# Called as: softioc.sh -S -d PVS_DB; T1_SOFTIOC names the softIocPVX.
set -eu
generated=''
while [ $# -gt 0 ]; do
    case "$1" in
        -d) generated=$2; shift ;;
        *) ;;
    esac
    shift
done
[ -n "$generated" ] || { echo 'softioc.sh: no -d database' >&2; exit 2; }
saved="$(dirname "$generated")/config-write.db"
awk -v count="$SAVED_PV_COUNT" 'BEGIN {
    for (i = 1; i <= count; i++) printf "record(calc, \"SAVED:%02d\") { field(SCAN, \"1 second\") field(INPA, \"SAVED:%02d\") field(CALC, \"A+1\") }\n", i, i
}' > "$saved"
exec "$T1_SOFTIOC" -S -d "$generated" -d "$saved"
