/*******************************************************************************
 * Copyright (c) 2011 The Board of Trustees of the Leland Stanford Junior University
 * as Operator of the SLAC National Accelerator Laboratory.
 * Copyright (c) 2011 Brookhaven National Laboratory.
 * EPICS archiver appliance is distributed subject to a Software License Agreement found
 * in file LICENSE that is included with this distribution.
 *******************************************************************************/
package edu.stanford.slac.archiverappliance.PB.data;

import com.google.protobuf.ByteString;
import com.google.protobuf.Message;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent.FieldValue;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent.VectorChar.Builder;
import edu.stanford.slac.archiverappliance.PB.utils.LineEscaper;
import gov.aps.jca.dbr.DBR;
import gov.aps.jca.dbr.DBR_TIME_Byte;
import org.epics.archiverappliance.ByteArray;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.common.YearSecondTimestamp;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.data.DBRAlarm;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.archiverappliance.data.SampleValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.pva.data.PVAByteArray;
import org.epics.pva.data.PVAStructure;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;

/**
 * A DBRTimeEvent for a vector byte.
 * @author mshankar
 *
 */
public class PBVectorByte implements DBRTimeEvent {
    ByteArray bar = null;
    short year = 0;
    EPICSEvent.VectorChar dbevent = null;
    /** The form built from a received value, which answers without the parsed message; null for an event read from bytes or after a setter that parses. */
    VectorRawForm raw = null;

    public PBVectorByte(short year, ByteArray bar) {
        this.bar = bar;
        this.year = year;
    }

    public PBVectorByte(short year, Message.Builder message) {
        this.dbevent = (EPICSEvent.VectorChar) message.build();
        this.bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        this.year = year;
    }

    @SuppressWarnings("unchecked")
    public PBVectorByte(DBRTimeEvent ev) {
        List<Byte> bytes = ev.getSampleValue().getValues();
        byte[] vals = new byte[bytes.size()];
        int i = 0;
        for (Byte b : bytes) {
            vals[i++] = b;
        }
        YearSecondTimestamp yst = TimeUtils.convertToYearSecondTimestamp(ev.getEventTimeStamp());
        year = yst.getYear();
        Builder builder = EPICSEvent.VectorChar.newBuilder()
                .setSecondsintoyear(yst.getSecondsintoyear())
                .setNano(yst.getNano())
                .setVal(ByteString.copyFrom(vals));
        if (ev.getSeverity() != 0)
            builder.setSeverity(ev.getSeverity());
        if (ev.getStatus() != 0)
            builder.setStatus(ev.getStatus());
        if (ev.hasFieldValues()) {
            HashMap<String, String> fields = ev.getFields();
            for (String fieldName : fields.keySet()) {
                FieldValue fv = EPICSEvent.FieldValue.newBuilder()
                        .setName(fieldName)
                        .setVal(fields.get(fieldName))
                        .build();
                builder.addFieldvalues(fv);
            }
            builder.setFieldactualchange(ev.isActualChange());
        }
        dbevent = builder.build();
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
    }

    public PBVectorByte(DBR dbr) {
        DBR_TIME_Byte realtype = (DBR_TIME_Byte) dbr;
        YearSecondTimestamp yst = TimeUtils.convertToYearSecondTimestamp(realtype.getTimeStamp());
        year = yst.getYear();
        raw = VectorRawForm.ofBytes(yst.getSecondsintoyear(), yst.getNano(),
                realtype.getSeverity().getValue(), realtype.getStatus().getValue(), realtype.getByteValue());
        bar = new ByteArray(raw.bytes());
    }

    public PBVectorByte(PVAStructure v4Data) {
        YearSecondTimestamp yst = TimeUtils.convertFromPVTimeStamp(v4Data.get("timeStamp"));
        DBRAlarm alarm = DBRAlarm.convertPVAlarm(v4Data.get("alarm"));
        PVAByteArray pvArray = (PVAByteArray) v4Data.get("value");
        year = yst.getYear();
        raw = VectorRawForm.ofBytes(yst.getSecondsintoyear(), yst.getNano(), alarm.severity, alarm.status, pvArray.get());
        bar = new ByteArray(raw.bytes());
    }

    @Override
    public Event makeClone() {
        return new PBVectorByte(this);
    }

    @Override
    public Instant getEventTimeStamp() {
        if (raw != null) return TimeUtils.convertFromYearSecondTimestamp(new YearSecondTimestamp(year, raw.secondsintoyear, raw.nano));
        unmarshallEventIfNull();
        return TimeUtils.convertFromYearSecondTimestamp(
                new YearSecondTimestamp(year, dbevent.getSecondsintoyear(), dbevent.getNano()));
    }


    @Override
    public YearSecondTimestamp getYearSecondTimestamp() {
        if (raw != null) return new YearSecondTimestamp(this.year, raw.secondsintoyear, raw.nano);
        unmarshallEventIfNull();
        return new YearSecondTimestamp(this.year, dbevent.getSecondsintoyear(), dbevent.getNano());
    }

    @Override
    public long getEpochSeconds() {
        if (raw != null) return TimeUtils.getStartOfYearInSeconds(year) + raw.secondsintoyear;
        unmarshallEventIfNull();
        return TimeUtils.getStartOfYearInSeconds(year) + dbevent.getSecondsintoyear();
    }

    @Override
    public ByteArray getRawForm() {
        return bar;
    }

