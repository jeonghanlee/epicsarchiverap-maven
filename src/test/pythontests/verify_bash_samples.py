#!/usr/bin/env python3
"""Check the Bash sample scripts on a dedicated local appliance.

The runner starts the real launcher and the shipped IOC fixture, archives a set of fixture PVs,
then runs each selected script's original (read from git at ORIGINAL_COMMIT) and its .bash
replacement on the same inputs. Outputs must agree except for the intentional changes each
case names. The scripts that have no original, getDataToCsv.bash and csvStats.bash, are checked
against independent requests and computations of the same samples. Evidence is retained in the run folder.
"""

import argparse
import base64
import csv
import copy
import datetime
import glob
import http.server
import io
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import socketserver
import ssl
import statistics
import subprocess
import threading
import sys
import time
import uuid
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import ProxyHandler, Request, build_opener

from verify_list_archived_pvs import FIXTURE, REPO, digest, owned_jvms_alive, save, stop_owned_jvms, wait_for

# ARC_SAMPLES_DIR names another folder of the scripts, as the unit tests of the Bash samples read it.
SAMPLES = Path(os.environ.get("ARC_SAMPLES_DIR") or REPO / "docs/book/src/samples").resolve()
ORIGINAL_COMMIT = "d1cd363c"
PV_COUNT = 20
START_TIMEOUT = 180
ARCHIVE_TIMEOUT = 360
STOP_TIMEOUT = 300
STOP_ALLOWANCE = 7
HTTP_TIMEOUT = 30
# Bounds of the checks of the scripts that change state, in seconds.
STATE_TIMEOUT = 30
STS_TIMEOUT = 120
ETL_TIMEOUT = 120
PROXY_UPSTREAM_TIMEOUT = 300
HOUR_MARGIN = 240
SETTLE = 15
FAULT_TIMEOUT = "5"


class MailSink:
    """A loopback SMTP receiver that keeps each message's raw text and its envelope.

    By default it has no TLS and asks for no login. With login=(user, password) it refuses MAIL until
    AUTH PLAIN has given that login. With tls, an ssl.SSLContext, it offers STARTTLS, and then offers and
    takes a login only on the upgraded connection. With silent it accepts a connection and never
    answers. hold delays the answer to MAIL by that many seconds.
    """

    def __init__(self, login=None, tls=None, silent=False, hold=0):
        self.messages = []
        self.envelopes = []
        self.logins = []
        self.connections = 0
        sink = self

        class Handler(socketserver.StreamRequestHandler):
            def handle(self):
                sink.connections += 1
                if silent:
                    self.rfile.read()
                    return
                self.wfile.write(b"220 sink\r\n")
                secure, authenticated, sender, recipients = False, login is None, None, []
                while True:
                    line = self.rfile.readline()
                    if not line:
                        return
                    verb, _, argument = line.strip().partition(b" ")
                    verb = verb.upper()
                    if verb in (b"EHLO", b"HELO"):
                        offers = [b"sink"]
                        if verb == b"EHLO":
                            offers += ([b"STARTTLS"] if tls and not secure else []) + ([b"AUTH PLAIN"] if login and (secure or not tls) else [])
                        for offer in offers[:-1]:
                            self.wfile.write(b"250-" + offer + b"\r\n")
                        self.wfile.write(b"250 " + offers[-1] + b"\r\n")
                    elif verb == b"STARTTLS" and tls and not secure:
                        self.wfile.write(b"220 ready\r\n")
                        self.connection = tls.wrap_socket(self.connection, server_side=True)
                        self.rfile = self.connection.makefile("rb")
                        self.wfile = self.connection.makefile("wb", 0)
                        secure = True
                    elif verb == b"AUTH" and login and (secure or not tls):
                        response = argument.partition(b" ")[2]
                        if not response:
                            self.wfile.write(b"334 \r\n")
                            response = self.rfile.readline().strip()
                        given = tuple(base64.b64decode(response).decode("utf-8", "replace").split("\0")[1:])
                        sink.logins.append(given)
                        authenticated = given == tuple(login)
                        self.wfile.write(b"235 accepted\r\n" if authenticated else b"535 refused\r\n")
                    elif verb == b"MAIL":
                        time.sleep(hold)
                        if authenticated:
                            sender, recipients = argument.decode("utf-8", "replace"), []
                            self.wfile.write(b"250 ok\r\n")
                        else:
                            self.wfile.write(b"530 login required\r\n")
                    elif verb == b"RCPT":
                        recipients.append(argument.decode("utf-8", "replace"))
                        self.wfile.write(b"250 ok\r\n")
                    elif verb == b"DATA":
                        self.wfile.write(b"354 end with .\r\n")
                        data = []
                        for body_line in iter(self.rfile.readline, b""):
                            if body_line in (b".\r\n", b".\n"):
                                break
                            data.append(body_line[1:] if body_line.startswith(b"..") else body_line)
                        sink.messages.append(b"".join(data).decode("utf-8", "replace").replace("\r\n", "\n"))
                        sink.envelopes.append({"from": sender, "to": recipients, "tls": secure})
                        self.wfile.write(b"250 queued\r\n")
                    elif verb == b"QUIT":
                        self.wfile.write(b"221 bye\r\n")
                        return
                    else:
                        self.wfile.write(b"250 ok\r\n")

            def finish(self):
                super().finish()
                if isinstance(self.connection, ssl.SSLSocket):
                    self.connection.close()

        self.server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Handler)
        self.server.daemon_threads = True
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()


def mail_body(message):
    """Returns the body of one received plain-text message without its trailing newlines."""
    return message.split("\n\n", 1)[1].rstrip("\n") if "\n\n" in message else ""


class Run:
    """Holds the appliance, the evidence folder and the case results of one verification run."""

    def __init__(self, root, env, bpl, prefix, pvs, retrieval=None):
        self.root = root
        self.retrieval = retrieval
        self.env = env
        self.bpl = bpl
        self.prefix = prefix
        self.pvs = pvs
        self.results = []
        self.http = build_opener(ProxyHandler({}))
        self.originals = root / "originals"
        self.originals.mkdir()

    def request(self, action, params=None, data=None):
        url = self.bpl + "/" + action + ("?" + urlencode(params) if params else "")
        req = Request(url, data=json.dumps(data).encode() if data is not None else None,
                      headers={"Content-Type": "application/json"} if data is not None else {})
        with self.http.open(req, timeout=HTTP_TIMEOUT) as response:
            body = json.load(response)
        with (self.root / "http.jsonl").open("a") as out:
            out.write(json.dumps({"url": url, "request": data, "response": body}) + "\n")
        return body

    def original(self, name):
        path = self.originals / f"{name}.py"
        if not path.exists():
            source = subprocess.check_output(["git", "show", f"{ORIGINAL_COMMIT}:docs/book/src/samples/{name}.py"],
                                             cwd=REPO)
            path.write_bytes(source)
        return path

    def mail_env(self):
        """Starts the loopback SMTP receiver and the mail configuration the original alert scripts read."""
        if getattr(self, "mail", None) is None:
            self.mail = MailSink()
            config = self.root / "mail-config.json"
            config.write_text(json.dumps({"from": "archiver@localhost", "to": ["operator@localhost", "second@localhost"],
                                          "smtphost": "127.0.0.1", "port": self.mail.port, "use_ssl": False,
                                          "use_tls": False, "username": "", "password": ""}))
            self.env["ARCHAPPL_NAGIOS_EMAIL_CONFIG"] = str(config)
            self.original("emailHandler")
        return self.mail

    def mail_compare(self, case, name, args, alert_expected):
        """Compares the mail an original sends with the replacement's stdout and exit status."""
        mail = self.mail_env()
        before = len(mail.messages)

        def judge(original, replacement):
            sent = mail.messages[before:]
            save(self.root, f"{case}.mail.json", sent)
            if original.returncode != 0:
                return f"original exit {original.returncode}"
            if alert_expected:
                if len(sent) != 1 or replacement.returncode != 1 or replacement.stderr:
                    return f"expected one mail and exit 1; got {len(sent)} mails, exit {replacement.returncode}"
                if mail_body(sent[0]) != replacement.stdout.rstrip("\n"):
                    return "mail body differs from the replacement's stdout"
            elif sent or replacement.returncode != 0 or replacement.stdout or replacement.stderr:
                return f"expected no mail and a silent exit 0; got {len(sent)} mails, exit {replacement.returncode}"
            return None

        self.compare(case, name, args, judge)

    def execute(self, label, command):
        result = subprocess.run(command, env=self.env, text=True, capture_output=True, timeout=HTTP_TIMEOUT + 60)
        (self.root / f"{label}.stdout").write_text(result.stdout)
        (self.root / f"{label}.stderr").write_text(result.stderr)
        return result

    def compare(self, case, name, args, expect=None):
        """Run original and replacement on the same arguments; expect(original, bash) returns a reason or None."""
        original = self.execute(f"{case}.original", [sys.executable, str(self.original(name)), *args])
        replacement = self.execute(f"{case}.bash", [str(SAMPLES / f"{name}.bash"), *args])
        reason = (expect or same_output)(original, replacement)
        passed = reason is None
        self.results.append({
            "case": case, "script": name, "args": [str(a) for a in args],
            "original_exit": original.returncode, "bash_exit": replacement.returncode,
            "original_lines": len(original.stdout.splitlines()), "bash_lines": len(replacement.stdout.splitlines()),
            "passed": passed, "reason": reason,
        })
        save(self.root, "results.json", self.results)
        print(f"[ {'PASS' if passed else 'FAIL'} ] {case}: original exit {original.returncode}, "
              f"bash exit {replacement.returncode}, {len(replacement.stdout.splitlines())} lines", flush=True)
        if not passed:
            raise RuntimeError(f"{case} failed: {reason}")


def same_output(original, replacement):
    if original.returncode != 0 or replacement.returncode != 0:
        return f"exit {original.returncode}/{replacement.returncode}"
    if replacement.stderr:
        return "replacement wrote to stderr"
    if original.stdout != replacement.stdout:
        return "stdout differs"
    return None


