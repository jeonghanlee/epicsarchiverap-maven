#!/bin/sh
# The soft IOC of ui-appliance.sh for the check of the engine heap: one IOC loads the generated database the script passes
# with -d and the four waveform records of large-array.db. Called as: large-array-softioc.sh -S -d PVS_DB;
# LARGE_ARRAY_SOFTIOC names the softIoc or softIocPVX to run (default: the first found in PATH).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
generated=''
while [ $# -gt 0 ]; do
    case "$1" in
        -d) generated=$2; shift ;;
        *) ;;
    esac
    shift
done
[ -n "$generated" ] || { echo 'large-array-softioc.sh: no -d database' >&2; exit 2; }
softioc=${LARGE_ARRAY_SOFTIOC:-$(command -v softIoc || command -v softIocPVX || true)}
if [ -z "$softioc" ] || [ ! -x "$softioc" ]; then echo 'large-array-softioc.sh: no soft IOC: set LARGE_ARRAY_SOFTIOC' >&2; exit 2; fi
cmd="$(dirname "$generated")/large-array-st.cmd"
printf 'dbLoadRecords("%s")\ndbLoadRecords("%s/large-array.db")\niocInit\n' "$generated" "$here" > "$cmd"
exec "$softioc" -S "$cmd"
