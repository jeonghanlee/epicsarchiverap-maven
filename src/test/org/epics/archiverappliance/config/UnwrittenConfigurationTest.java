package org.epics.archiverappliance.config;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hazelcast.config.Config;
import com.hazelcast.core.Hazelcast;
import com.hazelcast.core.HazelcastInstance;
import com.hazelcast.map.IMap;
import com.hazelcast.map.listener.EntryUpdatedListener;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.lang.reflect.Field;
import java.lang.reflect.Proxy;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import java.time.Duration;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import javax.servlet.ReadListener;
import javax.servlet.ServletInputStream;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.epics.archiverappliance.StoragePlugin;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.persistence.MySQLPersistence;
import org.epics.archiverappliance.config.persistence.SQLitePersistenceTest;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.etl.common.PBThreeTierETLPVLookup;
import org.epics.archiverappliance.mgmt.MgmtRuntimeState;
import org.epics.archiverappliance.mgmt.bpl.AbortArchiveRequest;
import org.epics.archiverappliance.mgmt.bpl.AbortArchiveRequestForAppliance;
import org.epics.archiverappliance.mgmt.bpl.AddAliasAction;
import org.epics.archiverappliance.mgmt.bpl.AppendAndAliasPV;
import org.epics.archiverappliance.mgmt.bpl.ArchivePVAction;
import org.epics.archiverappliance.mgmt.bpl.BulkPauseResumeUtils;
import org.epics.archiverappliance.mgmt.bpl.ChangeArchivalParamsAction;
import org.epics.archiverappliance.mgmt.bpl.ChangeTypeForPV;
import org.epics.archiverappliance.mgmt.bpl.DeletePV;
import org.epics.archiverappliance.mgmt.bpl.ImportConfigForAppliance;
import org.epics.archiverappliance.mgmt.bpl.ModifyMetaFieldsAction;
import org.epics.archiverappliance.mgmt.bpl.ModifyStoreURLForPV;
import org.epics.archiverappliance.mgmt.bpl.PauseArchivingPV;
import org.epics.archiverappliance.mgmt.bpl.PutPVTypeInfo;
import org.epics.archiverappliance.mgmt.bpl.RemoveAliasAction;
import org.epics.archiverappliance.mgmt.bpl.RenamePVAction;
import org.epics.archiverappliance.mgmt.bpl.RestartArchiveWorkflowThreadForAppliance;
import org.epics.archiverappliance.mgmt.bpl.ResumeArchivingPV;
import org.epics.archiverappliance.mgmt.bpl.SkipAliasCheckAction;
import org.epics.archiverappliance.mgmt.bpl.reports.MgmtMetrics;
import org.epics.archiverappliance.mgmt.policy.PolicyConfig.SamplingMethod;
import org.epics.archiverappliance.retrieval.RemotableEventStreamDesc;
import org.epics.archiverappliance.utils.simulation.SimulationEvent;
import org.epics.archiverappliance.utils.ui.JSONEncoder;
import org.json.simple.JSONObject;
import org.json.simple.parser.JSONParser;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.api.io.TempDir;

/**
 * The shipped configuration service of mgmt with its map on a real Hazelcast member and its database in a real SQLite file.
 * A second connection that holds the write lock of the file keeps the changes out of the database. The engine and the ETL
 * are a loopback HTTP server that answers ok; it serves the calls that mgmt makes to itself with the shipped actions, and the
 * stored samples from the files of the store.
 */
public class UnwrittenConfigurationTest {
    private static final Duration LONG = Duration.ofSeconds(30);
    private static final String UNSAVED = "not in the configuration database";
    private static HazelcastInstance hazelcast;

    @TempDir
    Path stores;

    private final ExecutorService threads = Executors.newCachedThreadPool();
    private IMap<String, PVTypeInfo> map;
    private Service service;
    private MySQLPersistence database;
    private HttpServer components;

    /** The configuration service of the tests with the map, the listeners, the writer and the database of mgmt. */
    private static final class Service extends ConfigServiceForTests {
        private Service(IMap<String, PVTypeInfo> map, ConfigPersistence database, String address) throws Exception {
            super(-1);
            myApplianceInfo = new ApplianceInfo(TESTAPPLIANCE0, address + "/mgmt", address + "/engine",
                    address + "/retrieval", address + "/etl", "127.0.0.1:1", address);
            appliances.put(TESTAPPLIANCE0, myApplianceInfo);
            appliancesConfigLoaded.put(TESTAPPLIANCE0, true);
            typeInfos = map;
            persistanceLayer = database;
            startChangeWriter();
            @SuppressWarnings({"unchecked", "rawtypes"})
            IMap<Object, Object> untyped = (IMap) map;
            listenToTypeInfos(untyped);
        }

