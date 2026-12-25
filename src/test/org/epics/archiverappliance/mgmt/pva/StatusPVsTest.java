package org.epics.archiverappliance.mgmt.pva;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sun.net.httpserver.HttpServer;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.epics.archiverappliance.config.PVNames;
import org.epics.pva.client.PVAChannel;
import org.epics.pva.client.PVAClient;
import org.epics.pva.data.PVADouble;
import org.epics.pva.data.PVAString;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.nt.PVAAlarm;
import org.epics.pva.data.nt.PVATimeStamp;
import org.epics.pva.server.PVAServer;
import org.json.simple.parser.JSONParser;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * The status PVs of the management, read with a PVA client from a real PVA server, while the three other components
 * are a loopback HTTP server that answers the reports a running appliance gave (src/resources/test/status-pvs):
 * each measure equals the value of its report, and a component that answers late, not at all or something else
 * than its report gives the severity INVALID on its measures only, with their values kept.
 */
public class StatusPVsTest {
    private static final Path REPORTS = Path.of("src/resources/test/status-pvs");
    private static final String IDENTITY = "appliance0";
    private static final List<String> ENGINE = List.of(
            "engine:eventRate", "engine:dataRate", "engine:pvCount", "engine:connectedPVCount",
            "engine:disconnectedPVCount", "engine:pausedPVCount", "engine:writeSeconds", "engine:writePeriod",
            "engine:droppedTimestamp", "engine:droppedBuffer", "engine:droppedTypeChange", "engine:heapUsedPercent");
    private static final List<String> ETL = List.of(
            "etl:heapUsedPercent", "store:STS:totalSpace", "store:STS:availableSpace", "store:MTS:totalSpace",
            "store:MTS:availableSpace", "store:LTS:totalSpace", "store:LTS:availableSpace");
    private static final List<String> OTHERS = List.of("retrieval:heapUsedPercent", "mgmt:heapUsedPercent", "host:loadAverage");

    /** What the loopback server answers for a path: the status, the body and the milliseconds it waits first. */
    private record Answer(int status, String body, long delayMillis) {}

    /** One reading of a PV by the client. */
    private record Reading(double value, PVAAlarm.AlarmSeverity severity, String message, String units, Instant time, String type) {}

    private final Map<String, Answer> answers = new ConcurrentHashMap<>();
    private ExecutorService httpThreads;
    private HttpServer http;
    private PVAServer pvaServer;
    private PVAClient client;
    private StatusPVs status;
    private String prefix;
    private volatile Map<String, Object> ownProcessMetrics;

    private static String report(String name) throws Exception {
        return Files.readString(REPORTS.resolve(name));
    }

    @BeforeEach
    public void setUp() throws Exception {
        http = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        httpThreads = Executors.newCachedThreadPool();
        http.setExecutor(httpThreads);
        http.createContext("/", exchange -> {
            Answer answer = answers.getOrDefault(exchange.getRequestURI().getPath(), new Answer(404, "", 0));
            try {
                Thread.sleep(answer.delayMillis());
                byte[] body = answer.body().getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(answer.status(), body.length == 0 ? -1 : body.length);
                if (body.length > 0) exchange.getResponseBody().write(body);
            } catch (Exception ex) {
                // The client gave up; nothing is left to answer.
            } finally {
                exchange.close();
            }
        });
        http.start();
        answer("/engine/bpl/getApplianceMetricsForAppliance", report("engine-details.json"));
        answer("/engine/bpl/getDroppedEventsTotals", report("engine-dropped.json"));
        answer("/engine/bpl/getProcessMetrics", report("engine-process.json"));
        answer("/etl/bpl/getStorageMetricsForAppliance", report("etl-storage.json"));
        answer("/etl/bpl/getProcessMetrics", report("etl-process.json"));
        answer("/retrieval/bpl/getProcessMetrics", report("retrieval-process.json"));
        ownProcessMetrics = parsed(report("mgmt-process.json"));
        prefix = "StatusTest" + UUID.randomUUID().toString().substring(0, 8);
        pvaServer = new PVAServer();
        client = new PVAClient();
        status = publisher(url("engine"), url("etl"), url("retrieval"));
    }

