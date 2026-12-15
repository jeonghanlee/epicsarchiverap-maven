#!/bin/sh
# Prints the name of the build to use from a folder of built WARs, such as aa-20261215-b8276711 for the WARs
# aa-20261215-b8276711-mgmt.war, -engine.war, -etl.war and -retrieval.war. A folder that holds one build gives that build,
# whatever its commit. A folder that holds several gives the latest build day of the present commit, the commit of HEAD
# of the repository that holds this script, for which all four WARs exist; the integration tests choose by the same rule
# (TomcatSetup.builtFinalName). The commit of a build name is the abbreviation of eight hexadecimal digits of pom.xml.
# Usage: select-build.sh WAR_DIR
# Exit status: 0 with the name on standard output; 1 when the folder holds no build to use, with a message on standard
# error that names the folder and the commit; 2 on a usage error.
set -eu
name=select-build.sh
[ $# -eq 1 ] || { echo "usage: $name WAR_DIR" >&2; exit 2; }
war_dir=$1
[ -d "$war_dir" ] || { echo "$name: $war_dir is not a folder" >&2; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd)

# True when the four WARs of a build exist in the folder.
has_all_wars() {
    for component in mgmt engine etl retrieval; do
        [ -f "$war_dir/$1-$component.war" ] || return 1
    done
}

builds=''
count=0
for war in "$war_dir"/*-mgmt.war "$war_dir"/*-engine.war "$war_dir"/*-etl.war "$war_dir"/*-retrieval.war; do
    [ -f "$war" ] || continue
    build=${war##*/}
    build=${build%-*.war}
    case " $builds " in
        *" $build "*) ;;
        *) builds="$builds $build"; count=$((count + 1)) ;;
    esac
done

if [ "$count" -eq 1 ]; then
    build=${builds# }
    has_all_wars "$build" || { echo "$name: $war_dir holds the build $build without all four WARs" >&2; exit 1; }
    printf '%s\n' "$build"
    exit 0
fi

commit=$(git -C "$repo" rev-parse HEAD 2>/dev/null | cut -c1-8) || commit=''
[ -n "$commit" ] || { echo "$name: cannot read the commit of HEAD in $repo" >&2; exit 1; }
chosen=''
for build in $builds; do
    case "$build" in
        *-[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-"$commit") ;;
        *) continue ;;
    esac
    has_all_wars "$build" || continue
    day=${build%-"$commit"}
    day=${day##*-}
    chosen_day=${chosen%-"$commit"}
    chosen_day=${chosen_day##*-}
    if [ -z "$chosen" ] || [ "$day" -gt "$chosen_day" ]; then
        chosen=$build
    fi
done
[ -n "$chosen" ] || { echo "$name: $war_dir holds $count builds and none with all four WARs of the present commit $commit" >&2; exit 1; }
printf '%s\n' "$chosen"
