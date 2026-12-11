package org.epics.archiverappliance.common;

/**
 * The limit parameter of the reports: an integer of at least 1.
 */
public final class LimitParameter {
    private LimitParameter() {}

    /**
     * Parses the value of the limit parameter.
     * @param limitStr The value of the parameter; null if the request does not carry it.
     * @param absentLimit The limit of a request that carries none; Integer.MAX_VALUE for no limit.
     * @return The limit.
     * @throws IllegalArgumentException If the value is not an integer of at least 1; its message is the reason.
     */
    public static int parse(String limitStr, int absentLimit) {
        if (limitStr == null) {
            return absentLimit;
        }
        int limit;
        try {
            limit = Integer.parseInt(limitStr);
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException(reason(limitStr), ex);
        }
        if (limit < 1) {
            throw new IllegalArgumentException(reason(limitStr));
        }
        return limit;
    }

    private static String reason(String limitStr) {
        return "The limit must be an integer of at least 1, not \"" + limitStr + "\"";
    }
}