def unarchived_pvs_cases(run):
    archived = run.pvs[:10]
    unknown = [f"{run.prefix}unknown_{i}" for i in range(5)]
    rows = [f"{name},MONITOR,1" for name in archived]
    rows += [f"{name},row{i}" for i, name in enumerate(unknown)]
    rows += [f"{unknown[0]},duplicate-last", f"{archived[0]}.HIHI", f"{archived[1]}.VAL"]
    csv = run.root / "unarchived-input.csv"
    csv.write_text("\n".join(rows) + "\n")
    run.compare("unarchivedPVs-mixed", "unarchivedPVs", [run.bpl, csv])

    known = run.root / "unarchived-known.csv"
    known.write_text("\n".join(archived) + "\n")
    run.compare("unarchivedPVs-all-known", "unarchivedPVs", [run.bpl, known])

    blank = run.root / "unarchived-blank.csv"
    blank.write_text(f"{unknown[2]}\n\n{archived[2]}\n")

    def blank_line_skipped(original, replacement):
        # Intentional change: a blank line is skipped instead of being sent as an empty name.
        if original.returncode != 0 or replacement.returncode != 0:
            return f"exit {original.returncode}/{replacement.returncode}"
        if original.stdout != "\n" + replacement.stdout or replacement.stdout != unknown[2] + "\n":
            return "expected the original to add exactly one empty row for the blank line"
        return None

    run.compare("unarchivedPVs-blank-line", "unarchivedPVs", [run.bpl, blank], blank_line_skipped)

    padded = run.root / "unarchived-padded.csv"
    padded.write_text(f"{archived[3]} ,meta\n{unknown[3]},row\n  {unknown[3]} , padded\n")

    def first_column_trimmed(original, replacement):
        # Intentional change: the first column is trimmed, so a padded name matches its PV.
        # The original sends "<name> " and reports the archived PV as unarchived and the
        # padded unknown name as a second PV.
        if original.returncode != 0 or replacement.returncode != 0:
            return f"exit {original.returncode}/{replacement.returncode}"
        expected_original = f"{unknown[3]},row\n{unknown[3]} , padded\n{archived[3]} ,meta\n"
        if sorted(original.stdout.splitlines()) != sorted(expected_original.splitlines()):
            return "original did not report the padded archived name and both unknown rows"
        if replacement.stdout != f"{unknown[3]} , padded\n":
            return "replacement did not trim the first column"
        return None

    run.compare("unarchivedPVs-padded-first-column", "unarchivedPVs", [run.bpl, padded], first_column_trimmed)


def archived_pvs_not_in_list_cases(run):
    configured = run.request("getAllPVs", {"limit": -1})
    save(run.root, "not-in-list-configured.json", configured)
    listed = run.pvs[:12] + [f"{run.prefix}unknown_0"]
    csv = run.root / "not-in-list-input.csv"
    csv.write_text("\n".join(f"{name},meta" for name in listed) + "\n")

    def expected_absent(original, replacement):
        reason = same_output(original, replacement)
        if reason:
            return reason
        expected = sorted(set(configured) - set(listed))
        if replacement.stdout.splitlines() != expected:
            return "output is not the configured PVs absent from the list"
        return None

    run.compare("archivedPVsNotInList-partial", "archivedPVsNotInList", [run.bpl, csv], expected_absent)

    everything = run.root / "not-in-list-all.csv"
    everything.write_text("\n".join(configured) + "\n")
    run.compare("archivedPVsNotInList-all-listed", "archivedPVsNotInList", [run.bpl, everything])

    empty = run.root / "not-in-list-empty.csv"
    empty.write_text("\n")

    def empty_rejected_before_http(original, replacement):
        # Intentional change: an input without names exits 2 before HTTP. The original sends
        # one empty name, which the server does not treat as empty, so it lists every configured PV.
        if replacement.returncode != 2 or replacement.stdout or "contains no names" not in replacement.stderr:
            return f"replacement exit {replacement.returncode}; expected 2 with a diagnostic"
        if original.returncode != 0 or original.stdout.splitlines() != sorted(configured):
            return "original did not list every configured PV for the blank line"
        return None

    run.compare("archivedPVsNotInList-empty", "archivedPVsNotInList", [run.bpl, empty], empty_rejected_before_http)


def ensure_type_change(run):
    """Give one archived PV a configured type that disagrees with its IOC record, through the shipped BPL."""
    if getattr(run, "type_changed_pv", None):
        return run.type_changed_pv
    pv = run.pvs[6]
    run.request("pauseArchivingPV", {"pv": pv})
    info = run.request("getPVTypeInfo", {"pv": pv})
    save(run.root, "type-original.json", info)
    info[next(key for key in info if key.lower() == "dbrtype")] = "DBR_SCALAR_FLOAT"
    run.request("putPVTypeInfo", {"pv": pv, "override": "true"}, data=info)
    run.request("resumeArchivingPV", {"pv": pv})
    changed = wait_for(lambda: [row for row in run.request("getPVsByDroppedEventsTypeChange") if row["pvName"] == pv],
                       90, "type-change report naming the changed PV")
    save(run.root, "type-changed.json", changed)
    run.type_changed_pv = pv
    return pv


def list_type_changes_empty(run):
    run.compare("listTypeChanges-empty", "listTypeChanges", [run.bpl], expect_empty_type_report)


def expect_empty_type_report(original, replacement):
    reason = same_output(original, replacement)
    if reason:
        return reason
    return None if not replacement.stdout else "the type-change report is not empty"


def list_type_changes_cases(run):
    pv = ensure_type_change(run)

    def names_changed_pv(original, replacement):
        # Intentional difference: the engine pauses the changed PV and the report lists it with its two types;
        # the original reads the details of the PV, which carry no engine fields once the channel is gone, and
        # ends with a KeyError, while the replacement prints the PV from the report row.
        if original.returncode == 0 or "KeyError" not in original.stderr:
            return f"the original was expected to fail on the paused PV; exit {original.returncode}"
        if replacement.returncode != 0 or replacement.stderr:
            return f"replacement exit {replacement.returncode}, stderr {replacement.stderr!r}"
        if pv not in replacement.stdout or "Current DBR_SCALAR_DOUBLE" not in replacement.stdout:
            return "output does not show the changed PV with its CA type"
        return None

    run.compare("listTypeChanges-changed", "listTypeChanges", [run.bpl], names_changed_pv)


def check_for_engine_activity_cases(run):
    sts = run.root / "appliance/stores/sts"
    interval = "25"

    def both_saw_changes(original, replacement):
        # The two runs cover different windows, so only the presence of changes is compared.
        if original.returncode != 0 or replacement.returncode != 0 or replacement.stderr:
            return f"exit {original.returncode}/{replacement.returncode}"
        for result in (original, replacement):
            words = result.stdout.split()
            if len(words) != 7 or not words[0].isdigit() or int(words[0]) < 1 \
                    or " ".join(words[1:]) != f"changes were detected in {interval} seconds":
                return f"unexpected output: {result.stdout!r}"
        return None

    run.compare("checkForEngineActivity-sts", "checkForEngineActivity", ["-t", interval, sts], both_saw_changes)

    quiet = run.root / "quiet-store"
    (quiet / "PV").mkdir(parents=True)
    (quiet / "PV/static.pb").write_bytes(b"static")

    def no_change_exits_1(original, replacement):
        # Intentional change: no change exits 1 instead of -1 (status 255).
        expected = "No changes detected in the last 3 seconds\n"
        if original.returncode != 255 or replacement.returncode != 1:
            return f"exit {original.returncode}/{replacement.returncode}; expected 255/1"
        if original.stdout != expected or replacement.stdout != expected or replacement.stderr:
            return "outputs differ"
        return None

    run.compare("checkForEngineActivity-quiet", "checkForEngineActivity", ["-t", "3", quiet], no_change_exits_1)


def check_connected_pvs_cases(run):
    run.mail_compare("checkConnectedPVs-quiet", "checkConnectedPVs", [run.bpl], alert_expected=False)
    run.mail_compare("checkConnectedPVs-alert", "checkConnectedPVs", ["-d", "-1", run.bpl], alert_expected=True)


def check_type_changed_pvs_empty(run):
    mail = run.mail_env()
    before = len(mail.messages)

    def judge(original, replacement):
        sent = mail.messages[before:]
        save(run.root, "checkTypeChangedPVs-empty.mail.json", sent)
        if sent or original.returncode != 0 or replacement.returncode != 0 or replacement.stderr:
            return f"expected no mail and exit 0; got {len(sent)} mails, exit {replacement.returncode}"
        if original.stdout != replacement.stdout or replacement.stdout != "No PVs have changed type\n":
            return "expected the same no-change line"
        return None

    run.compare("checkTypeChangedPVs-empty", "checkTypeChangedPVs", [run.bpl], judge)


def check_type_changed_pvs_cases(run):
    mail = run.mail_env()

    def report_matches(alert_expected):
        def judge(original, replacement):
            sent = mail.messages[judge.before:]
            save(run.root, f"checkTypeChangedPVs-{'changed' if alert_expected else 'empty'}.mail.json", sent)
            if original.returncode != 0 or replacement.stderr:
                return f"exit {original.returncode}/{replacement.returncode}"
            lines = replacement.stdout.splitlines()
            if not alert_expected:
                if sent or replacement.returncode != 0 or original.stdout != replacement.stdout:
                    return "expected no mail and the same no-change line"
                return None
            if len(sent) != 1 or replacement.returncode != 1:
                return f"expected one mail and exit 1; got {len(sent)}, exit {replacement.returncode}"
            if lines[0] != original.stdout.rstrip("\n") or lines[1:] != mail_body(sent[0]).splitlines()[1:]:
                return "count line or PV names differ from the original's output and mail"
            return None
        judge.before = len(mail.messages)
        return judge

    ensure_type_change(run)
    run.compare("checkTypeChangedPVs-changed", "checkTypeChangedPVs", [run.bpl], report_matches(True))


