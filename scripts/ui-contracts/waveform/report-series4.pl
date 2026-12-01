# Report of one mutation series of step 4: per row the failed checks against the intended ones, the served SHA-256 against the recorded one, and
# the checks that failed under no mutant.
# Usage: perl report-series4.pl TABLE SERIES_DIR MUTANTS_DIR
use strict; use warnings; use JSON::PP;
my ($T, $S, $M) = @ARGV; die "usage: report-series4.pl TABLE SERIES_DIR MUTANTS_DIR\n" unless $M;
sub slurp { my ($p) = @_; open my $f, '<', $p or die "$p: $!"; local $/; return <$f>; }
my $tab = eval slurp($T) or die $@;
my %seen;
for my $r (@$tab) {
    my $id = $r->{id}; my $res = "$S/$id-results.json";
    my %int = map { $_ => 1 } @{ $r->{intended} };
    unless (-s $res) { print "$id  NO RESULTS ", slurp("$S/$id.status"); next }
    my $j = decode_json(slurp($res));
    my @fail = map { $_->{id} } grep { !$_->{pass} } @{ $j->{results} };
    my @hit = grep { $int{$_} } @fail; my @extra = grep { !$int{$_} } @fail;
    my @miss = grep { my $k = $_; !grep { $_ eq $k } @fail } @{ $r->{intended} };
    $seen{$_}++ for @fail;
    my $want = decode_json(slurp("$M/$id/mutation.json"))->{mutated_sha256};
    my $file = (split m{/}, $r->{file})[-1];
    my @served = grep { my $p = (split)[1]; $r->{file} =~ m{^retrieval} ? ($p =~ m{retrieval/ui/viewer/\Q$file\E$}) : ($p =~ m{/comm/js/aa/\Q$file\E$}) } split /\n/, slurp("$S/$id.served-sha256");
    my @sh = map { (split)[0] } @served; my $ok = @sh && !grep { $_ ne $want } @sh;
    printf "%-30s verdict=%-7s failed=%d hit=%d/%d extra=[%s] miss=[%s] served_ok=%s(%d)\n", $id, $j->{verdict}, scalar @fail, scalar @hit, scalar @{ $r->{intended} }, join(',', @extra), join(',', @miss), $ok ? 'yes' : 'NO', scalar @sh;
}
my $b = decode_json(slurp("$S/baseline-results.json"));
my @never = grep { !$seen{ $_->{id} } } @{ $b->{results} };
print "\nChecks failed under no mutant (", scalar @never, "): ", join(', ', map { $_->{id} } @never), "\n";
