package org.epics.archiverappliance.retrieval;

import edu.stanford.slac.archiverappliance.PB.data.PBV4GenericBytes;
import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.data.SampleValue;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.utils.simulation.SimulationEvent;
import org.epics.pva.data.PVADouble;
import org.epics.pva.data.PVAInt;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.nt.PVATimeStamp;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.api.io.TempDir;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

/**
 * The JSON answers of the retrieval for PVs that hold samples whose value is NaN or infinite: getData.json,
 * getDataForPVs.json, getData.qw, getData.jplot and getDataAtTimeForAppliance, the part of getDataAtTime that reads the
 * stores of this appliance and writes the value. The real retrieval servlet answers; only the HTTP transport is
 * substituted. Each answer has to be accepted by a strict JSON parser and to carry "NaN", "Infinity" or "-Infinity"
 * where the stored value is NaN or infinite, and the number where it is finite.
 * <p>
 * The answers of the control PVs, which hold finite values only, have to equal those of the code before the change of
 * the JSON form; they are kept under {@link #BEFORE} and were written by the code of commit b8276711 with
 * <code>./mvnw -o test -Dtest=RetrievalJsonNotANumberTest#writeTheAnswersOfTheControlPVs
 * -DargLine=-Darchappl.test.nonfinite.writeControlAnswers=true</code>; SHA256SUMS beside them holds their hashes.
 */
class RetrievalJsonNotANumberTest {
    private static final short YEAR = 2011;
    private static final int STEP = 60;
    private static final double[] VALUES = {1, Double.NaN, 2, Double.POSITIVE_INFINITY, 3, Double.NEGATIVE_INFINITY, 4};
    private static final double[] CONTROL_VALUES = {1, 1.5, 2, 2.5, 3, 3.5, 4};
    private static final Path BEFORE = Path.of("src/test/org/epics/archiverappliance/retrieval/data/nonfinite");

    /** A PV of the test: its name, its type and whether it is a control PV with finite values only. */
    private record Pv(String name, ArchDBRTypes type, boolean control) {
        double value(int sample) {
            return (control ? CONTROL_VALUES : VALUES)[sample];
        }
    }

    private static final List<Pv> PVS = new ArrayList<>();

    static {
        for (boolean control : new boolean[] {false, true}) {
            String prefix = control ? "NonFinite:control:" : "NonFinite:";
            PVS.add(new Pv(prefix + "double", ArchDBRTypes.DBR_SCALAR_DOUBLE, control));
            PVS.add(new Pv(prefix + "float", ArchDBRTypes.DBR_SCALAR_FLOAT, control));
            PVS.add(new Pv(prefix + "waveDouble", ArchDBRTypes.DBR_WAVEFORM_DOUBLE, control));
            PVS.add(new Pv(prefix + "waveFloat", ArchDBRTypes.DBR_WAVEFORM_FLOAT, control));
            PVS.add(new Pv(prefix + "structure", ArchDBRTypes.DBR_V4_GENERIC_BYTES, control));
        }
    }

    @TempDir
    Path root;

    private ConfigServiceForTests config;
    private DataRetrievalServlet servlet;

    @BeforeEach
    void setup() throws Exception {
        config = new ConfigServiceForTests(-1);
        String url = "pb://localhost?name=NonFinite&rootFolder=" + root + "&partitionGranularity=PARTITION_YEAR";
        for (Pv pv : PVS) {
            write(url, pv);
        }
        servlet = ServletTransportFixture.initServlet(config);
    }

    @AfterEach
    void cleanup() {
        config.shutdownNow();
    }

    private static Instant at(int sample) {
        return TimeUtils.getStartOfYear(YEAR).plusSeconds((long) STEP * sample);
    }

    private static boolean isFloat(Pv pv) {
        return pv.type == ArchDBRTypes.DBR_SCALAR_FLOAT || pv.type == ArchDBRTypes.DBR_WAVEFORM_FLOAT;
    }

    private static boolean isWave(Pv pv) {
        return pv.type == ArchDBRTypes.DBR_WAVEFORM_DOUBLE || pv.type == ArchDBRTypes.DBR_WAVEFORM_FLOAT;
    }

    private void write(String url, Pv pv) throws Exception {
        PlainPBStoragePlugin store = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(url, config);
        try (BasicContext context = new BasicContext()) {
            ArrayListEventStream data =
                    new ArrayListEventStream(VALUES.length, new RemotableEventStreamDesc(pv.type, pv.name, YEAR));
            for (int s = 0; s < VALUES.length; s++) {
                data.add(event(pv, s));
            }
            store.appendData(context, pv.name, data);
        }
        PVTypeInfo typeInfo = new PVTypeInfo(pv.name, pv.type, !isWave(pv), isWave(pv) ? 3 : 1);
        typeInfo.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        typeInfo.setDataStores(new String[] {url});
        config.updateTypeInfoForPV(pv.name, typeInfo);
        config.registerPVToAppliance(pv.name, config.getMyApplianceInfo());
    }

