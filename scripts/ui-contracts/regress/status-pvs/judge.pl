#!/usr/bin/perl
# Reads and judges the evidence of the status PV checks of command.bash. The PV updates are the lines that pvget and
# pvmonitor of EPICS base print with -M json: a first line with every field, then lines with the changed fields only.
# Usage: judge.pl read                                    lines of pvget on stdin; prints NAME SECS NANOS VALUE SEVERITY
#        judge.pl updates MONITOR                         the same for every update of a pvmonitor file, unchanged fields kept
#        judge.pl period UPDATES FROM TO NAMES            every name: 5 to 7 updates in the span, 60 s apart within 2 s
#        judge.pl load UPDATES LOADAVG FROM TO NAME       every update of NAME lies in the range of the host readings before it
#        judge.pl heap UPDATES FROM TO NAME...            every value above 0 and at most 100, and not constant
#        judge.pl archived UPDATES DATA FROM TO NAMES     the samples of DATA/NAME.json equal the updates in the span
#        judge.pl stopped UPDATES DATA STOP CONT NAMES STOPPED_NAMES
#                                                            the stopped names are INVALID with the value kept, the others valid,
#                                                            in the updates and in the samples of DATA/NAME.json. When an
#                                                            engine measure is a stopped name, the engine that archives was
#                                                            stopped: a sample of the stop can then be missing, but the last
#                                                            update of the stop and the two after it are archived
#        judge.pl sum REPORT                              the sum of eventsDropped of a per-PV report on stdin or in REPORT
#        judge.pl after DATA SINCE NAMES                  every name has a sample of DATA/NAME.json at or after SINCE
# FROM, TO, STOP, CONT and SINCE are seconds of the epoch. A judging command prints Passed, Failed or Incomplete on its first
# line and what it found on the following lines; the exit status is 0, 2 on a usage error.
use strict;
use warnings;
use JSON::PP ();

use constant PERIOD          => 60;
use constant PERIOD_SLACK    => 2;
use constant LOAD_WINDOW     => 65;
use constant LOAD_SLACK      => 0.05;
use constant LOAD_MIN_READS  => 10;
use constant INVALID         => 3;

sub usage { print STDERR "Usage: $0 read|updates|period|load|heap|archived|stopped|sum|after ARG...\n"; exit 2 }

sub lines_of {
    my ($path) = @_;
    open my $in, '<', $path or die "$0: cannot read $path: $!\n";
    chomp(my @lines = <$in>);
    close $in or die "$0: cannot read $path: $!\n";
    return @lines;
}

