package org.epics.archiverappliance.retrieval;

import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;
import org.apache.logging.log4j.Level;
import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.CapturedLog;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.data.SampleValue;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.etl.common.ETLJob;
import org.epics.archiverappliance.etl.common.ETLMetricsForLifetime;
import org.epics.archiverappliance.etl.common.ETLPVLookupItems;
import org.epics.archiverappliance.etl.common.OutOfSpaceHandling;
import org.epics.archiverappliance.retrieval.postprocessors.PostProcessors;
import org.epics.archiverappliance.retrieval.pva.PvaGetPVData;
import org.epics.archiverappliance.utils.simulation.SimulationEvent;
import org.epics.pva.data.PVAAnyArray;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.PVAStructureArray;
import org.epics.pva.data.PVAny;
import org.epics.pva.data.nt.PVAURI;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.FileSystem;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.fail;

/**
 * Retrieval with an operator over a store whose URL carries pp entries. The shipped ETLJob writes the store, and the
 * real retrieval servlet (getData.json) and the real PVAccess action answer; only the HTTP transport and the PVAccess
 * transport are substituted. The answer of every operator has to equal the answer of a control PV that holds the same
 * samples in a store without pp, with and without the cached files that an earlier ETL wrote for the pp entries.
 * The PV names do not carry the unit test prefix, so that retrieval reads the data stores of their type information.
 * <p>
 * The data is 1 Hz over the first three hourly partitions of 2011. The value is the second in the year, except for
 * one sample in the middle of each hour that is 1,000,000 higher, which the flyer operators tell from the others,
 * and a stretch around the boundary of the second and third hour that keeps one value, which an operator that
 * drops unchanged values meets across a partition boundary. The sample at the first second of the second hour is
 * left out, so that a range from that second starts without a sample and the last sample before it, which lies in
 * the partition before, is part of the answer.
 * <p>
 * The folders under {@link #OLD_FILES} hold the cached files that ETL wrote for the pp entries before it stopped
 * writing them, for the scalar PV and for the waveform PV. They were written by the ETL of commit 52bbaede with
 * <code>./mvnw -o test -Dtest=RetrievalCachedPostProcessorTest#writeTheCachedFilesOfTheEarlierETL
 * -DargLine=-Darchappl.test.ppcache.writeOldFiles=true</code>; SHA256SUMS beside them holds their hashes.
 */
class RetrievalCachedPostProcessorTest {
    private static final String PV = "PPCache:counter";
    private static final String CONTROL = "PPCache:control";
    private static final String WAVE = "PPCache:wave";
    private static final String WAVE_CONTROL = "PPCache:waveControl";
    private static final short YEAR = 2011;
    private static final int HOUR = 3600;
    private static final double FLYER = 1_000_000;
    private static final Path OLD_FILES =
            Path.of("src/test/org/epics/archiverappliance/retrieval/postprocessor/data/ppcache");

    /** Operators without a consolidated event stream and the extension of the files that an earlier ETL wrote. */
    private static final String[][] PLAIN = {
        {"firstSample_3600", "firstSample_3600"},
        {"deadBand", "deadBand"},
        {"flyers_3600_3", "flyers_3600_3.0"},
        {"ignoreflyers_3600_3", "ignoreflyers_3600_3.0"},
    };
    /** Operators with a consolidated event stream and the extension of the files that an earlier ETL wrote. */
    private static final String[][] CONSOLIDATED = {
        {"mean_3600", "mean_3600"},
        {"min_3600", "min_3600"},
        {"max_3600", "max_3600"},
        {"std_3600", "std_3600"},
        {"count_3600", "count_3600"},
        {"median_3600", "median_3600"},
        {"mean_900", "mean"},
        {"optimized_100", "optimized_100"},
    };
    /** One user argument for each other entry of the operator registry; each has a consolidated event stream. */
    private static final String[] OTHERS = {
        "jitter_3600", "linear_3600", "loess_3600", "variance_3600", "popvariance_3600", "rms_3600",
        "kurtosis_3600", "skewness_3600", "firstFill_3600", "lastFill_3600", "lastSample_3600", "ncount", "nth_10",
        "stats_3600", "optimLastSample_100", "caplotbinning_3600", "errorbar_3600",
    };
    private static final String[][] WAVE_OPERATORS = {{"firstSample_3600", "firstSample_3600"}, {"mean_3600", "mean_3600"}};

