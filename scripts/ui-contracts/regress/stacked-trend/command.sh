#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh (soft IOC: m3/softioc-m3.sh): archives four generated records and the
# event rate status PV of the appliance, writes the generated history of the four into their LTS stores through
# AnalyzerFixtureData, each with the CSV file of its rows, and runs the browser contract driver.cjs.
# Environment: AA_MGMT_URL, AA_RUN_DIR (from ui-appliance.sh); JAVA_HOME, GEN_CP, REPO; PLAYWRIGHT_CORE and CHROME_PATH for the driver;
# TREND_DRIVER, the driver file of this folder to run (default driver.cjs; limits.cjs runs the checks L1 to L5, readouts.cjs the checks R1 to R7).
# Exit status: that of the driver; 1 when the PVs are not archived within the bound or a history is not written.
set -u
cd "$REPO" || exit 2
driver_dir=$(cd "$(dirname "$0")" && pwd)
out="$AA_RUN_DIR/stacked-trend"
mkdir -p "$out" || exit 2
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }
get() { curl -s --noproxy '*' -m 120 "$1"; }
# The kind of the generator, the name of its CSV file and the PV, one signal a line.
signals='slow slow SR:GEN:SLOW
sine sine SR:GEN:SINE
normal normal SR:GEN:NORMAL
basis:1 basis-1 SR:GEN:BASIS:01'
status_pv='ArchApp:appliance0:engine:eventRate'
archive_bound=300

{
    printf '['
    printf '%s\n' "$signals" | while read -r _ _ pv; do printf '{"pv":"%s","samplingperiod":"1","samplingmethod":"MONITOR"},' "$pv"; done
    printf '{"pv":"pva://%s","samplingperiod":"1","samplingmethod":"MONITOR"}]' "$status_pv"
} > "$out/archive.json"
{
    printf '['
    printf '%s\n' "$signals" | while read -r _ _ pv; do printf '{"pv":"%s"},' "$pv"; done
    printf '{"pv":"%s"}]' "$status_pv"
} > "$out/status.json"
post archivePV < "$out/archive.json" > "$out/archive-response.json"
log "archive requested"
waited=0
while :; do
    found=$(post 'getPVStatus?reporttype=short' < "$out/status.json" | grep -o 'Being archived' | wc -l)
    [ "$found" -lt 5 ] || break
    sleep 5
    waited=$((waited + 5))
    [ "$waited" -le "$archive_bound" ] || { log "only $found of 5 PVs archived after $archive_bound s"; exit 1; }
done
log "5 PVs being archived after $waited s"
now=$(date -u +%s)
end=$((now - now % 86400))
echo "$end" > "$out/window-end.txt"
printf '%s\n' "$signals" > "$out/signals.txt"
while read -r kind file pv; do
    get "$AA_MGMT_URL/bpl/getPVTypeInfo?pv=$pv" > "$out/typeinfo-$file.json"
    lts=$(node -e 'const info = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")); process.stdout.write((info.dataStores || []).find((url) => url.includes("name=LTS")) || "")' "$out/typeinfo-$file.json" \
        | sed "s#\${ARCHAPPL_LONG_TERM_FOLDER}#$AA_RUN_DIR/appliance/stores/lts#")
    [ -n "$lts" ] || { log "no LTS store in the type info of $pv"; exit 1; }
    "$JAVA_HOME/bin/java" -cp "$GEN_CP" org.epics.archiverappliance.retrieval.AnalyzerFixtureData "$kind" "$pv" "$lts" "$out/generated-$file.csv" "$end" > "$out/generator-$file.log" 2>&1
    grep '^generated' "$out/generator-$file.log" || { log "no history written for $pv"; exit 1; }
done < "$out/signals.txt"
log "running the browser contract"
node "$driver_dir/${TREND_DRIVER:-driver.cjs}"
status=$?
log "driver exit $status"
exit "$status"
