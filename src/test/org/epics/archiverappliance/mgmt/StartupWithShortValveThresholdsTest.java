package org.epics.archiverappliance.mgmt;

import org.epics.archiverappliance.TomcatSetup;
import org.epics.archiverappliance.config.ConfigService.STARTUP_SEQUENCE;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.json.simple.JSONObject;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * The startup of an appliance whose valves interrupt every request after 1 s. The startup calls between the web
 * applications pass those valves; the post startup of etl, engine and retrieval must not be stopped by them, and mgmt
 * must report that all components have started up only when each of them reports STARTUP_COMPLETE.
 */
@Tag("integration")
public class StartupWithShortValveThresholdsTest {
    private static final String APPLIANCE = "appliance0";
    /** The name DefaultConfigService gives the thread of its startup executor. */
    private static final String STARTUP_EXECUTOR = "Startup executor";

    @Test
    public void everyComponentCompletesItsStartupWhenTheValvesInterruptAfterOneSecond() throws Exception {
        TomcatSetup fixture = new TomcatSetup().withJvmOptions(
                "-Darchappl.valve.stuckThresholdSeconds=1",
                "-Darchappl.valve.interruptThresholdSeconds=1");
        try {
            // Returns when mgmt logs that all components of the appliance have started up.
            fixture.setUpWebApps(StartupWithShortValveThresholdsTest.class.getSimpleName());
            for (String bpl : List.of(
                    ConfigServiceForTests.ETL_URL, ConfigServiceForTests.ENGINE_URL, ConfigServiceForTests.RETRIEVAL_URL)) {
                JSONObject state = GetUrlContent.getURLContentAsJSONObject(bpl + "/startupState");
                assertNotNull(state, "Startup state of " + bpl);
                assertEquals(STARTUP_SEQUENCE.STARTUP_COMPLETE.name(), state.get("status"),
                        "Startup state of " + bpl + " when mgmt reports that all components have started up");
            }
            // A post startup on a request thread can be interrupted by the valves; on the startup executor it cannot.
            // This check belongs to the present startup handshake and goes with it.
            List<String> console = fixture.consoleLines(APPLIANCE);
            for (String component : List.of("ETL", "ENGINE", "RETRIEVAL")) {
                String marker = "DefaultConfigService - Post startup for " + component;
                List<String> lines = console.stream().filter(line -> line.contains(marker)).toList();
                assertEquals(1, lines.size(), "Post startup lines of " + component + ": " + lines);
                assertTrue(lines.get(0).contains("[" + STARTUP_EXECUTOR + "]"),
                        "The post startup of " + component + " must run on the startup executor: " + lines.get(0));
            }
        } finally {
            fixture.tearDown();
        }
    }
}
