package org.epics.archiverappliance.retrieval;

import org.epics.archiverappliance.StoragePlugin;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.retrieval.pva.PvaGetPVData;
import org.epics.pva.data.nt.PVAURI;

import javax.servlet.ServletOutputStream;
import javax.servlet.WriteListener;
import javax.servlet.http.HttpServletResponse;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.lang.reflect.Proxy;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;

/**
 * Measures the retrieval heap a request needs. It writes array fixtures with the shipped fixture generator and drives
 * the real retrieval servlet, or the real pvAccess action, in this JVM under the shipped default memory protection.
 * Only the HTTP transport is substituted: the answer is counted and discarded, or, when the environment variable
 * RETRIEVAL_HEAP_PROBE_BODY names a file, also written to that file through an 8 KiB buffer. It is not a test; run it
 * with scripts/retrieval-heap/run-probe.bash, one JVM and one heap per request.
 *
 * Usage:
 *   RetrievalHeapProbe write    storeDir kind pvName dbrType endEpochSeconds...
 *   RetrievalHeapProbe http     storeDir pvNames dbrType elementCount format|forpvs from to
 *   RetrievalHeapProbe pva      storeDir pvNames dbrType elementCount from to
 *   RetrievalHeapProbe matcount matFile
 * pvNames separates several PVs by a comma or a semicolon; forpvs asks getDataForPVs.json.
 */
public final class RetrievalHeapProbe {
    private static final byte[] EVENT_MARK = "{ \"secs\"".getBytes(StandardCharsets.US_ASCII);

    private RetrievalHeapProbe() {}

    private static String storeUrl(String storeDir) {
        return "pb://localhost?name=MTS&rootFolder=" + Path.of(storeDir).toAbsolutePath()
                + "&partitionGranularity=PARTITION_YEAR";
    }

    private static ConfigServiceForTests configFor(String storeDir, String pv, ArchDBRTypes type, int elements)
            throws Exception {
        ConfigServiceForTests config = new ConfigServiceForTests(-1);
        for (String name : pv.split("[,;]")) {
            PVTypeInfo info = new PVTypeInfo(name, type, false, elements);
            info.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
            info.setDataStores(new String[] {storeUrl(storeDir)});
            config.updateTypeInfoForPV(name, info);
            config.registerPVToAppliance(name, config.getMyApplianceInfo());
        }
        config.getRetrievalRuntimeState()
                .configureMemoryProtection(RetrievalMemoryProtection.deploymentSettings(new Properties()));
        return config;
    }

    /** Counts the bytes and the JSON events of an answer without keeping them. */
    private static final class CountingOutput extends ServletOutputStream {
        long bytes;
        long events;
        private int matched;
        /** The answer is written here, through an 8 KiB buffer, only when RETRIEVAL_HEAP_PROBE_BODY names a file. */
        private final java.io.OutputStream copy;

        CountingOutput() throws java.io.IOException {
            String body = System.getenv("RETRIEVAL_HEAP_PROBE_BODY");
            copy = body == null ? null
                    : new java.io.BufferedOutputStream(new java.io.FileOutputStream(body), 8192);
        }

        @Override public boolean isReady() { return true; }
        @Override public void setWriteListener(WriteListener listener) { }
        @Override public void flush() throws java.io.IOException { if (copy != null) copy.flush(); }
        @Override public void close() throws java.io.IOException { if (copy != null) copy.close(); }
        @Override public void write(int value) {
            if (copy != null) {
                try { copy.write(value); } catch (java.io.IOException e) { throw new java.io.UncheckedIOException(e); }
            }
            bytes++;
            byte b = (byte) value;
            if (b == EVENT_MARK[matched]) {
                if (++matched == EVENT_MARK.length) {
                    events++;
                    matched = 0;
                }
            } else {
                matched = b == EVENT_MARK[0] ? 1 : 0;
            }
        }
        @Override public void write(byte[] buffer, int offset, int length) {
            for (int i = offset; i < offset + length; i++) write(buffer[i]);
        }
    }

    public static void main(String[] args) throws Exception {
        long maxHeap = Runtime.getRuntime().maxMemory();
        System.out.println("PROBE mode=" + args[0] + " maxHeap=" + maxHeap);
        int exit = switch (args[0]) {
            case "write" -> write(args);
            case "http" -> http(args);
            case "pva" -> pva(args);
            case "matcount" -> matcount(args);
            default -> throw new IllegalArgumentException(args[0]);
        };
        System.out.flush();
        System.exit(exit);
    }

    private static int write(String[] args) throws Exception {
        ConfigServiceForTests config = new ConfigServiceForTests(-1);
        StoragePlugin plugin = StoragePluginURLParser.parseStoragePlugin(storeUrl(args[1]), config);
        ArchDBRTypes type = ArchDBRTypes.valueOf(args[4]);
        long frames = 0;
        for (int i = 5; i < args.length; i++) {
            frames += AnalyzerFixtureData.generateArray(
                    args[2], args[3], plugin, Path.of("/dev/null"), Long.parseLong(args[i]), type);
        }
        System.out.println("RESULT written kind=" + args[2] + " pv=" + args[3] + " type=" + type + " frames=" + frames);
        return 0;
    }

