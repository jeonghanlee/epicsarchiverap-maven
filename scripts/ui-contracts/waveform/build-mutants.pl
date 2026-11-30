#!/usr/bin/env perl
# Builds one scratch copy of the static content for each row of a mutation table: build-mutants.pl TABLE.pl SOURCE_ROOT OUT_DIR [ID...]
# SOURCE_ROOT is src/main/org/epics/archiverappliance. A copy is OUT_DIR/ID/root (staticcontent, mgmt/staticcontent, retrieval/staticcontent)
# and OUT_DIR/ID/mutation.json holds the row and the SHA-256 of the file before and after. The change must apply: the old text occurs once
# and the copy differs afterwards; otherwise the program stops.
use strict;
use warnings;
use Digest::SHA qw(sha256_hex);
use File::Path qw(make_path);
use JSON::PP;

sub slurp { my ($path) = @_; open(my $in, '<:raw', $path) or die "cannot read $path: $!\n"; local $/; my $text = <$in>; close($in) or die "cannot close $path: $!\n"; return $text; }
sub spit { my ($path, $text) = @_; open(my $out, '>:raw', $path) or die "cannot write $path: $!\n"; print {$out} $text or die "cannot write $path: $!\n"; close($out) or die "cannot close $path: $!\n"; return; }
sub copy_tree {
    my ($from, $to) = @_;
    make_path($to);
    system { 'cp' } 'cp', '-R', "$from/.", $to;
    die "cannot copy $from: status $?\n" if $?;
    return;
}

use File::Spec;
my ($table_file, $source_root, $out, @wanted) = @ARGV;
die "usage: build-mutants.pl TABLE SOURCE_ROOT OUT_DIR [ID...]\n" unless defined $out;
my $table = do File::Spec->rel2abs($table_file) or die "cannot load $table_file: " . ($@ || $!) . "\n";
my %want = map { $_ => 1 } @wanted;
for my $row (@$table) {
    next if @wanted && !$want{ $row->{id} };
    my $root = "$out/$row->{id}/root";
    die "$root exists\n" if -e $root;
    for my $dir ('staticcontent', 'mgmt/staticcontent', 'retrieval/staticcontent') { copy_tree("$source_root/$dir", "$root/$dir"); }
    my $file = "$root/$row->{file}";
    my $before = slurp($file);
    my $first = index($before, $row->{old});
    die "$row->{id}: the old text does not occur in $row->{file}\n" if $first < 0;
    die "$row->{id}: the old text occurs more than once in $row->{file}\n" if index($before, $row->{old}, $first + 1) >= 0;
    my $after = $before;
    substr($after, $first, length $row->{old}) = $row->{new};
    die "$row->{id}: the copy does not differ\n" if $after eq $before;
    spit($file, $after);
    spit("$out/$row->{id}/mutation.json", JSON::PP->new->canonical->pretty->encode({ %$row, original_sha256 => sha256_hex($before), mutated_sha256 => sha256_hex($after) }));
    print "$row->{id}: $row->{file} changed, mutated_sha256 " . sha256_hex($after) . "\n";
}
