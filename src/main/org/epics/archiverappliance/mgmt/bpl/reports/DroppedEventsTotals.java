package org.epics.archiverappliance.mgmt.bpl.reports;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONArray;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;

/**
 * The samples dropped by each appliance of the cluster, added up over every channel of its engine with no limit.
 *
 * {@code appliances} holds one object for each engine that answered: its identity ({@code instance}), the totals for a
 * wrong time stamp ({@code timestamp}), by buffer overflow ({@code buffer}) and after a type change
 * ({@code typeChange}), each with the number of PVs ({@code pvs}) and of samples ({@code events}), and under
 * {@code pvs} the number of PVs that dropped a sample for any of the three. The engine pauses a PV at its first sample
 * of another type and removes its channel; such a PV is counted from its type information in the PVs of
 * {@code typeChange} and of the appliance, and alone under {@code paused}, without samples, because the count went
 * with the channel. {@code unread} names the appliances whose engine did not answer.
 */
@BPLEndpoint(
        summary =
                "Return, for each appliance of the cluster, the number of PVs that dropped samples and the number of samples dropped since its engine started, for a wrong time stamp, by buffer overflow and after a type change, over all PVs.",
        params = {})
public class DroppedEventsTotals implements BPLAction {
    @Override
    @SuppressWarnings("unchecked")
    public void execute(HttpServletRequest req, HttpServletResponse resp, ConfigService configService)
            throws IOException {
        Map<String, Long> paused = pausedForTypeChange(configService);
        JSONArray appliances = new JSONArray();
        JSONArray unread = new JSONArray();
        for (ApplianceInfo info : configService.getAppliancesInCluster()) {
            JSONObject engine = GetUrlContent.getURLContentAsJSONObject(info.getEngineURL() + "/getDroppedEventsTotals");
            if (engine == null) {
                unread.add(info.getIdentity());
            } else {
                appliances.add(forAppliance(info.getIdentity(), engine, paused.getOrDefault(info.getIdentity(), 0L)));
            }
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("appliances", appliances);
        result.put("unread", unread);
        resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
        try (PrintWriter out = resp.getWriter()) {
            out.println(JSONValue.toJSONString(result));
        }
    }

    /** The number of PVs of each appliance that the engine paused for a type change, by appliance identity. */
    public static Map<String, Long> pausedForTypeChange(ConfigService configService) {
        Map<String, Long> paused = new TreeMap<>();
        for (String pvName : configService.getAllPVs()) {
            PVTypeInfo typeInfo = configService.getTypeInfoForPV(pvName);
            if (typeInfo == null || !typeInfo.isPaused() || typeInfo.getPauseReason() == null) continue;
            if (!DroppedEventsTypeChangeReport.TYPE_CHANGE_REASON.matcher(typeInfo.getPauseReason()).matches()) continue;
            ApplianceInfo info = configService.getApplianceForPV(pvName);
            if (info != null) paused.merge(info.getIdentity(), 1L, Long::sum);
        }
        return paused;
    }

    /** The totals of one engine with the PVs paused for a type change added to its type change PVs and to its PVs. */
    @SuppressWarnings("unchecked")
    public static Map<String, Object> forAppliance(String identity, Map<String, Object> engine, long paused) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("instance", identity);
        result.putAll(engine);
        Map<String, Object> typeChange = new LinkedHashMap<>((Map<String, Object>) engine.get("typeChange"));
        typeChange.put("pvs", Long.toString(Long.parseLong(String.valueOf(typeChange.get("pvs"))) + paused));
        typeChange.put("paused", Long.toString(paused));
        result.put("typeChange", typeChange);
        result.put("pvs", Long.toString(Long.parseLong(String.valueOf(engine.get("pvs"))) + paused));
        return result;
    }
}
