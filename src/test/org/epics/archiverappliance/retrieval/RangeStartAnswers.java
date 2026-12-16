package org.epics.archiverappliance.retrieval;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.epics.archiverappliance.common.POJOEvent;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.EventStream;
import org.epics.archiverappliance.retrieval.postprocessors.AfterAllStreams;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessorWithConsolidatedEventStream;
import org.epics.archiverappliance.data.SampleValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.retrieval.postprocessors.FillNoFillSupport;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessor;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessors;
import org.epics.archiverappliance.retrieval.pva.PvaGetPVData;
import org.epics.pva.data.PVAAnyArray;
import org.epics.pva.data.PVAData;
import org.epics.pva.data.PVADoubleArray;
import org.epics.pva.data.PVANumber;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.PVAStructureArray;
import org.epics.pva.data.PVAny;
import org.epics.pva.data.nt.PVATimeStamp;
import org.epics.pva.data.nt.PVAURI;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;

import edu.stanford.slac.archiverappliance.PBOverHTTP.InputStreamBackedEventStream;

/**
 * The answers and the expected answers of the range start tests. A case names a PV, a range and the sample before
 * the range or none. The expected answer of an operator is the point before the range, at the time of that sample
 * with the value of the one event that the operator answers for a control PV that holds that sample alone, followed
 * by the answer of the operator for a control PV that holds the samples of the range alone; both controls lie in
 * one store of hourly partitions of the appliance that answers. Answers are compared whole.
 */
abstract class RangeStartAnswers {
    /** 2011-01-01T00:00:00Z; every sample holds its time in seconds from this instant as its value. */
    static final long BASE = 1293840000L;
    static final long HOUR = 3600;
    static final long YEAR_2011 = 365L * 24 * HOUR;
    /** The 28 operator arguments of the registry; the no-fill variants are added from the registry. */
    static final String[] ARGUMENTS = {
        "firstSample_3600", "deadBand", "flyers_3600_3", "ignoreflyers_3600_3", "mean_3600", "min_3600", "max_3600",
        "std_3600", "count_3600", "median_3600", "optimized_100", "jitter_3600", "linear_3600", "loess_3600",
        "variance_3600", "popvariance_3600", "rms_3600", "kurtosis_3600", "skewness_3600", "firstFill_3600",
        "lastFill_3600", "lastSample_3600", "ncount", "nth_10", "stats_3600", "optimLastSample_100",
        "caplotbinning_3600", "errorbar_3600",
    };

    /** One event of an answer: its time and its value, numbers held as doubles and arrays as lists. */
    record Event(long seconds, long nanos, Object value) {
        @Override
        public String toString() {
            return (seconds - BASE) + (nanos == 0 ? "" : "." + nanos) + "=" + value;
        }
    }

    /** A case of the test contract: a PV, a range, the sample before it or none, and its checks. */
    record Case(String id, String pv, long from, long to, Long before, List<String> checks) {}

    ConfigService config;
    DataRetrievalServlet servlet;
    RangeStartStores stores;
    final Map<String, List<Event>> answers = new HashMap<>();
    /** The one-sample control PV of each sample before a range, and the range control PV of each range. */
    final Map<Long, String> oneSampleControls = new HashMap<>();
    final Map<String, String> rangeControls = new HashMap<>();
    int controls;

    static List<String> operators() {
        List<String> operators = new ArrayList<>();
        for (String argument : ARGUMENTS) {
            PostProcessor found = PostProcessors.findPostProcessor(argument);
            operators.add(argument);
            if (found instanceof FillNoFillSupport) {
                String identity = found.getIdentity();
                operators.add(identity + "Sample" + argument.substring(identity.length()));
            }
        }
        return operators;
    }

    static long[] span(long first, long last, long... without) {
        long[] sorted = without.clone();
        Arrays.sort(sorted);
        return Stream.iterate(first, s -> s <= last, s -> s + 1)
                .filter(s -> Arrays.binarySearch(sorted, s) < 0)
                .mapToLong(Long::longValue)
                .toArray();
    }

    static long[] join(long[]... parts) {
        return Arrays.stream(parts).flatMapToLong(Arrays::stream).toArray();
    }

    static String iso(long secondsFromBase) {
        return TimeUtils.convertToISO8601String(Instant.ofEpochSecond(BASE + secondsFromBase));
    }

    /** A control PV of one store of hourly partitions of this appliance. */
    String control(long[] seconds) throws Exception {
        String pv = "RangeStart:control" + (controls++);
        stores.hourly(pv, seconds);
        return pv;
    }

