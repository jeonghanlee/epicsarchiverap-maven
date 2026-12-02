#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh (soft IOC: softioc-m3.sh): archives the generated records of M3 and M4,
# writes the generated history of every kind into the LTS stores through AnalyzerFixtureData, and reads each back through
# getData.json to compare with the CSV the generator wrote (T7). Environment: AA_MGMT_URL, AA_RUN_DIR, JAVA_HOME, GEN_CP, REPO, DRIVER_DIR.
set -u
cd "$REPO" || exit 2
log() { printf '%s %s\n' "$(TZ=America/Los_Angeles date +%H:%M:%S)" "$*"; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
get() { curl -s --noproxy '*' -m 120 "$1"; }
retrieval=$(get "$AA_MGMT_URL/bpl/getApplianceInfo" | sed -n 's/.*"dataRetrievalURL":"\([^"]*\)".*/\1/p' | sed 's#\\/#/#g; s#/bpl/\{0,1\}$##')
KINDS='SR:GEN:NORMAL=normal SR:GEN:SINE=sine SR:GEN:PATTERN=pattern SR:GEN:TARGET=target SR:GEN:CORR:A=corra SR:GEN:CORR:B=corrb SR:GEN:SLOW=slow'
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16; do KINDS="$KINDS SR:GEN:BASIS:$n=basis:${n#0}"; done
PVS=$(for k in $KINDS; do printf '%s ' "${k%%=*}"; done)
printf '[' > "$AA_RUN_DIR/archive.json"; first=1
for pv in $PVS SR:OP:MESSAGE SR:BEAM:CURRENT SR:BPM:01:X; do
    [ "$first" -eq 1 ] || printf ',' >> "$AA_RUN_DIR/archive.json"
    printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$pv" >> "$AA_RUN_DIR/archive.json"; first=0
done
printf ']' >> "$AA_RUN_DIR/archive.json"
post archivePV < "$AA_RUN_DIR/archive.json" > "$AA_RUN_DIR/archive-response.json"
wanted=$(($(echo $PVS | wc -w) + 3))
waited=0
while :; do
    found=$(sed 's/"samplingperiod":"1","samplingmethod":"MONITOR"//g' "$AA_RUN_DIR/archive.json" | post 'getPVStatus?reporttype=short' | grep -o 'Being archived' | wc -l)
    [ "$found" -lt "$wanted" ] || break
    sleep 5; waited=$((waited + 5))
    [ "$waited" -le 600 ] || { log "only $found of $wanted PVs archived after 600 s"; exit 1; }
done
log "$found PVs being archived"
now=$(date -u +%s)
end=$((now - now % 86400))
for pair in $KINDS; do
    pv=${pair%%=*}; kind=${pair#*=}
    get "$AA_MGMT_URL/bpl/getPVTypeInfo?pv=$pv" > "$AA_RUN_DIR/typeinfo-$(echo "$kind" | tr ':' '-').json"
    lts=$(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1]))
print(next(u for u in d['dataStores'] if 'name=LTS' in u))" "$AA_RUN_DIR/typeinfo-$(echo "$kind" | tr ':' '-').json" | sed "s#\${ARCHAPPL_LONG_TERM_FOLDER}#$AA_RUN_DIR/appliance/stores/lts#")
    [ -n "$lts" ] || { log "no LTS store in the type info of $pv"; exit 1; }
    "$JAVA_HOME/bin/java" -cp "$GEN_CP" org.epics.archiverappliance.retrieval.AnalyzerFixtureData "$kind" "$pv" "$lts" "$AA_RUN_DIR/generated-$(echo "$kind" | tr ':' '-').csv" "$end" 2>&1 | grep '^generated'
done
echo "$end" > "$AA_RUN_DIR/window-end.txt"
log "retrieving the means the page asks for"
from_iso=$(date -u -d "@$((end - 259200))" +%Y-%m-%dT%H:%M:%S.000Z)
to_iso=$(date -u -d "@$end" +%Y-%m-%dT%H:%M:%S.000Z)
MEAN_PVS="SR:GEN:TARGET SR:GEN:CORR:A SR:GEN:CORR:B SR:GEN:SLOW"
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16; do MEAN_PVS="$MEAN_PVS SR:GEN:BASIS:$n"; done
for seconds in 600 60; do
    for pv in $MEAN_PVS; do
        curl -s --noproxy '*' -m 120 -G "$retrieval/data/getData.json" --data-urlencode "pv=meanSample_${seconds}($pv)" --data-urlencode "from=$from_iso" --data-urlencode "to=$to_iso" > "$AA_RUN_DIR/means-$(echo "$pv" | tr ':' '_')-$seconds.json"
    done
done
log "oracle"
python3 -I "$DRIVER_DIR/step5-oracle.py" "$AA_RUN_DIR" "$end" || exit 1
log "running the Dependency driver"
node "$DRIVER_DIR/step5-driver.cjs"
status=$?
log "driver exit $status"
exit "$status"
