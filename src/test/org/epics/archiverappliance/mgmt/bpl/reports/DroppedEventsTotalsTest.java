package org.epics.archiverappliance.mgmt.bpl.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.LinkedHashMap;
import java.util.Map;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * The totals of dropped samples that the management answers for an appliance: the totals of its engine with the PVs
 * that the engine paused for a type change, counted from the type information of a real configuration service.
 */
public class DroppedEventsTotalsTest {
    private static final String PREFIX = "TotalsPaused:";
    private ConfigServiceForTests config;

    @BeforeEach
    public void setUp() throws Exception {
        config = new ConfigServiceForTests(-1);
        archive("a", true, "type changed from DBR_SCALAR_DOUBLE to DBR_SCALAR_INT");
        archive("b", true, "type changed from DBR_SCALAR_INT to DBR_SCALAR_STRING");
        archive("operator", true, "");
        archive("other", true, "No server answered in 3 minutes");
        archive("running", false, "type changed from DBR_SCALAR_INT to DBR_SCALAR_STRING");
    }

    @AfterEach
    public void tearDown() {
        config.shutdownNow();
    }

    private void archive(String name, boolean paused, String reason) throws Exception {
        String pvName = PREFIX + name;
        PVTypeInfo info = new PVTypeInfo(pvName, ArchDBRTypes.DBR_SCALAR_DOUBLE, true, 1);
        info.setPaused(paused);
        info.setPauseReason(reason);
        config.updateTypeInfoForPV(pvName, info);
        config.registerPVToAppliance(pvName, config.getMyApplianceInfo());
    }

    private static Map<String, Object> engineTotals() {
        Map<String, Object> engine = new LinkedHashMap<>();
        engine.put("timestamp", Map.of("pvs", "1200", "events", "2400"));
        engine.put("buffer", Map.of("pvs", "150", "events", "300"));
        engine.put("typeChange", Map.of("pvs", "5", "events", "20"));
        engine.put("pvs", "1234");
        return engine;
    }

    @Test
    public void onlyThePVsPausedForATypeChangeAreCounted() {
        assertEquals(Map.of(config.getMyApplianceInfo().getIdentity(), 2L), DroppedEventsTotals.pausedForTypeChange(config));
    }

    @Test
    @SuppressWarnings("unchecked")
    public void thePausedPVsAreAddedToTheTypeChangePVsAndToThePVs() {
        Map<String, Object> totals = DroppedEventsTotals.forAppliance("appliance0", engineTotals(), 2);
        assertEquals("appliance0", totals.get("instance"));
        assertEquals(Map.of("pvs", "1200", "events", "2400"), totals.get("timestamp"));
        assertEquals(Map.of("pvs", "150", "events", "300"), totals.get("buffer"));
        assertEquals(Map.of("pvs", "7", "events", "20", "paused", "2"), (Map<String, Object>) totals.get("typeChange"));
        assertEquals("1236", totals.get("pvs"));
    }

    @Test
    @SuppressWarnings("unchecked")
    public void anApplianceWithoutPausedPVsKeepsTheTotalsOfItsEngine() {
        Map<String, Object> totals = DroppedEventsTotals.forAppliance("appliance0", engineTotals(), 0);
        assertEquals(Map.of("pvs", "5", "events", "20", "paused", "0"), (Map<String, Object>) totals.get("typeChange"));
        assertEquals("1234", totals.get("pvs"));
    }
}