    /** The samples of the PV from the start to the end of a range, both included. */
    long[] inRange(String pv, long from, long to) {
        return Arrays.stream(stores.samples.get(pv)).filter(s -> s >= from && s <= to).toArray();
    }

    List<Event> json(String pv, String pp, long from, long to) throws Exception {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("pv", pv);
        if (pp != null) query.put("pp", pp);
        query.put("from", iso(from));
        query.put("to", iso(to));
        return jsonAnswer(query);
    }

    List<Event> jsonAnswer(Map<String, String> query) throws Exception {
        String key = "json " + query;
        if (answers.containsKey(key)) return answers.get(key);
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        servlet.doGet(ServletTransportFixture.request("getData.json", query), response.transport);
        assertEquals(200, response.status, "HTTP status of " + query + ": " + response.message);
        List<Event> events = events(response.body());
        answers.put(key, events);
        return events;
    }

    /** The events of a JSON answer, the data of every PV it holds in order. */
    static List<Event> events(String body) throws Exception {
        List<Event> events = new ArrayList<>();
        if (body.trim().isEmpty()) return events;
        for (Object entry : (JSONArray) JSONValue.parseWithException(body.trim())) {
            Object data = ((JSONObject) entry).get("data");
            if (data == null) continue;
            for (Object item : (JSONArray) data) {
                JSONObject event = (JSONObject) item;
                events.add(new Event(((Number) event.get("secs")).longValue(),
                        ((Number) event.get("nanos")).longValue(), normalize(event.get("val"))));
            }
        }
        return events;
    }

    /** The answer of getData.raw, the PB answer read back with the reader of the raw retrieval. */
    List<Event> raw(String pv, String pp, long from, long to) throws Exception {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("pv", pv);
        query.put("pp", pp);
        query.put("from", iso(from));
        query.put("to", iso(to));
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        servlet.doGet(ServletTransportFixture.request("getData.raw", query), response.transport);
        assertEquals(200, response.status, "HTTP status of getData.raw " + query + ": " + response.message);
        List<Event> events = new ArrayList<>();
        try (InputStreamBackedEventStream stream = new InputStreamBackedEventStream(
                new ByteArrayInputStream(response.bytes.toByteArray()), Instant.ofEpochSecond(BASE + from))) {
            for (org.epics.archiverappliance.Event event : stream) {
                Instant at = event.getEventTimeStamp();
                events.add(new Event(at.getEpochSecond(), at.getNano(), normalize(event.getSampleValue())));
            }
        }
        return events;
    }

    /** The answer of getDataForPVs.json, which reads the PVs of its request one after the other. */
    List<Event> forPVs(Map<String, String> query) throws Exception {
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        servlet.doGet(ServletTransportFixture.request("getDataForPVs.json", query), response.transport);
        assertEquals(200, response.status, "HTTP status of getDataForPVs " + query + ": " + response.message);
        return events(response.body());
    }

    List<Event> pva(String pv, String pp, long from, long to) throws Exception {
        Map<String, String> query = new HashMap<>();
        query.put("pv", pv);
        query.put("pp", pp);
        query.put("from", iso(from));
        query.put("to", iso(to));
        PVAStructure answer =
                new PvaGetPVData().request(new PVAURI("name", "pva", null, PvaGetPVData.NAME, query), config);
        PVAAnyArray values = answer.get("value");
        List<Event> events = new ArrayList<>();
        for (PVAny any : values.get()) {
            PVAStructureArray rows = any.get();
            if (rows == null) continue;
            for (PVAStructure sample : rows.get()) {
                Instant at = PVATimeStamp.getTimeStamp(sample).instant();
                events.add(new Event(at.getEpochSecond(), at.getNano(), normalize(sample.get("value"))));
            }
        }
        return events;
    }

    /** Numbers as doubles, the words of a value that is not a number as doubles, arrays as lists. */
    static Object normalize(Object value) {
        if (value instanceof Number number) return number.doubleValue();
        if (value instanceof String word) {
            return switch (word) {
                case "NaN" -> Double.NaN;
                case "Infinity" -> Double.POSITIVE_INFINITY;
                case "-Infinity" -> Double.NEGATIVE_INFINITY;
                default -> word;
            };
        }
        if (value instanceof List<?> list) return list.stream().map(RangeStartAnswers::normalize).toList();
        if (value instanceof PVANumber number) return number.getNumber().doubleValue();
        if (value instanceof PVADoubleArray array) return Arrays.stream(array.get()).boxed().toList();
        if (value instanceof PVAData data) return data.format();
        if (value instanceof VectorValue<?> vector) return normalize(vector.getValues());
        if (value instanceof SampleValue sample) return sample.getValue().doubleValue();
        return value;
    }

