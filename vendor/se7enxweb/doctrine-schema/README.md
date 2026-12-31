<!-- 7x fork section -->
# se7enxweb/doctrine-schema

**7x fork of [ibexa/doctrine-schema](https://github.com/ibexa/doctrine-schema) for the Exponential Platform DXP 5.x line**, maintained by
[7x](https://se7enx.com).

- Composer package `se7enxweb/doctrine-schema`. It replaces `ibexa/doctrine-schema`, so every package that requires the upstream name installs
  this fork instead.
- It requires 7x packages (`se7enxweb/*`) only, never the upstream `ibexa/*` names.
- Symfony comes from [7x Synergy](https://github.com/se7enxweb/synergy) `~7.4.29`, the 7x continuation of Symfony.
- PHP >=8.3 <8.8.
- Versions continue upstream's numbering with a fourth position: upstream 5.0.11 is followed by 5.0.11.1,
  5.0.11.2 and so on, so a 7x release always sorts above the upstream release it replaces.

```bash
composer require se7enxweb/doctrine-schema:^5.0.11.1
```

Issues and pull requests: https://github.com/se7enxweb/doctrine-schema. The upstream README follows unchanged.

---
<!-- /7x fork section -->

# Doctrine Schema Bundle

This Symfony Bundle provides basic abstraction layer for cross-DBMS schema import.

It introduces custom Yaml format for schema definition and provides autowired APIs.

## Schema Builder

Provided by APIs defined on the `\Ibexa\Contracts\DoctrineSchema\SchemaImporterInterface` interface,
imports given Yaml source string or Yaml file into `\Doctrine\DBAL\Schema` object.

## Schema Exporter

Provided by APIs defined on the `\Ibexa\Contracts\DoctrineSchema\SchemaExporterInterface` interface,
exports given `\Doctrine\DBAL\Schema` object to the custom Yaml format.

## SchemaBuilder

Provided by APIs defined on the `\Ibexa\Contracts\DoctrineSchema\Builder\SchemaBuilderInterface`
interface, is an extensibility point to be used by Symfony-based projects.

The `SchemaBuilder` is event-driven. To hook into the process of building schema, a custom `EventSubscriber` is required, e.g.

```php
use Ibexa\Contracts\DoctrineSchema\Event\SchemaBuilderEvent;
use Ibexa\Contracts\DoctrineSchema\SchemaBuilderEvents;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class BuildSchemaSubscriber implements EventSubscriberInterface
{
    private string $schemaFilePath;

    public function __construct(string $schemaFilePath)
    {
        $this->schemaFilePath = $schemaFilePath;
    }

    /**
     * @return string[]
     */
    public static function getSubscribedEvents(): array
    {
        return [
            SchemaBuilderEvents::BUILD_SCHEMA => ['onBuildSchema', 200],
        ];
    }

    public function onBuildSchema(SchemaBuilderEvent $event): void
    {
        $event
            ->getSchemaBuilder()
            ->importSchemaFromFile($this->schemaFilePath);
    }
}
```

Schema provided in this way can be imported into Schema object by e.g.:

```php
    public function __construct(SchemaBuilder $schemaBuilder)
    {
        $this->schemaBuilder = $schemaBuilder;
    }

    public function importSchema(): void
    {
        $schema = $this->schemaBuilder->buildSchema();
        // ...
    }
```

## Tables on MySQL and MariaDB

New tables are created with the character set `utf8mb4`, which knows all characters, and the collation
`utf8mb4_unicode_520_ci`. A project can choose its own options, which then replace all of these:

```yaml
ibexa_doctrine_schema:
    tables:
        options:
            charset: utf8mb4
            collation: utf8mb4_unicode_ci
```

Tables that exist already stay as they are, and no migration is proposed for them.

## SQLite with several people saving at the same time

A connection to a SQLite file gets a driver of this package. Nothing has to be configured, and connections to MySQL,
MariaDB and PostgreSQL are not touched.

**Why.** SQLite allows one writer at a time. With Doctrine's own driver a transaction asks for the write lock only at
its first write. When another process has written in the meantime, SQLite refuses that write at once with
"database is locked", and the save is lost, however long the busy timeout is.

**What the driver does**

- The outermost transaction starts with `BEGIN IMMEDIATE`: it waits for its turn at the start, before anything is read.
  The driver sends it together with the first statement of the transaction. A transaction that has not done anything yet
  holds up nobody, and one that ends without a statement never reaches the database. The error after the waiting time
  therefore comes from the first statement, not from `beginTransaction()`.
- The writers of one server stand in a queue, by two small files beside the database (`<database>.writer-lock` and
  `<database>.writer-queue`). Exponential uses the same two files, so both can work on one database. A process that dies
  leaves the queue by itself. SQLite's own locks still decide; the files only keep the order.
- When the waiting time is over, the error is a `LockWaitTimeoutException`, and nothing of the transaction was written.
- A `COMMIT` that fails gives the write lock back.
- A database on a local disk is changed to WAL mode once, so that readers and the writer do not block each other. On a
  network or FUSE file system, and wherever the kind of disk is not known, the mode is left alone.

**Settings**, with their defaults:

```yaml
ibexa_doctrine_schema:
    sqlite:
        enabled: true             # false: Doctrine's own driver
        wal: auto                 # auto: on local disks; on: everywhere; off: never change the mode
        lock_directory: ''        # absolute path; empty: beside the database
        foreign_keys: false       # true: SQLite checks the foreign keys of the tables
        transaction_wait: 25      # seconds the start of a transaction waits, in a web request
        cli_transaction_wait: 300 # the same on the command line
        statement_wait: 5000      # milliseconds a single statement waits, in a web request
        cli_statement_wait: 30000 # the same on the command line
```

**Switching it off.** `enabled: false`, or the environment variable `EXP_SQLITE_DRIVER=off`, gives Doctrine's own driver
back, exactly as before. A database that is in WAL mode stays in it; `PRAGMA journal_mode = DELETE` changes it back while
nobody else uses the database.

**How it gets there.** The package decorates the connection factory of DoctrineBundle and puts its driver in the place of
Doctrine's own. It is not one of the driver middlewares, for two reasons:

- It is always the innermost, below all middlewares. Those for logging, profiling and tests see what it does, for example
  a transaction that could not start. Among middlewares, the place would depend on the priorities of a project.
- The factory knows the whole connection. One to another database, one in memory, one with a driver of the project's own
  and one without autocommit stay exactly as they were. Without autocommit Doctrine has a transaction open all the time,
  so every process would keep the others waiting.

The connection keeps its class, Doctrine's own or that of the project (`wrapper_class`).

**Good to know**

- In WAL mode the files `<database>-wal` and `<database>-shm` belong to the database. Make a backup with
  `sqlite3 <database> ".backup <copy>"`, not by copying the one file. Before a database file is replaced, stop the site
  and move away the old `-wal` and `-shm` files as well.
- Every user that opens the database needs write access to its directory, also for the lock files.
- When Exponential uses the same database and its setting `SQLiteLockDirectory` names a directory, set `lock_directory`
  to the same directory as an absolute path.
- An Exponential before 6.0.15 does not wait for other writers at all: while the Platform saves, a save there can end with
  an error. Nothing is lost silently, and the Platform itself is not affected. Later versions stand in the same queue.
- Two connections of one process cannot both write: one waits for the other, which cannot go on. The driver reports that
  at once instead of waiting.
- From its first statement on, even one that only reads, a transaction holds up all other writers until it ends. Keep
  slow work, for example a call to another server or a question to the user, outside.

### Lock files of another user

New lock files get the rights of the database, and its owner and group when root creates them. A file that exists
already is never changed. When a process cannot open one, for example because an Exponential command created it as root,
PHP's error log says so once per process: "the lock file ... cannot be opened". Saves still work, but this process does
not wait in the queue. Give the files the owner and the rights of the database:

```sh
chown --reference=<database> <database>.writer-lock <database>.writer-queue
chmod --reference=<database> <database>.writer-lock <database>.writer-queue
```

Do not delete them while the site is in use: writers that have the old file open would then stand in another queue.

### Foreign keys

SQLite checks foreign keys only when a connection asks for it. With `foreign_keys: true` the Platform's connections do,
so a row that refers to nothing is refused, and `ON DELETE CASCADE` deletes what belongs to a deleted row. It is off by
default, because an existing database may hold rows that break its own keys. This command lists them; it must print
nothing before you switch the check on:

```sh
sqlite3 <database> "PRAGMA foreign_key_check"
```

The setting is not kept in the file. Exponential on the same database goes on as before: it neither checks the keys nor
deletes such rows. Switch the check off while a migration changes tables: Doctrine rebuilds a changed table, and SQLite
then deletes the rows that refer to it.

## SQLite databases with a full-text index

Doctrine cannot read a table with a column that has no type, and the tables of a full-text index have such columns. The
database of an Exponential installation has one, for its audit log. The package therefore leaves virtual tables, the
tables with their content and SQLite's own tables out of the schema Doctrine reads. Migrations and `doctrine:schema:*`
work, and no comparison writes a statement that drops these tables. It does so for every SQLite connection that uses the
schema manager factory of DoctrineBundle, also with `enabled: false` above. A connection with a `schema_manager_factory`
of the project's own is not touched.

## What an export from Oracle or SQL Server cannot tell

These databases have no type of their own for everything a schema file can say. The tables made of the exported file are
the same as those in the database.

- A text of exactly 840 characters on SQL Server, or of exactly 3,000 bytes on Oracle, is exported as `text`. That is how
  the long texts of an index are made there. Give a column of your own another length.
- A foreign key has no `onUpdate`, and on Oracle a second index on the same columns is missing: neither is created.
- On Oracle, the ids that Exponential fills with a trigger and a sequence are exported without `autoincrement`.

## Which connections use the drivers for Oracle and SQL Server

Those of the Platform: the connections of `ibexa.repositories`, for the content and for the legacy search engine, and the
one of the file cluster. Another connection of the project to such a database keeps the driver of Doctrine, and nothing
changes for it.

## Oracle

The driver for Oracle Database is **in preparation**: its own tests run on Oracle 18c XE and Oracle 23ai Free, the
Platform as a whole is not released for it yet. It is made for Oracle 19c and newer and uses the PHP extension `oci8`.

The address names the service, not the SID:

```
DATABASE_URL=oci8://user:password@host:1521/SERVICE
```

### Not tested on Oracle yet

- The Platform's core with its database drivers released.
- Oracle 19c and 21c themselves. The tests run on the version before and on a newer one.
- Autonomous Database, Real Application Clusters and Data Guard.

### Empty texts

Oracle has no empty text, it saves one as `NULL`. The driver gives comparisons with a value the meaning they have on the
other databases, and returns an empty text for a text column without a value. What remains different:

- **`NULL` in a text column is returned as an empty text.** Code that asks for `null` (`=== null`, `??`) takes another
  way than on other databases. Compare with an empty text as well.
- **Two columns are compared as Oracle does it.** Rows without a text in both are neither equal nor different, in a
  `JOIN` for example. Write `(a.x = b.x OR (a.x IS NULL AND b.x IS NULL))`.
- **`NOT a = ?` without parentheses and comparisons in a `SET ... = CASE WHEN ...`** are not changed. Write `a <> ?` or
  `NOT (a = ?)`.
- **A text that is a number is compared as a number**, since Doctrine binds an id without a type as a text.
  `code <> '5'` leaves out rows with an empty `code`. Add `OR code IS NULL` if they are wanted.

### Dropping tables

A table is dropped with `PURGE`, since its counter would live on in the recycle bin of Oracle. `FLASHBACK TABLE` cannot
bring it back. As with Doctrine, Oracle refuses to drop a table while a foreign key points to it. Only the installer of
the Platform, which replaces the tables of an earlier installation, uses
`OracleDbPlatform::getDropTableForReinstallationSQL()` with `CASCADE CONSTRAINTS PURGE`.

`OracleCapabilities::getForeignKeyChecksSql(true)` switches on every foreign key of the user, also one that was switched
off on purpose before.

### Texts longer than 4,000 bytes

Such a text is saved and read like any other. Oracle cannot compare it in `DISTINCT`, `GROUP BY` and `UNION`, it answers
such a statement with an error.

## SQL Server

The driver for Microsoft SQL Server is **in preparation**: its own tests run on SQL Server 2022, the Platform as a whole
is not released for it yet. It uses the PHP extension `sqlsrv` and Microsoft's ODBC driver.

### Not tested on SQL Server yet

- The Platform's core with its database drivers released.
- Any version of SQL Server other than 2022.
- Azure SQL Database and Azure SQL Managed Instance.

### An INSERT with OUTPUT

SQL Server refuses such a statement when it gives `NULL` for the id. Leave the column of the id out instead.

### Indexed texts take at most 840 characters

SQL Server cannot index a text without a length, and an index entry takes at most 1,700 bytes. A text that is part of an
index is therefore an `NVARCHAR(840)`; every other text has no such limit. These fields are concerned:

| Field | What it holds |
|---|---|
| `ibexa_url.url` | the address of an external link |
| `ibexa_url_alias_ml.text`, `ibexa_url_alias_ml.action` | one part of the address of a page, and where it leads |
| `ibexa_url_alias.source_url`, `ibexa_url_alias.destination_url` | addresses of the older table of aliases |
| `ibexa_content_tree.path_identification_string`, `ibexa_content_trash.path_identification_string` | the path of a page as a text, with the names of all pages above it |
| `ibexa_image_file.filepath` | the path of an image |
| `ibexa_dfs_file.name`, `ibexa_dfs_file.name_trunk` | the path of a file, when files are kept in the database |

In a database shared with Exponential the tables have its names, and Exponential's own tables have the same limit.

A longer text is refused with an error, and nothing of that statement is saved. It is never cut. Check these fields
before you move an existing database to SQL Server, most of all links to external pages. On MySQL:

```sql
SELECT id, CHAR_LENGTH(url) FROM ibexa_url WHERE CHAR_LENGTH(url) > 840;
```

Characters outside of the basic plane of Unicode, such as emojis, count as two.

### Connection pooling

With pooling, a connection that PHP has closed stays open and is given to the next one who connects in the same process.
On Linux it is not the project that decides about this: it is on with `Pooling = Yes` in the section `[ODBC]` of
`odbcinst.ini`, and also when the PHP extension `pdo_odbc` is loaded, whatever `odbcinst.ini` says.

The driver is made to work with and without it. On every connect it takes back a transaction that was left open and
resets the language, the isolation level, the database and other `SET` options to what they were. A forked process never
gets a connection of its parent out of the pool. The options `Language`, `TransactionIsolation` and `QuotedId` of the
project are kept. This costs a few milliseconds per connection.

What a script leaves behind apart from that stays until the connection is really closed: temporary tables, locks taken
with `sp_getapplock` for the session, and `IDENTITY_INSERT` after a fatal error. The locks of a transaction opened with
`BEGIN TRANSACTION` in SQL stay until the next connect. A project that needs any of this to end with the script should
switch pooling off, with `pdo_odbc.connection_pooling = off` in `php.ini` and `Pooling = No` in `odbcinst.ini`.

A program that forks has to close its connections before that, with and without pooling. The driver refuses to use a
connection in a process that did not open it, but it cannot keep it from being closed: when a child process ends, PHP
closes everything it inherited, and the connection of the parent is broken.

## Lost connections, deadlocks and slow statements

Three helpers for a connection to any database. All of them are off by default: without the settings below, nothing
changes, no statement is added and none is repeated.

| Setting | Default | Recommended | What it does |
|---|---|---|---|
| `reconnect` | `false` | `true`, after reading the risk below | Opens a lost connection again and repeats the `SELECT` that failed, once. A connection without a statement for 5 seconds is checked with `SELECT 1` before the next one. |
| `deadlock_retries` | `0` | `3` | How often a single statement is sent again after the database chose it as the victim of a deadlock. The database has taken it back completely, so it is never applied twice. |
| `deadlock_retry_wait` | `50` | `50` | Milliseconds between two tries. |
| `slow_query_threshold` | `0` | `1000` while looking for slow statements | Logs statements that take this many milliseconds or more, to the channel `doctrine`. Bound values are left out; texts, numbers and comments in the SQL are replaced. `0` logs none. |

To switch them on:

```yaml
ibexa_doctrine_schema:
    connection:
        reconnect: true
        deadlock_retries: 3
        deadlock_retry_wait: 50
        slow_query_threshold: 1000
```

**What is never repeated**

- A text with several statements, or one that may have several. MySQL and SQL Server save each of them on its own, so the
  first ones would run twice.
- Anything inside a transaction, also one opened with `BEGIN`, `SET autocommit = 0` or
  `SET IMPLICIT_TRANSACTIONS ON`. The database has taken back what came before, so the error goes to the caller.
- A write after a lost connection. Nobody can know whether it arrived, so the error goes to the caller.

**The risk of `reconnect`.** The new connection starts empty. What the project had set on the old one is gone: session
variables and other `SET` commands, temporary tables, and locks taken with `GET_LOCK` or `pg_advisory_lock`. The next
statement runs without them, and only a notice in the log says that the connection was opened again. Leave `reconnect`
off when the project relies on any of these outside a transaction.

## COPYRIGHT
Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.

Copyright (C) 1999-2025 Ibexa AS (formerly eZ Systems AS). All rights reserved.

## LICENSE
This source code is available separately under the following licenses:

A - Ibexa Business Use License Agreement (Ibexa BUL),
version 2.4 or later versions (as license terms may be updated from time to time)
Ibexa BUL is granted by having a valid Ibexa DXP (formerly eZ Platform Enterprise) subscription,
as described at: https://www.ibexa.co/product
For the full Ibexa BUL license text, please see:
https://www.ibexa.co/software-information/licenses-and-agreements (latest version applies)

AND

B - GNU General Public License, version 2
Grants an copyleft open source license with ABSOLUTELY NO WARRANTY. For the full GPL license text, please see:
https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