        /** No ETL runs in mgmt; the superclass would give one to each PV. */
        @Override
        public PBThreeTierETLPVLookup getETLLookup() {
            return null;
        }
    }

    @BeforeAll
    static void startOnce() throws Exception {
        SQLitePersistenceTest.setupDatabase();
        Config config = new Config("UnwrittenConfigurationTest");
        config.getNetworkConfig().getJoin().getMulticastConfig().setEnabled(false);
        config.getNetworkConfig().getJoin().getAutoDetectionConfig().setEnabled(false);
        config.getNetworkConfig().getInterfaces().setEnabled(true).addInterface("127.0.0.1");
        hazelcast = Hazelcast.newHazelcastInstance(config);
    }

    @AfterAll
    static void stopOnce() throws Exception {
        hazelcast.shutdown();
        SQLitePersistenceTest.teardown();
    }

    @BeforeEach
    void start() throws Exception {
        components = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        components.setExecutor(threads);
        components.createContext("/", this::serve);
        components.start();
        database = new MySQLPersistence();
        map = hazelcast.getMap("typeinfo-" + System.nanoTime());
        service = new Service(map, database, "http://127.0.0.1:" + components.getAddress().getPort());
    }

    @AfterEach
    void stop() throws Exception {
        components.stop(0);
        threads.shutdownNow();
        service.shutdownNow();
        for (String pv : database.getTypeInfoKeys()) database.deleteTypeInfo(pv);
        for (String pv : database.getArchivePVRequestsKeys()) database.removeArchivePVRequest(pv);
        for (String alias : database.getAliasNamesToRealNamesKeys()) database.removeAliasName(alias, "");
        map.destroy();
    }

    /** Answers a call of mgmt; the database is locked while a rename through this server runs. */
    private void serve(HttpExchange exchange) throws IOException {
        Map<String, String[]> parameters = new HashMap<>();
        String query = exchange.getRequestURI().getRawQuery();
        for (String pair : query == null ? new String[0] : query.split("&")) {
            String[] parts = pair.split("=", 2);
            parameters.put(parts[0], new String[] {URLDecoder.decode(parts[1], StandardCharsets.UTF_8)});
        }
        String path = exchange.getRequestURI().getPath();
        byte[] body;
        int status = 200;
        try {
            switch (path) {
                case "/mgmt/deletePV" -> body = utf8(answer(new DeletePV(), parameters, null));
                case "/mgmt/addAlias" -> body = utf8(answer(new AddAliasAction(), parameters, null));
                case "/mgmt/abortArchivingPVForThisAppliance" -> body = utf8(answer(new AbortArchiveRequestForAppliance(), parameters, null));
                case "/mgmt/renamePV" -> {
                    try (Connection lock = lockDatabase()) {
                        body = utf8(answer(new RenamePVAction(), parameters, null));
                    }
                }
                case "/retrieval/data/getData.raw" -> {
                    Path file = stores.resolve(parameters.get("pv")[0].replace(':', '/') + ":" + TimeUtils.getCurrentYear() + ".pb");
                    body = Files.exists(file) ? Files.readAllBytes(file) : new byte[0];
                    if (body.length == 0) status = 404;
                }
                case "/engine/pauseArchivingPV", "/engine/resumeArchivingPV", "/etl/pauseArchivingPV" -> {
                    String posted = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                    String names = parameters.containsKey("pv") ? parameters.get("pv")[0] : URLDecoder.decode(posted.substring("pv=".length()), StandardCharsets.UTF_8);
                    String fails = path.startsWith("/engine") ? "TEST:engine-fails" : "TEST:etl-fails";
                    List<String> rows = new LinkedList<>();
                    for (String name : names.split(",")) {
                        rows.add("{\"pvName\":\"" + name + "\",\"status\":\"" + (name.startsWith(fails) ? "failed" : "ok") + "\"}");
                    }
                    body = utf8("[" + String.join(",", rows) + "]");
                }
                default -> body = utf8("{\"status\":\"ok\"}");
            }
        } catch (Exception ex) {
            body = utf8(ex);
            status = 500;
        }
        exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
        if (body.length > 0) exchange.getResponseBody().write(body);
        exchange.close();
    }

