# UDP search ports on the appliance host

## Scope

This page explains how the engine binds the User Datagram Protocol (UDP)
sockets through which it searches for process variables (PVs). It covers
how two sockets on one host come to hold one port, what a search reply
does then, and the host conditions under which each search socket is
alone on its port. The behavior described is that of Linux.

**Out of scope:** the environment variables and the `archappl.properties`
keys ([Configuration](configuration.md)), the environment of the Tomcat
instances ([Installation layout and settings](installing.md)), and the
packet capture of a search
([Operating](operating.md#inspecting-the-ca-and-pva-traffic)).

## Search sockets of the engine

The engine process holds two kinds of UDP search socket:

- **CA search socket**: the socket through which one Channel Access (CA)
  context sends its searches and receives the replies. The engine creates
  `engine.epics.commandThreadCount` CA contexts
  ([archappl.properties](configuration.md#archapplproperties)), each in a
  command thread of its own. The channel of a PV archived over CA belongs
  to one CA context. The CA client is CAJ, the pure Java client of the
  `jca` library, version 2.4.12.
- **PVA search socket**: a socket through which the PVAccess (PVA) client
  of the engine sends its searches and receives the replies. The client is
  one `PVAClient` of the `core-pva` library, version 5.0.5. It opens one
  search socket for IPv4 and one for IPv6.

Each of these sockets binds port 0, so the kernel chooses its port. Both
libraries set the socket option `SO_REUSEADDR` before the bind. The
engine creates its CA contexts first and its PVAccess client after them.

The PVAccess client also opens a beacon socket on port 5076. That socket
does not bind port 0 and is not a search socket.

In the figures, `CA socket` is the CA search socket of one CA context and
`PVA socket` is a PVA search socket. `E` and `F` stand for two port
numbers that the kernel chose.

## Search and connection of a CA channel

A CA channel connects in two stages: a search over UDP, then a connection
over the Transmission Control Protocol (TCP).

![A CA search socket on port E and a PVA search socket on port F. The CA
socket sends a search over UDP, the IOC replies to port E, and the TCP
connection, the channel creation, the subscription, and the value updates
follow.](images/search-port-normal.svg)

The CA context sends the PV name from its search socket (1). The
input/output controller (IOC) that has the PV replies to the source port
of the search, port E (2). The reply is unicast. Only after the reply
does the CA context open a TCP connection to that IOC (3), create the
channel (4, 5), and subscribe to it (6). The value updates arrive over
TCP (7).

A channel that gets no search reply never reaches the TCP stage. The
PVAccess client receives its search replies on its search sockets in the
same way.

## Two sockets that hold one port

A UDP socket that binds port 0 can get a port that another UDP socket
holds. In the counts under
[Measured port sharing on Linux](#measured-port-sharing-on-linux), the
kernel gave a held port to a second socket only when both sockets had
`SO_REUSEADDR` set.

CAJ and `core-pva` both set the option, so two search sockets bound as
the libraries bind them can hold one port. The figure shows a CA search
socket and a PVA search socket in that state: the second bind returns
port E as well.

![A CA search socket binds port 0 with SO_REUSEADDR set and gets port E.
A PVA search socket then binds port 0 with SO_REUSEADDR set and gets
port E as well.](images/search-port-engine-start.svg)

The ports are decided when the sockets are bound, before the engine has
any PV. The effect shows when a search reply arrives.

![The CA search socket and the PVA search socket both hold port E. The
CA socket sends a search, the IOC replies to port E, and the PVA socket
receives the reply and discards it with a warning. The CA socket searches
once more with the same result, gets no reply, and opens no TCP
connection, so the PV is never archived.](images/search-port-search-reply.svg)

The reply is unicast, so the kernel delivers it to only one of the two
sockets on port E. Which socket receives it depends on the kinds of the
two sockets:

- The CA search socket is an IPv6 socket that also receives IPv4
  datagrams. An IPv4 socket on the same port received every IPv4
  datagram, whichever of the two was bound first (10 of 10 datagrams in
  both orders).
- Of two IPv4 sockets on one port, the socket bound later received all 10
  datagrams.
- The pair of a CA search socket and an IPv6 socket was not measured.

The PVAccess client always opens an IPv4 search socket. When that socket
holds port E, it takes every IPv4 search reply sent to port E. The client
does not recognize the CA message and discards it (3 and 6 in the
figure), with a warning that starts with this text:

```
Received UDP packet with invalid magic startbyte from
```

The CA context gets no reply and repeats the search (4). It never reaches
the TCP stage, so no channel of that CA context connects. The other CA
contexts are not affected.

## How the engine keeps its CA search ports

The engine clears `SO_REUSEADDR` on each CA search socket as soon as the
socket is bound (`JCACommandThread.initializeContextAndGetSearchPort`).
After that, the kernel gives the port to no socket that binds port 0, in
the engine or in another process. The engine uses the `jca` and
`core-pva` libraries as released.

![A CA search socket binds port 0 and gets port E, and the engine then
clears SO_REUSEADDR on it. A PVA search socket that binds port 0
afterwards gets port F and never port E.](images/search-port-with-change.svg)

Before the engine starts the command threads, it also checks that every
CA context has a search port of its own
(`EngineContext.createCommandThreads`). The engine destroys a CA context
whose port a CA context bound later also holds. It creates the context
again, which binds port 0 again after all other CA contexts. It logs each
such case at WARN on the logger
`config.org.epics.archiverappliance.engine.pv.EngineContext`:

```
CA command thread <thread_number> shares search port <port> with a later-bound thread; recreating its CA context
```

`<thread_number>` is the index of the CA context, counted from 0, and
`<port>` is the shared port.

The engine repeats the check for at most 10 rounds. When the check of the
10th round still finds two CA contexts on one port, the engine logs the
following line at FATAL, `EngineContext` throws a `ConfigException`, and
the engine does not start:

```
CA command threads still share a search port after 10 rounds; refusing to start the engine
```

The check covers the CA contexts of one engine. It does not see a socket
of another process.

## Host conditions for unshared search ports

Three conditions together keep every port-0 socket of the engine alone on
its port:

1. The engine clears the option on its CA search sockets, as the previous
   section describes. No socket that binds port 0 after a CA search
   socket can get its port.
2. The engine runs with `EPICS_PVA_ENABLE_IPV6` set to `NO`. The PVAccess
   client then binds one socket to port 0, the IPv4 search socket,
   instead of two. Two sockets of the client therefore cannot get one
   port.
3. No other process on the host binds UDP port 0 with the option set: no
   second appliance and no client built on CAJ, `core-pva`, or
   pvAccessCPP.

The first condition alone protects the PVs archived over CA against every
socket bound after the engine has created its CA contexts. The second and
the third cover what the first leaves open: the sockets of the PVAccess
client, and a port that another process holds before a CA context binds
it.

### PVAccess client sockets without IPv6

`core-pva` reads `EPICS_PVA_ENABLE_IPV6` as a Java system property first
and then as an environment variable. With the default, a `PVAClient`
opened three UDP sockets: the IPv4 search socket, the IPv6 search socket,
and the beacon socket. With the value `NO`, it opened two: the IPv4
search socket and the beacon socket. Whether two search sockets of one
client on one port lose a PVA search reply was not measured.

The four Tomcat instances run with the same environment
([Environment](installing.md#environment)), so the value also reaches the
mgmt and the retrieval applications. Each of them starts a PVAccess
server, which reads its interface list from `EPICS_PVAS_INTF_ADDR_LIST`.
The default list holds two IPv6 entries:

```
0.0.0.0 [::] 224.0.0.128,1@127.0.0.1 [ff02::42:1],1@::1
```

With IPv6 disabled, the server rejects an IPv6 entry with the message
`Must have IPv6 enabled for IPv6 address!` and does not start. An
instance that runs with `EPICS_PVA_ENABLE_IPV6` set to `NO` therefore
needs an interface list without IPv6 entries, for example
`0.0.0.0 224.0.0.128,1@127.0.0.1`.

### Other processes that bind port 0

A process that binds UDP port 0 with the option set can hold a port
before the engine starts. A CA context can then bind that port, because
CAJ binds with the option set and the engine clears it only after the
bind. The check of the engine does not detect this case.

A second process held 10,000 IPv4 sockets with the option set, on about
8,400 ports, before the CA contexts were created. Of 200 CA contexts, 64
in one run and 72 in a second run got a search port that the other
process also held. The other process received CA datagrams on every one
of those ports.

A process that starts after the engine can get the port of the IPv4
search socket of the PVAccess client, on which the option stays set.

A client built on libca or pvxs does not set the option on its port-0
socket and is not such a process. The table under
[Reuse option in the EPICS client libraries](#reuse-option-in-the-epics-client-libraries)
lists the libraries.

## Measured port sharing on Linux

The counts on this page were measured on Linux 6.12.111 with Java 21, in
a network namespace of their own.

The test `CommandThreadSearchPortReuseTest` creates 200 CA contexts with
`EngineContext.createCommandThreads`. It then binds 10,000 sockets to
port 0 the way the PVAccess client binds its own, half per address
family. The test requires that none of these sockets holds the search
port of a CA context.

With the option left set on the CA search sockets, 71 of the 10,000
sockets (42 IPv4 and 29 IPv6) got the search ports of 63 CA contexts.
With the option cleared, as the engine clears it, none did.

Two processes, the first binding 200 UDP sockets to port 0 and the second
binding 10,000 after it, gave these counts:

| Option on the 200 sockets bound first | Option on the 10,000 sockets bound later | Later sockets on a port of the first |
| --- | --- | --- |
| set | set | 73 |
| set | not set | 0 |
| not set | set | 0 |
| not set | not set | 0 |

## Reuse option in the EPICS client libraries

The client libraries differ in whether they set `SO_REUSEADDR` on the
search socket that binds port 0:

| Library | Language | Version | Option on the port-0 search socket |
| --- | --- | --- | --- |
| libca | C | EPICS base 7.0.10 | not set |
| pvxs | C++ | 1.5.3 | not set |
| pvAccessCPP | C++ | 7.1.8 | set |
| CAJ | Java | `jca` 2.4.12 | set |
| `core-pva` | Java | 5.0.5 | set |