def storage_size_check_cases(run):
    mail = run.mail_env()

    units = {"B": 0, "KB": 1, "MB": 2, "GB": 3, "TB": 4}

    def original_rows(lines):
        rows = []
        for line in lines:
            name, value = line[len("PV: "):].rsplit(" Size(GB/year): ", 1)
            rows.append((name, float(value)))
        return rows

    def replacement_rows(lines):
        rows = []
        for line in lines:
            name, value = line[len("PV: "):].rsplit(" Size: ", 1)
            number, unit = value.removesuffix("/year").split(" ")
            rows.append((name, float(number) * 1024 ** units[unit] / 1024 ** 3))
        return rows

    def judge_alert(original, replacement):
        sent = mail.messages[judge_alert.before:]
        save(run.root, "storageSizeCheck-alert.mail.json", sent)
        if original.returncode != 0 or replacement.returncode != 1 or replacement.stderr or len(sent) != 1:
            return f"exit {original.returncode}/{replacement.returncode}, {len(sent)} mails"
        body = mail_body(sent[0]).splitlines()
        lines = replacement.stdout.splitlines()
        # Intentional change: the header puts a space before the unit and rates print in readable
        # units with three significant digits, so names compare exactly and rates within rounding.
        if body[0].replace("GB/year", " GB/year") != lines[0]:
            return "header differs"
        # The server re-estimates rates while archiving, so each printed rate must match, within
        # rounding, the original's mail or a report read right after the replacement ran.
        readback = {row["pvName"]: float(row["storageRate_GBperYear"])
                    for row in run.request("getStorageRateReport", {"limit": 15})}
        mailed, got = dict(original_rows(body[1:])), replacement_rows(lines[1:])
        if not got or {name for name, _ in got} != set(mailed):
            return "the replacement reports a different set of PVs than the mail"
        for name, value in got:
            if not any(abs(value - ref) <= 0.005 * ref for ref in (mailed[name], readback.get(name, -1.0))):
                return f"rate of {name} matches neither the mail nor the readback within rounding"
        if [value for _, value in got] != sorted((value for _, value in got), reverse=True):
            return "the replacement's rates are not in descending order"
        return None

    def judge_quiet(original, replacement):
        if mail.messages[judge_quiet.before:] or original.returncode != 0 or original.stdout:
            return "original mailed or printed"
        if replacement.returncode != 0 or replacement.stdout or replacement.stderr:
            return f"replacement exit {replacement.returncode} with output"
        return None

    judge_quiet.before = len(mail.messages)
    run.compare("storageSizeCheck-quiet", "storageSizeCheck", [run.bpl, "1000000"], judge_quiet)
    judge_alert.before = len(mail.messages)
    run.compare("storageSizeCheck-alert", "storageSizeCheck", [run.bpl, "-1.0", "--limit", "15"], judge_alert)


def documented_cases(run):
    """Executes the scripting page's Bash sample commands verbatim against the appliance."""
    page = (REPO / "docs/book/src/scripting.md").read_text()
    section = page.split("## Bash sample scripts\n", 1)[1].split("\n## ", 1)[0]
    blocks = [part.split("```", 1)[0] for part in section.split("```bash\n")[1:]]
    pv_file = run.root / "documented-pvs.csv"
    pv_file.write_text("\n".join([f"{run.pvs[0]},meta", f"{run.prefix}unknown_doc"]) + "\n")
    env = dict(run.env, BPL_URL=run.bpl, PV_FILE=str(pv_file), STS_FOLDER=str(run.root / "appliance/stores/sts"))
    commands = "\n".join(blocks)
    command = ["bash", "-e", "-c", commands]
    result = subprocess.run(command, cwd=REPO, env=env, text=True, capture_output=True, timeout=300)
    (run.root / "documented-commands.stdout").write_text(result.stdout)
    (run.root / "documented-commands.stderr").write_text(result.stderr)
    lines = result.stdout.splitlines()
    expected_start = [f"{run.prefix}unknown_doc"]
    passed = (result.returncode == 0 and not result.stderr and len(blocks) == 3
              and lines[:1] == expected_start and any("changes were detected in 30 seconds" in line for line in lines))
    run.results.append({"case": "documented-commands", "blocks": len(blocks), "exit": result.returncode,
                        "lines": len(lines), "passed": passed})
    save(run.root, "results.json", run.results)
    print(f"[ {'PASS' if passed else 'FAIL'} ] documented-commands: {len(blocks)} blocks, exit {result.returncode}",
          flush=True)
    if not passed:
        raise RuntimeError("documented commands failed; see documented-commands.stdout and .stderr")


DATA_PV_NAMES = ("UnitTestNoNamingConvention:sine", "UnitTestNoNamingConvention:cosine", "--ArchUnitTest:sine")
DATA_WINDOW_SECONDS = 60
DATA_MINIMUM_SAMPLES = 25
DATA_TIMEOUT = 240
UTC_FORMAT = "%Y-%m-%dT%H:%M:%SZ"


def retrieval_samples(run, pv, start, end):
    """Reads the samples of one PV with a request of its own, independent of the script under test."""
    query = urlencode({"pv": pv, "from": start, "to": end})
    with run.http.open(Request(f"{run.retrieval}/data/getData.json?{query}"), timeout=HTTP_TIMEOUT) as response:
        body = json.load(response)
    return body[0]["data"] if body else []


def data_window(run):
    """Archives the data PVs, waits until each holds enough samples, and returns a closed past window."""
    pvs = [run.prefix + name for name in DATA_PV_NAMES]

    def archived():
        states = run.request("getPVStatus", {"pv": run.prefix + "*", "limit": -1})
        return {row["pvName"] for row in states if row["status"] == "Being archived"}

    missing = [pv for pv in pvs if pv not in archived()]
    if missing:
        run.request("archivePV", data=[{"pv": pv, "samplingmethod": "MONITOR", "samplingperiod": "1"}
                                       for pv in missing])

    def ready():
        if not set(pvs) <= archived():
            return False
        end = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=3)
        start = end - datetime.timedelta(seconds=DATA_WINDOW_SECONDS)
        return all(len(retrieval_samples(run, pv, start.strftime(UTC_FORMAT), end.strftime(UTC_FORMAT)))
                   >= DATA_MINIMUM_SAMPLES for pv in pvs)

    wait_for(ready, DATA_TIMEOUT, f"{DATA_MINIMUM_SAMPLES} samples of each data PV")
    end = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0) - datetime.timedelta(seconds=3)
    start = end - datetime.timedelta(seconds=DATA_WINDOW_SECONDS)
    return pvs, start.strftime(UTC_FORMAT), end.strftime(UTC_FORMAT)


def file_name(pv):
    return "".join(ch if ch.isalnum() and ch.isascii() or ch in "._-" else "_" for ch in pv) + ".csv"


def record(run, case, passed, detail):
    run.results.append({"case": case, "passed": passed, **detail})
    save(run.root, "results.json", run.results)
    print(f"[ {'PASS' if passed else 'FAIL'} ] {case}: {detail.get('summary', '')}", flush=True)
    if not passed:
        raise RuntimeError(f"{case} failed: {detail}")


def expected_time(sample):
    moment = datetime.datetime.fromtimestamp(sample["secs"], datetime.timezone.utc)
    return moment.strftime("%Y-%m-%dT%H:%M:%S") + f".{sample['nanos']:09d}Z"


def get_data_to_csv_cases(run):
    """Runs getDataToCsv.bash on archived PVs and compares every CSV row with an independent request."""
    pvs, start, end = data_window(run)
    pv_file = run.root / "data-pvs.csv"
    pv_file.write_text("".join(f"{pv}\n" for pv in pvs))
    out = run.root / "data-csv"
    result = run.execute("getDataToCsv-real", [str(SAMPLES / "getDataToCsv.bash"), run.retrieval, str(pv_file),
                                              start, end, str(out)])
    problems = []
    if result.returncode != 0 or result.stderr:
        problems.append(f"exit {result.returncode}, stderr {result.stderr!r}")
    rows_total = 0
    for pv in pvs:
        expected = retrieval_samples(run, pv, start, end)
        path = out / file_name(pv)
        if not path.is_file():
            problems.append(f"missing {path.name}")
            continue
        rows = list(csv.reader(io.StringIO(path.read_text(encoding="utf-8"))))
        if rows[0] != ["time_utc", "secs", "nanos", "value", "severity", "status"]:
            problems.append(f"{path.name}: header {rows[0]}")
        body = rows[1:]
        rows_total += len(body)
        if len(body) != len(expected) or len(body) < DATA_MINIMUM_SAMPLES:
            problems.append(f"{path.name}: {len(body)} rows, independent request {len(expected)}")
            continue
        for row, sample in zip(body, expected):
            actual = (row[0], int(row[1]), int(row[2]), float(row[3]), int(row[4]), int(row[5]))
            wanted = (expected_time(sample), sample["secs"], sample["nanos"], float(sample["val"]),
                      sample["severity"], sample["status"])
            if actual != wanted:
                problems.append(f"{path.name}: row {actual} differs from {wanted}")
                break
    record(run, "getDataToCsv-real", not problems, {"summary": f"{len(pvs)} files, {rows_total} rows equal the "
           "independent requests" if not problems else "; ".join(problems), "pvs": pvs, "from": start, "to": end})
    unknown = run.prefix + "unknown_data"
    unknown_file = run.root / "data-unknown-pvs.csv"
    unknown_file.write_text(f"{pvs[0]}\n{unknown}\n")
    unknown_out = run.root / "data-csv-unknown"
    observed = run.execute("getDataToCsv-unknown", [str(SAMPLES / "getDataToCsv.bash"), run.retrieval,
                                                    str(unknown_file), start, end, str(unknown_out)])
    files = sorted(p.name for p in unknown_out.iterdir()) if unknown_out.exists() else []
    problems = []
    if observed.returncode != 3:
        problems.append(f"exit {observed.returncode}, expected 3")
    if files != [file_name(pvs[0])]:
        problems.append(f"files {files}, expected only the file of the known PV")
    if "HTTP 404" not in observed.stderr or unknown not in observed.stderr:
        problems.append(f"stderr does not name the unknown PV and HTTP 404: {observed.stderr!r}")
    if f"{pvs[0]}: " not in observed.stdout or unknown in observed.stdout:
        problems.append(f"stdout {observed.stdout!r}")
    record(run, "getDataToCsv-unknown-pv", not problems, {
        "summary": "the unknown PV answers HTTP 404, is reported by name, leaves no file, the known PV is written "
                   "and the exit status is 3" if not problems else "; ".join(problems),
        "exit": observed.returncode, "files": files})


def documented_data_cases(run):
    """Executes the commands of the extraction and statistics section of the scripting page verbatim."""
    page = (REPO / "docs/book/src/scripting.md").read_text()
    section = page.split("## Extract samples to CSV files and compute statistics\n", 1)[1].split("\n## ", 1)[0]
    blocks = [part.split("```", 1)[0] for part in section.split("```bash\n")[1:]]
    pvs, start, end = data_window(run)
    pv_file = run.root / "documented-data-pvs.csv"
    pv_file.write_text("".join(f"{pv}\n" for pv in pvs))
    out = run.root / "documented-data-csv"
    env = dict(run.env, RETRIEVAL_URL=run.retrieval, PV_FILE=str(pv_file), FROM=start, TO=end, OUT_DIR=str(out),
               CSV_FILE=str(out / file_name(pvs[0])))
    result = subprocess.run(["bash", "-e", "-c", "\n".join(blocks)], cwd=REPO, env=env, text=True,
                            capture_output=True, timeout=300)
    (run.root / "documented-data-commands.stdout").write_text(result.stdout)
    (run.root / "documented-data-commands.stderr").write_text(result.stderr)
    lines = result.stdout.splitlines()
    passed = (result.returncode == 0 and not result.stderr and len(blocks) == 2
              and sum("samples written to" in line for line in lines) == len(pvs)
              and any(line.startswith("n=") for line in lines) and "bin_from,bin_to,count" in lines
              and "time_utc,mean,sd" in lines)
    record(run, "documented-data-commands", passed, {
        "summary": f"{len(blocks)} blocks, exit {result.returncode}, {len(lines)} lines",
        "blocks": len(blocks), "exit": result.returncode})


