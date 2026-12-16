package org.epics.archiverappliance.retrieval;

import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

import org.epics.archiverappliance.common.BasicContext;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigService;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.StoragePluginURLParser;
import org.epics.archiverappliance.data.ScalarValue;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.utils.simulation.SimulationEvent;

import edu.stanford.slac.archiverappliance.PlainPB.PlainPBStoragePlugin;

/**
 * The stores of the range start tests: samples written as one sample a second, each holding its time in seconds
 * from {@link RangeStartAnswers#BASE} as its value, and the type information that names the stores of a PV.
 */
final class RangeStartStores {
    final ConfigService config;
    final Path root;
    /** The samples of each PV written here, in seconds from BASE, in time order. */
    final Map<String, long[]> samples = new HashMap<>();

    RangeStartStores(ConfigService config, Path root) {
        this.config = config;
        this.root = root;
    }

    String url(String name, String granularity) {
        return "pb://localhost?name=" + name + "&rootFolder=" + root.resolve(name) + "&partitionGranularity="
                + granularity;
    }

    /** Writes the samples, given in seconds from BASE, to the store, one stream for each year. */
    void write(String url, String pv, long[] seconds) throws Exception {
        if (seconds.length == 0) return;
        PlainPBStoragePlugin store = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(url, config);
        TreeMap<Short, ArrayListEventStream> byYear = new TreeMap<>();
        for (long s : seconds) {
            long epoch = RangeStartAnswers.BASE + s;
            short year = TimeUtils.computeYearForEpochSeconds(epoch);
            int intoYear = (int) (epoch - TimeUtils.getStartOfYearInSeconds(year));
            byYear.computeIfAbsent(year, y -> new ArrayListEventStream(
                            seconds.length, new RemotableEventStreamDesc(ArchDBRTypes.DBR_SCALAR_DOUBLE, pv, y)))
                    .add(new SimulationEvent(
                            intoYear, year, ArchDBRTypes.DBR_SCALAR_DOUBLE, new ScalarValue<Double>((double) s)));
        }
        try (BasicContext context = new BasicContext()) {
            for (ArrayListEventStream data : byYear.values()) store.appendData(context, pv, data);
        }
    }

    /**
     * A PV of the given scalar type in one store of hourly partitions, one sample a second from first to last (seconds
     * from BASE) without the seconds in skip, each holding the value {@link #typedValue} gives for its second.
     */
    void hourlyTyped(String pv, ArchDBRTypes type, long first, long last, long... skip) throws Exception {
        String url = url(pv.replace(':', '_'), "PARTITION_HOUR");
        PlainPBStoragePlugin store = (PlainPBStoragePlugin) StoragePluginURLParser.parseStoragePlugin(url, config);
        ArrayListEventStream data = new ArrayListEventStream(
                (int) (last - first + 1), new RemotableEventStreamDesc(type, pv, (short) 2011));
        java.util.Set<Long> without = java.util.Arrays.stream(skip).boxed().collect(java.util.stream.Collectors.toSet());
        for (long s = first; s <= last; s++) {
            if (without.contains(s)) continue;
            data.add(new SimulationEvent((int) s, (short) 2011, type, typedValue(type, s)));
        }
        try (BasicContext context = new BasicContext()) {
            store.appendData(context, pv, data);
        }
        register(pv, type, url);
    }

    /** The value of the sample of the given second for a PV of the given scalar type; a byte holds the second modulo 100. */
    static ScalarValue<?> typedValue(ArchDBRTypes type, long second) {
        return switch (type) {
            case DBR_SCALAR_FLOAT -> new ScalarValue<Float>((float) second);
            case DBR_SCALAR_INT -> new ScalarValue<Integer>((int) second);
            case DBR_SCALAR_SHORT, DBR_SCALAR_ENUM -> new ScalarValue<Short>((short) second);
            case DBR_SCALAR_BYTE -> new ScalarValue<Byte>((byte) (second % 100));
            case DBR_SCALAR_DOUBLE -> new ScalarValue<Double>((double) second);
            default -> throw new IllegalArgumentException(type.toString());
        };
    }

    /** Names the stores of the PV and registers it to this appliance. */
    void register(String pv, String... urls) throws Exception {
        register(pv, ArchDBRTypes.DBR_SCALAR_DOUBLE, urls);
    }

    void register(String pv, ArchDBRTypes type, String... urls) throws Exception {
        PVTypeInfo typeInfo = new PVTypeInfo(pv, type, true, 1);
        typeInfo.setApplianceIdentity(config.getMyApplianceInfo().getIdentity());
        typeInfo.setDataStores(urls);
        config.updateTypeInfoForPV(pv, typeInfo);
        config.registerPVToAppliance(pv, config.getMyApplianceInfo());
    }

    /** A PV of one store of hourly partitions that holds the given samples. */
    void hourly(String pv, long[] seconds) throws Exception {
        String url = url(pv.replace(':', '_'), "PARTITION_HOUR");
        write(url, pv, seconds);
        register(pv, url);
        samples.put(pv, seconds);
    }
}
