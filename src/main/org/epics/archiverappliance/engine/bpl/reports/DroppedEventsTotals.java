package org.epics.archiverappliance.engine.bpl.reports;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.engine.model.ArchiveChannel;
import org.epics.archiverappliance.engine.pv.PVMetrics;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONValue;

/**
 * The samples this engine dropped since it started, added up over every channel with no limit: for a wrong time stamp
 * ({@code timestamp}), by buffer overflow ({@code buffer}) and after a type change ({@code typeChange}), each with the
 * number of PVs that dropped one ({@code pvs}) and the number of samples ({@code events}), and under {@code pvs} the
 * number of PVs that dropped a sample for any of the three. A paused PV is left out of the type change total, as the
 * report of the PVs leaves it out; the management adds the PVs the engine paused for a type change.
 */
public class DroppedEventsTotals implements BPLAction {
    /** The names of the three totals, in the order of the counters that {@link #totals} reads. */
    static final String[] KINDS = {"timestamp", "buffer", "typeChange"};

    @Override
    public void execute(HttpServletRequest req, HttpServletResponse resp, ConfigService configService)
            throws IOException {
        List<PVMetrics> metrics = new ArrayList<>();
        for (ArchiveChannel channel : configService.getEngineContext().getChannelList().values()) {
            metrics.add(channel.getPVMetrics());
        }
        resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
        try (PrintWriter out = resp.getWriter()) {
            out.println(JSONValue.toJSONString(totals(metrics, pvName -> {
                PVTypeInfo typeInfo = configService.getTypeInfoForPV(pvName);
                return typeInfo != null && typeInfo.isPaused();
            })));
        }
    }

    /** The totals over the given channels; {@code paused} says whether the PV of a name is paused. */
    static Map<String, Object> totals(Iterable<PVMetrics> metrics, Predicate<String> paused) {
        long[] pvs = new long[KINDS.length];
        long[] events = new long[KINDS.length];
        long droppedAny = 0;
        for (PVMetrics pvMetrics : metrics) {
            long typeChange = pvMetrics.getInvalidTypeLostEventCount();
            long[] counts = {
                pvMetrics.getTimestampWrongEventCount(),
                pvMetrics.getSampleBufferFullLostEventCount(),
                typeChange > 0 && !paused.test(pvMetrics.getPvName()) ? typeChange : 0
            };
            boolean dropped = false;
            for (int kind = 0; kind < KINDS.length; kind++) {
                if (counts[kind] > 0) {
                    pvs[kind]++;
                    events[kind] += counts[kind];
                    dropped = true;
                }
            }
            if (dropped) droppedAny++;
        }
        Map<String, Object> result = new LinkedHashMap<>();
        for (int kind = 0; kind < KINDS.length; kind++) {
            Map<String, String> total = new LinkedHashMap<>();
            total.put("pvs", Long.toString(pvs[kind]));
            total.put("events", Long.toString(events[kind]));
            result.put(KINDS[kind], total);
        }
        result.put("pvs", Long.toString(droppedAny));
        return result;
    }
}