def csv_stats_cases(run):
    """Runs csvStats.bash on a CSV from getDataToCsv.bash and compares each mode with an independent computation."""
    pvs, start, end = data_window(run)
    pv = pvs[0]
    out = run.root / "stats-csv"
    pv_file = run.root / "stats-pvs.csv"
    pv_file.write_text(f"{pv}\n")
    extraction = run.execute("csvStats-extract", [str(SAMPLES / "getDataToCsv.bash"), run.retrieval, str(pv_file),
                                                 start, end, str(out)])
    if extraction.returncode != 0:
        raise RuntimeError(f"extraction for the statistics failed: {extraction.stderr}")
    path = out / file_name(pv)
    values = [float(sample["val"]) for sample in retrieval_samples(run, pv, start, end)]
    times = [expected_time(sample) for sample in retrieval_samples(run, pv, start, end)]
    problems = []

    def close(label, actual, wanted):
        if not (abs(actual - wanted) <= 1e-9 * max(1.0, abs(wanted))):
            problems.append(f"{label}: {actual} != {wanted}")

    summary = run.execute("csvStats-summary", [str(SAMPLES / "csvStats.bash"), "summary", str(path)])
    fields = dict(part.split("=") for part in summary.stdout.split())
    if summary.returncode != 0 or int(fields.get("n", -1)) != len(values) or fields.get("skipped") != "0":
        problems.append(f"summary: exit {summary.returncode}, {summary.stdout!r}")
    else:
        close("mean", float(fields["mean"]), statistics.fmean(values))
        close("sd", float(fields["sd"]), statistics.stdev(values))
        close("min", float(fields["min"]), min(values))
        close("max", float(fields["max"]), max(values))
    window = 5
    moving = run.execute("csvStats-moving", [str(SAMPLES / "csvStats.bash"), "moving", "--window", str(window), str(path)])
    rows = list(csv.reader(io.StringIO(moving.stdout)))
    if moving.returncode != 0 or len(rows) - 1 != len(values) - window + 1:
        problems.append(f"moving: exit {moving.returncode}, {len(rows) - 1} rows for {len(values)} samples")
    else:
        for position, row in enumerate(rows[1:]):
            part = values[position:position + window]
            if row[0] != times[position + window - 1]:
                problems.append(f"moving row {position}: time {row[0]}")
                break
            close(f"moving mean {position}", float(row[1]), statistics.fmean(part))
            close(f"moving sd {position}", float(row[2]), statistics.stdev(part))
    bins = 6
    histogram = run.execute("csvStats-histogram", [str(SAMPLES / "csvStats.bash"), "histogram", "--bins", str(bins), str(path)])
    rows = list(csv.reader(io.StringIO(histogram.stdout)))
    low, high = min(values), max(values)
    wanted = [0] * bins
    for value in values:
        wanted[min(bins - 1, int((value - low) / (high - low) * bins))] += 1
    if histogram.returncode != 0 or [int(row[2]) for row in rows[1:]] != wanted:
        problems.append(f"histogram: exit {histogram.returncode}, {[row[2] for row in rows[1:]]} != {wanted}")
    record(run, "csvStats-real", not problems, {"summary": f"{len(values)} samples: summary, moving window {window} and "
           f"{bins}-bin histogram equal the independent computations" if not problems else "; ".join(problems)})


class Incomplete(Exception):
    """A check could not be judged: the state it needs or the exposure of its fault is not confirmed."""


