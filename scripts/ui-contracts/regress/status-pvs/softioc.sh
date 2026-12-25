#!/bin/sh
# The soft IOC of ui-appliance.sh with one more record, STATUS:FAST, which posts at 10 Hz and so overflows the sample buffer
# of an archive request with a sampling period of 1 s. Called as: softioc.sh -S -d PVS_DB; T1_SOFTIOC names the softIocPVX.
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
fast="$(dirname "$generated")/status-fast.db"
printf 'record(calc, "STATUS:FAST") { field(SCAN, ".1 second") field(INPA, "STATUS:FAST") field(CALC, "A+1") }\n' > "$fast"
exec "$T1_SOFTIOC" -S -d "$generated" -d "$fast"
