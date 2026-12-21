package org.epics.archiverappliance.engine.pv;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import gov.aps.jca.CAStatus;
import gov.aps.jca.Channel;
import gov.aps.jca.Context;
import gov.aps.jca.Monitor;
import gov.aps.jca.dbr.DBRType;
import gov.aps.jca.dbr.DBR_CTRL_Int;
import gov.aps.jca.dbr.DBR_TIME_Int;
import gov.aps.jca.dbr.Severity;
import gov.aps.jca.dbr.Status;
import gov.aps.jca.dbr.TimeStamp;
import gov.aps.jca.event.MonitorEvent;
import gov.aps.jca.event.MonitorListener;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.ConfigServiceForTests;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.archiverappliance.engine.ArchiveEngine;
import org.epics.archiverappliance.engine.membuf.ArrayListEventStream;
import org.epics.archiverappliance.engine.model.ArchiveChannel;
import org.epics.archiverappliance.engine.test.FakeWriter;
import org.epics.archiverappliance.mgmt.policy.PolicyConfig.SamplingMethod;
import org.epics.pva.data.PVAInt;
import org.epics.pva.data.PVAIntArray;
import org.epics.pva.data.PVALong;
import org.epics.pva.data.PVAStructure;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.time.Instant;
import java.util.BitSet;

/**
 * Feeds one monitor update of an integer waveform to the PV of a channel that the shipped engine created, for Channel
 * Access and for PV Access, and reads the event that reached the sample buffer. The update passes the conversion, the
 * rate computation, the attachment of fields, the fields of the first sample after startup and the buffer. The event
 * must arrive with its fields and with its message unparsed: a parsed message holds every element a second time.
 * The channels never connect, so no IOC is needed.
 */
class LargeArrayEventPathTest {
    private static final int[] VALUES = {1, -2, 0x0A0D1B0A, 4, 5, 6, 7, 8};
    private ConfigServiceForTests configService;

    @BeforeEach
    void setUp() throws Exception {
        configService = new ConfigServiceForTests(-1);
    }

    @AfterEach
    void tearDown() {
        if (configService != null) configService.shutdownNow();
    }

    private static Object read(Class<?> owner, String name, Object target) throws Exception {
        Field field = owner.getDeclaredField(name);
        field.setAccessible(true);
        return field.get(target);
    }

    private static void write(Class<?> owner, String name, Object target, Object value) throws Exception {
        Field field = owner.getDeclaredField(name);
        field.setAccessible(true);
        field.set(target, value);
    }

    private ArchiveChannel archive(String name, boolean usePVAccess) throws Exception {
        // The Channel Access channel archives the field HOPR, so the path attaches a record field to the event.
        ArchiveEngine.archivePV(name, 1, SamplingMethod.MONITOR, new FakeWriter(), configService,
                ArchDBRTypes.DBR_WAVEFORM_INT, null, usePVAccess ? null : new String[] {"HOPR"}, usePVAccess, !usePVAccess);
        ArchiveChannel channel = configService.getEngineContext().getChannelList().get(name);
        assertNotNull(channel, "the engine created the channel");
        return channel;
    }

    /** The one event of the sample buffer, checked for what the path must have done to it. */
    private static void assertArrivedUnparsed(ArchiveChannel channel, String attachedField) throws Exception {
        ArrayListEventStream samples = channel.getSampleBuffer().getCurrentSamples();
        assertEquals(1, samples.size(), "the update reached the sample buffer");
        Event event = samples.get(0);
        assertEquals("edu.stanford.slac.archiverappliance.PB.data.PBVectorInt", event.getClass().getName());
        DBRTimeEvent sample = (DBRTimeEvent) event;
        assertEquals("true", sample.getFields().get("startup"), "the fields of the first sample after startup");
        assertNotNull(sample.getFields().get("cnxregainedepsecs"));
        assertNotNull(sample.getFields().get(attachedField), "the field the path attached: " + attachedField);
        assertEquals(VALUES.length, channel.getPVMetrics().getElementCount(), "the element count the engine records");
        assertNull(read(event.getClass(), "dbevent", event), "the message of the buffered event is unparsed");
    }

    @Test
    void aChannelAccessUpdateReachesTheBufferUnparsed() throws Exception {
        ArchiveChannel channel = archive("LargeArrayEventPathTest:ca", false);
        EPICS_V3_PV pv = (EPICS_V3_PV) read(ArchiveChannel.class, "pv", channel);
        // The PV creates its channel on a command thread; the channel never connects.
        Channel caChannel = null;
        for (int i = 0; i < 200 && caChannel == null; i++) {
            caChannel = (Channel) read(EPICS_V3_PV.class, "theChannel", pv);
            if (caChannel == null) Thread.sleep(50);
        }
        assertNotNull(caChannel, "the PV created its Channel Access channel");
        // A monitor update is taken only while a subscription exists; this one stands for the Channel Access transport.
        write(EPICS_V3_PV.class, "subscription", pv, new Monitor() {
            @Override public Context getContext() { return null; }
            @Override public Channel getChannel() { return null; }
            @Override public DBRType getType() { return DBR_TIME_Int.TYPE; }
            @Override public int getCount() { return VALUES.length; }
            @Override public int getMask() { return Monitor.VALUE; }
            @Override public MonitorListener getMonitorListener() { return null; }
            @Override public void clear() {}
            @Override public void addMonitorListener(MonitorListener listener) {}
            @Override public void removeMonitorListener(MonitorListener listener) {}
            @Override public MonitorListener[] getMonitorListeners() { return new MonitorListener[0]; }
        });

        DBR_TIME_Int dbr = new DBR_TIME_Int(VALUES.clone());
        dbr.setTimeStamp(new TimeStamp());
        dbr.setSeverity(Severity.NO_ALARM);
        dbr.setStatus(Status.NO_ALARM);
        // The control response of the record, which gives the archived field its value before the first update.
        DBR_CTRL_Int control = new DBR_CTRL_Int(VALUES.length);
        control.setUpperDispLimit(91);
        control.setLowerDispLimit(-20);
        pv.processDBEProperties(control);
        pv.monitorChanged(new MonitorEvent(caChannel, dbr, CAStatus.NORMAL));

        assertArrivedUnparsed(channel, "HOPR");
    }

    @Test
    void aPVAccessUpdateReachesTheBufferUnparsed() throws Exception {
        ArchiveChannel channel = archive("LargeArrayEventPathTest:pva", true);
        EPICS_V4_PV pv = (EPICS_V4_PV) read(ArchiveChannel.class, "pv", channel);

        Instant now = Instant.now();
        PVAStructure data = new PVAStructure(
                "",
                "epics:nt/NTScalarArray:1.0",
                new PVAIntArray("value", false, VALUES.clone()),
                new PVAStructure("alarm", "alarm_t", new PVAInt("severity", 0), new PVAInt("status", 0)),
                new PVAStructure(
                        "timeStamp",
                        "time_t",
                        new PVALong("secondsPastEpoch", false, now.getEpochSecond()),
                        new PVAInt("nanoseconds", now.getNano()),
                        new PVAInt("userTag", 0)));
        // The PV prepares its field cache from the structure of the first read when it subscribes.
        Method setup = EPICS_V4_PV.class.getDeclaredMethod("setupDBRType", PVAStructure.class);
        setup.setAccessible(true);
        setup.invoke(pv, data);
        BitSet changes = new BitSet();
        changes.set(0);
        pv.handleMonitor(null, changes, new BitSet(), data);

        assertArrivedUnparsed(channel, "alarm.severity");
    }
}