class ForwardingProxy:
    """Passes each request on to the management URL unchanged and keeps the requests in their order.

    Just before it passes stop_action on for the first time it sends SIGSTOP to stop_pid and records
    the time and the process state it then reads. The request to the appliance stays open after the
    client has given up, and its answer is kept.
    """

    def __init__(self, upstream_port, stop_action, stop_pid):
        self.requests = []
        self.answers = []
        self.signal = None
        proxy, lock, opener = self, threading.Lock(), build_opener(ProxyHandler({}))

        class Handler(http.server.BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_GET(self):
                self.forward(None)

            def do_POST(self):
                self.forward(self.rfile.read(int(self.headers.get("Content-Length", "0"))))

            def forward(self, body):
                action = self.path.split("?", 1)[0].rsplit("/", 1)[-1]
                with lock:
                    proxy.requests.append({"time": time.time(), "method": self.command, "action": action, "path": self.path})
                    if action == stop_action and proxy.signal is None:
                        os.kill(stop_pid, signal.SIGSTOP)
                        deadline = time.monotonic() + 5
                        while process_state(stop_pid) != "T" and time.monotonic() < deadline:
                            time.sleep(0.02)
                        proxy.signal = {"time": time.time(), "pid": stop_pid, "state": process_state(stop_pid)}
                headers = {"Content-Type": self.headers["Content-Type"]} if self.headers.get("Content-Type") else {}
                request = Request(f"http://127.0.0.1:{upstream_port}{self.path}", data=body, headers=headers, method=self.command)
                try:
                    with opener.open(request, timeout=PROXY_UPSTREAM_TIMEOUT) as response:
                        status, data, kind = response.status, response.read(), response.headers.get("Content-Type")
                except HTTPError as error:
                    status, data, kind = error.code, error.read(), error.headers.get("Content-Type")
                except OSError as error:
                    proxy.answers.append({"time": time.time(), "action": action, "error": repr(error)})
                    return
                proxy.answers.append({"time": time.time(), "action": action, "status": status,
                                      "body": data.decode("utf-8", "replace")})
                try:
                    self.send_response(status)
                    if kind:
                        self.send_header("Content-Type", kind)
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                except OSError:
                    pass

        self.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.daemon_threads = True
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()


def process_state(pid):
    """Returns the state letter of a process from /proc, or None when the process is gone."""
    try:
        return Path(f"/proc/{pid}/stat").read_text().rsplit(")", 1)[1].split()[0]
    except FileNotFoundError:
        return None


def etl_pid(run):
    """Returns the PID of the ETL JVM that the launcher of this run started."""
    return next(int(child["pid"]) for child in owned_jvms_alive(run.root) if child["component"] == "etl")


def stop_etl(pid):
    """Stops the ETL JVM and returns the time and the process state read afterwards."""
    os.kill(pid, signal.SIGSTOP)
    deadline = time.monotonic() + 5
    while process_state(pid) != "T" and time.monotonic() < deadline:
        time.sleep(0.02)
    return {"time": time.time(), "pid": pid, "state": process_state(pid)}


def continue_etl(pid):
    """Lets the ETL JVM run again; safe when it is not stopped."""
    try:
        os.kill(pid, signal.SIGCONT)
    except ProcessLookupError:
        return
    deadline = time.monotonic() + 5
    while process_state(pid) == "T" and time.monotonic() < deadline:
        time.sleep(0.02)


def check(run, case, script, body):
    """Runs one check and records Passed, Failed or Incomplete; the checks after it still run.

    body returns the list of differences from the expected result and may fill run.detail.
    """
    run.detail = {}
    try:
        problems = body()
        result = "Failed" if problems else "Passed"
    except Incomplete as reason:
        problems, result = [str(reason)], "Incomplete"
    except Exception as error:
        problems, result = [f"the check stopped: {error!r}"], "Incomplete"
    run.results.append({"case": case, "script": script, "passed": result == "Passed", "result": result,
                        "problems": problems, **run.detail})
    save(run.root, "results.json", run.results)
    print(f"[ {result.upper()} ] {case}" + (": " + "; ".join(problems) if problems else ""), flush=True)


def restore(run, label, action):
    """Runs the action that returns the PVs of a group of checks to their starting state; a failure is recorded."""
    try:
        action()
    except Exception as error:
        run.results.append({"case": label, "passed": False, "result": "Incomplete", "problems": [f"not restored: {error!r}"]})
        save(run.root, "results.json", run.results)
        print(f"[ INCOMPLETE ] {label}: not restored: {error!r}", flush=True)


def confirm(condition, text):
    """Ends a check as Incomplete when the state it needs is not there."""
    if not condition:
        raise Incomplete(f"state not confirmed: {text}")


def run_original(run, case, name, args):
    return run.execute(f"{case}.original", [sys.executable, str(run.original(name)), *[str(arg) for arg in args]])


def run_bash(run, case, name, args):
    return run.execute(f"{case}.bash", [str(SAMPLES / f"{name}.bash"), *[str(arg) for arg in args]])


def pv_status(run, pv):
    return run.request("getPVStatus", {"pv": pv})[0]["status"]


def pv_statuses(run, pvs):
    return {pv: pv_status(run, pv) for pv in pvs}


def wait_status(run, pvs, wanted, timeout=STATE_TIMEOUT):
    """Waits at most timeout seconds for every PV to read the wanted status and returns what they read."""
    deadline = time.monotonic() + timeout
    while True:
        states = pv_statuses(run, pvs)
        if all(state == wanted for state in states.values()) or time.monotonic() >= deadline:
            return states
        time.sleep(1)


def pending_names(run):
    return {row["pvName"] for row in run.request("getNeverConnectedPVs")}


def paused_names(run):
    return {row["pvName"] for row in run.request("getPausedPVsReport")}


def set_paused(run, pvs):
    for pv in pvs:
        run.request("pauseArchivingPV", {"pv": pv})
    states = pv_statuses(run, pvs)
    confirm(all(state == "Paused" for state in states.values()), f"paused by a direct request: {states}")


def set_archived(run, pvs):
    """Resumes the PVs that read Paused and confirms that all are being archived."""
    for pv in pvs:
        if pv_status(run, pv) == "Paused":
            run.request("resumeArchivingPV", {"pv": pv})
    states = wait_status(run, pvs, "Being archived")
    confirm(all(state == "Being archived" for state in states.values()), f"being archived again: {states}")


def type_info(run, pv):
    return run.request("getPVTypeInfo", {"pv": pv})


def put_type_info(run, pv, info):
    """Stores a PVTypeInfo by a direct request and confirms that it reads back equal."""
    run.request("putPVTypeInfo", {"pv": pv, "override": "true"}, data=info)
    confirm(type_info(run, pv) == info, f"the PVTypeInfo of {pv} restored")


def type_info_absent(run, pv):
    try:
        type_info(run, pv)
    except HTTPError as error:
        return error.code == 404
    return False


def store_files(run, store, pv):
    """Returns the files of one PV under one store of the run's appliance."""
    parts = pv.split(":")
    folder = (run.root / "appliance/stores" / store).joinpath(*parts[:-1])
    return sorted(folder.glob(glob.escape(parts[-1]) + ":*.pb"))


def store_listing(run, pvs):
    """Returns the name and size of every file of the PVs under sts and mts."""
    return {f"{store}/{path.name}": path.stat().st_size
            for store in ("sts", "mts") for pv in pvs for path in store_files(run, store, pv)}


def store_size(run, store, pv):
    return sum(path.stat().st_size for path in store_files(run, store, pv))


def wait_sts(run, pvs):
    """Waits until each PV has a file under sts that holds a sample and returns the bytes read, by PV and file name."""
    def held():
        content = {pv: {path.name: path.read_bytes() for path in store_files(run, "sts", pv)} for pv in pvs}
        return content if all(any(data.count(b"\n") >= 2 for data in files.values()) for files in content.values()) else None

    return wait_for(held, STS_TIMEOUT, f"a file with a sample under sts for {pvs}")


def left_sts(run, pv, before):
    """True when no file of the PV under sts begins with the bytes read from it before."""
    for path in store_files(run, "sts", pv):
        try:
            data = path.read_bytes()
        except FileNotFoundError:
            continue
        if path.name in before and data.startswith(before[path.name]):
            return False
    return True


def away_from_hour_end(run):
    """The files under sts are partitioned by the hour; a check that reads them does not start close to its end."""
    left = 3600 - time.time() % 3600
    if left < HOUR_MARGIN:
        print(f"waiting {left + 60:.0f}s for the next hour partition", flush=True)
        time.sleep(left + 60)
        run.detail["waited_for_hour"] = round(left + 60)


def lines(result):
    return sorted(result.stdout.splitlines())


def outcome(run, label, result):
    run.detail[label] = {"exit": result.returncode, "stdout": result.stdout, "stderr": result.stderr}
    return result


def abort_never_connected_pvs_cases(run):
    name = "abortNeverConnectedPVs"
    names = [f"{run.prefix}never_{i}" for i in (1, 2)]

    def submit():
        run.request("archivePV", data=[{"pv": pv, "samplingmethod": "MONITOR", "samplingperiod": "1"} for pv in names])
        listed = None
        deadline = time.monotonic() + STATE_TIMEOUT * 2
        while time.monotonic() < deadline:
            listed = pending_names(run)
            if listed == set(names):
                return
            time.sleep(1)
        raise Incomplete(f"state not confirmed: the pending list holds exactly {names}: {sorted(listed)}")

    def gone():
        deadline = time.monotonic() + STATE_TIMEOUT
        while pending_names(run) & set(names) and time.monotonic() < deadline:
            time.sleep(1)
        return pending_names(run)

    def a2():
        submit()
        problems = []
        original = outcome(run, "original", run_original(run, "abort-A2", name, [run.bpl]))
        if original.returncode != 0 or original.stdout:
            problems.append(f"original: exit {original.returncode}, stdout {original.stdout!r}")
        if pending_names(run) != set(names):
            problems.append("the original changed the pending list")
        replacement = outcome(run, "bash", run_bash(run, "abort-A2", name, [run.bpl]))
        if replacement.returncode != 0 or replacement.stdout or replacement.stderr:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if pending_names(run) != set(names):
            problems.append("the replacement changed the pending list")
        return problems

    def a1():
        confirm(pending_names(run) == set(names), f"the pending list holds exactly {names}")
        problems = []
        original = outcome(run, "original", run_original(run, "abort-A1", name, [run.bpl, "-o", "0"]))
        left = gone()
        if original.returncode != 0 or left & set(names):
            problems.append(f"original: exit {original.returncode}, still pending {sorted(left & set(names))}")
        submit()
        replacement = outcome(run, "bash", run_bash(run, "abort-A1", name, ["--older", "0", run.bpl]))
        left = pending_names(run)
        if replacement.returncode != 0 or replacement.stderr or lines(replacement) != sorted(f"Aborted {pv}" for pv in names):
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if left & set(names):
            problems.append(f"still pending after the replacement: {sorted(left & set(names))}")
        return problems

    def a3():
        before = pending_names(run)
        confirm(not before, f"the pending list is empty: {sorted(before)}")
        replacement = outcome(run, "bash", run_bash(run, "abort-A3", name, ["--older", "0", run.bpl]))
        problems = []
        if replacement.returncode != 0 or replacement.stdout or replacement.stderr:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if pending_names(run) != before:
            problems.append("the pending list changed")
        return problems

    check(run, "abortNeverConnectedPVs-A2-age-rule", name, a2)
    check(run, "abortNeverConnectedPVs-A1-abort", name, a1)
    check(run, "abortNeverConnectedPVs-A3-second-run", name, a3)
    restore(run, "abortNeverConnectedPVs-restore",
            lambda: [run.request("abortArchivingPV", {"pv": pv}) for pv in sorted(pending_names(run) & set(names))])


def resume_paused_pvs_matching_pattern_cases(run):
    name = "resumePausedPVsMatchingPattern"
    # The pattern knows only * and ?, so five further fixture PVs give two groups that a ? selects.
    group = [f"{run.prefix}test_10{i}" for i in range(3)]
    others = [f"{run.prefix}test_11{i}" for i in range(2)]
    pattern, other_pattern = f"{run.prefix}test_10?", f"{run.prefix}test_11?"

    def prepare():
        if getattr(run, "resume_group_ready", False):
            return
        run.request("archivePV", data=[{"pv": pv, "samplingmethod": "MONITOR", "samplingperiod": "1"} for pv in group + others])
        states = wait_status(run, group + others, "Being archived", ARCHIVE_TIMEOUT)
        confirm(all(state == "Being archived" for state in states.values()), f"the five further PVs archived: {states}")
        deadline = time.monotonic() + STATE_TIMEOUT * 2
        while pending_names(run) and time.monotonic() < deadline:
            time.sleep(1)
        confirm(not pending_names(run), "the five further PVs have left the pending list")
        run.resume_group_ready = True

    def matched(text):
        return {row["pvName"] for row in run.request("getPVStatus", {"pv": text})}

    def quiet_state(text, pvs):
        problems = []
        before = pv_statuses(run, pvs)
        confirm(matched(text) == set(pvs), f"{text} matches exactly {pvs}")
        confirm(all(state == "Being archived" for state in before.values()), f"all being archived: {before}")
        return problems, before

    def r2():
        prepare()
        problems, before = quiet_state(other_pattern, others)
        original = outcome(run, "original", run_original(run, "resume-R2", name, [run.bpl, other_pattern]))
        if original.returncode != 0 or original.stdout:
            problems.append(f"original: exit {original.returncode}, stdout {original.stdout!r}")
        replacement = outcome(run, "bash", run_bash(run, "resume-R2", name, [run.bpl, other_pattern]))
        if replacement.returncode != 0 or replacement.stdout or replacement.stderr:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if pv_statuses(run, others) != before:
            problems.append("a status changed")
        return problems

    def r1():
        prepare()
        confirm(matched(pattern) == set(group), f"{pattern} matches exactly {group}")
        problems = []
        confirm(pv_status(run, group[2]) == "Being archived", f"{group[2]} is being archived")
        set_paused(run, group[:2])
        original = outcome(run, "original", run_original(run, "resume-R1", name, [run.bpl, pattern]))
        states = wait_status(run, group, "Being archived")
        if original.returncode != 0 or set(states.values()) != {"Being archived"}:
            problems.append(f"original: exit {original.returncode}, {states}")
        confirm(pv_status(run, group[2]) == "Being archived", f"{group[2]} is being archived")
        set_paused(run, group[:2])
        replacement = outcome(run, "bash", run_bash(run, "resume-R1", name, [run.bpl, pattern]))
        states = wait_status(run, group, "Being archived")
        if replacement.returncode != 0 or replacement.stderr or lines(replacement) != sorted(f"Resumed {pv}" for pv in group[:2]):
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if set(states.values()) != {"Being archived"}:
            problems.append(f"after the replacement: {states}")
        return problems

    def r3():
        problems, before = quiet_state(pattern, group)
        replacement = outcome(run, "bash", run_bash(run, "resume-R3", name, [run.bpl, pattern]))
        if replacement.returncode != 0 or replacement.stdout or replacement.stderr:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if pv_statuses(run, group) != before:
            problems.append("a status changed")
        return problems

    check(run, "resumePausedPVsMatchingPattern-R2-not-paused", name, r2)
    check(run, "resumePausedPVsMatchingPattern-R1-resume", name, r1)
    check(run, "resumePausedPVsMatchingPattern-R3-second-run", name, r3)


def consolidate_paused_pvs_cases(run):
    name = "consolidatePausedPVs"
    pvs = run.pvs[12:14]

    def paused_pair():
        """Leaves exactly the two PVs paused, each with a file under sts."""
        away_from_hour_end(run)
        set_archived(run, pvs)
        wait_sts(run, pvs)
        set_paused(run, pvs)
        listed = paused_names(run)
        confirm(listed == set(pvs), f"the paused report holds exactly {pvs}: {sorted(listed)}")
        confirm(all(store_files(run, "sts", pv) for pv in pvs), "each PV has a file under sts")

    def moved(label, before):
        problems = []
        for pv in pvs:
            if store_files(run, "sts", pv):
                problems.append(f"{label}: {pv} still has a file under sts")
            if store_size(run, "mts", pv) <= before[pv]:
                problems.append(f"{label}: the file of {pv} under mts did not grow")
        states = pv_statuses(run, pvs)
        if set(states.values()) != {"Paused"}:
            problems.append(f"{label}: {states}")
        return problems

    def p1():
        confirm(not paused_names(run), f"no PV is paused: {sorted(paused_names(run))}")
        paused_pair()
        before = {pv: store_size(run, "mts", pv) for pv in pvs}
        original = outcome(run, "original", run_original(run, "consolidatePaused-P1", name, [run.bpl, "MTS"]))
        problems = moved("original", before)
        if original.returncode != 0:
            problems.append(f"original: exit {original.returncode}")
        paused_pair()
        before = {pv: store_size(run, "mts", pv) for pv in pvs}
        replacement = outcome(run, "bash", run_bash(run, "consolidatePaused-P1", name, [run.bpl, "MTS"]))
        problems += moved("replacement", before)
        if replacement.returncode != 0 or replacement.stderr \
                or lines(replacement) != sorted(f"Consolidated {pv} into MTS" for pv in pvs):
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        return problems

    def left_as_is():
        listed = paused_names(run)
        confirm(listed == set(pvs), f"the paused report holds exactly {pvs}: {sorted(listed)}")
        return store_listing(run, pvs)

    def p2():
        files = left_as_is()
        problems = []
        original = outcome(run, "original", run_original(run, "consolidatePaused-P2", name, [run.bpl, "NOPE"]))
        # Intentional change: the original takes HTTP 200 as success and exits 0.
        if original.returncode != 0:
            problems.append(f"original: exit {original.returncode}; expected 0")
        if store_listing(run, pvs) != files or paused_names(run) != set(pvs):
            problems.append("the original changed a file or a status")
        replacement = outcome(run, "bash", run_bash(run, "consolidatePaused-P2", name, [run.bpl, "NOPE"]))
        if replacement.returncode != 1 or replacement.stdout \
                or any(f"not consolidated: {pv}" not in replacement.stderr for pv in pvs):
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if store_listing(run, pvs) != files or paused_names(run) != set(pvs):
            problems.append("the replacement changed a file or a status")
        return problems

    def p3():
        files = left_as_is()
        confirm(not any(key.startswith("sts/") for key in files), f"no file under sts: {sorted(files)}")
        replacement = outcome(run, "bash", run_bash(run, "consolidatePaused-P3", name, [run.bpl, "MTS"]))
        problems = []
        if replacement.returncode != 0:
            problems.append(f"replacement: exit {replacement.returncode}, stderr {replacement.stderr!r}")
        if store_listing(run, pvs) != files or paused_names(run) != set(pvs):
            problems.append("a file or a status changed")
        return problems

    check(run, "consolidatePausedPVs-P1-consolidate", name, p1)
    check(run, "consolidatePausedPVs-P2-refused", name, p2)
    check(run, "consolidatePausedPVs-P3-second-run", name, p3)
    restore(run, "consolidatePausedPVs-restore", lambda: set_archived(run, pvs))


def consolidate_archived_data_cases(run):
    name = "consolidateArchivedData"
    archived, was_paused, pair, alone = run.pvs[14], run.pvs[15], run.pvs[16:18], run.pvs[18]
    nosuch = f"{run.prefix}nosuch"

    def d3():
        confirm(pv_status(run, nosuch) == "Not being archived", f"{nosuch} is not archived")
        before = pv_statuses(run, run.pvs)
        problems = []
        original = outcome(run, "original", run_original(run, "consolidateArchived-D3", name, ["-u", run.bpl, "-s", "MTS", "-p", nosuch]))
        if original.returncode != 1:
            problems.append(f"original: exit {original.returncode}; expected 1")
        replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D3", name, [run.bpl, "MTS", "--pv", nosuch]))
        if replacement.returncode != 1 or replacement.stdout:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}")
        if pv_statuses(run, run.pvs) != before or pv_status(run, nosuch) != "Not being archived":
            problems.append("a status changed")
        return problems

    def consolidated(label, pv, content, mts_before, wanted):
        problems = []
        states = wait_status(run, [pv], wanted)
        if states[pv] != wanted:
            problems.append(f"{label}: {pv} reads {states[pv]}; expected {wanted}")
        if not left_sts(run, pv, content[pv]):
            problems.append(f"{label}: the bytes read before are still under sts")
        if store_size(run, "mts", pv) <= mts_before:
            problems.append(f"{label}: the file under mts did not grow")
        return problems

    def d1():
        away_from_hour_end(run)
        confirm(pv_status(run, archived) == "Being archived", f"{archived} is being archived")
        content, size = wait_sts(run, [archived]), store_size(run, "mts", archived)
        original = outcome(run, "original", run_original(run, "consolidateArchived-D1", name, ["-u", run.bpl, "-s", "MTS", "-p", archived]))
        problems = consolidated("original", archived, content, size, "Being archived")
        if original.returncode != 0:
            problems.append(f"original: exit {original.returncode}")
        confirm(pv_status(run, archived) == "Being archived", f"{archived} is being archived")
        content, size = wait_sts(run, [archived]), store_size(run, "mts", archived)
        replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D1", name, [run.bpl, "MTS", "--pv", archived]))
        problems += consolidated("replacement", archived, content, size, "Being archived")
        if replacement.returncode != 0 or replacement.stderr or replacement.stdout != f"{archived}: consolidated into MTS\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        return problems

    def d4():
        confirm(pv_status(run, archived) == "Being archived", f"{archived} is being archived")
        replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D4", name, [run.bpl, "MTS", "--pv", archived]))
        problems = []
        if replacement.returncode != 0 or replacement.stderr or replacement.stdout != f"{archived}: consolidated into MTS\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        states = wait_status(run, [archived], "Being archived")
        if states[archived] != "Being archived":
            problems.append(f"{archived} reads {states[archived]}")
        return problems

    def d2():
        away_from_hour_end(run)
        set_archived(run, [was_paused])
        content = wait_sts(run, [was_paused])
        set_paused(run, [was_paused])
        size = store_size(run, "mts", was_paused)
        original = outcome(run, "original", run_original(run, "consolidateArchived-D2", name, ["-u", run.bpl, "-s", "MTS", "-p", was_paused]))
        # Intentional change: the original resumes a PV that was paused before it ran.
        problems = consolidated("original", was_paused, content, size, "Being archived")
        if original.returncode != 0:
            problems.append(f"original: exit {original.returncode}")
        set_archived(run, [was_paused])
        content = wait_sts(run, [was_paused])
        set_paused(run, [was_paused])
        size = store_size(run, "mts", was_paused)
        replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D2", name, [run.bpl, "MTS", "--pv", was_paused]))
        problems += consolidated("replacement", was_paused, content, size, "Paused")
        if store_files(run, "sts", was_paused):
            problems.append("replacement: a file is still under sts")
        if replacement.returncode != 0 or replacement.stderr \
                or replacement.stdout != f"{was_paused}: consolidated into MTS; left paused\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        return problems

    def d5():
        away_from_hour_end(run)
        set_archived(run, pair)
        wait_sts(run, pair)
        set_paused(run, pair)
        kept = store_files(run, "sts", pair[1])[-1]
        names = run.root / "consolidateArchived-D5.names"
        names.write_text("\n".join(pair) + "\n")
        pid = etl_pid(run)
        try:
            stopped = stop_etl(pid)
            started = time.time()
            replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D5", name,
                                                         ["--timeout", FAULT_TIMEOUT, run.bpl, "MTS", "--file", names]))
            run.detail["exposure"] = {"signal": stopped, "state_after_run": process_state(pid),
                                      "run_seconds": round(time.time() - started, 3)}
        finally:
            continue_etl(pid)
        exposure = run.detail["exposure"]
        if stopped["state"] != "T" or exposure["state_after_run"] != "T" or exposure["run_seconds"] < float(FAULT_TIMEOUT):
            raise Incomplete(f"the ETL JVM was not stopped for the whole request: {exposure}")
        problems = []
        if replacement.returncode != 3 or replacement.stdout or f"{pair[0]} is left paused" not in replacement.stderr:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        # The abandoned request of the first PV goes on; when its file has left sts the ETL has worked off what it held.
        deadline = time.monotonic() + ETL_TIMEOUT
        while store_files(run, "sts", pair[0]) and time.monotonic() < deadline:
            time.sleep(1)
        run.detail["first_pv_left_sts"] = not store_files(run, "sts", pair[0])
        time.sleep(SETTLE)
        if not kept.exists():
            problems.append(f"the file of the second PV left sts: {kept.name}")
        states = pv_statuses(run, pair)
        if set(states.values()) != {"Paused"}:
            problems.append(f"{states}")
        return problems

    def d6():
        away_from_hour_end(run)
        confirm(pv_status(run, alone) == "Being archived", f"{alone} is being archived")
        wait_sts(run, [alone])
        pid = etl_pid(run)
        proxy = ForwardingProxy(int(run.bpl.split(":")[2].split("/")[0]), "consolidateDataForPV", pid)
        try:
            url = f"http://127.0.0.1:{proxy.port}/mgmt/bpl"
            replacement = outcome(run, "bash", run_bash(run, "consolidateArchived-D6", name,
                                                         ["--timeout", FAULT_TIMEOUT, url, "MTS", "--pv", alone]))
            state_after_run = process_state(pid)
        finally:
            continue_etl(pid)
        try:
            requests = [row["action"] for row in proxy.requests]
            run.detail["exposure"] = {"signal": proxy.signal, "state_after_run": state_after_run, "requests": requests}
            if proxy.signal is None or proxy.signal["state"] != "T" or state_after_run != "T":
                raise Incomplete(f"the ETL JVM was not stopped before the request was passed on: {run.detail['exposure']}")
            problems = []
            if replacement.returncode != 3:
                problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
            if "pauseArchivingPV" not in requests or "consolidateDataForPV" not in requests or "resumeArchivingPV" in requests:
                problems.append(f"requests: {requests}")
            deadline = time.monotonic() + ETL_TIMEOUT
            while store_files(run, "sts", alone) and time.monotonic() < deadline:
                time.sleep(1)
            if store_files(run, "sts", alone):
                problems.append("the file did not leave sts after SIGCONT")
            time.sleep(SETTLE)
            run.detail["answers"] = [{key: row.get(key) for key in ("action", "status", "error")} for row in proxy.answers]
            requests = [row["action"] for row in proxy.requests]
            if "resumeArchivingPV" in requests:
                problems.append(f"a resume was sent: {requests}")
            state = pv_status(run, alone)
            if state != "Paused":
                problems.append(f"{alone} reads {state}; expected Paused")
        finally:
            proxy.close()
            save(run.root, "consolidateArchived-D6.proxy.json", {"requests": proxy.requests, "answers": proxy.answers,
                                                                 "signal": proxy.signal})
        run.request("resumeArchivingPV", {"pv": alone})
        states = wait_status(run, [alone], "Being archived")
        if states[alone] != "Being archived":
            problems.append(f"after the check {alone} reads {states[alone]}")
        return problems

    check(run, "consolidateArchivedData-D3-not-archived", name, d3)
    check(run, "consolidateArchivedData-D1-archived", name, d1)
    check(run, "consolidateArchivedData-D4-second-run", name, d4)
    check(run, "consolidateArchivedData-D2-was-paused", name, d2)
    check(run, "consolidateArchivedData-D5-unknown-stops", name, d5)
    check(run, "consolidateArchivedData-D6-unknown-no-resume", name, d6)
    restore(run, "consolidateArchivedData-restore", lambda: set_archived(run, [archived, was_paused, *pair, alone]))


