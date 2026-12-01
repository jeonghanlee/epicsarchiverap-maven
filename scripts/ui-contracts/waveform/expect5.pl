#!/usr/bin/env perl
# Expected values of the Image contract (step 5), computed from the files the fixture generator wrote. Reads neither the page nor the
# appliance. Core modules only.
#   expect5.pl RUN_DIR      checks the generated frame files of RUN_DIR and writes RUN_DIR/expect5.json (the frame counts, times and sizes)
#   expect5.pl query        reads one JSON request on stdin and prints the answer as JSON; the request names the run folder:
#       {"op": "scene", "run": DIR, "kind": "image", "frame": 19, "width": 640, "height": 480, "region": [x0, x1, y0, y1] | null,
#        "level": NUMBER | null, "backgroundRegion": [x0, x1, y0, y1] | null, "reference": FRAME | null}
#           the values of a region (whole frame when null): total, mean, minimum, first peak, centroid, projections, the Gaussian size of
#           each projection; the frame minus the reference frame when "reference" is given; the background first when "level" or
#           "backgroundRegion" is given
#       {"op": "grid", "run": DIR, "kind": ..., "frame": ..., "width": ..., "height": ..., "difference": FRAME | null}
#           the colour grid of the picture: block size, size of the grid, lowest and highest value of the scale, the three iso-line levels
#       {"op": "colours", "run": DIR, "kind": ..., "frame": ..., "width": ..., "height": ..., "cells": [[gx, gy], ...], "difference": FRAME | null}
#           the viridis colour (or the diverging colour of a difference) of the display cells named
#       {"op": "viridis", "fractions": [0, 0.1, ...]}   the viridis colours at the table index half-up of 255 times each fraction
#       {"op": "series", "run": DIR, "kind": ..., "frames": [...], "width": ..., "height": ..., "region": [...] | null}
#           the values of the region for each frame
# The Gaussian size of a projection is the least-squares fit of a Gaussian and a constant by Levenberg-Marquardt from a start made of the
# data (the amplitude the range of the projection, the centre the first position of its maximum, the width one sixth of the number of
# positions, the constant its minimum); the errors are the roots of the diagonal of the inverse of half the exact Hessian of the
# chi-square, scaled by the reduced chi-square, as an unweighted fit is scaled.
use strict;
use warnings;
use FindBin qw($Bin);
use JSON::PP;
use POSIX qw(floor);

use constant { LEVELS => [ 0.1, 0.5, 0.9 ], GRID_WIDTH => 1000, GRID_HEIGHT => 800, FWHM_FACTOR => 2 * sqrt(2 * log(2)) };
my %LENGTH = (image => 307200, frame => 2304000, laser => 1405025, als => 288369, airy => 4915200, screen => 805486, bound => 5529600);
my $json = JSON::PP->new->canonical;

sub half_up { my ($x) = @_; return floor($x + 0.5); }

sub frame_count {
    my ($run, $kind) = @_;
    my $record = 8 + 4 * $LENGTH{$kind};
    my $size = -s "$run/generated-$kind.bin";
    die "no generated frame file for $kind in $run\n" unless defined $size;
    die "the frame file of $kind does not hold whole frames\n" if $size % $record;
    return $size / $record;
}

# One frame of a kind: its time in epoch seconds and its elements (seek to the record, no other frame is read).
sub read_frame {
    my ($run, $kind, $index) = @_;
    my $length = $LENGTH{$kind} or die "unknown kind $kind\n";
    my $record = 8 + 4 * $length;
    open(my $in, '<:raw', "$run/generated-$kind.bin") or die "cannot read the $kind file: $!\n";
    seek($in, $record * $index, 0) or die "cannot seek in the $kind file: $!\n";
    read($in, my $buffer, $record) == $record or die "frame $index of $kind is not in the file\n";
    close($in) or die "cannot close the $kind file: $!\n";
    return (unpack('q>', substr($buffer, 0, 8)), [ unpack('l>*', substr($buffer, 8)) ]);
}

sub check_size {
    my ($pixels, $width, $height) = @_;
    die "the image of $width by $height has $width * $height elements, the array has " . scalar(@$pixels) . "\n" unless @$pixels == $width * $height;
}

