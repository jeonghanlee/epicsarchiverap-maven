package edu.stanford.slac.archiverappliance.PB.data;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.google.protobuf.ByteString;
import com.google.protobuf.Descriptors.Descriptor;
import com.google.protobuf.Message;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent;
import edu.stanford.slac.archiverappliance.PB.utils.LineEscaper;
import gov.aps.jca.dbr.DBR;
import gov.aps.jca.dbr.DBR_TIME_Byte;
import gov.aps.jca.dbr.DBR_TIME_Double;
import gov.aps.jca.dbr.DBR_TIME_Enum;
import gov.aps.jca.dbr.DBR_TIME_Float;
import gov.aps.jca.dbr.DBR_TIME_Int;
import gov.aps.jca.dbr.DBR_TIME_Short;
import gov.aps.jca.dbr.STS;
import gov.aps.jca.dbr.Severity;
import gov.aps.jca.dbr.Status;
import gov.aps.jca.dbr.TIME;
import gov.aps.jca.dbr.TimeStamp;
import org.epics.archiverappliance.ByteArray;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.common.YearSecondTimestamp;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.pva.data.PVAByteArray;
import org.epics.pva.data.PVAData;
import org.epics.pva.data.PVADoubleArray;
import org.epics.pva.data.PVAFloatArray;
import org.epics.pva.data.PVAInt;
import org.epics.pva.data.PVAIntArray;
import org.epics.pva.data.PVALong;
import org.epics.pva.data.PVAShortArray;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.PVAStructureArray;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Supplier;
import java.util.stream.Stream;

/**
 * The archived event of every numeric array type, built from a Channel Access value and from a PV Access structure,
 * against the bytes that the generated message class and the stream form of the line escape give for the same content.
 * The values hold negative numbers and the bytes 0x0A, 0x0D and 0x1B, which the escape doubles; the fields are those
 * the engine adds, whose name of 13 characters and value of 10 characters put 0x0D and 0x0A into the lengths.
 */
class VectorRawFormTest {
    private static final Instant AT = Instant.parse("2026-06-15T12:34:56.123456789Z");
    private static final int SEVERITY = 2;
    private static final int STATUS = 7;
    /** The fields of the first sample after startup, as PVMetrics adds them. */
    private static final String[][] STARTUP_FIELDS = {
        {"cnxlostepsecs", "1797800000"}, {"cnxregainedepsecs", "1797800123"}, {"startup", "true"}
    };

    /** One array type on one path. */
    private record Case(
            String name,
            Supplier<DBRTimeEvent> event,
            Message expected,
            BiFunction<Short, ByteArray, DBRTimeEvent> reader,
            List<?> values) {
        @Override
        public String toString() {
            return name;
        }
    }

    private static <D extends DBR> D ca(D dbr) {
        ((TIME) dbr).setTimeStamp(new TimeStamp(AT.getEpochSecond() - 631152000L, AT.getNano()));
        ((STS) dbr).setSeverity(Severity.forValue(SEVERITY));
        ((STS) dbr).setStatus(Status.forValue(STATUS));
        return dbr;
    }

    private static PVAStructure pva(PVAData value, int severity, int status) {
        return new PVAStructure(
                "",
                "epics:nt/NTScalarArray:1.0",
                value,
                new PVAStructure("alarm", "alarm_t", new PVAInt("severity", severity), new PVAInt("status", status)),
                new PVAStructure(
                        "timeStamp",
                        "time_t",
                        new PVALong("secondsPastEpoch", false, AT.getEpochSecond()),
                        new PVAInt("nanoseconds", AT.getNano()),
                        new PVAInt("userTag", 0)));
    }

    private static YearSecondTimestamp time() {
        return TimeUtils.convertToYearSecondTimestamp(AT);
    }

    private static final int[] INTS = {0, 1, -1, 0x0A0D1B0A, Integer.MIN_VALUE, Integer.MAX_VALUE, 10, 13, 27};
    /** Zigzag encoding turns 5, -7 and -14 into 0x0A, 0x0D and 0x1B. */
    private static final short[] SHORTS = {0, 1, -1, 5, -7, -14, Short.MIN_VALUE, Short.MAX_VALUE, 0x0A0D};
    private static final float[] FLOATS = {0f, -1.5f, Float.intBitsToFloat(0x0A0D1B0A), Float.NaN, Float.MAX_VALUE};
    private static final double[] DOUBLES = {
        0d, -2.5d, Double.longBitsToDouble(0x0A0D1B0A0A0D1B0AL), Double.NaN, Double.MIN_VALUE
    };
    private static final byte[] BYTES = {0x0A, 0x0D, 0x1B, -1, 0, 1, 127, -128};

