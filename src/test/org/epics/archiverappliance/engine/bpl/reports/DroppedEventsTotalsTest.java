package org.epics.archiverappliance.engine.bpl.reports;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.engine.pv.PVMetrics;
import org.junit.jupiter.api.Test;

/**
 * The totals of dropped samples over the metrics of 1500 channels, more than the limit of 1000 with which the pages
 * read the per-PV reports: every channel counts, each kind by itself, a PV once under the PVs of any kind, and a
 * paused PV not under the type change.
 */
public class DroppedEventsTotalsTest {
    private static final int CHANNELS = 1500;
    /** The first channels drop 1, 2 or 3 samples for a wrong time stamp, by their index. */
    private static final int WITH_TIMESTAMP = 1200;
    /** Every tenth channel drops two samples by buffer overflow. */
    private static final int BUFFER_STEP = 10;
    /** The last channels drop four samples after a type change; the last five of them are paused. */
    private static final int FIRST_TYPE_CHANGE = 1490;
    private static final int FIRST_PAUSED = 1495;

    private static String name(int index) {
        return "Totals:" + index;
    }

    private static List<PVMetrics> channels() {
        List<PVMetrics> metrics = new ArrayList<>();
        for (int index = 0; index < CHANNELS; index++) {
            PVMetrics pvMetrics = new PVMetrics(name(index), null, 0, ArchDBRTypes.DBR_SCALAR_DOUBLE);
            if (index < WITH_TIMESTAMP) {
                for (int drop = 0; drop <= index % 3; drop++) {
                    pvMetrics.addTimestampWrongEventCount(Instant.ofEpochSecond(drop + 1));
                }
            }
            if (index % BUFFER_STEP == 0) {
                pvMetrics.addSampleBufferFullLostEventCount();
                pvMetrics.addSampleBufferFullLostEventCount();
            }
            if (index >= FIRST_TYPE_CHANGE) {
                for (int drop = 0; drop < 4; drop++) {
                    pvMetrics.incrementInvalidTypeLostEventCount(ArchDBRTypes.DBR_SCALAR_INT);
                }
            }
            metrics.add(pvMetrics);
        }
        return metrics;
    }

    @SuppressWarnings("unchecked")
    private static void assertTotal(Map<String, Object> totals, String kind, long pvs, long events) {
        Map<String, String> total = (Map<String, String>) totals.get(kind);
        assertEquals(Long.toString(pvs), total.get("pvs"), kind + " pvs");
        assertEquals(Long.toString(events), total.get("events"), kind + " events");
    }

    @Test
    public void everyChannelCountsBeyondTheLimitOfTheReports() {
        Map<String, Object> totals = DroppedEventsTotals.totals(
                channels(), pvName -> Integer.parseInt(pvName.substring("Totals:".length())) >= FIRST_PAUSED);
        // 400 channels drop one sample, 400 two and 400 three.
        assertTotal(totals, "timestamp", 1200, 400 + 800 + 1200);
        assertTotal(totals, "buffer", 150, 300);
        // Channels 1490 to 1494; 1495 to 1499 are paused.
        assertTotal(totals, "typeChange", 5, 20);
        // The 1200 first, the 30 tenth channels from 1200 on, and 1491 to 1494.
        assertEquals("1234", totals.get("pvs"));
    }

    @Test
    public void channelsWithoutDroppedSamplesGiveZeros() {
        List<PVMetrics> quiet = List.of(new PVMetrics("Totals:quiet", null, 0, ArchDBRTypes.DBR_SCALAR_DOUBLE));
        Map<String, Object> totals = DroppedEventsTotals.totals(quiet, pvName -> false);
        assertTotal(totals, "timestamp", 0, 0);
        assertTotal(totals, "buffer", 0, 0);
        assertTotal(totals, "typeChange", 0, 0);
        assertEquals("0", totals.get("pvs"));
    }
}
