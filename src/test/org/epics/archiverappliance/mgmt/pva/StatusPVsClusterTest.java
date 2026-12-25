package org.epics.archiverappliance.mgmt.pva;

import org.epics.archiverappliance.TomcatSetup;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.epics.pva.client.PVAChannel;
import org.epics.pva.client.PVAClient;
import org.epics.pva.data.PVAData;
import org.epics.pva.data.PVADouble;
import org.epics.pva.data.PVAInt;
import org.epics.pva.data.PVAString;
import org.epics.pva.data.PVAStructure;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * The status PVs of two appliances of one cluster, each a Tomcat that runs the four web applications in one JVM:
 * the names differ by the appliance identity, a PVA client reads the PVs of each appliance, and the engine of each
 * appliance archives a status PV that the mgmt of the same JVM publishes.
 */
@Tag("integration")
public class StatusPVsClusterTest {
    private static final String[] IDENTITIES = {"appliance0", "appliance1"};
    private static final String ARCHIVED_MEASURE = "engine:pvCount";
    private static final int FIRST_NAME_SECONDS = 120;
    private static final int NEXT_NAME_SECONDS = 30;
    private static final int READ_SECONDS = 30;
    private static final int BEING_ARCHIVED_SECONDS = 240;
    private static final int SAMPLE_SECONDS = 90;
    private static final int POLL_MILLIS = 5000;

    /** The measures that exist from the start of an appliance, each with its unit. */
    private static final Map<String, String> FIXED_MEASURES = new LinkedHashMap<>();

    static {
        FIXED_MEASURES.put("engine:eventRate", "events/s");
        FIXED_MEASURES.put("engine:dataRate", "bytes/s");
        FIXED_MEASURES.put("engine:pvCount", "count");
        FIXED_MEASURES.put("engine:connectedPVCount", "count");
        FIXED_MEASURES.put("engine:disconnectedPVCount", "count");
        FIXED_MEASURES.put("engine:pausedPVCount", "count");
        FIXED_MEASURES.put("engine:writeSeconds", "s");
        FIXED_MEASURES.put("engine:writePeriod", "s");
        FIXED_MEASURES.put("engine:droppedTimestamp", "count");
        FIXED_MEASURES.put("engine:droppedBuffer", "count");
        FIXED_MEASURES.put("engine:droppedTypeChange", "count");
        FIXED_MEASURES.put("engine:heapUsedPercent", "%");
        FIXED_MEASURES.put("etl:heapUsedPercent", "%");
        FIXED_MEASURES.put("retrieval:heapUsedPercent", "%");
        FIXED_MEASURES.put("mgmt:heapUsedPercent", "%");
        FIXED_MEASURES.put("host:loadAverage", "load");
    }

    private static final TomcatSetup tomcatSetup = new TomcatSetup();
    private static PVAClient client;

    @BeforeAll
    public static void setUp() throws Exception {
        tomcatSetup.setUpClusterWithWebApps(StatusPVsClusterTest.class.getSimpleName(), IDENTITIES.length);
        client = new PVAClient();
    }

    @AfterAll
    public static void tearDown() throws Exception {
        if (client != null) client.close();
        tomcatSetup.tearDown();
    }

    private static String name(String identity, String measure) {
        return "ArchApp:" + identity + ":" + measure;
    }

    private static String applianceURL(int index) {
        return "http://localhost:" + (ConfigServiceForTests.DEFAULT_MGMT_PORT + index);
    }

    private static String encoded(String text) {
        return URLEncoder.encode(text, StandardCharsets.UTF_8);
    }

    /** A connected channel of the name; the test fails when the name does not answer within the seconds. */
    private static PVAChannel connect(String name, int seconds) {
        PVAChannel channel = client.getChannel(name);
        try {
            channel.connect().get(seconds, TimeUnit.SECONDS);
        } catch (Exception ex) {
            channel.close();
            Assertions.fail(name + " did not answer within " + seconds + " s: " + ex);
        }
        return channel;
    }

    private static PVAStructure read(PVAChannel channel) throws Exception {
        return channel.read("").get(READ_SECONDS, TimeUnit.SECONDS);
    }

