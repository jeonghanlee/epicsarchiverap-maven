#!/usr/bin/env bash
# Runs RetrievalHeapProbe in one JVM with the options of scripts/run-local-appliance.bash, its own maximum heap and
# no heap dump, writes its console to WORK_DIR/logs/LABEL.log and prints one summary line:
#   LABEL heap=HEAP exit=STATUS | PROBE ... RESULT ...
# Exit status 3 of the JVM is an OutOfMemoryError (-XX:+ExitOnOutOfMemoryError); 124 is the time limit.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
readonly SCRIPT_DIR REPO_ROOT
readonly PROBE_CLASS='org.epics.archiverappliance.retrieval.RetrievalHeapProbe'
readonly PROBE_FILE="$REPO_ROOT/target/test-classes/org/epics/archiverappliance/retrieval/RetrievalHeapProbe.class"
readonly TIME_LIMIT_SECONDS=180

function die {
    printf 'ERROR: %s\n' "$*" >&2
    exit 1
}

function usage {
    cat <<'USAGE'
Usage: run-probe.bash WORK_DIR LABEL HEAP PROBE_ARGUMENTS...

  WORK_DIR         folder for logs/, the dependency class path (classpath.txt) and the short and medium term stores
  LABEL            name of the run and of its log, WORK_DIR/logs/LABEL.log
  HEAP             maximum heap of the JVM, for example 448m
  PROBE_ARGUMENTS  arguments of RetrievalHeapProbe, see its class comment

Build the classes first with ./mvnw -B -ntp -o -q test-compile. The answer is written to a file only when
RETRIEVAL_HEAP_PROBE_BODY names one.
USAGE
}

function main {
    local work_dir label heap class_path log status
    if [[ $# -lt 4 ]]; then
        usage >&2
        exit 2
    fi
    work_dir="$1"
    label="$2"
    heap="$3"
    shift 3
    [[ -s "$PROBE_FILE" ]] || die "missing $PROBE_FILE; run ./mvnw -B -ntp -o -q test-compile"
    mkdir -p "$work_dir/logs" "$work_dir/sts" "$work_dir/mts"
    work_dir="$(cd "$work_dir" && pwd)"
    if [[ ! -s "$work_dir/classpath.txt" ]]; then
        (cd "$REPO_ROOT" && ./mvnw -B -ntp -o -q dependency:build-classpath \
            "-Dmdep.outputFile=$work_dir/classpath.txt") >&2 || die "cannot write $work_dir/classpath.txt"
    fi
    class_path="$REPO_ROOT/target/classes:$REPO_ROOT/target/test-classes:$(<"$work_dir/classpath.txt")"
    log="$work_dir/logs/$label.log"
    status=0
    ARCHAPPL_SHORT_TERM_FOLDER="$work_dir/sts" ARCHAPPL_MEDIUM_TERM_FOLDER="$work_dir/mts" \
        timeout "$TIME_LIMIT_SECONDS" java -Xms32m "-Xmx$heap" -XX:ActiveProcessorCount=2 -XX:-UsePerfData \
        -XX:+UnlockDiagnosticVMOptions -XX:-DumpPrivateMappingsInCore -XX:-DumpSharedMappingsInCore \
        -XX:+ExitOnOutOfMemoryError "-XX:ErrorFile=$work_dir/logs/hs_err_%p.log" \
        "-Dlog4j.configurationFile=$REPO_ROOT/src/resources/test/log4j2.xml" \
        -cp "$class_path" "$PROBE_CLASS" "$@" > "$log" 2>&1 || status=$?
    printf '%s heap=%s exit=%s | ' "$label" "$heap" "$status"
    { grep -E '^(PROBE|RESULT)|OutOfMemoryError|Terminating due to' "$log" || true; } | cut -c1-300 | tr '\n' ' '
    printf '\n'
}

main "$@"
