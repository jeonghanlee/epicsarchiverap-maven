package org.epics.archiverappliance.retrieval;

import org.epics.archiverappliance.StoragePlugin;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.mgmt.pva.actions.PvaActionException;
import org.epics.archiverappliance.retrieval.ServletTransportFixture.Response;
import org.epics.archiverappliance.retrieval.pva.PvaGetPVData;
import org.epics.pva.data.PVAStringArray;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.nt.PVAURI;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Properties;

import static org.epics.archiverappliance.retrieval.ServletTransportFixture.request;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Admission of a raw request for array PVs through the real servlet, the real pvAccess action and the real PB store.
 * Only the HTTP transport boundary is substituted. The test gives its own array sizes and request budget through
 * {@link RetrievalMemoryProtection#deploymentSettings}, whatever the heap of the JVM: fixed part 1,000,000 bytes,
 * 10 bytes for each element of the largest array PV, 3 for each element of the other array PVs, and in mat a fixed
 * part of 1,000,000 bytes and 40 bytes for each element; budget 10,500,000 bytes.
 *
 * <pre>
 * Input (INT unless noted)            Elements          Declared size  Distance from the budget
 * laser                               1,405,025            15,050,250  43.3% above
 * laser, mat                          1,405,025            57,201,000  above
 * wave (DOUBLE)                           2,048             1,020,480  90.3% below
 * wave (DOUBLE), mat                      2,048             1,081,920  89.7% below
 * als                                   288,369             3,883,690  63.0% below
 * als, mat                              288,369            12,534,760  19.4% above
 * screen                                805,486             9,054,860  13.8% below
 * screen and screen2                    805,486 each       11,471,318   9.3% above (the largest PV alone: below)
 * screen and als                        805,486, 288,369    9,919,967   5.5% below (sizes added: 13.7% above;
 *                                                                        the fixed part for each PV: 4.0% above)
 * </pre>
 */
class RetrievalArrayAdmissionTest {
    private static final String PREFIX = ConfigServiceForTests.ARCH_UNIT_TEST_PVNAME_PREFIX + "ArrayAdmission";
    private static final String LASER_PV = PREFIX + "Laser";
    private static final String WAVE_PV = PREFIX + "Wave";
    private static final String ALS_PV = PREFIX + "Als";
    private static final String SCREEN_PV = PREFIX + "Screen";
    private static final String SCREEN2_PV = PREFIX + "Screen2";
    private static final String SCALAR_PV = PREFIX + "Scalar";
    private static final int LASER_ELEMENTS = 1405025;
    private static final int ALS_ELEMENTS = 288369;
    private static final int SCREEN_ELEMENTS = 805486;
    private static final String FROM = "2011-02-01T23:00:00.000Z";
    private static final String TO = "2011-02-02T00:00:00.000Z";
    private static final String FRAMES_END = "2011-02-02T12:00:00.000Z";
    private static final long BUDGET_BYTES = 10_500_000;
    private static final List<String> FORMATS = List.of("json", "csv", "txt", "svg", "mat", "raw", "flx", "jplot", "qw");
    private static ConfigServiceForTests config;
    private static DataRetrievalServlet servlet;

    @BeforeAll static void setup() throws Exception {
        GenerateData.generateSineForPV(SCALAR_PV, 0, ArchDBRTypes.DBR_SCALAR_DOUBLE,
                TimeUtils.convertFromISO8601String(FROM), TimeUtils.convertFromISO8601String(TO));
        config = new ConfigServiceForTests(-1);
        var scalarInfo = config.getTypeInfoForPV(SCALAR_PV);
        scalarInfo.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        scalarInfo.setDataStores(new String[] {storeUrl()});
        config.updateTypeInfoForPV(SCALAR_PV, scalarInfo);
        StoragePlugin plugin = StoragePluginURLParser.parseStoragePlugin(storeUrl(), config);
        long end = TimeUtils.convertFromISO8601String(FRAMES_END).getEpochSecond();
        write(plugin, "laser", LASER_PV, end, ArchDBRTypes.DBR_WAVEFORM_INT, LASER_ELEMENTS);
        write(plugin, "wave", WAVE_PV, end, ArchDBRTypes.DBR_WAVEFORM_DOUBLE, AnalyzerFixtureData.WAVE_LENGTH);
        write(plugin, "als", ALS_PV, end, ArchDBRTypes.DBR_WAVEFORM_INT, ALS_ELEMENTS);
        write(plugin, "screen", SCREEN_PV, end, ArchDBRTypes.DBR_WAVEFORM_INT, SCREEN_ELEMENTS);
        write(plugin, "screen", SCREEN2_PV, end, ArchDBRTypes.DBR_WAVEFORM_INT, SCREEN_ELEMENTS);
        Properties properties = new Properties();
        String prefix = "org.epics.archiverappliance.retrieval.memory.";
        properties.setProperty(prefix + "budgetFraction",
                Double.toString((BUDGET_BYTES + 0.5) / Runtime.getRuntime().maxMemory()));
        properties.setProperty(prefix + "admissionFraction", ".85");
        properties.setProperty(prefix + "pressureFraction", ".95");
        properties.setProperty(prefix + "allocationFloorFraction", ".9");
        properties.setProperty(prefix + "checkEveryEvents", "1");
        properties.setProperty(prefix + "arrayFixedBytes", "1000000");
        for (String type : List.of("Int", "Short", "Double")) {
            properties.setProperty(prefix + "array" + type + "Bytes", "10");
            properties.setProperty(prefix + "arrayOther" + type + "Bytes", "3");
            properties.setProperty(prefix + "mat" + type + "Bytes", "40");
        }
        properties.setProperty(prefix + "matFixedBytes", "1000000");
        config.getRetrievalRuntimeState().configureMemoryProtection(
                RetrievalMemoryProtection.deploymentSettings(properties));
        servlet = ServletTransportFixture.initServlet(config);
    }

    private static String storeUrl() {
        return "pb://localhost?name=MTS&rootFolder=" + config.getPBRootFolder()
                + "&partitionGranularity=PARTITION_YEAR";
    }

    private static void write(StoragePlugin plugin, String kind, String pv, long end, ArchDBRTypes type, int elements)
            throws Exception {
        AnalyzerFixtureData.generateArray(kind, pv, plugin, Path.of("/dev/null"), end, type);
        PVTypeInfo info = new PVTypeInfo(pv, type, false, elements);
        info.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        info.setDataStores(new String[] {storeUrl()});
        config.updateTypeInfoForPV(pv, info);
        config.registerPVToAppliance(pv, config.getMyApplianceInfo());
    }

    private static Map<String, String> query(String pv) {
        Map<String, String> query = new HashMap<>();
        query.put("pv", pv);
        query.put("from", FROM);
        query.put("to", TO);
        return query;
    }

    private static Response get(String path, String pv) throws Exception {
        Response response = new Response();
        servlet.doGet(request(path, query(pv)), response.transport);
        return response;
    }

    private static PVAStructure pva(String pvs) throws Exception {
        return new PvaGetPVData().request(new PVAURI("name", "pva", null, PvaGetPVData.NAME, query(pvs)), config);
    }

    private static void assertRefused(Response response, String what) {
        assertEquals(400, response.status, what + ": " + response.message);
        assertNotNull(response.message, what);
        assertTrue(response.message.contains("declared size"), what + ": " + response.message);
        assertTrue(response.message.contains("budget"), what + ": " + response.message);
        assertFalse(response.committed, what);
        assertEquals(0, response.bytes.size(), what);
    }

    private static void assertPvaRefused(String pvs) {
        PvaActionException failure = assertThrows(PvaActionException.class, () -> pva(pvs), pvs);
        assertTrue(failure.getMessage().contains("declared size"), failure.toString());
        assertTrue(failure.getMessage().contains("budget"), failure.toString());
    }

    private static void assertAnswered(Response response, String what) {
        assertEquals(200, response.status, what + ": " + response.message);
        assertTrue(response.bytes.size() > 0, what);
    }

    private static int events(Response response) {
        String body = response.bytes.toString(StandardCharsets.UTF_8);
        return body.split("\"secs\"", -1).length - 1;
    }

    @Test void aFrameAboveTheBudgetIsRefusedInEveryFormat() throws Exception {
        for (String format : FORMATS) assertRefused(get("getData." + format, LASER_PV), format);
        assertNormalRequest();
    }

    @Test void getDataForPVsRefusesAFrameAboveTheBudgetByGetAndPost() throws Exception {
        for (String method : List.of("GET", "POST")) {
            Map<String, String> parameters = query(LASER_PV);
            parameters.put("method", method);
            Response response = new Response();
            if (method.equals("GET")) servlet.doGet(request("getDataForPVs.json", parameters), response.transport);
            else servlet.doPost(request("getDataForPVs.json", parameters), response.transport);
            assertRefused(response, "getDataForPVs " + method);
        }
        assertNormalRequest();
    }

    @Test void theMultiPvRequestIsRefusedWhenOneOfItsPVsIsAboveTheBudget() throws Exception {
        assertRefused(get("getDataForPVs.json", WAVE_PV + "," + LASER_PV), "multi PV");
        assertNormalRequest();
    }

    @Test void thePvaActionRefusesAFrameAboveTheBudgetWithTheSameReason() throws Exception {
        assertPvaRefused(LASER_PV);
        assertNotNull(pva(SCALAR_PV));
    }

    @Test void anArrayWithinTheBudgetIsAnsweredInEveryFormat() throws Exception {
        for (String format : FORMATS) assertAnswered(get("getData." + format, WAVE_PV), format);
        Response json = get("getData.json", WAVE_PV);
        assertEquals(AnalyzerFixtureData.WAVE_FRAMES, events(json));
        assertNormalRequest();
    }

    @Test void thePvaActionAnswersAnArrayWithinTheBudget() throws Exception {
        assertNotNull(pva(WAVE_PV));
    }

    @Test void anArrayAboveTheBudgetOnlyAsMatIsRefusedOnlyAsMat() throws Exception {
        assertRefused(get("getData.mat", ALS_PV), "mat");
        for (String format : FORMATS) {
            if (!format.equals("mat")) assertAnswered(get("getData." + format, ALS_PV), format);
        }
        assertEquals(AnalyzerFixtureData.PICTURE_FRAMES, events(get("getData.json", ALS_PV)));
        assertNormalRequest();
    }

    @Test void twoArraysWithinTheBudgetEachAndAboveItTogetherAreRefused() throws Exception {
        assertAnswered(get("getData.json", SCREEN_PV), "screen alone");
        assertRefused(get("getDataForPVs.json", SCREEN_PV + "," + SCREEN2_PV), "two screens");
        assertPvaRefused(SCREEN_PV + ";" + SCREEN2_PV);
        assertNormalRequest();
    }

    @Test void twoArraysWithinTheBudgetTogetherAreAnswered() throws Exception {
        Response response = get("getDataForPVs.json", SCREEN_PV + "," + ALS_PV);
        assertAnswered(response, "screen and als");
        assertEquals(AnalyzerFixtureData.SCREEN_FRAMES + AnalyzerFixtureData.PICTURE_FRAMES, events(response));
        PVAStructure answer = pva(SCREEN_PV + ";" + ALS_PV);
        PVAStringArray labels = answer.get("labels");
        assertEquals(List.of(SCREEN_PV, ALS_PV), List.of(labels.get()));
        assertNormalRequest();
    }

    @Test void aScalarPvDeclaresNothingMoreAndIsAnswered() throws Exception {
        assertNormalRequest();
    }

    private static void assertNormalRequest() throws Exception {
        Response normal = get("getData.json", SCALAR_PV);
        assertEquals(200, normal.status, normal.message);
        String body = normal.bytes.toString(StandardCharsets.UTF_8);
        assertTrue(body.contains("secs"), body);
        assertFalse(RetrievalMemoryProtection.currentFailed());
    }
}
