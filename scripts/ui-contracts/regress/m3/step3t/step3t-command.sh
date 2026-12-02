#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh (soft IOC: softioc-m3.sh): archives the generated records, a string
# record and the beam current, writes the generated history into the LTS stores through AnalyzerFixtureData, computes the
# oracle numbers with NumPy and SciPy and runs the browser driver of the Trend additions. Environment: AA_MGMT_URL,
# AA_RUN_DIR, JAVA_HOME, GEN_CP, REPO, DRIVER_DIR (the folder of this script).
set -u
cd "$REPO" || exit 2
log() { printf '%s %s\n' "$(TZ=America/Los_Angeles date +%H:%M:%S)" "$*"; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
get() { curl -s --noproxy '*' -m 120 "$1"; }
retrieval=$(get "$AA_MGMT_URL/bpl/getApplianceInfo" | sed -n 's/.*"dataRetrievalURL":"\([^"]*\)".*/\1/p' | sed 's#\\/#/#g; s#/bpl/\{0,1\}$##')
PVS='SR:GEN:NORMAL SR:GEN:SINE SR:GEN:PATTERN SR:OP:MESSAGE SR:BEAM:CURRENT SR:BPM:01:X'
printf '[' > "$AA_RUN_DIR/archive.json"; first=1
for pv in $PVS; do
    [ "$first" -eq 1 ] || printf ',' >> "$AA_RUN_DIR/archive.json"
    printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$pv" >> "$AA_RUN_DIR/archive.json"; first=0
done
printf ']' >> "$AA_RUN_DIR/archive.json"
post archivePV < "$AA_RUN_DIR/archive.json" > "$AA_RUN_DIR/archive-response.json"
waited=0
while :; do
    found=$(printf '[{"pv":"SR:GEN:NORMAL"},{"pv":"SR:GEN:SINE"},{"pv":"SR:GEN:PATTERN"},{"pv":"SR:OP:MESSAGE"},{"pv":"SR:BEAM:CURRENT"},{"pv":"SR:BPM:01:X"}]' | post 'getPVStatus?reporttype=short' | grep -o 'Being archived' | wc -l)
    [ "$found" -lt 6 ] || break
    sleep 5; waited=$((waited + 5))
    [ "$waited" -le 300 ] || { log "only $found of 6 PVs archived after 300 s"; exit 1; }
done
log "PVs being archived"
now=$(date -u +%s)
end=$((now - now % 86400))
for kind in normal sine pattern; do
    pv="SR:GEN:$(echo "$kind" | tr a-z A-Z)"
    get "$AA_MGMT_URL/bpl/getPVTypeInfo?pv=$pv" > "$AA_RUN_DIR/typeinfo-$kind.json"
    lts=$(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1]))
print(next(u for u in d['dataStores'] if 'name=LTS' in u))" "$AA_RUN_DIR/typeinfo-$kind.json" | sed "s#\${ARCHAPPL_LONG_TERM_FOLDER}#$AA_RUN_DIR/appliance/stores/lts#")
    [ -n "$lts" ] || { log "no LTS store in the type info of $pv"; exit 1; }
    "$JAVA_HOME/bin/java" -cp "$GEN_CP" org.epics.archiverappliance.retrieval.AnalyzerFixtureData "$kind" "$pv" "$lts" "$AA_RUN_DIR/generated-$kind.csv" "$end" 2>&1 | grep '^generated'
done
echo "$end" > "$AA_RUN_DIR/window-end.txt"
log "oracle"
python3 -I "$DRIVER_DIR/step3t-oracle.py" "$AA_RUN_DIR" "$end" || exit 1
log "waiting 90 s for recent samples of the live records"
sleep 90
log "running the Trend additions driver"
node "$DRIVER_DIR/step3t-driver.cjs"
status=$?
log "driver exit $status"
exit "$status"