    /** Reads a mat answer written through RETRIEVAL_HEAP_PROBE_BODY and prints the rows and columns of its fields. */
    private static int matcount(String[] args) throws Exception {
        com.jmatio.io.MatFileReader reader = new com.jmatio.io.MatFileReader(args[1]);
        com.jmatio.types.MLStructure data = (com.jmatio.types.MLStructure) reader.getMLArray("data");
        com.jmatio.types.MLArray secs = data.getField("epochSeconds");
        com.jmatio.types.MLArray values = data.getField("values");
        System.out.println("RESULT matcount file=" + args[1] + " events=" + secs.getM()
                + " valuesRows=" + values.getM() + " valuesColumns=" + values.getN());
        return 0;
    }

    private static Map<String, String> query(String pv, String from, String to) {
        Map<String, String> query = new HashMap<>();
        query.put("pv", pv);
        query.put("from", from);
        query.put("to", to);
        return query;
    }

    private static int http(String[] args) throws Exception {
        String pv = args[2];
        ConfigServiceForTests config =
                configFor(args[1], pv, ArchDBRTypes.valueOf(args[3]), Integer.parseInt(args[4]));
        DataRetrievalServlet servlet = ServletTransportFixture.initServlet(config);
        CountingOutput output = new CountingOutput();
        StringWriter text = new StringWriter();
        int[] status = {200};
        String[] message = {null};
        boolean[] committed = {false};
        HttpServletResponse response = (HttpServletResponse) Proxy.newProxyInstance(
                HttpServletResponse.class.getClassLoader(), new Class<?>[] {HttpServletResponse.class},
                (proxy, method, a) -> switch (method.getName()) {
                    case "getOutputStream" -> output;
                    case "getWriter" -> new PrintWriter(text);
                    case "isCommitted" -> committed[0];
                    case "flushBuffer" -> { committed[0] = true; yield null; }
                    case "reset" -> null;
                    case "sendError" -> { status[0] = (int) a[0];
                        message[0] = a.length > 1 ? (String) a[1] : null; yield null; }
                    case "setStatus" -> { status[0] = (int) a[0]; yield null; }
                    case "setContentType", "setHeader", "addHeader", "setCharacterEncoding", "setContentLength" -> null;
                    default -> throw new UnsupportedOperationException(method.toString());
                });
        long started = System.nanoTime();
        try {
            String path = args[5].equals("forpvs") ? "getDataForPVs.json" : "getData." + args[5];
            servlet.doGet(ServletTransportFixture.request(path, query(pv, args[6], args[7])), response);
        } catch (java.io.IOException interrupted) {
            // The servlet ends a committed answer this way; report the cause and leave without waiting for threads.
            output.close();
            System.out.println("RESULT http pv=" + pv + " format=" + args[5] + " interrupted=" + interrupted.getCause()
                    + " bytes=" + output.bytes);
            return 0;
        }
        output.close();
        System.out.println("RESULT http pv=" + pv + " format=" + args[5] + " status=" + status[0]
                + " bytes=" + output.bytes + " jsonEvents=" + output.events
                + " millis=" + (System.nanoTime() - started) / 1_000_000 + " message=" + message[0]);
        return 0;
    }

    private static int pva(String[] args) throws Exception {
        String pv = args[2];
        ConfigServiceForTests config =
                configFor(args[1], pv, ArchDBRTypes.valueOf(args[3]), Integer.parseInt(args[4]));
        PvaGetPVData action = new PvaGetPVData();
        long started = System.nanoTime();
        try {
            org.epics.pva.data.PVAStructure answer = action.request(
                    new PVAURI("name", "pva", null, PvaGetPVData.NAME, query(pv, args[5], args[6])), config);
            long millis = (System.nanoTime() - started) / 1_000_000;
            org.epics.pva.data.PVAStringArray labels = answer.get("labels");
            org.epics.pva.data.PVAAnyArray value = answer.get("value");
            int samples = 0;
            int firstElements = -1;
            StringBuilder perPv = new StringBuilder();
            for (org.epics.pva.data.PVAny any : value.get()) {
                org.epics.pva.data.PVAStructureArray rows = any.get();
                if (rows == null) { perPv.append("0,"); continue; }
                int before = samples;
                for (org.epics.pva.data.PVAStructure sample : rows.get()) {
                    if (samples++ == 0) {
                        Object field = sample.get("value");
                        if (field instanceof org.epics.pva.data.PVAIntArray ints) firstElements = ints.get().length;
                        if (field instanceof org.epics.pva.data.PVADoubleArray doubles) {
                            firstElements = doubles.get().length;
                        }
                        if (field instanceof org.epics.pva.data.PVAShortArray shorts) {
                            firstElements = shorts.get().length;
                        }
                    }
                }
                perPv.append(samples - before).append(",");
            }
            System.out.println("RESULT pva pv=" + pv + " labels=" + labels.get().length + " samples=" + samples
                    + " perPvSamples=" + perPv + " firstSampleElements=" + firstElements + " millis=" + millis);
        } catch (Exception failure) {
            System.out.println("RESULT pva pv=" + pv + " refused=" + failure);
        }
        return 0;
    }
}