    /** The point before a range: the time of the sample and the one event of the one-sample control, or none. */
    List<Event> pointBefore(String pp, long before) throws Exception {
        String control = oneSampleControls.get(before);
        if (control == null) {
            control = control(new long[] {before});
            oneSampleControls.put(before, control);
        }
        // The range is the bin of an hour that holds the sample, so that no operator spreads it over two bins.
        long bin = Math.floorDiv(before, HOUR) * HOUR;
        List<Event> alone = json(control, pp, bin, bin + HOUR - 1);
        assertTrue(alone.size() <= 1, "the one-sample control answers at most one event: " + alone);
        return alone.isEmpty() ? List.of() : List.of(new Event(BASE + before, 0, alone.get(0).value()));
    }

    /**
     * The answer of the operator for a PV that holds the samples of the range and one sample a second after its end;
     * that sample lies in the partition of the end, so the reading finds data for the range, and after the end, so it
     * takes no part in a bin. A PV that has samples but none in the range is thus controlled by a PV that has data too.
     */
    List<Event> rangeControl(String pv, String pp, long from, long to) throws Exception {
        String key = pv + " " + from + " " + to;
        String control = rangeControls.get(key);
        if (control == null) {
            control = control(join(inRange(pv, from, to), new long[] {to + 1}));
            rangeControls.put(key, control);
        }
        return json(control, pp, from, to);
    }

    /**
     * The answer of a new instance of the operator, run in the test over the samples of the range of the PV, as the
     * servlet runs it, without the reading that decides on the point before the range: the expected answer of a range
     * whose PV has no sample before it, which does not pass through the decision under test.
     */
    List<Event> operatorOverRange(String pv, String pp, long from, long to) throws Exception {
        Instant start = Instant.ofEpochSecond(BASE + from);
        Instant end = Instant.ofEpochSecond(BASE + to);
        PostProcessor operator = PostProcessors.findPostProcessor(pp);
        operator.initialize(pp, pv);
        operator.estimateMemoryConsumption(pv, config.getTypeInfoForPV(pv), start, end, null);
        long[] seconds = inRange(pv, from, to);
        ArrayListEventStream input = new ArrayListEventStream(
                seconds.length, new RemotableEventStreamDesc(ArchDBRTypes.DBR_SCALAR_DOUBLE, pv, (short) 2011));
        for (long s : seconds) {
            input.add(new POJOEvent(ArchDBRTypes.DBR_SCALAR_DOUBLE, Instant.ofEpochSecond(BASE + s),
                    new ScalarValue<Double>((double) s), 0, 0));
        }
        EventStream answer = operator.wrap(() -> input).call();
        if (operator instanceof PostProcessorWithConsolidatedEventStream consolidated) {
            answer.close();
            answer = consolidated.getConsolidatedEventStream();
        }
        List<Event> events = new ArrayList<>();
        List<org.epics.archiverappliance.Event> all = new ArrayList<>();
        for (org.epics.archiverappliance.Event event : answer) all.add(event.makeClone());
        if (operator instanceof AfterAllStreams finalData) {
            EventStream last = finalData.anyFinalData();
            if (last != null) for (org.epics.archiverappliance.Event event : last) all.add(event.makeClone());
        }
        for (org.epics.archiverappliance.Event event : all) {
            Instant at = event.getEventTimeStamp();
            if (at.isAfter(end)) continue;
            events.add(new Event(at.getEpochSecond(), at.getNano(), normalize(event.getSampleValue())));
        }
        return events;
    }

    List<Event> expected(Case c, String pp) throws Exception {
        List<Event> expected = new ArrayList<>();
        if (c.before() != null) expected.addAll(pointBefore(pp, c.before()));
        expected.addAll(rangeControl(c.pv(), pp, c.from(), c.to()));
        return expected;
    }

    static void assertAnswer(List<Event> expected, List<Event> actual, String what) {
        assertEquals(expected, actual, what + "\n expected " + expected + "\n actual   " + actual);
    }

    static boolean optimizedFamily(String pp) {
        return pp.startsWith("optim");
    }
}
