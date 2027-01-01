package org.epics.archiverappliance.config.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import javax.naming.Context;
import org.apache.logging.log4j.Level;
import org.epics.archiverappliance.common.CapturedLog;
import org.epics.archiverappliance.config.ArchDBRTypes;
import org.epics.archiverappliance.config.PVTypeInfo;
import org.epics.archiverappliance.config.UserSpecifiedSamplingParams;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Holds the changes of the configuration against the shipped persistence on a real SQLite file. A second connection takes the
 * write lock of the file, so that each write fails as it does when the database cannot be written, and gives it back.
 */
public class ConfigChangeWriterTest {
    private static final Duration LONG = Duration.ofSeconds(30);
    private static final String PV = "TEST:writer:pv";

    private MySQLPersistence persistence;
    private ConfigChangeWriter writer;

    @BeforeAll
    public static void makeDatabase() throws Exception {
        SQLitePersistenceTest.setupDatabase();
    }

    @AfterAll
    public static void removeDatabase() throws Exception {
        SQLitePersistenceTest.teardown();
        System.clearProperty(Context.INITIAL_CONTEXT_FACTORY);
    }

    @BeforeEach
    public void startWriter() throws Exception {
        persistence = new MySQLPersistence();
        writer = new ConfigChangeWriter();
    }

    @AfterEach
    public void endWriter() throws Exception {
        writer.close(Duration.ZERO);
        for (String pv : persistence.getTypeInfoKeys()) persistence.deleteTypeInfo(pv);
        for (String pv : persistence.getArchivePVRequestsKeys()) persistence.removeArchivePVRequest(pv);
        for (String alias : persistence.getAliasNamesToRealNamesKeys()) persistence.removeAliasName(alias, "");
    }

    private static PVTypeInfo typeInfo(boolean paused) {
        PVTypeInfo typeInfo = new PVTypeInfo(PV, ArchDBRTypes.DBR_SCALAR_DOUBLE, true, 1);
        typeInfo.setApplianceIdentity("appliance0");
        typeInfo.setPaused(paused);
        return typeInfo;
    }

    /** The write lock of the database file, held by another connection until it is closed. */
    private static Connection lockDatabase() throws Exception {
        Connection lock = DriverManager.getConnection(SQLitePersistenceTest.jdbcUrl);
        try (Statement statement = lock.createStatement()) {
            statement.execute("BEGIN IMMEDIATE");
        }
        return lock;
    }

    private void assertWrittenOnceTheDatabaseIsFree(ConfigChangeWriter.Write write) throws Exception {
        CountDownLatch failed = new CountDownLatch(1);
        try (Connection lock = lockDatabase()) {
            writer.submit(PV, true, () -> {
                try {
                    write.run();
                } catch (IOException ex) {
                    failed.countDown();
                    throw ex;
                }
            });
            assertTrue(failed.await(LONG.toSeconds(), TimeUnit.SECONDS), "a write on the locked file fails");
            assertTrue(writer.isWaiting(PV));
            assertEquals(1, writer.waitingCount());
        }
        assertEquals(List.of(), writer.awaitWritten(List.of(PV), LONG));
        assertEquals(0, writer.waitingCount());
    }

    @Test
    public void aNewPVIsWrittenAfterAFailedWrite() throws Exception {
        assertWrittenOnceTheDatabaseIsFree(() -> persistence.putTypeInfo(PV, typeInfo(false)));
        assertFalse(persistence.getTypeInfo(PV).isPaused());
    }

    @Test
    public void aChangedPVIsWrittenAfterAFailedWrite() throws Exception {
        persistence.putTypeInfo(PV, typeInfo(false));
        assertWrittenOnceTheDatabaseIsFree(() -> persistence.putTypeInfo(PV, typeInfo(true)));
        assertTrue(persistence.getTypeInfo(PV).isPaused());
    }

    @Test
    public void aRemovedPVIsRemovedAfterAFailedWrite() throws Exception {
        persistence.putTypeInfo(PV, typeInfo(false));
        assertWrittenOnceTheDatabaseIsFree(() -> persistence.deleteTypeInfo(PV));
        assertNull(persistence.getTypeInfo(PV));
    }

