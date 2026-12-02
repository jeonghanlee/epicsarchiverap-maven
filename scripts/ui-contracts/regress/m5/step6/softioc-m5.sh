#!/bin/sh
# The soft IOC of ui-appliance.sh, extended with the shipped fixtures of src/resources/test: one IOC loads the records of
# st.cmd (ConsoleChartPVs.db and its record-change file), AnalyzerToolPVs.db and the generated database the script passes
# with -d. Called as: softioc-m3.sh -S -d PVS_DB; T1_SOFTIOC names the softIocPVX.
set -eu
fixture=$(cd "$(dirname "$0")/../../../../.." && pwd)/src/resources/test
generated=''
while [ $# -gt 0 ]; do
    case "$1" in
        -d) generated=$2; shift ;;
        *) ;;
    esac
    shift
done
[ -n "$generated" ] || { echo 'softioc-m3.sh: no -d database' >&2; exit 2; }
cmd=$(mktemp "${TMPDIR:-/tmp}/st-m3.XXXXXX")
sed '/^iocInit/d' "$fixture/st.cmd" > "$cmd"
printf 'dbLoadRecords("%s/AnalyzerToolPVs.db")\ndbLoadRecords("%s")\niocInit\n' "$fixture" "$generated" >> "$cmd"
cd "$fixture"
exec "$T1_SOFTIOC" -S "$cmd"
