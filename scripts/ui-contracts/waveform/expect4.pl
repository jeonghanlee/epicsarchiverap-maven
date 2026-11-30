#!/usr/bin/env perl
# Expected values of the contract of the Difference, Spectrum and Peaks views (step 4), computed from the files the fixture generator wrote.
# Reads neither the page nor the appliance. Perl with core modules; the peaks and the background come from ROOT (root-peaks.C, TSpectrum).
#   expect4.pl RUN_DIR      writes RUN_DIR/expect4.json and, for ROOT, the files RUN_DIR/root/*
# Environment: ROOT_BIN (default: root in PATH).
# The frames the page keeps of the range END - 3600 .. END are every second frame of the 360 the fixture wrote (page step 2); the last one is
# frame 358. The shorter range END - 3600 .. END - 1795 holds 181 frames and the page keeps all of them (the last is frame 180).
use strict;
use warnings;
use FindBin qw($Bin);
use File::Path qw(make_path);
use Digest::SHA;
use JSON::PP;

use constant { PI => 3.14159265358979323846, FRAMES => 360 };
my $json = JSON::PP->new->canonical;
my $run_dir = shift @ARGV // die "usage: expect4.pl RUN_DIR\n";
my $root_bin = $ENV{ROOT_BIN} // 'root';
my $macro = "$Bin/root-peaks.C";

sub slurp_lines {
    my ($path) = @_;
    open(my $in, '<', $path) or die "cannot read $path: $!\n";
    my @lines = <$in>;
    close($in) or die "cannot close $path: $!\n";
    chomp @lines;
    return @lines;
}
sub file_sha { my ($path) = @_; open(my $in, '<:raw', $path) or die "cannot read $path: $!\n"; local $/; my $d = Digest::SHA->new(256); $d->add(<$in>); close($in); return $d->hexdigest; }

# Frames: one line per frame, "seconds,v0,v1,...".
my @wave = map { my @c = split /,/; { t => shift @c, v => [@c] } } slurp_lines("$run_dir/generated-wave.csv");
die "expected " . FRAMES . " frames, found " . scalar(@wave) . "\n" unless @wave == FRAMES;
my @axis = map { my @c = split /,/; { t => shift @c, v => [@c] } } slurp_lines("$run_dir/generated-waveaxis.csv");
my @fs_rows = map { [split /,/] } grep { /^\d/ } slurp_lines("$run_dir/generated-wavefs.csv");
sub fs_at { my ($t) = @_; my $v; for my $r (@fs_rows) { last if $r->[0] > $t; $v = $r->[1]; } die "no sampling frequency at $t\n" unless defined $v; return $v + 0; }

