package org.epics.archiverappliance.retrieval;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;

import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;

/**
 * The answer of every operator of the registry for a range that starts at a time without a sample, at a sample,
 * before the first sample of the PV, or over several ranges, through {@code getData.json} and the pvAccess action,
 * with only the HTTP transport substituted, compared with controls as {@link RangeStartAnswers} describes. The
 * cases C1 to C15 and the checks P1 to P11 are those of the test contract of M37 in the milestone register.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class RetrievalRangeStartTest extends RangeStartAnswers {
    @TempDir
    static Path root;

    @BeforeAll
    void setup() throws Exception {
        ConfigServiceForTests tests = new ConfigServiceForTests(-1);
        config = tests;
        servlet = ServletTransportFixture.initServlet(tests);
        stores = new RangeStartStores(tests, root);
        long[] a = span(0, 3 * HOUR - 1, HOUR, 4800, 5400);
        stores.hourly("RangeStart:A", a);
        String b = stores.url("RangeStart_B", "PARTITION_YEAR");
        stores.write(b, "RangeStart:B", a);
        stores.register("RangeStart:B", b);
        stores.samples.put("RangeStart:B", a);
        String sts = stores.url("RangeStart_chainSTS", "PARTITION_HOUR");
        String mts = stores.url("RangeStart_chainMTS", "PARTITION_DAY");
        stores.write(sts, "RangeStart:chain", span(2 * HOUR + 1, 3 * HOUR - 1));
        stores.write(mts, "RangeStart:chain", span(0, 2 * HOUR - 1, 6600));
        stores.register("RangeStart:chain", sts, mts);
        stores.samples.put("RangeStart:chain", join(span(0, 2 * HOUR - 1, 6600), span(2 * HOUR + 1, 3 * HOUR - 1)));
        stores.hourly("RangeStart:D", span(0, 3 * HOUR - 1, 1200, 4800));
        stores.hourly("RangeStart:E", span(YEAR_2011 - 2 * HOUR, YEAR_2011 + 2 * HOUR - 1, YEAR_2011 - 2400));
        stores.hourly("RangeStart:F", join(span(0, HOUR), span(2 * HOUR, 3 * HOUR - 1)));
        // P12: one PV of each scalar type that optimized reads, without the sample at 01:20:00.
        for (ArchDBRTypes type : P12_TYPES) {
            stores.hourlyTyped("RangeStart:typed" + type.name(), type, 0, 3 * HOUR - 1, 4800);
        }
        // C15: two stores whose samples interleave from 02:00:00 on, as when ETL has copied part of an hour: the
        // hourly store holds the odd seconds of that hour, the daily store every second before it and its even seconds.
        String sts2 = stores.url("RangeStart_interleavedSTS", "PARTITION_HOUR");
        String mts2 = stores.url("RangeStart_interleavedMTS", "PARTITION_DAY");
        long[] odd = java.util.stream.LongStream.rangeClosed(2 * HOUR + 1, 3 * HOUR - 1).filter(s -> s % 2 == 1).toArray();
        long[] even = java.util.stream.LongStream.rangeClosed(2 * HOUR, 3 * HOUR - 2).filter(s -> s % 2 == 0).toArray();
        long[] daily = join(span(0, 2 * HOUR - 1, 4800), even);
        stores.write(sts2, "RangeStart:interleaved", odd);
        stores.write(mts2, "RangeStart:interleaved", daily);
        stores.register("RangeStart:interleaved", sts2, mts2);
        stores.samples.put("RangeStart:interleaved", join(span(0, 2 * HOUR - 1, 4800), span(2 * HOUR, 3 * HOUR - 1)));
    }

    @AfterAll
    void cleanup() {
        ((ConfigServiceForTests) config).shutdownNow();
    }

    List<Case> cases() {
        List<Case> cases = new ArrayList<>();
        List<String> point = List.of("P1", "P7", "P10", "P11", "P8");
        List<String> none = List.of("P2", "P7", "P10", "P11", "P8");
        long end = 3 * HOUR - 1;
        for (String[] store : new String[][] {{"C1", "RangeStart:A"}, {"C5", "RangeStart:B"}}) {
            int n = Integer.parseInt(store[0].substring(1));
            cases.add(new Case("C" + n, store[1], 4800, end, 4799L, point));
            cases.add(new Case("C" + (n + 1), store[1], HOUR, end, HOUR - 1, point));
            cases.add(new Case("C" + (n + 2), store[1], 5400, end, 5399L, point));
            cases.add(new Case("C" + (n + 3), store[1], 4500, end, null, none));
        }
        cases.add(new Case("C9", "RangeStart:chain", 2 * HOUR, end, 2 * HOUR - 1, point));
        cases.add(new Case("C10", "RangeStart:chain", 6600, end, 6599L, point));
        cases.add(new Case("C12", "RangeStart:E", YEAR_2011 - 2400, YEAR_2011 + 2 * HOUR - 1, YEAR_2011 - 2401,
                point));
        cases.add(new Case("C13", "RangeStart:A", -HOUR, 1800, null, List.of("P3", "P7", "P10", "P11", "P8")));
        cases.add(new Case("C14", "RangeStart:F", 4800, 6000, HOUR, point));
        // The raw reading of overlapping stores keeps its own merge, which M37 does not change; no P8.
        cases.add(new Case("C15", "RangeStart:interleaved", 4800, end, 4799L, List.of("P1", "P7", "P10", "P11")));
        return cases;
    }

    /** The scalar types of P12. */
    static final ArchDBRTypes[] P12_TYPES = {
        ArchDBRTypes.DBR_SCALAR_DOUBLE, ArchDBRTypes.DBR_SCALAR_FLOAT, ArchDBRTypes.DBR_SCALAR_INT,
        ArchDBRTypes.DBR_SCALAR_SHORT, ArchDBRTypes.DBR_SCALAR_BYTE, ArchDBRTypes.DBR_SCALAR_ENUM,
    };

    @TestFactory
    Stream<DynamicTest> answersByTheRule() {
        List<DynamicTest> tests = new ArrayList<>();
        // P12: the raw answer of optimized keeps the value of the point before the range, an array of one element,
        // for every scalar type.
        for (ArchDBRTypes type : P12_TYPES) {
            tests.add(DynamicTest.dynamicTest("P12 " + type.name() + " optimized_100 getData.raw", () -> {
                List<Event> answer = raw("RangeStart:typed" + type.name(), "optimized_100", 4800, 3 * HOUR - 1);
                double expected = RangeStartStores.typedValue(type, 4799).getValue().doubleValue();
                assertTrue(!answer.isEmpty(), "P12 " + type + " the raw answer is empty");
                Event point = answer.get(0);
                assertEquals(BASE + 4799, point.seconds(), "P12 " + type + " time of the point: " + answer.subList(0, Math.min(2, answer.size())));
                assertEquals(List.of(expected), point.value(), "P12 " + type + " value of the point, an array of one element: " + point);
            }));
        }
        for (Case c : cases()) {
            for (String check : c.checks()) {
                if (check.equals("P8")) {
                    tests.add(DynamicTest.dynamicTest(c.id() + " P8 raw", () -> {
                        List<Event> expected = new ArrayList<>();
                        if (c.before() != null) expected.add(new Event(BASE + c.before(), 0, (double) c.before()));
                        for (long s : inRange(c.pv(), c.from(), c.to())) expected.add(new Event(BASE + s, 0, (double) s));
                        assertAnswer(expected, json(c.pv(), null, c.from(), c.to()), c.id() + " raw");
                    }));
                    continue;
                }
                for (String pp : operators()) {
                    tests.add(DynamicTest.dynamicTest(c.id() + " " + check + " " + pp, () -> {
                        switch (check) {
                            case "P1" -> assertAnswer(
                                    expected(c, pp), json(c.pv(), pp, c.from(), c.to()), c.id() + " " + pp);
                            case "P2", "P3" -> {
                                // No point before the range, whatever the controls answer: no event earlier than the
                                // start, the bin that contains the start being stamped no earlier than it.
                                List<Event> answer = json(c.pv(), pp, c.from(), c.to());
                                long start = (BASE + c.from()) * 1_000_000_000L;
                                assertTrue(answer.stream().allMatch(e -> e.seconds() * 1_000_000_000L + e.nanos() >= start),
                                        c.id() + " " + pp + " answers an event before the start: " + answer);
                                // P3: the PV has no sample before the range, so the expected answer is the operator run
                                // in the test over the samples of the range, which does not pass through the reading
                                // that decides on the point; a range control would pass through it as the case does.
                                List<Event> expected = check.equals("P3")
                                        ? operatorOverRange(c.pv(), pp, c.from(), c.to())
                                        : expected(c, pp);
                                assertAnswer(expected, answer, c.id() + " " + pp);
                            }
                            case "P7" -> {
                                List<Event> fromJson = json(c.pv(), pp, c.from(), c.to());
                                List<Event> fromPva = pva(c.pv(), pp, c.from(), c.to());
                                if (optimizedFamily(pp)) {
                                    assertEquals(fromJson.stream().map(e -> e.seconds() * 1_000_000_000L + e.nanos()).toList(),
                                            fromPva.stream().map(e -> e.seconds() * 1_000_000_000L + e.nanos()).toList(),
                                            c.id() + " " + pp + " times of the pvAccess answer");
                                } else {
                                    assertAnswer(fromJson, fromPva, c.id() + " " + pp + " pvAccess");
                                }
                            }
                            case "P11" -> {
                                // The raw answer, like the pvAccess action, holds one type, so the point of the optimized
                                // family is an array of one element there: its times are compared.
                                List<Event> fromJson = json(c.pv(), pp, c.from(), c.to());
                                List<Event> fromRaw = raw(c.pv(), pp, c.from(), c.to());
                                if (optimizedFamily(pp)) {
                                    assertEquals(fromJson.stream().map(e -> e.seconds() * 1_000_000_000L + e.nanos()).toList(),
                                            fromRaw.stream().map(e -> e.seconds() * 1_000_000_000L + e.nanos()).toList(),
                                            c.id() + " " + pp + " times of the getData.raw answer");
                                } else {
                                    assertAnswer(fromJson, fromRaw, c.id() + " " + pp + " getData.raw");
                                }
                            }
                            case "P10" -> {
                                Map<String, String> query = new LinkedHashMap<>();
                                query.put("pv", c.pv());
                                query.put("pp", pp);
                                query.put("from", iso(c.from()));
                                query.put("to", iso(c.to()));
                                assertAnswer(json(c.pv(), pp, c.from(), c.to()), forPVs(query),
                                        c.id() + " " + pp + " getDataForPVs");
                            }
                            default -> throw new IllegalStateException(check);
                        }
                    }));
                }
            }
        }
        // C11: two ranges in one request; the answer is split at 01:00:00.
        for (String pp : operators()) {
            tests.add(DynamicTest.dynamicTest("C11 P5 " + pp, () -> {
                Map<String, String> query = new LinkedHashMap<>();
                query.put("pv", "RangeStart:D");
                query.put("pp", pp);
                query.put("timeranges", iso(1200) + "," + iso(2400) + "," + iso(4800) + "," + iso(6000));
                List<Event> answer = jsonAnswer(query);
                List<Event> first = answer.stream().filter(e -> e.seconds() < BASE + HOUR).toList();
                List<Event> second = answer.stream().filter(e -> e.seconds() >= BASE + HOUR).toList();
                Case one = new Case("C11", "RangeStart:D", 1200, 2400, 1199L, List.of());
                Case two = new Case("C11", "RangeStart:D", 4800, 6000, 4799L, List.of());
                List<Event> expectedFirst = expected(one, pp);
                List<Event> expectedSecond = expected(two, pp);
                assertTrue(Objects.equals(expectedFirst, first) && Objects.equals(expectedSecond, second),
                        "C11 " + pp + "\n expected " + expectedFirst + " | " + expectedSecond
                                + "\n actual   " + first + " | " + second);
            }));
        }
        return tests.stream();
    }
}
