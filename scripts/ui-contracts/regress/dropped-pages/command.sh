#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh (soft IOC: softioc.sh): archives the DROPPED_PV_COUNT gated records with a
# sampling period of 10 s, for which the engine gives a sample buffer of 2 samples, waits until all are being archived and runs
# the browser contract driver.cjs, which opens and closes the gate.
# Environment: AA_MGMT_URL, AA_RUN_DIR (from ui-appliance.sh); REPO, DROPPED_PV_COUNT; PVXS_BIN, PLAYWRIGHT_CORE and CHROME_PATH for the driver.
# Exit status: that of the driver; 1 when the PVs are not being archived within the bound.
set -u
cd "$REPO" || exit 2
driver_dir=$(cd "$(dirname "$0")" && pwd)
out="$AA_RUN_DIR/dropped-pages"
mkdir -p "$out" || exit 2
count="${DROPPED_PV_COUNT:-1040}"
archive_bound=900
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }

awk -v count="$count" 'BEGIN {
    printf "["
    for (i = 1; i <= count; i++) printf "%s{\"pv\":\"DROP:%04d\",\"samplingperiod\":\"10\",\"samplingmethod\":\"MONITOR\"}", (i > 1 ? "," : ""), i
    print "]"
}' > "$out/archive.json"
awk -v count="$count" 'BEGIN {
    printf "["
    for (i = 1; i <= count; i++) printf "%s{\"pv\":\"DROP:%04d\"}", (i > 1 ? "," : ""), i
    print "]"
}' > "$out/status.json"
post archivePV < "$out/archive.json" > "$out/archive-response.json"
log "archive of $count PVs requested"
waited=0
while :; do
    found=$(post 'getPVStatus?reporttype=short' < "$out/status.json" | grep -o 'Being archived' | wc -l)
    [ "$found" -lt "$count" ] || break
    sleep 10
    waited=$((waited + 10))
    [ "$waited" -le "$archive_bound" ] || { log "only $found of $count PVs archived after $archive_bound s"; exit 1; }
done
log "$count PVs being archived after $waited s"
log "running the browser contract"
node "$driver_dir/driver.cjs"
status=$?
log "driver exit $status"
exit "$status"
