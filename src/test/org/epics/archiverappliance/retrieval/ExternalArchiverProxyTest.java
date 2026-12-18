package org.epics.archiverappliance.retrieval;

import static org.epics.archiverappliance.engine.V4.PVAccessUtil.waitForStatusChange;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.SIOCSetup;
import org.epics.archiverappliance.TomcatSetup;
import org.epics.archiverappliance.common.TimeUtils;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * The proxy to an external EPICS Archiver Appliance: a PV that only the other appliance archives is served through this
 * appliance once the other is registered as an external server of type ARCHAPPL_PBRAW, for getData, getMatchingPVs and
 * getDataAtTime, and no longer once the server is removed. Two appliances run in their own Tomcats (dest on port 17665,
 * other on 17669) with the shipped IOC fixture, and every call goes through their HTTP interfaces. The answer of the other
 * appliance to the same request is the expected answer of this one.
 */
@Tag("integration")
@Tag("localEpics")
public class ExternalArchiverProxyTest {
    private static final Logger logger = LogManager.getLogger(ExternalArchiverProxyTest.class.getName());
    private static final String PV = "UnitTestNoNamingConvention:sine";
    private static final String DEST = "http://localhost:17665";
    private static final String OTHER = "http://localhost:17669";
    /** The data_retrieval_url of the other appliance, the address that this appliance registers. */
    private static final String OTHER_RETRIEVAL = OTHER + "/retrieval";
    private static final int SECONDS_OF_SAMPLES = 25;

    /** The appliances run the shipped config service, whose name match holds a PV archived while the appliance runs. */
    private static final TomcatSetup tomcatSetup = new TomcatSetup().withProductionConfig();
    private static final SIOCSetup siocSetup = new SIOCSetup();
    private static final HttpClient client =
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @BeforeAll
    public static void setUp() throws Exception {
        tomcatSetup.setUpFailoverWithWebApps(ExternalArchiverProxyTest.class.getSimpleName());
        siocSetup.startSIOCWithDefaultDB();
    }

    @AfterAll
    public static void tearDown() throws Exception {
        tomcatSetup.tearDown();
        siocSetup.stopSIOC();
    }

    private record Answer(int status, String body) {
        Object json() {
            return JSONValue.parse(body);
        }
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static Answer get(String url) throws Exception {
        HttpResponse<String> response = client.send(
                HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(60)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        logger.info("GET {} -> {}", url, response.statusCode());
        return new Answer(response.statusCode(), response.body());
    }

    private static Answer post(String url, String json) throws Exception {
        HttpResponse<String> response = client.send(
                HttpRequest.newBuilder(URI.create(url))
                        .timeout(Duration.ofSeconds(60))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(json))
                        .build(),
                HttpResponse.BodyHandlers.ofString());
        logger.info("POST {} -> {}", url, response.statusCode());
        return new Answer(response.statusCode(), response.body());
    }

    private static Answer data(String appliance, String pv, Instant from, Instant to) throws Exception {
        return get(appliance + "/retrieval/data/getData.json?pv=" + encode(pv) + "&from="
                + encode(TimeUtils.convertToISO8601String(from)) + "&to=" + encode(TimeUtils.convertToISO8601String(to)));
    }

    /** The events of a getData.json answer, or an empty list when the answer holds none. */
    private static JSONArray events(Answer answer) {
        if (answer.status() != 200 || !(answer.json() instanceof JSONArray pvs) || pvs.isEmpty()) return new JSONArray();
        Object data = ((JSONObject) pvs.get(0)).get("data");
        return data instanceof JSONArray array ? array : new JSONArray();
    }

    /** The events no later than the given time, so that two answers read at different moments compare. */
    @SuppressWarnings("unchecked")
    private static JSONArray until(JSONArray events, Instant end) {
        JSONArray kept = new JSONArray();
        for (Object event : events) {
            if (((Number) ((JSONObject) event).get("secs")).longValue() <= end.getEpochSecond()) kept.add(event);
        }
        return kept;
    }

    private static Answer matching(String appliance) throws Exception {
        return get(appliance + "/retrieval/bpl/getMatchingPVs?pv=" + encode("UnitTestNoNamingConvention:*"));
    }

    /** getDataAtTime, which asks the external servers only with includeProxies=true. */
    private static Answer atTime(String appliance, Instant at) throws Exception {
        return post(appliance + "/retrieval/data/getDataAtTime?includeProxies=true&at=" + encode(TimeUtils.convertToISO8601String(at)),
                JSONArray.toJSONString(List.of(PV)));
    }

    private static Answer servers() throws Exception {
        return get(DEST + "/mgmt/bpl/getExternalArchiverServers");
    }

