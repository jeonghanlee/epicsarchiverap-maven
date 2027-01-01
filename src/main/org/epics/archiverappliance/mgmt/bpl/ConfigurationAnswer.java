package org.epics.archiverappliance.mgmt.bpl;

import java.time.Duration;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.epics.archiverappliance.config.ConfigService;

/**
 * The answer to a request that changed the configuration of PVs. It says ok only when the change is in the configuration
 * database, because a change that is not there is lost when the appliance stops. A change that is in effect and not in the
 * database is answered with {@code "saved": "no"} and a sentence in place of the ok. A change that a stop of the appliance
 * loses is answered as a refusal, with a sentence and no {@code saved}, because the next start does not hold it.
 */
final class ConfigurationAnswer {
    /** The longest time an answer waits for the database. */
    static final Duration LIMIT = Duration.ofSeconds(30);

    private ConfigurationAnswer() {}

    /** What an answer says of the names whose changes are not in the database. */
    static String message(ConfigService configService, Collection<String> names) {
        String change = "The change of " + String.join(", ", names);
        if (configService.areUnwrittenChangesLost()) {
            return change + " is lost: the appliance stopped before it was in the configuration database. Repeat it after the start.";
        }
        return change + " is in effect, but it is not in the configuration database after " + LIMIT.toSeconds()
                + " s. The management tries again until it is; a stop of the appliance before that can lose it.";
    }

    /** Waits for the changes of the names, which are PVs or aliases, and marks the answer when one is not in the database. */
    static void confirm(ConfigService configService, Collection<String> names, Map<String, ? super String> answer) {
        markUnwritten(configService, configService.awaitConfigurationWritten(names, LIMIT), answer);
    }

    /**
     * Takes the ok out of an answer whose changes of the names are not in the database, and says so. A reason that the answer
     * already gives for a refusal stays before the sentence. Only an answer without one, whose changes are not lost, is marked
     * as in effect.
     */
    static void markUnwritten(ConfigService configService, Collection<String> names, Map<String, ? super String> answer) {
        if (names.isEmpty()) return;
        Object status = answer.remove("status");
        Object reason = answer.get("validation");
        String earlier = reason == null ? "" : reason.toString().strip();
        boolean refused = !earlier.isEmpty() || status != null && !isOk(status);
        if (!refused && !configService.areUnwrittenChangesLost()) answer.put("saved", "no");
        String sentence = message(configService, names);
        answer.put("validation", earlier.isEmpty() ? sentence : earlier + "\n" + sentence);
    }

    /**
     * Adds to the reason of a change that a component did not confirm that the configuration, which holds the change, is not in
     * the database, when it is not. The answer keeps neither {@code status} nor {@code saved}.
     */
    static void noteUnwritten(ConfigService configService, Collection<String> names, Map<String, ? super String> answer) {
        if (!names.isEmpty()) {
            answer.put("desc", answer.get("desc") + " The change of the configuration of " + String.join(", ", names)
                    + " is not in the configuration database.");
        }
    }

    /** Whether the answer of another request says that its change is in effect, in the database or not. */
    static boolean inEffect(Map<?, ?> answer) {
        return answer != null && (isOk(answer.get("status")) || isUnsaved(answer));
    }

    /** Whether the answer of another request says that its change is in effect and not in the database. */
    static boolean isUnsaved(Map<?, ?> answer) {
        return answer != null && "no".equals(answer.get("saved"));
    }

    private static boolean isOk(Object status) {
        return "ok".equalsIgnoreCase(String.valueOf(status));
    }

    /** The answer of a call that has none when all went well: null, or the one that says that the change is not saved. */
    static Map<String, String> unlessWritten(ConfigService configService, List<String> names) {
        Map<String, String> answer = new HashMap<>();
        confirm(configService, names, answer);
        return answer.isEmpty() ? null : answer;
    }
}
