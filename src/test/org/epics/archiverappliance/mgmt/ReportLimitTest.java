package org.epics.archiverappliance.mgmt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sun.net.httpserver.HttpServer;
import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.engine.model.MonitoredArchiveChannel;
import org.json.simple.JSONArray;
import org.json.simple.parser.JSONParser;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.lang.reflect.Proxy;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Stream;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * The limit of the reports. Each report class is called through its own {@code execute} with a servlet request and
 * response at the boundary. The configuration holds three channels in the engine and three PVs of this appliance; a
 * report of mgmt forwards to a local HTTP server that stands for the appliance and records each request.
 */
public class ReportLimitTest {
    private static final String REASON = "The limit must be an integer of at least 1, not \"%s\"";
    private static final String PACKAGE = "org.epics.archiverappliance.";
    private static final List<String> INVALID = List.of("abc", "", "0", "-1", "2147483648");
    private static final ArchDBRTypes TYPE = ArchDBRTypes.DBR_SCALAR_DOUBLE;
    private static final List<String> forwarded = new CopyOnWriteArrayList<>();
    private static HttpServer appliance;
    private static ExecutorService workers;
    private static ConfigServiceForTests config;

    @TempDir
    static Path directory;

    private static class ApplianceConfig extends ConfigServiceForTests {
        ApplianceConfig(String address) throws Exception {
            super(1);
            ApplianceInfo info = new ApplianceInfo(
                    TESTAPPLIANCE0,
                    address + "/mgmt/bpl",
                    address + "/engine/bpl",
                    address + "/retrieval/bpl",
                    address + "/etl/bpl",
                    "127.0.0.1:1",
                    address + "/retrieval");
            appliances.put(TESTAPPLIANCE0, info);
            myApplianceInfo = info;
        }
    }

    /**
     * One report class: the path of the request it forwards, or null for a class that answers for one appliance,
     * and whether it gives one row for each of the three channels or PVs.
     */
    private record Report(BPLAction action, String forwardedPath, boolean holdsThree) {
        @Override
        public String toString() {
            return action.getClass().getName().substring(PACKAGE.length());
        }
    }

    private static class Answer {
        int error;
        String reason;
        final StringWriter text = new StringWriter();
    }

    private static Report forwarding(BPLAction action, String forwardedPath) {
        return new Report(action, forwardedPath, false);
    }

    private static Report answering(BPLAction action, boolean holdsThree) {
        return new Report(action, null, holdsThree);
    }