    private static byte[] utf8(Object text) {
        return text.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String store() {
        return "pb://localhost?name=LTS&rootFolder=" + stores + "&partitionGranularity=PARTITION_YEAR";
    }

    private PVTypeInfo typeInfo(String pv, boolean paused) {
        PVTypeInfo info = new PVTypeInfo(pv, ArchDBRTypes.DBR_SCALAR_DOUBLE, true, 1);
        info.setApplianceIdentity(ConfigServiceForTests.TESTAPPLIANCE0);
        info.setDataStores(new String[] {store()});
        info.setSamplingMethod(SamplingMethod.MONITOR);
        info.setSamplingPeriod(1);
        info.setCreationTime(TimeUtils.now());
        info.setPaused(paused);
        return info;
    }

    private void archive(String pv, boolean paused) throws Exception {
        service.updateTypeInfoForPV(pv, typeInfo(pv, paused));
        service.registerPVToAppliance(pv, service.getMyApplianceInfo());
        assertWritten(pv);
    }

    /** Requests the archiving of a PV as archivePV does; the request waits, because the test runs no workflow. */
    private void request(String pv) throws Exception {
        service.addToArchiveRequests(pv, new UserSpecifiedSamplingParams());
        service.getMgmtRuntimeState().startPVWorkflow(pv);
        assertWritten(pv);
    }

    private void assertWritten(String... names) {
        assertEquals(List.of(), service.awaitConfigurationWritten(List.of(names), LONG));
    }

    private static void await(BooleanSupplier condition) throws Exception {
        long deadline = System.nanoTime() + LONG.toNanos();
        while (!condition.getAsBoolean() && System.nanoTime() < deadline) Thread.sleep(50);
        assertTrue(condition.getAsBoolean());
    }

    private static Connection lockDatabase() throws Exception {
        Connection lock = DriverManager.getConnection(SQLitePersistenceTest.jdbcUrl);
        try (Statement statement = lock.createStatement()) {
            statement.execute("BEGIN IMMEDIATE");
        }
        return lock;
    }

    /** The answer of an action as JSON; an answer with an HTTP error is an object with the text as its validation. */
    private JSONObject answer(BPLAction action, Map<String, String[]> parameters, String body) {
        StringWriter written = new StringWriter();
        ClassLoader loader = getClass().getClassLoader();
        HttpServletRequest request = (HttpServletRequest) Proxy.newProxyInstance(loader, new Class<?>[] {HttpServletRequest.class},
                (proxy, method, arguments) -> switch (method.getName()) {
                    case "getMethod" -> "GET";
                    case "getParameter" -> parameters.containsKey(arguments[0]) ? parameters.get(arguments[0])[0] : null;
                    case "getParameterValues" -> parameters.get(arguments[0]);
                    case "getParameterMap" -> parameters;
                    case "getInputStream" -> stream(body);
                    default -> throw new UnsupportedOperationException(method.getName());
                });
        HttpServletResponse response = (HttpServletResponse) Proxy.newProxyInstance(loader, new Class<?>[] {HttpServletResponse.class},
                (proxy, method, arguments) -> switch (method.getName()) {
                    case "getWriter" -> new PrintWriter(written);
                    case "setContentType" -> null;
                    case "sendError" -> {
                        written.write(new JSONObject(Map.of("validation", "HTTP " + List.of(arguments))).toJSONString());
                        yield null;
                    }
                    default -> throw new AssertionError("Unexpected servlet operation: " + method.getName());
                });
        try {
            action.execute(request, response, service);
            return written.toString().isBlank() ? new JSONObject() : (JSONObject) new JSONParser().parse(written.toString());
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static ServletInputStream stream(String body) {
        ByteArrayInputStream bytes = new ByteArrayInputStream(utf8(body));
        return new ServletInputStream() {
            @Override
            public int read() {
                return bytes.read();
            }

            @Override
            public boolean isFinished() {
                return bytes.available() == 0;
            }

            @Override
            public boolean isReady() {
                return true;
            }

            @Override
            public void setReadListener(ReadListener listener) {
                throw new UnsupportedOperationException();
            }
        };
    }

    private JSONObject answer(BPLAction action, String... namesAndValues) {
        Map<String, String[]> parameters = new HashMap<>();
        for (int i = 0; i < namesAndValues.length; i += 2) parameters.put(namesAndValues[i], new String[] {namesAndValues[i + 1]});
        return answer(action, parameters, null);
    }

    private static String encoded(PVTypeInfo typeInfo) throws Exception {
        return JSONEncoder.getEncoder(PVTypeInfo.class).encode(typeInfo).toJSONString();
    }

    @Test
    void theDatabaseEndsWithTheStateOfTheMap() throws Exception {
        archive("TEST:both", false);
        Thread elsewhere = new Thread(() -> {
            for (int i = 1; i < 400; i += 2) map.put("TEST:both", sampledEvery(i));
        });
        elsewhere.start();
        for (int i = 2; i < 400; i += 2) service.updateTypeInfoForPV("TEST:both", sampledEvery(i));
        elsewhere.join();
        try (Connection lock = lockDatabase()) {
            service.updateTypeInfoForPV("TEST:both", sampledEvery(500));
            Thread.sleep(500);
            map.put("TEST:both", sampledEvery(501));
            Thread.sleep(500);
        }
        await(() -> service.getUnwrittenChangeCount() == 0 && 501 == periodInDatabase("TEST:both"));
    }

    private PVTypeInfo sampledEvery(float seconds) {
        PVTypeInfo info = typeInfo("TEST:both", false);
        info.setSamplingPeriod(seconds);
        return info;
    }

    private float periodInDatabase(String pv) {
        try {
            return database.getTypeInfo(pv).getSamplingPeriod();
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }

    /** The map can stop before it sends the event of a change; the event thread is held here. */
    @Test
    void anOwnChangeIsWrittenWithoutItsEvent() throws Exception {
        archive("TEST:own", false);
        CountDownLatch held = new CountDownLatch(1);
        CountDownLatch goOn = new CountDownLatch(1);
        map.addEntryListener((EntryUpdatedListener<String, PVTypeInfo>) event -> {
            held.countDown();
            try {
                goOn.await();
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
        }, "TEST:own", false);
        map.put("TEST:own", typeInfo("TEST:own", false));
        held.await();
        service.updateTypeInfoForPV("TEST:own", typeInfo("TEST:own", true));
        assertWritten("TEST:own");
        assertTrue(database.getTypeInfo("TEST:own").isPaused());
        service.removePVFromCluster("TEST:own");
        assertWritten("TEST:own");
        assertNull(database.getTypeInfo("TEST:own"));
        goOn.countDown();
    }

    @Test
    void aChangeMadeElsewhereIsWritten() throws Exception {
        archive("TEST:elsewhere", false);
        map.put("TEST:elsewhere", typeInfo("TEST:elsewhere", true));
        long deadline = System.nanoTime() + LONG.toNanos();
        while (!database.getTypeInfo("TEST:elsewhere").isPaused() && System.nanoTime() < deadline) Thread.sleep(50);
        assertTrue(database.getTypeInfo("TEST:elsewhere").isPaused());
        map.remove("TEST:elsewhere");
        while (database.getTypeInfo("TEST:elsewhere") != null && System.nanoTime() < deadline) Thread.sleep(50);
        assertNull(database.getTypeInfo("TEST:elsewhere"));
    }

    @Test
    void aRemovedPVIsNotFoundInTheDatabaseThatStillHoldsIt() throws Exception {
        archive("TEST:removed", true);
        // The event of the archived PV is written before the database is locked, so that one change waits afterwards.
        Thread.sleep(500);
        await(() -> service.getUnwrittenChangeCount() == 0);
        try (Connection lock = lockDatabase()) {
            service.removePVFromCluster("TEST:removed");
            assertEquals(List.of("TEST:removed"), service.awaitConfigurationWritten(List.of("TEST:removed"), Duration.ZERO));
            assertNull(service.getApplianceForPV("TEST:removed"));
            assertEquals("1", new MgmtMetrics().metrics(service).get("unsavedChanges"));
        }
        assertWritten("TEST:removed");
        assertNull(database.getTypeInfo("TEST:removed"));
        await(() -> "0".equals(new MgmtMetrics().metrics(service).get("unsavedChanges")));
    }

    @Test
    void requestsAnswerOkOnlyWhenTheirChangeIsInTheDatabase() throws Exception {
        for (String running : List.of("pause", "period", "field", "bulk1", "bulk2", "running")) archive("TEST:" + running, false);
        for (String paused : List.of("resume", "delete", "rename", "period:paused", "store", "meta", "type", "put", "real", "gone", "store:alias", "store:field")) {
            archive("TEST:" + paused, true);
        }
        for (String request : List.of("abort", "skip", "delete")) request("TEST:" + request);
        PVTypeInfo withField = typeInfo("TEST:store:field", true);
        withField.setArchiveFields(new String[] {"HIHI"});
        service.updateTypeInfoForPV("TEST:store:field", withField);
        assertWritten("TEST:store:field");
        service.addAlias("TEST:delete:alias", "TEST:delete");
        service.addAlias("TEST:real:old", "TEST:real");
        service.addAlias("TEST:bulk1:alias", "TEST:bulk1");
        service.addAlias("TEST:other", "TEST:store:alias");
        assertWritten("TEST:delete:alias", "TEST:real:old", "TEST:bulk1:alias", "TEST:other");
        PVTypeInfo put = typeInfo("TEST:put", true);
        put.setSamplingPeriod(7);

        Map<String, CompletableFuture<JSONObject>> answers = new LinkedHashMap<>();
        CompletableFuture<List<HashMap<String, String>>> bulk;
        CompletableFuture<JSONObject> refusedAndGone;
        CompletableFuture<JSONObject> field;
        try (Connection lock = lockDatabase()) {
            Map<String, BPLAction> single = Map.of("pause", new PauseArchivingPV(), "resume", new ResumeArchivingPV(),
                    "delete", new DeletePV(), "abort", new AbortArchiveRequest(), "skip", new SkipAliasCheckAction());
            single.forEach((pv, action) -> answers.put(pv, given(() -> answer(action, "pv", "TEST:" + pv))));
            answers.put("rename", given(() -> answer(new RenamePVAction(), "pv", "TEST:rename", "newname", "TEST:renamed")));
            for (String pv : List.of("period", "period:paused")) {
                answers.put(pv, given(() -> answer(new ChangeArchivalParamsAction(), "pv", "TEST:" + pv, "samplingperiod", "5")));
            }
            Map.of("store", "TEST:store", "store:alias", "TEST:other", "store:field", "TEST:store:field.HIHI").forEach((name, pv) -> answers.put(name,
                    given(() -> answer(new ModifyStoreURLForPV(), "pv", pv, "storage", "LTS", "plugin_url", store() + "&hold=2&gather=1"))));
            answers.put("meta", given(() -> answer(new ModifyMetaFieldsAction(), "pv", "TEST:meta", "command", "add,HIHI")));
            answers.put("type", given(() -> answer(new ChangeTypeForPV(), "pv", "TEST:type", "newtype", "DBR_SCALAR_INT")));
            answers.put("add an alias", given(() -> answer(new AddAliasAction(), "pv", "TEST:real", "aliasname", "TEST:real:new")));
            answers.put("remove an alias", given(() -> answer(new RemoveAliasAction(), "pv", "TEST:real", "aliasname", "TEST:real:old")));
            answers.put("import", given(() -> answer(new ImportConfigForAppliance(), Map.of(), "[" + encoded(typeInfo("TEST:import", true)) + "]")));
            answers.put("put", given(() -> answer(new PutPVTypeInfo(),
                    Map.of("pv", new String[] {"TEST:put"}, "override", new String[] {"true"}), encoded(put))));
            field = given(this::archiveAFieldAndAnAlias);
            refusedAndGone = given(() -> answer(new DeletePV(), "pv", "TEST:running,TEST:gone"));
            bulk = CompletableFuture.supplyAsync(this::pauseTogether, threads);

            Map<String, JSONObject> given = new LinkedHashMap<>();
            for (String name : answers.keySet()) given.put(name, answers.get(name).get(2, TimeUnit.MINUTES));
            given.put("field", field.get(2, TimeUnit.MINUTES));
            assertAll(given.entrySet().stream().<Executable>map(entry -> () -> {
                String text = entry.getKey() + " answered " + entry.getValue();
                assertFalse("ok".equals(entry.getValue().get("status")), text);
                assertTrue(String.valueOf(entry.getValue().get("validation")).contains(UNSAVED), text);
                if (!entry.getKey().equals("put")) assertEquals("no", entry.getValue().get("saved"), text);
            }));

            JSONObject two = refusedAndGone.get(2, TimeUnit.MINUTES);
            String reasons = (String) two.get("validation");
            assertTrue(reasons.contains("TEST:running if it is not paused") && reasons.contains("TEST:gone is in effect"), two.toString());
            assertFalse(two.containsKey("status") || two.containsKey("saved"), two.toString());

            List<HashMap<String, String>> together = bulk.get(2, TimeUnit.MINUTES);
            assertEquals(3, together.size());
            for (Map<String, String> row : together) assertNull(row.get("status"), together.toString());
            for (Map<String, String> row : together.subList(0, 2)) {
                assertTrue(row.get("validation").startsWith("The change of " + row.get("pvName") + " is in effect"), together.toString());
            }
        }
        await(() -> service.getUnwrittenChangeCount() == 0);
        assertTrue(database.getTypeInfo("TEST:bulk1").isPaused() && database.getTypeInfo("TEST:bulk2").isPaused());
        assertTrue(database.getTypeInfo("TEST:pause").isPaused());
        assertFalse(database.getTypeInfo("TEST:resume").isPaused());
        assertNull(database.getTypeInfo("TEST:delete"));
        assertNull(database.getTypeInfo("TEST:gone"));
        assertEquals(5, periodInDatabase("TEST:period"));
        assertEquals(5, periodInDatabase("TEST:period:paused"));
        assertEquals(7, periodInDatabase("TEST:put"));
        for (String pv : List.of("TEST:store", "TEST:store:alias", "TEST:store:field")) {
            assertTrue(database.getTypeInfo(pv).getDataStores()[0].endsWith("&hold=2&gather=1"), pv);
        }
        assertFalse(database.getTypeInfoKeys().contains("TEST:other"), "a PV has one row, under its own name");
        assertEquals("HIHI", database.getTypeInfo("TEST:meta").obtainArchiveFieldsAsString());
        assertEquals(ArchDBRTypes.DBR_SCALAR_INT, database.getTypeInfo("TEST:type").getDBRType());
        assertTrue(database.getTypeInfoKeys().containsAll(List.of("TEST:renamed", "TEST:import")));
        assertEquals(List.of("TEST:skip"), database.getArchivePVRequestsKeys());
        assertTrue(database.getArchivePVRequest("TEST:skip").isSkipAliasCheck());
        assertEquals(List.of("TEST:bulk1:alias", "TEST:field:alias", "TEST:other", "TEST:real:new"),
                database.getAliasNamesToRealNamesKeys().stream().sorted().toList());
        JSONObject resumed = answer(new ResumeArchivingPV(), "pv", "TEST:pause");
        assertEquals("ok", resumed.get("status"), resumed.toString());
        assertFalse(resumed.containsKey("saved"), resumed.toString());
        assertFalse(database.getTypeInfo("TEST:pause").isPaused());
    }

    /** What the reason of a change that a component did not confirm says of a change that is not in the database. */
    private static final String NOT_SAVED = "is not in the configuration database";

    /** The engine does not pause or resume the PVs of this case, and says so. */
    @Test
    void aChangeThatTheEngineDidNotMakeIsNotAnsweredAsInEffect() throws Exception {
        archive("TEST:engine-fails:pause", false);
        archive("TEST:engine-fails:resume", true);
        try (Connection lock = lockDatabase()) {
            for (JSONObject given : List.of(answer(new PauseArchivingPV(), "pv", "TEST:engine-fails:pause"),
                    answer(new ResumeArchivingPV(), "pv", "TEST:engine-fails:resume"))) {
                assertFalse(given.containsKey("status") || given.containsKey("saved"), given.toString());
                assertEquals("failed", given.get("engine_status"), given.toString());
                assertTrue(((String) given.get("desc")).contains("did not return a valid status"), given.toString());
                assertTrue(((String) given.get("desc")).contains(NOT_SAVED), "the reason says that the change is not saved: " + given);
            }
        }
    }

    @Test
    void eachPVOfACallIsAnsweredAsTheEngineAndETLMadeItsChange() throws Exception {
        answersOfSeveralPVs(false);
    }

    @Test
    void eachPVOfACallIsAnsweredAsTheEngineAndETLMadeItsChangeWhileTheDatabaseIsHeld() throws Exception {
        answersOfSeveralPVs(true);
    }

    /** One call pauses three PVs and another resumes two; the engine fails for the first PV of each, and ETL for the second of the pause. */
    private void answersOfSeveralPVs(boolean held) throws Exception {
        List<String> pause = List.of("TEST:engine-fails:several:pause", "TEST:etl-fails:several:pause", "TEST:several:pause");
        List<String> resume = List.of("TEST:engine-fails:several:resume", "TEST:several:resume");
        for (String pv : pause) archive(pv, false);
        for (String pv : resume) archive(pv, true);
        List<HashMap<String, String>> paused;
        List<HashMap<String, String>> resumed;
        try (Connection lock = held ? lockDatabase() : null) {
            CompletableFuture<List<HashMap<String, String>>> pausing = CompletableFuture.supplyAsync(() -> together(pause, true), threads);
            CompletableFuture<List<HashMap<String, String>>> resuming = CompletableFuture.supplyAsync(() -> together(resume, false), threads);
            paused = pausing.get(2, TimeUnit.MINUTES);
            resumed = resuming.get(2, TimeUnit.MINUTES);
        }
        assertNotMade(paused.get(0), "engine_status");
        assertNotMade(paused.get(1), "etl_status");
        assertNotMade(resumed.get(0), "engine_status");
        for (HashMap<String, String> refused : List.of(paused.get(0), paused.get(1), resumed.get(0))) {
            assertEquals(held, refused.get("desc").contains(NOT_SAVED), "the reason says whether the change is saved: " + refused);
        }
        for (HashMap<String, String> made : List.of(paused.get(2), resumed.get(1))) {
            assertEquals(held ? null : "ok", made.get("status"), "the PV whose change was made: " + made);
            assertEquals(held ? "no" : null, made.get("saved"), "the PV whose change was made: " + made);
        }
    }

    private List<HashMap<String, String>> together(List<String> pvs, boolean pause) {
        try {
            return BulkPauseResumeUtils.pauseResumeByAppliance(new LinkedList<>(pvs), service, pause);
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }

    /** The row of a PV whose change a component refused: the refusal reached the row, and the row does not say that the change was made. */
    private static void assertNotMade(HashMap<String, String> row, String component) {
        assertEquals("failed", row.get(component), "the refusal of the component is in the row: " + row);
        assertFalse(row.containsKey("status") || row.containsKey("saved"), "the row does not say that the change was made: " + row);
        assertTrue(String.valueOf(row.get("desc")).contains("did not return a valid status"), "the row gives the reason: " + row);
    }

    /** With a free database the configuration of a refused change is saved, so its reason says nothing of the database. */
    @Test
    void theReasonOfARefusedChangeThatIsSavedSaysNothingOfTheDatabase() throws Exception {
        archive("TEST:engine-fails:saved:pause", false);
        archive("TEST:engine-fails:saved:resume", true);
        for (JSONObject given : List.of(answer(new PauseArchivingPV(), "pv", "TEST:engine-fails:saved:pause"),
                answer(new ResumeArchivingPV(), "pv", "TEST:engine-fails:saved:resume"))) {
            assertFalse(given.containsKey("status") || given.containsKey("saved"), given.toString());
            assertFalse(((String) given.get("desc")).contains(NOT_SAVED), given.toString());
        }
    }

    @Test
    void theRestartOfTheArchiveRequestsWaitsForTheDatabase() throws Exception {
        service.getMgmtRuntimeState().componentStartedUp(ConfigService.WAR_FILE.ENGINE);
        service.getMgmtRuntimeState().componentStartedUp(ConfigService.WAR_FILE.ETL);
        service.getMgmtRuntimeState().componentStartedUp(ConfigService.WAR_FILE.RETRIEVAL);
        request("TEST:pending");
        CompletableFuture<JSONObject> given;
        try (Connection lock = lockDatabase()) {
            given = given(() -> answer(new RestartArchiveWorkflowThreadForAppliance()));
            Thread.sleep(2000);
            assertFalse(given.isDone());
        }
        assertEquals("ok", given.get(1, TimeUnit.MINUTES).get("status"));
        assertEquals(List.of(), database.getArchivePVRequestsKeys());
    }

    @Test
    void aChangeThatAStopLosesIsAnsweredAsARefusal() throws Exception {
        archive("TEST:lost", false);
        archive("TEST:lost:put", true);
        service.shutdownNow();
        JSONObject pause = answer(new PauseArchivingPV(), "pv", "TEST:lost");
        assertFalse(pause.containsKey("status") || pause.containsKey("saved"), pause.toString());
        assertTrue(((String) pause.get("validation")).startsWith("The change of TEST:lost is lost"), pause.toString());
        JSONObject put = answer(new PutPVTypeInfo(), Map.of("pv", new String[] {"TEST:lost:put"}, "override", new String[] {"true"}),
                encoded(typeInfo("TEST:lost:put", true)));
        assertTrue(((String) put.get("validation")).contains("500") && ((String) put.get("validation")).contains("is lost"), put.toString());
    }

    /** An action whose answer is an object. */
    private interface Call {
        JSONObject run() throws Exception;
    }

    private CompletableFuture<JSONObject> given(Call call) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return call.run();
            } catch (Exception ex) {
                throw new IllegalStateException(ex);
            }
        }, threads);
    }

    private JSONObject archiveAFieldAndAnAlias() throws Exception {
        StringWriter row = new StringWriter();
        ArchivePVAction.archivePV(new PrintWriter(row), "TEST:field.HIHI", false, SamplingMethod.MONITOR, 1, null, null,
                "TEST:field:alias", true, service, List.of("HIHI"));
        return (JSONObject) new JSONParser().parse(row.toString());
    }

    /** Pauses two PVs, one of them named a second time by its alias. */
    private List<HashMap<String, String>> pauseTogether() {
        try {
            return BulkPauseResumeUtils.pauseResumeByAppliance(
                    new LinkedList<>(List.of("TEST:bulk1", "TEST:bulk2", "TEST:bulk1:alias")), service, true);
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }

    @Test
    void aRequestWaitsForADatabaseThatIsFreeInTime() throws Exception {
        archive("TEST:wait", false);
        CompletableFuture<JSONObject> given;
        try (Connection lock = lockDatabase()) {
            given = given(() -> answer(new PauseArchivingPV(), "pv", "TEST:wait"));
            Thread.sleep(5000);
            assertFalse(given.isDone());
        }
        assertEquals("ok", given.get(1, TimeUnit.MINUTES).get("status"));
        assertTrue(database.getTypeInfo("TEST:wait").isPaused());
    }

    @Test
    void aRequestAndAnAliasEndInTheDatabaseAsTheyWereChangedLast() throws Exception {
        UserSpecifiedSamplingParams changed = new UserSpecifiedSamplingParams();
        changed.setSkipAliasCheck(true);
        try (Connection lock = lockDatabase()) {
            service.addToArchiveRequests("TEST:request", new UserSpecifiedSamplingParams());
            service.updateArchiveRequest("TEST:request", changed);
            service.addAlias("TEST:kept", "TEST:request");
            service.addAlias("TEST:taken", "TEST:request");
            service.removeAlias("TEST:taken", "TEST:request");
            assertEquals(3, service.getUnwrittenChangeCount());
        }
        assertWritten("TEST:request", "TEST:kept", "TEST:taken");
        assertTrue(database.getArchivePVRequest("TEST:request").isSkipAliasCheck());
        assertEquals(List.of("TEST:kept"), database.getAliasNamesToRealNamesKeys());
        service.archiveRequestWorkflowCompleted("TEST:request");
        assertWritten("TEST:request");
        assertEquals(List.of(), database.getArchivePVRequestsKeys());
    }

    @Test
    void anAppendGoesOnWhenItsRenameIsNotSavedYet() throws Exception {
        archive("TEST:older", true);
        archive("TEST:newer", true);
        StoragePlugin plugin = StoragePluginURLParser.parseStoragePlugin(store(), service);
        short year = TimeUtils.getCurrentYear();
        ArrayListEventStream samples =
                new ArrayListEventStream(3, new RemotableEventStreamDesc(ArchDBRTypes.DBR_SCALAR_DOUBLE, "TEST:older", year));
        for (int second = 1; second <= 3; second++) {
            samples.add(new SimulationEvent(second, year, ArchDBRTypes.DBR_SCALAR_DOUBLE, new ScalarValue<Double>(1.0 * second)));
        }
        try (BasicContext context = new BasicContext()) {
            plugin.appendData(context, "TEST:older", samples);
        }
        JSONObject given = answer(new AppendAndAliasPV(), "olderpv", "TEST:older", "newerpv", "TEST:newer", "storage", "LTS");
        assertEquals("ok", given.get("status"), given.toString());
        assertEquals("ok", given.get("addAlias"), given.toString());
        assertEquals("TEST:newer", database.getAliasNamesToRealName("TEST:older"));
        await(() -> service.getUnwrittenChangeCount() == 0);
        assertEquals(List.of("TEST:newer"), database.getTypeInfoKeys());
    }

    @Test
    void aStopWritesTheChangeOfTheRunningPassOfTheArchiveRequests() throws Exception {
        archive("TEST:pass", false);
        Field field = MgmtRuntimeState.class.getDeclaredField("archivePVWorkflow");
        field.setAccessible(true);
        CountDownLatch running = new CountDownLatch(1);
        ((ScheduledExecutorService) field.get(service.getMgmtRuntimeState())).submit(() -> {
            running.countDown();
            Thread.sleep(2000);
            service.updateTypeInfoForPV("TEST:pass", typeInfo("TEST:pass", true));
            return null;
        });
        running.await();
        service.shutdownNow();
        assertTrue(database.getTypeInfo("TEST:pass").isPaused());
    }
}