    /** The start and the end of each range, in seconds from the start of the year. */
    private static final int[] R1 = {0, 2 * HOUR - 1};
    private static final int[] R2 = {HOUR + HOUR / 2, 3 * HOUR - 1};
    private static final int[] R3 = {HOUR, 3 * HOUR - 1};
    private static final int[][] RANGES = {R1, R2, R3};

    @TempDir
    Path root;

    private ConfigServiceForTests config;
    private DataRetrievalServlet servlet;

    @BeforeEach
    void setup() throws Exception {
        config = new ConfigServiceForTests(-1);
        config.getETLLookup().manualControlForUnitTests();
        servlet = ServletTransportFixture.initServlet(config);
    }

    @AfterEach
    void cleanup() {
        config.shutdownNow();
    }

    private static Instant at(long seconds) {
        return TimeUtils.getStartOfYear(YEAR).plusSeconds(seconds);
    }

    private static double valueAt(int second) {
        if (second >= 2 * HOUR - 100 && second <= 2 * HOUR + 100) return 2 * HOUR - 100;
        return second % HOUR == HOUR / 2 ? second + FLYER : second;
    }

    private static String[][] operators(String[][]... groups) {
        List<String[]> all = new ArrayList<>();
        for (String[][] group : groups) all.addAll(List.of(group));
        return all.toArray(String[][]::new);
    }

    private static String[][] allOperators() {
        String[][] others = Stream.of(OTHERS).map(name -> new String[] {name, ""}).toArray(String[][]::new);
        return operators(PLAIN, CONSOLIDATED, others);
    }

    /** A PV with its samples in a store that ETL filled, and its control PV with the same samples and no pp. */
    private final class Stores {
        final String name;
        final String pv;
        final String control;
        final ArchDBRTypes type;
        final String storeUrl;
        final boolean zip;
        final String filePrefix;

        Stores(String name, String pv, String control, ArchDBRTypes type, String[][] ppOperators, boolean zip)
                throws Exception {
            this.name = name;
            this.pv = pv;
            this.control = control;
            this.type = type;
            this.zip = zip;
            this.filePrefix = pv.substring(pv.indexOf(':') + 1) + ":";
            StringBuilder options = new StringBuilder();
            for (String[] operator : ppOperators) {
                assertNotNull(PostProcessors.findPostProcessor(operator[0]), "the registry knows " + operator[0]);
                options.append("&pp=").append(operator[0]);
            }
            if (zip) options.append("&compress=ZIP_PER_PV");
            this.storeUrl = url(name, "store", options.toString());
            String controlUrl = url(name + "Control", "control", "");
            write(url(name + "Source", "source", ""), pv);
            write(controlUrl, control);
            runETL();
            register(pv, storeUrl);
            register(control, controlUrl);
        }

        private String url(String storeName, String folder, String options) {
            return "pb://localhost?name=" + storeName + "&rootFolder=" + root.resolve(name).resolve(folder)
                    + "&partitionGranularity=PARTITION_HOUR" + options;
        }

        private void write(String url, String name) throws Exception {
            PlainPBStoragePlugin store = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(url, config);
            try (BasicContext context = new BasicContext()) {
                ArrayListEventStream data =
                        new ArrayListEventStream(3 * HOUR, new RemotableEventStreamDesc(type, name, YEAR));
                for (int s = 0; s < 3 * HOUR; s++) {
                    if (s == HOUR) continue;
                    double value = valueAt(s);
                    SampleValue sample = type == ArchDBRTypes.DBR_SCALAR_DOUBLE
                            ? new ScalarValue<Double>(value)
                            : new VectorValue<Double>(List.of(value, value + 1, value + 2, value + 3));
                    data.add(new SimulationEvent(s, YEAR, type, sample));
                }
                store.appendData(context, name, data);
            }
        }

        private void register(String name, String url) throws Exception {
            PVTypeInfo typeInfo = new PVTypeInfo(name, type, type == ArchDBRTypes.DBR_SCALAR_DOUBLE, 1);
            typeInfo.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
            typeInfo.setDataStores(new String[] {url});
            config.updateTypeInfoForPV(name, typeInfo);
            config.registerPVToAppliance(name, config.getMyApplianceInfo());
        }