    @AfterEach
    public void tearDown() {
        status.close();
        client.close();
        pvaServer.close();
        http.stop(0);
        httpThreads.shutdownNow();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> parsed(String json) throws Exception {
        return (Map<String, Object>) new JSONParser().parse(json);
    }

    private String url(String component) {
        return "http://127.0.0.1:" + http.getAddress().getPort() + "/" + component + "/bpl";
    }

    private StatusPVs publisher(String engineURL, String etlURL, String retrievalURL) {
        return new StatusPVs(pvaServer, prefix, IDENTITY, engineURL, etlURL, retrievalURL, () -> ownProcessMetrics, () -> 2L);
    }

    private void answer(String path, String body) {
        answers.put(path, new Answer(200, body, 0));
    }

    private Reading read(String measure) throws Exception {
        return readName(prefix + ":" + IDENTITY + ":" + measure);
    }

    private Reading readName(String name) throws Exception {
        PVAChannel channel = client.getChannel(name);
        try {
            channel.connect().get(10, TimeUnit.SECONDS);
            PVAStructure data = channel.read("").get(10, TimeUnit.SECONDS);
            PVAAlarm alarm = PVAAlarm.getAlarm(data);
            return new Reading(
                    ((PVADouble) data.get("value")).get(),
                    alarm.alarmSeverity(),
                    ((PVAString) alarm.get("message")).get(),
                    ((PVAString) ((PVAStructure) data.get("display")).get("units")).get(),
                    PVATimeStamp.getTimeStamp(data).instant(),
                    data.getStructureName());
        } finally {
            channel.close();
        }
    }

    private void assertValue(String measure, double expected) throws Exception {
        Reading reading = read(measure);
        assertEquals(expected, reading.value(), 0.0, measure);
        assertEquals(PVAAlarm.AlarmSeverity.NO_ALARM, reading.severity(), measure);
    }

    private void assertInvalid(List<String> measures) throws Exception {
        for (String measure : measures) {
            assertEquals(PVAAlarm.AlarmSeverity.INVALID, read(measure).severity(), measure);
        }
    }

    private void assertNoAlarm(List<String> measures) throws Exception {
        for (String measure : measures) {
            assertEquals(PVAAlarm.AlarmSeverity.NO_ALARM, read(measure).severity(), measure);
        }
    }

    @Test
    public void everyFixedMeasureIsAnNTScalarWithoutAReadingBeforeTheFirstUpdate() throws Exception {
        List<String> expected = new java.util.ArrayList<>(ENGINE);
        expected.addAll(List.of("etl:heapUsedPercent", "retrieval:heapUsedPercent", "mgmt:heapUsedPercent", "host:loadAverage"));
        assertEquals(
                expected.stream().map(name -> prefix + ":" + IDENTITY + ":" + name).sorted().toList(),
                status.names().stream().sorted().toList());
        for (String measure : expected) {
            Reading reading = read(measure);
            assertEquals("epics:nt/NTScalar:1.0", reading.type(), measure);
            assertEquals(PVAAlarm.AlarmSeverity.INVALID, reading.severity(), measure);
            assertEquals("no reading yet", reading.message(), measure);
        }
    }

    @Test
    public void theEngineMeasuresAreThoseOfItsReport() throws Exception {
        status.update();
        assertValue("engine:eventRate", 38.85);
        assertValue("engine:dataRate", 886.87);
        assertValue("engine:pvCount", 20);
        assertValue("engine:connectedPVCount", 20);
        assertValue("engine:disconnectedPVCount", 0);
        assertValue("engine:pausedPVCount", 0);
        assertValue("engine:writeSeconds", 0.01);
        assertValue("engine:writePeriod", 10);
        assertEquals("events/s", read("engine:eventRate").units());
        assertEquals("bytes/s", read("engine:dataRate").units());
        assertEquals("count", read("engine:pvCount").units());
        assertEquals("s", read("engine:writePeriod").units());
    }

    @Test
    public void aNumberWithSeparatorsOfThousandsIsRead() throws Exception {
        answer("/engine/bpl/getApplianceMetricsForAppliance",
                report("engine-details.json").replace("\"38.85\"", "\"1,234,567.5\""));
        status.update();
        assertValue("engine:eventRate", 1234567.5);
    }

    @Test
    public void theDroppedTotalsAreTheSamplesOfTheEngine() throws Exception {
        status.update();
        assertValue("engine:droppedTimestamp", 0);
        assertValue("engine:droppedBuffer", 9200);
        assertValue("engine:droppedTypeChange", 0);
    }

    @Test
    public void theStoresOfTheReportArePublishedWithTheirFileSystemValues() throws Exception {
        status.update();
        for (String store : List.of("STS", "MTS", "LTS")) {
            assertValue("store:" + store + ":totalSpace", 1967844524032.0);
            assertValue("store:" + store + ":availableSpace", 600501329920.0);
            assertEquals("bytes", read("store:" + store + ":totalSpace").units());
        }
        assertEquals(22, status.names().size());
    }

    @Test
    public void theHeapAndTheLoadAreTheLastReadingOfEachComponent() throws Exception {
        status.update();
        assertValue("engine:heapUsedPercent", 26.37169361114502);
        assertValue("etl:heapUsedPercent", 35.39193868637085);
        assertValue("retrieval:heapUsedPercent", 45.98095118999481);
        assertValue("mgmt:heapUsedPercent", 41.92619323730469);
        assertValue("host:loadAverage", 1.3916015625);
        assertEquals("%", read("mgmt:heapUsedPercent").units());
    }

    @Test
    public void aComponentThatAnswersAfterItsLimitIsInvalidOnItsMeasuresOnlyAndKeepsItsValues() throws Exception {
        status.update();
        Instant before = read("store:STS:totalSpace").time();
        answers.put("/etl/bpl/getProcessMetrics", new Answer(200, report("etl-process.json"), 8000));
        Instant start = Instant.now();
        status.update();
        Duration took = Duration.between(start, Instant.now());
        assertTrue(took.compareTo(Duration.ofSeconds(4)) > 0 && took.compareTo(Duration.ofSeconds(7)) < 0, "the update took " + took);
        assertInvalid(ETL);
        assertNoAlarm(ENGINE);
        assertNoAlarm(OTHERS);
        Reading store = read("store:STS:totalSpace");
        assertEquals(1967844524032.0, store.value(), 0.0);
        assertEquals("etl gave no reading", store.message());
        assertTrue(store.time().isAfter(before), "the time of the INVALID reading");
        assertEquals(35.39193868637085, read("etl:heapUsedPercent").value(), 0.0);
    }

    @Test
    public void aComponentThatRefusesTheConnectionIsInvalid() throws Exception {
        int closedPort;
        try (ServerSocket socket = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
            closedPort = socket.getLocalPort();
        }
        status.close();
        status = publisher(url("engine"), url("etl"), "http://127.0.0.1:" + closedPort + "/retrieval/bpl");
        status.update();
        assertInvalid(List.of("retrieval:heapUsedPercent"));
        assertNoAlarm(ENGINE);
        assertNoAlarm(ETL);
        assertNoAlarm(List.of("mgmt:heapUsedPercent", "host:loadAverage"));
    }

    @Test
    public void aReportThatIsNotJSONMakesItsComponentInvalid() throws Exception {
        status.update();
        answer("/engine/bpl/getDroppedEventsTotals", "<html>Service unavailable</html>");
        status.update();
        assertInvalid(ENGINE);
        assertNoAlarm(ETL);
        assertNoAlarm(OTHERS);
        assertEquals(38.85, read("engine:eventRate").value(), 0.0);
        assertEquals(9200, read("engine:droppedBuffer").value(), 0.0);
    }

    @Test
    public void anAnswerOtherThanHTTP200IsNoReading() throws Exception {
        answers.put("/engine/bpl/getApplianceMetricsForAppliance", new Answer(500, report("engine-details.json"), 0));
        status.update();
        assertInvalid(ENGINE);
        assertNoAlarm(ETL);
    }

    @Test
    public void aReportWithoutOneOfItsMeasuresIsNoReading() throws Exception {
        answer("/engine/bpl/getApplianceMetricsForAppliance",
                report("engine-details.json").replace("Write period (in secs)", "Another name"));
        status.update();
        assertInvalid(ENGINE);
    }

    @Test
    public void aComponentThatAnswersAgainReturnsToNoAlarm() throws Exception {
        answers.put("/retrieval/bpl/getProcessMetrics", new Answer(503, report("retrieval-process.json"), 0));
        status.update();
        assertInvalid(List.of("retrieval:heapUsedPercent"));
        answer("/retrieval/bpl/getProcessMetrics", report("retrieval-process.json"));
        status.update();
        assertValue("retrieval:heapUsedPercent", 45.98095118999481);
        assertEquals("", read("retrieval:heapUsedPercent").message());
    }

    @Test
    public void aComponentWithoutAProcessReadingYetIsInvalid() throws Exception {
        ownProcessMetrics = parsed("{\"MGMT_metrics\":[]}");
        answer("/retrieval/bpl/getProcessMetrics", "{\"RETRIEVAL_uptime\":5,\"RETRIEVAL_metrics\":[]}");
        status.update();
        assertInvalid(List.of("mgmt:heapUsedPercent", "host:loadAverage", "retrieval:heapUsedPercent"));
        assertNoAlarm(ENGINE);
        assertNoAlarm(ETL);
    }

    @Test
    public void anEmptyStorageReportPublishesNoStoreAndIsNoFailure() throws Exception {
        answer("/etl/bpl/getStorageMetricsForAppliance", "[]");
        status.update();
        assertEquals(16, status.names().size());
        assertValue("etl:heapUsedPercent", 35.39193868637085);
    }

    @Test
    public void aPrefixAndAnIdentityWithCharactersNoPVNameHoldsAreNamedWithUnderscores() throws Exception {
        status.close();
        status = new StatusPVs(
                pvaServer, prefix + ".site", "host.example.org", url("engine"), url("etl"), url("retrieval"),
                () -> ownProcessMetrics, () -> 2L);
        String stem = prefix + "_site:host_example_org:";
        status.update();
        assertEquals(22, status.names().size());
        for (String name : status.names()) {
            assertTrue(name.startsWith(stem), name);
            assertTrue(PVNames.isValidChannelName(name), name);
        }
        Reading reading = readName(stem + "engine:eventRate");
        assertEquals(38.85, reading.value(), 0.0);
        assertEquals(PVAAlarm.AlarmSeverity.NO_ALARM, reading.severity());
    }

    @Test
    public void aClosedPublisherServesNoPV() throws Exception {
        status.update();
        status.close();
        assertTrue(status.names().isEmpty());
        PVAChannel channel = client.getChannel(prefix + ":" + IDENTITY + ":engine:pvCount");
        try {
            assertThrows(java.util.concurrent.TimeoutException.class, () -> channel.connect().get(3, TimeUnit.SECONDS));
            assertFalse(channel.isConnected());
        } finally {
            channel.close();
        }
    }
}
