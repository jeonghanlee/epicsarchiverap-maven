package org.epics.archiverappliance.mgmt.pva;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.mgmt.bpl.reports.DroppedEventsTotals;
import org.epics.pva.data.PVADouble;
import org.epics.pva.data.PVAString;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.nt.PVAAlarm;
import org.epics.pva.data.nt.PVATimeStamp;
import org.epics.pva.server.PVAServer;
import org.epics.pva.server.ServerPV;
import org.json.simple.parser.JSONParser;

/**
 * The status measures of one appliance as PVs of the management PVA server.
 *
 * A PV is named {@code <prefix>:<identity>:<measure>}, with an underscore for every character of the prefix and of the
 * identity that the name of a PV cannot hold (a dot of a host name), and is an {@code epics:nt/NTScalar:1.0} with a
 * double value, an alarm, the time of the reading and a display with its description and unit. {@link #update} reads
 * the reports of the engine, the ETL and the retrieval of the appliance over HTTP, each component within {@link
 * #COMPONENT_LIMIT}, and the process measures of the management itself, and posts every PV. The measures of a
 * component that did not answer, answered something else than its report or has no reading yet keep their value and
 * take the alarm severity INVALID; the measures of the other components are not affected. The PVs of a store exist
 * from the first answer of the ETL that names the store.
 */
public class StatusPVs implements AutoCloseable {
    private static final Logger logger = LogManager.getLogger(StatusPVs.class);

    /** The key of archappl.properties that sets the first part of every name. */
    public static final String PREFIX_KEY = "org.epics.archiverappliance.mgmt.pva.StatusPVs.prefix";

    public static final String DEFAULT_PREFIX = "ArchApp";

    /** A character that the name of a PV of the appliance cannot hold (the name pattern of PVNames). */
    private static final Pattern NOT_OF_A_NAME = Pattern.compile("[^a-zA-Z0-9_\\-+:\\[\\]<>;/,#{}^]");
    /** The seconds between two readings. */
    public static final long PERIOD_SECONDS = 60;
    /** The time one component has for all its reports of one reading. */
    static final Duration COMPONENT_LIMIT = Duration.ofSeconds(5);

    private static final String NT_SCALAR = "epics:nt/NTScalar:1.0";
    private static final String NO_READING = "no reading yet";

    /** A measure of fixed name: its name, its unit and its description. */
    private record Measure(String name, String unit, String description) {}

    /** The engine measures and the name each has in the report getApplianceMetricsForAppliance of the engine. */
    private static final Map<Measure, String> ENGINE_DETAILS = new LinkedHashMap<>();

    /** The totals of dropped samples and the kind each has in getDroppedEventsTotals. */
    private static final Map<Measure, String> DROPPED_KINDS = new LinkedHashMap<>();

    private static final Measure ENGINE_HEAP = heap("engine");
    private static final Measure ETL_HEAP = heap("etl");
    private static final Measure RETRIEVAL_HEAP = heap("retrieval");
    private static final Measure MGMT_HEAP = heap("mgmt");
    private static final Measure HOST_LOAD =
            new Measure("host:loadAverage", "load", "Load average of the host of mgmt over one minute");

    static {
        ENGINE_DETAILS.put(
                new Measure("engine:eventRate", "events/s", "Sample rates of all channels added up"),
                "Event Rate (in events/sec)");
        ENGINE_DETAILS.put(
                new Measure("engine:dataRate", "bytes/s", "Storage rates of all channels added up"),
                "Data Rate (in bytes/sec)");
        ENGINE_DETAILS.put(new Measure("engine:pvCount", "count", "Channels of the engine"), "Total PV count");
        ENGINE_DETAILS.put(
                new Measure("engine:connectedPVCount", "count", "Connected channels of the engine"),
                "Connected PV count");
        ENGINE_DETAILS.put(
                new Measure("engine:disconnectedPVCount", "count", "Disconnected channels of the engine"),
                "Disconnected PV count");
        ENGINE_DETAILS.put(
                new Measure("engine:pausedPVCount", "count", "Paused channels of the engine"), "Paused PV count");
        ENGINE_DETAILS.put(
                new Measure("engine:writeSeconds", "s", "Seconds of the last write of all sample buffers"),
                "Time consumed for writing samplebuffers to STS (in secs)");
        ENGINE_DETAILS.put(
                new Measure("engine:writePeriod", "s", "Seconds between two writes"), "Write period (in secs)");
        DROPPED_KINDS.put(
                new Measure(
                        "engine:droppedTimestamp",
                        "count",
                        "Samples dropped for a wrong time stamp since the engine started"),
                "timestamp");
        DROPPED_KINDS.put(
                new Measure(
                        "engine:droppedBuffer", "count", "Samples dropped by buffer overflow since the engine started"),
                "buffer");
        DROPPED_KINDS.put(
                new Measure(
                        "engine:droppedTypeChange",
                        "count",
                        "Samples dropped after a type change since the engine started"),
                "typeChange");
    }

    private static Measure heap(String component) {
        return new Measure(component + ":heapUsedPercent", "%", "Used share of the maximum heap of " + component);
    }