        void runETL() throws Exception {
            ETLJob job = new ETLJob(
                    new ETLPVLookupItems(
                            pv,
                            type,
                            StoragePluginURLParser.parseETLSource(url(name + "Source", "source", ""), config),
                            StoragePluginURLParser.parseETLDest(storeUrl, config),
                            0,
                            new ETLMetricsForLifetime(0),
                            OutOfSpaceHandling.DELETE_SRC_STREAMS_IF_FIRST_DEST_WHEN_OUT_OF_SPACE),
                    at(4 * HOUR));
            job.run();
            assertNull(job.getExceptionFromLastRun(), "the ETL job must complete");
        }

        /** Runs the action on the folder that holds the files of the PV, in the store folder or its zip archive. */
        <T> T inStore(StoreAction<T> action) throws Exception {
            String suffix = zip ? "_pb.zip" : ".pb";
            Path found;
            try (Stream<Path> files = Files.walk(root.resolve(name).resolve("store"))) {
                found = files.filter(file -> file.getFileName().toString().endsWith(suffix))
                        .findFirst()
                        .orElseThrow();
            }
            if (!zip) return action.apply(found.getParent());
            try (FileSystem archive = FileSystems.newFileSystem(found)) {
                Path entry;
                try (Stream<Path> entries = Files.walk(archive.getPath("/"))) {
                    entry = entries.filter(path -> path.getFileName() != null
                                    && path.getFileName().toString().endsWith(".pb"))
                            .findFirst()
                            .orElseThrow();
                }
                return action.apply(entry.getParent());
            }
        }

        /** The names of the files of the store without the PV part: the partition and the extension. */
        TreeSet<String> files() throws Exception {
            return inStore(folder -> {
                TreeSet<String> names = new TreeSet<>();
                try (Stream<Path> files = Files.list(folder)) {
                    files.forEach(file -> names.add(file.getFileName().toString().substring(filePrefix.length())));
                }
                return names;
            });
        }

        /**
         * Copies the cached files that the earlier ETL wrote for this PV into the store, without those of the
         * partitions of the given hours, and returns the names of the copied files.
         */
        TreeSet<String> copyOldFiles(int... withoutHours) throws Exception {
            TreeSet<String> copied = new TreeSet<>();
            Path source = OLD_FILES.resolve(filePrefix.substring(0, filePrefix.length() - 1));
            inStore(folder -> {
                try (Stream<Path> files = Files.list(source)) {
                    for (Path file : (Iterable<Path>) files::iterator) {
                        String fileName = file.getFileName().toString();
                        boolean left = fileName.equals("SHA256SUMS");
                        for (int hour : withoutHours) left |= fileName.startsWith(partition(hour) + ".");
                        if (!left) {
                            Files.copy(file, folder.resolve(filePrefix + fileName), StandardCopyOption.REPLACE_EXISTING);
                            copied.add(fileName);
                        }
                    }
                }
                return null;
            });
            return copied;
        }

        /** With the property of the writing run set, copies the cached files of the store to the test data. */
        int writeOldFiles() throws Exception {
            Path target = OLD_FILES.resolve(filePrefix.substring(0, filePrefix.length() - 1));
            Files.createDirectories(target);
            TreeSet<String> names = files();
            return inStore(folder -> {
                int count = 0;
                for (String fileName : names) {
                    if (!fileName.endsWith(".pb")) {
                        Files.copy(
                                folder.resolve(filePrefix + fileName),
                                target.resolve(fileName),
                                StandardCopyOption.REPLACE_EXISTING);
                        count++;
                    }
                }
                return count;
            });
        }
    }

    private interface StoreAction<T> {
        T apply(Path folder) throws Exception;
    }

    private static String partition(int hour) {
        return YEAR + "_01_01_0" + hour;
    }

    /** The .pb files of the three partitions, which are all that the ETL leaves in a store. */
    private static TreeSet<String> rawFiles() {
        TreeSet<String> names = new TreeSet<>();
        for (int hour = 0; hour < 3; hour++) {
            names.add(partition(hour) + ".pb");
        }
        return names;
    }

    private static Map<String, String> query(String pv, String operator, int[] range) {
        Map<String, String> query = new HashMap<>();
        query.put("pv", pv);
        query.put("pp", operator);
        query.put("from", TimeUtils.convertToISO8601String(at(range[0])));
        query.put("to", TimeUtils.convertToISO8601String(at(range[1])));
        return query;
    }

