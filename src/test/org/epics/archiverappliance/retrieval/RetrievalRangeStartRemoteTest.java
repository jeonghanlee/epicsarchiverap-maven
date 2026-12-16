package org.epics.archiverappliance.retrieval;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

import org.epics.archiverappliance.config.ApplianceInfo;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.exception.ConfigException;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;

/**
 * The answer of every operator of the registry for a PV whose samples lie on another appliance: a PV of another
 * appliance of the cluster (R1, R2), a failover appliance (R3, R4) and {@code MergeDedupStoragePlugin} (R5, R6),
 * each over a range from 01:20:00, which starts at no sample, and one from 01:15:00, which starts at a sample. The
 * other appliance is {@link RangeStartOtherAppliance}, a process of its own behind a real HTTP server; this
 * appliance knows it as its cluster and its failover check would. The controls lie on this appliance, so that no
 * control passes through the other appliance. The cases and the checks P1, P2 and P9 are those of the test contract
 * of M37 in the milestone register.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class RetrievalRangeStartRemoteTest extends RangeStartAnswers {
    /** This appliance, with the other appliance in its cluster and a failover server for one PV. */
    static final class FrontConfig extends ConfigServiceForTests {
        final Map<String, String> failover = new HashMap<>();

        FrontConfig() throws ConfigException {
            super(-1);
        }

        void addAppliance(ApplianceInfo info) {
            appliances.put(info.getIdentity(), info);
        }

        @Override
        public String getFailoverApplianceURL(String pvName) {
            return failover.get(pvName);
        }
    }

    @TempDir
    static Path root;

    FrontConfig front;
    Process other;
    String otherBase;
    String countURL;

    @BeforeAll
    void setup() throws Exception {
        front = new FrontConfig();
        config = front;
        servlet = ServletTransportFixture.initServlet(front);
        stores = new RangeStartStores(front, root.resolve("front"));
        String java = Path.of(System.getProperty("java.home"), "bin", "java").toString();
        other = new ProcessBuilder(java, "-cp", System.getProperty("java.class.path"),
                        RangeStartOtherAppliance.class.getName(), root.resolve("other").toString())
                .redirectError(new File("target", "range-start-other-appliance.log"))
                .start();
        BufferedReader out = new BufferedReader(new InputStreamReader(other.getInputStream(), StandardCharsets.UTF_8));
        CompletableFuture<Integer> port = CompletableFuture.supplyAsync(() -> {
            try {
                for (String line = out.readLine(); line != null; line = out.readLine()) {
                    if (line.startsWith("PORT ")) return Integer.parseInt(line.substring(5).trim());
                }
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
            throw new IllegalStateException("the other appliance ended before it named its port");
        });
        otherBase = "http://127.0.0.1:" + port.get(60, TimeUnit.SECONDS) + "/retrieval";
        countURL = otherBase.replace("/retrieval", "/count");

        long[] cluster = span(0, 3 * HOUR - 1, 4800);
        long[] both = span(0, 3 * HOUR - 1, 4800);
        ApplianceInfo remote = new ApplianceInfo("remote1", otherBase + "/../mgmt/bpl", otherBase + "/../engine/bpl",
                otherBase + "/bpl", otherBase + "/../etl/bpl", "localhost:16671", otherBase);
        front.addAppliance(remote);
        PVTypeInfo typeInfo = new PVTypeInfo("RangeStart:G", ArchDBRTypes.DBR_SCALAR_DOUBLE, true, 1);
        typeInfo.setApplianceIdentity("remote1");
        typeInfo.setDataStores(new String[] {stores.url("RangeStart_G_unused", "PARTITION_HOUR")});
        front.updateTypeInfoForPV("RangeStart:G", typeInfo);
        front.registerPVToAppliance("RangeStart:G", remote);
        stores.samples.put("RangeStart:G", cluster);

        String failoverLocal = stores.url("RangeStart_H", "PARTITION_HOUR");
        stores.write(failoverLocal, "RangeStart:H", span(5000, 3 * HOUR - 1));
        stores.register("RangeStart:H", failoverLocal);
        front.failover.put("RangeStart:H", otherBase + "?mergeDuringRetrieval=true");
        stores.samples.put("RangeStart:H", both);

        String dest = stores.url("RangeStart_I", "PARTITION_HOUR");
        stores.write(dest, "RangeStart:I", span(5000, 3 * HOUR - 1));
        String otherSpec = "pbraw://localhost?name=MTS&rawURL="
                + URLEncoder.encode(otherBase + "/data/getData.raw", StandardCharsets.UTF_8);
        stores.register("RangeStart:I", "merge://localhost?name=MTS&dest=" + URLEncoder.encode(dest, StandardCharsets.UTF_8)
                + "&other=" + URLEncoder.encode(otherSpec, StandardCharsets.UTF_8));
        stores.samples.put("RangeStart:I", both);
    }

    @AfterAll
    void cleanup() throws Exception {
        if (other != null) {
            other.getOutputStream().close();
            if (!other.waitFor(30, TimeUnit.SECONDS)) other.destroyForcibly();
        }
        if (front != null) front.shutdownNow();
    }

    int otherRequests() throws Exception {
        try (var in = URI.create(countURL).toURL().openStream()) {
            return Integer.parseInt(new String(in.readAllBytes(), StandardCharsets.UTF_8).trim());
        }
    }

    List<Case> cases() {
        long end = 3 * HOUR - 1;
        List<Case> cases = new ArrayList<>();
        String[][] readings = {{"R1", "RangeStart:G"}, {"R3", "RangeStart:H"}, {"R5", "RangeStart:I"}};
        for (String[] reading : readings) {
            int n = Integer.parseInt(reading[0].substring(1));
            cases.add(new Case("R" + n, reading[1], 4800, end, 4799L, List.of("P1", "P9")));
            cases.add(new Case("R" + (n + 1), reading[1], 4500, end, null, List.of("P2", "P9")));
        }
        return cases;
    }

    @TestFactory
    Stream<DynamicTest> answersByTheRuleThroughAnotherAppliance() {
        List<DynamicTest> tests = new ArrayList<>();
        for (Case c : cases()) {
            for (String pp : operators()) {
                tests.add(DynamicTest.dynamicTest(c.id() + " " + c.checks().get(0) + " " + pp,
                        () -> assertAnswer(expected(c, pp), json(c.pv(), pp, c.from(), c.to()), c.id() + " " + pp)));
            }
            tests.add(DynamicTest.dynamicTest(c.id() + " P9 the other appliance served the case", () -> {
                int before = otherRequests();
                answers.clear();
                json(c.pv(), "mean_3600", c.from(), c.to());
                int after = otherRequests();
                assertTrue(after > before, c.id() + " requests to the other appliance: before " + before + ", after " + after);
            }));
        }
        return tests.stream();
    }
}
