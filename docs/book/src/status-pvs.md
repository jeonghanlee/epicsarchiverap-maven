# Status PVs of the appliance

## Scope

This page lists the PVs in which the management application publishes the
state of its appliance over PVAccess. For each PV it gives the name, the
unit, and the meaning. It also states how the names are built, when a value
is INVALID, and how the PVs are archived.

**Out of scope:** the variables of the PVAccess server
([EPICS variables read by the web applications](epics-variables.md)), the
pages of the console that show the same measures
([Management interface](interface.md)), and the parameters of the
`archivePV` call ([Scripting](scripting.md)).

## How the PVs are published

The management application serves the status PVs from its PVAccess server.
It reads the reports of the engine, the ETL, and the retrieval of its own
appliance over HTTP, takes its own process measures, and posts every PV.
The management reads for the first time 10 seconds after it starts, and
then every 60 seconds. It creates the PVs at the first reading at which it
knows its appliance, so the PVs can appear one or more readings later.

Each PV is a structure of the type `epics:nt/NTScalar:1.0` with a `double`
value, an alarm, a time stamp, a description, and a unit. This `pvxget`
command of PVXS reads the number of channels of the engine of the appliance
`appliance0`:

```bash
pvxget ArchApp:appliance0:engine:pvCount
```

The management answers with the structure of the PV:

```text
ArchApp:appliance0:engine:pvCount
    struct "epics:nt/NTScalar:1.0"
    value double = 2
    alarm.severity int32_t = 0
    alarm.status int32_t = 0
    alarm.message string = ""
    timeStamp.secondsPastEpoch int64_t = 1798191904
    timeStamp.nanoseconds int32_t = 12424835
    timeStamp.userTag int32_t = 0
    display.description string = "Channels of the engine"
    display.units string = "count"
```

## Names of the PVs

A name has three parts, `<prefix>:<identity>:<measure>`:

- `<prefix>` is `ArchApp`, unless the key
  `org.epics.archiverappliance.mgmt.pva.StatusPVs.prefix` of
  `archappl.properties` sets another value
  ([archappl.properties](configuration.md#archapplproperties)). The
  management reads the key when it creates the PVs, so a change needs a
  restart of the management.
- `<identity>` is the identity of the appliance, which
  `ARCHAPPL_MYIDENTITY` sets
  ([Environment variables](configuration.md#environment-variables)). The
  appliances of a cluster publish the same measures under their own
  identities, each from its own management.
- `<measure>` is one of the names in
  [Measures and their units](#measures-and-their-units).

The name of a PV of the appliance holds letters, digits, and the characters
`_ - + : [ ] < > ; / , # { } ^`. The management writes an underscore for
every other character of the prefix and of the identity: the identity
`host.example.org` gives the name part `host_example_org`.

The `getApplianceProperties` call of the management answers the prefix in
force:

```bash
curl -s "<mgmt_url>/bpl/getApplianceProperties"
```

`<mgmt_url>` is the URL of the management application, for example
`http://127.0.0.1:17665/mgmt`. The answer holds the prefix under
`status_pv_prefix`:

```json
{"minimum_sampling_period":"0.1","status_pv_prefix":"ArchApp"}
```

## Measures and their units

| Measure | Unit | Meaning |
| :--- | :--- | :--- |
| `engine:eventRate` | events/s | The sample rates of all channels of the engine, added up. |
| `engine:dataRate` | bytes/s | The storage rates of all channels of the engine, added up. |
| `engine:pvCount` | count | The channels of the engine. |
| `engine:connectedPVCount` | count | The connected channels of the engine. |
| `engine:disconnectedPVCount` | count | The disconnected channels of the engine. |
| `engine:pausedPVCount` | count | The paused channels of the engine. |
| `engine:writeSeconds` | s | The seconds the last write of all sample buffers took. |
| `engine:writePeriod` | s | The seconds between two writes. |
| `engine:droppedTimestamp` | count | The samples dropped for a wrong time stamp since the engine started. |
| `engine:droppedBuffer` | count | The samples dropped by buffer overflow since the engine started. |
| `engine:droppedTypeChange` | count | The samples dropped after a type change since the engine started. |
| `engine:heapUsedPercent` | % | The used share of the maximum heap of the engine. |
| `etl:heapUsedPercent` | % | The used share of the maximum heap of the ETL. |
| `retrieval:heapUsedPercent` | % | The used share of the maximum heap of the retrieval. |
| `mgmt:heapUsedPercent` | % | The used share of the maximum heap of the management. |
| `host:loadAverage` | load | The load average of the host of the management over one minute. |
| `store:<store>:totalSpace` | bytes | The size of the file system of the store `<store>`. |
| `store:<store>:availableSpace` | bytes | The usable space of the file system of the store `<store>`. |

`<store>` is the identity of a store, `STS`, `MTS`, or `LTS`. The two PVs of
a store exist from the first answer of the ETL that names the store, which
comes minutes after the start of the appliance.

The three totals of dropped samples count from the start of the engine. A
restart of the engine starts them at 0 again.

## When a value is INVALID

A PV whose measure has no reading has the alarm severity INVALID:

- Before the first reading, every PV is INVALID with the message
  `no reading yet`.
- A component gives no reading when it does not answer all its reports
  within 5 seconds, answers with an HTTP status other than 200, answers
  text that is not its report, leaves out one of its measures, or has no
  process reading yet. Its measures then keep their last value and are
  INVALID, with the message `<component> gave no reading`, for example
  `etl gave no reading`, and with the time of that reading.
- The measures of the other components are not affected.
- The next reading that the component answers returns its measures to no
  alarm.

The measures with the names `engine:` belong to the engine, `etl:` and
`store:` to the ETL, `retrieval:` to the retrieval, and `mgmt:` and `host:`
to the management. An archived sample of a status PV carries the severity
the PV had.

## Archiving the status PVs

The appliance does not archive its status PVs by itself. An archived status
PV is a channel of the engine like any other, so `engine:pvCount` and
`engine:connectedPVCount` count it.

- To archive a status PV, send its name with the prefix `pva://` to the
  `archivePV` call:

  ```bash
  curl -s "<mgmt_url>/bpl/archivePV?pv=pva://ArchApp:appliance0:engine:pvCount"
  ```

  The management accepts the request:

  ```json
  [
  { "pvName": "ArchApp:appliance0:engine:pvCount", "status": "Archive request submitted" }
  ]
  ```

The `getPVStatus` call shows when the engine archives the PV:

```bash
curl -s "<mgmt_url>/bpl/getPVStatus?pv=ArchApp:appliance0:engine:pvCount"
```

Its answer then holds `"status":"Being archived"` and the identity of the
appliance under `appliance`. [Scripting](scripting.md) describes how one
`archivePV` request names several PVs.

The **History** link in the row **Samples per second** of the Operations
page opens the Analyzer with `engine:eventRate` of every appliance of the
cluster over the last 24 hours, drawn as stacked areas
([Retrieving data](retrieval.md)). The chart holds the samples that each
appliance archived of that PV.