# One printed update as the fields it names; a line that is not an update gives nothing.
sub fields_of {
    my ($line) = @_;
    my ($name, $body) = $line =~ /^(\S+)\s+\{(.*)\}\s*$/ or return;
    my %field = (name => $name);
    ($field{value})    = $body =~ /(?:^|[{,])value:([^,}]+)/;
    ($field{severity}) = $body =~ /[{,]severity:(-?\d+)/;
    ($field{secs})     = $body =~ /[{,]secondsPastEpoch:(\d+)/;
    ($field{nanos})    = $body =~ /[{,]nanoseconds:(\d+)/;
    return \%field;
}

# Every update of the lines, each with the fields its line left out taken from the update before it of the same name.
sub updates_of {
    my (@lines) = @_;
    my (%last, @updates);
    for my $line (@lines) {
        my $field = fields_of($line) or next;
        my $kept = $last{ $field->{name} } // {};
        my %update = map { $_ => $field->{$_} // $kept->{$_} } qw(name secs nanos value severity);
        next if grep { !defined $update{$_} } qw(secs nanos value severity);
        $last{ $update{name} } = \%update;
        push @updates, \%update;
    }
    return @updates;
}

sub print_updates {
    my (@updates) = @_;
    print join(' ', @{$_}{qw(name secs nanos value severity)}), "\n" for @updates;
    return;
}

sub read_updates {
    my ($path) = @_;
    my @updates;
    for my $line (lines_of($path)) {
        my %update;
        @update{qw(name secs nanos value severity)} = split ' ', $line;
        $update{time} = $update{secs} + $update{nanos} / 1e9;
        push @updates, \%update;
    }
    return @updates;
}

sub of_name {
    my ($name, $from, $to, @updates) = @_;
    return grep { $_->{name} eq $name && $_->{time} >= $from && $_->{time} <= $to } @updates;
}

sub same_value {
    my ($one, $other) = @_;
    return 1 if "$one" eq "$other";
    no warnings 'numeric';
    return $one =~ /^[-+]?[0-9.]/ && $other =~ /^[-+]?[0-9.]/ && $one == $other;
}

sub samples_of {
    my ($dir, $name) = @_;
    my $path = "$dir/$name.json";
    my $text = join "\n", lines_of($path);
    my $answer = eval { JSON::PP->new->decode($text) };
    return if ref $answer ne 'ARRAY' || !@{$answer} || ref $answer->[0]{data} ne 'ARRAY';
    return [ map { { %{$_}, time => $_->{secs} + $_->{nanos} / 1e9 } } @{ $answer->[0]{data} } ];
}

sub verdict {
    my ($incomplete, $failed, $found) = @_;
    print @{$failed} ? 'Failed' : @{$incomplete} ? 'Incomplete' : 'Passed', "\n";
    print "$_\n" for @{$failed}, @{$incomplete}, @{$found};
    return;
}

sub judge_period {
    my ($path, $from, $to, $names) = @_;
    my @updates = read_updates($path);
    my (@failed, @found);
    for my $name (lines_of($names)) {
        my @mine = of_name($name, $from, $to, @updates);
        my @gaps = map { sprintf '%.3f', $mine[$_]{time} - $mine[ $_ - 1 ]{time} } 1 .. $#mine;
        my @off = grep { abs($_ - PERIOD) > PERIOD_SLACK } @gaps;
        my $line = sprintf '%s: %d updates, gaps %s', $name, scalar @mine, join(' ', @gaps);
        if (@mine < 5 || @mine > 7 || @off) { push @failed, $line } else { push @found, $line }
    }
    verdict([], \@failed, \@found);
    return;
}

sub judge_load {
    my ($path, $loadavg, $from, $to, $name) = @_;
    my @mine = of_name($name, $from, $to, read_updates($path));
    my @reads = map { [ split ' ' ] } lines_of($loadavg);
    my (@incomplete, @failed, @found);
    push @incomplete, sprintf '%s: %d updates in the span, 2 are needed', $name, scalar @mine if @mine < 2;
    for my $update (@mine) {
        my @window = sort { $a <=> $b } map { $_->[1] } grep { $_->[0] >= $update->{time} - LOAD_WINDOW && $_->[0] <= $update->{time} } @reads;
        if (@window < LOAD_MIN_READS) {
            push @incomplete, sprintf 'update at %.3f: %d host readings before it', $update->{time}, scalar @window;
            next;
        }
        my $line = sprintf 'update at %.3f: %s, host readings %s to %s', $update->{time}, $update->{value}, $window[0], $window[-1];
        if ($update->{value} < $window[0] - LOAD_SLACK || $update->{value} > $window[-1] + LOAD_SLACK) { push @failed, $line }
        else { push @found, $line }
    }
    verdict(\@incomplete, \@failed, \@found);
    return;
}

sub judge_heap {
    my ($path, $from, $to, @names) = @_;
    my @updates = read_updates($path);
    my (@incomplete, @failed, @found);
    for my $name (@names) {
        my @values = map { $_->{value} } of_name($name, $from, $to, @updates);
        my %distinct = map { $_ => 1 } @values;
        my $line = "$name: @values";
        if (@values < 5) { push @incomplete, "$line (5 updates are needed)" }
        elsif (grep({ !($_ > 0 && $_ <= 100) } @values) || keys %distinct < 2) { push @failed, $line }
        else { push @found, $line }
    }
    verdict(\@incomplete, \@failed, \@found);
    return;
}

sub judge_archived {
    my ($path, $dir, $from, $to, $names) = @_;
    my @updates = read_updates($path);
    my (@incomplete, @failed, @found);
    for my $name (lines_of($names)) {
        my @mine = of_name($name, $from, $to, @updates);
        my $samples = samples_of($dir, $name);
        if (!$samples) { push @failed, "$name: retrieval gave no data"; next }
        my @theirs = grep { $_->{time} >= $from && $_->{time} <= $to } @{$samples};
        if (@mine < 4) { push @incomplete, sprintf '%s: %d updates in the span, 4 are needed', $name, scalar @mine; next }
        my @differ;
        push @differ, sprintf '%d samples for %d updates', scalar @theirs, scalar @mine if @theirs != @mine;
        for my $at (0 .. ($#mine < $#theirs ? $#mine : $#theirs)) {
            my ($update, $sample) = ($mine[$at], $theirs[$at]);
            next if $update->{secs} == $sample->{secs} && $update->{nanos} == $sample->{nanos} && same_value($update->{value}, $sample->{val});
            push @differ, sprintf 'update %d.%09d %s against sample %d.%09d %s', @{$update}{qw(secs nanos value)}, @{$sample}{qw(secs nanos val)};
        }
        if (@differ) { push @failed, "$name: " . join('; ', @differ) }
        else { push @found, sprintf '%s: %d samples equal the updates', $name, scalar @mine }
    }
    verdict(\@incomplete, \@failed, \@found);
    return;
}

# What is wrong with the archived samples of one name after a stop of the engine, which archives them itself. It can lose the
# updates of the stop, because it can make its connection again when it goes on; it then gets the last of them.
sub wrong_after_engine_stop {
    my ($samples, $stop, $cont, $during, $after) = @_;
    my $key = sub { sprintf '%d.%09d', @{ $_[0] }{qw(secs nanos)} };
    my %archived = map { $key->($_) => 1 } @{$samples};
    my %severity = map { $key->($_) => $_->{severity} } @{$during};
    my @theirs = grep { $_->{time} >= $stop && $_->{time} <= $cont } @{$samples};
    my @differ = grep { !defined $severity{ $key->($_) } || $severity{ $key->($_) } != $_->{severity} } @theirs;
    my $later = grep { $archived{ $key->($_) } } @{$after}[ 0, 1 ];
    my @wrong;
    push @wrong, sprintf '%d of %d archived samples of the stop differ from their update', scalar @differ, scalar @theirs if @differ;
    push @wrong, 'the last update of the stop is not archived' if !$archived{ $key->($during->[-1]) };
    push @wrong, "$later of the 2 updates after the stop are archived" if $later != 2;
    return @wrong;
}

sub judge_stopped {
    my ($path, $dir, $stop, $cont, $names, $stopped_names) = @_;
    my @updates = read_updates($path);
    my %stopped = map { $_ => 1 } lines_of($stopped_names);
    my $engine_stopped = grep { /:engine:/ } keys %stopped;
    my (@incomplete, @failed, @found);
    for my $name (lines_of($names)) {
        my @during = of_name($name, $stop, $cont, @updates);
        my @after = of_name($name, $cont, 9e18, @updates);
        my $severities = join ' ', map { $_->{severity} } @during;
        if (@during < 3) { push @incomplete, sprintf '%s: %d updates in the stop, 3 are needed', $name, scalar @during; next }
        my $samples = samples_of($dir, $name);
        if ($engine_stopped && @after < 2) { push @incomplete, sprintf '%s: %d updates after the stop, 2 are needed', $name, scalar @after; next }
        my @engine_wrong = $engine_stopped && $samples ? wrong_after_engine_stop($samples, $stop, $cont, \@during, \@after) : ();
        if (!$stopped{$name}) {
            my @archived = $samples ? grep { $_->{time} >= $stop && $_->{time} <= $cont } @{$samples} : ();
            my $line = sprintf '%s: severities in the stop %s, archived %s', $name, $severities, $samples ? join(' ', map { $_->{severity} } @archived) : 'not read';
            if (@engine_wrong) { push @failed, join('; ', $line, @engine_wrong) }
            elsif (grep({ $_->{severity} != 0 } @during, @archived) || $samples && !$engine_stopped && @archived != @during) { push @failed, $line }
            elsif (!$samples) { push @incomplete, "$line, retrieval gave no data" }
            else { push @found, $line }
            next;
        }
        my @before = of_name($name, 0, $stop, @updates);
        if (!@before) { push @incomplete, "$name: no update before the stop"; next }
        if (@after < 2) { push @incomplete, sprintf '%s: %d updates after the stop, 2 are needed', $name, scalar @after; next }
        my @held = @during[ 1 .. $#during ];
        my @wrong;
        push @wrong, "severities in the stop $severities" if grep { $_->{severity} != INVALID } @held;
        push @wrong, "value $before[-1]{value} before the stop, then @{[ map { $_->{value} } @held ]}" if grep { !same_value($_->{value}, $before[-1]{value}) } @held;
        push @wrong, "severities after the stop $after[0]{severity} $after[1]{severity}" if $after[1]{severity} != 0;
        my @theirs = $samples ? grep { $_->{time} >= $held[0]{time} && $_->{time} <= $held[-1]{time} } @{$samples} : ();
        push @wrong, sprintf 'archived severities in the stop: %s for %d updates', join(' ', map { $_->{severity} } @theirs), scalar @held
            if $samples && !$engine_stopped && (@theirs != @held || grep { $_->{severity} != INVALID } @theirs);
        push @wrong, @engine_wrong;
        if (@wrong) { push @failed, "$name: " . join('; ', @wrong) }
        elsif (!$samples) { push @incomplete, "$name: severities in the stop $severities, archived not read, retrieval gave no data" }
        else { push @found, sprintf '%s: severities in the stop %s, value kept at %s, %d archived samples INVALID, valid again after it', $name, $severities, $before[-1]{value}, scalar @theirs }
    }
    verdict(\@incomplete, \@failed, \@found);
    return;
}

sub judge_after {
    my ($dir, $since, $names) = @_;
    my (@failed, @found);
    for my $name (lines_of($names)) {
        my $samples = samples_of($dir, $name);
        my @late = $samples ? grep { $_->{time} >= $since } @{$samples} : ();
        if (@late) { push @found, sprintf '%s: %d samples', $name, scalar @late } else { push @failed, "$name: no sample" }
    }
    verdict([], \@failed, \@found);
    return;
}

sub print_sum {
    my ($path) = @_;
    my $text = defined $path ? join("\n", lines_of($path)) : do { local $/; <STDIN> };
    my $rows = eval { JSON::PP->new->decode($text) };
    if (ref $rows ne 'ARRAY') { print "unreadable\n"; return }
    my $sum = 0;
    $sum += $_->{eventsDropped} for @{$rows};
    print "$sum\n";
    return;
}

my $command = shift @ARGV // usage();
if    ($command eq 'read'     && @ARGV == 0) { chomp(my @lines = <STDIN>); print_updates(updates_of(@lines)) }
elsif ($command eq 'updates'  && @ARGV == 1) { print_updates(updates_of(lines_of($ARGV[0]))) }
elsif ($command eq 'period'   && @ARGV == 4) { judge_period(@ARGV) }
elsif ($command eq 'load'     && @ARGV == 5) { judge_load(@ARGV) }
elsif ($command eq 'heap'     && @ARGV >= 4) { judge_heap(@ARGV) }
elsif ($command eq 'archived' && @ARGV == 5) { judge_archived(@ARGV) }
elsif ($command eq 'stopped'  && @ARGV == 6) { judge_stopped(@ARGV) }
elsif ($command eq 'sum'      && @ARGV <= 1) { print_sum($ARGV[0]) }
elsif ($command eq 'after'    && @ARGV == 3) { judge_after(@ARGV) }
else                                         { usage() }
exit 0;