    @Test
    public void namesDifferByIdentity() {
        String[] addresses = new String[IDENTITIES.length];
        for (int i = 0; i < IDENTITIES.length; i++) {
            try (PVAChannel channel = connect(name(IDENTITIES[i], ARCHIVED_MEASURE), FIRST_NAME_SECONDS)) {
                addresses[i] = channel.getRemoteAddress();
            }
        }
        Assertions.assertNotNull(addresses[0]);
        Assertions.assertNotEquals(
                addresses[0], addresses[1], "The names of the two identities are served by one PVA server");
    }

    @Test
    public void clientReadsEveryFixedMeasureOfEachAppliance() throws Exception {
        for (String identity : IDENTITIES) {
            int seconds = FIRST_NAME_SECONDS;
            for (Map.Entry<String, String> measure : FIXED_MEASURES.entrySet()) {
                String name = name(identity, measure.getKey());
                try (PVAChannel channel = connect(name, seconds)) {
                    PVAStructure data = read(channel);
                    Assertions.assertEquals("epics:nt/NTScalar:1.0", data.getStructureName(), name);
                    PVAData value = data.get("value");
                    Assertions.assertInstanceOf(PVADouble.class, value, name);
                    PVAStructure display = data.get("display");
                    PVAString units = display.get("units");
                    Assertions.assertEquals(measure.getValue(), units.get(), name);
                }
                seconds = NEXT_NAME_SECONDS;
            }
        }
    }

    @Test
    public void eachApplianceArchivesItsOwnStatusPV() throws Exception {
        Instant from = Instant.now();
        for (int i = 0; i < IDENTITIES.length; i++) {
            String name = name(IDENTITIES[i], ARCHIVED_MEASURE);
            JSONArray answer = GetUrlContent.getURLContentAsJSONArray(applianceURL(i) + "/mgmt/bpl/archivePV?pv="
                    + encoded("pva://" + name) + "&appliance=" + IDENTITIES[i]);
            Assertions.assertNotNull(answer, "archivePV of " + name);
        }
        for (int i = 0; i < IDENTITIES.length; i++) {
            String name = name(IDENTITIES[i], ARCHIVED_MEASURE);
            String statusURL = applianceURL(i) + "/mgmt/bpl/getPVStatus?pv=" + encoded(name);
            JSONObject status = null;
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(BEING_ARCHIVED_SECONDS);
            do {
                JSONArray answer = GetUrlContent.getURLContentAsJSONArray(statusURL);
                if (answer != null && !answer.isEmpty()) status = (JSONObject) answer.get(0);
                if (status != null && "Being archived".equals(status.get("status"))) break;
                Thread.sleep(POLL_MILLIS);
            } while (System.nanoTime() < deadline);
            Assertions.assertNotNull(status, "getPVStatus of " + name + " gave no answer");
            Assertions.assertEquals("Being archived", status.get("status"), name + ": " + status);
            Assertions.assertEquals(IDENTITIES[i], status.get("appliance"), name + ": " + status);
        }
        for (int i = 0; i < IDENTITIES.length; i++) {
            String name = name(IDENTITIES[i], ARCHIVED_MEASURE);
            int samples = 0;
            double value = Double.NaN;
            int severity = -1;
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(SAMPLE_SECONDS);
            try (PVAChannel channel = connect(name, NEXT_NAME_SECONDS)) {
                do {
                    JSONArray answer = GetUrlContent.getURLContentAsJSONArray(applianceURL(i)
                            + "/retrieval/data/getData.json?pv=" + encoded(name) + "&from=" + encoded(from.toString())
                            + "&to=" + encoded(Instant.now().toString()));
                    if (answer != null && !answer.isEmpty()) {
                        samples = ((JSONArray) ((JSONObject) answer.get(0)).get("data")).size();
                    }
                    PVAStructure data = read(channel);
                    PVADouble reading = data.get("value");
                    PVAStructure alarm = data.get("alarm");
                    PVAInt alarmSeverity = alarm.get("severity");
                    value = reading.get();
                    severity = alarmSeverity.get();
                    if (samples >= 1 && value == 1.0 && severity == 0) break;
                    Thread.sleep(POLL_MILLIS);
                } while (System.nanoTime() < deadline);
            }
            Assertions.assertTrue(samples >= 1, "The retrieval of " + IDENTITIES[i] + " answered no sample of " + name);
            Assertions.assertEquals(1.0, value, name + " after its archiving");
            Assertions.assertEquals(0, severity, "severity of " + name);
        }
    }
}
