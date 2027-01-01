"""Loopback management server and base case for the tests of the Bash scripts that change appliance state.

The answers named below are the ones a local appliance gave on 2026-12-21 for each action the scripts
call, except those marked as read from the code. ARC_SAMPLES_DIR points the tests at another copy of
the samples folder, such as a mutated copy.
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import tempfile
import threading
import time
import unittest
from urllib.parse import parse_qs, urlsplit

REPO = Path(__file__).resolve().parents[3]
SAMPLES = Path(os.environ.get("ARC_SAMPLES_DIR") or REPO / "docs/book/src/samples")
NOW = int(time.time())
STORES = ["pb://localhost?name=STS&rootFolder=${ARCHAPPL_SHORT_TERM_FOLDER}&partitionGranularity=PARTITION_HOUR&consolidateOnShutdown=true",
          "pb://localhost?name=MTS&rootFolder=${ARCHAPPL_MEDIUM_TERM_FOLDER}&partitionGranularity=PARTITION_DAY&hold=2&gather=1",
          "pb://localhost?name=LTS&rootFolder=${ARCHAPPL_LONG_TERM_FOLDER}&partitionGranularity=PARTITION_YEAR"]
FIELDS = ["HIHI", "HIGH", "LOW", "LOLO", "LOPR", "HOPR"]
# Read from the code (PauseArchivingPV, ResumeArchivingPV): the appliance did not give it in the probe.
NO_STATUS = {"engine_desc": "no answer of the engine"}


def abort_ok(pv):
    return {"status": "ok", "desc": f"Aborted request for archiving PV {pv}"}


def abort_no(pv):
    return {"status": "no", "desc": f"Aborted request for archiving PV {pv}"}


def pause_ok(pv):
    return {"engine_desc": f"Successfully paused the archiving of PV {pv}", "engine_pvName": pv, "engine_status": "ok",
            "etl_status": "ok", "etl_desc": f"Successfully removed PV {pv} from the cluster", "etl_pvName": pv, "status": "ok"}


def resume_ok(pv):
    return {"engine_desc": f"Successfully resumed the archiving of PV {pv}", "engine_pvName": pv, "engine_status": "ok",
            "status": "ok"}


def consolidate_ok(pv, store):
    return {"status": "ok", "desc": f"Successfully consolidated PV {pv} into {store}"}


def validation(text):
    return {"validation": text}


def unsaved(answer):
    """The answer of a change that is in effect and not in the configuration database yet, in place of its ok."""
    answer = {name: value for name, value in answer.items() if name != "status"}
    return {**answer, "saved": "no", "validation": "The change is in effect, but it is not in the configuration database after 30 s."}


def pending(pv, age=None):
    """One row of getNeverConnectedPVs; age in seconds, or None for a row without the epoch field."""
    row = {"requestTime": "Dec/20/2026 20:59:02 PST", "reason": "", "appliance": "appliance0", "pvName": pv,
           "currentState": "METAINFO_GATHERING", "startOfWorkflow": "Dec/20/2026 20:58:52 PST", "status": "Initial sampling"}
    if age is not None:
        row["startOfWorkflowEpochSeconds"] = str(NOW - age)
    return row


def state(pv, status):
    return {"appliance": "appliance0", "pvName": pv, "pvNameOnly": pv, "status": status}


def paused_row(pv):
    return {"modificationTimeEpochSeconds": "1797829436", "pvName": pv, "instance": "appliance0",
            "modificationTime": "Dec/20/2026 21:03:56 PST"}


def type_info(pv, stores=None, fields=None):
    return {"hostName": "localhost", "paused": "false", "creationTime": "2026-12-21T05:03:12.079Z", "precision": "0.0",
            "units": "", "usePVAccess": "false", "pauseReason": "", "modificationTime": "2026-12-21T05:03:57.351Z",
            "DBRType": "DBR_SCALAR_DOUBLE", "dataStores": list(STORES if stores is None else stores),
            "policyName": "Default", "applianceIdentity": "appliance0", "scalar": "true", "pvName": pv,
            "samplingPeriod": "1.0", "elementCount": "1", "samplingMethod": "MONITOR",
            "archiveFields": list(FIELDS if fields is None else fields),
            "extraFields": {"ADEL": "0.0", "MDEL": "0.0", "SCAN": "1 second", "NAME": pv, "RTYP": "calc"}}


class Answer:
    """One answer of the server: an HTTP status and a body, after a delay; drop closes the connection
    without an answer, and close_after closes the listener, so that this answer is the last one."""

    def __init__(self, body=None, status=200, delay=0, drop=False, close_after=False):
        self.body = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.status, self.delay, self.drop, self.close_after = status, delay, drop, close_after


class ChangeScriptCase(unittest.TestCase):
    """Runs one shipped script against a server whose answers the test sets for each action, in order.

    answers maps an action to a list of Answer; each request takes the next one and the last repeats.
    requests keeps (method, action, query, body) of every request the server received.
    """

    SCRIPT = None

    def setUp(self):
        self.answers = {}
        self.requests = []
        self.closed = False
        case = self

        class Handler(BaseHTTPRequestHandler):
            def serve(self, method):
                url = urlsplit(self.path)
                action = url.path.rsplit("/", 1)[-1]
                length = int(self.headers.get("Content-Length", "0"))
                body = self.rfile.read(length) if length else b""
                query = {name: values[0] for name, values in parse_qs(url.query, keep_blank_values=True).items()}
                case.requests.append((method, action, query, body))
                queue = case.answers.get(action)
                answer = Answer(b"unexpected action", status=404) if not queue else (queue.pop(0) if len(queue) > 1 else queue[0])
                time.sleep(answer.delay)
                if answer.close_after:
                    # The listener is closed before the answer is written, so the next request of the
                    # script finds no server.
                    case.closed = True
                    case.server.shutdown()
                    case.server.socket.close()
                if answer.drop:
                    self.close_connection = True
                    return
                try:
                    self.send_response(answer.status)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(answer.body)))
                    self.send_header("Connection", "close")
                    self.end_headers()
                    self.wfile.write(answer.body)
                except (BrokenPipeError, ConnectionResetError):
                    pass

            def do_GET(self):
                self.serve("GET")

            def do_POST(self):
                self.serve("POST")

            def log_message(self, *args):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.url = f"http://127.0.0.1:{self.server.server_port}/mgmt/bpl"
        self.env = dict(os.environ, NO_PROXY="*", no_proxy="*")
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.dir = Path(folder.name)

    def stop_server(self):
        self.server.shutdown()
        self.server.server_close()

    def tearDown(self):
        if not self.closed:
            self.stop_server()
        self.thread.join()

    def cli(self, *args):
        result = subprocess.run([str(SAMPLES / self.SCRIPT), *args], capture_output=True, timeout=60, env=self.env)
        result.stdout = result.stdout.decode(errors="replace")
        result.stderr = result.stderr.decode(errors="replace")
        return result

    def actions(self):
        return [request[1] for request in self.requests]

    def names_file(self, *lines):
        path = self.dir / "names.txt"
        path.write_text("".join(line + "\n" for line in lines))
        return str(path)
