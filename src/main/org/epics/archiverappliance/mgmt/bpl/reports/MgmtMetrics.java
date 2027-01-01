/*******************************************************************************
 * Copyright (c) 2011 The Board of Trustees of the Leland Stanford Junior University
 * as Operator of the SLAC National Accelerator Laboratory.
 * Copyright (c) 2011 Brookhaven National Laboratory.
 * EPICS archiver appliance is distributed subject to a Software License Agreement found
 * in file LICENSE that is included with this distribution.
 *******************************************************************************/
package org.epics.archiverappliance.mgmt.bpl.reports;

import java.time.Duration;
import java.lang.management.ManagementFactory;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.Map;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.common.reports.Metrics;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.utils.ui.MimeTypeConstants;
import org.json.simple.JSONValue;

/**
 * Get the metrics for this management instance. Typically called from other reports
 * @author mshankar
 *
 */
@BPLEndpoint(summary = "Metrics for the mgmt web application on the specified appliance.")
public class MgmtMetrics implements Metrics {
    private static final Logger logger = LogManager.getLogger(MgmtMetrics.class);

    @Override
    public Map<String, String> metrics(ConfigService configService) { 
        Map<String, String> result = new HashMap<String, String>();
        // The uptime of the JVM is an elapsed time, read from the runtime and not as the difference of two wall clock readings.
        Duration vmInterval = Duration.ofMillis(ManagementFactory.getRuntimeMXBean().getUptime());
        result.put("uptime", vmInterval.toString());
        result.put("unsavedChanges", Integer.toString(configService.getUnwrittenChangeCount()));
        result.put("oldestUnsavedSeconds", Long.toString(configService.getOldestUnwrittenChangeSeconds()));
        return result;
    }
}
