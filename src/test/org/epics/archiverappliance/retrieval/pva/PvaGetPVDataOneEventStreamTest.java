package org.epics.archiverappliance.retrieval.pva;

import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;
import org.apache.commons.io.FileUtils;
import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.POJOEvent;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.common.YearSecondTimestamp;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.retrieval.RemotableEventStreamDesc;
import org.epics.pva.data.PVAAnyArray;
import org.epics.pva.data.PVAStringArray;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.PVAStructureArray;
import org.epics.pva.data.PVAny;
import org.epics.pva.data.nt.PVATimeStamp;
import org.epics.pva.data.nt.PVAURI;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.File;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * A pvAccess request for two PVs through the real {@link PvaGetPVData} action over a real PB store. The retrieval
 * reads for a PV the events of the window and the last event before it; each PV of the request must return the
 * samples of that stream, also when the stream holds one event and the PV is not the last of the request.
 */
class PvaGetPVDataOneEventStreamTest {
    // A name with ARCH_UNIT_TEST_PVNAME_PREFIX would be read from the fixed unit test data sources, not from STORE.
    private static final String PREFIX = PvaGetPVDataOneEventStreamTest.class.getSimpleName() + ":";
    private static final String ONE_FIRST = PREFIX + "OneFirst";
    private static final String ONE_LAST = PREFIX + "OneLast";
    private static final String MANY_FIRST = PREFIX + "ManyFirst";
    private static final String MANY_LAST = PREFIX + "ManyLast";
    private static final ArchDBRTypes TYPE = ArchDBRTypes.DBR_SCALAR_DOUBLE;
    private static final short YEAR = (short) (TimeUtils.getCurrentYear() - 1);
    private static final int DAY = 86400;
    private static final int HOUR = 3600;
    private static final int NOON = 100 * DAY + 12 * HOUR;
    private static final File FOLDER = new File(ConfigServiceForTests.getDefaultPBTestFolder()
            + File.separator + PvaGetPVDataOneEventStreamTest.class.getSimpleName());
    private static final String STORE = "pb://localhost?name=" + PvaGetPVDataOneEventStreamTest.class.getSimpleName()
            + "&rootFolder=" + FOLDER.getAbsolutePath() + "&partitionGranularity=PARTITION_YEAR";
    private static ConfigServiceForTests config;

    private static Instant at(int secondsIntoYear) {
        return TimeUtils.convertFromYearSecondTimestamp(new YearSecondTimestamp(YEAR, secondsIntoYear, 0));
    }

    @BeforeAll static void setUp() throws Exception {
        FileUtils.deleteDirectory(FOLDER);
        config = new ConfigServiceForTests(-1);
        PlainPBStoragePlugin plugin = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(STORE, config);
        write(plugin, ONE_FIRST, NOON);
        write(plugin, ONE_LAST, NOON);
        write(plugin, MANY_FIRST, NOON - 2 * HOUR, NOON - HOUR, NOON);
        write(plugin, MANY_LAST, NOON - 2 * HOUR, NOON - HOUR, NOON);
    }

    @AfterAll static void tearDown() throws Exception {
        FileUtils.deleteDirectory(FOLDER);
    }

    private static void write(PlainPBStoragePlugin plugin, String pv, int... secondsIntoYear) throws Exception {
        try (BasicContext context = new BasicContext()) {
            ArrayListEventStream events = new ArrayListEventStream(
                    secondsIntoYear.length, new RemotableEventStreamDesc(TYPE, pv, YEAR));
            for (int secs : secondsIntoYear) {
                Instant when = at(secs);
                events.add((DBRTimeEvent) new POJOEvent(TYPE, when, new ScalarValue<Double>((double) secs), 0, 0)
                        .makeClone());
            }
            plugin.appendData(context, pv, events);
        }
        PVTypeInfo info = new PVTypeInfo(pv, TYPE, true, 1);
        info.setDataStores(new String[] {STORE});
        info.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        config.updateTypeInfoForPV(pv, info);
        config.registerPVToAppliance(pv, config.getMyApplianceInfo());
    }

    /** Asks the action for the PVs over the window and returns, for each label, the times of its samples. */
    private static Map<String, List<Instant>> request(String first, String last, int from, int to) throws Exception {
        Map<String, String> query = new HashMap<>();
        query.put("pv", first + ";" + last);
        query.put("from", TimeUtils.convertToISO8601String(at(from)));
        query.put("to", TimeUtils.convertToISO8601String(at(to)));
        PVAStructure answer = new PvaGetPVData().request(
                new PVAURI("name", "pva", null, PvaGetPVData.NAME, query), config);
        PVAStringArray labels = answer.get("labels");
        PVAAnyArray values = answer.get("value");
        Map<String, List<Instant>> samples = new LinkedHashMap<>();
        for (int i = 0; i < labels.get().length; i++) {
            List<Instant> times = new ArrayList<>();
            PVAny any = values.get()[i];
            PVAStructureArray rows = any.get();
            if (rows != null) {
                for (PVAStructure sample : rows.get()) times.add(PVATimeStamp.getTimeStamp(sample).instant());
            }
            samples.put(labels.get()[i], times);
        }
        return samples;
    }

    private static void assertSamples(Map<String, List<Instant>> answer, String pv, int... secondsIntoYear) {
        Instant[] expected = new Instant[secondsIntoYear.length];
        for (int i = 0; i < expected.length; i++) expected[i] = at(secondsIntoYear[i]);
        assertArrayEquals(expected, answer.get(pv).toArray(Instant[]::new), pv + " in " + answer);
    }

    @Test void eachPvReturnsTheOneEventOfItsWindow() throws Exception {
        Map<String, List<Instant>> answer = request(ONE_FIRST, ONE_LAST, NOON - HOUR, NOON + HOUR);
        assertEquals(List.of(ONE_FIRST, ONE_LAST), List.copyOf(answer.keySet()));
        assertSamples(answer, ONE_FIRST, NOON);
        assertSamples(answer, ONE_LAST, NOON);
    }

    @Test void eachPvReturnsTheOneEventBeforeAnEmptyWindow() throws Exception {
        Map<String, List<Instant>> answer = request(ONE_FIRST, ONE_LAST, NOON + HOUR, NOON + 2 * HOUR);
        assertEquals(List.of(ONE_FIRST, ONE_LAST), List.copyOf(answer.keySet()));
        assertSamples(answer, ONE_FIRST, NOON);
        assertSamples(answer, ONE_LAST, NOON);
    }

    @Test void eachPvWithSeveralEventsReturnsEachSampleOnce() throws Exception {
        Map<String, List<Instant>> answer =
                request(MANY_FIRST, MANY_LAST, NOON - 2 * HOUR + HOUR / 2, NOON + HOUR / 2);
        assertEquals(List.of(MANY_FIRST, MANY_LAST), List.copyOf(answer.keySet()));
        assertSamples(answer, MANY_FIRST, NOON - 2 * HOUR, NOON - HOUR, NOON);
        assertSamples(answer, MANY_LAST, NOON - 2 * HOUR, NOON - HOUR, NOON);
    }
}
