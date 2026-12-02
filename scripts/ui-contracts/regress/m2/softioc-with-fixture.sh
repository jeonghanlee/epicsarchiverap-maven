#!/bin/sh
# The soft IOC of ui-appliance.sh, extended with the shipped fixture of src/resources/test: one IOC loads the records
# of st.cmd (ConsoleChartPVs.db and its record-change file) and the generated database the script passes with -d.
# Called as: softioc-with-fixture.sh -S -d PVS_DB
set -eu
fixture=$(cd "$(dirname "$0")/../../../.." && pwd)/src/resources/test
generated=''
while [ $# -gt 0 ]; do
    case "$1" in
        -d) generated=$2; shift ;;
        -S) ;;
        *) ;;
    esac
    shift
done
[ -n "$generated" ] || { echo 'softioc-with-fixture.sh: no -d database' >&2; exit 2; }
cmd=$(mktemp "${TMPDIR:-/tmp}/st-combined.XXXXXX")
sed '/^iocInit/d' "$fixture/st.cmd" > "$cmd"
printf 'dbLoadRecords("%s")\niocInit\n' "$generated" >> "$cmd"
cd "$fixture"
exec "$T1_SOFTIOC" -S "$cmd"
