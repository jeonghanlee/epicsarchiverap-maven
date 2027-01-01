# Persistence

## Scope

This page covers the configuration database: what it holds, how the
appliance connects to it, and how to set it up with MariaDB or SQLite.

**Out of scope:** the archived samples, which live in the stores
([Architecture](architecture.md#stores)), not in the database.

## What the database holds

The configuration database holds four tables:

| Table | Content |
| --- | --- |
| `PVTypeInfo` | the archiving configuration of every PV |
| `PVAliases` | alias names and the PVs they point to |
| `ArchivePVRequests` | archive requests still in progress |
| `ExternalDataServers` | external data servers ([Redundancy](redundancy.md)) |

Only the mgmt web application opens the database. A Resource defined
in the other instances is not used.

## When a change is in the database

mgmt changes the configuration of a PV in memory first and hands the change
to one writer thread, which writes it to the database. The change takes
effect at once. A stop before the write loses it, so mgmt keeps every change
until it is written:

- A write that fails, for example because the disk does not answer within the
  `maxWait` of the DataSource, is tried again after 1 s and then at growing
  distances of at most 10 s. A newer change of the same PV replaces the one
  that waits. The other changes are written meanwhile.
- The log of mgmt names each change once, when its write first fails, in a line
  that holds `is not in the database; it is tried again` and the reason. While
  changes wait, one line for all of them follows about once a minute, which
  begins with `Changes that are not in the database:` and holds their number,
  the age of the oldest, and the last reason.
- A call that changes a PV answers when the change is in the database, or says
  after 30 s that it is not ([Scripting](scripting.md#answers-and-the-configuration-database)).
- A normal stop of mgmt first lets the running pass of the archive requests
  end, for at most 5 s, and then writes the changes that wait, for at most
  30 s. It logs each change that is left, and each one that comes later, with
  `is lost by this stop`.
- The System pages show how many changes wait and judge the age of the oldest
  ([Management interface](interface.md#what-the-system-pages-judge)).

A loss of power or a kill of the mgmt process loses the changes that wait.

## How the appliance connects

- The default layer is `MySQLPersistence`, a JDBC layer despite its
  name. `ARCHAPPL_PERSISTENCE_LAYER` selects another class
  ([Configuration](configuration.md#environment-variables)).
- The layer looks up the Java Naming and Directory Interface (JNDI)
  DataSource `java:/comp/env/jdbc/<name>`, where `<name>` is
  `ARCHAPPL_DB_NAME`, or `archappl` when that is unset. The mgmt WAR
  declares the resource `jdbc/archappl`.
- On the first connection it reads the database product name: a name
  that contains `sqlite` selects the SQLite dialect, anything else the
  MySQL dialect, which MariaDB uses.
- The MariaDB client (`mariadb-java-client`) and the SQLite driver
  (`sqlite-jdbc`) ship inside the WARs; they are not copied into
  Tomcat's `lib/`.

The other layers, `InMemoryPersistence` and `JDBM2Persistence`, remain in
the code. `InMemoryPersistence` keeps nothing across a restart; it backs the
unit tests and the appliances of the integration tests that name no layer.
`JDBM2Persistence` keeps one file, and the integration tests that name a
layer use it.

## Setting up MariaDB

1. Create the database and a user for the appliance, as the database
   administrator:

   ```sql
   CREATE DATABASE archappl;
   CREATE USER 'archappl'@'localhost' IDENTIFIED BY '...';
   GRANT ALL PRIVILEGES ON archappl.* TO 'archappl'@'localhost';
   ```

2. Load the schema from the release bundle. `<bundle_dir>` is the folder that
   holds the unpacked bundle, `${DEPLOY_DIR}/bundle` in the
   [installation from the bundle](install-bundle.md#steps):

   ```bash
   mysql -u archappl -p archappl < <bundle_dir>/install_scripts/archappl_mysql.sql
   ```

3. Define the DataSource in the mgmt instance's `conf/context.xml`, as a
   `<Resource>` element inside the `<Context>` element:

   ```xml
   <Resource name="jdbc/archappl"
       auth="Container"
       factory="org.apache.tomcat.jdbc.pool.DataSourceFactory"
       type="javax.sql.DataSource"
       driverClassName="org.mariadb.jdbc.Driver"
       url="jdbc:mariadb://localhost:3306/archappl"
       username="archappl"
       password="..."
       maxActive="10"
       testOnBorrow="true"
       validationQuery="SELECT 1"/>
   ```

## Setting up SQLite

1. Create the database file from the schema as the user that runs
   Tomcat, in a folder that user owns, because SQLite writes its WAL and
   shared-memory files beside the database:

   ```bash
   sudo -u <tomcat_user> sqlite3 /arch/config/archappl.sqlite < <bundle_dir>/install_scripts/archappl_sqlite.sql
   ```

   `<tomcat_user>` is the account the Tomcat instances run as, and
   `<bundle_dir>` is the folder that holds the unpacked bundle,
   `${DEPLOY_DIR}/bundle` in the
   [installation from the bundle](install-bundle.md#steps).

2. Define the DataSource with one connection, because SQLite locks the
   file on every write. Put the `<Resource>` element inside the
   `<Context>` element of the mgmt instance's `conf/context.xml`:

   ```xml
   <Resource name="jdbc/archappl"
       auth="Container"
       factory="org.apache.tomcat.jdbc.pool.DataSourceFactory"
       type="javax.sql.DataSource"
       driverClassName="org.sqlite.JDBC"
       url="jdbc:sqlite:/arch/config/archappl.sqlite?journal_mode=WAL"
       maxActive="1"
       maxIdle="1"
       minIdle="0"
       initialSize="0"
       maxWait="10000"
       testOnBorrow="true"
       validationInterval="30000"
       validationQuery="SELECT 1"/>
   ```

   `maxActive` is the pool size of the tomcat-jdbc factory named here.
   Without a `factory` attribute Tomcat uses its DBCP2 factory, which
   reads `maxTotal` instead.

   The write-ahead log (WAL) journal mode improves write performance; it
   adds `archappl.sqlite-wal` and `archappl.sqlite-shm` beside the
   database file.

## The deployment path

[jeonghanlee/epicsarchiverap-env](https://github.com/jeonghanlee/epicsarchiverap-env)
selects the backend with `DB_BACKEND` (`mariadb`, the default, or
`sqlite`) in `../CONFIG_SITE.local`. It renders a Resource of the same
form for the chosen backend; for SQLite it is the one above. Its
`make sql.fill` step loads the schema from the source tree it builds,
and runs as root for SQLite. For SQLite it rewrites `archappl_sqlite.sql`
with `CREATE ... IF NOT EXISTS` and loads it with `sqlite3` as the
service account, so a second run is harmless. The steps above are the
manual equivalent, with one difference for MariaDB: the deployment path
creates the database with `CHARACTER SET utf8mb4` and `IF NOT EXISTS`,
and rewrites the schema to `CREATE TABLE IF NOT EXISTS` with
`DEFAULT CHARSET=utf8mb4`.

## Checking the schema

After loading the schema, the four tables must exist. For MariaDB:

```bash
mysql -u archappl -p archappl -e "SHOW TABLES"
```

For SQLite:

```bash
sqlite3 /arch/config/archappl.sqlite ".tables"
```

On the deployment path, `make sql.show` in the epicsarchiverap-env
checkout lists the tables of the chosen backend.

Without the schema the appliance still starts, but writing a PV's
configuration fails, and the PVs are not archived again after a
restart.
