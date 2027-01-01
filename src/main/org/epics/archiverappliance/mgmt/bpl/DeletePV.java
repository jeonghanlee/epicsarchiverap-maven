package org.epics.archiverappliance.mgmt.bpl;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.common.BPLParam;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.mgmt.MgmtRuntimeState;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;

import java.io.IOException;
import java.io.PrintWriter;
import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 *
 *
 * @author mshankar
 *
 */
@BPLEndpoint(
        summary = "Stop archiving the specified PV. The PV needs to be paused first.",
        params = {
            @BPLParam(name = "pv", description = "The name of the pv."),
            @BPLParam(name = "deleteData", description = "Should we delete the data that has already been recorded. Optional, by default, we do not delete the data for this PV. Can be <code>true</code> or <code>false</code>.")
        })
public class DeletePV implements BPLAction {
    private static Logger logger = LogManager.getLogger(DeletePV.class.getName());

    @Override
    public void execute(HttpServletRequest req, HttpServletResponse resp, ConfigService configService)
            throws IOException {
        if (req.getMethod().equals("POST")) {
            deleteMultiplePVs(req, resp, configService);
            return;
        }

        String pvName = req.getParameter("pv");
        if (pvName == null || pvName.isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        if (pvName.contains(",") || pvName.contains("*") || pvName.contains("?")) {
            deleteMultiplePVs(req, resp, configService);
        } else {
            // We only have one PV in the request
            List<String> removedNames = new ArrayList<>();
            String strValues = deleteSinglePV(req, resp, configService, null, removedNames);
            HashMap<String, Object> infoValues = new HashMap<String, Object>();
            infoValues.put("validation", strValues);
            if (strValues.isEmpty()) infoValues.put("status", "ok");
            ConfigurationAnswer.confirm(configService, removedNames, infoValues);
            try (PrintWriter out = resp.getWriter()) {
                out.println(JSONValue.toJSONString(infoValues));
            }
        }
    }

    private String deleteSinglePV(
            HttpServletRequest req,
            HttpServletResponse resp,
            ConfigService configService,
            String pvName,
            List<String> removedNames)
            throws IOException, UnsupportedEncodingException {
        String infoValues = "";
        if (pvName == null) pvName = req.getParameter("pv");
        if (pvName == null || pvName.isEmpty()) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST);
            infoValues = "Bad request";
            return infoValues;
        }

        boolean deleteData = false;
        String deleteDataStr = req.getParameter("deleteData");
        if (deleteDataStr != null && !deleteDataStr.isEmpty()) {
            deleteData = Boolean.parseBoolean(deleteDataStr);
        }

        // String pvNameFromRequest = pvName;
        String realName = configService.getRealNameForAlias(pvName);
        if (realName != null) {
            logger.info("The name " + pvName + " is an alias for " + realName + ". Deleting this instead.");
            pvName = realName;
        }

