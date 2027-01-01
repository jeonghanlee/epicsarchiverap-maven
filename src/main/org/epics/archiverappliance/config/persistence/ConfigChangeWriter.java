package org.epics.archiverappliance.config.persistence;

import java.io.IOException;
import java.time.Duration;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

/**
 * Writes the changes of the configuration to the database and holds each one until it is there.
 *
 * A change has a key, such as the name of its PV, and a newer change of a key takes the place of the one that waits. One
 * thread writes the changes, those of this appliance ({@code own}) before those that came from elsewhere, and otherwise in
 * the order in which their keys came. A write that fails is tried again after {@link #FIRST_PAUSE}, then at growing
 * distances of at most {@link #LONGEST_PAUSE}, and the other changes are written meanwhile. After {@link #close} nothing is
 * written: a change that waits then is lost, is named in the log, and is never reported as written.
 *
 * The log names a change once, when its write first fails. One line for all changes that wait, with the last failure, follows
 * at most every {@link #LOG_PERIOD}, so that a database that refuses thousands of changes does not fill the log.
 */
public class ConfigChangeWriter {
    private static final Logger logger = LogManager.getLogger(ConfigChangeWriter.class);

    static final Duration FIRST_PAUSE = Duration.ofSeconds(1);
    static final Duration LONGEST_PAUSE = Duration.ofSeconds(10);
    private static final Duration LOG_PERIOD = Duration.ofMinutes(1);

    /** The write of one change to the database. */
    @FunctionalInterface
    public interface Write {
        void run() throws IOException;
    }

    /** One change that is not in the database yet; the times are those of {@link System#nanoTime}. */
    private static final class Change {
        private final Write write;
        private final boolean own;
        private final long since;
        private long notBefore;
        private Duration pause = Duration.ZERO;
        private boolean failed;

        private Change(Write write, boolean own, long since, long now) {
            this.write = write;
            this.own = own;
            this.since = since;
            this.notBefore = now;
        }
    }

    private final Map<String, Change> waiting = new LinkedHashMap<>();
    private final Thread thread = new Thread(this::writeChanges, "Configuration writer");
    private final Duration logPeriod;
    /** The time of the last line on all changes that wait; null before the first. */
    private Long summarizedAt;
    private boolean closing;
    private boolean closed;

    public ConfigChangeWriter() {
        this(LOG_PERIOD);
    }

    ConfigChangeWriter(Duration logPeriod) {
        this.logPeriod = logPeriod;
        thread.setDaemon(true);
        thread.start();
    }

    /**
     * Takes a change to write.
     *
     * @param key what the change is of; it names the change in the log
     * @param own whether this appliance made the change
     * @param write the write of the state after the change
     */
    public synchronized void submit(String key, boolean own, Write write) {
        long now = System.nanoTime();
        Change older = waiting.get(key);
        waiting.put(key, new Change(write, own || older != null && older.own, older == null ? now : older.since, now));
        if (closed) logLost(key);
        notifyAll();
    }

    /** Whether the writer has ended: a change that is not in the database now is lost. */
    public synchronized boolean isClosed() {
        return closed;
    }

    /** Whether a change of the key is not in the database yet. */
    public synchronized boolean isWaiting(String key) {
        return waiting.containsKey(key);
    }

    /**
     * Waits until no change of the keys is outside the database, for at most {@code limit} and not beyond the close.
     *
     * @return the keys whose change is not in the database
     */
    public synchronized List<String> awaitWritten(Collection<String> keys, Duration limit) throws InterruptedException {
        long deadline = System.nanoTime() + limit.toNanos();
        while (!closed && keys.stream().anyMatch(waiting::containsKey) && waitUntil(deadline)) {}
        return keys.stream().filter(waiting::containsKey).toList();
    }

    /** The number of changes that are not in the database. */
    public synchronized int waitingCount() {
        return waiting.size();
    }

    /** The seconds since the oldest change that is not in the database was made, 0 without one. */
    public synchronized long oldestWaitingSeconds() {
        long now = System.nanoTime();
        return waiting.values().stream().mapToLong(change -> (now - change.since) / 1_000_000_000L).max().orElse(0);
    }

    /** Writes the changes that wait, for at most {@code limit}, logs each one that is left as an error and ends the thread. */
    public synchronized void close(Duration limit) throws InterruptedException {
        long now = System.nanoTime();
        closing = true;
        waiting.values().forEach(change -> change.notBefore = now);
        notifyAll();
        long deadline = now + limit.toNanos();
        while (!waiting.isEmpty() && waitUntil(deadline)) {}
        closed = true;
        waiting.keySet().forEach(ConfigChangeWriter::logLost);
        notifyAll();
    }

    private static void logLost(String key) {
        logger.error("The change of {} is not in the database and is lost by this stop", key);
    }

    private void writeChanges() {
        try {
            Map.Entry<String, Change> next = takeNext();
            while (next != null) {
                Throwable failure = null;
                try {
                    next.getValue().write.run();
                } catch (Throwable ex) {
                    failure = ex;
                }
                finish(next.getKey(), next.getValue(), failure);
                next = takeNext();
            }
        } catch (InterruptedException ex) {
            logger.error("The writer of the configuration was interrupted; {} changes are not in the database", waitingCount());
        }
    }

    /** Waits for the change to write next and returns it, or null when the writer is closed. */
    private synchronized Map.Entry<String, Change> takeNext() throws InterruptedException {
        while (!closed) {
            long now = System.nanoTime();
            Map.Entry<String, Change> next = null;
            long earliest = now + LONGEST_PAUSE.toNanos();
            for (Map.Entry<String, Change> entry : waiting.entrySet()) {
                Change change = entry.getValue();
                if (change.notBefore - now > 0) {
                    if (change.notBefore - earliest < 0) earliest = change.notBefore;
                } else if (next == null || change.own && !next.getValue().own) {
                    next = Map.entry(entry.getKey(), change);
                    if (change.own) break;
                }
            }
            if (next != null) return next;
            waitUntil(earliest);
        }
        return null;
    }

    private synchronized void finish(String key, Change change, Throwable failure) {
        boolean latest = waiting.get(key) == change;
        if (failure == null) {
            if (latest) waiting.remove(key);
            if (change.failed) logger.info("The change of {} is in the database after an earlier failure", key);
        } else if (latest) {
            long now = System.nanoTime();
            if (!change.failed) logger.error("The change of {} is not in the database; it is tried again: {}", key, failure.toString());
            change.failed = true;
            if (summarizedAt == null || now - summarizedAt >= logPeriod.toNanos()) {
                logger.error(
                        "Changes that are not in the database: {}, the oldest for {} s; the last one tried is that of {}",
                        waiting.size(), oldestWaitingSeconds(), key, failure);
                summarizedAt = now;
            }
            Duration doubled = change.pause.multipliedBy(2);
            change.pause = change.pause.isZero() ? FIRST_PAUSE : doubled.compareTo(LONGEST_PAUSE) < 0 ? doubled : LONGEST_PAUSE;
            change.notBefore = now + (closing ? FIRST_PAUSE : change.pause).toNanos();
        }
        notifyAll();
    }

    /** Waits for a notification until the deadline; false when it has passed. The caller holds the monitor. */
    private boolean waitUntil(long deadline) throws InterruptedException {
        long left = deadline - System.nanoTime();
        if (left <= 0) return false;
        wait(left / 1_000_000L, (int) (left % 1_000_000L));
        return true;
    }
}