    private static List<Integer> ints(int... values) {
        List<Integer> list = new ArrayList<>();
        for (int value : values) list.add(value);
        return list;
    }

    private static List<Integer> shortsAsInts() {
        List<Integer> list = new ArrayList<>();
        for (short value : SHORTS) list.add((int) value);
        return list;
    }

    private static List<Object> boxed(Object array) {
        List<Object> list = new ArrayList<>();
        for (int i = 0; i < java.lang.reflect.Array.getLength(array); i++) {
            list.add(java.lang.reflect.Array.get(array, i));
        }
        return list;
    }

    private static Message intMessage() {
        return EPICSEvent.VectorInt.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .addAllVal(ints(INTS))
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static Message shortMessage() {
        return EPICSEvent.VectorShort.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .addAllVal(shortsAsInts())
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static Message enumMessage() {
        return EPICSEvent.VectorEnum.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .addAllVal(shortsAsInts())
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static Message floatMessage() {
        List<Float> list = new ArrayList<>();
        for (float value : FLOATS) list.add(value);
        return EPICSEvent.VectorFloat.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .addAllVal(list)
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static Message doubleMessage() {
        List<Double> list = new ArrayList<>();
        for (double value : DOUBLES) list.add(value);
        return EPICSEvent.VectorDouble.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .addAllVal(list)
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static Message byteMessage() {
        return EPICSEvent.VectorChar.newBuilder()
                .setSecondsintoyear(time().getSecondsintoyear())
                .setNano(time().getNano())
                .setVal(ByteString.copyFrom(BYTES))
                .setSeverity(SEVERITY)
                .setStatus(STATUS)
                .build();
    }

    private static PVAStructureArray enumArray() {
        PVAStructure[] elements = new PVAStructure[SHORTS.length];
        for (int i = 0; i < SHORTS.length; i++) {
            elements[i] = new PVAStructure("", "enum_t", new PVAInt("index", SHORTS[i]));
        }
        return new PVAStructureArray("value", new PVAStructure("", "enum_t", new PVAInt("index", 0)), elements);
    }

    static Stream<Case> cases() {
        return Stream.of(
                new Case("int from Channel Access", () -> new PBVectorInt(ca(new DBR_TIME_Int(INTS.clone()))),
                        intMessage(), PBVectorInt::new, boxed(INTS)),
                new Case("int from PV Access",
                        () -> new PBVectorInt(pva(new PVAIntArray("value", false, INTS.clone()), SEVERITY, STATUS)),
                        intMessage(), PBVectorInt::new, boxed(INTS)),
                new Case("short from Channel Access", () -> new PBVectorShort(ca(new DBR_TIME_Short(SHORTS.clone()))),
                        shortMessage(), PBVectorShort::new, shortsAsInts()),
                new Case("short from PV Access",
                        () -> new PBVectorShort(pva(new PVAShortArray("value", false, SHORTS.clone()), SEVERITY, STATUS)),
                        shortMessage(), PBVectorShort::new, shortsAsInts()),
                new Case("enum from Channel Access", () -> new PBVectorEnum(ca(new DBR_TIME_Enum(SHORTS.clone()))),
                        enumMessage(), PBVectorEnum::new, shortsAsInts()),
                new Case("enum from PV Access", () -> new PBVectorEnum(pva(enumArray(), SEVERITY, STATUS)),
                        enumMessage(), PBVectorEnum::new, shortsAsInts()),
                new Case("float from Channel Access", () -> new PBVectorFloat(ca(new DBR_TIME_Float(FLOATS.clone()))),
                        floatMessage(), PBVectorFloat::new, boxed(FLOATS)),
                new Case("float from PV Access",
                        () -> new PBVectorFloat(pva(new PVAFloatArray("value", FLOATS.clone()), SEVERITY, STATUS)),
                        floatMessage(), PBVectorFloat::new, boxed(FLOATS)),
                new Case("double from Channel Access",
                        () -> new PBVectorDouble(ca(new DBR_TIME_Double(DOUBLES.clone()))),
                        doubleMessage(), PBVectorDouble::new, boxed(DOUBLES)),
                new Case("double from PV Access",
                        () -> new PBVectorDouble(pva(new PVADoubleArray("value", DOUBLES.clone()), SEVERITY, STATUS)),
                        doubleMessage(), PBVectorDouble::new, boxed(DOUBLES)),
                new Case("byte from Channel Access", () -> new PBVectorByte(ca(new DBR_TIME_Byte(BYTES.clone()))),
                        byteMessage(), PBVectorByte::new, boxed(BYTES)),
                new Case("byte from PV Access",
                        () -> new PBVectorByte(pva(new PVAByteArray("value", false, BYTES.clone()), SEVERITY, STATUS)),
                        byteMessage(), PBVectorByte::new, boxed(BYTES)));
    }

    /** The escaped bytes of a message by the stream form of the escape, which the event classes do not use. */
    private static byte[] escaped(Message message) {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            LineEscaper.escapeNewLines(message.toByteArray(), out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new AssertionError(ex);
        }
    }

    private static Message withField(Message message, String name, String value) {
        Descriptor type = message.getDescriptorForType();
        return message.toBuilder()
                .addRepeatedField(
                        type.findFieldByName("fieldvalues"),
                        EPICSEvent.FieldValue.newBuilder().setName(name).setVal(value).build())
                .build();
    }

    private static Message withActualChange(Message message, boolean actualChange) {
        return message.toBuilder()
                .setField(message.getDescriptorForType().findFieldByName("fieldactualchange"), actualChange)
                .build();
    }

    private static byte[] raw(DBRTimeEvent event) {
        return event.getRawForm().toBytes();
    }

    /** Record fields as a PV carries them; the unit holds the three bytes that the escape doubles. */
    private static LinkedHashMap<String, String> metadata() {
        LinkedHashMap<String, String> fields = new LinkedHashMap<>();
        fields.put("HIHI", "10.0");
        fields.put("EGU", "\n\r\033 units");
        return fields;
    }

    /** What an event read back from those bytes answers, and what the built event answers without its parsed message. */
    private static void assertAnswers(
            String stage, Case c, DBRTimeEvent built, HashMap<String, String> fields, boolean actualChange) {
        DBRTimeEvent read = c.reader().apply(time().getYear(), new ByteArray(raw(built)));
        for (DBRTimeEvent event : List.of(built, read)) {
            String who = stage + (event == built ? ", the built event" : ", the event read from the bytes");
            assertEquals(AT, event.getEventTimeStamp(), who);
            assertEquals(AT.getEpochSecond(), event.getEpochSeconds(), who);
            assertEquals(SEVERITY, event.getSeverity(), who);
            assertEquals(STATUS, event.getStatus(), who);
            assertEquals(0, event.getRepeatCount(), who);
            assertEquals(c.values().size(), event.getElementCount(), who);
            assertEquals(fields, event.getFields(), who);
            assertEquals(!fields.isEmpty(), event.hasFieldValues(), who);
            assertEquals(actualChange, event.isActualChange(), who);
            assertEquals(fields.get("startup"), event.getFieldValue("startup"), who);
        }
        assertEquals(c.values().toString(), read.getSampleValue().getValues().toString(), stage + ", the values read back");
    }

    @ParameterizedTest
    @MethodSource("cases")
    void theRawFormEqualsTheBuilderAtEveryStageOfTheEnginePath(Case c) {
        DBRTimeEvent event = c.event().get();
        Message expected = c.expected();
        assertArrayEquals(escaped(expected), raw(event), "with no field");
        assertAnswers("with no field", c, event, new HashMap<>(), false);

        HashMap<String, String> set = new HashMap<>(metadata());
        event.setFieldValues(set, false);
        for (String name : set.keySet()) expected = withField(expected, name, set.get(name));
        expected = withActualChange(expected, false);
        assertArrayEquals(escaped(expected), raw(event), "after setFieldValues");
        HashMap<String, String> fields = new HashMap<>(set);
        assertAnswers("after setFieldValues", c, event, fields, false);

        for (String[] field : STARTUP_FIELDS) {
            event.addFieldValue(field[0], field[1]);
            expected = withField(expected, field[0], field[1]);
            fields.put(field[0], field[1]);
        }
        assertArrayEquals(escaped(expected), raw(event), "after addFieldValue");
        assertAnswers("after addFieldValue", c, event, fields, false);
        assertEquals(c.values().toString(), event.getSampleValue().getValues().toString(), "the values of the built event");
    }

    @Test
    void addFieldValueAloneWritesNoActualChange() {
        DBRTimeEvent event = new PBVectorInt(ca(new DBR_TIME_Int(INTS.clone())));
        Message expected = intMessage();
        for (String[] field : STARTUP_FIELDS) {
            event.addFieldValue(field[0], field[1]);
            expected = withField(expected, field[0], field[1]);
        }
        assertArrayEquals(escaped(expected), raw(event));
        assertFalse(event.isActualChange());
        assertEquals("1797800000", event.getFieldValue("cnxlostepsecs"));
        assertNull(event.getFieldValue("absent"));
    }

    @Test
    void aSecondSetFieldValuesKeepsTheEarlierFieldsAndWritesOneActualChange() {
        DBRTimeEvent event = new PBVectorDouble(ca(new DBR_TIME_Double(DOUBLES.clone())));
        Message expected = doubleMessage();
        HashMap<String, String> first = new HashMap<>(metadata());
        event.setFieldValues(first, true);
        for (String name : first.keySet()) expected = withField(expected, name, first.get(name));
        assertTrue(event.isActualChange());
        event.addFieldValue("startup", "true");
        expected = withField(expected, "startup", "true");
        HashMap<String, String> second = new HashMap<>();
        second.put("HIHI", "11.0");
        event.setFieldValues(second, false);
        expected = withActualChange(withField(expected, "HIHI", "11.0"), false);
        assertArrayEquals(escaped(expected), raw(event));
        assertFalse(event.isActualChange());
        assertEquals("11.0", event.getFields().get("HIHI"), "of two fields of one name the map keeps the later one");
        assertEquals("10.0", event.getFieldValue("HIHI"), "the first field of a name answers a read by name");
    }

    @Test
    void anEmptyFieldMapStillWritesTheActualChange() {
        DBRTimeEvent event = new PBVectorShort(pva(new PVAShortArray("value", false, SHORTS.clone()), SEVERITY, STATUS));
        event.setFieldValues(new HashMap<>(), false);
        assertArrayEquals(escaped(withActualChange(shortMessage(), false)), raw(event));
        assertFalse(event.hasFieldValues());
    }

    @Test
    void anEmptyArrayAndANegativeAlarmEqualTheBuilder() {
        DBRTimeEvent ints = new PBVectorInt(pva(new PVAIntArray("value", false), -1, -2));
        assertArrayEquals(
                escaped(EPICSEvent.VectorInt.newBuilder()
                        .setSecondsintoyear(time().getSecondsintoyear())
                        .setNano(time().getNano())
                        .setSeverity(-1)
                        .setStatus(-2)
                        .build()),
                raw(ints),
                "a packed field with no element is left out");
        assertEquals(0, ints.getElementCount());
        assertEquals(-1, ints.getSeverity());
        assertEquals(-2, ints.getStatus());

        DBRTimeEvent bytes = new PBVectorByte(pva(new PVAByteArray("value", false), 0, 0));
        assertArrayEquals(
                escaped(EPICSEvent.VectorChar.newBuilder()
                        .setSecondsintoyear(time().getSecondsintoyear())
                        .setNano(time().getNano())
                        .setVal(ByteString.EMPTY)
                        .build()),
                raw(bytes),
                "a bytes field with no element is written, and an alarm of zero is left out");
        assertEquals(0, bytes.getElementCount());
    }

    @Test
    void aSetterThatParsesKeepsTheBytesOfTheBuilder() {
        DBRTimeEvent event = new PBVectorFloat(ca(new DBR_TIME_Float(FLOATS.clone())));
        event.addFieldValue("startup", "true");
        event.setRepeatCount(3);
        Message expected = withField(floatMessage(), "startup", "true").toBuilder()
                .setField(EPICSEvent.VectorFloat.getDescriptor().findFieldByName("repeatcount"), 3)
                .build();
        assertArrayEquals(escaped(expected), raw(event));
        assertEquals(3, event.getRepeatCount());
        assertEquals(FLOATS.length, event.getElementCount());
        event.addFieldValue("cnxlostepsecs", "0");
        assertArrayEquals(escaped(withField(expected, "cnxlostepsecs", "0")), raw(event), "a field added after the setter");
        assertEquals(2, event.getFields().size());
    }
}