    /** The data of the getData.json answer of the real servlet. */
    private JSONArray http(String pv, String operator, int[] range) throws Exception {
        ServletTransportFixture.Response response = new ServletTransportFixture.Response();
        servlet.doGet(
                ServletTransportFixture.request("getData.json", query(pv, operator, range)), response.transport);
        assertEquals(200, response.status, operator + ": " + response.message);
        JSONArray all = new JSONArray();
        // The JSON answer writes a value that is not a number as a bare NaN, which the parser refuses.
        String body = response.body().replaceAll("(?<=[:,\\[ ])NaN(?=[,\\]} ])", "\"NaN\"");
        for (Object entry : (JSONArray) JSONValue.parseWithException(body)) {
            all.addAll((JSONArray) ((JSONObject) entry).get("data"));
        }
        return all;
    }

    /** The samples of the answer of the real PVAccess action, each as the text of its structure. */
    private List<String> pva(String pv, String operator, int[] range) throws Exception {
        PVAStructure answer = new PvaGetPVData()
                .request(new PVAURI("name", "pva", null, PvaGetPVData.NAME, query(pv, operator, range)), config);
        PVAAnyArray values = answer.get("value");
        List<String> samples = new ArrayList<>();
        for (PVAny any : values.get()) {
            PVAStructureArray rows = any.get();
            if (rows != null) {
                for (PVAStructure sample : rows.get()) samples.add(sample.toString());
            }
        }
        return samples;
    }

    /**
     * The check of the files of the store, and for each operator and range two checks: the answer of the PV equals
     * the answer of the control PV over HTTP and over PVAccess. The checks are collected, so that a store with other
     * files than expected still shows what retrieval answers over it.
     */
    private List<Executable> answersEqualTheControl(
            String state, Stores stores, TreeSet<String> expectedFiles, String[][] operators) throws Exception {
        List<Executable> checks = new ArrayList<>();
        TreeSet<String> files = stores.files();
        checks.add(() -> assertEquals(expectedFiles, files, state + ": the files of the store"));
        for (String[] operator : operators) {
            for (int[] range : RANGES) {
                String what = state + " " + operator[0] + " from " + range[0] + " to " + range[1];
                checks.add(() -> assertSameSamples(
                        what + " over HTTP",
                        samples(http(stores.control, operator[0], range)),
                        samples(http(stores.pv, operator[0], range))));
                checks.add(() -> assertSameSamples(
                        what + " over PVAccess",
                        pva(stores.control, operator[0], range),
                        pva(stores.pv, operator[0], range)));
            }
        }
        return checks;
    }

    private static List<String> samples(JSONArray data) {
        List<String> samples = new ArrayList<>();
        for (Object event : data) samples.add(((JSONObject) event).toJSONString());
        return samples;
    }

    /**
     * The whole lists have to be equal. The message names the sizes and the first sample that differs, not the
     * lists, which hold thousands of samples.
     */
    private static void assertSameSamples(String what, List<String> expected, List<String> actual) {
        assertFalse(expected.isEmpty(), what + ": the control answers no event");
        if (expected.equals(actual)) return;
        int index = 0;
        while (index < expected.size() && index < actual.size() && expected.get(index).equals(actual.get(index))) {
            index++;
        }
        fail(what + ": " + actual.size() + " events against " + expected.size() + " of the control; at index " + index
                + " the control has " + (index < expected.size() ? expected.get(index) : "no event") + " and the PV has "
                + (index < actual.size() ? actual.get(index) : "no event"));
    }

    /**
     * The store of the scalar PV carries a pp entry for the twelve operators that have files of an earlier ETL. The
     * ETL of that time exhausts the heap with an entry for every operator of the registry, so the test could not
     * run on that code with more entries; retrieval is asked for every operator all the same.
     */
    private Stores scalarStores(String name, boolean zip) throws Exception {
        return new Stores(name, PV, CONTROL, ArchDBRTypes.DBR_SCALAR_DOUBLE, operators(PLAIN, CONSOLIDATED), zip);
    }

    private static List<Double> values(JSONArray data) {
        List<Double> values = new ArrayList<>();
        for (Object event : data) values.add(((Number) ((JSONObject) event).get("val")).doubleValue());
        return values;
    }

    /** The values of the samples from one second to another, both included. */
    private static List<Double> samplesBetween(int first, int last) {
        List<Double> values = new ArrayList<>();
        for (int s = first; s <= last; s++) {
            if (s != HOUR) values.add(valueAt(s));
        }
        return values;
    }

    private static double mean(List<Double> values) {
        return values.stream().mapToDouble(Double::doubleValue).sum() / values.size();
    }

