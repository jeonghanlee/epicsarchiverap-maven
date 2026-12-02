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
log "oracle"
IN="$AA_RUN_DIR/oracle-input"
python3 -I "$DRIVER_DIR/step5_prepare.py" "$AA_RUN_DIR" "$IN" "$DRIVER_DIR/hist-starts.txt" || exit 1
(cd "$DRIVER_DIR" && env ROOT_INCLUDE_PATH="$REPO/src/test/js/analyzer/reference" "${ROOT_BIN:-root}" -l -b -q "step5_oracle.C(\"$IN\")" > "$AA_RUN_DIR/root.log" 2>&1) || { log "root failed"; exit 1; }
[ -s "$IN/step5-oracle.json" ] || { log "no oracle output"; exit 1; }
log "running the driver"
node "$DRIVER_DIR/${DRIVER:-step5-driver.cjs}"
status=$?
log "driver exit $status"
exit "$status"
