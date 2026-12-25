package org.epics.archiverappliance.mgmt.pva;

import java.io.IOException;
import java.io.Serial;
import java.time.ZoneId;
import java.time.ZonedDateTime;

import javax.servlet.GenericServlet;
import javax.servlet.ServletConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.apache.logging.log4j.Level;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

import org.epics.archiverappliance.common.PvaServerAddresses;
import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ArchServletContextListener;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.DefaultConfigService;
import org.epics.archiverappliance.mgmt.bpl.reports.DroppedEventsTotals;
import org.epics.pva.server.PVAServer;
import org.epics.pva.server.ServerPV;

import static org.epics.archiverappliance.mgmt.pva.PvaMgmtService.PVA_MGMT_SERVICE;

/**
 * A servlet registered with the mgmt web.xml to be initialized with the context
 * provided by {@link ArchServletContextListener}
 * 
 * @author Kunal Shroff
 *
 */
public class PvaServlet extends GenericServlet {

	private static final Logger logger = LogManager.getLogger(PvaServlet.class.getName());

	@Serial
	private static final long serialVersionUID = 1L;

	/** The seconds after the start of the servlet at which the status PVs are first read. */
	private static final long STATUS_FIRST_READING_SECONDS = 10;

	private final PVAServer server;
	private ServerPV serverPV;
	private ConfigService configService;
	private ScheduledExecutorService statusTimer;
	private StatusPVs statusPVs;

	public PvaServlet() throws Exception {
		PvaServerAddresses.removeIPv6EntriesWhenDisabled();
		server = new PVAServer();
	}

	@Override
	public void init(ServletConfig config) throws ServletException {
		super.init(config);
		configService = (ConfigService) getServletConfig().getServletContext()
				.getAttribute(ConfigService.CONFIG_SERVICE_NAME);
		serverPV = server.createPV(PVA_MGMT_SERVICE, new PvaMgmtService(configService));
		logger.info(ZonedDateTime.now(ZoneId.systemDefault()) + PVA_MGMT_SERVICE + " is operational.");
		statusTimer = Executors.newSingleThreadScheduledExecutor(task -> {
			Thread thread = new Thread(task, "StatusPVs");
			thread.setDaemon(true);
			return thread;
		});
		statusTimer.scheduleAtFixedRate(this::readStatus, STATUS_FIRST_READING_SECONDS, StatusPVs.PERIOD_SECONDS, TimeUnit.SECONDS);
	}

	/**
	 * One reading of the status PVs. They are created at the first reading for which the configuration service
	 * knows the appliance, with the prefix of archappl.properties.
	 */
	private synchronized void readStatus() {
		try {
			if (statusPVs == null) {
				ApplianceInfo info = configService.getMyApplianceInfo();
				if (info == null) return;
				String prefix = configService.getInstallationProperties().getProperty(StatusPVs.PREFIX_KEY, StatusPVs.DEFAULT_PREFIX);
				statusPVs = new StatusPVs(server, prefix, info.getIdentity(), info.getEngineURL(), info.getEtlURL(), info.getRetrievalURL(),
						() -> ((DefaultConfigService) configService).getProcessMetrics().getProcessMetricsJSON("MGMT_"),
						() -> DroppedEventsTotals.pausedForTypeChange(configService).getOrDefault(info.getIdentity(), 0L));
			}
			statusPVs.update();
		} catch (Exception ex) {
			logger.error("Exception reading the status PVs", ex);
		}
	}

	@Override
	public void service(ServletRequest req, ServletResponse res) throws ServletException, IOException {

	}

	@Override
	public void destroy() {
		logger.info("Shutting down service " + PVA_MGMT_SERVICE);
		statusTimer.shutdownNow();
		synchronized (this) {
			if (statusPVs != null) statusPVs.close();
		}
		serverPV.close();
		server.close();
		logger.info(PVA_MGMT_SERVICE + " Shutdown complete.");
		super.destroy();
	}

}