    static List<Report> reports() {
        return List.of(
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.EventRateReport(),
                        "/engine/bpl/getEventRateReport"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.StorageRateReport(),
                        "/engine/bpl/getStorageRateReport"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.LostConnectionsReport(),
                        "/engine/bpl/getLostConnectionsReport"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.SilentPVReport(),
                        "/engine/bpl/getSilentPVsReport"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.SlowChangingPVsWithDroppedEvents(),
                        "/engine/bpl/getSlowChangingPVsWithDroppedEvents"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.DroppedEventsBufferOverflowReport(),
                        "/engine/bpl/getPVsByDroppedEventsBuffer"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.DroppedEventsTimestampReport(),
                        "/engine/bpl/getPVsByDroppedEventsTimestamp"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.DroppedEventsTypeChangeReport(),
                        "/engine/bpl/getPVsByDroppedEventsTypeChange"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.PVsByStorageConsumed(),
                        "/etl/bpl/getPVsByStorageConsumed"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.RecentlyAddedPVs(),
                        "/mgmt/bpl/getRecentlyAddedPVsForThisInstance"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.RecentlyChangedPVs(),
                        "/mgmt/bpl/getRecentlyModifiedPVsForThisInstance"),
                forwarding(
                        new org.epics.archiverappliance.mgmt.bpl.reports.PausedPVsReport(),
                        "/mgmt/bpl/getPausedPVsForThisAppliance"),
                answering(new org.epics.archiverappliance.engine.bpl.reports.EventRateReport(), true),
                answering(new org.epics.archiverappliance.engine.bpl.reports.StorageRateReport(), true),
                answering(new org.epics.archiverappliance.engine.bpl.reports.LostConnectionsReport(), true),
                answering(new org.epics.archiverappliance.engine.bpl.reports.SilentPVReport(), true),
                answering(new org.epics.archiverappliance.engine.bpl.reports.SlowChangingPVsWithDroppedEvents(), false),
                answering(
                        new org.epics.archiverappliance.engine.bpl.reports.DroppedEventsBufferOverflowReport(), false),
                answering(new org.epics.archiverappliance.engine.bpl.reports.DroppedEventsTimestampReport(), false),
                answering(new org.epics.archiverappliance.engine.bpl.reports.DroppedEventsTypeChangeReport(), false),
                answering(new org.epics.archiverappliance.etl.bpl.reports.PVsByStorageConsumed(), false),
                answering(new org.epics.archiverappliance.mgmt.bpl.reports.RecentlyAddedPVsforThisInstance(), true),
                answering(new org.epics.archiverappliance.mgmt.bpl.reports.RecentlyChangedPVsforThisInstance(), true),
                answering(new org.epics.archiverappliance.mgmt.bpl.GetPausedPVsForThisAppliance(), false));
    }

    static Stream<Arguments> invalidLimits() {
        return reports().stream().flatMap(report -> INVALID.stream().map(value -> Arguments.of(report, value)));
    }

    @BeforeAll
    static void setUp() throws Exception {
        workers = Executors.newCachedThreadPool();
        appliance = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        appliance.setExecutor(workers);
        appliance.createContext("/", exchange -> {
            forwarded.add(exchange.getRequestURI().toString());
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, 2);
            exchange.getResponseBody().write("[]".getBytes(StandardCharsets.UTF_8));
            exchange.close();
        });
        appliance.start();
        config = new ApplianceConfig("http://127.0.0.1:" + appliance.getAddress().getPort());
        PlainPBStoragePlugin storage = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(
                "pb://localhost?name=report-limit&rootFolder=" + directory + "&partitionGranularity=PARTITION_YEAR",
                config);
        Instant created = Instant.parse("2026-01-01T00:00:00Z");
        for (int i = 0; i < 3; i++) {
            String pvName = "ReportLimit:" + i;
            config.getEngineContext()
                    .getChannelList()
                    .put(pvName, new MonitoredArchiveChannel(pvName, storage, 100, null, 1, config, TYPE, null, 0, false));
            PVTypeInfo info = new PVTypeInfo(pvName, TYPE, true, 1);
            info.setCreationTime(created.plusSeconds(i));
            info.setModificationTime(created.plusSeconds(60 + i));
            config.updateTypeInfoForPV(pvName, info);
            config.registerPVToAppliance(pvName, config.getMyApplianceInfo());
        }
    }

    @AfterAll
    static void tearDown() {
        if (appliance != null) appliance.stop(0);
        if (workers != null) workers.shutdownNow();
        if (config != null) config.shutdownNow();
    }

    @BeforeEach
    void forgetTheForwardedRequests() {
        forwarded.clear();
    }

    private Answer execute(Report report, String limit) throws Exception {
        Answer answer = new Answer();
        HttpServletRequest request = (HttpServletRequest) Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[] {HttpServletRequest.class}, (proxy, method, args) -> {
                    if (method.getName().equals("getParameter")) {
                        return "limit".equals(args[0]) ? limit : null;
                    }
                    throw new AssertionError("Unexpected request operation: " + method.getName());
                });
        HttpServletResponse response = (HttpServletResponse) Proxy.newProxyInstance(
                getClass().getClassLoader(),
                new Class<?>[] {HttpServletResponse.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "setContentType", "setCharacterEncoding" -> null;
                    case "sendError" -> {
                        answer.error = (int) args[0];
                        answer.reason = args.length > 1 ? (String) args[1] : null;
                        yield null;
                    }
                    case "getWriter" -> new PrintWriter(answer.text, true);
                    default -> throw new AssertionError("Unexpected servlet operation: " + method.getName());
                });
        report.action().execute(request, response, config);
        return answer;
    }

    private static JSONArray rows(Answer answer) throws Exception {
        assertEquals(0, answer.error, "the report answers without an error: " + answer.reason);
        return (JSONArray) new JSONParser().parse(answer.text.toString());
    }

    @ParameterizedTest(name = "{0} refuses the limit \"{1}\"")
    @MethodSource("invalidLimits")
    void anInvalidLimitIsRefusedWithItsReasonAndNothingIsForwarded(Report report, String value) throws Exception {
        Answer answer = execute(report, value);
        assertEquals(HttpServletResponse.SC_BAD_REQUEST, answer.error);
        assertEquals(String.format(REASON, value), answer.reason);
        assertEquals(List.of(), forwarded);
    }

    @ParameterizedTest(name = "{0} cuts at the limit 2")
    @MethodSource("reports")
    void aValidLimitCutsTheRowsAndIsForwarded(Report report) throws Exception {
        if (report.holdsThree()) {
            assertEquals(3, rows(execute(report, null)).size(), "the report holds three rows without a limit");
        }
        forwarded.clear();
        JSONArray rows = rows(execute(report, "2"));
        if (report.holdsThree()) {
            assertEquals(2, rows.size());
        } else {
            assertTrue(rows.size() <= 2, "at most two rows, not " + rows.size());
        }
        if (report.forwardedPath() == null) {
            assertEquals(List.of(), forwarded);
        } else {
            assertEquals(List.of(report.forwardedPath() + "?limit=2"), forwarded);
        }
    }
}
