#!/bin/bash
# Runs the browser contract of the stacked drawing on an unchanged copy of the tree and on each mutated copy of
# mutants.json, one appliance each, and compares the checks that failed with those the table names for the copy.
# The name page-error in the table stands for a run in which a page reported an error.
# Usage: series.bash OUT [ID...]
# OUT is a new folder; ID limits the mutated copies (default all). The unchanged copy runs first and must pass every check.
# Environment: BUILD_MUTANTS, the build-mutants.py of the test-framework skill; the environment of run.bash; TREND_DRIVER, the
# driver to prove (default driver.cjs with mutants.json; limits.cjs is proved with mutants-limits.json).
# Output: OUT/ID.log and OUT/ID.results.json for the unchanged copy X0 and for each copy, and one line for each on stdout.
# Exit status: 0 every copy failed the checks named for it, 1 one did not or X0 did not pass, 2 a usage error.
set -u
if [[ $# -lt 1 ]]; then sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2; fi
readonly OUT="$1"
shift
DRIVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly DRIVER_DIR
REPO="${REPO:-$(cd "${DRIVER_DIR}/../../../.." && pwd)}"
export REPO
export TREND_DRIVER="${TREND_DRIVER:-driver.cjs}"
if [[ "${TREND_DRIVER}" == driver.cjs ]]; then
    readonly TABLE="${DRIVER_DIR}/mutants.json" RESULTS=results.json
else
    readonly TABLE="${DRIVER_DIR}/mutants-${TREND_DRIVER%.cjs}.json" RESULTS="${TREND_DRIVER%.cjs}-results.json"
fi
[[ -f "${DRIVER_DIR}/${TREND_DRIVER}" && -f "${TABLE}" ]] || { printf 'series.bash: no driver %s with its table %s\n' "${TREND_DRIVER}" "${TABLE}" >&2; exit 2; }
[[ -n "${BUILD_MUTANTS:-}" && -f "${BUILD_MUTANTS}" ]] || { printf 'series.bash: BUILD_MUTANTS does not name build-mutants.py\n' >&2; exit 2; }
[[ ! -e "${OUT}" ]] || { printf 'series.bash: %s exists\n' "${OUT}" >&2; exit 2; }
mkdir -p "${OUT}/runs" || exit 2
cp -R "${REPO}/src/main/org/epics/archiverappliance" "${OUT}/tree" || exit 2
python3 "${BUILD_MUTANTS}" --tree "${OUT}/tree" --table "${TABLE}" --out "${OUT}/copies" "$@" > "${OUT}/build.log" 2>&1 || { cat "${OUT}/build.log" >&2; exit 2; }

# Runs the contract on one source tree and keeps its log and its results.
function run_copy {
    local id="$1" tree="$2"
    bash "${DRIVER_DIR}/run.bash" "${OUT}/runs/${id}" "${tree}" > "${OUT}/${id}.log" 2>&1
    cp "${OUT}/runs/${id}/stacked-trend/${RESULTS}" "${OUT}/${id}.results.json" 2> /dev/null
}

# Prints the line of one mutated copy: the served bytes must be those of the copy, and the failed checks those of the table.
function judge_copy {
    perl -MJSON::PP -e '
        my ($id, $mutation_file, $results_file) = @ARGV;
        sub load { open(my $in, q{<}, $_[0]) or return undef; local $/; return decode_json(<$in>); }
        my $mutation = load($mutation_file) or die qq{$id: no mutation record\n};
        my $results = load($results_file);
        if (!$results) { print qq{$id Incomplete: the run wrote no results\n}; exit 1; }
        my ($name) = $mutation->{file} =~ m{([^/]+)$};
        my $served = $results->{meta}{served}{$name} // q{none};
        if ($served ne $mutation->{mutated_sha256}) { print qq{$id void: the appliance served $name $served, the copy holds $mutation->{mutated_sha256}\n}; exit 1; }
        my @incomplete = map { $_->{check} } grep { $_->{verdict} eq q{Incomplete} } @{ $results->{results} };
        if (@incomplete) { print qq{$id Incomplete: @incomplete\n}; exit 1; }
        my $order = sub { join q{ }, sort { substr($a, 1) <=> substr($b, 1) } @_ };
        my $listed = sub { my ($page_error, @checks) = @_; join q{ }, grep { length } $order->(@checks), ($page_error ? q{page-error} : q{}) };
        my @named = (@{ $mutation->{intended} }, @{ $mutation->{also} // [] });
        my $failed = $listed->(scalar @{ $results->{pageErrors} // [] }, map { $_->{check} } grep { $_->{verdict} eq q{Failed} } @{ $results->{results} });
        my $named = $listed->(scalar(grep { $_ eq q{page-error} } @named), grep { $_ ne q{page-error} } @named);
        if ($failed eq $named) { print qq{$id failed as named: $failed\n}; exit 0; }
        print qq{$id DIFFERS: failed [$failed], named [$named]\n}; exit 1;
    ' "$1" "${OUT}/copies/$1/mutation.json" "${OUT}/$1.results.json"
}

run_copy X0 "${OUT}/tree"
if ! grep -q '^VERDICT Passed$' "${OUT}/X0.log"; then
    printf 'X0 did not pass every check: %s\n' "$(grep -E '^(declared|VERDICT)' "${OUT}/X0.log" | paste -sd ';' -)"
    exit 1
fi
printf 'X0 passed: %s\n' "$(grep '^declared' "${OUT}/X0.log")"
status=0
copies=0
as_named=0
for folder in "${OUT}"/copies/*/; do
    id="$(basename "${folder}")"
    run_copy "${id}" "${folder}src"
    copies=$((copies + 1))
    if judge_copy "${id}"; then as_named=$((as_named + 1)); else status=1; fi
done
printf 'series: %s copies, %s failed as named\n' "${copies}" "${as_named}"
exit "${status}"
