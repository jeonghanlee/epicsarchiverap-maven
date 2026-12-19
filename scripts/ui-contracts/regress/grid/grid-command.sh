#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh, whose soft IOC (m2/softioc-with-fixture.sh) already serves the
# shipped fixture records: archives ten of them on the appliance, waits for samples, then runs the browser driver of the
# Trend split by signal. Environment from ui-appliance.sh: AA_MGMT_URL, AA_RUN_DIR. T1_SETTLE names the seconds to
# collect samples before the driver starts.
set -eu
driver_dir=$(cd "$(dirname "$0")" && pwd)
settle=${T1_SETTLE:-150}
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }

post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
# The same ten names, in the same order, as PVS of grid-driver.cjs.
pvs='SR:BPM:01:X SR:BPM:01:Y SR:BEAM:CURRENT SR:BEAM:LIFETIME SR:RF:CAV1:TEMP SR:RF:CAV1:POWER SR:RF:CAV2:TEMP SR:RF:CAV2:POWER SR:VAC:01:PRESSURE SR:TICK'
count=0
printf '[' > "$AA_RUN_DIR/grid-archive.json"
printf '[' > "$AA_RUN_DIR/grid-status.json"
for pv in $pvs; do
    [ "$count" -eq 0 ] || { printf ',' >> "$AA_RUN_DIR/grid-archive.json"; printf ',' >> "$AA_RUN_DIR/grid-status.json"; }
    printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$pv" >> "$AA_RUN_DIR/grid-archive.json"
    printf '{"pv":"%s"}' "$pv" >> "$AA_RUN_DIR/grid-status.json"
    count=$((count + 1))
done
printf ']' >> "$AA_RUN_DIR/grid-archive.json"
printf ']' >> "$AA_RUN_DIR/grid-status.json"
post archivePV < "$AA_RUN_DIR/grid-archive.json" > "$AA_RUN_DIR/grid-archive-response.json"
log "archive requested"
waited=0
while :; do
    found=$(post 'getPVStatus?reporttype=short' < "$AA_RUN_DIR/grid-status.json" | grep -o 'Being archived' | wc -l)
    [ "$found" -lt "$count" ] || break
    sleep 5
    waited=$((waited + 5))
    [ "$waited" -le 300 ] || { log "only $found of $count fixture PVs archived after 300 s"; exit 1; }
done
log "fixture PVs being archived; collecting samples for $settle s"
sleep "$settle"
log "running the grid browser driver"
node "$driver_dir/grid-driver.cjs"