    /** One published PV with the parts of its structure that a reading changes. */
    private static final class Published {
        final ServerPV pv;
        final PVAStructure data;
        final PVADouble value;
        final PVAAlarm alarm;
        final PVATimeStamp time;

        Published(PVAServer server, String name, Measure measure) {
            value = new PVADouble("value", 0.0);
            alarm = new PVAAlarm(PVAAlarm.AlarmSeverity.INVALID, PVAAlarm.AlarmStatus.UNDEFINED, NO_READING);
            time = new PVATimeStamp(Instant.now());
            PVAStructure display = new PVAStructure(
                    "display",
                    "display_t",
                    new PVAString("description", measure.description()),
                    new PVAString("units", measure.unit()));
            data = new PVAStructure(name, NT_SCALAR, value, alarm, time, display);
            pv = server.createPV(name, data);
        }
    }

    private final PVAServer server;
    private final String namePrefix;
    private final String identity;
    private final String engineURL;
    private final String etlURL;
    private final String retrievalURL;
    private final Callable<Map<String, Object>> ownProcessMetrics;
    private final Callable<Long> pausedForTypeChange;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(COMPONENT_LIMIT).build();
    private final Map<String, Published> published = new LinkedHashMap<>();

    /**
     * @param server the PVA server of the management
     * @param prefix the first part of every name
     * @param identity the identity of the appliance, the second part of every name
     * @param engineURL the BPL URL of the engine of the appliance
     * @param etlURL the BPL URL of its ETL
     * @param retrievalURL the BPL URL of its retrieval
     * @param ownProcessMetrics the process metrics of the management, in the form its report getProcessMetrics has
     * @param pausedForTypeChange the number of PVs of the appliance that the engine paused for a type change
     */
    public StatusPVs(
            PVAServer server,
            String prefix,
            String identity,
            String engineURL,
            String etlURL,
            String retrievalURL,
            Callable<Map<String, Object>> ownProcessMetrics,
            Callable<Long> pausedForTypeChange) {
        this.server = server;
        this.namePrefix = namePart(prefix) + ":" + namePart(identity) + ":";
        this.identity = identity;
        this.engineURL = engineURL;
        this.etlURL = etlURL;
        this.retrievalURL = retrievalURL;
        this.ownProcessMetrics = ownProcessMetrics;
        this.pausedForTypeChange = pausedForTypeChange;
        List<Measure> fixed = new ArrayList<>(ENGINE_DETAILS.keySet());
        fixed.addAll(DROPPED_KINDS.keySet());
        fixed.addAll(List.of(ENGINE_HEAP, ETL_HEAP, RETRIEVAL_HEAP, MGMT_HEAP, HOST_LOAD));
        for (Measure measure : fixed) {
            published.put(measure.name(), new Published(server, namePrefix + measure.name(), measure));
        }
    }

    /** A part of a name, with an underscore for every character that the name of a PV cannot hold. */
    private static String namePart(String part) {
        return NOT_OF_A_NAME.matcher(part).replaceAll("_");
    }

    /** The names of the PVs published so far. */
    public synchronized List<String> names() {
        return published.keySet().stream().map(name -> namePrefix + name).toList();
    }

    /** One reading of every component, and one post of every PV. */
    public synchronized void update() {
        component("engine", List.of("engine:"), this::readEngine);
        component("etl", List.of("etl:", "store:"), this::readEtl);
        component("retrieval", List.of("retrieval:"), this::readRetrieval);
        component("mgmt", List.of("mgmt:", "host:"), this::readManagement);
    }

    /**
     * Posts the values that {@code reading} returns with no alarm, or, when it fails, the PVs whose measure starts
     * with one of {@code owned} with their value kept and the severity INVALID.
     */
    private void component(String name, List<String> owned, Callable<Map<Measure, Double>> reading) {
        Instant now = Instant.now();
        try {
            for (Map.Entry<Measure, Double> entry : reading.call().entrySet()) {
                Measure measure = entry.getKey();
                Published target = published.get(measure.name());
                if (target == null) {
                    target = new Published(server, namePrefix + measure.name(), measure);
                    published.put(measure.name(), target);
                }
                target.value.set(entry.getValue());
                target.alarm.set(PVAAlarm.AlarmSeverity.NO_ALARM, PVAAlarm.AlarmStatus.NO_STATUS, "");
                post(target, now);
            }
        } catch (Exception ex) {
            logger.warn("No status measures of {} for {}: {}", name, identity, ex.toString());
            for (Map.Entry<String, Published> entry : published.entrySet()) {
                if (owned.stream().anyMatch(entry.getKey()::startsWith)) {
                    entry.getValue()
                            .alarm
                            .set(PVAAlarm.AlarmSeverity.INVALID, PVAAlarm.AlarmStatus.DRIVER, name + " gave no reading");
                    post(entry.getValue(), now);
                }
            }
        }
    }

    private void post(Published target, Instant now) {
        target.time.set(now);
        try {
            target.pv.update(target.data);
        } catch (Exception ex) {
            logger.error("Cannot post " + target.pv.getName(), ex);
        }
    }

