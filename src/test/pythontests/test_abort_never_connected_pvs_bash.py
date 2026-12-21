"""Exercise the shipped abortNeverConnectedPVs.bash with only the outer HTTP boundary controlled."""

import unittest

from bash_change_fixture import Answer, ChangeScriptCase, NO_STATUS, abort_no, abort_ok, pending

DAY = 86400


class Test(ChangeScriptCase):
    SCRIPT = "abortNeverConnectedPVs.bash"

    def serve(self, lists, aborts):
        self.answers["getNeverConnectedPVs"] = [Answer(rows) for rows in lists]
        self.answers["abortArchivingPV"] = aborts

    def test_aborts_the_old_request_and_confirms_it(self):
        self.serve([[pending("T:old", 10 * DAY), pending("T:new", 3600)], [pending("T:new", 3600)]], [Answer(abort_ok("T:old"))])
        result = self.cli(self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "Aborted T:old\n", ""))
        self.assertEqual(self.actions(), ["getNeverConnectedPVs", "abortArchivingPV", "getNeverConnectedPVs"])
        self.assertEqual(self.requests[1][2], {"pv": "T:old"})

    def test_older_0_aborts_every_request(self):
        self.serve([[pending("T:a", 60), pending("T:b", 60)], [pending("T:b", 60)], []],
                   [Answer(abort_ok("T:a")), Answer(abort_ok("T:b"))])
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (0, "Aborted T:a\nAborted T:b\n"), result.stderr)

    def test_a_refused_abort_of_a_pending_request_is_exit_1_and_the_next_is_tried(self):
        both = [pending("T:a", 60), pending("T:b", 60)]
        self.serve([both, both, [pending("T:a", 60)]], [Answer(abort_no("T:a")), Answer(abort_ok("T:b"))])
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (1, "Aborted T:b\n"), result.stderr)
        self.assertIn("error: abortArchivingPV refused: status no", result.stderr)
        self.assertIn("error: not aborted: T:a", result.stderr)
        self.assertEqual(self.actions().count("abortArchivingPV"), 2)

    def test_a_refused_abort_of_a_request_that_left_the_list_is_no_failure(self):
        self.serve([[pending("T:a", 60)], []], [Answer(abort_no("T:a"))])
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (0, "No pending request for T:a\n"), result.stderr)

    def test_http_200_without_status_is_exit_3_and_stops(self):
        self.serve([[pending("T:a", 60), pending("T:b", 60)]], [Answer(NO_STATUS)])
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("answered HTTP 200 without a status", result.stderr)
        self.assertIn("error: stopped at T:a", result.stderr)
        self.assertEqual(self.actions(), ["getNeverConnectedPVs", "abortArchivingPV"])

    def test_an_abort_that_times_out_is_exit_3_and_stops(self):
        self.serve([[pending("T:a", 60), pending("T:b", 60)]], [Answer(abort_ok("T:a"), delay=3)])
        result = self.cli("--timeout", "1", "--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("abortArchivingPV was not answered; its outcome is not known", result.stderr)
        self.assertEqual(self.actions(), ["getNeverConnectedPVs", "abortArchivingPV"])

    def test_http_500_is_a_refusal_and_http_502_is_exit_3(self):
        both = [pending("T:a", 60), pending("T:b", 60)]
        self.serve([both, both], [Answer(b"refused", status=500), Answer(b"bad gateway", status=502)])
        result = self.cli("--older", "0", self.url)
        self.assertEqual(result.returncode, 3, result.stderr)
        self.assertIn("error: not aborted: T:a", result.stderr)
        self.assertIn("answered HTTP 502, which is not a refusal of the appliance", result.stderr)
        self.assertIn("error: stopped at T:b", result.stderr)

    def test_a_readback_that_fails_is_exit_3(self):
        self.answers["getNeverConnectedPVs"] = [Answer([pending("T:a", 60)]), Answer(b"down", status=500)]
        self.answers["abortArchivingPV"] = [Answer(abort_ok("T:a"))]
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("is not confirmed by the list of pending requests", result.stderr)

    def test_a_readback_that_still_lists_the_pv_is_exit_3(self):
        self.serve([[pending("T:a", 60)], [pending("T:a", 60)]], [Answer(abort_ok("T:a"))])
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_an_abort_that_cannot_be_sent_is_exit_1_and_stops(self):
        self.answers["getNeverConnectedPVs"] = [Answer([pending("T:a", 60), pending("T:b", 60)], close_after=True)]
        result = self.cli("--older", "0", self.url)
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)
        self.assertIn("abortArchivingPV was not sent: no connection to the appliance", result.stderr)
        self.assertIn("error: stopped at T:a", result.stderr)
        self.assertEqual(self.actions(), ["getNeverConnectedPVs"])

    def test_requests_without_an_age_are_counted_and_not_aborted(self):
        self.serve([[pending("T:undated"), pending("T:new", 3600)]], [Answer(abort_ok("T:undated"))])
        result = self.cli(self.url)
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)
        self.assertIn("1 pending requests have no startOfWorkflowEpochSeconds", result.stderr)
        self.assertEqual(self.actions(), ["getNeverConnectedPVs"])

    def test_a_malformed_list_is_exit_1_before_any_abort(self):
        self.answers["getNeverConnectedPVs"] = [Answer(b"<html>")]
        result = self.cli("--older", "0", self.url)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getNeverConnectedPVs"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        for args in ([], ["--older", "x", self.url], ["--older", "1", "--older", "2", self.url], ["http://127.0.0.1/mgmt"],
                     ["--timeout", "0", self.url], ["-o", "0", self.url], [self.url, "extra"]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
