# Scripting

## Scope

This page covers calling the management interface from scripts: where
the calls are, where their reference is, and the common ones.

**Out of scope:** the data retrieval URLs ([Retrieving data](retrieval.md)).

## The management calls

Every action of the web interface, and a few more, is an HTTP call to
the business process layer (BPL) of the mgmt web application:

```
http://archiver.example.org:17665/mgmt/bpl/<call>?<parameters>
```

Most calls take GET parameters and return JSON. Calls that take long
PV lists also accept POST, with the names in the body. The `Content-Type`
decides how the body is read ([POST bodies](retrieval.md#post-bodies)).
`archivePV` differs: with `application/json` the body is an array of
objects, each with `pv` and the parameters of that PV; otherwise it reads
the form or URL parameters.

Some calls reject a bad parameter with an HTTP error status, such as 400,
and an HTML error page instead of JSON. A script checks the status code
(`curl -f` fails on it) before it parses the body. The commands on this
page use paths relative to the repository root; a scheduled job uses the
absolute path of the repository.

## The API reference

The build generates the reference of every call, with its HTTP methods
and parameters, from the code into the mgmt web application:

- `http://<host>:17665/mgmt/ui/api/index.html`, the readable reference;
- `http://<host>:17665/mgmt/ui/api/api.json`, the same content for tools.

The **Help** page of the web interface links to it under **More**, and
it links back. Because it is generated from the deployed code, it is the
authority on names and parameters.

## Common calls

| Call | Parameters | Purpose |
| --- | --- | --- |
| `getAllPVs` | `pv` (glob), `limit` (default 500, `-1` for all) | names of the archived PVs and their aliases |
| `getPVStatus` | `pv` (glob or comma list) | the state of each PV |
| `getPVTypeInfo` | `pv` | the archiving configuration of a PV |
| `archivePV` | `pv`, `samplingperiod` (s), `samplingmethod` (`MONITOR` or `SCAN`, default `MONITOR`), `controllingPV`, `policy` | start archiving; see below for the sampling rule |
| `pauseArchivingPV`, `resumeArchivingPV` | `pv` (glob or comma list) | pause or resume an archived PV |
| `resumeArchiveRequest` | `pv` | resume an archive request that no server answers (`Held`) |
| `abortArchivingPV` | `pv` | remove a pending archive request from the archive workflow; the console offers it for `Initial sampling`, `Appliance assigned` and `Held` |
| `changeArchivalParameters` | `pv`, `samplingperiod`, `samplingmethod` | change sampling |
| `deletePV` | `pv`, `deleteData` (`true` or `false`, default `false`) | stop archiving; the PV must be paused |
| `renamePV` | `pv`, `newname` | copy paused configuration and data to an unused name; retain both names |
| `getNeverConnectedPVs`, `getCurrentlyDisconnectedPVs` | none | the reports |
| `getPausedPVsReport` | `limit` (an integer from 1 to 2147483647, applied to each appliance; default all) | the paused PVs; any other `limit` answers HTTP 400 |
| `getEventRateReport`, `getStorageRateReport`, `getLostConnectionsReport`, `getSilentPVsReport`, `getSlowChangingPVsWithDroppedEvents`, `getPVsByDroppedEventsBuffer`, `getPVsByDroppedEventsTimestamp` | `limit` (an integer from 1 to 2147483647, applied to each appliance; default all) | the reports of the engines on event rate, storage rate, lost connections, silent PVs and dropped events; any other `limit` answers HTTP 400 |
| `getPVsByDroppedEventsTypeChange` | `limit` (an integer from 1 to 2147483647, applied to each appliance and to the PVs paused for a type change; default all) | the PVs that changed their type; any other `limit` answers HTTP 400 |
| `getPVsByStorageConsumed`, `getRecentlyAddedPVs`, `getRecentlyModifiedPVs` | `limit` (an integer from 1 to 2147483647, applied to each appliance; default 100) | the PVs that consume the most storage, and the PVs added or modified most recently; any other `limit` answers HTTP 400 |
| `exportConfig`, `importConfig` | none; `importConfig` takes the export as POST body | the archiving configuration as JSON |
| `getNamedFlag`, `setNamedFlag` | `name`, `value` | named flags ([Operating](operating.md#named-flags)) |
| `getLogLevel`, `setLogLevel` | `component`, `logger`, `level` | log levels ([Logging](logging.md)) |
| `getApplianceInfo` | `id` (appliance identity, default the appliance that answers) | the appliance's identity and URLs |
| `searchPV` | `pv` (complete name, optionally with `pva://` or `ca://`), `timeout` (s, default 5, at most 30) | whether a server holds the name, and its type, without archiving it |
| `getPVDetails` | `pv` | the detailed statistics of a PV |
| `getMetaGets` | none | the PVs for which the engine is gathering the first data, waiting for the first connection or measuring |
| `changeTypeForPV` | `pv`, `newtype` (for example `DBR_SCALAR_DOUBLE`) | change the type of a paused PV and convert its stored data; the answer names the old and the new type, and a target without a conversion (a string waveform, a byte blob) fails |
| `consolidateDataForPV` | `pv`, `storage` (such as `STS` or `MTS`), `date` | move the data of a paused PV up to a store |

`archivePV` lets the policy of the site choose the method and the period of a PV when the request has no `samplingperiod`, and then ignores `samplingmethod` and `controllingPV`. With a `samplingperiod`, the given period and the method, `MONITOR` unless `SCAN` is given, replace the choice of the policy.

The answers differ by call. A call that the state of the PV refuses
usually answers HTTP 200 as well, with a `validation` member that gives
the reason, or with `"status": "no"` for `resumeArchiveRequest` and
`abortArchivingPV`. A script therefore tests the content of the answer,
not only the HTTP status. A missing `pv` answers HTTP 400 for
`pauseArchivingPV`, `resumeArchivingPV`, `deletePV`, `resumeArchiveRequest`
and `abortArchivingPV`, and a bad parameter of a read call may answer HTTP
500 or 404. `archivePV` answers an array with an entry for each PV, with a
`status` such as `Archive request submitted` or `Already submitted`; a PV
name that fails the syntax check can cut the array short. `getPVStatus`
puts the state of the PV in `status`. The generated
reference and a trial against the call show the exact answer. The sample
client for pause and resume, described in
[Pause and resume archiving](#pause-and-resume-archiving), shows which
members it checks.

### Answers and the configuration database

These calls answer when the change is in the [configuration
database](persistence.md#when-a-change-is-in-the-database), so that a stop of
the appliance does not lose it: `pauseArchivingPV`, `resumeArchivingPV`,
`deletePV`, `renamePV`, `changeArchivalParameters`, `changeTypeForPV`,
`modifyMetaFields`, `modifyStoreURLForPV`, `appendAndAliasPV`, `reshardPV`,
`importConfig`, `putPVTypeInfo`, `addAlias`, `removeAlias`,
`skipAliasCheck`, `abortArchivingPV`,
`restartArchivePVWorkflowThreadForThisAppliance`, and `archivePV` when it adds a
field or an alias to a PV that is archived already. A call waits for the database for at
most 30 s, so give the client a longer timeout. `appendAndAliasPV` and
`reshardPV` send several of these calls one after the other, and each one can
wait.

When the change is not in the database by then, the answer has `"saved": "no"`
in place of `"status": "ok"`, and its `validation` member reads `The change of
<PV> is in effect, but it is not in the configuration database after 30 s.` A
script tests `saved`, because a refusal has a `validation` member as well: a
change with `"saved": "no"` was made, and one that mgmt refuses with
`validation` was not.

An answer of `pauseArchivingPV` or `resumeArchivingPV` for a PV that has
neither `status` nor `saved` and has `desc` says that the engine, or for a
pause ETL, did not confirm the change. The configuration holds the change all
the same, so the same call then answers that the PV is already paused, or is not
paused. Read the state of the PV with `getPVStatus` and the log of that
component. When the change is not in the database after 30 s, `desc` says that
as well.

Where a script
finds `saved` depends on the call:

- `pauseArchivingPV` and `resumeArchivingPV`, sent with POST or with several
  PVs, and `archivePV` answer an array with an entry for each PV. The entry of
  `archivePV` keeps its `status` beside `saved`.
- `importConfig` answers an array with an entry for each appliance.
- `putPVTypeInfo` answers HTTP 503 with the sentence and no `saved`.
- The other calls answer one object. That of `deletePV` with several PVs names
  in `validation` the PVs that are not saved; when it refuses one of the PVs, it
  has both reasons in `validation` and no `saved`.

mgmt keeps the change and tries again. Do not repeat the call, and do not stop
mgmt before the change is written. The System page shows how many changes wait,
and `getInstanceMetrics` answers the number in `MGMT_unsavedChanges`, which is
`0` when every change is written.

A call that is still open when mgmt stops can lose its change. Its answer is
then a refusal: it has no `status` `ok` and no `saved`, and its `validation`
reads `The change of <PV> is lost: the appliance stopped before it was in the
configuration database. Repeat it after the start.` `putPVTypeInfo` answers HTTP
500 with this sentence.

For a new PV `archivePV` does not wait. It answers when the request is noted,
and mgmt adds the PV after the engine has measured it.

The sample clients on this page take a change with `"saved": "no"`, or with the
HTTP 503 of `putPVTypeInfo` and a second read that shows it, as made. They write
a line that begins with `warning:` to stderr and go on, and it does not change
their exit status.

### The report of the paused PVs

`getPausedPVsReport` answers a JSON array of objects whose members are all
strings: `pvName`, `instance`, `modificationTime` and, when the time is
known, `modificationTimeEpochSeconds`, which a script converts before
arithmetic. The time is the last change of the settings of the PV: a
pause sets it, and so do a resume, a change of sampling and, for the new
name, a rename. The `pvName` values, one per line, are the PV file of
`resumePVList.py`, except that the script rejects a file with two names
of one record, such as `X` and `X.RBV`.

## Examples

```bash
curl -s "http://archiver.example.org:17665/mgmt/bpl/getPVStatus?pv=TEST:*"
```
```bash
curl -s "http://archiver.example.org:17665/mgmt/bpl/archivePV?pv=TEST:PV:1&samplingperiod=0.5"
```

```python
import requests

mgmt = "http://archiver.example.org:17665/mgmt/bpl"
for status in requests.get(f"{mgmt}/getPVStatus", params={"pv": "TEST:*"}, timeout=30).json():
    print(status["pvName"], status["status"])
```

## List archived PVs

Use [listArchivedPVs.py](samples/listArchivedPVs.py) with Python 3. It uses
only the standard library and requires no packages, credentials in source,
or source edits.

First start an appliance with the [local launcher](developer.md#run-a-local-appliance),
or export `BPL_URL` with an existing appliance's management BPL URL. The local
launcher starts with no archived PVs. The [test procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#python-listing-example)
loads the shipped IOC fixture and archives 600 PVs with a `LISTTEST:` prefix.
Then run these commands from the repository root:

```bash
python3 -m venv --without-pip work/list-pvs-venv
script=docs/book/src/samples/listArchivedPVs.py
bpl=${BPL_URL:-http://127.0.0.1:17665/mgmt/bpl}
work/list-pvs-venv/bin/python "$script" "$bpl"
work/list-pvs-venv/bin/python "$script" "$bpl" --glob 'LISTTEST:*'
work/list-pvs-venv/bin/python "$script" "$bpl" --limit 17
```

Output contains sorted, unique PV names, one per line. An empty appliance or
unmatched glob produces no output and exits 0. The script reads archive
configuration; a listed PV may be paused or disconnected, and an alias name
is listed like a PV name.

| Argument | Behavior |
| --- | --- |
| `bpl_url` | Required HTTP or HTTPS base URL ending in `/bpl`; no query, fragment or embedded credentials |
| `--glob PATTERN` | Optional server filter; quote `*` and `?` to prevent shell expansion |
| `--limit N` | `-1` (default) requests all matches; otherwise 1 through 2147483647 |
| `--timeout SECONDS` | Connect/read timeout greater than 0 and at most 86400 seconds; default 30 |

The default request explicitly sends `limit=-1`, overriding the API's
500-name default. A positive limit applies on the server before client
sorting and deduplication. The server lists the names of one appliance
sorted by name, one appliance after the other, and the aliases after the
PVs; the order of the aliases among themselves is not defined. With one
appliance a positive limit selects the first N PV names of that order.
The HTTP library honors the usual proxy environment variables; use
`NO_PROXY=127.0.0.1,localhost` for direct local access if a proxy is configured.

HTTP errors, timeout, malformed JSON, unexpected response structures and
names that cannot be encoded as UTF-8 or in the stdout encoding
produce a message on stderr and exit 1, with no PV output. Invalid arguments
exit 2 before any request. The script makes no archive changes or automatic
retries. A read timeout bounds a socket read, not the total time for a server
that continuously sends a large response.

## Request archiving and inspect status

Use [archivePVList.bash](samples/archivePVList.bash) to submit requests and
[getPVStatus.py](samples/getPVStatus.py) to read the appliance's actual state.
Keep the archive script with [archiverClient.bash](samples/archiverClient.bash).
It requires Bash 4 or later, curl, jq, iconv, and awk.
Keep the status script with [archiverClient.py](samples/archiverClient.py) and
[listArchivedPVs.py](samples/listArchivedPVs.py). Status queries use Python 3's standard library.

Start the [local appliance](developer.md#run-a-local-appliance) or select an
existing appliance. Set `BPL_URL` to its management URL ending in `/bpl` and
`PV_FILE` to a UTF-8 file of PV names you intend to archive, one per line.
The archive command changes that appliance's configuration.
Then run from the repository root:

```bash
python3 -m venv --without-pip work/list-pvs-venv
samples=docs/book/src/samples
bpl=${BPL_URL:?Set BPL_URL to the management BPL base URL}
pv_file=${PV_FILE:?Set PV_FILE to your input file}
work/list-pvs-venv/bin/python "$samples/getPVStatus.py" "$bpl" "$pv_file"
bash "$samples/archivePVList.bash" "$bpl" "$pv_file"
work/list-pvs-venv/bin/python "$samples/getPVStatus.py" "$bpl" "$pv_file"
```

Both commands report per-PV results in an aligned ASCII table with `PV Name`
and `Status`, in input order, followed by total, successful and failed
counts. Successful status queries can report `Not being archived` or
`Initial sampling`. Repeat the status command to observe progress; neither
script waits for collection to begin.

`Being archived` is separate from archive request acceptance, and does not
by itself prove that the IOC is connected. The console shows a PV as
`Disconnected` when the status is `Being archived` and its
`connectionState` member reads `false`. The status command prints only
`Being archived` for it (see
[Currently disconnected PVs](#currently-disconnected-pvs)).

A request that no server answers reads `Held` after the hold time: ten
minutes by default, and `0` turns the hold off
([Configuration](configuration.md)). The status command prints `Held` as a
successful result, and the `reason` member of the `getPVStatus` call tells
why. A held request is resumed with `resumeArchiveRequest?pv=<name>` and
cancelled with `abortArchivingPV?pv=<name>`. `resumeArchivingPV` does not
resume it: that call is for paused PVs, and for one `pv` it answers HTTP
200 with a `validation` member and leaves the request as it is.

`getNeverConnectedPVs` lists the requests of the archive workflow that
have not finished, a held one with `status` `Held` and its `reason`.
`getMetaGets` lists the PVs for which the engine is gathering the first
data.

The archive command accepts `--sampling-method MONITOR|SCAN` and
`--sampling-period SECONDS` (defaults MONITOR and 1) and always sends both
values, so its requests replace the policy of the site, unlike an archive
request from the console with the sampling left as it is. The period must be
positive and representable as a finite 32-bit float. The server can enforce
a minimum period. `Already submitted` is successful request handling; it
does not mean existing sampling settings were updated. Use the appliance's
sampling-parameter operation to change an existing configuration.

Input names must be printable ASCII without spaces, commas, `*` or `?`.
Blank lines are skipped, surrounding whitespace is stripped, and `#` is a
literal name character. LF, CRLF, and CR line endings are accepted.
There is no comment syntax. Archive inputs must be
independent: duplicate names, protocol/`.VAL` equivalents and configured
alias collisions are rejected before mutation. Multiple fields of the same
record are conservatively rejected in one archive batch because the server
may archive them as part of the parent stream. Read-only status queries may
repeat a name. IOC aliases not yet discovered by the appliance cannot be
resolved by this check; use canonical IOC names for new requests.

Both scripts accept `--timeout` with the listing script's bounds, and both take
60 seconds without it. Exit 0
means every query/request succeeded, exit 1 means at least one failed, and
exit 2 means local input or identity overlap was rejected. Local input
errors send no HTTP; alias overlap checks use only read requests.

Archive preflight failures print errors to stderr, produce no result table,
and send no archive request. Status query failures appear as `Query failed`
for the affected PV, with details on stderr; subsequent inputs are still queried.
Archive POST timeouts and unusable responses appear as `Outcome unknown`;
inspect actual status before retrying. A server rejection or uncertain archive
outcome is shown for its PV, details go to stderr, and subsequent independent
inputs are still processed. No automatic mutation retries or batch rollback
are performed. The server validates PV-specific syntax beyond the input-file
restrictions above.

The Bash archive client's timeout bounds the complete HTTP request.
It rounds the requested timeout up to the next millisecond, with a minimum
of 0.001 seconds. Its HTTP transport honors the curl proxy environment,
ignores curl configuration files, and does not follow redirects.
It preserves the supplied URL path, including braces and brackets.

The [test procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#archive-and-status-examples)
uses the shipped IOC fixture to reproduce these states and sampling checks.

## Pause and resume archiving

Use [pausePVList.py](samples/pausePVList.py) and
[resumePVList.py](samples/resumePVList.py) for existing archived PVs. Keep
[archiverClient.py](samples/archiverClient.py) and
[listArchivedPVs.py](samples/listArchivedPVs.py) beside them. Both commands
use the Python standard library and the same explicit BPL URL, UTF-8 input
file, ASCII table and `--timeout` bounds as archive/status.

Set `BPL_URL` and `PV_FILE` as above; start with the listed PVs archiving.
From the repository root:

```bash
python3 docs/book/src/samples/pausePVList.py "$BPL_URL" "$PV_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$PV_FILE"
python3 docs/book/src/samples/resumePVList.py "$BPL_URL" "$PV_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$PV_FILE"
```

The request rows report `Pause accepted` and `Resume accepted`. Pause
requires successful management, engine and ETL responses; resume requires
management and engine responses. Status queries report `Paused` and
`Being archived` once those states are visible. Repeat the separate status
query if needed; the mutation commands return without polling. Request
acceptance and status do not prove stored data. The
[real verification procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#python-pause-and-resume-examples)
checks unchanged stored data before resume, the baseline and resumed PB
persistence. The first current value received after resume keeps its IOC
timestamp, which can fall within the pause interval. That timestamp does
not mean the appliance received the value while paused.

The engine stops accepting samples into the paused channel's buffer and
finishes pending writes before removing the channel. A storage failure
keeps the pending data and returns an engine failure. Management metadata
may already show `Paused`, so the client reports `Outcome unknown`; inspect
the storage error before resuming. A retained channel must finish its
pending writes before sampling can resume.

If an append writes only part of a PB header or sample, the engine restores
that file to its length before the failed append. Earlier completed writes
remain intact. If file recovery also fails, the pending batch stays in
memory and recovery must succeed before another append can proceed.

Each line names one record or one ordinary field. One optional `ca://` or
`pva://` prefix and a terminal `.VAL` resolve to the canonical stored name.
Repeated protocol prefixes are rejected before any HTTP request.
Field modifiers such as `.VAL.[0:1]`, additional dot segments and fields
beginning with `VAL` other than the exact `VAL` are rejected. Configured
aliases resolve before mutation; use canonical IOC names for aliases the
appliance has not discovered. Duplicate, alias-equivalent and same-record
inputs are rejected together. These stricter name rules apply to
pause/resume; archive input behavior is unchanged.

The client sends one JSON POST per canonical PV in input order. Unknown
PVs and repeated operations (`pause` while paused, `resume` while archiving)
are `Rejected`. Missing, contradictory or failed component responses,
timeouts and unusable responses report `Outcome unknown`, because metadata
may already have changed. Inspect actual status before a manual retry.
Details go to stderr; independent later PVs still run. There is no automatic
retry or rollback.

Exit 0 means every request was accepted; exit 1 means a preflight or request
failed; exit 2 means invalid local input or overlapping identities. Local
input failures send no HTTP requests. Remote identity validation uses only
read requests and sends no mutations on failure.

## Rename a paused PV

Use [renamePVList.py](samples/renamePVList.py) with the companion
[archiverClient.py](samples/archiverClient.py) and
[listArchivedPVs.py](samples/listArchivedPVs.py) in the same folder. These
clients use only the Python 3 standard library.

Prepare three explicitly selected UTF-8 files: `SOURCE_FILE` lists the
archived source names, `PAIR_FILE` contains one `old,new` pair per line,
and `BOTH_FILE` lists both names from every pair for the final status check.
Each pair has exactly one comma and two nonempty printable ASCII PV names.
Blank lines are ignored and surrounding whitespace is stripped. Names are
case-sensitive; `#` is literal. There is no CSV quoting or comment syntax.
The pause/resume name restrictions apply to both columns, including one
optional protocol prefix and exact terminal `.VAL` normalization.

Every source must be paused and every destination unused. Independent pairs
cannot repeat either identity, form chains, or address fields of the same
record. The client rejects local overlap before HTTP and checks configured
aliases and type-info identities with read-only requests before mutation.
Undiscovered IOC aliases require canonical input names.

With `BPL_URL`, `SOURCE_FILE`, `PAIR_FILE` and `BOTH_FILE` set to your
selected URL and files, run:

```bash
python3 docs/book/src/samples/pausePVList.py "$BPL_URL" "$SOURCE_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$SOURCE_FILE"
python3 docs/book/src/samples/renamePVList.py "$BPL_URL" "$PAIR_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$BOTH_FILE"
```

The three-column table reports `Old PV Name`, `New PV Name` and `Status`,
followed by total, successful and failed counts. `Rename accepted` means
the API acknowledged the request. Verify copied sampling settings and the
same timestamp/value/status/severity records over a fixed interval under
both names before using the destination. The source configuration and data
remain present; both names remain paused. This command does not resume or
delete either name.

A copy failure may leave paused destination metadata and incomplete data.
Validation messages, HTTP errors, redirects, timeouts and unusable responses
therefore report `Outcome unknown`, with details on stderr. Independent
later pairs continue. Mutation redirects are never followed by rename,
archive, pause or resume; none of these clients retries automatically.
Inspect both configurations and stored samples before a manual recovery or
retry. A failed nonempty PB file must not be treated as an empty archive.

Exit 0 means all pairs were accepted, exit 1 means a preflight or operation
failed, and exit 2 means invalid local input or overlapping identities.
`--timeout` defaults to 60 seconds and accepts values greater than zero and
at most 86400 seconds. The [real verification procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#python-rename-example)
checks source retention and exact copied records through actual retrieval
and PB readers, including filesystem failures during copying.

## Currently disconnected PVs

Use [printCurrentlyDisconnectedPVs.py](samples/printCurrentlyDisconnectedPVs.py)
with [archiverClient.py](samples/archiverClient.py) and
[listArchivedPVs.py](samples/listArchivedPVs.py) in the same folder.
Python 3 needs only the standard library. The script reads the management
report once and requires no PV file.

Start the [local appliance](developer.md#run-a-local-appliance) and an IOC,
then archive its PVs using the archive procedure above. Set `BPL_URL` to
the direct management URL. The
[disconnection test procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#python-disconnection-example)
provides the shipped IOC setup and checks actual IOC loss and recovery.
From the repository root, read the report and its literal filters:

```bash
python3 -m venv --without-pip work/disconnected-venv
script=docs/book/src/samples/printCurrentlyDisconnectedPVs.py
bpl=${BPL_URL:-http://127.0.0.1:17665/mgmt/bpl}
work/disconnected-venv/bin/python "$script" "$bpl"
work/disconnected-venv/bin/python "$script" "$bpl" --timeout 15
work/disconnected-venv/bin/python "$script" "$bpl" --onlyNA
work/disconnected-venv/bin/python "$script" "$bpl" --noNA
```

The output groups rows under `Appliance <instance>:` and sorts appliance
identities and PV names. Each PV line contains its name and the exact
server-generated `connectionLostAt` string. Paused PVs are excluded.
A pending archive request does not prove that an engine channel exists;
the current-disconnection and never-connected reports answer different questions.

The CLI preserves locale text, including non-ASCII month names, and does
not parse, translate, or normalize either time field. Its stdout encoding
must represent that text. `Never` and `N/A` remain literal values.

| Argument | Behavior |
| --- | --- |
| `url` | Required HTTP(S) management base ending in `/bpl`, without credentials, query, or fragment |
| `--timeout SECONDS` | Socket connect/read limit greater than zero and at most 86400; default 60 |
| `--onlyNA` | Include only rows whose `connectionLostAt` equals the literal `N/A` |
| `--noNA` | Exclude those literal `N/A` rows; `--onlyNA` takes precedence when both are supplied |

These filters do not classify never-connected PVs. The engine normally
provides a timestamp for `connectionLostAt`, including its startup time
when no positive loss time exists.

A successful empty or filtered-empty report writes nothing and exits 0.
HTTP, transport, JSON, schema, and output failures produce stderr and exit 1.
Invalid arguments exit 2 before HTTP. The CLI validates the complete array
and its output encoding before writing PV lines, rejects duplicate identities,
and sends no mutations or automatic retries.

Management queries every configured engine before returning a successful
array. An unavailable, invalid, or timed-out engine produces HTTP 503 with
an `application/json` UTF-8 error object containing `status=error` and `desc`.
This failure must not be counted as zero disconnections. Engine requests
use five-second connect/pool limits and a ten-second read timeout; redirects
and automatic retries are disabled. Socket timeouts bound individual waits,
not the complete duration across multiple configured engines.

## Bash sample scripts

Seven Bash scripts in `docs/book/src/samples` compare PV lists with the
appliance, report type changes and engine activity, and run alert checks.
They change nothing in the appliance; the scripts that do are in
[Bash scripts that change the appliance](#bash-scripts-that-change-the-appliance).
Each script sources [archiverClient.bash](samples/archiverClient.bash) from
its own folder, so keep them together; a symbolic link to a script works.
They need Bash 4 or later, `curl`, `jq`, `iconv`, GNU `find`, and GNU
coreutils.

Every HTTP script takes the management URL ending in `/bpl` as its first
argument and accepts `--timeout SEC`, a limit for each request greater than
0 and at most 86400 seconds (default 60). Redirects are not followed.
Results go to stdout and diagnostics to stderr. `-h` prints the usage.

| Exit status | Comparison and report scripts | Alert checks |
| --- | --- | --- |
| 0 | Complete output | Nothing to report |
| 1 | Request or response failure; for `checkForEngineActivity.bash`, no change seen | Alert reported on stdout |
| 2 | Invalid arguments or input, before any request | Invalid arguments or mail file |
| 3 | Not used | Check incomplete or mail not sent, reported on stderr; it takes precedence over 1 |

The management reports behind `listTypeChanges.bash`,
`checkTypeChangedPVs.bash`, and `storageSizeCheck.bash` skip an engine that
does not answer. For these scripts an unavailable engine looks like an
empty report.

### Compare a PV list with the appliance

[unarchivedPVs.bash](samples/unarchivedPVs.bash) prints the rows of a file
whose PV the appliance does not know. Known names include configured PVs,
aliases, fields, and pending archive requests.
[archivedPVsNotInList.bash](samples/archivedPVsNotInList.bash) prints the
configured PVs that the file does not list; aliases and pending requests
are not part of that set.

The file is UTF-8 CSV and the first column of each row names a PV. Blank
lines are skipped and surrounding whitespace is removed from the row and
from the first column. A file without names is rejected by
`archivedPVsNotInList.bash`. From the repository root, compare a file with
the appliance:

```bash
samples=docs/book/src/samples
bpl=${BPL_URL:-http://127.0.0.1:17665/mgmt/bpl}
"$samples/unarchivedPVs.bash" "$bpl" "$PV_FILE"
"$samples/archivedPVsNotInList.bash" "$bpl" "$PV_FILE"
```

Set `PV_FILE` to the CSV file. `unarchivedPVs.bash` prints the original
rows in byte order of their names; when a name repeats, its last row is
printed. `archivedPVsNotInList.bash` prints one name per line in byte
order.

### Report type changes and engine activity

[listTypeChanges.bash](samples/listTypeChanges.bash) lists each PV that
drops events because its type changed, including the PVs the engine paused
for that reason, with the type it started with and the type the control
system now reports. A PV whose details cannot be read is reported on
stderr, the remaining PVs are listed, and the script exits 1.
[checkForEngineActivity.bash](samples/checkForEngineActivity.bash) walks a
storage folder twice, `-t` seconds apart, and counts files whose path or
size changed; it makes no HTTP request and exits 1 when nothing changed.
With `samples` and `bpl` set as in the previous block, list type changes
and check the short-term store for writes:

```bash
"$samples/listTypeChanges.bash" "$bpl"
"$samples/checkForEngineActivity.bash" -t 30 "$STS_FOLDER"
```

Set `STS_FOLDER` to the short-term store folder of the appliance; for the
[local appliance](developer.md#run-a-local-appliance) it is
`<run_folder>/stores/sts`.

### Run the alert checks

The alert checks run once and exit; a scheduler or an operator runs them.
Each prints its alert on stdout and exits 1, so a scheduler can act on the
exit status alone. A check mails its alert only when you give it
`--mail FILE` ([Mail an alert](#mail-an-alert)). With `samples` and `bpl` set
as above, run the three checks:

```bash
"$samples/checkConnectedPVs.bash" -d 5 "$bpl"
"$samples/checkTypeChangedPVs.bash" "$bpl"
"$samples/storageSizeCheck.bash" --limit 100 "$bpl" 50
```

- [checkConnectedPVs.bash](samples/checkConnectedPVs.bash) reports each
  appliance whose disconnected share of PVs exceeds `-d` percent (default
  5). An appliance without PVs raises no alert. An appliance whose counts
  are missing because its engine did not answer makes the check exit 3.
- [checkTypeChangedPVs.bash](samples/checkTypeChangedPVs.bash) prints the
  number of PVs that drop events because their type changed, then one name
  per line.
- [storageSizeCheck.bash](samples/storageSizeCheck.bash) prints the PVs
  whose estimated storage exceeds the given GB per year, highest first.
  `--limit` sets how many entries each appliance reports (default 100), so
  the alert covers only those entries. Each rate is printed in the largest
  of B, KB, MB, GB, and TB per year that keeps it at least 1, with three
  significant digits, for example `7.08 GB/year` or `157 KB/year`.

An alert from `storageSizeCheck.bash` looks like this, with your appliance
URL and PV names:

```text
PVs with estimated storage greater than 50 GB/year in http://127.0.0.1:17665/mgmt/bpl
PV: <pv_name> Size: 72.4 GB/year
PV: <pv_name> Size: 51.0 GB/year
```

#### Mail an alert

Each of the three checks takes `--mail FILE` and then also mails its alert
through `curl`. The subject is the first line of the alert and the body is
the alert as printed on stdout. A check that has nothing to report sends no
mail and opens no SMTP connection.

```bash
"$samples/storageSizeCheck.bash" --mail "$MAIL_FILE" --limit 100 "$bpl" 50
```

Set `MAIL_FILE` to the path of `FILE`. `FILE` holds one JSON object:

```json
{
  "from": "archiver@example.org",
  "to": ["operator@example.org", "oncall@example.org"],
  "url": "smtp://mail.example.org:587",
  "starttls": true,
  "netrc_file": "/etc/archiver/mail.netrc"
}
```

- `from` is one address, and `to` is an array of at least one address.
  The `To` header of the mail names every recipient.
- `url` is `smtp://host[:port]`, or `smtps://host[:port]` for TLS from the
  start of the connection.
- `starttls` is optional. With `true` the connection must be upgraded to
  TLS, and no mail is sent to a server that does not offer it.
- `netrc_file` is optional. It names a netrc file that holds the login of
  the SMTP server in a line such as
  `machine mail.example.org login <user> password <password>`. Only its
  owner may have access to it (`chmod 600`). The login never appears on a
  command line. With an `smtp://` URL and without `starttls` set to `true`,
  the login can cross the network unencrypted.

`curl` checks the certificate of the server against the CA store of the
system; set `CURL_CA_BUNDLE` to use another CA file. The `--timeout` of the
check also limits the mail.

A `FILE` that cannot be read or is not valid, or a netrc file that is
missing, cannot be read or is accessible by others, ends the check with
exit 2 before any request. A mail that cannot be sent is reported on
stderr and the check exits 3; the alert is still printed on stdout.

## Bash scripts that change the appliance

Six more Bash scripts in `docs/book/src/samples` abort pending archive
requests, resume paused PVs, consolidate stored data, and change the
`PVTypeInfo` of a PV. They follow the conventions of the
[Bash sample scripts](#bash-sample-scripts): keep them beside
[archiverClient.bash](samples/archiverClient.bash), give the management URL
ending in `/bpl`, and limit each request with `--timeout SEC`. They need
Bash 4 or later, `curl`, `jq`, and `iconv`.

A script counts a change as made only when the appliance answers `status`
`ok` or `"saved": "no"`, or, for `putPVTypeInfo`, the stored `PVTypeInfo` or
HTTP 503, and a second read shows the change. `consolidatePausedPVs.bash` and the consolidation step of
`consolidateArchivedData.bash` have no second read: they rely on the answer.

| Exit status | Meaning |
| --- | --- |
| 0 | Every change was made and confirmed, or there was nothing to change |
| 1 | A request failed or the appliance refused a change; the state of every PV is known |
| 2 | Invalid arguments or input, before any request |
| 3 | The outcome of a change is not known; it takes precedence over 1 |

After a refusal a script reports the PV on stderr and goes on to the next
one. A change request that could not be sent, because no connection was
made, changed nothing: the script reports it on stderr, stops, and exits 1.

The outcome of a change is not known when the request was sent and not
answered within `--timeout`, when the answer is HTTP 200 without `status` and
without `saved`, when the HTTP status is not 200, 400, 404, or 500 (or 503 for
`putPVTypeInfo`), or when the second read
fails or does not show the change. The script then stops at that PV and
exits 3. The appliance might have made the change, or might still be making
it. Before you run the script again, read the state of that PV with
`getPVStatus`, `getPVTypeInfo`, or `getNeverConnectedPVs`.

A second run with the same arguments, on the state the first run left,
ends in that state and exits 0. The two consolidation scripts send their
requests again, and `consolidateArchivedData.bash` pauses and resumes a PV
that is being archived again.

In a cluster, `getNeverConnectedPVs` and `getPausedPVsReport` leave out an
appliance that does not answer. `abortNeverConnectedPVs.bash` and
`consolidatePausedPVs.bash` then handle only the PVs of the appliances that
answered, and exit 0.

### Abort pending archive requests

[abortNeverConnectedPVs.bash](samples/abortNeverConnectedPVs.bash) reads the
pending archive requests with `getNeverConnectedPVs` and aborts each one
that started at least `--older` days ago (default 7). `--older 0` aborts
every pending request. After each abort it reads the list again and
confirms that the PV left it. From the repository root, abort the old
requests:

```bash
samples=docs/book/src/samples
bpl=${BPL_URL:-http://127.0.0.1:17665/mgmt/bpl}
"$samples/abortNeverConnectedPVs.bash" --older "$OLDER_DAYS" "$bpl"
```

Set `OLDER_DAYS` to a whole number of days. The script prints one line for
each request it aborted:

```text
Aborted <pv_name>
```

The script reads the age of a request from `startOfWorkflowEpochSeconds`. It
counts the requests without that value on stderr, does not abort them, and
exits 1.

`abortArchivingPV` answers `status` `ok` only when an appliance reports
that it aborted a request, and `no` otherwise. In a cluster it also answers
`no` when the appliance that holds the request did not answer. The script
treats `no` as a refusal and reads the list again: when the PV has left
the list it prints `No pending request for <pv_name>`, and otherwise it
reports the PV on stderr and exits 1.

### Resume paused PVs that match a pattern

[resumePausedPVsMatchingPattern.bash](samples/resumePausedPVsMatchingPattern.bash)
reads the status of every PV whose name matches a pattern and resumes
those that read `Paused`. It does not touch a matching PV in any other
state. The pattern knows `*` and `?`. After each resume the script reads
the status of the PV again. With `samples` and `bpl` set as in the first
block, resume the paused PVs of one pattern:

```bash
"$samples/resumePausedPVsMatchingPattern.bash" "$bpl" "$PV_PATTERN"
```

Set `PV_PATTERN` to the pattern, for example `ROOM:*`. The script prints
one line for each PV it resumed:

```text
Resumed <pv_name>
```

### Consolidate stored data into one store

`consolidateDataForPV` moves the data of a paused PV from the stores before
the named store into that store. The appliance runs the consolidation
inside the request, so give `--timeout` the time one PV can need. A
consolidation whose request timed out goes on in the appliance: the script
exits 3 and the data moves later, without another request.

[consolidatePausedPVs.bash](samples/consolidatePausedPVs.bash) consolidates
every PV of `getPausedPVsReport` and leaves the PVs paused.
[consolidateArchivedData.bash](samples/consolidateArchivedData.bash) takes
one PV with `--pv` or a file of PV names with `--file`. It pauses a PV
that reads `Being archived`, consolidates it, and resumes it. A PV that was
paused before stays paused. A PV in any other state is refused. With
`samples` and `bpl` set as in the first block, consolidate into one store:

```bash
"$samples/consolidatePausedPVs.bash" --timeout 600 "$bpl" "$STORE"
"$samples/consolidateArchivedData.bash" --timeout 600 "$bpl" "$STORE" --pv "$PV"
"$samples/consolidateArchivedData.bash" --timeout 600 "$bpl" "$STORE" --file "$PV_FILE"
```

Set `STORE` to the name of a store of the PV, such as `MTS`, `PV` to one PV
name, and `PV_FILE` to a UTF-8 file with one PV name per line. A line that
starts with `#` is a comment. A name with `*`, `?`, or a comma is rejected
before any request. The first script prints the first line below for each
PV, and the second script prints one of the other two:

```text
Consolidated <pv_name> into <store>
<pv_name>: consolidated into <store>
<pv_name>: consolidated into <store>; left paused
```

When the outcome of a consolidation is not known,
`consolidateArchivedData.bash` does not resume the PV, because the
consolidation might still run. It reports `<pv_name> is left paused` on
stderr and exits 3. The data has moved when no file of the PV is left in
the folders of the stores before the named store
([File names in a pb store](configuration.md#file-names-in-a-pb-store)).
Then resume the PV with `resumeArchivingPV`.

### Change the stores and archived fields of a PV

[changeArchiveStore.bash](samples/changeArchiveStore.bash) replaces a text
in every entry of `dataStores` of a PV, and
[removeMetaFields.bash](samples/removeMetaFields.bash) empties its
`archiveFields`. Both read the `PVTypeInfo` with `getPVTypeInfo`, post the
complete document to `putPVTypeInfo` with `override=true`, and confirm that
the answer and a second read equal the document sent.

The post replaces the whole `PVTypeInfo`. A change that someone else makes
between the read and the post is overwritten.

With `samples` and `bpl` set as in the first block, print the stores of a
PV, preview a replacement, make it, and remove the archived fields:

```bash
"$samples/changeArchiveStore.bash" "$bpl" --pv "$PV"
"$samples/changeArchiveStore.bash" --dry-run --old "$OLD_TEXT" --new "$NEW_TEXT" "$bpl" --pv "$PV"
"$samples/changeArchiveStore.bash" --old "$OLD_TEXT" --new "$NEW_TEXT" "$bpl" --pv "$PV"
"$samples/removeMetaFields.bash" "$bpl" "$PV"
```

Set `OLD_TEXT` to the text to replace and `NEW_TEXT` to its replacement,
for example `hold=2` and `hold=3`. `changeArchiveStore.bash` also takes
`--file` in place of `--pv`. Each `changeArchiveStore.bash` command prints
the entries of `dataStores`, as read, as proposed, and as stored:

```text
<pv_name>: <store_url>
```

- Without `--old` and `--new`, `changeArchiveStore.bash` posts nothing.
  With `--dry-run` it posts nothing either.
- A PV whose entries do not hold `OLD_TEXT` is not posted;
  the script prints `<pv_name>: unchanged`.
- `changeArchiveStore.bash` does not move stored data. The changed URL must
  name the place where the data is.
- The `pp` setting of a store URL is not used
  ([Stores](configuration.md#stores)); do not add it with this script.
- `removeMetaFields.bash` prints `<pv_name>: removed` followed by the field
  names, or `<pv_name>: no fields archived` when it posts nothing.
- The engine applies a change of `archiveFields` when the PV is next
  resumed. `removeMetaFields.bash` does not pause or resume: pause the PV
  before it and resume the PV after it
  ([Pause and resume archiving](#pause-and-resume-archiving)).

## Extract samples to CSV files and compute statistics

Two Bash scripts in `docs/book/src/samples` extract the samples of several
PVs over a time range into one CSV file per PV, and compute statistics on
the client from such a file. They read the samples as the appliance stores
them and do not use the server's post-processing operators ([Retrieving
data](retrieval.md#post-processing)). Each script sources
[archiverClient.bash](samples/archiverClient.bash) from its own folder, so
keep them together. Both need Bash 4 or later and `awk`;
`getDataToCsv.bash` also needs `curl`, `jq`, `iconv` and GNU `date`.

### Extract the samples of several PVs

[getDataToCsv.bash](samples/getDataToCsv.bash) takes the data retrieval
base URL, a PV file, a start and an end time, and an output folder. The
base URL is the `data_retrieval_url` of `appliances.xml`, such as
`http://localhost:17668/retrieval`; the script appends
`/data/getData.json` ([Retrieving data](retrieval.md)). The PV file is
UTF-8 CSV and the first column of each row names a PV, as for the scripts
above. The times are ISO 8601 instants with seconds and with `Z` or a
numeric offset, such as `2026-09-24T08:00:00Z` or
`2026-09-24T01:00:00-07:00`; the script sends them to the appliance in
UTC.

The script makes one `getData.json` request per PV, one after the other.
It writes the file of a PV after the response of that PV is checked, so a
PV that fails leaves no file, the other PVs are still requested, and the
failure is reported on stderr with the PV name. A PV that the appliance
does not know answers HTTP 404 and is reported the same way. `--timeout
SEC` limits each request, as for the scripts above.

| Limit or check | Value |
| --- | --- |
| PVs per run | at most 10 |
| Time range | at most 7 days; the end is after the start |
| Names | no duplicate name; no two names with the same file name |
| Output | an existing file is not replaced; the folder is created when missing |

The script checks these before it sends a request. A file is named after
its PV, with every character other than letters, digits, `.`, `_` and `-`
replaced by `_`. Each file has the header line
`time_utc,secs,nanos,value,severity,status` and one row per sample:
`time_utc` is the UTC time with nine fraction digits, `secs` and `nanos`
are the epoch seconds and nanoseconds, and a waveform value is written as
its elements joined by spaces in one field. A PV whose samples have a
structured value, such as an object, fails as a whole: the script reports
it and writes no file for it.

| Exit status | Meaning |
| --- | --- |
| 0 | Every PV written |
| 1 | No PV written |
| 2 | Invalid arguments or input, before any request |
| 3 | Some PVs written and some failed |

The limits bound the requests, not the number of samples. A PV with a high
sample rate over seven days returns many samples, and `jq` holds the
response of one PV in memory, so choose a shorter range for such a PV.
Set `PV_FILE`, `FROM`, `TO` and `OUT_DIR`, then extract the samples:

```bash
samples=docs/book/src/samples
retrieval=${RETRIEVAL_URL:-http://127.0.0.1:17668/retrieval}
"$samples/getDataToCsv.bash" "$retrieval" "$PV_FILE" "$FROM" "$TO" "$OUT_DIR"
```

The script prints one line per written PV with its sample count and file.

### Compute statistics of an extracted file

[csvStats.bash](samples/csvStats.bash) reads a file written by
`getDataToCsv.bash`, or standard input when the file is `-`, and has three
modes. A row whose value is not a number, such as a waveform, a text or an
empty value, is counted, reported on stderr and skipped before any window
or bin is formed. The standard deviation is the sample standard deviation,
which divides by the count minus one and is 0 for one value.

| Mode | Output |
| --- | --- |
| `summary` | One line `n=… skipped=… mean=… sd=… min=… max=…` for all numeric values |
| `moving --window N` | A CSV with `time_utc,mean,sd` for every window of N consecutive numeric samples; the time is that of the last sample of the window |
| `histogram --bins N [--min X] [--max Y]` | A CSV with `bin_from,bin_to,count` for N equal bins, N from 1 to 10000; the bounds default to the minimum and maximum of the data, and values outside given bounds are reported on stderr and not counted |

The script exits 1 when the file has no numeric row or fewer numeric rows
than the window, and 2 for invalid arguments or a file that does not have
the header of `getDataToCsv.bash`. Set `CSV_FILE` to one of the written
files, then compute a summary, a moving window of 10 samples and a
histogram of 20 bins:

```bash
"$samples/csvStats.bash" summary "$CSV_FILE"
"$samples/csvStats.bash" moving --window 10 "$CSV_FILE"
"$samples/csvStats.bash" histogram --bins 20 "$CSV_FILE"
```

## Other sample scripts

The repository folder
[`docs/book/src/samples`](https://github.com/jeonghanlee/epicsarchiverap-maven/tree/master/docs/book/src/samples)
also holds Python 3 scripts that the sections above do not describe, such
as `archiveFromDB.py` and `pingCurrentlyDisconnectedPVs.py`. The tests of
this project do not run them. Each script has its own arguments
and dependencies; check its help and calls against the API reference
before you rely on it.

Do not use `stopArchivingCurrentlyDisconnectedPVs.py`. It deletes the
stored data of every disconnected PV whose last known event is `Never`,
and it does not check that the pause succeeded. To remove such PVs,
read `lastKnownEvent` in the `getCurrentlyDisconnectedPVs` response and
choose the PVs yourself. Then run `pausePVList.py` and `deletePVList.py`
as separate steps.

## Delete paused PVs

Use [deletePVList.py](samples/deletePVList.py) with
[archiverClient.py](samples/archiverClient.py) and
[listArchivedPVs.py](samples/listArchivedPVs.py) in the same folder.
Python 3 needs no third-party package. Set `BPL_URL`, `DELETE_PV` and
`DELETE_FILE` to an explicit management URL, an archived canonical PV
and the path of a new UTF-8 file; the `printf` commands below overwrite
an existing file at that path. For several PVs, prepare one name per line
instead of the single-PV file command below. Blank lines are ignored, surrounding
whitespace is stripped, case is preserved and `#` is literal.

The default removes archive configuration and configured aliases while
retaining stored data. The PV must first be paused:

```bash
printf '%s\n' "$DELETE_PV" > "$DELETE_FILE"
python3 docs/book/src/samples/pausePVList.py "$BPL_URL" "$DELETE_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$DELETE_FILE"
python3 docs/book/src/samples/deletePVList.py "$BPL_URL" "$DELETE_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$DELETE_FILE"
```

For a separate archived PV selected through the same variables, explicitly
request irreversible stored-data deletion:

```bash
printf '%s\n' "$DELETE_PV" > "$DELETE_FILE"
python3 docs/book/src/samples/pausePVList.py "$BPL_URL" "$DELETE_FILE"
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$DELETE_FILE"
python3 docs/book/src/samples/deletePVList.py "$BPL_URL" "$DELETE_FILE" --delete-data
python3 docs/book/src/samples/getPVStatus.py "$BPL_URL" "$DELETE_FILE"
```

The commands report `Pause accepted`, `Paused`, `Delete accepted` and
`Not being archived`. Mutation commands do not poll or retry. Status can
lag the accepted request; repeat a separate status query if needed.
The input uses the pause/resume name restrictions: one optional protocol
prefix, exact terminal `.VAL` normalization and ordinary field names.
Configured aliases resolve before mutation. Duplicate, alias-equivalent
and same-record inputs fail before any deletion; undiscovered IOC aliases
require canonical input names.

Each item sends one encoded GET with explicit `deleteData=false` or `true`.
`Delete accepted` confirms successful engine and ETL acknowledgements.
With `--delete-data`, ETL checks PV chunk enumeration, removal, and ZIP
persistence before acknowledging completion. Management removes configuration
and aliases only after confirming both responses.
Configuration-only deletion leaves unconfigured PB data;
normal retrieval becomes unavailable, so empty retrieval cannot establish
data erasure. Save store roots and inspect actual retained files before
recovery. The [real verification procedure](https://github.com/jeonghanlee/epicsarchiverap-maven/blob/master/TESTING.md#python-deletion-example)
checks both modes with actual PB readers after orderly shutdown.

HTTP errors, validation failures, redirects, timeout and unusable responses
report `Outcome unknown`; details go to stderr and independent later items
continue. Inspect configuration, aliases and all saved stores before a
manual retry or recovery. Reported storage failures retain the PV's paused
configuration and aliases, although some chunks might already be deleted.
A lost response can leave the outcome unknown after successful deletion.
There is no automatic pause, retry, rearchiving, rollback, or data recovery.
Removed samples cannot be restored by retrying.
Deleting an already removed configuration is an error.

Exit 0 means all items were acknowledged, exit 1 means a preflight or item
failed, and exit 2 means invalid input or overlapping identities. Local
validation failures send no HTTP request; failed remote identity checks
send no mutation. `--timeout` defaults to 60 seconds and accepts finite
values greater than zero and at most 86400 seconds.
