#!/usr/bin/env perl
# Expected values of the Waveform contract (step 3), computed from the files the fixture generator wrote. Reads neither the page nor the
# appliance. Core modules only.
#   expect3.pl RUN_DIR      writes RUN_DIR/expect3.json
#   expect3.pl query        reads {"op": "pixels" | "viridis" | "imageAt", ...} on stdin and prints the answer as JSON
# The frames the page keeps of the range are every STEP-th frame of the 360 the fixture wrote: ceil(360 / 200) = 2.
use strict;
use warnings;
use FindBin qw($Bin);
use JSON::PP;
use POSIX qw(floor ceil strftime);

use constant { SPACING => 10, FRAMES => 360, LENGTH => 2048, IMAGE_LENGTH => 307200, CAMERA_LENGTH => 2304000, OVERLAY_MOST => 20 };
my $STEP = ceil(FRAMES / 200);
my @KEPT = grep { $_ % $STEP == 0 } 0 .. FRAMES - 1;
my $json = JSON::PP->new->canonical;

sub stamp { my ($secs, $hours) = @_; return strftime('%Y-%m-%d %H:%M:%S', gmtime($secs + 3600 * ($hours // 0))); }
sub half_up { my ($x) = @_; return floor($x + 0.5); }
sub slurp_lines {
    my ($path) = @_;
    open(my $in, '<', $path) or die "cannot read $path: $!\n";
    my @lines = <$in>;
    close($in) or die "cannot close $path: $!\n";
    return @lines;
}

# Maximum and minimum with their first element, mean, rms, sum, intensity-weighted centre and the half-maximum width.
sub summary {
    my ($v) = @_;
    my $n = scalar @$v;
    my ($top, $bottom, $sum, $squares, $weighted) = (0, 0, 0, 0, 0);
    for my $i (0 .. $n - 1) {
        my $x = $v->[$i];
        $sum += $x; $squares += $x * $x; $weighted += $i * $x;
        $top = $i if $x > $v->[$top];
        $bottom = $i if $x < $v->[$bottom];
    }
    my %out = (n => $n, max => $v->[$top] + 0, maxAt => $top, min => $v->[$bottom] + 0, minAt => $bottom, mean => $sum / $n, rms => sqrt($squares / $n),
        sum => $sum, centre => ($sum > 0 ? $weighted / $sum : undef), width => undef);
    if ($v->[$top] != $v->[$bottom]) {
        my $level = $v->[$bottom] + ($v->[$top] - $v->[$bottom]) / 2;
        my ($left, $right);
        for (my $i = $top; $i >= 0; $i--) { if ($v->[$i] < $level) { $left = $i; last; } }
        for (my $i = $top; $i < $n; $i++) { if ($v->[$i] < $level) { $right = $i; last; } }
        if (defined $left && defined $right) {
            my $x_left = $left + ($level - $v->[$left]) / ($v->[$left + 1] - $v->[$left]);
            my $x_right = $right - 1 + ($v->[$right - 1] - $level) / ($v->[$right - 1] - $v->[$right]);
            $out{width} = $x_right - $x_left;
        }
    }
    return \%out;
}

# The evenly spaced positions (the one in view included) of an overlay of count frames over size frames; both roundings of a tie.
sub even_list {
    my ($count, $current, $size) = @_;
    my $n = $count < 1 ? 1 : $count > OVERLAY_MOST ? OVERLAY_MOST : $count;
    $n = $size if $size < $n;
    return [[$current]] if $n == 1;
    my $ties = grep { abs((($_ * ($size - 1)) / ($n - 1)) - floor(($_ * ($size - 1)) / ($n - 1)) - 0.5) < 1e-9 } 0 .. $n - 1;
    my @rounders = $ties ? (sub { floor($_[0] + 0.5) }, sub { ceil($_[0] - 0.5) }) : (sub { floor($_[0] + 0.5) });
    my (@lists, %seen);
    for my $round (@rounders) {
        my %chosen = ($current => 1);
        $chosen{ $round->($_ * ($size - 1) / ($n - 1)) } = 1 for 0 .. $n - 1;
        my @listed = sort { $a <=> $b } keys %chosen;
        while (@listed > $n) {
            my ($drop) = sort { abs($a - $current) <=> abs($b - $current) } grep { $_ != $current } @listed;
            @listed = grep { $_ != $drop } @listed;
        }
        push @lists, \@listed unless $seen{ join ',', @listed }++;
    }
    return \@lists;
}

sub viridis_table {
    my @table;
    for my $line (slurp_lines("$Bin/viridis256.txt")) {
        next if $line =~ /^#/;
        push @table, [ map { $_ + 0 } split ' ', $line ];
    }
    die "viridis256.txt does not hold 256 steps\n" unless @table == 256;
    return \@table;
}
# The step of the table for a fraction, as matplotlib takes it: floor(f * 256) kept inside the table.
sub viridis_at { my ($table, $f) = @_; my $k = floor($f * 256); $k = 255 if $k > 255; $k = 0 if $k < 0; return $table->[$k]; }

sub load {
    my ($run) = @_;
    my ($end) = map { chomp; $_ } slurp_lines("$run/window-end.txt");
    my (@times, @frames, @axis_times, @axes);
    for my $line (slurp_lines("$run/generated-wave.csv")) { my ($t, @v) = split /,/, $line; push @times, $t; push @frames, \@v; }
    for my $line (slurp_lines("$run/generated-waveaxis.csv")) { my ($t, @v) = split /,/, $line; push @axis_times, $t; push @axes, \@v; }
    die "the wave file holds " . scalar(@frames) . " frames\n" unless @frames == FRAMES && @{ $frames[0] } == LENGTH;
    die "the wave file does not end the hour at the window end\n" unless $times[0] == $end - 3600 && $times[-1] == $end - SPACING;
    return ($end, \@times, \@frames, \@axis_times, \@axes);
}

sub image_frames {
    my ($run) = @_;
    my $size = 8 + 4 * IMAGE_LENGTH;
    open(my $in, '<:raw', "$run/generated-image.bin") or die "cannot read the image file: $!\n";
    my (@times, @frames);
    while (read($in, my $buffer, $size) == $size) {
        push @times, unpack('q>', substr($buffer, 0, 8));
        push @frames, [ unpack('l>*', substr($buffer, 8)) ];
    }
    close($in) or die "cannot close the image file: $!\n";
    return (\@times, \@frames);
}

sub main_write {
    my ($run) = @_;
    my ($end, $times, $frames, $axis_times, $axes) = load($run);
    my %out = (end => $end + 0, kept => \@KEPT, keptTimes => [ map { $times->[$_] + 0 } @KEPT ], stamps => {}, stampsLA => {});
    for my $i (0 .. FRAMES - 1) { $out{stamps}{$i} = stamp($times->[$i], 0); $out{stampsLA}{$i} = stamp($times->[$i], -8); }
    $out{summaries}{$_} = summary($frames->[$_]) for (0, 11, 20, 356, 358);
    $out{values}{$_} = [ map { $_ + 0 } @{ $frames->[$_] } ] for (0, 11, 20, 358);
    for my $i (0 .. FRAMES - 1) { $out{at}{$i}{$_} = $frames->[$i][$_] + 0 for (400, 900, 1500); }
    my %field = (max => 'max', maxAt => 'maxAt', min => 'min', mean => 'mean', rms => 'rms', sum => 'sum', centre => 'centre', width => 'width');
    my @summaries = map { [ $times->[$_] + 0, summary($frames->[$_]) ] } @KEPT;
    for my $key (sort keys %field) {
        my @defined = grep { defined $_->[1] } map { [ $_->[0], $_->[1]{ $field{$key} } ] } @summaries;
        my @by_value = sort { $a->[1] <=> $b->[1] } @defined;
        $out{series}{$key} = { points => scalar @defined, undefined => @summaries - @defined, first => [ map { $_ + 0 } @{ $defined[0] } ], last => [ map { $_ + 0 } @{ $defined[-1] } ],
            lowest => $by_value[0][1] + 0, lowestAt => $by_value[0][0], highest => $by_value[-1][1] + 0, highestAt => $by_value[-1][0] };
    }
    for my $count (1, 5, 20) {
        $out{overlay}{$count} = [ map { [ map { $KEPT[$_] } @$_ ] } @{ even_list($count, $#KEPT, scalar @KEPT) } ];
    }
    my @nav = sort { $a <=> $b } (@KEPT, 11);
    my ($position) = grep { $nav[$_] == 11 } 0 .. $#nav;
    my %candidates = map { $nav[ half_up($_ * $#nav / 4) ] => 1 } 0 .. 4;
    $out{typed} = { nav => \@nav, position => $position, count => scalar @nav, candidates => [ sort { $a <=> $b } keys %candidates ], before => 10, after => 12 };
    my ($low, $high);
    for my $i (@KEPT) { for my $x (@{ $frames->[$i] }) { $low = $x if !defined $low || $x < $low; $high = $x if !defined $high || $x > $high; } }
    $out{heat} = { min => $low + 0, max => $high + 0, rows => scalar @KEPT, columns => LENGTH };
    $out{axisTimes} = [ map { $_ + 0 } @$axis_times ];
    my $argmax = sub { my ($v) = @_; my $m = 0; for my $i (1 .. $#$v) { $m = $i if $v->[$i] > $v->[$m]; } return $m; };
    $out{axisAt} = { first => { frame => 0, axis => 0, positionOfMax => $axes->[0][ $argmax->($frames->[0]) ] + 0 },
        last => { frame => 358, axis => 1, positionOfMax => $axes->[1][ $argmax->($frames->[358]) ] + 0 } };
    my ($image_times, $image) = image_frames($run);
    $out{image} = { times => $image_times, count => scalar @$image };
    $out{imageSummaries}{18} = summary($image->[18]);
    my $top = $argmax->($image->[18]);
    $out{imageValues}{18}{$_} = $image->[18][$_] + 0 for (0, 153600, $top);
    $out{cameraCount} = int((-s "$run/generated-frame.bin") / (8 + 4 * CAMERA_LENGTH));
    open(my $handle, '>', "$run/expect3.json") or die "cannot write expect3.json: $!\n";
    print {$handle} $json->encode(\%out) or die "cannot write expect3.json: $!\n";
    close($handle) or die "cannot close expect3.json: $!\n";
    printf "expect3.json written: kept %d, typed position %d of %d, image frames %d, camera frames %d\n", scalar @KEPT, $position + 1, scalar @nav, scalar @$image, $out{cameraCount};
    return 0;
}

# A pixel (row, column) of the heatmap on kept frame `position` and near `element`, clear of the tie between two frames and of the
# boundaries between element blocks, with the mean of the elements it covers and the viridis colours allowed for it.
sub pick_pixel {
    my ($times, $frames, $width, $height, $position, $element) = @_;
    my @kept_times = map { $times->[$_] } @KEPT;
    my ($t0, $t1) = ($kept_times[0], $kept_times[-1]);
    my $per_row = ($t1 - $t0) / $height;
    my $centre_row = half_up(($kept_times[$position] - $t0) / $per_row - 0.5);
    my $row;
    for my $r (sort { abs($a - $centre_row) <=> abs($b - $centre_row) } grep { $_ >= 0 && $_ < $height } $centre_row - 2 .. $centre_row + 2) {
        my $t = $t0 + ($t1 - $t0) * ($r + 0.5) / $height;
        my @order = sort { abs($kept_times[$a] - $t) <=> abs($kept_times[$b] - $t) } 0 .. $#kept_times;
        if ($order[0] == $position && abs(abs($kept_times[ $order[0] ] - $t) - abs($kept_times[ $order[1] ] - $t)) >= 0.4 * $per_row) { $row = $r; last; }
    }
    die "no pixel row clear of a tie for kept frame $position\n" unless defined $row;
    # The elements a pixel covers are those whose centres lie in its span, or those from floor(start) to floor(end): the page and the
    # specification differ by one element at the block edges, so both blocks are accepted and the colours of both means are allowed.
    my $column = (sort { abs(($a + 0.5) * LENGTH / $width - $element - 0.5) <=> abs(($b + 0.5) * LENGTH / $width - $element - 0.5) } 0 .. $width - 1)[0];
    my ($start, $end) = ($column * LENGTH / $width, ($column + 1) * LENGTH / $width);
    my @by_centre = grep { $start <= $_ + 0.5 && $_ + 0.5 < $end } 0 .. LENGTH - 1;
    my $first = floor($start);
    my $last = floor($end);
    $last = $first + 1 if $last < $first + 1;
    my @by_page = $first .. $last - 1;
    my %union = map { $_ => 1 } (@by_centre, @by_page);
    my @block = sort { $a <=> $b } keys %union;
    my $values = $frames->[ $KEPT[$position] ];
    my ($low, $high);
    for my $i (@KEPT) { for my $x (@{ $frames->[$i] }) { $low = $x if !defined $low || $x < $low; $high = $x if !defined $high || $x > $high; } }
    my $table = viridis_table();
    my (%steps, @means);
    for my $set (\@by_centre, \@by_page) {
        next unless @$set;
        my $mean = 0;
        $mean += $values->[$_] for @$set;
        $mean /= @$set;
        push @means, $mean;
        my $place = ($mean - $low) / ($high - $low) * 255;
        $steps{$_} = 1 for (floor($place), ceil($place));
    }
    return { row => $row + 0, column => $column + 0, frame => $KEPT[$position], time => $times->[ $KEPT[$position] ] + 0, elements => \@block, means => \@means,
        allowed => [ map { $table->[$_] } sort { $a <=> $b } keys %steps ], rowValues => [ map { $_ + 0 } @$values ] };
}

sub main_query {
    my $request = $json->decode(do { local $/; <STDIN> });
    my $op = $request->{op};
    if ($op eq 'viridis') {
        my $table = viridis_table();
        print $json->encode([ map { [ map { $_ + 0 } @{ viridis_at($table, $_) } ] } @{ $request->{fractions} } ]);
    } elsif ($op eq 'pixels') {
        my (undef, $times, $frames) = load($request->{run});
        my @picked;
        for my $target (@{ $request->{targets} }) {
            my $pixel;
            # A frame without a pixel row clear of a tie is replaced by the nearest frame that has one.
            for my $shift (0, 1, -1, 2, -2, 3, -3, 4, -4) {
                $pixel = eval { pick_pixel($times, $frames, $request->{width}, $request->{height}, $target->{position} + $shift, $target->{element}) };
                last if $pixel;
            }
            die "no heatmap pixel near frame $target->{position}: $@" unless $pixel;
            push @picked, $pixel;
        }
        print $json->encode(\@picked);

    } elsif ($op eq 'imageAt') {
        my (undef, $image) = image_frames($request->{run});
        print $json->encode({ map { $_ => $image->[ $request->{frame} ][$_] + 0 } @{ $request->{elements} } });
    } else {
        die "unknown operation $op\n";
    }
    return 0;
}

my $status;
eval {
    die "usage: expect3.pl RUN_DIR | query\n" unless @ARGV == 1;
    $status = $ARGV[0] eq 'query' ? main_query() : main_write($ARGV[0]);
    1;
} or do {
    my $error = $@;
    print STDERR "expect3.pl: $error";
    $status = 2;
};
exit $status;
