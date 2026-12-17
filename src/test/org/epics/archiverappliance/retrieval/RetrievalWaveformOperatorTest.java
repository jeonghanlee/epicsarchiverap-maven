package org.epics.archiverappliance.retrieval;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;

import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessors;
import org.epics.archiverappliance.utils.simulation.SimulationEvent;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestFactory;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;

import java.lang.reflect.Field;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.IntToDoubleFunction;
import java.util.stream.Stream;

/**
 * What every operator of the registry answers for an array PV, as the retrieval page of the book states it, through
 * {@code getData.json} and the pvAccess action, with only the HTTP transport substituted. A waveform PV of two
 * elements is compared with two scalar PVs that hold its first and its second element at the same times.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class RetrievalWaveformOperatorTest extends RangeStartAnswers {
    private static final int STEP = 10;
    private static final int SAMPLES = 180;
    private static final String WAVE = "WaveOperator:wave";
    private static final String FIRST = "WaveOperator:first";
    private static final String SECOND = "WaveOperator:second";

    private enum Answer {
        /** The answer for the PV of the first element, which differs from that for the PV of the second. */
        FIRST_ELEMENT,
        /** The stored arrays at the times chosen for the PV of the first element, which differ from those of the second. */
        CHOSEN_BY_FIRST_ELEMENT,
        /** At each time, the pair of the answers for the PVs of the first and of the second element. */
        WHOLE_ARRAY,
        /** One event with the number of samples. */
        NUMBER_OF_SAMPLES
    }

    private static final Map<String, Answer> STATED = new LinkedHashMap<>();

    static {
        for (String operator : List.of("mean_600", "median_600", "min_600", "max_600", "count_600", "std_600",
                "variance_600", "popvariance_600", "rms_600", "jitter_600", "kurtosis_600", "skewness_600",
                "stats_600", "errorbar_600", "linear_600", "loess_600", "caplotbinning_600",
                // Fewer points than samples.
                "optimized_3", "optimLastSample_3")) {
            STATED.put(operator, Answer.FIRST_ELEMENT);
        }
        for (String operator : List.of("flyers_600", "ignoreflyers_600", "deadBand_1")) {
            STATED.put(operator, Answer.CHOSEN_BY_FIRST_ELEMENT);
        }
        for (String operator : List.of("firstSample_600", "lastSample_600", "firstFill_600", "lastFill_600", "nth_7",
                // More points than samples.
                "optimized_500", "optimLastSample_500")) {
            STATED.put(operator, Answer.WHOLE_ARRAY);
        }
        STATED.put("ncount", Answer.NUMBER_OF_SAMPLES);
    }

    @TempDir
    static Path root;

    /** Steps of 0.25 around 10, with one value far from the mean and one NaN. */
    private static double first(int sample) {
        return sample == 75 ? 50 : sample == 130 ? Double.NaN : 10 + 0.25 * (sample % 4);
    }

    /** Steps of 2 and more around 100, with one value far from the mean at another time than in the first element. */
    private static double second(int sample) {
        return sample == 20 ? 300 : 100 + 2 * (sample % 3);
    }

    @BeforeAll
    void setup() throws Exception {
        ConfigServiceForTests tests = new ConfigServiceForTests(-1);
        config = tests;
        servlet = ServletTransportFixture.initServlet(tests);
        stores = new RangeStartStores(tests, root);
        store(WAVE, null);
        store(FIRST, RetrievalWaveformOperatorTest::first);
        store(SECOND, RetrievalWaveformOperatorTest::second);
    }

    @AfterAll
    void cleanup() {
        ((ConfigServiceForTests) config).shutdownNow();
    }

    /** Stores a scalar PV with the given values, or the waveform PV when there are none, in a store of a partition a year. */
    private void store(String pv, IntToDoubleFunction values) throws Exception {
        boolean wave = values == null;
        ArchDBRTypes type = wave ? ArchDBRTypes.DBR_WAVEFORM_DOUBLE : ArchDBRTypes.DBR_SCALAR_DOUBLE;
        String url = stores.url(pv.replace(':', '_'), "PARTITION_YEAR");
        ArrayListEventStream data =
                new ArrayListEventStream(SAMPLES, new RemotableEventStreamDesc(type, pv, (short) 2011));
        for (int s = 0; s < SAMPLES; s++) {
            data.add(new SimulationEvent(STEP * s, (short) 2011, type, wave
                    ? new VectorValue<Double>(List.of(first(s), second(s)))
                    : new ScalarValue<Double>(values.applyAsDouble(s))));
        }
        try (BasicContext context = new BasicContext()) {
            ((PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(url, config))
                    .appendData(context, pv, data);
        }
        PVTypeInfo info = new PVTypeInfo(pv, type, !wave, wave ? 2 : 1);
        info.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        info.setDataStores(new String[] {url});
        config.updateTypeInfoForPV(pv, info);
        config.registerPVToAppliance(pv, config.getMyApplianceInfo());
    }

    /** The body of the getData.json answer, with the name of the PV replaced, so that the answers of two PVs compare whole. */
    private String body(String pv, String operator) throws Exception {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("pv", pv);
        query.put("pp", operator);
        query.put("from", iso(0));
        query.put("to", iso((long) STEP * (SAMPLES - 1)));
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        servlet.doGet(ServletTransportFixture.request("getData.json", query), response.transport);
        assertEquals(200, response.status, "HTTP status of " + query + ": " + response.message);
        return response.body().replace(pv, "PV");
    }

    private static List<String> times(List<Event> events) {
        return events.stream().map(event -> event.seconds() + "." + event.nanos()).toList();
    }

    private static void assertStated(String what, Answer answer, List<Event> wave, List<Event> first, List<Event> second) {
        assertFalse(wave.isEmpty(), what + " answers no event");
        List<Event> expected = new ArrayList<>();
        switch (answer) {
            case FIRST_ELEMENT -> {
                assertNotEquals(first, second, what + " does not tell the elements apart");
                expected = first;
            }
            case CHOSEN_BY_FIRST_ELEMENT -> {
                assertNotEquals(times(first), times(second), what + " does not tell the elements apart");
                for (Event event : first) {
                    int sample = (int) ((event.seconds() - BASE) / STEP);
                    expected.add(new Event(event.seconds(), event.nanos(), List.of(first(sample), second(sample))));
                }
            }
            case WHOLE_ARRAY -> {
                assertEquals(times(first), times(second), what + " answers other times for the second element");
                for (int i = 0; i < first.size(); i++) {
                    Event event = first.get(i);
                    expected.add(new Event(event.seconds(), event.nanos(), List.of(event.value(), second.get(i).value())));
                }
            }
            case NUMBER_OF_SAMPLES -> {
                assertEquals(List.of((double) SAMPLES), wave.stream().map(Event::value).toList(), what);
                return;
            }
        }
        assertAnswer(expected, wave, what);
    }

    @TestFactory
    Stream<DynamicTest> answersAnArrayPVAsTheBookStates() {
        List<DynamicTest> tests = new ArrayList<>();
        long end = (long) STEP * (SAMPLES - 1);
        STATED.forEach((operator, answer) -> {
            tests.add(DynamicTest.dynamicTest(operator + " getData.json", () -> {
                String wave = body(WAVE, operator);
                String first = body(FIRST, operator);
                assertStated(operator + " getData.json", answer, events(wave), events(first), events(body(SECOND, operator)));
                // The severity, the status and the fields of each event are those of the first element as well.
                if (answer == Answer.FIRST_ELEMENT) assertEquals(first, wave, operator + " getData.json, the whole body");
            }));
            tests.add(DynamicTest.dynamicTest(operator + " pvAccess", () -> assertStated(operator + " pvAccess", answer,
                    pva(WAVE, operator, 0, end), pva(FIRST, operator, 0, end), pva(SECOND, operator, 0, end))));
        });
        return tests.stream();
    }

    /** An operator added to the registry has to state here what it answers for an array PV. */
    @Test
    void everyOperatorOfTheRegistryIsStated() throws Exception {
        Field registry = PostProcessors.class.getDeclaredField("postprocessors");
        registry.setAccessible(true);
        Set<String> registered = new TreeSet<>();
        for (Object implementation : (List<?>) registry.get(null)) {
            Field key = implementation.getClass().getDeclaredField("key");
            key.setAccessible(true);
            registered.add(PostProcessors.findPostProcessor((String) key.get(implementation)).getIdentity());
        }
        Set<String> stated = new TreeSet<>();
        for (String operator : STATED.keySet()) stated.add(operator.replaceAll("_.*", ""));
        assertEquals(registered, stated);
    }
}
