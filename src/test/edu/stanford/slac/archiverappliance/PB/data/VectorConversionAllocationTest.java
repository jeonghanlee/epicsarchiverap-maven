package edu.stanford.slac.archiverappliance.PB.data;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import gov.aps.jca.dbr.DBR_TIME_Int;
import gov.aps.jca.dbr.Severity;
import gov.aps.jca.dbr.Status;
import gov.aps.jca.dbr.TimeStamp;
import org.junit.jupiter.api.Test;

import java.lang.management.ManagementFactory;
import java.util.Arrays;

/**
 * The bytes that one thread allocates to convert a Channel Access integer waveform of 5,529,600 elements into its
 * archived event, and to add one field to that event. Every byte of the values is one that the line escape doubles, so
 * the escaped form has its largest size. The counter is the sum of what the thread allocated, not the heap it needs.
 */
class VectorConversionAllocationTest {
    private static final int ELEMENTS = 5_529_600;
    /** The bytes 0x0A, 0x1B, 0x0D and 0x0A: each is escaped into two. */
    private static final int ESCAPED_VALUE = 0x0A0D1B0A;
    private static final long CONSTANT = 4096;

    private static DBR_TIME_Int waveform(int[] values) {
        DBR_TIME_Int dbr = new DBR_TIME_Int(values);
        dbr.setTimeStamp(new TimeStamp());
        dbr.setSeverity(Severity.NO_ALARM);
        dbr.setStatus(Status.NO_ALARM);
        return dbr;
    }

    @Test
    void conversionAndFieldAdditionOfALargeWaveformStayWithinTheirBounds() {
        com.sun.management.ThreadMXBean threads =
                (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
        long thread = Thread.currentThread().getId();

        // Load the classes of the path before the measured window.
        int[] small = new int[16];
        Arrays.fill(small, ESCAPED_VALUE);
        new PBVectorInt(waveform(small)).addFieldValue("cnxlostepsecs", "1797800000");

        int[] values = new int[ELEMENTS];
        Arrays.fill(values, ESCAPED_VALUE);
        DBR_TIME_Int dbr = waveform(values);

        long start = threads.getThreadAllocatedBytes(thread);
        PBVectorInt event = new PBVectorInt(dbr);
        long conversion = threads.getThreadAllocatedBytes(thread) - start;

        start = threads.getThreadAllocatedBytes(thread);
        event.addFieldValue("cnxlostepsecs", "1797800000");
        long addition = threads.getThreadAllocatedBytes(thread) - start;

        System.out.printf(
                "allocated bytes for %d elements: conversion %d (%.4f an element), field addition %d (%.4f an element)%n",
                ELEMENTS, conversion, (double) conversion / ELEMENTS, addition, (double) addition / ELEMENTS);
        assertTrue(event.getRawForm().len > 8L * ELEMENTS, "the raw form holds every byte of the values twice");
        assertEquals("1797800000", event.getFieldValue("cnxlostepsecs"));
        assertAll(
                () -> assertTrue(
                        conversion <= 12L * ELEMENTS + CONSTANT,
                        "the conversion allocated " + conversion + " bytes, " + (double) conversion / ELEMENTS
                                + " an element; the bound is 12 an element and " + CONSTANT),
                () -> assertTrue(
                        addition <= 8L * ELEMENTS + CONSTANT,
                        "the field addition allocated " + addition + " bytes, " + (double) addition / ELEMENTS
                                + " an element; the bound is 8 an element and " + CONSTANT));
    }
}