# Total, mean, minimum, first maximum in row order, centroid and the two projections of a block [x0, x1) by [y0, y1).
sub region_stats {
    my ($pixels, $width, $height, $region) = @_;
    my ($x0, $x1, $y0, $y1) = @$region;
    my (@px, @py);
    $px[$_ - $x0] = 0 for $x0 .. $x1 - 1;
    $py[$_ - $y0] = 0 for $y0 .. $y1 - 1;
    my ($total, $min, $best, $peak) = (0, undef, undef, undef);
    for my $y ($y0 .. $y1 - 1) {
        my $row = $y * $width;
        for my $x ($x0 .. $x1 - 1) {
            my $v = $pixels->[$row + $x];
            $total += $v;
            $px[$x - $x0] += $v;
            $py[$y - $y0] += $v;
            $min = $v if !defined $min || $v < $min;
            if (!defined $best || $v > $best) { $best = $v; $peak = { value => $v, x => $x, y => $y }; }
        }
    }
    my $centroid;
    if ($total > 0) {
        my ($sx, $sy) = (0, 0);
        $sx += ($x0 + $_) * $px[$_] for 0 .. $#px;
        $sy += ($y0 + $_) * $py[$_] for 0 .. $#py;
        $centroid = { x => $sx / $total, y => $sy / $total };
    }
    my $count = ($x1 - $x0) * ($y1 - $y0);
    return { x0 => $x0, x1 => $x1, y0 => $y0, y1 => $y1, total => $total, mean => $total / $count, min => $min, peak => $peak, centroid => $centroid, projectionX => \@px, projectionY => \@py };
}

# Solves A x = b by Gaussian elimination with partial pivoting; undef when A is singular.
sub solve {
    my ($a, $b) = @_;
    my $n = @$b;
    my @m = map { [ @{ $a->[$_] }, $b->[$_] ] } 0 .. $n - 1;
    for my $c (0 .. $n - 1) {
        my $p = $c;
        for my $r ($c + 1 .. $n - 1) { $p = $r if abs($m[$r][$c]) > abs($m[$p][$c]); }
        return undef if $m[$p][$c] == 0;
        @m[ $c, $p ] = @m[ $p, $c ];
        for my $r ($c + 1 .. $n - 1) {
            my $f = $m[$r][$c] / $m[$c][$c];
            $m[$r][$_] -= $f * $m[$c][$_] for $c .. $n;
        }
    }
    my @x;
    for my $r (reverse 0 .. $n - 1) {
        my $s = $m[$r][$n];
        $s -= $m[$r][$_] * $x[$_] for $r + 1 .. $n - 1;
        $x[$r] = $s / $m[$r][$r];
    }
    return \@x;
}

sub invert {
    my ($a) = @_;
    my $n = @$a;
    my @columns;
    for my $k (0 .. $n - 1) {
        my $x = solve($a, [ map { $_ == $k ? 1 : 0 } 0 .. $n - 1 ]) or return undef;
        $columns[$k] = $x;
    }
    return [ map { my $r = $_; [ map { $columns[$_][$r] } 0 .. $n - 1 ] } 0 .. $n - 1 ];
}

# The model a exp(-(x - mu)^2 / (2 s^2)) + c at x, its first derivatives with respect to (a, mu, s, c) and its second derivatives.
sub gauss {
    my ($x, $p, $second) = @_;
    my ($a, $mu, $s, $c) = @$p;
    my $d = $x - $mu;
    my $e = exp(-$d * $d / (2 * $s * $s));
    my $f = $a * $e + $c;
    my @g = ($e, $a * $e * $d / ($s * $s), $a * $e * $d * $d / ($s**3), 1);
    return ($f, \@g) unless $second;
    my @h = map { [ (0) x 4 ] } 0 .. 3;
    $h[0][1] = $h[1][0] = $e * $d / ($s * $s);
    $h[0][2] = $h[2][0] = $e * $d * $d / ($s**3);
    $h[1][1] = $a * $e * ($d * $d / ($s**4) - 1 / ($s * $s));
    $h[1][2] = $h[2][1] = $a * $e * ($d**3 / ($s**5) - 2 * $d / ($s**3));
    $h[2][2] = $a * $e * ($d**4 / ($s**6) - 3 * $d * $d / ($s**4));
    return ($f, \@g, \@h);
}

