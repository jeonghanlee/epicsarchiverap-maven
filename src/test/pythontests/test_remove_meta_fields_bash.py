"""Exercise the shipped removeMetaFields.bash with only the outer HTTP boundary controlled."""

import json
import unittest

from bash_change_fixture import Answer, ChangeScriptCase, FIELDS, type_info


class Test(ChangeScriptCase):
    SCRIPT = "removeMetaFields.bash"

    def serve(self, reads, put=None):
        self.answers["getPVTypeInfo"] = [row if isinstance(row, Answer) else Answer(row) for row in reads]
        self.answers["putPVTypeInfo"] = [put or Answer(type_info("T:a", fields=[]))]

    def test_removes_the_fields_posts_the_whole_document_and_confirms_it(self):
        self.serve([type_info("T:a"), type_info("T:a", fields=[])])
        result = self.cli(self.url, "T:a")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "T:a: removed " + " ".join(FIELDS) + "\n", ""))
        self.assertEqual(self.actions(), ["getPVTypeInfo", "putPVTypeInfo", "getPVTypeInfo"])
        method, _, query, body = self.requests[1]
        self.assertEqual((method, query), ("POST", {"pv": "T:a", "override": "true"}))
        self.assertEqual(json.loads(body), type_info("T:a", fields=[]))

    def test_a_pv_without_fields_posts_nothing(self):
        self.serve([type_info("T:a", fields=[])])
        result = self.cli(self.url, "T:a")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "T:a: no fields archived\n", ""))
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_an_unknown_pv_is_exit_1(self):
        self.serve([Answer(b"not found", status=404)])
        result = self.cli(self.url, "T:nosuch")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_a_refused_post_is_exit_1(self):
        self.serve([type_info("T:a")], put=Answer(b"no override", status=500))
        result = self.cli(self.url, "T:a")
        self.assertEqual((result.returncode, result.stdout), (1, ""), result.stderr)

    def test_a_post_of_unknown_outcome_is_exit_3(self):
        for name, put, option in (("timeout", Answer(type_info("T:a", fields=[]), delay=3), ["--timeout", "1"]),
                                  ("gateway", Answer(b"bad gateway", status=503), [])):
            with self.subTest(name=name):
                self.serve([type_info("T:a")], put=put)
                result = self.cli(*option, self.url, "T:a")
                self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_an_answer_that_keeps_a_field_is_exit_3(self):
        self.serve([type_info("T:a")], put=Answer(type_info("T:a", fields=["HIHI"])))
        result = self.cli(self.url, "T:a")
        self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_a_readback_that_fails_or_differs_is_exit_3(self):
        for name, readback in (("fails", Answer(b"down", status=500)), ("differs", Answer(type_info("T:a")))):
            with self.subTest(name=name):
                self.serve([type_info("T:a"), readback])
                result = self.cli(self.url, "T:a")
                self.assertEqual((result.returncode, result.stdout), (3, ""), result.stderr)

    def test_a_malformed_type_info_is_exit_1_and_posts_nothing(self):
        self.serve([Answer(b"[]")])
        result = self.cli(self.url, "T:a")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertEqual(self.actions(), ["getPVTypeInfo"])

    def test_invalid_arguments_are_exit_2_before_any_request(self):
        for args in ([], [self.url], [self.url, ""], [self.url, "T:a", "T:b"], ["--timeout", "abc", self.url, "T:a"],
                     ["http://user@127.0.0.1/mgmt/bpl", "T:a"]):
            with self.subTest(args=args):
                self.assertEqual(self.cli(*args).returncode, 2)
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
