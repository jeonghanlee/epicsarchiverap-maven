package org.epics.archiverappliance.retrieval;

import org.epics.archiverappliance.TomcatSetup;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.json.simple.JSONObject;
import org.json.simple.JSONValue;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * The SemaphoreValve of the context.xml of the management WAR, on the real appliance of the fixture: real searches
 * above its concurrency are answered 503 at once while the permitted searches run to their end, and a search works
 * again after the permits are released. The concurrency comes from a system property of the child JVM, the way the
 * attribute of the context.xml reads it. The retrieval valves are checked by RetrievalProtectedValveNetworkTest.
 */
@Tag("integration")
public class ValveConcurrencyTest {
    private static final int CONCURRENCY = 2;
    private static final int REQUESTS = 5;
    private static final long REFUSAL_MILLIS_LIMIT = 1000;
    private static final String APPLIANCE = "appliance0";
    private static final int SEARCH_SECONDS = 5;

    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    private record Outcome(int status, long millis, String message) {}

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    @Test
    public void managementRequestsAboveTheConcurrencyAreRefusedWhileRealSearchesRun() throws Exception {
        TomcatSetup fixture = new TomcatSetup()
                .withJvmOptions("-Darchappl.valve.concurrency=" + CONCURRENCY)
                .withJmx();
        try {
            fixture.setUpWebApps("ManagementValveConcurrency");
            long idleDeadline = System.nanoTime() + Duration.ofSeconds(10).toNanos();
            long idleSince = 0;
            while (true) {
                if (fixture.currentThreadsBusy(APPLIANCE) == 0) {
                    if (idleSince == 0) idleSince = System.nanoTime();
                    if (System.nanoTime() - idleSince >= Duration.ofMillis(250).toNanos()) break;
                } else {
                    idleSince = 0;
                }
                Assertions.assertTrue(System.nanoTime() < idleDeadline,
                        "Startup requests must release the connector before the overload workload");
                Thread.sleep(25);
            }
            String missingPV = "ca://VALVE:ABSENT:" + UUID.randomUUID();
            URI uri = URI.create(ConfigServiceForTests.MGMT_URL + "/searchPV?pv=" + encode(missingPV)
                    + "&timeout=" + SEARCH_SECONDS);
            List<CompletableFuture<Outcome>> pending = new ArrayList<>();
            long sent = System.nanoTime();
            for (int i = 0; i < REQUESTS; i++) {
                pending.add(client.sendAsync(HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(30)).GET().build(),
                                HttpResponse.BodyHandlers.ofString())
                        .thenApply(response -> new Outcome(response.statusCode(),
                                (System.nanoTime() - sent) / 1_000_000, response.body())));
            }
            int maxBusy = 0;
            while (!pending.stream().allMatch(CompletableFuture::isDone)) {
                maxBusy = Math.max(maxBusy, fixture.currentThreadsBusy(APPLIANCE));
                Thread.sleep(100);
            }
            int refused = 0;
            int admitted = 0;
            for (CompletableFuture<Outcome> future : pending) {
                Outcome outcome = future.get();
                System.out.println("valve management status " + outcome.status() + " millis " + outcome.millis());
                if (outcome.status() == 503) {
                    refused++;
                    Assertions.assertTrue(outcome.millis() < REFUSAL_MILLIS_LIMIT, "Late refusal: " + outcome.millis());
                } else {
                    Assertions.assertEquals(200, outcome.status(), "A permitted search must complete");
                    JSONObject answer = (JSONObject) JSONValue.parse(outcome.message());
                    Assertions.assertNotNull(answer, "The real search must return JSON");
                    Assertions.assertEquals(missingPV, answer.get("pvName"));
                    Assertions.assertEquals(Boolean.FALSE, answer.get("found"));
                    Assertions.assertFalse(answer.containsKey("error"), "The search must wait, not fail internally");
                    long elapsed = ((Number) answer.get("elapsedMs")).longValue();
                    Assertions.assertTrue(elapsed >= SEARCH_SECONDS * 1000L, "The engine search did not wait: " + elapsed);
                    admitted++;
                }
            }
            Assertions.assertEquals(REQUESTS - CONCURRENCY, refused);
            Assertions.assertEquals(CONCURRENCY, admitted);
            Assertions.assertTrue(maxBusy >= CONCURRENCY, "Concurrent searches must have occupied the connector");
            HttpResponse<String> recovery = client.send(HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(30))
                    .GET().build(), HttpResponse.BodyHandlers.ofString());
            Assertions.assertEquals(200, recovery.statusCode(), "A search must work after the permits are released");
            System.out.println("valve management maxBusyThreads " + maxBusy + " recoveryStatus " + recovery.statusCode());
        } finally {
            fixture.tearDown();
        }
    }
}
