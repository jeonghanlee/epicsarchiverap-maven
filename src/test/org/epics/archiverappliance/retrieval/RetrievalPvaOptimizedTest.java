package org.epics.archiverappliance.retrieval;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * The pvAccess action answers the operators of the optimized family with the statistics of each bin, as
 * {@code getData.json} does, for a store of hourly partitions and for one of a partition a year. The PVs hold one
 * sample a second for three hours, each with its second as its value, so the statistics of a bin differ from one
 * another. The range starts at 01:20:00, where the PVs hold no sample: the answer then starts with the point before
 * the range, a scalar sample ahead of the arrays of statistics, and the pvAccess action writes every value by the
 * type of the answer of the operator, the point as an array of one element.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class RetrievalPvaOptimizedTest extends RangeStartAnswers {
    private static final String[] OPERATORS =
            {"optimized_100", "optimizedSample_100", "optimLastSample_100", "optimLastSampleSample_100"};
    private static final String HOURLY = "PvaOptimized:hourly";
    private static final String YEARLY = "PvaOptimized:yearly";
    /** 01:20:00, in seconds from BASE. */
    private static final long FROM = 4800;
    private static final long END = 3 * HOUR - 1;

    @TempDir
    static Path root;

    @BeforeAll
    void setup() throws Exception {
        ConfigServiceForTests tests = new ConfigServiceForTests(-1);
        config = tests;
        servlet = ServletTransportFixture.initServlet(tests);
        stores = new RangeStartStores(tests, root);
        long[] seconds = span(0, END, FROM);
        stores.hourly(HOURLY, seconds);
        String yearly = stores.url("PvaOptimized_yearly", "PARTITION_YEAR");
        stores.write(yearly, YEARLY, seconds);
        stores.register(YEARLY, yearly);
    }

    @AfterAll
    void cleanup() {
        ((ConfigServiceForTests) config).shutdownNow();
    }

    private static String time(Event event) {
        return event.seconds() + "." + event.nanos();
    }

    @TestFactory
    Stream<DynamicTest> answersTheStatisticsOfEachBin() {
        List<DynamicTest> tests = new ArrayList<>();
        for (String pv : List.of(HOURLY, YEARLY)) {
            for (String operator : OPERATORS) {
                String what = pv + " " + operator;
                tests.add(DynamicTest.dynamicTest(what + " bins", () -> {
                    List<Event> fromJson = json(pv, operator, FROM, END);
                    List<Event> fromPva = pva(pv, operator, FROM, END);
                    List<Event> bins = fromJson.stream()
                            .filter(event -> event.value() instanceof List<?> statistics && statistics.size() >= 5)
                            .toList();
                    assertTrue(bins.size() > 10, what + ": getData.json answers the statistics of few bins: " + fromJson);
                    Set<String> times = bins.stream().map(RetrievalPvaOptimizedTest::time).collect(Collectors.toSet());
                    assertAnswer(bins, fromPva.stream().filter(event -> times.contains(time(event))).toList(),
                            what + " pvAccess, the bins");
                    assertEquals(fromJson.size(), fromPva.size(), what + " pvAccess, the number of events");
                }));
                tests.add(DynamicTest.dynamicTest(what + " point before the range", () -> {
                    double value = FROM - 1;
                    List<Event> fromJson = json(pv, operator, FROM, END);
                    List<Event> fromPva = pva(pv, operator, FROM, END);
                    assertTrue(!fromJson.isEmpty() && !fromPva.isEmpty(), what + ": an answer is empty");
                    assertEquals(new Event(BASE + FROM - 1, 0, value), fromJson.get(0), what + " getData.json");
                    assertEquals(new Event(BASE + FROM - 1, 0, List.of(value)), fromPva.get(0), what + " pvAccess");
                }));
            }
        }
        return tests.stream();
    }
}
