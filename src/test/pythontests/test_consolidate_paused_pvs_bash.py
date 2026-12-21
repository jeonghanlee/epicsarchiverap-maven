"""Exercise the shipped consolidatePausedPVs.bash with only the outer HTTP boundary controlled. The script has no readback: the appliance offers no read of a finished consolidation."""

import unittest

from bash_change_fixture import Answer, ChangeScriptCase, NO_STATUS, consolidate_ok, paused_row, validation


class Test(ChangeScriptCase):
    SCRIPT = "consolidatePausedPVs.bash"

    def serve(self, paused, consolidations):
        self.answers["getPausedPVsReport"] = [Answer([paused_row(pv) for pv in paused])]
        self.answers["consolidateDataForPV"] = consolidations

    def test_consolidates_every_paused_pv(self):
        self.serve(["T:a", "T:b"], [Answer(consolidate_ok("T:a", "MTS")), Answer(consolidate_ok("T:b", "MTS"))])
        result = self.cli(self.url, "MTS")
        self.assertEqual((result.returncode, result.stdout, result.stderr),
                         (0, "Consolidated T:a into MTS\nConsolidated T:b into MTS\n", ""))
        self.assertEqual(self.actions(), ["getPausedPVsReport", "consolidateDataForPV", "consolidateDataForPV"])
        self.assertEqual(self.requests[1][2], {"pv": "T:a", "storage": "MTS"})

    def test_no_paused_pv_sends_no_change(self):
        self.serve([], [Answer(consolidate_ok("T:a", "MTS"))])
        result = self.cli(self.url, "MTS")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "", ""))
        self.assertEqual(self.actions(), ["getPausedPVsReport"])

    def test_a_refused_consolidation_is_exit_1_and_the_next_is_tried(self):
        self.serve(["T:a", "T:b"], [Answer(validation("Cannot find storage with name NOPE for pv T:a")),
                                    Answer(consolidate_ok("T:b", "NOPE"))])
        result = self.cli(self.url, "NOPE")
        self.assertEqual((result.returncode, result.stdout), (1, "Consolidated T:b into NOPE\n"), result.stderr)
        self.assertIn("consolidateDataForPV refused: Cannot find storage with name NOPE for pv T:a", result.stderr)
        self.assertIn("error: not consolidated: T:a", result.stderr)

    def test_http_400_is_a_refusal(self):
        self.serve(["T:a"], [Answer(b"bad request", status=400)])
        result = self.cli(self.url, "MTS")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)

    def test_http_200_without_status_is_exit_3_and_stops(self):
        self.serve(["T:a", "T:b"], [Answer(NO_STATUS)])
        result = self.cli(self.url, "MTS")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("error: stopped at T:a", result.stderr)
        self.assertEqual(self.actions(), ["getPausedPVsReport", "consolidateDataForPV"])

    def test_a_consolidation_that_times_out_is_exit_3_and_stops(self):
        self.serve(["T:a", "T:b"], [Answer(consolidate_ok("T:a", "MTS"), delay=3)])
        result = self.cli("--timeout", "1", self.url, "MTS")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertEqual(self.actions(), ["getPausedPVsReport", "consolidateDataForPV"])

    def test_a_malformed_report_is_exit_1_before_any_consolidation(self):
        self.answers["getPausedPVsReport"] = [Answer(["T:a"])]
        result = self.cli(self.url, "MTS")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getPausedPVsReport"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        for args in ([], [self.url], [self.url, ""], [self.url, "MTS", "extra"], ["--timeout", "-1", self.url, "MTS"],
                     ["--store", "MTS", self.url]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
