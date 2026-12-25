#!/bin/bash
# Functions shared by the series runners of this folder (series-node.bash, series-maven.bash, status-pvs/series-system.bash,
# status-pvs/series-cluster.bash). A series proves that a check can fail: it runs the check on an unchanged copy of the tree,
# which must pass, and on one mutated copy for each row of a mutation table, and compares what failed with what the row names.
# A table is a JSON object: tree (the folder its file paths are relative to), tests, and mutations, each with id, file, old,
# new, intended and also (the names that fail), mutation and reason (what the change is and why those names fail).
# Sourced, not run. The caller sets REPO, and BUILD_MUTANTS names the build-mutants.py of the test-framework skill.

function series_die { printf '%s: %s\n' "${0##*/}" "$1" >&2; exit 2; }

# Prints the lines of a top-level string or list of a table: TABLE KEY
function series_field {
    perl -MJSON::PP -e '
        my ($path, $key) = @ARGV;
        open(my $in, q{<}, $path) or die qq{cannot read $path: $!\n};
        local $/; my $value = decode_json(<$in>)->{$key};
        print qq{$_\n} for ref $value ? @{$value} : defined $value ? ($value) : ();
    ' "$1" "$2"
}

# Prints the names a copy must fail, one a line: MUTATION_JSON
function series_named {
    perl -MJSON::PP -e '
        open(my $in, q{<}, $ARGV[0]) or die qq{cannot read $ARGV[0]: $!\n};
        local $/; my $row = decode_json(<$in>);
        print qq{$_\n} for @{ $row->{intended} }, @{ $row->{also} // [] };
    ' "$1"
}

# A clone of REPO in DEST with the changes of the working tree copied over it: DEST
function series_clone {
    local dest="$1" path
    git clone -q "${REPO}" "${dest}" || return 1
    while IFS= read -r -d '' path; do
        if [[ -e "${REPO}/${path}" ]]; then
            mkdir -p "${dest}/$(dirname "${path}")" && cp -p "${REPO}/${path}" "${dest}/${path}" || return 1
        else
            git -C "${dest}" rm -q -f -- "${path}" || return 1
        fi
    done < <(cd "${REPO}" && { git diff --name-only -z HEAD; git ls-files -o --exclude-standard -z; })
    return 0
}

# Builds the mutated copies of a table: TREE TABLE COPIES [ID...]
function series_copies {
    local tree="$1" table="$2" copies="$3"
    shift 3
    [[ -n "${BUILD_MUTANTS:-}" && -f "${BUILD_MUTANTS}" ]] || series_die 'BUILD_MUTANTS does not name build-mutants.py'
    python3 "${BUILD_MUTANTS}" --tree "${tree}" --table "${table}" --out "${copies}" "$@" > "${copies}.log" 2>&1 || { cat "${copies}.log" >&2; series_die 'the copies were not built'; }
}

# The file a copy changes, relative to the tree of its table: COPY_DIR
function series_file { perl -MJSON::PP -e 'open(my $in, q{<}, $ARGV[0]) or die; local $/; print decode_json(<$in>)->{file}' "$1/mutation.json"; }

# 0 when FILE has the SHA-256 recorded for the copy: COPY_DIR FILE
function series_same_bytes {
    local want have
    want="$(perl -MJSON::PP -e 'open(my $in, q{<}, $ARGV[0]) or die; local $/; print decode_json(<$in>)->{mutated_sha256}' "$1/mutation.json")"
    have="$(sha256sum "$2" | cut -c1-64)"
    [[ -n "${want}" && "${want}" == "${have}" ]]
}

# Prints the line of one copy and returns 0 when the names that failed are those its row names: ID COPY_DIR FAILED_FILE
function series_judge {
    perl -e '
        my ($id, $named_text, $failed_file) = @ARGV;
        open(my $in, q{<}, $failed_file) or do { print qq{$id Incomplete: the run wrote no result\n}; exit 1 };
        chomp(my @failed = <$in>);
        my $list = sub { join q{ | }, sort @_ };
        my ($failed, $named) = ($list->(grep { length } @failed), $list->(grep { length } split /\n/, $named_text));
        if ($failed eq $named) { print qq{$id failed as named: $failed\n}; exit 0 }
        print qq{$id DIFFERS: failed [$failed], named [$named]\n}; exit 1;
    ' "$1" "$(series_named "$2/mutation.json")" "$3"
}
