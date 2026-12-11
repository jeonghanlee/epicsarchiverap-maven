package org.epics.archiverappliance.mgmt.bpl.reports;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.LinkedList;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.common.BPLParam;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.LimitParameter;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONArray;
import org.json.simple.JSONValue;

@BPLEndpoint(
        summary = "Report of the PVs consuming the most storage.",
        params = {
            @BPLParam(name = "limit", description = "Limit this report to this many PVs per appliance in the cluster; an integer from 1 to 2147483647, else HTTP 400. Optional, if unspecified, each appliance returns at most 100 PVs.")
        })
public class PVsByStorageConsumed implements BPLAction {
	private static Logger logger = LogManager.getLogger(PVsByStorageConsumed.class.getName());
	@Override
	public void execute(HttpServletRequest req, HttpServletResponse resp, ConfigService configService) throws IOException {
		String limit = req.getParameter("limit");
		logger.info("Storage consumed report for " + (limit == null ? "default limit " : ("limit " + limit)));
		int parsedLimit;
		try {
			parsedLimit = LimitParameter.parse(limit, 100);
		} catch(IllegalArgumentException ex) {
			logger.warn(ex.getMessage());
			resp.sendError(HttpServletResponse.SC_BAD_REQUEST, ex.getMessage());
			return;
		}
		resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
		LinkedList<String> storageConsumedURLs = new LinkedList<String>();
		for(ApplianceInfo info : configService.getAppliancesInCluster()) {
			storageConsumedURLs.add(info.getEtlURL() + "/getPVsByStorageConsumed" + (limit == null ? "" : ("?limit=" + parsedLimit)));
		}		
		try (PrintWriter out = resp.getWriter()) {
			JSONArray storageConsumedPVs = GetUrlContent.combineJSONArrays(storageConsumedURLs);
			out.println(JSONValue.toJSONString(storageConsumedPVs));
		}
	}
}
