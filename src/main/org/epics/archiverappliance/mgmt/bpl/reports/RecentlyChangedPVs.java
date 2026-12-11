package org.epics.archiverappliance.mgmt.bpl.reports;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.LinkedList;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.common.BPLParam;
import org.epics.archiverappliance.common.LimitParameter;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONArray;

/**
 * Generate a report of PVs that were recently changed.
 * As the lastModifiedTime is also set during creation, this is only those PVs whose creation and modification times are different.
 * 
 * 
 * 
 * @author mshankar
 *
 */
@BPLEndpoint(
        summary = "Return a list of PVs sorted by descending PVTypeInfo modification timestamp.",
        params = {
            @BPLParam(name = "limit", description = "Limit this report to this many PVs per appliance in the cluster; an integer from 1 to 2147483647, else HTTP 400. Optional, if unspecified, each appliance returns at most 100 PVs.")
        })
public class RecentlyChangedPVs implements BPLAction {
	private static Logger logger = LogManager.getLogger(RecentlyChangedPVs.class.getName());
	@Override
	public void execute(HttpServletRequest req, HttpServletResponse resp,ConfigService configService) throws IOException {
		String limit = req.getParameter("limit");
		logger.info("Recently changed PVs report for " + (limit == null ? "default limit " : ("limit " + limit)));
		int parsedLimit;
		try {
			parsedLimit = LimitParameter.parse(limit, 100);
		} catch(IllegalArgumentException ex) {
			logger.warn(ex.getMessage());
			resp.sendError(HttpServletResponse.SC_BAD_REQUEST, ex.getMessage());
			return;
		}
		LinkedList<String> recentlyChangedURLs = new LinkedList<String>();
		for(ApplianceInfo info : configService.getAppliancesInCluster()) {
			String mgmtUrl = info.getMgmtURL();
			String recentlyChangedURL = mgmtUrl + "/getRecentlyModifiedPVsForThisInstance";
			if(limit != null) {
				recentlyChangedURL = recentlyChangedURL + "?limit=" + parsedLimit;
			}
			recentlyChangedURLs.add(recentlyChangedURL);
		}
		
		JSONArray recentlyChangedPVs = GetUrlContent.combineJSONArrays(recentlyChangedURLs);
		
		resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
		try(PrintWriter out = resp.getWriter()) {
			out.println(recentlyChangedPVs.toJSONString());
		}
	}
}
