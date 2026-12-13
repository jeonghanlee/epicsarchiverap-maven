#!/usr/bin/env bash
# Finds, in steps of 8 MiB, the smallest maximum heap at which one request is answered completely, by halving the range
# between a heap that does not answer and a heap that answers. Each run is one JVM of run-probe.bash.
# A run answers completely when the probe prints status=200 and jsonEvents=EVENTS (http) or samples=EVENTS (pva).
# An OutOfMemoryError and a stop by the memory pressure check both count as "not answered" for the search; the last
# line names the outcome of the largest heap that did not answer.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
readonly STEP_MIB=8

function die {
    printf 'ERROR: %s\n' "$*" >&2
    exit 1
}

function usage {
    cat <<'USAGE'
Usage: bisect-heap.bash WORK_DIR LABEL LOW_MIB HIGH_MIB EVENTS PROBE_ARGUMENTS...

  LOW_MIB          heap expected not to answer; it is run first, and the search stops if it answers
  HIGH_MIB         heap known to answer completely
  EVENTS           events of a complete answer: json events of an http request, samples of a pva request
  PROBE_ARGUMENTS  http or pva arguments of RetrievalHeapProbe; the mat format is not supported, as its events are
                   counted only from a written answer

Prints each run as run-probe.bash does, then: SEARCH LABEL smallest answered=HIGHm largest not answered=LOWm (OUTCOME)
USAGE
}

# Runs one heap and prints answered, oom, pressure or other.
function outcome {
    local work_dir="$1" label="$2" heap="$3" events="$4" mode="$5"
    local line
    shift 4
    line="$(bash "$SCRIPT_DIR/run-probe.bash" "$work_dir" "$label-${heap}m" "${heap}m" "$@")"
    printf '%s\n' "$line" >&2
    if [[ $mode == http && $line =~ status=200\ .*jsonEvents=${events}\  ]]; then
        printf 'answered\n'
    elif [[ $mode == pva && $line =~ \ samples=${events}\  ]]; then
        printf 'answered\n'
    elif [[ $line == *OutOfMemoryError* ]]; then
        printf 'oom\n'
    elif [[ $line == *'memory pressure'* ]]; then
        printf 'pressure\n'
    else
        printf 'other\n'
    fi
}

function main {
    local work_dir label low high events mode result low_outcome middle
    if [[ $# -lt 7 ]]; then
        usage >&2
        exit 2
    fi
    work_dir="$1"
    label="$2"
    low="$3"
    high="$4"
    events="$5"
    shift 5
    mode="$1"
    [[ $mode == http || $mode == pva ]] || die "probe mode must be http or pva, not $mode"
    [[ $mode == http && ${*: -3:1} == mat ]] && die "the mat format is not supported"
    [[ $low =~ ^[0-9]+$ && $high =~ ^[0-9]+$ && $events =~ ^[0-9]+$ ]] || die "LOW_MIB, HIGH_MIB and EVENTS are integers"
    (( 10#$low < 10#$high )) || die "LOW_MIB must be below HIGH_MIB"
    low=$((10#$low))
    high=$((10#$high))
    low_outcome="$(outcome "$work_dir" "$label" "$low" "$events" "$@")"
    if [[ $low_outcome == answered ]]; then
        printf 'SEARCH %s low=%sm answered; lower LOW_MIB\n' "$label" "$low"
        exit 1
    fi
    while (( high - low > STEP_MIB )); do
        middle=$(( (low + high) / 2 / STEP_MIB * STEP_MIB ))
        (( middle <= low )) && middle=$((low + STEP_MIB))
        result="$(outcome "$work_dir" "$label" "$middle" "$events" "$@")"
        if [[ $result == answered ]]; then
            high=$middle
        else
            low=$middle
            low_outcome=$result
        fi
    done
    printf 'SEARCH %s smallest answered=%sm largest not answered=%sm (%s)\n' "$label" "$high" "$low" "$low_outcome"
}

main "$@"