    private static double max(List<Double> values) {
        return values.stream().mapToDouble(Double::doubleValue).max().orElseThrow();
    }

    private static void assertValues(String what, List<Double> expected, List<Double> actual) {
        assertEquals(expected.size(), actual.size(), what + ": " + actual);
        for (int i = 0; i < expected.size(); i++) {
            assertEquals(expected.get(i), actual.get(i), 1e-6, what + " at index " + i + ": " + actual);
        }
    }

    /** The control answers what the samples give by arithmetic, so the control and a store cannot be wrong alike. */
    @Test
    void theControlAnswersTheValuesThatTheSamplesGive() throws Exception {
        Stores stores = scalarStores("PPCacheControlCheck", false);
        String control = stores.control;
        List<Double> hour0 = samplesBetween(0, HOUR - 1);
        assertAll(
                () -> assertValues("count_3600", List.of(3600.0, 3599.0), values(http(control, "count_3600", R1))),
                () -> assertEquals(0.0, values(http(control, "min_3600", R1)).get(0), "min_3600"),
                () -> assertEquals(HOUR / 2 + FLYER, values(http(control, "max_3600", R1)).get(0), "max_3600"),
                () -> assertEquals(mean(hour0), values(http(control, "mean_3600", R1)).get(0), 1e-6, "mean_3600"),
                () -> assertValues("firstSample R1", List.of(0.0, 3601.0), values(http(control, "firstSample_3600", R1))),
                () -> assertValues(
                        "firstSample R2", List.of(5400.0 + FLYER, 7100.0), values(http(control, "firstSample_3600", R2))),
                () -> assertValues(
                        "flyers", List.of(1800.0 + FLYER, 5400.0 + FLYER), values(http(control, "flyers_3600_3", R1))));
    }

    /**
     * The range R3 starts at a second without a sample. The answer of an operator then starts with the last sample
     * before the range as a point of its own, which takes no part in the values of the bins of the range.
     */
    @Test
    void theControlAnswersTheLastSampleBeforeARangeThatStartsWithoutASample() throws Exception {
        Stores stores = scalarStores("PPCacheBeforeRange", false);
        String control = stores.control;
        double before = valueAt(HOUR - 1);
        List<Double> hour1 = samplesBetween(HOUR, 2 * HOUR - 1);
        List<Double> hour2 = samplesBetween(2 * HOUR, 3 * HOUR - 1);
        assertAll(
                () -> assertValues(
                        "mean_3600", List.of(before, mean(hour1), mean(hour2)), values(http(control, "mean_3600", R3))),
                () -> assertValues(
                        "count_3600", List.of(1.0, 3599.0, 3600.0), values(http(control, "count_3600", R3))),
                () -> assertValues(
                        "min_3600", List.of(before, 3601.0, 7100.0), values(http(control, "min_3600", R3))),
                () -> assertValues(
                        "max_3600", List.of(before, max(hour1), max(hour2)), values(http(control, "max_3600", R3))),
                () -> assertValues(
                        "firstSample_3600",
                        List.of(before, 3601.0, 7100.0),
                        values(http(control, "firstSample_3600", R3))),
                () -> assertEquals(before, values(http(control, "deadBand", R3)).get(0), "deadBand"),
                () -> assertEquals(before, values(http(control, "ignoreflyers_3600_3", R3)).get(0), "ignoreflyers"));
    }

    /** The state with the cached files of an earlier ETL: the files are confirmed, then the answers are checked. */
    private List<Executable> withOldFiles(String state, Stores stores, String[][] operators, int... withoutHours)
            throws Exception {
        TreeSet<String> expected = rawFiles();
        TreeSet<String> copied = stores.copyOldFiles(withoutHours);
        expected.addAll(copied);
        List<Executable> checks = answersEqualTheControl(state, stores, expected, operators);
        for (String[] operator : operators) {
            checks.add(() -> assertFalse(
                    copied.stream().noneMatch(fileName -> fileName.endsWith("." + operator[1])),
                    state + ": the store holds no cached file of " + operator[0]));
        }
        return checks;
    }

    @Test
    void operatorsAnswerAsTheControlOverTheStoreThatETLLeaves() throws Exception {
        Stores stores = scalarStores("PPCacheRawAlone", false);
        assertAll(answersEqualTheControl("S1", stores, rawFiles(), allOperators()));
    }

