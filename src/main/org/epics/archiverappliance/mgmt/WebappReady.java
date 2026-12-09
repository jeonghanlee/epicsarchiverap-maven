package org.epics.archiverappliance.mgmt;

import java.io.IOException;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.archiverappliance.common.BPLEndpoint;
import org.epics.archiverappliance.common.BPLParam;
import org.epics.archiverappliance.common.BPLAction;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.ConfigService.STARTUP_SEQUENCE;
import org.epics.archiverappliance.config.ConfigService.WAR_FILE;
import org.epics.archiverappliance.utils.ui.GetUrlContent;
import org.json.simple.JSONObject;

/**
 * The other web apps tell the mgmt webapp when they have started using this call.
 * If the mgmt web app has started, we simply call poststartup on them
 * @author mshankar
 *
 */
@BPLEndpoint(
        summary = "The other web apps tell the mgmt webapp when they have started using this call.",
        params = {
            @BPLParam(name = "webapp", description = "The identity of the web application reporting that it has started.")
        })
public class WebappReady implements BPLAction {
	private static Logger configlogger = LogManager.getLogger("config." + WebappReady.class.getName());

	@Override
	public void execute(HttpServletRequest req, HttpServletResponse resp, ConfigService configService) throws IOException {
		String webApp = req.getParameter("webapp");
		if(webApp == null || webApp.equals("")) { 
			resp.sendError(HttpServletResponse.SC_NOT_FOUND); 
			configlogger.error("Received a webAppReady without a webapp parameter to identify the webapp.");
			return;
		}
		configlogger.info("Received webAppReady from " + webApp);
		WAR_FILE warFile = WAR_FILE.valueOf(webApp);
		if(warFile == null) {
			resp.sendError(HttpServletResponse.SC_NOT_FOUND); 
			configlogger.error("Received a webAppReady with an invalid webapp parameter to identify the webapp - " + webApp);
			return;
		}
		if(configService.isStartupComplete()) {
			ApplianceInfo myApplianceInfo = configService.getMyApplianceInfo();
			switch(warFile) {
			case RETRIEVAL: {
				startAndRecordIfComplete(WAR_FILE.RETRIEVAL, myApplianceInfo.getRetrievalURL(), configService);
				break;
			}
			case ETL: {
				startAndRecordIfComplete(WAR_FILE.ETL, myApplianceInfo.getEtlURL(), configService);
				break;
			}
			case ENGINE: {
				startAndRecordIfComplete(WAR_FILE.ENGINE, myApplianceInfo.getEngineURL(), configService);
				break;
			}
			case MGMT: {
				configlogger.error("The MGMT webapp should not send itself a startupcomplete call. Did you wire your appliances incorrectly?");
				break;
			}
			default: {
				configlogger.error("Received a webappready for war file that we did not expect. " + warFile);
				resp.sendError(HttpServletResponse.SC_NOT_FOUND);
				return;
			}
			}
		} else {
			configlogger.info("Mgmt webapp is not ready yet....");
			resp.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
			return;
		}
	}

	/**
	 * Asks the component to run its post startup, which it schedules on its own executor, and records the component
	 * as started only when its startup state is STARTUP_COMPLETE. A component that is still running its post startup
	 * is recorded later, by its next webAppReady or by the polling of MgmtPostStartup.
	 */
	private static void startAndRecordIfComplete(WAR_FILE component, String bplURL, ConfigService configService) {
		GetUrlContent.checkURL(bplURL + "/postStartup");
		JSONObject state = GetUrlContent.getURLContentAsJSONObject(bplURL + "/startupState");
		Object status = state == null ? null : state.get("status");
		if (STARTUP_SEQUENCE.STARTUP_COMPLETE.name().equals(status)) {
			configService.getMgmtRuntimeState().componentStartedUp(component);
		} else {
			configlogger.info(component + " reports startup state " + status + "; it is recorded when it reports "
					+ STARTUP_SEQUENCE.STARTUP_COMPLETE);
		}
	}
}