# ---------------------------------------------------------------- difference
sub summary {
    my ($v) = @_;
    my $n = scalar @$v;
    my ($top, $bottom, $sum, $squares) = (0, 0, 0, 0);
    for my $i (0 .. $n - 1) {
        my $x = $v->[$i];
        $sum += $x; $squares += $x * $x;
        $top = $i if $x > $v->[$top];
        $bottom = $i if $x < $v->[$bottom];
    }
    return { n => $n, max => $v->[$top] + 0, maxAt => $top, min => $v->[$bottom] + 0, minAt => $bottom, mean => $sum / $n, rms => sqrt($squares / $n), sum => $sum };
}
sub difference { my ($a, $b) = @_; return [map { $a->[$_] - $b->[$_] } 0 .. $#$a]; }

# ---------------------------------------------------------------- spectrum
sub next_power_of_two { my ($n) = @_; my $p = 1; $p *= 2 while $p < $n; return $p; }
sub window_function {
    my ($name, $n) = @_;    # periodic windows, as scipy.signal.get_window(name, n, fftbins=True)
    return [map { 1 } 1 .. $n] if $name eq 'rectangular';
    return [map { 0.5 - 0.5 * cos(2 * PI * $_ / $n) } 0 .. $n - 1] if $name eq 'hann';
    return [map { 0.54 - 0.46 * cos(2 * PI * $_ / $n) } 0 .. $n - 1] if $name eq 'hamming';
    return [map { 0.42 - 0.5 * cos(2 * PI * $_ / $n) + 0.08 * cos(4 * PI * $_ / $n) } 0 .. $n - 1] if $name eq 'blackman';
    die "unknown window $name\n";
}
sub fft {    # iterative radix-2 on arrays of real and imaginary parts; returns (re, im)
    my ($re_in, $im_in) = @_;
    my $n = scalar @$re_in;
    my @re = @$re_in; my @im = @$im_in;
    my $bits = 0; $bits++ while (1 << $bits) < $n;
    for my $i (0 .. $n - 1) {
        my $j = 0;
        for my $b (0 .. $bits - 1) { $j |= (($i >> $b) & 1) << ($bits - 1 - $b); }
        if ($j > $i) { @re[$i, $j] = @re[$j, $i]; @im[$i, $j] = @im[$j, $i]; }
    }
    for (my $len = 2; $len <= $n; $len *= 2) {
        my $angle = -2 * PI / $len;
        for (my $start = 0; $start < $n; $start += $len) {
            for my $k (0 .. $len / 2 - 1) {
                my ($c, $s) = (cos($angle * $k), sin($angle * $k));
                my ($a, $b) = ($start + $k, $start + $k + $len / 2);
                my $tr = $re[$b] * $c - $im[$b] * $s;
                my $ti = $re[$b] * $s + $im[$b] * $c;
                @re[$a, $b] = ($re[$a] + $tr, $re[$a] - $tr);
                @im[$a, $b] = ($im[$a] + $ti, $im[$a] - $ti);
            }
        }
    }
    return (\@re, \@im);
}
# Periodogram of the array at the sampling frequency fs: the mean removed, the window applied, zero padded to the next power of two;
# the one-sided density is m |X|^2 / (fs sum(w^2)) with m = 2, but 1 for bin 0 and for the bin at fs / 2.
sub spectra {
    my ($values, $fs, $window) = @_;
    my $n = scalar @$values;
    my $nfft = next_power_of_two($n);
    my $mean = 0; $mean += $_ for @$values; $mean /= $n;
    my $w = window_function($window, $n);
    my $power_of_window = 0; $power_of_window += $_ * $_ for @$w;
    my @x = (0) x $nfft;
    $x[$_] = ($values->[$_] - $mean) * $w->[$_] for 0 .. $n - 1;
    my ($re, $im) = fft(\@x, [(0) x $nfft]);
    my $half = int($nfft / 2) + 1;
    my (@freq, @density);
    for my $k (0 .. $half - 1) {
        my $magnitude = $re->[$k] ** 2 + $im->[$k] ** 2;
        my $factor = ($k > 0 && !($nfft % 2 == 0 && $k == $half - 1)) ? 2 : 1;
        push @freq, $k * $fs / $nfft;
        push @density, $magnitude * $factor / ($fs * $power_of_window);
    }
    return { nfft => $nfft, binWidth => $fs / $nfft, frequencies => \@freq, density => \@density };
}
# The strongest bin above 0 Hz (or the bin forced), the frequency refined by the parabola through it and its neighbours, and the width at half
# of the peak power by the linear interpolation of the two crossings (undef when a crossing lies outside the spectrum).
sub spectral_peak {
    my ($f, $p, $forced) = @_;
    my $n = scalar @$p;
    my $index = $forced // 1;
    unless (defined $forced) { for my $k (2 .. $n - 1) { $index = $k if $p->[$k] > $p->[$index]; } }
    my $step = $f->[1] - $f->[0];
    my $frequency = $f->[$index];
    if ($index > 0 && $index < $n - 1) {
        my ($a, $b, $c) = @$p[$index - 1, $index, $index + 1];
        my $d = $a - 2 * $b + $c;
        $frequency += 0.5 * $step * ($a - $c) / $d if $d != 0;
    }
    my $half = $p->[$index] / 2;
    my ($left, $right);
    for (my $k = $index; $k > 0; $k--) { if ($p->[$k - 1] <= $half) { $left = $f->[$k - 1] + $step * ($half - $p->[$k - 1]) / ($p->[$k] - $p->[$k - 1]); last; } }
    for (my $k = $index; $k < $n - 1; $k++) { if ($p->[$k + 1] <= $half) { $right = $f->[$k] + $step * ($p->[$k] - $half) / ($p->[$k] - $p->[$k + 1]); last; } }
    return { bin => $index, binFrequency => $f->[$index], frequency => $frequency, density => $p->[$index], width => (defined $left && defined $right ? $right - $left : undef) };
}
sub spectrum_case {
    my ($values, $fs, $window) = @_;
    my $s = spectra($values, $fs, $window);
    return { fs => $fs, window => $window, nfft => $s->{nfft}, binWidth => $s->{binWidth}, density => $s->{density}, peak => spectral_peak($s->{frequencies}, $s->{density}),
        peakAt => { map { $_ => spectral_peak($s->{frequencies}, $s->{density}, $_) } 100, 101 } };
}

# ---------------------------------------------------------------- ROOT: peaks and background
make_path("$run_dir/root") unless -d "$run_dir/root";
my %inputs;
sub run_root {
    my ($name, $values, %o) = @_;
    my %p = (sigma => 2, threshold => 5, background => 1, markov => 1, window => 3, deconvolution => 3, iterations => 20, direction => 1, %o);
    my ($in, $out) = ("$run_dir/root/in-$name.txt", "$run_dir/root/out-$name.txt");
    open(my $h, '>', $in) or die "cannot write $in: $!\n";
    printf $h "%.17g\n", $_ for @$values;
    close($h) or die "cannot close $in: $!\n";
    $inputs{$name} = file_sha($in);
    my $call = sprintf('root_peaks("%s","%s",%s,%s,%d,%d,%d,%d,%d,%d)', $in, $out, @p{qw(sigma threshold background markov window deconvolution iterations direction)});
    my @command = ($root_bin, '-l', '-b', '-q', '-e', ".L $macro", '-e', $call);
    system { $command[0] } @command;
    die "cannot run $root_bin for $name (status $?): set ROOT_BIN to the root program or put root in PATH\n" if $? != 0;
    my ($version, @positions, @background, @above, $refused);
    for my $line (slurp_lines($out)) {
        if ($line =~ /^version (\S+)/) { $version = $1; }
        elsif ($line =~ /^peak (\S+)$/) { push @positions, $1 + 0; }
        elsif ($line =~ /^background (\d+) (\S+)$/) { $background[$1] = $2 + 0; }
        elsif ($line =~ /^above (\d+) (\S+)$/) { $above[$1] = $2 + 0; }
        elsif ($line =~ /^background-refused (.*)$/) { $refused = $1; }
    }
    return { version => $version, positions => \@positions, background => \@background, above => \@above, refused => $refused };
}
# The width at half of the height above the background: from the element of the peak to each side as far as the first element strictly below
# the level, the crossing by linear interpolation between that element and its neighbour towards the peak; undef when a side never falls.
sub crossing_width {
    my ($v, $top, $level) = @_;
    my $n = scalar @$v;
    my $i = $top; $i-- while $i > 0 && $v->[$i] >= $level;
    return undef if $v->[$i] >= $level;
    my $left = $i + ($level - $v->[$i]) / ($v->[$i + 1] - $v->[$i]);
    my $j = $top; $j++ while $j < $n - 1 && $v->[$j] >= $level;
    return undef if $v->[$j] >= $level;
    my $right = $j - 1 + ($v->[$j - 1] - $level) / ($v->[$j - 1] - $v->[$j]);
    return { left => $left, right => $right, width => $right - $left };
}
# The listing of the Peaks view: the positions of ROOT in its order; the element is the position rounded (TSpectrum::Search takes the array
# value at int(position + 0.5), SearchHighRes leaves GetPositionY unset); the height and the width come from the array minus ROOT's background.
sub peak_case {
    my ($name, $values, %o) = @_;
    my $r = run_root($name, $values, %o);
    my @peaks;
    for my $position (@{$r->{positions}}) {
        my $element = int($position + 0.5);
        my $height = $r->{above}[$element];
        my $crossing = $height > 0 ? crossing_width($r->{above}, $element, $height / 2) : undef;
        push @peaks, { position => $position, element => $element, value => $values->[$element], height => $height, width => ($crossing ? $crossing->{width} : undef) };
    }
    return { count => scalar @peaks, peaks => \@peaks, rootVersion => $r->{version} };
}

# ---------------------------------------------------------------- the cases
my %out;
my $last = 358;
my @frame = map { $_->{v} } @wave;
$out{frames} = { last => $last, first => 0, kept => [grep { $_ % 2 == 0 } 0 .. FRAMES - 1], shorterRangeLast => 180, times => { map { $_ => $wave[$_]{t} + 0 } 0, 1, 180, 181, 356, 358 } };

# G1 Difference: the reference is frame 0.
$out{difference} = {
    map { $_ => do { my $d = difference($frame[$_], $frame[0]); { values => $d, summary => summary($d) } } } 358, 356,
};

# G2, G3, G5 Spectrum
$out{spectrum} = {
    'f358-2048-' . 'rectangular' => spectrum_case($frame[$last], 2048, 'rectangular'),
    'f358-2048-hann' => spectrum_case($frame[$last], 2048, 'hann'),
    'f358-2048-hamming' => spectrum_case($frame[$last], 2048, 'hamming'),
    'f358-2048-blackman' => spectrum_case($frame[$last], 2048, 'blackman'),
    'f358-1024-hann' => spectrum_case($frame[$last], 1024, 'hann'),
    'f0-2048-hann' => spectrum_case($frame[0], 2048, 'hann'),
    'f358-1000-rectangular' => spectrum_case($frame[$last], 1000, 'rectangular'),
};
$out{fsAt} = { map { $_ => fs_at($wave[$_]{t}) } 0, 358 };

# G6 Peaks
$out{peaks} = {
    'f358-default' => peak_case('f358-default', $frame[$last]),
    'f0-default' => peak_case('f0-default', $frame[0]),
    'f356-default' => peak_case('f356-default', $frame[356]),
    'f180-default' => peak_case('f180-default', $frame[180]),
    'axis-default' => peak_case('axis-default', $axis[-1]{v}),
    'f358-sigma4' => peak_case('f358-sigma4', $frame[$last], sigma => 4),
    'f358-nobackground' => peak_case('f358-nobackground', $frame[$last], background => 0),
    'f358-sigma1' => peak_case('f358-sigma1', $frame[$last], sigma => 1),
    'f358-sigma102.2' => peak_case('f358-sigma102.2', $frame[$last], sigma => 102.2),
    'f358-threshold99.9' => peak_case('f358-threshold99.9', $frame[$last], threshold => 99.9),
};

# G7 Background: ROOT's clipping with the iterations and the direction of the row; the array and the array minus the background are kept whole.
$out{background} = {};
for my $row (['20-falling', 20, 1], ['10-rising', 10, 0], ['1023-falling', 1023, 1]) {
    my ($label, $iterations, $direction) = @$row;
    my $r = run_root("b-$label", $frame[$last], iterations => $iterations, direction => $direction);
    die "ROOT refused the background of $label: $r->{refused}\n" if $r->{refused};
    $out{background}{$label} = { iterations => $iterations, direction => $direction ? 'decreasing' : 'increasing', background => $r->{background}, above => $r->{above}, values => $frame[$last] };
}

$out{provenance} = { rootBin => $root_bin, macroSha256 => file_sha($macro), inputSha256 => \%inputs,
    rootVersion => (values %{$out{peaks}})[0]{rootVersion} };
open(my $o, '>', "$run_dir/expect4.json") or die "cannot write expect4.json: $!\n";
print $o $json->encode(\%out);
close($o) or die "cannot close expect4.json: $!\n";
printf "expect4: ROOT %s, macro sha256 %s, %d ROOT inputs\n", $out{provenance}{rootVersion}, $out{provenance}{macroSha256}, scalar keys %inputs;
printf "expect4: f358 default: %d peaks, first at %.6f (element %d, height %.6g, width %s)\n", $out{peaks}{'f358-default'}{count},
    @{$out{peaks}{'f358-default'}{peaks}[0]}{qw(position element height)}, defined $out{peaks}{'f358-default'}{peaks}[0]{width} ? sprintf('%.6g', $out{peaks}{'f358-default'}{peaks}[0]{width}) : 'undefined';
