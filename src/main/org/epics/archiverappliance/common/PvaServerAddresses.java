package org.epics.archiverappliance.common;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.epics.pva.PVASettings;
import org.epics.pva.common.Network;

import java.util.ArrayList;
import java.util.List;

/**
 * The server address list of core-pva for the pvAccess servers of mgmt and retrieval. The default list of core-pva holds
 * IPv4 and IPv6 entries, and its PVAServer refuses an IPv6 entry when IPv6 is disabled for pvAccess
 * (EPICS_PVA_ENABLE_IPV6=NO), so a server could not start with the default list and IPv6 disabled.
 */
public final class PvaServerAddresses {
    private static final Logger logger = LogManager.getLogger(PvaServerAddresses.class.getName());

    private PvaServerAddresses() {}

    /**
     * When IPv6 is disabled for pvAccess, takes the IPv6 entries out of PVASettings.EPICS_PVAS_INTF_ADDR_LIST and logs
     * them. An entry that cannot be parsed stays, and a list that would keep no entry stays as it is, so that core-pva
     * reports both as it does without this step. With IPv6 enabled the list is not changed. Call it before new PVAServer().
     */
    public static synchronized void removeIPv6EntriesWhenDisabled() {
        if (PVASettings.EPICS_PVA_ENABLE_IPV6) return;
        String list = PVASettings.EPICS_PVAS_INTF_ADDR_LIST;
        if (list == null || list.isBlank()) return;
        List<String> kept = new ArrayList<>();
        List<String> removed = new ArrayList<>();
        for (String entry : list.trim().split("\\s+")) {
            boolean ipv6;
            try {
                ipv6 = Network.parseAddress(entry, PVASettings.EPICS_PVAS_BROADCAST_PORT).isIPv6();
            } catch (Exception ex) {
                ipv6 = false;
            }
            (ipv6 ? removed : kept).add(entry);
        }
        if (removed.isEmpty()) return;
        if (kept.isEmpty()) {
            logger.warn("IPv6 is disabled for pvAccess and every entry of the server address list is IPv6; the list stays "
                    + list);
            return;
        }
        String remaining = String.join(" ", kept);
        logger.info("IPv6 is disabled for pvAccess; the server address list drops " + removed + " and keeps " + remaining);
        PVASettings.EPICS_PVAS_INTF_ADDR_LIST = remaining;
    }
}