sub chi_square {
    my ($x, $y, $p) = @_;
    my $sum = 0;
    for my $i (0 .. $#$x) { my ($f) = gauss($x->[$i], $p); return 9**9**9 unless $f == $f; $sum += ($y->[$i] - $f)**2; }
    return $sum;
}

# The Gaussian size of a projection (positions x, sums y), or { ok => 0, reason } when it cannot be fitted.
sub gaussian_size {
    my ($x, $y) = @_;
    my ($top, $high, $low) = (0, undef, undef);
    for my $i (0 .. $#$y) {
        if (!defined $high || $y->[$i] > $high) { $high = $y->[$i]; $top = $i; }
        $low = $y->[$i] if !defined $low || $y->[$i] < $low;
    }
    return { ok => JSON::PP::false, reason => 'constant' } if $high == $low;
    my @p = ($high - $low, $x->[$top], @$x / 6, $low);
    my $chi = chi_square($x, $y, \@p);
    my $lambda = 1e-3;
    my $converged = 0;
    for my $iteration (1 .. 20000) {
        my (@jj, @jr);
        @jj = map { [ (0) x 4 ] } 0 .. 3;
        @jr = (0) x 4;
        for my $i (0 .. $#$x) {
            my ($f, $g) = gauss($x->[$i], \@p);
            my $r = $y->[$i] - $f;
            for my $k (0 .. 3) { $jr[$k] += $g->[$k] * $r; $jj[$k][$_] += $g->[$k] * $g->[$_] for 0 .. 3; }
        }
        my $improved = 0;
        for my $try (1 .. 40) {
            my @a = map { my $r = $_; [ map { $jj[$r][$_] + ($_ == $r ? $lambda * $jj[$r][$r] : 0) } 0 .. 3 ] } 0 .. 3;
            my $step = solve(\@a, \@jr);
            my @q = $step ? map { $p[$_] + $step->[$_] } 0 .. 3 : @p;
            my $candidate = $step && $q[2] != 0 ? chi_square($x, $y, \@q) : 9**9**9;
            if ($candidate < $chi) {
                my $relative = ($chi - $candidate) / ($chi || 1);
                my $size = 0;
                $size += abs($step->[$_]) for 0 .. 3;
                @p = @q;
                $chi = $candidate;
                $lambda = $lambda / 10 > 1e-15 ? $lambda / 10 : 1e-15;
                $improved = 1;
                $converged = 1 if $relative < 1e-15 || $size < 1e-13 * (abs($p[0]) + abs($p[1]) + abs($p[2]) + abs($p[3]));
                last;
            }
            $lambda *= 10;
        }
        if (!$improved) { $converged = 1; last; }
        last if $converged;
    }
    return { ok => JSON::PP::false, reason => 'did not converge' } unless $converged;
    my $dof = @$x - 4;
    return { ok => JSON::PP::false, reason => 'no degree of freedom' } if $dof < 1;
    # Half the exact Hessian of the chi-square: sum of g g' - (y - f) d2f.
    my @h = map { [ (0) x 4 ] } 0 .. 3;
    for my $i (0 .. $#$x) {
        my ($f, $g, $second) = gauss($x->[$i], \@p, 1);
        my $r = $y->[$i] - $f;
        for my $k (0 .. 3) { $h[$k][$_] += $g->[$k] * $g->[$_] - $r * $second->[$k][$_] for 0 .. 3; }
    }
    my $inverse = invert(\@h);
    my @errors = $inverse ? map { sqrt(($inverse->[$_][$_] * $chi) / $dof > 0 ? ($inverse->[$_][$_] * $chi) / $dof : 0) } 0 .. 3 : (undef) x 4;
    my $sigma = abs($p[2]);
    return { ok => JSON::PP::true, params => \@p, errors => \@errors, sigma => $sigma, sigmaError => $errors[2], centre => $p[1], centreError => $errors[1], fwhm => FWHM_FACTOR * $sigma, chi2PerDof => $chi / $dof };
}

sub positions { my ($from, $count) = @_; return [ map { $from + $_ } 0 .. $count - 1 ]; }

# The pixels of a request: the frame, or the frame minus the reference, after the background of the request.
sub pixels_of {
    my ($request) = @_;
    my ($width, $height) = ($request->{width}, $request->{height});
    my (undef, $pixels) = read_frame($request->{run}, $request->{kind}, $request->{frame});
    check_size($pixels, $width, $height);
    if (defined $request->{reference}) {
        my (undef, $reference) = read_frame($request->{run}, $request->{kind}, $request->{reference});
        $pixels = [ map { $pixels->[$_] - $reference->[$_] } 0 .. $#$pixels ];
    }
    return $pixels;
}

sub scene {
    my ($request) = @_;
    my ($width, $height) = ($request->{width}, $request->{height});
    my $pixels = pixels_of($request);
    my $level;
    if (defined $request->{level}) { $level = $request->{level}; }
    elsif (defined $request->{backgroundRegion}) { $level = region_stats($pixels, $width, $height, $request->{backgroundRegion})->{mean}; }
    $pixels = [ map { $_ - $level } @$pixels ] if defined $level;
    my $region = $request->{region} || [ 0, $width, 0, $height ];
    my $stats = region_stats($pixels, $width, $height, $region);
    $stats->{sizeX} = gaussian_size(positions($stats->{x0}, scalar @{ $stats->{projectionX} }), $stats->{projectionX});
    $stats->{sizeY} = gaussian_size(positions($stats->{y0}, scalar @{ $stats->{projectionY} }), $stats->{projectionY});
    $stats->{level} = $level;
    return $stats;
}

# The display grid of a frame: blocks of b by b pixels, each its highest pixel (for signed values the one of largest size).
sub display_grid {
    my ($pixels, $width, $height, $signed) = @_;
    my $b = 1;
    my $need = $width / GRID_WIDTH > $height / GRID_HEIGHT ? $width / GRID_WIDTH : $height / GRID_HEIGHT;
    $b = int($need) == $need ? $need : int($need) + 1 if $need > 1;
    my $gw = int(($width + $b - 1) / $b);
    my $gh = int(($height + $b - 1) / $b);
    my @cells = (undef) x ($gw * $gh);
    for my $y (0 .. $height - 1) {
        my $row = int($y / $b) * $gw;
        my $source = $y * $width;
        for my $x (0 .. $width - 1) {
            my $k = $row + int($x / $b);
            my $v = $pixels->[$source + $x];
            my $held = $cells[$k];
            $cells[$k] = $v if !defined $held || ($signed ? abs($v) > abs($held) : $v > $held);
        }
    }
    return { cells => \@cells, width => $gw, height => $gh, block => $b };
}

sub range_of {
    my ($pixels) = @_;
    my ($low, $high) = ($pixels->[0], $pixels->[0]);
    for (@$pixels) { $low = $_ if $_ < $low; $high = $_ if $_ > $high; }
    return ($low, $high);
}

sub grid_scale {
    my ($pixels, $signed) = @_;
    my ($low, $high) = range_of($pixels);
    my $largest = abs($low) > abs($high) ? abs($low) : abs($high);
    $largest = 1 if $largest == 0;
    my $scale_low = $signed ? -$largest : $low;
    my $span = $signed ? 2 * $largest : ($high - $low || 1);
    return ($scale_low, $span, $largest, $low, $high);
}

sub grid_answer {
    my ($request) = @_;
    my $signed = defined $request->{reference} ? 1 : 0;
    my $pixels = pixels_of($request);
    my $grid = display_grid($pixels, $request->{width}, $request->{height}, $signed);
    my ($scale_low, $span, $largest, $low, $high) = grid_scale($pixels, $signed);
    my @levels = $signed ? (-$largest / 2, $largest / 2) : map { $low + $_ * ($high - $low) } @{ +LEVELS };
    return { block => $grid->{block}, width => $grid->{width}, height => $grid->{height}, low => $scale_low + 0, high => $scale_low + $span, levels => \@levels };
}

sub slurp_lines {
    my ($path) = @_;
    open(my $in, '<', $path) or die "cannot read $path: $!\n";
    my @lines = <$in>;
    close($in) or die "cannot close $path: $!\n";
    return @lines;
}

sub viridis_table {
    my @table;
    for my $line (slurp_lines("$Bin/viridis256.txt")) {
        next if $line =~ /^#/;
        push @table, [ split ' ', $line ];
    }
    die "viridis256.txt does not hold 256 steps\n" unless @table == 256;
    return \@table;
}

# The diverging scale of a difference is d3.interpolateRdBu(1 - t): the 11 colours of ColorBrewer RdBu (red to blue) blended by the uniform
# cubic B-spline of d3-interpolate (rgbBasis), each channel rounded.
sub rdbu_at {
    my ($t) = @_;
    my @anchor = ([ 103, 0, 31 ], [ 178, 24, 43 ], [ 214, 96, 77 ], [ 244, 165, 130 ], [ 253, 219, 199 ], [ 247, 247, 247 ], [ 209, 229, 240 ], [ 146, 197, 222 ], [ 67, 147, 195 ], [ 33, 102, 172 ], [ 5, 48, 97 ]);
    my $u = 1 - $t;
    my $n = @anchor - 1;
    my $i;
    if ($u <= 0) { $u = 0; $i = 0; } elsif ($u >= 1) { $u = 1; $i = $n - 1; } else { $i = int($u * $n); }
    my $t1 = ($u - $i / $n) * $n;
    my ($t2, $t3) = ($t1 * $t1, $t1 * $t1 * $t1);
    my @rgb;
    for my $c (0 .. 2) {
        my $v1 = $anchor[$i][$c];
        my $v2 = $anchor[ $i + 1 ][$c];
        my $v0 = $i > 0 ? $anchor[ $i - 1 ][$c] : 2 * $v1 - $v2;
        my $v3 = $i < $n - 1 ? $anchor[ $i + 2 ][$c] : 2 * $v2 - $v1;
        my $v = ((1 - 3 * $t1 + 3 * $t2 - $t3) * $v0 + (4 - 6 * $t2 + 3 * $t3) * $v1 + (1 + 3 * $t1 + 3 * $t2 - 3 * $t3) * $v2 + $t3 * $v3) / 6;
        $v = 0 if $v < 0;
        $v = 255 if $v > 255;
        push @rgb, half_up($v);
    }
    return \@rgb;
}

sub colours_answer {
    my ($request) = @_;
    my $signed = defined $request->{reference} ? 1 : 0;
    my $pixels = pixels_of($request);
    my $grid = display_grid($pixels, $request->{width}, $request->{height}, $signed);
    my ($scale_low, $span) = grid_scale($pixels, $signed);
    my $table = viridis_table();
    my @out;
    for my $cell (@{ $request->{cells} }) {
        my ($gx, $gy) = @$cell;
        my $v = $grid->{cells}[ $gy * $grid->{width} + $gx ];
        my $f = ($v - $scale_low) / $span;
        my $k = half_up($f * 255);
        $k = 0 if $k < 0;
        $k = 255 if $k > 255;
        push @out, { cell => $cell, value => $v + 0, colour => $signed ? rdbu_at($k / 255) : [ map { $_ + 0 } @{ $table->[$k] } ] };
    }
    return \@out;
}

sub viridis_answer {
    my ($request) = @_;
    my $table = viridis_table();
    return [ map { my $k = half_up($_ * 255); [ map { $_ + 0 } @{ $table->[$k] } ] } @{ $request->{fractions} } ];
}

sub series_answer {
    my ($request) = @_;
    my @out;
    for my $frame (@{ $request->{frames} }) {
        my $s = scene({ %$request, frame => $frame });
        push @out, { frame => $frame, total => $s->{total}, centroidX => $s->{centroid} ? $s->{centroid}{x} : undef, centroidY => $s->{centroid} ? $s->{centroid}{y} : undef,
            peak => $s->{peak}{value}, sigmaX => $s->{sizeX}{ok} ? $s->{sizeX}{sigma} : undef, sigmaY => $s->{sizeY}{ok} ? $s->{sizeY}{sigma} : undef };
    }
    return \@out;
}

sub main_write {
    my ($run) = @_;
    my %out = (kinds => {});
    for my $kind (sort keys %LENGTH) {
        next unless -e "$run/generated-$kind.bin";
        my $count = frame_count($run, $kind);
        my @times = map { (read_frame($run, $kind, $_))[0] + 0 } 0 .. $count - 1;
        $out{kinds}{$kind} = { count => $count + 0, length => $LENGTH{$kind} + 0, times => \@times };
    }
    open(my $fh, '>', "$run/expect5.json") or die "cannot write expect5.json: $!\n";
    print {$fh} $json->encode(\%out) or die "cannot write expect5.json: $!\n";
    close($fh) or die "cannot close expect5.json: $!\n";
    printf "expect5.json written: %s\n", join(', ', map { "$_ $out{kinds}{$_}{count} frames" } sort keys %{ $out{kinds} });
}

my $mode = shift @ARGV // die "usage: expect5.pl RUN_DIR | query\n";
if ($mode eq 'query') {
    my $request = decode_json(do { local $/; <STDIN> });
    my %ops = (scene => \&scene, grid => \&grid_answer, colours => \&colours_answer, viridis => \&viridis_answer, series => \&series_answer);
    my $op = $ops{ $request->{op} // '' } or die "unknown op\n";
    print $json->encode($op->($request));
} else {
    main_write($mode);
}