        ApplianceInfo info = configService.getApplianceForPV(pvName);
        if (info == null) {
            logger.debug("Unable to find appliance for PV " + pvName);
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST);
            infoValues = "Bad request";
            return infoValues;
        }

        PVTypeInfo typeInfo = configService.getTypeInfoForPV(pvName);
        if (typeInfo == null) {
            logger.debug("Unable to find typeinfo for PV...");
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST);
            infoValues = "Bad request";
            return infoValues;
        }

        resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
        if (!typeInfo.isPaused()) {
            infoValues =
                    "We will not stop archiving PV " + pvName + " if it is not paused. Please pause recording first.";
            logger.error(infoValues);
            return infoValues;
        }

        HashMap<String, String> pvStatus = new HashMap<String, String>();

        pvStatus.put("Engine start", TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));

        String engineDeletePVURL = info.getEngineURL() + "/deletePV"
                + "?pv=" + URLEncoder.encode(pvName, "UTF-8")
                + "&deleteData=" + Boolean.toString(deleteData);
        logger.info("Stopping archiving pv in engine using URL " + engineDeletePVURL);
        JSONObject pvEngineStatus = confirmedDeletion(engineDeletePVURL);
        if (pvEngineStatus == null) {
            infoValues = "Unconfirmed engine response when stopping archiving/deleting PV " + pvName + ".";
            logger.error(infoValues);
            return infoValues;
        }

        pvStatus.put("Engine end", TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));

        logger.info("Stopping archiving for PV " + pvName
                + (deleteData ? " and also deleting existing data" : " but keeping existing data"));

        pvStatus.put("ETL start", TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));
        String etlDeletePVURL = info.getEtlURL() + "/deletePV"
                + "?pv=" + URLEncoder.encode(pvName, "UTF-8")
                + "&deleteData=" + Boolean.toString(deleteData);
        logger.info("Stopping archiving pv in ETL using URL " + etlDeletePVURL);

        JSONObject etlStatus = confirmedDeletion(etlDeletePVURL);
        if (etlStatus == null) {
            infoValues = "Unconfirmed ETL response when stopping archiving/deleting PV " + pvName + ".";
            logger.error(infoValues);
            return infoValues;
        }
        pvStatus.put("ETL end", TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));
        GetUrlContent.combineJSONObjects(pvStatus, etlStatus);
        logger.debug("Removing pv " + pvName + " from the cluster");
        pvStatus.put(
                "Start removing PV from cluster",
                TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));
        // The request of a PV that was archived a moment ago can still be open; a start would archive the PV again from it.
        MgmtRuntimeState workflow = configService.getMgmtRuntimeState();
        if (workflow.isPVInWorkflow(pvName)) workflow.abortPVWorkflow(pvName);
        configService.removePVFromCluster(pvName);
        removedNames.add(pvName);
        pvStatus.put(
                "Done removing PV from cluster",
                TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));

        logger.debug("Removing aliases for pv " + pvName + " from the cluster");
        pvStatus.put(
                "Start removing aliases from cluster",
                TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));
        List<String> aliases = configService.getAllAliases();
        for (String alias : aliases) {
            String realNameForAlias = configService.getRealNameForAlias(alias);
            if (pvName.equals(realNameForAlias)) {
                logger.debug("Removing alias " + alias + " for pv " + pvName);
                configService.removeAlias(alias, realNameForAlias);
                removedNames.add(alias);
            }
        }
        pvStatus.put(
                "Done removing aliases from cluster",
                TimeUtils.convertToHumanReadableString(System.currentTimeMillis() / 1000));

        return infoValues;
    }

    /** Requires a component acknowledgement before management removes configuration or aliases. */
    private JSONObject confirmedDeletion(String url) {
        try {
            JSONObject result = GetUrlContent.getURLContentAsJSONObject(url);
            if (result == null || !"ok".equals(result.get("status"))) return null;
            if (result.containsKey("validation")) {
                Object validation = result.get("validation");
                if (!(validation instanceof String) || !((String) validation).isEmpty()) return null;
            }
            return result;
        } catch (RuntimeException failure) {
            logger.error("Unable to confirm deletion response from " + url, failure);
            return null;
        }
    }

    private void deleteMultiplePVs(HttpServletRequest req, HttpServletResponse resp, ConfigService configService)
            throws IOException, UnsupportedEncodingException {
        String strValues = "";
        List<String> removedNames = new ArrayList<>();
        LinkedList<String> pvNames = BulkPauseResumeUtils.getPVNames(req, configService);
        for (String pvName : pvNames) {
            strValues += deleteSinglePV(req, resp, configService, pvName, removedNames) + "\n";
        }

        HashMap<String, Object> infoValues = new HashMap<String, Object>();
        infoValues.put("validation", strValues);
        if (strValues.trim().isEmpty()) infoValues.put("status", "ok");
        ConfigurationAnswer.confirm(configService, removedNames, infoValues);
        try (PrintWriter out = resp.getWriter()) {
            out.println(JSONValue.toJSONString(infoValues));
        }
    }
}
