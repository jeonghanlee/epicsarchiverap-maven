package org.epics.archiverappliance.retrieval;

import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.retrieval.ServletTransportFixture.Response;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryPoolMXBean;
import java.lang.management.MemoryType;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;

import static org.epics.archiverappliance.retrieval.ServletTransportFixture.request;
import static org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/**
 * An HTTP retrieval whose answer is complete is not ended by the memory pressure found after its last byte, while the
 * pressure found during the answer, and an interrupt, still end it. The real servlet reads a real PB store; only the
 * HTTP transport is substituted. The pressure is real memory: the response holds 256 MB of arrays at a chosen byte,
 * with the admission threshold at the old-generation usage U after a collection plus 64 MB and the pressure threshold at
 * U plus 128 MB. A case whose pressure the old-generation pool does not show after the request is aborted as not
 * exposed instead of passing.
 */
class RetrievalCompleteAnswerTest {
    private static final String PREFIX = ConfigServiceForTests.ARCH_UNIT_TEST_PVNAME_PREFIX + "CompleteAnswer";
    private static final String PV_A = PREFIX + "A";
    private static final String PV_B = PREFIX + "B";
    private static final String FROM = "2011-02-01T00:00:00.000Z";
    private static final String TO = "2011-02-01T01:00:00.000Z";
    private static final long MB = 1024L * 1024L;
    private static final int HELD_ARRAYS = 8;
    private static final int HELD_ARRAY_BYTES = (int) (32 * MB);
    private static ConfigServiceForTests config;
    private static DataRetrievalServlet servlet;
    private static MemoryPoolMXBean oldPool;
    private byte[][] held;

    @BeforeAll static void setup() throws Exception {
        for (String pv : new String[] {PV_A, PV_B}) {
            GenerateData.generateSineForPV(pv, 0, ArchDBRTypes.DBR_SCALAR_DOUBLE,
                    TimeUtils.convertFromISO8601String(FROM), TimeUtils.convertFromISO8601String(TO));
        }
        oldPool = ManagementFactory.getMemoryPoolMXBeans().stream()
                .filter(pool -> pool.getType() == MemoryType.HEAP && pool.isCollectionUsageThresholdSupported())
                .max(Comparator.comparingLong(pool -> pool.getUsage().getMax())).orElseThrow();
    }

    @AfterEach void release() {
        held = null;
        Thread.interrupted();
        System.gc();
    }

    /** A new configuration and servlet for each case, since a configuration takes its memory settings once. */
    private static long configure(int checkEveryEvents) throws Exception {
        config = new ConfigServiceForTests(-1);
        servlet = ServletTransportFixture.initServlet(config);
        System.gc();
        long used = oldPool.getCollectionUsage().getUsed();
        double max = Runtime.getRuntime().maxMemory();
        String prefix = "org.epics.archiverappliance.retrieval.memory.";
        Properties properties = new Properties();
        properties.setProperty(prefix + "admissionFraction", Double.toString((used + 64 * MB) / max));
        properties.setProperty(prefix + "pressureFraction", Double.toString((used + 128 * MB) / max));
        properties.setProperty(prefix + "allocationFloorFraction", "0");
        properties.setProperty(prefix + "checkEveryEvents", Integer.toString(checkEveryEvents));
        properties.setProperty(prefix + "collectionIntervalMillis", "1");
        RetrievalMemoryProtection.Settings settings = RetrievalMemoryProtection.deploymentSettings(properties);
        config.getRetrievalRuntimeState().configureMemoryProtection(settings);
        return (long) (Runtime.getRuntime().maxMemory() * settings.pressureFraction());
    }

    private void hold() {
        held = new byte[HELD_ARRAYS][];
        for (int i = 0; i < HELD_ARRAYS; i++) held[i] = new byte[HELD_ARRAY_BYTES];
    }