    private Map<Measure, Double> readEngine() throws Exception {
        Instant deadline = Instant.now().plus(COMPONENT_LIMIT);
        Map<Measure, Double> values = new LinkedHashMap<>();
        Map<String, String> details = new LinkedHashMap<>();
        for (Object row : (List<?>) fetch(engineURL + "/getApplianceMetricsForAppliance?appliance=" + encoded(), deadline)) {
            Map<?, ?> detail = (Map<?, ?>) row;
            details.put(String.valueOf(detail.get("name")), String.valueOf(detail.get("value")));
        }
        for (Map.Entry<Measure, String> entry : ENGINE_DETAILS.entrySet()) {
            values.put(entry.getKey(), number(details.get(entry.getValue())));
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> engineTotals = (Map<String, Object>) fetch(engineURL + "/getDroppedEventsTotals", deadline);
        Map<String, Object> totals = DroppedEventsTotals.forAppliance(identity, engineTotals, pausedForTypeChange.call());
        for (Map.Entry<Measure, String> entry : DROPPED_KINDS.entrySet()) {
            values.put(entry.getKey(), number(((Map<?, ?>) totals.get(entry.getValue())).get("events")));
        }
        values.put(ENGINE_HEAP, lastProcessMetric(fetch(engineURL + "/getProcessMetrics", deadline), "ENGINE", "heapUsedPercent"));
        return values;
    }

    private Map<Measure, Double> readEtl() throws Exception {
        Instant deadline = Instant.now().plus(COMPONENT_LIMIT);
        Map<Measure, Double> values = new LinkedHashMap<>();
        for (Object row : (List<?>) fetch(etlURL + "/getStorageMetricsForAppliance?appliance=" + encoded(), deadline)) {
            Map<?, ?> store = (Map<?, ?>) row;
            String name = String.valueOf(store.get("identity"));
            values.put(
                    new Measure("store:" + name + ":totalSpace", "bytes", "Size of the file system of the store " + name),
                    number(store.get("totalSpace")));
            values.put(
                    new Measure(
                            "store:" + name + ":availableSpace",
                            "bytes",
                            "Usable space of the file system of the store " + name),
                    number(store.get("availableSpace")));
        }
        values.put(ETL_HEAP, lastProcessMetric(fetch(etlURL + "/getProcessMetrics", deadline), "ETL", "heapUsedPercent"));
        return values;
    }

    private Map<Measure, Double> readRetrieval() throws Exception {
        Instant deadline = Instant.now().plus(COMPONENT_LIMIT);
        return Map.of(
                RETRIEVAL_HEAP,
                lastProcessMetric(fetch(retrievalURL + "/getProcessMetrics", deadline), "RETRIEVAL", "heapUsedPercent"));
    }

    private Map<Measure, Double> readManagement() throws Exception {
        Map<String, Object> metrics = ownProcessMetrics.call();
        Map<Measure, Double> values = new LinkedHashMap<>();
        values.put(MGMT_HEAP, lastProcessMetric(metrics, "MGMT", "heapUsedPercent"));
        values.put(HOST_LOAD, lastProcessMetric(metrics, "MGMT", "systemLoadAverage"));
        return values;
    }

    private String encoded() {
        return URLEncoder.encode(identity, StandardCharsets.UTF_8);
    }

    /** The JSON value that a URL answers with HTTP 200 before the deadline. */
    private Object fetch(String url, Instant deadline) throws Exception {
        long millis = Duration.between(Instant.now(), deadline).toMillis();
        if (millis <= 0) throw new IllegalStateException("the time limit ended before " + url);
        CompletableFuture<HttpResponse<String>> answer =
                http.sendAsync(HttpRequest.newBuilder(URI.create(url)).GET().build(), HttpResponse.BodyHandlers.ofString());
        try {
            HttpResponse<String> response = answer.get(millis, TimeUnit.MILLISECONDS);
            if (response.statusCode() != 200) {
                throw new IllegalStateException(url + " answered HTTP " + response.statusCode());
            }
            return new JSONParser().parse(response.body());
        } finally {
            answer.cancel(true);
        }
    }

    /** The field of the last reading in the process metrics of a component, as its report getProcessMetrics has them. */
    private static double lastProcessMetric(Object report, String component, String field) {
        List<?> readings = (List<?>) ((Map<?, ?>) report).get(component + "_metrics");
        if (readings == null || readings.isEmpty()) throw new IllegalStateException(NO_READING + " of " + component);
        return number(((Map<?, ?>) readings.get(readings.size() - 1)).get(field));
    }

    /** A number that a report wrote as text, possibly with separators of thousands. */
    private static double number(Object text) {
        if (text == null) throw new IllegalStateException("a measure is missing in the report");
        double value = Double.parseDouble(String.valueOf(text).replace(",", ""));
        if (!Double.isFinite(value)) throw new IllegalStateException("a measure is not a finite number: " + text);
        return value;
    }

    @Override
    public synchronized void close() {
        for (Published target : published.values()) {
            target.pv.close();
        }
        published.clear();
    }
}