    private static Event event(Pv pv, int sample) throws Exception {
        double v = pv.value(sample);
        if (pv.type == ArchDBRTypes.DBR_V4_GENERIC_BYTES) {
            PVAStructure alarm = new PVAStructure("alarm", "alarm_t", new PVAInt("severity", 0), new PVAInt("status", 0));
            return new PBV4GenericBytes(new PVAStructure(
                    "", "epics:nt/NTScalar:1.0", new PVADouble("value", v), alarm, new PVATimeStamp(at(sample))));
        }
        SampleValue value;
        if (isWave(pv)) {
            value = isFloat(pv)
                    ? new VectorValue<Float>(List.of(1.0f, (float) v, 2.0f))
                    : new VectorValue<Double>(List.of(1.0, v, 2.0));
        } else {
            value = isFloat(pv) ? new ScalarValue<Float>((float) v) : new ScalarValue<Double>(v);
        }
        return new SimulationEvent(STEP * sample, YEAR, pv.type, value);
    }

    /** The body of an answer of the servlet; a POST request carries the PV names as the form parameter pv. */
    private String answer(String path, Map<String, String> query) throws Exception {
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        if ("POST".equals(query.get("method"))) {
            servlet.doPost(ServletTransportFixture.request(path, query), response.transport);
        } else {
            servlet.doGet(ServletTransportFixture.request(path, query), response.transport);
        }
        assertEquals(200, response.status, path + " " + query + ": " + response.message);
        // getDataAtTimeForAppliance writes through the writer of the response, the data answers through its stream.
        return response.body() + response.text;
    }

    private static Map<String, String> range(String pv, String operator) {
        Map<String, String> query = new LinkedHashMap<>();
        query.put("pv", pv);
        if (operator != null) query.put("pp", operator);
        query.put("from", TimeUtils.convertToISO8601String(at(0)));
        query.put("to", TimeUtils.convertToISO8601String(at(VALUES.length)));
        return query;
    }

    /** The requests of the test for one PV, by a label that names the answer. */
    private static Map<String, Object[]> requests(Pv pv) {
        Map<String, Object[]> requests = new LinkedHashMap<>();
        requests.put("json", new Object[] {"getData.json", range(pv.name, null)});
        if (pv.type != ArchDBRTypes.DBR_V4_GENERIC_BYTES) {
            if (!isWave(pv)) requests.put("json mean_60", new Object[] {"getData.json", range(pv.name, "mean_60")});
            requests.put("qw", new Object[] {"getData.qw", range(pv.name, null)});
            requests.put("jplot", new Object[] {"getData.jplot", range(pv.name, null)});
        }
        for (int s = 0; s < VALUES.length; s++) {
            Map<String, String> query = new HashMap<>();
            query.put("method", "POST");
            query.put("pv", pv.name);
            query.put("at", TimeUtils.convertToISO8601String(at(s).plusSeconds(1)));
            requests.put("atTime " + s, new Object[] {"getDataAtTimeForAppliance", query});
        }
        return requests;
    }

    @SuppressWarnings("unchecked")
    private static String request(Object[] request) {
        return request[0] + " " + new java.util.TreeMap<>((Map<String, String>) request[1]);
    }

    /** The values of the samples in an answer, in the order of the samples. */
    private static List<Object> values(String label, Object parsed, Pv pv) {
        List<Object> values = new ArrayList<>();
        if (label.startsWith("atTime")) {
            values.add(((JSONObject) ((JSONObject) parsed).get(pv.name)).get("val"));
            return values;
        }
        for (Object entry : (JSONArray) parsed) {
            for (Object event : (JSONArray) ((JSONObject) entry).get("data")) {
                values.add(label.equals("jplot") ? ((JSONArray) event).get(1) : ((JSONObject) event).get("val"));
            }
        }
        return values;
    }

    /** The part of a value that holds the sample: the middle element of a waveform, the field value of a structure. */
    private static Object sampled(Object value, Pv pv) {
        if (value == null && (isWave(pv) || pv.type == ArchDBRTypes.DBR_V4_GENERIC_BYTES)) {
            fail(pv.name + ": the whole value is null");
        }
        if (isWave(pv)) return ((JSONArray) value).get(1);
        if (pv.type == ArchDBRTypes.DBR_V4_GENERIC_BYTES) return ((JSONObject) value).get("value");
        return value;
    }