    @Test
    void operatorsAnswerAsTheControlBesideTheCachedFilesOfAnEarlierETL() throws Exception {
        Stores stores = scalarStores("PPCacheOldFiles", false);
        assertAll(withOldFiles("S2", stores, operators(PLAIN, CONSOLIDATED)));
    }

    @Test
    void operatorsAnswerAsTheControlBesideTheCachedFilesOfSomePartitions() throws Exception {
        Stores stores = scalarStores("PPCacheSomeOldFiles", false);
        assertAll(withOldFiles("S3", stores, operators(PLAIN, CONSOLIDATED), 1));
    }

    @Test
    void operatorsAnswerAsTheControlOverACompressedStore() throws Exception {
        Stores stores = scalarStores("PPCacheZip", true);
        assertAll(answersEqualTheControl("S1 zip", stores, rawFiles(), allOperators()));
    }

    @Test
    void operatorsAnswerAsTheControlBesideTheCachedFilesOfAnEarlierETLInACompressedStore() throws Exception {
        Stores stores = scalarStores("PPCacheZipOldFiles", true);
        assertAll(withOldFiles("S2 zip", stores, operators(PLAIN, CONSOLIDATED)));
    }

    private Stores waveStores(String name) throws Exception {
        return new Stores(name, WAVE, WAVE_CONTROL, ArchDBRTypes.DBR_WAVEFORM_DOUBLE, WAVE_OPERATORS, false);
    }

    @Test
    void operatorsAnswerAsTheControlForAWaveform() throws Exception {
        Stores stores = waveStores("PPCacheWave");
        assertAll(answersEqualTheControl("S1 waveform", stores, rawFiles(), WAVE_OPERATORS));
    }

    @Test
    void operatorsAnswerAsTheControlForAWaveformBesideTheCachedFilesOfAnEarlierETL() throws Exception {
        Stores stores = waveStores("PPCacheWaveOldFiles");
        assertAll(withOldFiles("S2 waveform", stores, WAVE_OPERATORS));
    }

    /** The store name of this test is its own: the warning is logged once for a store name in the JVM. */
    @Test
    void etlWritesCachedFilesOnlyForTheOperatorsThatReadThem() throws Exception {
        String storeName = "PPCacheEtlCheck";
        String[][] unused = operators(PLAIN, CONSOLIDATED);
        try (CapturedLog log = new CapturedLog(PlainPBStoragePlugin.class.getName(), Level.WARN)) {
            Stores stores = scalarStores(storeName, false);
            TreeSet<String> files = stores.files();
            log.settle();
            List<String> first = unusedWarnings(log, storeName);
            List<Executable> checks = new ArrayList<>();
            checks.add(() -> assertEquals(rawFiles(), files, "the files of the store after ETL"));
            for (String[] operator : unused) {
                checks.add(() -> assertEquals(
                        1,
                        first.stream()
                                .filter(message -> message.contains("pp=" + operator[0] + ":"))
                                .count(),
                        "warnings that name the store and " + operator[0] + ": " + first));
            }
            stores.runETL();
            log.settle();
            int afterSecondRun = unusedWarnings(log, storeName).size();
            checks.add(() -> assertEquals(unused.length, afterSecondRun, "warnings after a second ETL run"));
            assertAll(checks);
        }
    }

    private static List<String> unusedWarnings(CapturedLog log, String storeName) {
        return log.at(Level.WARN).stream()
                .map(CapturedLog.Entry::message)
                .filter(message -> message.contains("The store " + storeName + " does not use pp="))
                .toList();
    }

    /**
     * Not a check: with the property set, copies the cached files that the ETL of the checked out code writes for
     * the pp entries of the scalar PV and of the waveform PV to {@link #OLD_FILES}. Run it on the code of an
     * earlier ETL.
     */
    @Test
    @EnabledIfSystemProperty(named = "archappl.test.ppcache.writeOldFiles", matches = "true")
    void writeTheCachedFilesOfTheEarlierETL() throws Exception {
        Stores scalar = new Stores(
                "PPCacheWriteOldFiles", PV, CONTROL, ArchDBRTypes.DBR_SCALAR_DOUBLE, operators(PLAIN, CONSOLIDATED),
                false);
        assertEquals(30, scalar.writeOldFiles(), "the cached files that the earlier ETL wrote for the scalar PV");
        assertEquals(5, waveStores("PPCacheWriteOldWave").writeOldFiles(), "those of the waveform PV");
    }

}
