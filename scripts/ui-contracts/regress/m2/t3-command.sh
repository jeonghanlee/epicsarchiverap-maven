#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh, whose soft IOC (softioc-with-fixture.sh) already serves the
# shipped fixture records: archives three of them on the appliance, waits for samples, then runs the T3 browser driver
# of the Export tab. Environment from ui-appliance.sh: AA_MGMT_URL, AA_RUN_DIR. T1_SETTLE names the seconds to
# collect samples before the driver starts.
set -eu
driver_dir=$(cd "$(dirname "$0")" && pwd)
settle=${T1_SETTLE:-150}
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }

post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
pvs='SR:BEAM:CURRENT SR:RF:CAV1:TEMP SR:VAC:01:PRESSURE SR:TICK'
printf '[' > "$AA_RUN_DIR/t3-archive.json"
first=1
for pv in $pvs; do
    [ "$first" -eq 1 ] || printf ',' >> "$AA_RUN_DIR/t3-archive.json"
    printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$pv" >> "$AA_RUN_DIR/t3-archive.json"
    first=0
done
printf ']' >> "$AA_RUN_DIR/t3-archive.json"
post archivePV < "$AA_RUN_DIR/t3-archive.json" > "$AA_RUN_DIR/t3-archive-response.json"
log "archive requested"
waited=0
while :; do
    found=$(printf '[{"pv":"SR:BEAM:CURRENT"},{"pv":"SR:RF:CAV1:TEMP"},{"pv":"SR:VAC:01:PRESSURE"},{"pv":"SR:TICK"}]' | post 'getPVStatus?reporttype=short' | grep -o 'Being archived' | wc -l)
    [ "$found" -lt 4 ] || break
    sleep 5
    waited=$((waited + 5))
    [ "$waited" -le 300 ] || { log "only $found of 4 fixture PVs archived after 300 s"; exit 1; }
done
log "fixture PVs being archived; collecting samples for $settle s"
sleep "$settle"
# Both drivers run even when the first fails; the exit status reports any failure.
status=0
log "running the T1 browser driver"
node "$driver_dir/t1-driver.cjs" || status=$?
log "running the T3 browser driver"
node "$driver_dir/t3-driver.cjs" || status=$?
log "running the T4 browser driver"
node "$driver_dir/t4-driver.cjs" || status=$?
exit "$status"