    private static Map<String, String> query(String pvs, String method) {
        Map<String, String> query = new HashMap<>();
        query.put("pv", pvs);
        query.put("from", FROM);
        query.put("to", TO);
        query.put("method", method);
        return query;
    }

    /** Runs one request and returns the response; a failure the servlet throws is kept in failure. */
    private static Response run(String path, String pvs, String method, Response response) {
        try {
            if (method.equals("POST")) servlet.doPost(request(path, query(pvs, method)), response.transport);
            else servlet.doGet(request(path, query(pvs, method)), response.transport);
        } catch (Exception thrown) {
            response.message = "thrown: " + thrown;
        }
        return response;
    }

    /** The collection usage changes only at a collection, so one runs while the arrays are still held. */
    private static void assumeExposed(long pressureThreshold, String what) {
        System.gc();
        long used = oldPool.getCollectionUsage().getUsed();
        assumeTrue(used > pressureThreshold,
                what + ": pressure not exposed, collection usage " + used + " threshold " + pressureThreshold);
    }

    private void assertCompleteDespitePressureAfterTheLastByte(String path, String pvs, String method)
            throws Exception {
        long pressureThreshold = configure(1_000_000);
        Response reference = run(path, pvs, method, new Response());
        assertEquals(200, reference.status, reference.message);
        int complete = reference.bytes.size();
        assertTrue(complete > 0, path);
        Response response = new Response();
        response.actionAtBytes = complete;
        response.action = this::hold;
        run(path, pvs, method, response);
        assumeExposed(pressureThreshold, path + " " + method);
        assertEquals(200, response.status, path + " " + method + ": " + response.message);
        assertNull(response.message, path + " " + method);
        assertEquals(complete, response.bytes.size(), path + " " + method);
        assertTrue(response.closed, path + " " + method);
    }

    @Test void getDataKeepsAnAnswerCompleteBeforeThePressure() throws Exception {
        assertCompleteDespitePressureAfterTheLastByte("getData.json", PV_A, "GET");
    }

    @Test void getDataForPVsByGetKeepsAnAnswerCompleteBeforeThePressure() throws Exception {
        assertCompleteDespitePressureAfterTheLastByte("getDataForPVs.json", PV_A + "," + PV_B, "GET");
    }

    @Test void getDataForPVsByPostKeepsAnAnswerCompleteBeforeThePressure() throws Exception {
        assertCompleteDespitePressureAfterTheLastByte("getDataForPVs.json", PV_A + "," + PV_B, "POST");
    }

    @Test void thePressureDuringTheAnswerStillEndsTheRequest() throws Exception {
        long pressureThreshold = configure(1);
        Response reference = run("getDataForPVs.json", PV_A + "," + PV_B, "GET", new Response());
        int complete = reference.bytes.size();
        Response response = new Response();
        response.actionAtBytes = 1;
        response.action = this::hold;
        run("getDataForPVs.json", PV_A + "," + PV_B, "GET", response);
        assumeExposed(pressureThreshold, "pressure at the first byte");
        assertEquals(503, response.status, response.message);
        assertNotNull(response.message);
        assertTrue(response.message.startsWith("Retrieval memory pressure"), response.message);
        assertTrue(response.bytes.size() < complete, "body " + response.bytes.size() + " of " + complete);
    }

    @Test void anInterruptDuringTheAnswerStillEndsTheRequest() throws Exception {
        configure(1_000_000);
        Response reference = run("getDataForPVs.json", PV_A + "," + PV_B, "GET", new Response());
        int complete = reference.bytes.size();
        Response response = new Response();
        response.actionAtBytes = 1;
        response.action = () -> Thread.currentThread().interrupt();
        run("getDataForPVs.json", PV_A + "," + PV_B, "GET", response);
        Thread.interrupted();
        assertEquals(503, response.status, response.message);
        assertNotNull(response.message);
        assertTrue(response.message.startsWith("Retrieval request interrupted"), response.message);
        assertTrue(response.bytes.size() < complete, "body " + response.bytes.size() + " of " + complete);
    }
}
