package org.epics.archiverappliance.common;

import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.mgmt.pva.PvaServlet;
import org.epics.archiverappliance.retrieval.pva.PvaDataRetrievalServlet;
import org.epics.pva.PVASettings;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.servlet.GenericServlet;
import javax.servlet.ServletConfig;
import javax.servlet.ServletContext;
import java.lang.reflect.Proxy;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * The pvAccess servers of mgmt and retrieval with IPv6 disabled for pvAccess. The real servlets create the real
 * PVAServer of core-pva, which reads its settings from the two public static fields of PVASettings; the test assigns
 * them and restores them, because the JVM of the suite is shared by the test classes.
 */
public class PvaServletIPv6DisabledTest {
    /** The default server address list of core-pva 5.0.5, with its IPv4 and IPv6 entries. */
    private static final String DEFAULT_SERVER_ADDRESSES = "0.0.0.0 [::] 224.0.0.128,1@127.0.0.1 [ff02::42:1],1@::1";

    private boolean savedEnableIPv6;
    private String savedServerAddresses;
    private ConfigServiceForTests configService;

    @BeforeEach
    void setUp() throws Exception {
        savedEnableIPv6 = PVASettings.EPICS_PVA_ENABLE_IPV6;
        savedServerAddresses = PVASettings.EPICS_PVAS_INTF_ADDR_LIST;
        configService = new ConfigServiceForTests(1);
    }

    @AfterEach
    void tearDown() {
        PVASettings.EPICS_PVA_ENABLE_IPV6 = savedEnableIPv6;
        PVASettings.EPICS_PVAS_INTF_ADDR_LIST = savedServerAddresses;
        if (configService != null) configService.shutdownNow();
    }

    @Test
    public void bothServersStartWithIPv6DisabledAndTheDefaultAddressList() throws Exception {
        PVASettings.EPICS_PVA_ENABLE_IPV6 = false;
        PVASettings.EPICS_PVAS_INTF_ADDR_LIST = DEFAULT_SERVER_ADDRESSES;
        startAndStop(new PvaServlet());
        PVASettings.EPICS_PVAS_INTF_ADDR_LIST = DEFAULT_SERVER_ADDRESSES;
        startAndStop(new PvaDataRetrievalServlet());
    }

    @Test
    public void theAddressListIsUnchangedWithIPv6Enabled() throws Exception {
        PVASettings.EPICS_PVA_ENABLE_IPV6 = true;
        PVASettings.EPICS_PVAS_INTF_ADDR_LIST = DEFAULT_SERVER_ADDRESSES;
        startAndStop(new PvaServlet());
        assertEquals(DEFAULT_SERVER_ADDRESSES, PVASettings.EPICS_PVAS_INTF_ADDR_LIST);
    }

    private void startAndStop(GenericServlet servlet) throws Exception {
        servlet.init(servletConfig());
        servlet.destroy();
    }

    private ServletConfig servletConfig() {
        ServletContext context = (ServletContext) Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[] {ServletContext.class}, (proxy, call, args) -> {
                    if (call.getName().equals("getAttribute") && ConfigService.CONFIG_SERVICE_NAME.equals(args[0])) {
                        return configService;
                    }
                    return null;
                });
        return (ServletConfig) Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[] {ServletConfig.class}, (proxy, call, args) ->
                        call.getName().equals("getServletContext") ? context : null);
    }
}