    @Test
    public void anArchiveRequestIsWrittenAfterAFailedWrite() throws Exception {
        assertWrittenOnceTheDatabaseIsFree(() -> persistence.putArchivePVRequest(PV, new UserSpecifiedSamplingParams()));
        assertEquals(List.of(PV), persistence.getArchivePVRequestsKeys());
    }

    @Test
    public void anAliasIsWrittenAfterAFailedWrite() throws Exception {
        assertWrittenOnceTheDatabaseIsFree(() -> persistence.putAliasNamesToRealName("TEST:writer:alias", PV));
        assertEquals(PV, persistence.getAliasNamesToRealName("TEST:writer:alias"));
    }

    @Test
    public void theLatestOfTwoChangesIsWritten() throws Exception {
        CountDownLatch failed = new CountDownLatch(1);
        writer.submit(PV, true, () -> {
            failed.countDown();
            throw new IOException("refused");
        });
        assertTrue(failed.await(LONG.toSeconds(), TimeUnit.SECONDS));
        writer.submit(PV, true, () -> persistence.putTypeInfo(PV, typeInfo(true)));
        assertEquals(List.of(), writer.awaitWritten(List.of(PV), LONG));
        assertTrue(persistence.getTypeInfo(PV).isPaused());
    }

    @Test
    public void aChangeMadeDuringTheWriteOfAnOlderOneIsWritten() throws Exception {
        CountDownLatch writing = new CountDownLatch(1);
        CountDownLatch goOn = new CountDownLatch(1);
        List<String> written = Collections.synchronizedList(new ArrayList<>());
        writer.submit(PV, true, () -> {
            writing.countDown();
            awaitQuietly(goOn);
            written.add("older");
        });
        writing.await();
        writer.submit(PV, true, () -> written.add("newer"));
        goOn.countDown();
        assertEquals(List.of(), writer.awaitWritten(List.of(PV), LONG));
        assertEquals(List.of("older", "newer"), written);
    }

    @Test
    public void aChangeThatCannotBeWrittenHoldsNoOtherBack() throws Exception {
        writer.submit("refused", true, () -> {
            throw new IOException("refused");
        });
        writer.submit(PV, true, () -> persistence.putTypeInfo(PV, typeInfo(false)));
        assertEquals(List.of(), writer.awaitWritten(List.of(PV), LONG));
        assertTrue(writer.isWaiting("refused"));
        assertEquals(List.of(PV), persistence.getTypeInfoKeys());
    }

    @Test
    public void anOwnChangeIsWrittenBeforeTheWaitingOnesFromElsewhere() throws Exception {
        CountDownLatch goOn = new CountDownLatch(1);
        List<String> written = Collections.synchronizedList(new ArrayList<>());
        writer.submit("first", false, () -> {
            awaitQuietly(goOn);
            written.add("first");
        });
        writer.submit("elsewhere", false, () -> written.add("elsewhere"));
        writer.submit("own", true, () -> written.add("own"));
        goOn.countDown();
        assertEquals(List.of(), writer.awaitWritten(List.of("first", "elsewhere", "own"), LONG));
        assertTrue(written.indexOf("own") < written.indexOf("elsewhere"), written.toString());
    }

    @Test
    public void theWaitEndsAtItsLimitWhileTheDatabaseIsLocked() throws Exception {
        try (Connection lock = lockDatabase()) {
            writer.submit(PV, true, () -> persistence.putTypeInfo(PV, typeInfo(false)));
            long start = System.nanoTime();
            assertEquals(List.of(PV), writer.awaitWritten(List.of(PV, "another"), Duration.ofSeconds(2)));
            long seconds = Duration.ofNanos(System.nanoTime() - start).toSeconds();
            assertTrue(seconds >= 2 && seconds < 10, seconds + " s");
            assertTrue(writer.oldestWaitingSeconds() >= 2, writer.oldestWaitingSeconds() + " s");
        }
    }

