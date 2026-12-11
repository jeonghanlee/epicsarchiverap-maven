/*******************************************************************************
 * Copyright (c) 2011 The Board of Trustees of the Leland Stanford Junior University
 * as Operator of the SLAC National Accelerator Laboratory.
 * Copyright (c) 2011 Brookhaven National Laboratory.
 * EPICS archiver appliance is distributed subject to a Software License Agreement found
 * in file LICENSE that is included with this distribution.
 *******************************************************************************/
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
import org.json.simple.JSONValue;

/**
 * A report on PVs based on their storage rates.
 * 
 * 
 * 
 * @author mshankar
 *
 */
@BPLEndpoint(
        summary = "Return a list of PVs sorted by descending storage rate.",
        params = {
            @BPLParam(name = "limit", description = "Limit this report to this many PVs per appliance in the cluster; an integer from 1 to 2147483647, else HTTP 400. Optional, if unspecified, there are no limits enforced.")
        })
public class StorageRateReport implements BPLAction {
	private static final Logger logger = LogManager.getLogger(StorageRateReport.class);
	@Override
	public void execute(HttpServletRequest req, HttpServletResponse resp,
			ConfigService configService) throws IOException {
		String limit = req.getParameter("limit");
		logger.info("Storage rate report for " + (limit == null ? "default limit " : ("limit " + limit)));
		int parsedLimit;
		try {
			parsedLimit = LimitParameter.parse(limit, Integer.MAX_VALUE);
		} catch(IllegalArgumentException ex) {
			logger.warn(ex.getMessage());
			resp.sendError(HttpServletResponse.SC_BAD_REQUEST, ex.getMessage());
			return;
		}
		resp.setContentType(MimeTypeConstants.APPLICATION_JSON);
		LinkedList<String> storageRateURLs = new LinkedList<String>();
		for(ApplianceInfo info : configService.getAppliancesInCluster()) {
			storageRateURLs.add(info.getEngineURL() + "/getStorageRateReport" + (limit == null ? "" : ("?limit=" + parsedLimit)));
		}		
		try (PrintWriter out = resp.getWriter()) {
			JSONArray neverConnPVs = GetUrlContent.combineJSONArrays(storageRateURLs);
			out.println(JSONValue.toJSONString(neverConnPVs));
		}
	}
}
