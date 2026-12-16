package org.epics.archiverappliance.retrieval;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import org.epics.archiverappliance.config.ConfigServiceForTests;

import com.sun.net.httpserver.HttpServer;

/**
 * The other appliance of {@link RetrievalRangeStartRemoteTest}, run in a process of its own because
 * {@link DataRetrievalServlet} keeps its configuration in a static field. It writes the samples of its PVs, serves
 * its retrieval servlet over a real HTTP server on the loopback address, prints {@code PORT <n>} and runs until its
 * standard input closes. {@code /count} answers the number of data requests it has served.
 *
 * <p>Usage: {@code RangeStartOtherAppliance <folder for its stores>}
 */
public final class RangeStartOtherAppliance {
    private RangeStartOtherAppliance() {}

    public static void main(String[] args) throws Exception {
        Path root = Path.of(args[0]);
        ConfigServiceForTests config = new ConfigServiceForTests(-1);
        RangeStartStores stores = new RangeStartStores(config, root);
        long hour = RangeStartAnswers.HOUR;
        stores.hourly("RangeStart:G", RangeStartAnswers.span(0, 3 * hour - 1, 4800));
        stores.hourly("RangeStart:H", RangeStartAnswers.span(0, 4999, 4800));
        stores.hourly("RangeStart:I", RangeStartAnswers.span(0, 4999, 4800));
        DataRetrievalServlet servlet = ServletTransportFixture.initServlet(config);
        AtomicInteger calls = new AtomicInteger();
        HttpServer http = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        http.createContext("/retrieval/data/", exchange -> {
            calls.incrementAndGet();
            String path = exchange.getRequestURI().getPath().substring("/retrieval/data/".length());
            Map<String, String> query = new LinkedHashMap<>();
            String raw = exchange.getRequestURI().getRawQuery();
            if (raw != null) {
                for (String pair : raw.split("&")) {
                    int eq = pair.indexOf('=');
                    if (eq < 0) continue;
                    query.put(URLDecoder.decode(pair.substring(0, eq), StandardCharsets.UTF_8),
                            URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8));
                }
            }
            ServletTransportFixture.Response response = new ServletTransportFixture.Response();
            try {
                servlet.doGet(ServletTransportFixture.request(path, query), response.transport);
            } catch (Exception e) {
                e.printStackTrace();
                response.status = 500;
            }
            byte[] bytes = response.bytes.toByteArray();
            exchange.sendResponseHeaders(response.status, bytes.length == 0 ? -1 : bytes.length);
            try (OutputStream out = exchange.getResponseBody()) {
                out.write(bytes);
            }
        });
        http.createContext("/count", exchange -> {
            byte[] bytes = String.valueOf(calls.get()).getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream out = exchange.getResponseBody()) {
                out.write(bytes);
            }
        });
        http.start();
        System.out.println("PORT " + http.getAddress().getPort());
        System.out.flush();
        while (System.in.read() >= 0) {
            // Serves until the test closes the standard input.
        }
        http.stop(0);
        config.shutdownNow();
        System.exit(0);
    }
}