def change_archive_store_cases(run):
    name = "changeArchiveStore"
    pv, nosuch = run.pvs[19], f"{run.prefix}nosuch"
    old, new = "hold=2", "hold=3"
    start = type_info(run, pv)
    changed = copy.deepcopy(start)
    changed["dataStores"] = [entry.replace(old, new) for entry in start["dataStores"]]

    def s1():
        confirm(type_info(run, pv) == start, "the PVTypeInfo read at the start")
        problems = []
        original = outcome(run, "original", run_original(run, "changeStore-S1", name, ["-u", run.bpl, "-p", pv]))
        if original.returncode != 0 or type_info(run, pv) != start:
            problems.append(f"original: exit {original.returncode}, PVTypeInfo equal {type_info(run, pv) == start}")
        replacement = outcome(run, "bash", run_bash(run, "changeStore-S1", name, [run.bpl, "--pv", pv]))
        if replacement.returncode != 0 or replacement.stderr \
                or replacement.stdout.splitlines() != [f"{pv}: {entry}" for entry in start["dataStores"]]:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if type_info(run, pv) != start:
            problems.append("the replacement changed the PVTypeInfo")
        return problems

    def s2():
        confirm(type_info(run, pv) == start, "the PVTypeInfo read at the start")
        confirm(sum(old in entry for entry in start["dataStores"]) == 1 and changed != start, f"one entry holds {old}")
        problems = []
        original = outcome(run, "original", run_original(run, "changeStore-S2", name, ["-u", run.bpl, "-p", pv, "-o", old, "-n", new]))
        after = type_info(run, pv)
        if original.returncode != 0 or after != changed:
            problems.append(f"original: exit {original.returncode}, differing fields {differing(after, changed)}")
        put_type_info(run, pv, start)
        replacement = outcome(run, "bash", run_bash(run, "changeStore-S2", name, ["--old", old, "--new", new, run.bpl, "--pv", pv]))
        after = type_info(run, pv)
        if replacement.returncode != 0 or replacement.stderr \
                or replacement.stdout.splitlines() != [f"{pv}: {entry}" for entry in changed["dataStores"]]:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if after != changed:
            problems.append(f"replacement: differing fields {differing(after, changed)}")
        return problems

    def s5():
        confirm(type_info(run, pv) == changed, "the PVTypeInfo that S2 left")
        replacement = outcome(run, "bash", run_bash(run, "changeStore-S5", name, ["--old", old, "--new", new, run.bpl, "--pv", pv]))
        problems = []
        if replacement.returncode != 0 or replacement.stderr or replacement.stdout != f"{pv}: unchanged\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if type_info(run, pv) != changed:
            problems.append("the PVTypeInfo changed")
        return problems

    def s3():
        put_type_info(run, pv, start)
        problems = []
        original = outcome(run, "original", run_original(run, "changeStore-S3", name, ["-u", run.bpl, "-p", pv, "-o", old, "-n", new, "-t"]))
        if original.returncode != 0 or type_info(run, pv) != start:
            problems.append(f"original: exit {original.returncode}, PVTypeInfo equal {type_info(run, pv) == start}")
        replacement = outcome(run, "bash", run_bash(run, "changeStore-S3", name,
                                                     ["--dry-run", "--old", old, "--new", new, run.bpl, "--pv", pv]))
        if replacement.returncode != 0 or replacement.stderr \
                or replacement.stdout.splitlines() != [f"{pv}: {entry}" for entry in changed["dataStores"]]:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if type_info(run, pv) != start:
            problems.append("the replacement changed the PVTypeInfo")
        return problems

    def s4():
        confirm(type_info_absent(run, nosuch), f"getPVTypeInfo answers HTTP 404 for {nosuch}")
        problems = []
        original = outcome(run, "original", run_original(run, "changeStore-S4", name, ["-u", run.bpl, "-p", nosuch]))
        if original.returncode != 1:
            problems.append(f"original: exit {original.returncode}; expected 1")
        replacement = outcome(run, "bash", run_bash(run, "changeStore-S4", name, [run.bpl, "--pv", nosuch]))
        if replacement.returncode != 1 or replacement.stdout:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}")
        return problems

    check(run, "changeArchiveStore-S1-print", name, s1)
    check(run, "changeArchiveStore-S2-replace", name, s2)
    check(run, "changeArchiveStore-S5-second-run", name, s5)
    check(run, "changeArchiveStore-S3-dry-run", name, s3)
    check(run, "changeArchiveStore-S4-unknown-pv", name, s4)
    restore(run, "changeArchiveStore-restore", lambda: put_type_info(run, pv, start))


