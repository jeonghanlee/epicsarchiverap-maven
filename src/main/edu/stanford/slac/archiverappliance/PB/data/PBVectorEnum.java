/*******************************************************************************
 * Copyright (c) 2011 The Board of Trustees of the Leland Stanford Junior University
 * as Operator of the SLAC National Accelerator Laboratory.
 * Copyright (c) 2011 Brookhaven National Laboratory.
 * EPICS archiver appliance is distributed subject to a Software License Agreement found
 * in file LICENSE that is included with this distribution.
 *******************************************************************************/
package edu.stanford.slac.archiverappliance.PB.data;

import edu.stanford.slac.archiverappliance.PB.EPICSEvent;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent.FieldValue;
import edu.stanford.slac.archiverappliance.PB.EPICSEvent.VectorEnum.Builder;
import edu.stanford.slac.archiverappliance.PB.utils.LineEscaper;
import gov.aps.jca.dbr.DBR;
import gov.aps.jca.dbr.DBR_TIME_Enum;
import org.epics.archiverappliance.ByteArray;
import org.epics.archiverappliance.Event;
import org.epics.archiverappliance.common.TimeUtils;
import org.epics.archiverappliance.common.YearSecondTimestamp;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.data.DBRAlarm;
import org.epics.archiverappliance.data.DBRTimeEvent;
import org.epics.archiverappliance.data.SampleValue;
import org.epics.archiverappliance.data.VectorValue;
import org.epics.pva.data.PVAInt;
import org.epics.pva.data.PVAStructure;
import org.epics.pva.data.PVAStructureArray;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;

/**
 * A DBRTimeEvent for a vector enum. 
 * @author mshankar
 *
 */
public class PBVectorEnum implements DBRTimeEvent {
	ByteArray bar = null;
	short year = 0;
	EPICSEvent.VectorEnum dbevent = null;
	/** The form built from a received value, which answers without the parsed message; null for an event read from bytes or after a setter that parses. */
	VectorRawForm raw = null;

	public PBVectorEnum(short year, ByteArray bar) {
		this.bar = bar;
		this.year = year;
	}
	
	@SuppressWarnings("unchecked")
	public PBVectorEnum(DBRTimeEvent ev) {
		List<Short> srcvals = (List<Short>) ev.getSampleValue().getValues();
		ArrayList<Integer> vals = new ArrayList<Integer>(srcvals.size());
		for(int val : srcvals) vals.add(val);
		YearSecondTimestamp yst = TimeUtils.convertToYearSecondTimestamp(ev.getEventTimeStamp());
		year = yst.getYear();
		Builder builder = EPICSEvent.VectorEnum.newBuilder()
				.setSecondsintoyear(yst.getSecondsintoyear())
                .setNano(yst.getNano())
				.addAllVal(vals);
		if(ev.getSeverity() != 0) builder.setSeverity(ev.getSeverity());
		if(ev.getStatus() != 0) builder.setStatus(ev.getStatus());
		if(ev.hasFieldValues()) {
			HashMap<String, String> fields = ev.getFields();
			for(String fieldName : fields.keySet()) {
				FieldValue fv = EPICSEvent.FieldValue.newBuilder().setName(fieldName).setVal(fields.get(fieldName)).build();
				builder.addFieldvalues(fv);
			}
			builder.setFieldactualchange(ev.isActualChange());
		}
		dbevent = builder.build();
		bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
	}

	public PBVectorEnum(DBR dbr) {
		DBR_TIME_Enum realtype = (DBR_TIME_Enum) dbr;
		YearSecondTimestamp yst = TimeUtils.convertToYearSecondTimestamp(realtype.getTimeStamp());
		year = yst.getYear();
		raw = VectorRawForm.ofSInt32(yst.getSecondsintoyear(), yst.getNano(),
				realtype.getSeverity().getValue(), realtype.getStatus().getValue(), realtype.getEnumValue());
		bar = new ByteArray(raw.bytes());
	}

