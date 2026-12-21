#!/bin/sh
# Runs inside the private namespace of ui-appliance.sh, whose soft IOC (large-array-softioc.sh) serves the waveform records
# of large-array.db: archives the first LARGE_ARRAY_COUNT of them (1 to 4, default 1), waits until each is being archived
# and its event is in the short-term store, and compares the values of that event with those caget reads from the record.
# An OutOfMemoryError in a log of the engine ends the run as failed.
# Environment from ui-appliance.sh: AA_MGMT_URL, AA_RUN_DIR. The java of JAVA_HOME, or else of PATH, reads the file;
# LARGE_ARRAY_CAGET names caget (default: the one in PATH).
# Prints one line for each check and a last line "checks N, failed M"; exit status 0 when none failed, 1 when a check failed, 2 on a usage error.
set -eu
count=${LARGE_ARRAY_COUNT:-1}
case "$count" in 1|2|3|4) ;; *) echo 'large-array-command.sh: LARGE_ARRAY_COUNT must be 1 to 4' >&2; exit 2 ;; esac
caget=${LARGE_ARRAY_CAGET:-$(command -v caget || true)}
if [ -z "$caget" ] || [ ! -x "$caget" ]; then echo 'large-array-command.sh: no caget: set LARGE_ARRAY_CAGET' >&2; exit 2; fi
java=${JAVA_HOME:+$JAVA_HOME/bin/java}
java=${java:-$(command -v java || true)}
if [ -z "$java" ] || [ ! -x "$java" ]; then echo 'large-array-command.sh: no java: set JAVA_HOME' >&2; exit 2; fi
elements=5529600
engine_logs="$AA_RUN_DIR/appliance/instances/engine/logs"
classes="$AA_RUN_DIR/appliance/instances/mgmt/webapps/mgmt/WEB-INF"
store="$AA_RUN_DIR/appliance/stores/sts/AA/LARGE/WAVE"
out="$AA_RUN_DIR/large-array"
mkdir -p "$out"
checks=0
failed=0
log() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*"; }
check() {
    checks=$((checks + 1))
    if [ "$1" = ok ]; then printf 'PASS %s\n' "$2"; else failed=$((failed + 1)); printf 'FAIL %s\n' "$2"; fi
}
finish() {
    printf 'checks %s, failed %s\n' "$checks" "$failed"
    [ "$failed" -eq 0 ] || exit 1
    exit 0
}
out_of_memory() { grep -rl 'OutOfMemoryError' "$engine_logs" >/dev/null 2>&1; }
post() { curl -s --noproxy '*' -m 120 -H 'Content-Type: application/json' --data-binary @- "$AA_MGMT_URL/bpl/$1"; }

printf '[' > "$out/archive.json"
printf '[' > "$out/status.json"
i=1
while [ "$i" -le "$count" ]; do
    [ "$i" -eq 1 ] || { printf ',' >> "$out/archive.json"; printf ',' >> "$out/status.json"; }
    printf '{"pv":"AA:LARGE:WAVE:%s","samplingperiod":"1","samplingmethod":"MONITOR"}' "$i" >> "$out/archive.json"
    printf '{"pv":"AA:LARGE:WAVE:%s"}' "$i" >> "$out/status.json"
    i=$((i + 1))
done
printf ']' >> "$out/archive.json"
printf ']' >> "$out/status.json"
if ! post archivePV < "$out/archive.json" > "$out/archive-response.json"; then
    check no 'archive request: no answer from the management API'
    finish
fi
log "archive requested for $count PVs of $elements elements"

waited=0
found=0
while :; do
    if out_of_memory; then break; fi
    found=$(post 'getPVStatus?reporttype=short' < "$out/status.json" | grep -o 'Being archived' | wc -l)
    [ "$found" -lt "$count" ] || break
    [ "$waited" -lt 300 ] || break
    sleep 5
    waited=$((waited + 5))
done
log "being archived: $found of $count after $waited s"
if [ "$found" -eq "$count" ]; then check ok "being archived: $found of $count"; else check no "being archived: $found of $count after $waited s"; fi

# The engine writes its buffers every 10 s by default; an event that is in a file has passed the whole path.
waited=0
files=0
while :; do
    if out_of_memory; then break; fi
    files=0
    i=1
    while [ "$i" -le "$count" ]; do
        if [ -n "$(find "$store" -maxdepth 1 -name "$i:*.pb" 2>/dev/null | head -1)" ]; then files=$((files + 1)); fi
        i=$((i + 1))
    done
    [ "$files" -lt "$count" ] || break
    [ "$waited" -lt 120 ] || break
    sleep 5
    waited=$((waited + 5))
done
log "files in the short-term store: $files of $count after $waited s"
sleep 15

if out_of_memory; then
    check no "no OutOfMemoryError in the engine logs: $(grep -rh 'OutOfMemoryError' "$engine_logs" | head -1)"
else
    check ok 'no OutOfMemoryError in the engine logs'
fi

i=1
while [ "$i" -le "$count" ]; do
    pv="AA:LARGE:WAVE:$i"
    file=$(find "$store" -maxdepth 1 -name "$i:*.pb" 2>/dev/null | sort | head -1)
    if [ -z "$file" ]; then
        check no "$pv: no file in the short-term store"
        i=$((i + 1))
        continue
    fi
    "$caget" -t -# "$elements" "$pv" > "$out/caget-$i.txt" 2> "$out/caget-$i.err" || true
    "$java" -Xmx2g -cp "$classes/classes:$classes/lib/*" edu.stanford.slac.archiverappliance.PlainPB.utils.PB2JSON "$file" \
        > "$out/pb-$i.json" 2> "$out/pb-$i.err" || true
    # caget -t prints the element count and then the values; PB2JSON prints one object for each event, its values in "value".
    result=$(perl -e '
        use strict; use warnings; use Digest::SHA qw(sha256_hex);
        my ($caget, $json, $want) = @ARGV;
        open(my $c, "<", $caget) or die "caget output: $!\n"; local $/; my @ioc = split(" ", <$c> // ""); close($c);
        my $n = shift(@ioc) // -1;
        open(my $j, "<", $json) or die "PB2JSON output: $!\n"; my $text = <$j> // ""; close($j);
        my @events = $text =~ /"value":"([^"]*)"/g;
        my @file = @events ? ($events[0] =~ /(-?\d+)/g) : ();
        my $same = (sha256_hex(join("\n", @ioc)) eq sha256_hex(join("\n", @file))) ? "equal" : "different";
        printf("events %d, record %d (count %s), file %d, values %s\n", scalar(@events), scalar(@ioc), $n, scalar(@file), $same);
        exit((@events >= 1 && @ioc == $want && @file == $want && $same eq "equal") ? 0 : 1);
    ' "$out/caget-$i.txt" "$out/pb-$i.json" "$elements" 2>&1) && state=ok || state=no
    check "$state" "$pv: $result"
    i=$((i + 1))
done
finish
