package org.epics.archiverappliance;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Runs the shipped scripts/select-build.sh, copied into a git repository of the test whose HEAD the test reads, on
 * folders of empty files named as the WARs of builds. The expected names come from the names the test creates.
 */
class SelectBuildScriptTest {
    private static final Path SCRIPT = Path.of("scripts/select-build.sh");
    private static final List<String> COMPONENTS = List.of("mgmt", "engine", "etl", "retrieval");

    @TempDir
    Path root;

    private Path repo;
    private String commit;

    private record Result(int status, String out, String err) {}

    private static String run(Path dir, String... command) throws Exception {
        Process process = new ProcessBuilder(command).directory(dir.toFile()).redirectErrorStream(true).start();
        String out = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        assertTrue(process.waitFor(30, TimeUnit.SECONDS), String.join(" ", command));
        assertEquals(0, process.exitValue(), String.join(" ", command) + ": " + out);
        return out.trim();
    }

    @BeforeEach
    void repository() throws Exception {
        repo = Files.createDirectories(root.resolve("repo"));
        run(repo, "git", "init", "-q");
        run(repo, "git", "-c", "user.name=test", "-c", "user.email=test@example.org", "commit", "-q", "--allow-empty", "-m", "test");
        commit = run(repo, "git", "rev-parse", "HEAD").substring(0, 8);
        Files.createDirectories(repo.resolve("scripts"));
        Files.copy(SCRIPT, repo.resolve("scripts/select-build.sh"));
    }

    private Path folder(String name) throws IOException {
        return Files.createDirectories(root.resolve(name));
    }

    /** Creates the WARs of a build, all four or the named ones. */
    private static void build(Path folder, String name, String... components) throws IOException {
        for (String component : components.length > 0 ? List.of(components) : COMPONENTS) {
            Files.createFile(folder.resolve(name + "-" + component + ".war"));
        }
    }

    private Result select(Path folder) throws Exception {
        Process process = new ProcessBuilder("sh", repo.resolve("scripts/select-build.sh").toString(), folder.toString())
                .directory(root.toFile()).start();
        String out = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();
        String err = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8).trim();
        assertTrue(process.waitFor(30, TimeUnit.SECONDS), "select-build.sh ends");
        return new Result(process.exitValue(), out, err);
    }

    private static String other(String commit, int digit) {
        char c = commit.charAt(digit);
        return commit.substring(0, digit) + (c == 'a' ? 'b' : 'a') + commit.substring(digit + 1);
    }

    /** (a) A folder of one build gives that build, whatever its commit. */
    @Test
    void oneBuildOfAnotherCommitIsUsed() throws Exception {
        Path folder = folder("one");
        build(folder, "aa-20261201-" + other(commit, 0));
        assertEquals(new Result(0, "aa-20261201-" + other(commit, 0), ""), select(folder));
    }

    /** (b) Several builds give the latest complete build day of the present commit. */
    @Test
    void severalBuildsGiveTheLatestDayOfThePresentCommit() throws Exception {
        Path folder = folder("several");
        build(folder, "aa-20261201-" + commit);
        build(folder, "aa-20261203-" + commit);
        build(folder, "aa-20261209-" + other(commit, 0));
        build(folder, "aa-20261208-" + other(commit, 3));
        assertEquals(new Result(0, "aa-20261203-" + commit, ""), select(folder));
    }

    /** (c) A later day of the present commit without all four WARs is passed over. */
    @Test
    void aLaterDayWithoutAllFourWarsIsPassedOver() throws Exception {
        Path folder = folder("incomplete");
        build(folder, "aa-20261203-" + commit);
        build(folder, "aa-20261205-" + commit, "mgmt", "engine", "retrieval");
        assertEquals(new Result(0, "aa-20261203-" + commit, ""), select(folder));
    }

    /** (d) Several builds without the present commit stop, and the message names the folder and the commit. */
    @Test
    void severalBuildsWithoutThePresentCommitStop() throws Exception {
        Path folder = folder("without");
        build(folder, "aa-20261209-" + other(commit, 0));
        build(folder, "aa-20261208-" + other(commit, 3));
        Result result = select(folder);
        assertEquals(1, result.status(), result.toString());
        assertEquals("", result.out());
        assertTrue(result.err().contains(folder.toString()) && result.err().contains(commit), result.err());
    }

    /** (e) An empty folder stops. */
    @Test
    void anEmptyFolderStops() throws Exception {
        Result result = select(folder("empty"));
        assertEquals(1, result.status(), result.toString());
        assertEquals("", result.out());
    }

    /** (f) A commit with the first seven digits of the present commit and another eighth is not taken. */
    @Test
    void aCommitThatDiffersInTheEighthDigitIsNotTaken() throws Exception {
        Path folder = folder("near");
        build(folder, "aa-20261203-" + commit);
        build(folder, "aa-20261209-" + other(commit, 7));
        assertEquals(new Result(0, "aa-20261203-" + commit, ""), select(folder));
    }
}