    @Override
    public SampleValue getSampleValue() {
        unmarshallEventIfNull();
        byte[] bytes = dbevent.getVal().toByteArray();
        ArrayList<Byte> ret = new ArrayList<Byte>(bytes.length);
        for (byte b : bytes) {
            ret.add(b);
        }
        return new VectorValue<Byte>(ret);
    }

    @Override
    public int getStatus() {
        if (raw != null) return raw.status;
        unmarshallEventIfNull();
        return dbevent.getStatus();
    }

    @Override
    public void setStatus(int status) {
        unmarshallEventIfNull();
        raw = null;
        if (status != 0) {
            dbevent = EPICSEvent.VectorChar.newBuilder()
                    .mergeFrom(dbevent)
                    .setStatus(status)
                    .build();
        } else {
            dbevent = EPICSEvent.VectorChar.newBuilder().mergeFrom(dbevent).build();
        }
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    @Override
    public int getSeverity() {
        if (raw != null) return raw.severity;
        unmarshallEventIfNull();
        return dbevent.getSeverity();
    }

    @Override
    public void setSeverity(int severity) {
        unmarshallEventIfNull();
        raw = null;
        if (severity != 0) {
            dbevent = EPICSEvent.VectorChar.newBuilder()
                    .mergeFrom(dbevent)
                    .setSeverity(severity)
                    .build();
        } else {
            dbevent = EPICSEvent.VectorChar.newBuilder().mergeFrom(dbevent).build();
        }
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    @Override
    public int getRepeatCount() {
        if (raw != null) return 0;
        unmarshallEventIfNull();
        return dbevent.getRepeatcount();
    }

    @Override
    public void setRepeatCount(int repeatCount) {
        unmarshallEventIfNull();
        raw = null;
        dbevent = EPICSEvent.VectorChar.newBuilder()
                .mergeFrom(dbevent)
                .setRepeatcount(repeatCount)
                .build();
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    private void unmarshallEventIfNull() {
        if (dbevent == null) {
            dbevent = PBEventRecovery.parseWithRecovery(EPICSEvent.VectorChar::newBuilder, bar);
        }
    }

    @Override
    public boolean hasFieldValues() {
        if (raw != null) return raw.hasFields();
        unmarshallEventIfNull();
        return dbevent.getFieldvaluesCount() > 0;
    }

    @Override
    public boolean isActualChange() {
        if (raw != null) return raw.isActualChange();
        unmarshallEventIfNull();
        return dbevent.getFieldactualchange();
    }

    @Override
    public HashMap<String, String> getFields() {
        if (raw != null) return raw.fieldMap();
        unmarshallEventIfNull();
        HashMap<String, String> ret = new HashMap<String, String>();
        List<FieldValue> fieldValues = dbevent.getFieldvaluesList();
        if (!fieldValues.isEmpty()) {
            for (FieldValue fieldValue : fieldValues) {
                ret.put(fieldValue.getName(), fieldValue.getVal());
            }
        }
        return ret;
    }

    @Override
    public String getFieldValue(String fieldName) {
        if (raw != null) return raw.field(fieldName);
        unmarshallEventIfNull();
        List<FieldValue> fieldValues = dbevent.getFieldvaluesList();
        if (!fieldValues.isEmpty()) {
            for (FieldValue fieldValue : fieldValues) {
                if (fieldValue.getName().equals(fieldName)) {
                    return fieldValue.getVal();
                }
            }
        }
        return null;
    }

    @Override
    public void addFieldValue(String fieldName, String fieldValue) {
        if (raw != null) {
            raw.addField(fieldName, fieldValue);
            bar = new ByteArray(raw.bytes());
            dbevent = null;
            return;
        }
        unmarshallEventIfNull();
        FieldValue fv = EPICSEvent.FieldValue.newBuilder()
                .setName(fieldName)
                .setVal(fieldValue)
                .build();
        dbevent = EPICSEvent.VectorChar.newBuilder()
                .mergeFrom(dbevent)
                .addFieldvalues(fv)
                .build();
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    @Override
    public void markAsActualChange() {
        unmarshallEventIfNull();
        raw = null;
        dbevent = EPICSEvent.VectorChar.newBuilder()
                .mergeFrom(dbevent)
                .setFieldactualchange(true)
                .build();
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    @Override
    public void setFieldValues(HashMap<String, String> fieldValues, boolean markAsActualChange) {
        if (raw != null) {
            raw.setFields(fieldValues, markAsActualChange);
            bar = new ByteArray(raw.bytes());
            dbevent = null;
            return;
        }
        unmarshallEventIfNull();
        LinkedList<FieldValue> fieldValuesList = new LinkedList<FieldValue>();
        for (String fieldName : fieldValues.keySet()) {
            fieldValuesList.add(EPICSEvent.FieldValue.newBuilder()
                    .setName(fieldName)
                    .setVal(fieldValues.get(fieldName))
                    .build());
        }
        dbevent = EPICSEvent.VectorChar.newBuilder()
                .mergeFrom(dbevent)
                .addAllFieldvalues(fieldValuesList)
                .setFieldactualchange(markAsActualChange)
                .build();
        bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
        return;
    }

    @Override
    public int getElementCount() {
        if (raw != null) return raw.elementCount;
        return getSampleValue().getElementCount();
    }

    @Override
    public ArchDBRTypes getDBRType() {
        return ArchDBRTypes.DBR_WAVEFORM_BYTE;
    }
}
