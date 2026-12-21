package edu.stanford.slac.archiverappliance.PB.data;

import com.google.protobuf.CodedOutputStream;
import edu.stanford.slac.archiverappliance.PB.utils.LineEscaper;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;

/**
 * The archived form of a numeric array event, built without an object for each element and kept without its parsed
 * message.
 *
 * <p>The bytes are those the generated message class writes for the same content, escaped by {@link LineEscaper}: the
 * message is written once into one array of its computed size and escaped into one array of the exact escaped size.
 * The time, the alarm, the element count and the fields are kept beside the bytes, so an event answers them without
 * parsing its message. A field is added by one copy of the escaped bytes; the field values of a message come before
 * its <code>fieldactualchange</code> field, which is the last one, so the new bytes go before it.
 *
 * <p>A setter that this class does not offer (repeat count, severity, status) makes the event parse its message and
 * drop this form.
 */
final class VectorRawForm {
    private static final int VAL = 3;
    private static final int SEVERITY = 4;
    private static final int STATUS = 5;
    private static final int FIELD_VALUES = 7;
    private static final int FIELD_ACTUAL_CHANGE = 8;
    /** The tag of a length-delimited field 3, as the generated classes write it for a packed <code>val</code>. */
    private static final int PACKED_VAL_TAG = (VAL << 3) | 2;
    /** The escaped length of the <code>fieldactualchange</code> field: its tag and one byte, neither of them escaped. */
    private static final int ACTUAL_CHANGE_LENGTH = 2;

    final int secondsintoyear;
    final int nano;
    final int severity;
    final int status;
    final int elementCount;

    private byte[] escaped;
    /** Where the <code>fieldactualchange</code> field starts in the escaped bytes, or -1 when the message has none. */
    private int actualChangeAt = -1;
    private boolean actualChange = false;
    /** The fields in the order of the message, a name and a value each. */
    private final ArrayList<String[]> fields = new ArrayList<>(0);

    /** Writes the elements of one array type into the packed <code>val</code> field. */
    private interface Payload {
        int size();

        void write(CodedOutputStream out) throws IOException;
    }

    private VectorRawForm(int secondsintoyear, int nano, int severity, int status, int elementCount, Payload payload) {
        this.secondsintoyear = secondsintoyear;
        this.nano = nano;
        this.severity = severity;
        this.status = status;
        this.elementCount = elementCount;
        this.escaped = LineEscaper.escapeNewLines(message(payload, true));
    }

    private VectorRawForm(int secondsintoyear, int nano, int severity, int status, byte[] values) {
        this.secondsintoyear = secondsintoyear;
        this.nano = nano;
        this.severity = severity;
        this.status = status;
        this.elementCount = values.length;
        this.escaped = LineEscaper.escapeNewLines(message(new Payload() {
            @Override
            public int size() {
                return values.length;
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                out.writeRawBytes(values);
            }
        }, false));
    }

    /**
     * The message bytes. A packed field is left out when it has no element, as the generated classes do; a
     * <code>bytes</code> field is always written.
     */
    private byte[] message(Payload payload, boolean packed) {
        int payloadSize = payload.size();
        boolean hasVal = !packed || elementCount > 0;
        long size = (long) CodedOutputStream.computeUInt32Size(1, secondsintoyear)
                + CodedOutputStream.computeUInt32Size(2, nano)
                + (hasVal
                        ? (long) CodedOutputStream.computeUInt32SizeNoTag(PACKED_VAL_TAG)
                                + CodedOutputStream.computeUInt32SizeNoTag(payloadSize)
                                + payloadSize
                        : 0)
                + (severity != 0 ? CodedOutputStream.computeInt32Size(SEVERITY, severity) : 0)
                + (status != 0 ? CodedOutputStream.computeInt32Size(STATUS, status) : 0);
        byte[] message = new byte[Math.toIntExact(size)];
        CodedOutputStream out = CodedOutputStream.newInstance(message);
        try {
            out.writeUInt32(1, secondsintoyear);
            out.writeUInt32(2, nano);
            if (hasVal) {
                out.writeUInt32NoTag(PACKED_VAL_TAG);
                out.writeUInt32NoTag(payloadSize);
                payload.write(out);
            }
            if (severity != 0) out.writeInt32(SEVERITY, severity);
            if (status != 0) out.writeInt32(STATUS, status);
            out.checkNoSpaceLeft();
        } catch (IOException ex) {
            throw new IllegalStateException("The computed size of an array message does not hold its bytes", ex);
        }
        return message;
    }

    /** <code>repeated sfixed32</code>, the values of <code>VectorInt</code>. */
    static VectorRawForm ofSFixed32(int secondsintoyear, int nano, int severity, int status, int[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values.length, new Payload() {
            @Override
            public int size() {
                return Math.multiplyExact(values.length, 4);
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                for (int value : values) out.writeSFixed32NoTag(value);
            }
        });
    }

    /** <code>repeated float</code>, the values of <code>VectorFloat</code>. */
    static VectorRawForm ofFloat(int secondsintoyear, int nano, int severity, int status, float[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values.length, new Payload() {
            @Override
            public int size() {
                return Math.multiplyExact(values.length, 4);
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                for (float value : values) out.writeFloatNoTag(value);
            }
        });
    }

