#!/bin/sh
# The soft IOC of ui-appliance.sh with a gate record, DROP:GATE, and DROPPED_PV_COUNT records of 1 Hz, DROP:0001 onwards, whose
# value changes, and so is posted, only while the gate is 1. Called as: softioc.sh -S -d PVS_DB; T1_SOFTIOC names the softIocPVX.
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
gated="$(dirname "$generated")/dropped-pages.db"
awk -v count="${DROPPED_PV_COUNT:-1040}" 'BEGIN {
    printf "record(longout, \"DROP:GATE\") { field(VAL, \"0\") field(PINI, \"YES\") }\n"
    for (i = 1; i <= count; i++) printf "record(calc, \"DROP:%04d\") { field(SCAN, \"1 second\") field(INPA, \"DROP:%04d\") field(INPB, \"DROP:GATE\") field(CALC, \"A+B\") }\n", i, i
}' > "$gated"
exec "$T1_SOFTIOC" -S -d "$generated" -d "$gated"
