"""Exercise the shipped changeArchiveStore.bash with only the outer HTTP boundary controlled."""

import json
import unittest

from bash_change_fixture import Answer, ChangeScriptCase, STORES, type_info


class Test(ChangeScriptCase):
    SCRIPT = "changeArchiveStore.bash"

    CHANGE = ["--old", "hold=2", "--new", "hold=3"]

    def changed(self):
        return type_info("T:a", stores=[store.replace("hold=2", "hold=3") for store in STORES])

    def serve(self, reads, put=None):
        self.answers["getPVTypeInfo"] = [row if isinstance(row, Answer) else Answer(row) for row in reads]
        self.answers["putPVTypeInfo"] = [put or Answer(self.changed())]

    def test_without_the_two_texts_it_prints_the_stores_and_posts_nothing(self):
        self.serve([type_info("T:a")])
        result = self.cli(self.url, "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout, result.stderr),
                         (0, "".join(f"T:a: {store}\n" for store in STORES), ""))
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_replaces_the_text_posts_the_whole_document_and_confirms_it(self):
        self.serve([type_info("T:a"), self.changed()])
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual((result.returncode, result.stderr), (0, ""))
        self.assertEqual(result.stdout, "".join(f"T:a: {store}\n" for store in self.changed()["dataStores"]))
        self.assertEqual(self.actions(), ["getPVTypeInfo", "putPVTypeInfo", "getPVTypeInfo"])
        method, _, query, body = self.requests[1]
        self.assertEqual((method, query), ("POST", {"pv": "T:a", "override": "true"}))
        self.assertEqual(json.loads(body), self.changed())

    def test_dry_run_prints_the_proposed_stores_and_posts_nothing(self):
        self.serve([type_info("T:a")])
        result = self.cli("--dry-run", *self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("hold=3", result.stdout)
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_a_pv_without_the_text_is_unchanged_and_posts_nothing(self):
        self.serve([self.changed()])
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "T:a: unchanged\n", ""))
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_an_unknown_pv_is_exit_1_and_the_next_is_tried(self):
        self.serve([Answer(b"not found", status=404), type_info("T:a"), self.changed()])
        result = self.cli(*self.CHANGE, self.url, "--file", self.names_file("T:nosuch", "T:a"))
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn("error: not changed: T:nosuch", result.stderr)
        self.assertIn("T:a: ", result.stdout)

    def test_a_refused_post_is_exit_1(self):
        self.serve([type_info("T:a")], put=Answer(b"no override", status=500))
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)

    def test_a_change_that_is_not_saved_yet_is_confirmed_by_the_readback_and_warned_of(self):
        self.serve([type_info("T:a"), self.changed()], put=Answer(b"not in the configuration database", status=503))
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stderr, "warning: putPVTypeInfo: the change of T:a is in effect, but it is not in the configuration database yet\n")
        self.assertIn("hold=3", result.stdout)

    def test_a_post_of_unknown_outcome_is_exit_3_and_stops(self):
        for name, put, option in (("timeout", Answer(self.changed(), delay=3), ["--timeout", "1"]),
                                  ("gateway", Answer(b"bad gateway", status=502), [])):
            with self.subTest(name=name):
                self.requests.clear()
                self.serve([type_info("T:a")], put=put)
                result = self.cli(*option, *self.CHANGE, self.url, "--file", self.names_file("T:a", "T:b"))
                self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
                self.assertIn("error: stopped at T:a", result.stderr)
                self.assertEqual(self.actions(), ["getPVTypeInfo", "putPVTypeInfo"])

    def test_an_answer_that_differs_from_the_document_sent_is_exit_3(self):
        other = self.changed()
        other["samplingPeriod"] = "2.0"
        self.serve([type_info("T:a")], put=Answer(other))
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
        self.assertIn("the answer of putPVTypeInfo differs from the document sent", result.stderr)

    def test_a_readback_that_fails_or_differs_is_exit_3(self):
        for name, readback in (("fails", Answer(b"down", status=500)), ("differs", Answer(type_info("T:a")))):
            with self.subTest(name=name):
                self.serve([type_info("T:a"), readback])
                result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
                self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)
                self.assertIn("the PVTypeInfo read back differs from the document sent", result.stderr)

    def test_a_malformed_type_info_is_exit_1_and_posts_nothing(self):
        self.serve([{"pvName": "T:a"}])
        result = self.cli(*self.CHANGE, self.url, "--pv", "T:a")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        for args in ([self.url], ["--old", "a", self.url, "--pv", "T:a"], ["--old", "", "--new", "b", self.url, "--pv", "T:a"],
                     ["--dry-run", self.url, "--pv", "T:a"], [self.url, "--pv", "T:a", "--file", self.names_file("T:b")],
                     [self.url, "--pv", ""], ["-u", self.url, "-p", "T:a"], ["-t", self.url, "--pv", "T:a"]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