    /** <code>repeated double</code>, the values of <code>VectorDouble</code>. */
    static VectorRawForm ofDouble(int secondsintoyear, int nano, int severity, int status, double[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values.length, new Payload() {
            @Override
            public int size() {
                return Math.multiplyExact(values.length, 8);
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                for (double value : values) out.writeDoubleNoTag(value);
            }
        });
    }

    /** <code>repeated sint32</code> from 16-bit values, the values of <code>VectorShort</code> and <code>VectorEnum</code>. */
    static VectorRawForm ofSInt32(int secondsintoyear, int nano, int severity, int status, short[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values.length, new Payload() {
            @Override
            public int size() {
                long size = 0;
                for (short value : values) size += CodedOutputStream.computeSInt32SizeNoTag(value);
                return Math.toIntExact(size);
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                for (short value : values) out.writeSInt32NoTag(value);
            }
        });
    }

    /** <code>repeated sint32</code> from 32-bit values, the indexes of a PV Access array of enumerations. */
    static VectorRawForm ofSInt32(int secondsintoyear, int nano, int severity, int status, int[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values.length, new Payload() {
            @Override
            public int size() {
                long size = 0;
                for (int value : values) size += CodedOutputStream.computeSInt32SizeNoTag(value);
                return Math.toIntExact(size);
            }

            @Override
            public void write(CodedOutputStream out) throws IOException {
                for (int value : values) out.writeSInt32NoTag(value);
            }
        });
    }

    /** <code>bytes</code>, the value of <code>VectorChar</code>. */
    static VectorRawForm ofBytes(int secondsintoyear, int nano, int severity, int status, byte[] values) {
        return new VectorRawForm(secondsintoyear, nano, severity, status, values);
    }

    /** The escaped bytes of the message as they stand; a later field addition replaces the array. */
    byte[] bytes() {
        return escaped;
    }

    /** The escaped bytes of one field value, the embedded message of a name and a value. */
    private static byte[] escapedField(String name, String value) {
        int content = CodedOutputStream.computeStringSize(1, name) + CodedOutputStream.computeStringSize(2, value);
        byte[] field = new byte[CodedOutputStream.computeTagSize(FIELD_VALUES)
                + CodedOutputStream.computeUInt32SizeNoTag(content)
                + content];
        CodedOutputStream out = CodedOutputStream.newInstance(field);
        try {
            out.writeUInt32NoTag((FIELD_VALUES << 3) | 2);
            out.writeUInt32NoTag(content);
            out.writeString(1, name);
            out.writeString(2, value);
            out.checkNoSpaceLeft();
        } catch (IOException ex) {
            throw new IllegalStateException("The computed size of a field value does not hold its bytes", ex);
        }
        return LineEscaper.escapeNewLines(field);
    }

    /** Adds one field value after those of the message; <code>fieldactualchange</code> stays as it is. */
    void addField(String name, String value) {
        byte[] field = escapedField(name, value);
        int at = actualChangeAt >= 0 ? actualChangeAt : escaped.length;
        byte[] next = new byte[escaped.length + field.length];
        System.arraycopy(escaped, 0, next, 0, at);
        System.arraycopy(field, 0, next, at, field.length);
        System.arraycopy(escaped, at, next, at + field.length, escaped.length - at);
        escaped = next;
        if (actualChangeAt >= 0) actualChangeAt += field.length;
        fields.add(new String[] {name, value});
    }

    /** Adds the field values in the order of the key set of the map, and sets <code>fieldactualchange</code>. */
    void setFields(HashMap<String, String> fieldValues, boolean markAsActualChange) {
        ArrayList<byte[]> added = new ArrayList<>(fieldValues.size());
        int addedLength = 0;
        for (String name : fieldValues.keySet()) {
            String value = fieldValues.get(name);
            byte[] field = escapedField(name, value);
            added.add(field);
            addedLength += field.length;
        }
        int kept = actualChangeAt >= 0 ? actualChangeAt : escaped.length;
        byte[] next = new byte[kept + addedLength + ACTUAL_CHANGE_LENGTH];
        System.arraycopy(escaped, 0, next, 0, kept);
        int at = kept;
        for (byte[] field : added) {
            System.arraycopy(field, 0, next, at, field.length);
            at += field.length;
        }
        next[at] = (byte) (FIELD_ACTUAL_CHANGE << 3);
        next[at + 1] = (byte) (markAsActualChange ? 1 : 0);
        escaped = next;
        actualChangeAt = at;
        actualChange = markAsActualChange;
        for (String name : fieldValues.keySet()) fields.add(new String[] {name, fieldValues.get(name)});
    }

    boolean hasFields() {
        return !fields.isEmpty();
    }

    boolean isActualChange() {
        return actualChange;
    }

    /** The fields as a map; of two fields of one name the later one is kept, as a map of the parsed message keeps it. */
    HashMap<String, String> fieldMap() {
        HashMap<String, String> map = new HashMap<>();
        for (String[] field : fields) map.put(field[0], field[1]);
        return map;
    }

    /** The value of the first field of that name, or null. */
    String field(String name) {
        for (String[] field : fields) {
            if (field[0].equals(name)) return field[1];
        }
        return null;
    }
}