    private final List<String> failures = new ArrayList<>();

    /** Runs one check of the test contract and records its failure, so that the checks after it still run. */
    private void check(String id, Executable executable) {
        try {
            executable.execute();
            logger.info("Check {} passed", id);
        } catch (Throwable ex) {
            logger.error("Check {} failed: {}", id, ex.getMessage());
            failures.add(id + ": " + ex.getMessage());
        }
    }

    @Test
    public void servesThePVOfTheExternalApplianceUntilItIsRemoved() throws Exception {
        Instant t0 = TimeUtils.now();
        get(OTHER + "/mgmt/bpl/archivePV?pv=" + encode(PV));
        waitForStatusChange(PV, "Being archived", 60, OTHER + "/mgmt/bpl/", 5);
        Thread.sleep(SECONDS_OF_SAMPLES * 1000L);
        Instant t1 = TimeUtils.now();
        assertFalse(events(data(OTHER, PV, t0, t1)).isEmpty(), "the other appliance answers samples of " + PV);

        check("X0", () -> assertEquals(404, data(DEST, PV, t0, t1).status(), "before the registration"));
        check("X1", () -> {
            Answer test = get(DEST + "/mgmt/bpl/addExternalArchiverServer?externalarchiverserverurl="
                    + encode(OTHER_RETRIEVAL) + "&externalServerType=ARCHAPPL_PBRAW");
            assertEquals("ok", ((JSONObject) test.json()).get("Connected"), "addExternalArchiverServer: " + test.body());
            Answer add = get(DEST + "/mgmt/bpl/addExternalArchiverServerArchives?channelarchiverserverurl="
                    + encode(OTHER_RETRIEVAL) + "&archives=pbraw");
            assertEquals("ok", ((JSONObject) add.json()).get("Connected"), "addExternalArchiverServerArchives: " + add.body());
            Answer listing = servers();
            assertTrue(listing.body().contains("17669"), "the listing: " + listing.body());
        });
        check("X2", () -> {
            Answer dest = data(DEST, PV, t0, t1);
            assertEquals(200, dest.status(), "getData.json through the proxy: " + dest.body());
            JSONArray expected = events(data(OTHER, PV, t0, t1));
            assertFalse(expected.isEmpty(), "the other appliance answers samples");
            assertEquals(expected, events(dest), "the events through the proxy");
        });
        check("X3", () -> {
            Answer other = matching(OTHER);
            assertTrue(other.json() instanceof JSONArray own && own.contains(PV), "getMatchingPVs of the other appliance: " + other.body());
            Answer match = matching(DEST);
            assertTrue(match.json() instanceof JSONArray names && names.contains(PV), "getMatchingPVs: " + match.body());
        });
        check("X4", () -> {
            JSONObject expected = (JSONObject) ((JSONObject) atTime(OTHER, t1).json()).get(PV);
            JSONObject actual = (JSONObject) ((JSONObject) atTime(DEST, t1).json()).get(PV);
            assertTrue(expected != null && actual != null, "getDataAtTime answers " + PV + ": " + actual);
            for (String key : List.of("val", "secs", "nanos")) {
                assertEquals(expected.get(key), actual.get(key), "getDataAtTime " + key);
            }
        });
        check("X5", () -> {
            Instant later = t1.plusSeconds(2 * 3600);
            Answer dest = data(DEST, PV, t0, later);
            assertEquals(200, dest.status(), "a range whose last hour holds no sample: " + dest.body());
            JSONArray expected = until(events(data(OTHER, PV, t0, later)), t1);
            assertFalse(expected.isEmpty(), "the other appliance answers samples");
            assertEquals(expected, until(events(dest), t1), "the events through the proxy");
        });
        check("X6", () -> assertEquals(404, data(DEST, "M8:noSuchPV", t0, t1).status(), "a PV that no appliance has"));
        check("X7", () -> {
            Answer remove = get(DEST + "/mgmt/bpl/removeExternalArchiverServer?channelarchiverserverurl="
                    + encode(OTHER_RETRIEVAL) + "&archives=pbraw");
            assertEquals(200, remove.status(), "removeExternalArchiverServer: " + remove.body());
            Answer listing = servers();
            assertFalse(listing.body().contains("17669"), "the listing after the removal: " + listing.body());
        });
        check("X8", () -> {
            assertEquals(404, data(DEST, PV, t0, t1).status(), "after the removal");
            Answer match = matching(DEST);
            assertFalse(match.json() instanceof JSONArray names && names.contains(PV), "getMatchingPVs: " + match.body());
        });
        assertTrue(failures.isEmpty(), "failed checks:\n" + String.join("\n", failures));
    }
}
