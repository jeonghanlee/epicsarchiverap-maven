"""Exercise the shipped checkTypeChangedPVs.bash with only the outer HTTP boundary controlled."""

from email import message_from_string
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import socket
import ssl
import subprocess
import tempfile
import threading
import time
import unittest

from verify_bash_samples import MailSink, mail_body

CHANGED = [{"pvName": "TEST:z", "eventsDropped": "9"}, {"pvName": "TEST:a", "eventsDropped": "1"}]
ALERT = "2 PVs have changed type\nTEST:z\nTEST:a\n"
LOGIN = ("mailer", "s3cret-PASS-9154")

REPO = Path(__file__).resolve().parents[3]
SCRIPT = REPO / "docs/book/src/samples/checkTypeChangedPVs.bash"


class CheckTypeChangedPVsBashTest(unittest.TestCase):
    def setUp(self):
        self.status = 200
        self.body = b"[]"
        self.delay = 0
        self.requests = []
        case = self

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                case.requests.append(self.path)
                time.sleep(case.delay)
                try:
                    self.send_response(case.status)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(case.body)))
                    self.end_headers()
                    self.wfile.write(case.body)
                except (BrokenPipeError, ConnectionResetError):
                    pass

            def log_message(self, *args):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.url = f"http://127.0.0.1:{self.server.server_port}/mgmt/bpl"
        self.env = dict(os.environ, NO_PROXY="*", no_proxy="*")

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def cli(self, *args):
        return subprocess.run([str(SCRIPT), *args], text=True, capture_output=True, timeout=10, env=self.env)

    def sink(self, **options):
        sink = MailSink(**options)
        self.addCleanup(sink.close)
        return sink

    def mail_file(self, port, **settings):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = Path(folder.name) / "mail.json"
        path.write_text(json.dumps({"from": "archiver@example.org", "to": ["first@example.org", "second@example.org"],
                                    "url": f"smtp://127.0.0.1:{port}", **settings}))
        return str(path)

    def assert_mailed(self, sink, result, subject):
        """One mail whose envelope and To header name both recipients and whose body is the stdout of the check."""
        self.assertEqual(len(sink.messages), 1, result.stderr)
        mail = message_from_string(sink.messages[0])
        self.assertEqual((mail["From"], mail["To"], mail["Subject"]),
                         ("archiver@example.org", "first@example.org, second@example.org", subject))
        self.assertEqual(mail_body(sink.messages[0]), result.stdout.rstrip("\n"))
        self.assertIn("<archiver@example.org>", sink.envelopes[0]["from"])
        self.assertEqual(sink.envelopes[0]["to"], ["TO:<first@example.org>", "TO:<second@example.org>"])

    def tls(self):
        """Makes a certificate for 127.0.0.1, has curl trust it, and returns the TLS context of a receiver."""
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        key, certificate = str(Path(folder.name) / "key.pem"), str(Path(folder.name) / "cert.pem")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", key,
                        "-out", certificate, "-subj", "/CN=127.0.0.1", "-addext", "subjectAltName=IP:127.0.0.1"],
                       check=True, capture_output=True)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(certificate, key)
        self.env["CURL_CA_BUNDLE"] = certificate
        return context

    def netrc(self, mode=0o600):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = Path(folder.name) / "netrc"
        path.write_text(f"machine 127.0.0.1 login {LOGIN[0]} password {LOGIN[1]}\n")
        path.chmod(mode)
        return str(path)

    def test_empty_report_exits_0(self):
        result = self.cli(self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "No PVs have changed type\n", ""))
        self.assertEqual(self.requests, ["/mgmt/bpl/getPVsByDroppedEventsTypeChange"])

    def test_changed_pvs_are_listed_in_report_order_and_exit_1(self):
        self.body = json.dumps([{"pvName": "TEST:z", "eventsDropped": "9"}, {"pvName": "TEST:a", "eventsDropped": "1"}]).encode()
        result = self.cli(self.url)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(result.stdout, "2 PVs have changed type\nTEST:z\nTEST:a\n")
        self.assertEqual(result.stderr, "")

    def test_failures_exit_3(self):
        self.status = 500
        self.assertEqual(self.cli(self.url).returncode, 3)
        self.status = 200
        for body in (b"[", b'{"pvName": "x"}', b'[{"pvName": ""}]', b'[{"eventsDropped": "1"}]'):
            self.body = body
            result = self.cli(self.url)
            self.assertEqual((result.returncode, result.stdout), (3, ""), body)
        self.delay = 2
        result = self.cli("--timeout", "0.5", self.url)
        self.assertEqual(result.returncode, 3)
        self.assertIn("timed out", result.stderr)

    def test_mail_carries_the_alert_to_every_recipient(self):
        self.body = json.dumps(CHANGED).encode()
        sink = self.sink()
        result = self.cli("--mail", self.mail_file(sink.port), self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (1, ALERT, ""))
        self.assert_mailed(sink, result, "2 PVs have changed type")
        self.assertFalse(sink.envelopes[0]["tls"])

    def test_mail_without_an_alert_opens_no_smtp_connection(self):
        sink = self.sink()
        result = self.cli("--mail", self.mail_file(sink.port), self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "No PVs have changed type\n", ""))
        self.assertEqual(sink.connections, 0)

    def test_mail_that_cannot_be_sent_exits_3_within_the_timeout_and_prints_the_alert(self):
        self.body = json.dumps(CHANGED).encode()
        with socket.socket() as unused:
            unused.bind(("127.0.0.1", 0))
            refused = unused.getsockname()[1]
        result = self.cli("--mail", self.mail_file(refused), self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ALERT))
        self.assertIn("error: mail failed", result.stderr)
        silent = self.sink(silent=True)
        started = time.monotonic()
        result = self.cli("--timeout", "1", "--mail", self.mail_file(silent.port), self.url)
        self.assertLess(time.monotonic() - started, 5)
        self.assertEqual((result.returncode, result.stdout), (3, ALERT))
        self.assertIn("error: mail timed out after 1 seconds", result.stderr)
        self.assertEqual((silent.connections, silent.messages), (1, []))

    def test_invalid_mail_file_exits_2_before_any_request(self):
        self.body = json.dumps(CHANGED).encode()
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        text = Path(folder.name) / "text"
        text.write_text("{")
        cases = [str(Path(folder.name) / "missing"), folder.name, str(text),
                 self.mail_file(25, to=[]), self.mail_file(25, to=["first@example.org", "second"]),
                 self.mail_file(25, to="first@example.org"), self.mail_file(25, **{"from": "a@b\nBcc: c@d"}),
                 self.mail_file(25, url="http://127.0.0.1:25"), self.mail_file(25, starttls="yes"),
                 self.mail_file(25, netrc_file=self.netrc(0o644)), self.mail_file(25, netrc_file=self.netrc(0o660)),
                 self.mail_file(25, netrc_file=str(Path(folder.name) / "missing"))]
        for case in cases:
            result = self.cli("--mail", case, self.url)
            self.assertEqual((result.returncode, result.stdout), (2, ""), Path(case).read_text() if Path(case).is_file() else case)
            self.assertTrue(result.stderr.startswith("error: "), result.stderr)
        self.assertEqual(self.requests, [])

    def test_login_comes_from_the_netrc_file_and_appears_on_no_command_line(self):
        self.body = json.dumps(CHANGED).encode()
        sink = self.sink(login=LOGIN, hold=1)
        mark = f"smtp://127.0.0.1:{sink.port}".encode()
        check = subprocess.Popen([str(SCRIPT), "--mail", self.mail_file(sink.port, netrc_file=self.netrc()), self.url],
                                 text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=self.env)
        seen = set()
        while check.poll() is None:
            for entry in Path("/proc").glob("[0-9]*/cmdline"):
                try:
                    line = entry.read_bytes()
                except OSError:
                    continue
                if mark in line:
                    seen.add(line)
            time.sleep(0.02)
        stdout, stderr = check.communicate()
        self.assertEqual((check.returncode, stdout, stderr), (1, ALERT, ""))
        self.assertEqual((sink.logins, len(sink.messages)), ([LOGIN], 1))
        self.assertTrue(any(b"--mail-rcpt" in line for line in seen), "the curl transfer was not observed")
        for line in seen:
            self.assertNotIn(LOGIN[1].encode(), line)

    def test_login_refused_without_the_netrc_file_exits_3(self):
        self.body = json.dumps(CHANGED).encode()
        sink = self.sink(login=LOGIN)
        result = self.cli("--mail", self.mail_file(sink.port), self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ALERT))
        self.assertIn("error: mail failed", result.stderr)
        self.assertEqual((sink.logins, sink.messages), ([], []))

    @unittest.skipUnless(shutil.which("openssl"), "openssl makes the certificate of the receiver")
    def test_starttls_is_required_when_the_mail_file_asks_for_it(self):
        self.body = json.dumps(CHANGED).encode()
        sink = self.sink(tls=self.tls())
        result = self.cli("--mail", self.mail_file(sink.port, starttls=True), self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (1, ALERT, ""))
        self.assert_mailed(sink, result, "2 PVs have changed type")
        self.assertTrue(sink.envelopes[0]["tls"])
        plain = self.sink()
        result = self.cli("--mail", self.mail_file(plain.port, starttls=True), self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ALERT))
        self.assertIn("error: mail failed", result.stderr)
        self.assertEqual((plain.connections, plain.messages), (1, []))

    @unittest.skipUnless(shutil.which("openssl"), "openssl makes the certificate of the receiver")
    def test_login_is_given_on_the_connection_upgraded_by_starttls(self):
        self.body = json.dumps(CHANGED).encode()
        sink = self.sink(tls=self.tls(), login=LOGIN)
        result = self.cli("--mail", self.mail_file(sink.port, starttls=True, netrc_file=self.netrc()), self.url)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (1, ALERT, ""))
        self.assert_mailed(sink, result, "2 PVs have changed type")
        self.assertEqual((sink.logins, sink.envelopes[0]["tls"]), ([LOGIN], True))
        plain = self.sink(tls=self.tls(), login=LOGIN)
        result = self.cli("--mail", self.mail_file(plain.port, netrc_file=self.netrc()), self.url)
        self.assertEqual((result.returncode, result.stdout), (3, ALERT))
        self.assertEqual((plain.logins, plain.messages), ([], []))

    def test_usage_help_and_invalid_arguments_exit_2(self):
        result = self.cli("-h")
        self.assertEqual(result.returncode, 0)
        self.assertIn("usage: checkTypeChangedPVs.bash [--timeout SEC] [--mail FILE] BPL_URL", result.stdout)
        for args in ((), ("http://host/mgmt",), ("--timeout", "-1", self.url), (self.url, "extra")):
            result = self.cli(*args)
            self.assertEqual(result.returncode, 2, args)
            self.assertEqual(result.stdout, "")
        self.assertEqual(self.requests, [])


if __name__ == "__main__":
    unittest.main()