def differing(actual, wanted):
    """Names the fields of two PVTypeInfo documents that differ."""
    return sorted(key for key in set(actual) | set(wanted) if actual.get(key) != wanted.get(key))


def remove_meta_fields_cases(run):
    name = "removeMetaFields"
    pv, nosuch = run.pvs[11], f"{run.prefix}nosuch"
    start = type_info(run, pv)
    emptied = copy.deepcopy(start)
    emptied["archiveFields"] = []

    def m1():
        confirm(type_info(run, pv) == start, "the PVTypeInfo read at the start")
        confirm(len(start["archiveFields"]) == 6, f"six archived fields: {start['archiveFields']}")
        problems = []
        original = outcome(run, "original", run_original(run, "removeMeta-M1", name, [run.bpl, pv]))
        after = type_info(run, pv)
        if original.returncode != 0 or after != emptied:
            problems.append(f"original: exit {original.returncode}, differing fields {differing(after, emptied)}")
        put_type_info(run, pv, start)
        replacement = outcome(run, "bash", run_bash(run, "removeMeta-M1", name, [run.bpl, pv]))
        after = type_info(run, pv)
        if replacement.returncode != 0 or replacement.stderr \
                or replacement.stdout != f"{pv}: removed {' '.join(start['archiveFields'])}\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if after != emptied:
            problems.append(f"replacement: differing fields {differing(after, emptied)}")
        return problems

    def m3():
        confirm(type_info(run, pv) == emptied, "the PVTypeInfo that M1 left")
        replacement = outcome(run, "bash", run_bash(run, "removeMeta-M3", name, [run.bpl, pv]))
        problems = []
        if replacement.returncode != 0 or replacement.stderr or replacement.stdout != f"{pv}: no fields archived\n":
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}, stderr {replacement.stderr!r}")
        if type_info(run, pv) != emptied:
            problems.append("the PVTypeInfo changed")
        return problems

    def m2():
        confirm(type_info_absent(run, nosuch), f"getPVTypeInfo answers HTTP 404 for {nosuch}")
        problems = []
        original = outcome(run, "original", run_original(run, "removeMeta-M2", name, [run.bpl, nosuch]))
        if original.returncode != 1:
            problems.append(f"original: exit {original.returncode}; expected 1")
        replacement = outcome(run, "bash", run_bash(run, "removeMeta-M2", name, [run.bpl, nosuch]))
        if replacement.returncode != 1 or replacement.stdout:
            problems.append(f"replacement: exit {replacement.returncode}, stdout {replacement.stdout!r}")
        return problems

    check(run, "removeMetaFields-M1-remove", name, m1)
    check(run, "removeMetaFields-M3-second-run", name, m3)
    check(run, "removeMetaFields-M2-unknown-pv", name, m2)
    restore(run, "removeMetaFields-restore", lambda: put_type_info(run, pv, start))


def documented_change_cases(run):
    """Executes the commands of the section on the scripts that change the appliance verbatim, in page order."""
    page = (REPO / "docs/book/src/scripting.md").read_text()
    section = page.split("## Bash scripts that change the appliance\n", 1)[1].split("\n## ", 1)[0]
    blocks = [part.split("```", 1)[0] for part in section.split("```bash\n")[1:]]
    never = [f"{run.prefix}doc_never_{i}" for i in (1, 2)]
    resumed, stay_paused, one, listed = run.pvs[10:12], run.pvs[5:7], run.pvs[7], run.pvs[8]
    pattern, old, new = f"{run.prefix}test_1?", "hold=2", "hold=3"
    start = type_info(run, one)
    changed = [entry.replace(old, new) for entry in start["dataStores"]]

    def body():
        away_from_hour_end(run)
        confirm(not paused_names(run), f"no PV is paused: {sorted(paused_names(run))}")
        confirm(sum(old in entry for entry in start["dataStores"]) == 1 and start["archiveFields"],
                f"one store entry of {one} holds {old} and it archives fields")
        run.request("archivePV", data=[{"pv": pv, "samplingmethod": "MONITOR", "samplingperiod": "1"} for pv in never])
        deadline = time.monotonic() + STATE_TIMEOUT * 2
        while pending_names(run) != set(never) and time.monotonic() < deadline:
            time.sleep(1)
        confirm(pending_names(run) == set(never), f"the pending list holds exactly {never}")
        content = wait_sts(run, [*stay_paused, one, listed])
        mts = {pv: store_size(run, "mts", pv) for pv in [*stay_paused, one, listed]}
        set_paused(run, [*resumed, *stay_paused])
        pv_file = run.root / "documented-change-pvs.txt"
        pv_file.write_text(f"# one paused PV and one archived PV\n{stay_paused[0]}\n{listed}\n")
        env = dict(run.env, BPL_URL=run.bpl, OLDER_DAYS="0", PV_PATTERN=pattern, STORE="MTS", PV=one,
                   PV_FILE=str(pv_file), OLD_TEXT=old, NEW_TEXT=new)
        result = subprocess.run(["bash", "-e", "-c", "\n".join(blocks)], cwd=REPO, env=env, text=True,
                                capture_output=True, timeout=600)
        (run.root / "documented-change-commands.stdout").write_text(result.stdout)
        (run.root / "documented-change-commands.stderr").write_text(result.stderr)
        run.detail.update(blocks=len(blocks), exit=result.returncode)
        problems = []
        if result.returncode != 0 or result.stderr or len(blocks) != 4:
            problems.append(f"{len(blocks)} blocks, exit {result.returncode}, stderr {result.stderr!r}")
        out = result.stdout.splitlines()
        expected = [sorted(f"Aborted {pv}" for pv in never), sorted(f"Resumed {pv}" for pv in resumed),
                    sorted(f"Consolidated {pv} into MTS" for pv in stay_paused), [f"{one}: consolidated into MTS"],
                    [f"{stay_paused[0]}: consolidated into MTS; left paused", f"{listed}: consolidated into MTS"],
                    [f"{one}: {entry}" for entry in start["dataStores"]], [f"{one}: {entry}" for entry in changed],
                    [f"{one}: {entry}" for entry in changed], [f"{one}: removed {' '.join(start['archiveFields'])}"]]
        position = 0
        for index, group in enumerate(expected):
            got = out[position:position + len(group)]
            # The order of a report is the appliance's; the first three commands print one line for each PV of one.
            if (sorted(got) if index < 3 else got) != group:
                problems.append(f"output of command {index + 1}: {got}; expected {group}")
            position += len(group)
        if len(out) != position:
            problems.append(f"{len(out)} lines on stdout; expected {position}")
        if pending_names(run) & set(never):
            problems.append("a request is still pending")
        states = wait_status(run, [*resumed, one, listed], "Being archived")
        if set(states.values()) != {"Being archived"} or set(pv_statuses(run, stay_paused).values()) != {"Paused"}:
            problems.append(f"status: {states}, {pv_statuses(run, stay_paused)}")
        for pv in [*stay_paused, one, listed]:
            if not left_sts(run, pv, content[pv]) or store_size(run, "mts", pv) <= mts[pv]:
                problems.append(f"the data of {pv} read before is still under sts, or its file under mts did not grow")
        # The pause and the resume of the consolidation command store the PVTypeInfo and set its modificationTime.
        wanted = dict(copy.deepcopy(start), dataStores=changed, archiveFields=[])
        after = type_info(run, one)
        if differing(after, wanted) not in ([], ["modificationTime"]):
            problems.append(f"PVTypeInfo of {one}: differing fields {differing(after, wanted)}")
        return problems

    check(run, "documented-change-commands", "documentedChange", body)

    def back():
        put_type_info(run, one, start)
        set_archived(run, [*resumed, *stay_paused])
        for pv in sorted(pending_names(run) & set(never)):
            run.request("abortArchivingPV", {"pv": pv})

    restore(run, "documented-change-restore", back)


