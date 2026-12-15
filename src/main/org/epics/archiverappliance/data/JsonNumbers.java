package org.epics.archiverappliance.data;

/**
 * The JSON form of a number of a sample value. JSON has no number for NaN and the infinities, so a double or a float
 * with such a value is written as the string "NaN", "Infinity" or "-Infinity"; every other number keeps the text of
 * its toString.
 */
public final class JsonNumbers {
    private JsonNumbers() {}

    /** True for a double or a float that is NaN or infinite. */
    public static boolean isNonFinite(Number value) {
        return (value instanceof Double d && !Double.isFinite(d)) || (value instanceof Float f && !Float.isFinite(f));
    }

    /** The JSON text of the number: a quoted string for NaN and the infinities, the text of toString otherwise. */
    public static String text(Number value) {
        return isNonFinite(value) ? "\"" + value + "\"" : value.toString();
    }

    /** The value to put into a map that json-simple writes: the string for NaN and the infinities, the number otherwise. */
    public static Object value(Number value) {
        return isNonFinite(value) ? value.toString() : value;
    }
}