	public PBVectorEnum(PVAStructure v4Data) {
		YearSecondTimestamp yst = TimeUtils.convertFromPVTimeStamp(v4Data.get("timeStamp"));
		DBRAlarm alarm = DBRAlarm.convertPVAlarm(v4Data.get("alarm"));
		PVAStructureArray pvArray = v4Data.get("value");
		PVAStructure[] data = pvArray.get();
		int[] indexes = new int[data.length];
		for(int i = 0; i < data.length; i++) {
			indexes[i] = ((PVAInt) data[i].get("index")).get();
		}
		year = yst.getYear();
		raw = VectorRawForm.ofSInt32(yst.getSecondsintoyear(), yst.getNano(), alarm.severity, alarm.status, indexes);
		bar = new ByteArray(raw.bytes());
	}

	@Override
	public Event makeClone() {
		return new PBVectorEnum(this);
	}
	
	@Override
    public Instant getEventTimeStamp() {
		if (raw != null) return TimeUtils.convertFromYearSecondTimestamp(new YearSecondTimestamp(year, raw.secondsintoyear, raw.nano));
		unmarshallEventIfNull();
		return TimeUtils.convertFromYearSecondTimestamp(new YearSecondTimestamp(year, dbevent.getSecondsintoyear(), dbevent.getNano()));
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
		List<Short> shortvals = new ArrayList<Short>(dbevent.getValList().size());
		for(int val : dbevent.getValList()) shortvals.add((short) val);
		return new VectorValue<Short>(shortvals);
	}

	@Override
	public int getStatus() {
		if (raw != null) return raw.status;
		unmarshallEventIfNull();
		return dbevent.getStatus();
	}

	@Override
	public int getSeverity() {
		if (raw != null) return raw.severity;
		unmarshallEventIfNull();
		return dbevent.getSeverity();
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
		dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).setRepeatcount(repeatCount).build();
		bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
		return;
	}

	@Override
	public void setStatus(int status) {
		unmarshallEventIfNull();
		raw = null;
		if(status != 0) { 
			dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).setStatus(status).build();
		} else { 
			dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).build();
		}
		bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
		return;
	}
	
	@Override
	public void setSeverity(int severity) {
		unmarshallEventIfNull();
		raw = null;
		if(severity != 0) { 
			dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).setSeverity(severity).build();
		} else { 
			dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).build();
		}
		bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
		return;
	}
	
	private void unmarshallEventIfNull() {
		if (dbevent == null) {
			dbevent = PBEventRecovery.parseWithRecovery(EPICSEvent.VectorEnum::newBuilder, bar);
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
		if(fieldValues != null && !fieldValues.isEmpty()) {
			for(FieldValue fieldValue : fieldValues) {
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
		if(fieldValues != null && !fieldValues.isEmpty()) {
			for(FieldValue fieldValue : fieldValues) {
				if(fieldValue.getName().equals(fieldName)) {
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
		FieldValue fv = EPICSEvent.FieldValue.newBuilder().setName(fieldName).setVal(fieldValue).build();
		dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).addFieldvalues(fv).build();
		bar = new ByteArray(LineEscaper.escapeNewLines(dbevent.toByteArray()));
		return;
	}

	@Override
	public void markAsActualChange() {
		unmarshallEventIfNull();
		raw = null;
		dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).setFieldactualchange(true).build();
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
		for(String fieldName : fieldValues.keySet()) {
			fieldValuesList.add(EPICSEvent.FieldValue.newBuilder().setName(fieldName).setVal(fieldValues.get(fieldName)).build());
		}
		dbevent = EPICSEvent.VectorEnum.newBuilder().mergeFrom(dbevent).addAllFieldvalues(fieldValuesList).setFieldactualchange(markAsActualChange).build();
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
		return ArchDBRTypes.DBR_WAVEFORM_ENUM;
	}
}