    private static void assertSample(String what, double stored, Pv pv, Object actual) {
        if (Double.isNaN(stored)) {
            assertEquals("NaN", actual, what);
        } else if (Double.isInfinite(stored)) {
            assertEquals(stored > 0 ? "Infinity" : "-Infinity", actual, what);
        } else {
            assertTrue(actual instanceof Number, what + ": " + actual);
            double expected = isFloat(pv) ? (float) stored : stored;
            assertEquals(expected, ((Number) actual).doubleValue(), 0, what);
        }
    }

    /** The checks of one answer: a strict parse, and the value of each sample from the stored value and the rule. */
    private List<Executable> checks(Pv pv, String label, Object[] request) {
        List<Executable> checks = new ArrayList<>();
        checks.add(() -> {
            String what = pv.name + " " + label;
            Object parsed;
            String body = answer((String) request[0], castQuery(request[1]));
            try {
                parsed = JSONValue.parseWithException(body);
            } catch (Exception ex) {
                fail(what + ": the parser refuses the answer (" + ex + "): " + body.replaceAll("\\s+", " "));
                return;
            }
            List<Object> values = values(label, parsed, pv);
            if (label.startsWith("atTime")) {
                int s = Integer.parseInt(label.substring("atTime ".length()));
                assertSample(what, pv.value(s), pv, sampled(values.get(0), pv));
                return;
            }
            assertEquals(VALUES.length, values.size(), what + ": " + values);
            for (int s = 0; s < VALUES.length; s++) {
                assertSample(what + " sample " + s, pv.value(s), pv, sampled(values.get(s), pv));
            }
        });
        return checks;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> castQuery(Object query) {
        return (Map<String, String>) query;
    }

    @Test
    void everyAnswerCarriesTheStringsWhereTheValueIsNotFinite() {
        List<Executable> checks = new ArrayList<>();
        for (Pv pv : PVS) {
            for (Map.Entry<String, Object[]> request : requests(pv).entrySet()) {
                checks.addAll(checks(pv, request.getKey(), request.getValue()));
            }
        }
        assertAll(checks);
    }

    /** getDataForPVs.json with a scalar and a waveform: the values of each PV in the joint answer. */
    @Test
    void theAnswerForSeveralPVsCarriesTheStrings() throws Exception {
        Pv scalar = PVS.get(0);
        Pv wave = PVS.get(2);
        Map<String, String> query = range(scalar.name + "," + wave.name, null);
        Object parsed = JSONValue.parseWithException(answer("getDataForPVs.json", query));
        List<Executable> checks = new ArrayList<>();
        for (Object entry : (JSONArray) parsed) {
            JSONObject pvEntry = (JSONObject) entry;
            String name = (String) ((JSONObject) pvEntry.get("meta")).get("name");
            Pv pv = name.equals(scalar.name) ? scalar : wave;
            JSONArray data = (JSONArray) pvEntry.get("data");
            checks.add(() -> assertEquals(VALUES.length, data.size(), name));
            for (int s = 0; s < Math.min(VALUES.length, data.size()); s++) {
                int sample = s;
                checks.add(() -> assertSample(
                        name + " sample " + sample, pv.value(sample), pv,
                        sampled(((JSONObject) data.get(sample)).get("val"), pv)));
            }
        }
        assertEquals(2, ((JSONArray) parsed).size(), "the answer holds the two PVs");
        assertAll(checks);
    }

    private static String fileName(Pv pv, String label) {
        return pv.name.substring(pv.name.lastIndexOf(':') + 1) + "-" + label.replace(' ', '-') + ".txt";
    }

    /** The answers of the control PVs equal those of the code before the change, byte for byte. */
    @Test
    void theAnswersOfTheControlPVsAreUnchanged() {
        List<Executable> checks = new ArrayList<>();
        for (Pv pv : PVS) {
            if (!pv.control) continue;
            for (Map.Entry<String, Object[]> request : requests(pv).entrySet()) {
                checks.add(() -> assertEquals(
                        Files.readString(BEFORE.resolve(fileName(pv, request.getKey())), StandardCharsets.UTF_8),
                        answer((String) request.getValue()[0], castQuery(request.getValue()[1])),
                        pv.name + " " + request(request.getValue())));
            }
        }
        assertAll(checks);
    }

    /**
     * Not a check: with the property set, writes the answers of the control PVs to {@link #BEFORE}. Run it on the code
     * before the change of the JSON form.
     */
    @Test
    @EnabledIfSystemProperty(named = "archappl.test.nonfinite.writeControlAnswers", matches = "true")
    void writeTheAnswersOfTheControlPVs() throws Exception {
        Files.createDirectories(BEFORE);
        for (Pv pv : PVS) {
            if (!pv.control) continue;
            for (Map.Entry<String, Object[]> request : requests(pv).entrySet()) {
                Files.writeString(
                        BEFORE.resolve(fileName(pv, request.getKey())),
                        answer((String) request.getValue()[0], castQuery(request.getValue()[1])),
                        StandardCharsets.UTF_8);
            }
        }
    }
}
