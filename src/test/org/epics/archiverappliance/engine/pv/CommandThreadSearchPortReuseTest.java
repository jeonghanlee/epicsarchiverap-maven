package org.epics.archiverappliance.engine.pv;

import org.epics.pva.common.Network;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.net.Inet4Address;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.StandardProtocolFamily;
import java.nio.channels.DatagramChannel;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * No UDP socket that binds port 0 after the CA command threads exist may get the search port of a command
 * thread. The pvAccess client of the engine opens its UDP sockets with Network.createUDP, bound to the
 * wildcard address of each family with SO_REUSEADDR set. When a CA search socket keeps SO_REUSEADDR, the
 * kernel can give its port to such a socket, and a unicast search reply to that port reaches only one of
 * the two, so the channels of that command thread never connect. The test builds 200 command threads with
 * EngineContext.createCommandThreads, then binds 10000 sockets the way the pvAccess client binds its own,
 * half per address family, and requires that none holds a command thread's search port.
 */
public class CommandThreadSearchPortReuseTest {
    private static final int COMMAND_THREADS = 200;
    private static final int LATER_SOCKETS = 10000;

    @Test
    public void laterSocketsNeverGetACommandThreadSearchPort() throws Exception {
        JCACommandThread[] threads = EngineContext.createCommandThreads(COMMAND_THREADS);
        List<DatagramChannel> sockets = new ArrayList<>();
        try {
            Map<Integer, Integer> threadForPort = new HashMap<>();
            for (int thread = 0; thread < threads.length; thread++) {
                threadForPort.put(threads[thread].getSearchPort(), thread);
            }
            InetAddress wildcard4 = InetAddress.getByName("0.0.0.0");
            InetAddress wildcard6 = InetAddress.getByName("::");
            Assertions.assertInstanceOf(Inet4Address.class, wildcard4);
            Assertions.assertInstanceOf(Inet6Address.class, wildcard6);

            List<String> taken = new ArrayList<>();
            for (int socket = 0; socket < LATER_SOCKETS; socket++) {
                boolean ipv6 = socket % 2 == 1;
                DatagramChannel channel = Network.createUDP(
                        ipv6 ? StandardProtocolFamily.INET6 : StandardProtocolFamily.INET,
                        ipv6 ? wildcard6 : wildcard4,
                        0);
                sockets.add(channel);
                int port = ((InetSocketAddress) channel.getLocalAddress()).getPort();
                Integer thread = threadForPort.get(port);
                if (thread != null) {
                    taken.add("socket " + socket + " (" + (ipv6 ? "IPv6" : "IPv4") + ") on port " + port
                            + " of command thread " + thread);
                }
            }
            Assertions.assertEquals(List.of(), taken, "sockets that got the search port of a CA command thread");
        } finally {
            for (DatagramChannel channel : sockets) {
                channel.close();
            }
            for (JCACommandThread thread : threads) {
                thread.destroyUnstartedContext();
            }
        }
    }
}
