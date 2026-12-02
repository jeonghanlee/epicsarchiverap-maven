#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh (soft IOC: softioc-m5.sh): archives the wave, its axis and its sampling frequency,
# the blob image and its width and height PVs, writes their frames into the LTS store through AnalyzerFixtureData, records the SHA-256
# of the static content the appliance serves and of the tools, and runs the driver named by DRIVER (the contract driver by default).
# Environment: AA_MGMT_URL, AA_RUN_DIR, JAVA_HOME, GEN_CP, REPO, CONTRACT_DIR, DRIVER.
set -u
cd "$REPO" || exit 2
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
get() { curl -s --noproxy '*' -m 120 "$1"; }
KINDS='SR:GEN:WAVE=wave SR:GEN:WAVE:X=waveaxis SR:GEN:WAVE:FS=wavefs SR:GEN:IMAGE=image SR:GEN:IMAGE:W=imagew SR:GEN:IMAGE:H=imageh'
PVS=$(for k in $KINDS; do printf '%s ' "${k%%=*}"; done)
printf '[' > "$AA_RUN_DIR/archive.json"; first=1
for pv in $PVS; do
    [ "$first" -eq 1 ] || printf ',' >> "$AA_RUN_DIR/archive.json"
    printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$pv" >> "$AA_RUN_DIR/archive.json"; first=0
done
printf ']' >> "$AA_RUN_DIR/archive.json"
post archivePV < "$AA_RUN_DIR/archive.json" > "$AA_RUN_DIR/archive-response.json"
wanted=$(echo $PVS | wc -w)
waited=0
while :; do
    found=$(sed 's/"samplingperiod":"1","samplingmethod":"MONITOR"//g' "$AA_RUN_DIR/archive.json" | post 'getPVStatus?reporttype=short' | grep -o 'Being archived' | wc -l)
    [ "$found" -lt "$wanted" ] || break
    sleep 5; waited=$((waited + 5))
    [ "$waited" -le 300 ] || { log "only $found of $wanted PVs archived after 300 s"; exit 2; }
done
log "$found PVs being archived"
now=$(date -u +%s)
end=$((now - now % 86400))
for pair in $KINDS; do
    pv=${pair%%=*}; kind=${pair#*=}
    get "$AA_MGMT_URL/bpl/getPVTypeInfo?pv=$pv" > "$AA_RUN_DIR/typeinfo-$kind.json"
    lts=$(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1]))
print(next(u for u in d['dataStores'] if 'name=LTS' in u))" "$AA_RUN_DIR/typeinfo-$kind.json" | sed "s#\${ARCHAPPL_LONG_TERM_FOLDER}#$AA_RUN_DIR/appliance/stores/lts#")
    [ -n "$lts" ] || { log "no LTS store in the type info of $pv"; exit 2; }
    type=$(python3 -I -c "import json,sys; print(json.load(open(sys.argv[1]))['DBRType'])" "$AA_RUN_DIR/typeinfo-$kind.json")
    ext=csv; case "$kind" in image) ext=bin ;; esac
    case "$kind" in
        wavefs|imagew|imageh) "$JAVA_HOME/bin/java" -cp "$GEN_CP" org.epics.archiverappliance.retrieval.AnalyzerFixtureData "$kind" "$pv" "$lts" "$AA_RUN_DIR/generated-$kind.csv" "$end" 2>&1 | grep '^generated' ;;
        *) "$JAVA_HOME/bin/java" -cp "$GEN_CP" org.epics.archiverappliance.retrieval.AnalyzerFixtureData "$kind" "$pv" "$lts" "$AA_RUN_DIR/generated-$kind.$ext" "$end" "$type" 2>&1 | grep '^generated' ;;
    esac
done
echo "$end" > "$AA_RUN_DIR/window-end.txt"
retrieval=$(get "$AA_MGMT_URL/bpl/getApplianceInfo" | sed -n 's/.*"dataRetrievalURL":"\([^"]*\)".*/\1/p' | sed 's#\\/#/#g; s#/bpl/\{0,1\}$##')
{
    for f in viewer/archViewer.html viewer/viewer.js viewer/tool-address.js viewer/waveform.js viewer/image.js viewer/viewer.css; do
        printf '%s  served %s\n' "$(get "$retrieval/ui/$f" | sha256sum | cut -d' ' -f1)" "$f"
    done
    sha256sum "$CONTRACT_DIR/contract-command.sh" "$CONTRACT_DIR/${DRIVER:-contract-driver.cjs}" "$AA_RUN_DIR"/generated-* "$AA_RUN_DIR"/typeinfo-*
    printf 'node %s, python %s\n' "$(node --version)" "$(python3 --version 2>&1)"
} > "$AA_RUN_DIR/sha256.txt"
log "running the driver"
node "$CONTRACT_DIR/${DRIVER:-contract-driver.cjs}"
status=$?
log "driver exit $status"
exit "$status"