    @Test
    public void aStopWritesTheChangesThatWait() throws Exception {
        Connection lock = lockDatabase();
        writer.submit(PV, true, () -> persistence.putTypeInfo(PV, typeInfo(true)));
        Thread release = new Thread(() -> {
            try {
                Thread.sleep(5000);
                lock.close();
            } catch (Exception ex) {
                throw new IllegalStateException(ex);
            }
        });
        release.start();
        writer.close(LONG);
        release.join();
        assertTrue(persistence.getTypeInfo(PV).isPaused());
    }

    @Test
    public void aStopEndsAtItsLimitWhenAChangeCannotBeWritten() throws Exception {
        writer.submit(PV, true, () -> {
            throw new IOException("refused");
        });
        try (CapturedLog log = new CapturedLog(ConfigChangeWriter.class.getName(), Level.ERROR)) {
            long start = System.nanoTime();
            writer.close(Duration.ofSeconds(2));
            long seconds = Duration.ofNanos(System.nanoTime() - start).toSeconds();
            assertTrue(seconds >= 2 && seconds < 10, seconds + " s");
            assertLossNamed(log, PV);
        }
    }

    private static void assertLossNamed(CapturedLog log, String key) throws Exception {
        log.settle();
        String lost = "The change of " + key + " is not in the database and is lost by this stop";
        assertTrue(log.entries().stream().anyMatch(entry -> entry.message().equals(lost)), log.entries().toString());
    }

    @Test
    public void aWaitThatAStopEndsReturnsTheChangeAsNotWritten() throws Exception {
        writer.submit(PV, true, () -> {
            throw new IOException("refused");
        });
        CompletableFuture<List<String>> waited = CompletableFuture.supplyAsync(() -> {
            try {
                return writer.awaitWritten(List.of(PV), LONG);
            } catch (InterruptedException ex) {
                throw new IllegalStateException(ex);
            }
        });
        Thread.sleep(500);
        assertFalse(waited.isDone());
        writer.close(Duration.ofSeconds(1));
        assertEquals(List.of(PV), waited.get(10, TimeUnit.SECONDS));
    }

    @Test
    public void aChangeAfterTheStopIsNamedAsLost() throws Exception {
        writer.close(Duration.ZERO);
        try (CapturedLog log = new CapturedLog(ConfigChangeWriter.class.getName(), Level.ERROR)) {
            writer.submit("late", true, () -> {});
            assertLossNamed(log, "late");
        }
        assertEquals(List.of("late"), writer.awaitWritten(List.of("late"), LONG));
    }

    @Test
    public void anErrorInAWriteDoesNotEndTheWriter() throws Exception {
        writer.submit("broken", true, () -> {
            throw new NoClassDefFoundError("broken");
        });
        writer.submit(PV, true, () -> persistence.putTypeInfo(PV, typeInfo(false)));
        assertEquals(List.of(), writer.awaitWritten(List.of(PV), LONG));
        assertTrue(writer.isWaiting("broken"));
    }

    @Test
    public void manyChangesThatCannotBeWrittenAreNamedOnceAndSummarizedAtEachPeriod() throws Exception {
        writer.close(Duration.ZERO);
        try (CapturedLog log = new CapturedLog(ConfigChangeWriter.class.getName(), Level.ERROR)) {
            writer = new ConfigChangeWriter(Duration.ofSeconds(3));
            for (int i = 0; i < 300; i++) {
                writer.submit("pv" + i, true, () -> {
                    throw new IOException("refused");
                });
            }
            Thread.sleep(8000);
            log.settle();
            List<String> lines = log.entries().stream().map(entry -> entry.message()).toList();
            for (int i = 0; i < 300; i++) {
                String named = "The change of pv" + i + " is not in the database; it is tried again: java.io.IOException: refused";
                assertEquals(1, lines.stream().filter(named::equals).count(), named);
            }
            List<String> summaries = lines.stream().filter(line -> line.startsWith("Changes that are not in the database: ")).toList();
            assertTrue(summaries.size() >= 2 && summaries.size() <= 3, summaries.toString());
            assertTrue(summaries.getLast().startsWith("Changes that are not in the database: 300, the oldest for "), summaries.toString());
        }
    }

    private static void awaitQuietly(CountDownLatch latch) throws IOException {
        try {
            latch.await();
        } catch (InterruptedException ex) {
            throw new IOException(ex);
        }
    }
}