# The scripts that change the state of the appliance; each check records its result and the run goes on.
CHANGE_CASES = {"abortNeverConnectedPVs": abort_never_connected_pvs_cases,
                "resumePausedPVsMatchingPattern": resume_paused_pvs_matching_pattern_cases,
                "consolidatePausedPVs": consolidate_paused_pvs_cases,
                "consolidateArchivedData": consolidate_archived_data_cases,
                "changeArchiveStore": change_archive_store_cases, "removeMetaFields": remove_meta_fields_cases}


CASES = {"unarchivedPVs": unarchived_pvs_cases, "archivedPVsNotInList": archived_pvs_not_in_list_cases,
         "listTypeChanges": list_type_changes_cases, "checkForEngineActivity": check_for_engine_activity_cases,
         "checkConnectedPVs": check_connected_pvs_cases, "checkTypeChangedPVs": check_type_changed_pvs_cases,
         "storageSizeCheck": storage_size_check_cases, "getDataToCsv": get_data_to_csv_cases,
         "csvStats": csv_stats_cases, "documentedData": documented_data_cases, "documented": documented_cases,
         "documentedChange": documented_change_cases,
         **CHANGE_CASES}
# Cases that need the type-change report to be empty; they run before any case changes a type.
EMPTY_TYPE_REPORT_CASES = {"listTypeChanges": list_type_changes_empty, "checkTypeChangedPVs": check_type_changed_pvs_empty}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("run_folder", type=Path, help="new evidence folder; retained after verification")
    parser.add_argument("--script", action="append", choices=sorted(CASES), help="script to compare (default: all)")
    parser.add_argument("--tomcat-home", default=os.environ.get("TOMCAT_HOME"), required=not os.environ.get("TOMCAT_HOME"))
    parser.add_argument("--ioc", default=shutil.which("softIocPVX"), required=not shutil.which("softIocPVX"))
    parser.add_argument("--war-dir", type=Path, default=REPO / "target")
    parser.add_argument("--port-base", type=int, default=17665)
    parser.add_argument("--ca-port", type=int, default=17675)
    args = parser.parse_args()
    if not 1024 <= args.port_base <= 65530:
        parser.error("port base must be between 1024 and 65530")
    if not 1024 <= args.ca_port <= 65535 or args.ca_port in {args.port_base + n for n in (0, 1, 2, 3, 5)}:
        parser.error("CA port must be between 1024 and 65535 and distinct from appliance ports")
    # The documented commands run first, before any case makes a type change; the scripts that change state
    # follow, before a case of another script leaves a PV paused.
    scripts = sorted(args.script or CASES, key=lambda name: (name != "documented", name not in CHANGE_CASES, name))
    root = args.run_folder.resolve()
    root.mkdir(parents=True, exist_ok=False)
    env = os.environ.copy()
    env.update(NO_PROXY="*", no_proxy="*", PYTHONDONTWRITEBYTECODE="1",
               EPICS_CA_AUTO_ADDR_LIST="NO", EPICS_CA_ADDR_LIST="127.0.0.1",
               EPICS_CA_SERVER_PORT=str(args.ca_port), EPICS_CAS_SERVER_PORT=str(args.ca_port),
               EPICS_CAS_INTF_ADDR_LIST="127.0.0.1", EPICS_CAS_BEACON_ADDR_LIST="127.0.0.1",
               EPICS_PVAS_INTF_ADDR_LIST="224.0.1.1,1@127.0.0.1")
    bpl = f"http://127.0.0.1:{args.port_base}/mgmt/bpl"
    prefix = f"BASHTEST:{uuid.uuid4().hex[:8]}:"
    pvs = [f"{prefix}test_{i}" for i in range(PV_COUNT)]
    run = Run(root, env, bpl, prefix, pvs, retrieval=f"http://127.0.0.1:{args.port_base + 3}/retrieval")
    app = ioc = None
    print(f"Evidence: {root}", flush=True)
    wars = sorted(args.war_dir.resolve().glob("*.war"))
    save(root, "manifest.json", {
        "observed_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "head": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=REPO, text=True).strip(),
        "original_commit": ORIGINAL_COMMIT, "scripts": scripts, "python": sys.version,
        "replacements": {name: digest(SAMPLES / f"{name}.bash") for name in scripts if not name.startswith("documented")},
        "client_sha256": digest(SAMPLES / "archiverClient.bash"), "fixture_sha256": digest(FIXTURE),
        "wars": {str(path): digest(path) for path in wars}, "prefix": prefix, "pvs": pvs,
        "ca_port": args.ca_port, "bpl_url": bpl,
    })
    try:
        for offset in (0, 1, 2, 3, 5):
            with socket.socket() as probe:
                probe.bind(("127.0.0.1", args.port_base + offset))
        for kind in (socket.SOCK_STREAM, socket.SOCK_DGRAM):
            with socket.socket(type=kind) as probe:
                probe.bind(("127.0.0.1", args.ca_port))
        command = [str(REPO / "scripts/run-local-appliance.bash"), "--port-base", str(args.port_base),
                   "--tomcat-home", str(Path(args.tomcat_home).resolve()), "--war-dir", str(args.war_dir.resolve()),
                   "--stop-timeout", str(STOP_TIMEOUT), str(root / "appliance")]
        save(root, "launcher-command.json", command)
        with (root / "launcher.log").open("w") as log:
            app = subprocess.Popen(command, cwd=REPO, env=env, stdout=log, stderr=subprocess.STDOUT)

        def ready():
            if app.poll() is not None:
                raise RuntimeError("launcher exited before readiness; see launcher.log")
            status = root / "appliance/status"
            return status.exists() and status.read_text().strip() == "ready"

        wait_for(ready, START_TIMEOUT, "appliance startup")
        command = [str(Path(args.ioc).resolve()), "-m", "P=" + prefix, "-d", str(FIXTURE)]
        save(root, "ioc-command.json", command)
        with (root / "ioc.log").open("w") as log:
            ioc = subprocess.Popen(command, cwd=root, env=env, stdin=subprocess.PIPE,
                                   stdout=log, stderr=subprocess.STDOUT, text=True)
        run.request("archivePV", data=[{"pv": pv, "samplingmethod": "MONITOR", "samplingperiod": "1"} for pv in pvs])

        def archived():
            if ioc.poll() is not None or app.poll() is not None:
                raise RuntimeError("owned IOC or appliance exited during archive preparation")
            states = run.request("getPVStatus", {"pv": prefix + "*", "limit": -1})
            save(root, "last-status.json", states)
            return {row["pvName"] for row in states if row["status"] == "Being archived"} == set(pvs)

        wait_for(archived, ARCHIVE_TIMEOUT, f"{PV_COUNT} PVs Being archived (last-status.json)")
        for name in scripts:
            if name in EMPTY_TYPE_REPORT_CASES:
                EMPTY_TYPE_REPORT_CASES[name](run)
        for name in scripts:
            CASES[name](run)
    finally:
        signal.signal(signal.SIGTERM, signal.SIG_IGN)
        signal.signal(signal.SIGINT, signal.SIG_IGN)
        deadline = time.monotonic() + STOP_TIMEOUT
        cleanup = {}
        try:
            if app is not None:
                try:
                    if app.poll() is None:
                        app.send_signal(signal.SIGTERM)
                    try:
                        cleanup["launcher_exit"] = app.wait(timeout=max(0, deadline - time.monotonic()))
                    except subprocess.TimeoutExpired:
                        app.kill()
                        cleanup["launcher_forced_stop"] = True
                        cleanup["launcher_exit"] = app.wait(timeout=STOP_ALLOWANCE)
                finally:
                    cleanup.update(stop_owned_jvms(root, deadline))
        finally:
            if ioc is not None:
                if ioc.poll() is None:
                    ioc.stdin.write("exit\n")
                    ioc.stdin.flush()
                try:
                    cleanup["ioc_exit"] = ioc.wait(timeout=30)
                except subprocess.TimeoutExpired:
                    ioc.kill()
                    ioc.wait()
                    cleanup["ioc_forced_stop"] = True
                ioc.stdin.close()
            save(root, "cleanup.json", cleanup)
        if (app is not None and (cleanup.get("launcher_exit") != 143 or cleanup.get("owned_jvms_alive")
                                or cleanup.get("fallback_terminated") or cleanup.get("fallback_killed"))) \
                or (ioc is not None and cleanup.get("ioc_exit") != 0):
            raise RuntimeError(f"cleanup failed: {cleanup}")
    failed = [f"{row['case']} ({row.get('result', 'Failed')})" for row in run.results if not row["passed"]]
    if failed:
        print(f"FAIL: {len(failed)} of {len(run.results)} comparisons: {', '.join(failed)}; launcher and IOC stopped", flush=True)
        sys.exit(1)
    print(f"PASS: {len(run.results)} comparisons; launcher and IOC stopped", flush=True)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda signum, frame: sys.exit(1))
    main()
