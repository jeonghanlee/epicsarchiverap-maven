# EPICS variables read by the web applications

## Scope

This page lists the EPICS Channel Access (CA) and PVAccess environment
variables that the libraries in the four web applications read. For each
variable it gives what the variable controls, its default, and which web
application reads it.

**Out of scope:** the `ARCHAPPL_*` variables and the other settings
([Configuration](configuration.md)), where to set the environment of a
Tomcat instance ([Installation layout and settings](installing.md#environment)),
and the effect of the search sockets
([UDP search ports on the appliance host](search-port.md)).

## Which application reads which variable

The four web applications carry two EPICS libraries: `jca` 2.4.12 for CA and
`core-pva` 5.0.5 for PVAccess. A library reads its variables when a web
application creates one of its objects:

- The engine creates the CA contexts and one PVAccess client.
- The mgmt and the retrieval applications each start one PVAccess server.
- The etl application creates none of these objects and reads no EPICS
  variable.

The appliance sets none of these variables. Set them in the environment of
each instance that must see them, as
[Installation layout and settings](installing.md#environment) describes.

`jca` reads its variables from the environment only. `core-pva` follows the
rule at the top of [Environment variables](configuration.md#environment-variables).
It reads its 19 configurable variables once, when its settings class is
first loaded. Every application that creates a PVAccess object therefore
reads all 19, whether or not its own object uses the value.

The libraries are the reference for the meaning of each variable: the class
`com.cosylab.epics.caj.CAJContext` in `jca` and the class
`org.epics.pva.PVASettings` in `core-pva`.

In the usage tables, `read only` means the web application reads the value
and never sets it. `not used` means it does not read the variable. `fixed`
means the library holds a constant that no variable changes.

## Channel Access variables

The following table lists the variables of the CA library `jca`. The CA
client of the engine reads 11 of them. A value that cannot be parsed is
logged as a warning and the default is kept.

| Variable | Controls | Default |
| --- | --- | --- |
| `EPICS_CA_ADDR_LIST` | the addresses to which the client sends searches | empty |
| `EPICS_CA_AUTO_ADDR_LIST` | whether the client also searches the broadcast address of each interface; `NO` turns it off | yes |
| `EPICS_CA_NAME_SERVERS` | the addresses of CA name servers, each reached over TCP | empty |
| `EPICS_CA_SERVER_PORT` | the port of CA servers, for searches and name servers | 5064 |
| `EPICS_CA_REPEATER_PORT` | the UDP port of the CA repeater | 5065 |
| `EPICS_CA_CONN_TMO` | the connection timeout of a TCP connection, in seconds | 30.0 |
| `EPICS_CA_ECHO_TIMEOUT` | the time to wait for an echo reply on a TCP connection, in milliseconds | 5000 |
| `EPICS_CA_MAX_SEARCH_PERIOD` | the longest interval between searches for a channel that has not connected, in seconds | 300.0 |
| `EPICS_CA_MAX_ARRAY_BYTES` | the largest array transfer, in bytes | 16384 |
| `EPICS_CA_MAX_SEND_RETRIES` | the number of retries while the TCP send buffer is full; a negative value means no limit | -1 |
| `EPICS_CA_BEACON_PERIOD` | the beacon period, in seconds; the library reads it and no code uses it | 15.0 |
| `EPICS_CA_MAX_BEACON_PERIOD` | the longest beacon period of a CA server | none |
| `EPICS_CA_MIN_BEACON_PERIOD` | the shortest beacon period of a CA server | none |

The last two variables belong to the CA server class of `jca`. No web
application creates a CA server.

| Variable | mgmt | engine | etl | retrieval |
| --- | --- | --- | --- | --- |
| `EPICS_CA_ADDR_LIST` | not used | read only | not used | not used |
| `EPICS_CA_AUTO_ADDR_LIST` | not used | read only | not used | not used |
| `EPICS_CA_NAME_SERVERS` | not used | read only | not used | not used |
| `EPICS_CA_SERVER_PORT` | not used | read only | not used | not used |
| `EPICS_CA_REPEATER_PORT` | not used | read only | not used | not used |
| `EPICS_CA_CONN_TMO` | not used | read only | not used | not used |
| `EPICS_CA_ECHO_TIMEOUT` | not used | read only | not used | not used |
| `EPICS_CA_MAX_SEARCH_PERIOD` | not used | read only | not used | not used |
| `EPICS_CA_MAX_ARRAY_BYTES` | not used | read only | not used | not used |
| `EPICS_CA_MAX_SEND_RETRIES` | not used | read only | not used | not used |
| `EPICS_CA_BEACON_PERIOD` | not used | read only | not used | not used |
| `EPICS_CA_MAX_BEACON_PERIOD` | not used | not used | not used | not used |
| `EPICS_CA_MIN_BEACON_PERIOD` | not used | not used | not used | not used |

## PVAccess variables

The following table lists the variables of the PVAccess library `core-pva`.
The PVAccess client of the engine and the PVAccess servers of the mgmt and
the retrieval applications read 19 of them.

| Variable | Controls | Default |
| --- | --- | --- |
| `EPICS_PVA_ADDR_LIST` | the addresses to which the client sends searches | empty |
| `EPICS_PVA_AUTO_ADDR_LIST` | whether the client also searches the broadcast address of each interface | yes |
| `EPICS_PVA_NAME_SERVERS` | the addresses of PVAccess name servers | empty |
| `EPICS_PVA_BROADCAST_PORT` | the UDP port of the client searches and beacons | 5076 |
| `EPICS_PVA_SERVER_PORT` | the TCP port of a PVAccess server | 5075 |
| `EPICS_PVA_CONN_TMO` | the connection timeout of a client TCP connection, in seconds | 30 |
| `EPICS_PVA_TCP_SOCKET_TMO` | the timeout of a TCP connect, with or without TLS, in seconds | 5 |
| `EPICS_PVA_ENABLE_IPV6` | whether the client and the server use IPv6 | yes |
| `EPICS_PVA_FAST_BEACON_MIN` | the lower beacon period limit of the beacon tracker, in seconds | 0 |
| `EPICS_PVA_FAST_BEACON_MAX` | the upper beacon period limit of the beacon tracker, in seconds | 30 |
| `EPICS_PVA_MAX_BEACON_AGE` | the age after which the tracker drops a beacon record, in seconds | 300 |
| `EPICS_PVA_SEND_BUFFER_SIZE` | the send buffer size of a TCP connection, in bytes | 8001000 |
| `EPICS_PVA_MAX_ARRAY_FORMATTING` | the number of array elements in formatted text, such as a log line | 50 |
| `EPICS_PVA_TLS_KEYCHAIN` | the keychain file of a client TLS connection | empty |
| `EPICS_PVAS_TLS_KEYCHAIN` | the keychain file of a server TLS connection | empty |
| `EPICS_PVAS_TLS_PORT` | the TCP port of the TLS server | 5076 |
| `EPICS_PVAS_TLS_OPTIONS` | the TLS options of the server; `client_cert=require` requires a client certificate | empty |
| `EPICS_PVAS_INTF_ADDR_LIST` | the interfaces and multicast groups on which the server listens | `0.0.0.0 [::] 224.0.0.128,1@127.0.0.1 [ff02::42:1],1@::1` |
| `EPICS_PVAS_BROADCAST_PORT` | the UDP port on which the server receives searches | 5076 |
| `EPICS_PVA_MULTICAST_GROUP` | the multicast group of the client searches | 224.0.0.128, fixed |
| `EPICS_PVA_RECEIVE_BUFFER_SIZE` | the receive buffer size, in bytes | 16384, fixed |

`EPICS_PVA_TLS_KEYCHAIN` takes the value of `EPICS_PVAS_TLS_KEYCHAIN` when it
is empty. When `EPICS_PVA_ENABLE_IPV6` is `NO`, set
`EPICS_PVAS_INTF_ADDR_LIST` to a list without IPv6 entries. Otherwise the
PVAccess servers of the mgmt and the retrieval applications do not start.
[UDP search ports on the appliance host](search-port.md#pvaccess-client-sockets-without-ipv6)
gives the values.

| Variable | mgmt | engine | etl | retrieval |
| --- | --- | --- | --- | --- |
| `EPICS_PVA_ADDR_LIST` | read only | read only | not used | read only |
| `EPICS_PVA_AUTO_ADDR_LIST` | read only | read only | not used | read only |
| `EPICS_PVA_NAME_SERVERS` | read only | read only | not used | read only |
| `EPICS_PVA_BROADCAST_PORT` | read only | read only | not used | read only |
| `EPICS_PVA_SERVER_PORT` | read only | read only | not used | read only |
| `EPICS_PVA_CONN_TMO` | read only | read only | not used | read only |
| `EPICS_PVA_TCP_SOCKET_TMO` | read only | read only | not used | read only |
| `EPICS_PVA_ENABLE_IPV6` | read only | read only | not used | read only |
| `EPICS_PVA_FAST_BEACON_MIN` | read only | read only | not used | read only |
| `EPICS_PVA_FAST_BEACON_MAX` | read only | read only | not used | read only |
| `EPICS_PVA_MAX_BEACON_AGE` | read only | read only | not used | read only |
| `EPICS_PVA_SEND_BUFFER_SIZE` | read only | read only | not used | read only |
| `EPICS_PVA_MAX_ARRAY_FORMATTING` | read only | read only | not used | read only |
| `EPICS_PVA_TLS_KEYCHAIN` | read only | read only | not used | read only |
| `EPICS_PVAS_TLS_KEYCHAIN` | read only | read only | not used | read only |
| `EPICS_PVAS_TLS_PORT` | read only | read only | not used | read only |
| `EPICS_PVAS_TLS_OPTIONS` | read only | read only | not used | read only |
| `EPICS_PVAS_INTF_ADDR_LIST` | read only | read only | not used | read only |
| `EPICS_PVAS_BROADCAST_PORT` | read only | read only | not used | read only |
| `EPICS_PVA_MULTICAST_GROUP` | fixed | fixed | fixed | fixed |
| `EPICS_PVA_RECEIVE_BUFFER_SIZE` | fixed | fixed | fixed | fixed |
