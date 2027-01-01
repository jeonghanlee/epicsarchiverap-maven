"""Exercise the shipped consolidateArchivedData.bash with only the outer HTTP boundary controlled."""

import unittest

from bash_change_fixture import Answer, ChangeScriptCase, NO_STATUS, consolidate_ok, pause_ok, resume_ok, state, unsaved, validation


class Test(ChangeScriptCase):
    SCRIPT = "consolidateArchivedData.bash"

    def serve(self, states, pause=None, consolidate=None, resume=None):
        self.answers["getPVStatus"] = [Answer([row]) if isinstance(row, dict) else row for row in states]
        self.answers["pauseArchivingPV"] = [pause or Answer(pause_ok("T:a"))]
        self.answers["consolidateDataForPV"] = [consolidate or Answer(consolidate_ok("T:a", "MTS"))]
        self.answers["resumeArchivingPV"] = [resume or Answer(resume_ok("T:a"))]

    def test_pauses_consolidates_and_resumes_an_archived_pv(self):
        self.serve([state("T:a", "Being archived"), state("T:a", "Paused"), state("T:a", "Being archived")])
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "T:a: consolidated into MTS\n", ""))
        self.assertEqual(self.actions(), ["getPVStatus", "pauseArchivingPV", "getPVStatus", "consolidateDataForPV",
                                          "resumeArchivingPV", "getPVStatus"])
        self.assertEqual(self.requests[3][2], {"pv": "T:a", "storage": "MTS"})

    def test_a_change_that_is_not_saved_yet_is_in_effect_and_warned_of(self):
        self.serve([state("T:a", "Being archived"), state("T:a", "Paused"), state("T:a", "Being archived")],
                   pause=Answer(unsaved(pause_ok("T:a"))), resume=Answer(unsaved(resume_ok("T:a"))))
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (0, "T:a: consolidated into MTS\n"), result.stderr)
        self.assertEqual(result.stderr, "".join(f"warning: {action}: The change is in effect, but it is not in the configuration database after 30 s.\n"
                                                for action in ("pauseArchivingPV", "resumeArchivingPV")))

    def test_a_pv_that_was_paused_is_not_resumed(self):
        self.serve([state("T:a", "Paused")])
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (0, "T:a: consolidated into MTS; left paused\n"), result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus", "consolidateDataForPV"])

    def test_a_pv_that_is_not_archived_is_refused_without_a_change(self):
        self.serve([state("T:a", "Not being archived")])
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)
        self.assertIn('T:a reads "Not being archived"', result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus"])

    def test_a_refused_consolidation_resumes_the_pv_it_paused_and_is_exit_1(self):
        self.serve([state("T:a", "Being archived"), state("T:a", "Paused"), state("T:a", "Being archived")],
                   consolidate=Answer(validation("Cannot find storage with name NOPE for pv T:a")))
        result = self.cli(self.url, "NOPE", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)
        self.assertIn("error: not consolidated: T:a", result.stderr)
        self.assertEqual(self.actions()[-2:], ["resumeArchivingPV", "getPVStatus"])

    def test_a_consolidation_of_unknown_outcome_is_not_followed_by_a_resume(self):
        for name, answer, option in (("timeout", Answer(consolidate_ok("T:a", "MTS"), delay=3), ["--timeout", "1"]),
                                     ("no status", Answer(NO_STATUS), []), ("gateway", Answer(b"timeout", status=504), [])):
            with self.subTest(name=name):
                self.requests.clear()
                self.serve([state("T:a", "Being archived"), state("T:a", "Paused")], consolidate=answer)
                result = self.cli(*option, self.url, "MTS", "--file", self.names_file("# first", "T:a", "T:b"))
                self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
                self.assertIn("error: T:a is left paused", result.stderr)
                self.assertIn("error: stopped at T:a", result.stderr)
                self.assertEqual(self.actions(), ["getPVStatus", "pauseArchivingPV", "getPVStatus", "consolidateDataForPV"])

    def test_a_pause_that_is_refused_is_exit_1_and_the_next_pv_is_tried(self):
        self.answers["getPVStatus"] = [Answer([state("T:a", "Being archived")]), Answer([state("T:b", "Paused")])]
        self.answers["pauseArchivingPV"] = [Answer(validation("PV T:a is already paused"))]
        self.answers["consolidateDataForPV"] = [Answer(consolidate_ok("T:b", "MTS"))]
        result = self.cli(self.url, "MTS", "--file", self.names_file("T:a", "T:b"))
        self.assertEqual((result.returncode, result.stdout), (1, "T:b: consolidated into MTS; left paused\n"), result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus", "pauseArchivingPV", "getPVStatus", "consolidateDataForPV"])

    def test_a_pause_or_a_resume_that_is_not_confirmed_is_exit_3(self):
        with self.subTest(step="pause"):
            self.serve([state("T:a", "Being archived"), state("T:a", "Being archived")])
            result = self.cli(self.url, "MTS", "--pv", "T:a")
            self.assertEqual(result.returncode, 3, result.stderr)
            self.assertIn("the pause of T:a is not confirmed by its status", result.stderr)
            self.assertNotIn("consolidateDataForPV", self.actions())
        with self.subTest(step="resume"):
            self.requests.clear()
            self.serve([state("T:a", "Being archived"), state("T:a", "Paused"), Answer(b"down", status=500)])
            result = self.cli(self.url, "MTS", "--pv", "T:a")
            self.assertEqual(result.returncode, 3, result.stderr)
            self.assertIn("the resume of T:a is not confirmed by its status", result.stderr)

    def test_a_resume_of_unknown_outcome_is_exit_3(self):
        self.serve([state("T:a", "Being archived"), state("T:a", "Paused")], resume=Answer(NO_STATUS))
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_a_malformed_status_is_exit_1_without_a_change(self):
        self.serve([Answer(b"not json")])
        result = self.cli(self.url, "MTS", "--pv", "T:a")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        empty = self.dir / "empty.txt"
        empty.write_text("# nothing\n")
        for args in ([self.url, "MTS"], [self.url, "MTS", "--pv", "T:a", "--file", self.names_file("T:b")],
                     [self.url, "MTS", "--pv", "T:*"], [self.url, "MTS", "--pv", "T:a", "--pv", "T:b"],
                     [self.url, "MTS", "--file", self.names_file("T:a", "T:?")], [self.url, "MTS", "--file", str(empty)],
                     [self.url, "MTS", "--file", str(self.dir / "absent.txt")], [self.url, "--pv", "T:a"],
                     ["-u", self.url, "-s", "MTS", "-p", "T:a"]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
