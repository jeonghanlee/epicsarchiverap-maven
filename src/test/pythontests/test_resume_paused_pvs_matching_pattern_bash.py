"""Exercise the shipped resumePausedPVsMatchingPattern.bash with only the outer HTTP boundary controlled."""

import unittest

from bash_change_fixture import Answer, ChangeScriptCase, NO_STATUS, resume_ok, state, validation


class Test(ChangeScriptCase):
    SCRIPT = "resumePausedPVsMatchingPattern.bash"

    def serve(self, matches, readbacks, resumes):
        self.answers["getPVStatus"] = [Answer(matches)] + [Answer([row]) for row in readbacks]
        self.answers["resumeArchivingPV"] = resumes

    def test_resumes_the_paused_pvs_and_confirms_each(self):
        self.serve([state("T:a", "Paused"), state("T:b", "Being archived"), state("T:c", "Paused")],
                   [state("T:a", "Being archived"), state("T:c", "Appliance assigned")],
                   [Answer(resume_ok("T:a")), Answer(resume_ok("T:c"))])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "Resumed T:a\nResumed T:c\n", ""))
        self.assertEqual(self.actions(), ["getPVStatus", "resumeArchivingPV", "getPVStatus", "resumeArchivingPV", "getPVStatus"])
        self.assertEqual([self.requests[i][2] for i in (0, 1, 2)], [{"pv": "T:*"}, {"pv": "T:a"}, {"pv": "T:a"}])

    def test_no_paused_pv_sends_no_change(self):
        self.serve([state("T:b", "Being archived")], [], [Answer(resume_ok("T:b"))])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "", ""))
        self.assertEqual(self.actions(), ["getPVStatus"])

    def test_a_refused_resume_is_exit_1_and_the_next_is_tried(self):
        self.serve([state("T:a", "Paused"), state("T:c", "Paused")], [state("T:c", "Being archived")],
                   [Answer(validation("PV T:a is not paused")), Answer(resume_ok("T:c"))])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (1, "Resumed T:c\n"), result.stderr)
        self.assertIn("resumeArchivingPV refused: PV T:a is not paused", result.stderr)
        self.assertIn("error: not resumed: T:a", result.stderr)

    def test_http_200_without_status_is_exit_3_and_stops(self):
        self.serve([state("T:a", "Paused"), state("T:c", "Paused")], [], [Answer(NO_STATUS)])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("error: stopped at T:a", result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus", "resumeArchivingPV"])

    def test_a_resume_that_times_out_is_exit_3_and_stops(self):
        self.serve([state("T:a", "Paused"), state("T:c", "Paused")], [], [Answer(resume_ok("T:a"), delay=3)])
        result = self.cli("--timeout", "1", self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus", "resumeArchivingPV"])

    def test_http_500_is_a_refusal(self):
        self.serve([state("T:a", "Paused")], [], [Answer(b"refused", status=500)])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)

    def test_a_readback_that_fails_is_exit_3(self):
        self.answers["getPVStatus"] = [Answer([state("T:a", "Paused")]), Answer(b"down", status=500)]
        self.answers["resumeArchivingPV"] = [Answer(resume_ok("T:a"))]
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("the resume of T:a is not confirmed by its status", result.stderr)

    def test_a_readback_that_still_reads_paused_is_exit_3(self):
        self.serve([state("T:a", "Paused")], [state("T:a", "Paused")], [Answer(resume_ok("T:a"))])
        result = self.cli(self.url, "T:*")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_a_malformed_status_is_exit_1_before_any_resume(self):
        self.answers["getPVStatus"] = [Answer({"status": "Paused"})]
        result = self.cli(self.url, "T:*")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getPVStatus"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        for args in ([], [self.url], [self.url, ""], [self.url, "T:*", "extra"], ["--timeout", "x", self.url, "T:*"],
                     ["ftp://127.0.0.1/mgmt/bpl", "T:*"]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
