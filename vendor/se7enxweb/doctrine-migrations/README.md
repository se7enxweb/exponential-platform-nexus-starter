# Platform migrations for Exponential Platform

Exponential Platform packages change their database tables from release to release. This Symfony bundle runs those
changes. Every change is a PHP class written for [Doctrine Migrations](https://www.doctrine-project.org/projects/doctrine-migrations/en/current/index.html),
and a package registers it as a tagged service.

The migrations of the platform and the migrations of your project stay apart:

|  | Platform migrations | Project migrations |
|---|---|---|
| Commands | `ibexa:doctrine:migrations:*` | `doctrine:migrations:*` |
| Found by | the service tag `ibexa.doctrine_migrations.migration` | the directories in `doctrine_migrations.migrations_paths` |
| Recorded in | `ibexa_doctrine_migration_versions` | `doctrine_migration_versions`, or the table you configured |
| Database | the connection of the current repository | the connection of `doctrine_migrations` |

| Line | PHP | Symfony | doctrine/dbal |
|---|---|---|---|
| 6.0 | 8.4 and later | 8 | 4.4 and later |
| 5.0 | 8.3 and later | 7 | 3.9 and later |
| 4.6 | 7.4 and later | 5.4 | 2.13 and 3 |

SQLite, MySQL, MariaDB and PostgreSQL are supported. Oracle (12.2 or newer) and SQL Server are prepared, but not yet
tested with a real database.

## Installation

```bash
composer require se7enxweb/doctrine-migrations
```

Register the bundle next to Doctrine's own migrations bundle, which it needs. The order does not matter.

```php
// config/bundles.php
return [
    // ...
    Doctrine\Bundle\MigrationsBundle\DoctrineMigrationsBundle::class => ['all' => true],
    Ibexa\Bundle\DoctrineMigrations\IbexaDoctrineMigrationsBundle::class => ['all' => true],
];
```

There is nothing to configure. The settings `all_or_nothing` and `transactional` of `doctrine_migrations` count for
platform migrations too. MySQL, MariaDB and Oracle cannot do `all_or_nothing`, and Doctrine refuses it there: give
`migrate` the option `--no-all-or-nothing` on such a site.

A site that has the package but does not register the bundle works as before, without the commands.

## Update the database after an update of the platform

Make a backup of the database first.

```bash
php bin/console ibexa:doctrine:migrations:up-to-date
php bin/console ibexa:doctrine:migrations:migrate --dry-run --write-sql=var/migration-preview.sql
php bin/console ibexa:doctrine:migrations:migrate
```

Repeat the commands with `--siteaccess=<name>` for every further repository. It is safe to run them at any time: a
migration that is recorded as finished does not run again.

### Run the statements by hand

Install a new, empty site with `migrate`. If somebody else runs the statements on your database, hand over one file for each
migration:

```bash
php bin/console ibexa:doctrine:migrations:migrate next --dry-run --write-sql=migration.sql
```

Run the file, and then record the migration that it names in the line `-- Version <class>`. This also creates the record
table if it is missing:

```bash
php bin/console ibexa:doctrine:migrations:version --add '<class>'
```

If the file names no version, the migration has no statements for this database. Run it with
`ibexa:doctrine:migrations:migrate next` instead. Repeat these steps until `ibexa:doctrine:migrations:up-to-date` reports
that nothing is waiting.

Without `next`, one file holds the statements of all waiting migrations. Every migration sees the database as it is while the
file is written, so one that depends on the result of an earlier migration may be missing from it.

### Several servers on one database

Run `migrate` on **one server only**, for example in the deployment step that runs once per release, and let the other
servers wait until it has ended. There is no lock against a second run at the same time:

- If no migration is waiting, any number of servers may run it at once. Nothing happens.
- On PostgreSQL, SQLite and SQL Server the slower run stops with an error and leaves nothing behind.
- On MySQL, MariaDB and Oracle a run may stop with an error, for example "table already exists", with a part of a
  change done.
  Wait until all runs have ended, then run `migrate` once more on one server. If it stops again, continue as below.

### After a stop on MySQL, MariaDB or Oracle

These databases cannot roll back schema changes. A migration that stops there may have made a part of its changes, and it
is not recorded. The command says so and names the migration. Compare the database with the migration:

1. All changes are there: record it with `version --add '<class>'`.
2. Some are there: complete them by hand, then record it in the same way.
3. None are there: remove the cause of the error.

Then run `migrate` again.

## Commands

All of them begin with `ibexa:doctrine:migrations:` and take the options of the Doctrine command they are based on.

| Command | What it does |
|---|---|
| `up-to-date` | Tells whether migrations are waiting. Exit code 0 if not, 1 if so. `--list-migrations` names them, `--fail-on-unregistered` gives exit code 2 for records without a class |
| `status` | Shows a summary |
| `versions` | Lists all migrations with state, date, duration and description |
| `current`, `latest` | Show the current and the latest version |
| `migrate [version]` | Runs waiting migrations, by default all of them; `next` runs one |
| `execute --up <class>`, `execute --down <class>` | Runs or reverts the named migration only |
| `version --add <class>`, `version --delete <class>` | Changes the record without running anything, for example to skip a migration |
| `sync-metadata-storage` | Creates or updates the record table |
| `generate` | Writes an empty platform migration into the migrations directory of the project |
| `diff` | Writes a migration with the difference between the database and the schema the packages define |
| `dump-schema` | Writes a migration that creates the tables the database has now |

A few differences from Doctrine's own commands:

- A dry run changes nothing in the database. It does not create the record table either.
- A migration that finds nothing to do in a dry run is shown as skipped, because the migrations before it have not
  really run. In a real run it counts as finished.
- `--conn` is refused, because platform migrations always use the connection of the current repository.
- `diff` and `dump-schema` leave out the tables that record finished migrations.
- There is no `rollup` command. It removes the record of all finished migrations, and the platform needs that record to
  know what has already run.

## Record of finished migrations

Table `ibexa_doctrine_migration_versions`:

| Column | Type | Content |
|---|---|---|
| `version` | string, 191 characters, primary key | service id of the migration, which is its full class name as a rule |
| `executed_at` | date and time, may be empty | when it ran |
| `execution_time` | integer, may be empty | how long it ran, in milliseconds |

## Moving from an earlier release

Update the package with Composer. Neither `config/bundles.php` nor the database needs a change by hand, and existing
records stay valid.

Releases 4.6.33 and 5.0.11 recorded platform migrations in the table of the project. Such a record
counts as finished. It moves to the table above, with its date and duration, the first time a command changes something,
for example with `migrate`. Commands that only show something, and dry runs, leave it where it is. The records of your own
migrations are not touched. A table name and column names set in `doctrine_migrations.storage` are respected.

## Register a migration

Write a class that extends `AbstractSqlMigration`. `ibexa:doctrine:migrations:generate` creates a start for it; move the
new file into the source of your package.

```php
namespace Acme\Shop\Migration;

use Doctrine\DBAL\Schema\Schema;
use Ibexa\Contracts\DoctrineMigrations\Migrations\AbstractSqlMigration;
use Ibexa\Contracts\DoctrineMigrations\Migrations\IbexaMigrationInterface;
use Ibexa\Contracts\DoctrineMigrations\Migrations\SqlPlatform;

final class CreateOrderTable extends AbstractSqlMigration implements IbexaMigrationInterface
{
    public static function getTargetVersion(): string
    {
        return '6.0.1';
    }

    public static function getCreationDate(): \DateTimeInterface
    {
        return new \DateTimeImmutable('2027-01-15 00:00:00');
    }

    public function up(Schema $schema): void
    {
        $this->abortIfUnsupportedPlatform(SqlPlatform::MYSQL, SqlPlatform::MARIADB, SqlPlatform::POSTGRESQL);

        $this->addSqlFile(__DIR__ . ($this->isPostgreSQL() ? '/sql/postgresql.sql' : '/sql/mysql.sql'));
    }
}
```

Give it the tag. The connection, the logger and the run context are filled in.

```yaml
services:
    Acme\Shop\Migration\CreateOrderTable:
        tags: ['ibexa.doctrine_migrations.migration']
```

Rules to know:

- The service id is the name of the version. Use the class name as id, and rename neither once the migration has been
  released: it would run again.
- Migrations run by target version, then by creation date, then by version. Those without `IbexaMigrationInterface`
  run last. A migration that belongs before one that is already finished still runs.
- In an SQL file, a line with only `-- ibexa:sql-statement-separator` separates two statements. Semicolons do not.
- End CREATE TABLE statements for MySQL and MariaDB with
  ``DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_520_ci` ``. If the site sets another charset or collation in
  `ibexa_doctrine_schema.tables.options`, that part is replaced.
- Use `isMySQL()`, `isMariaDB()`, `isPostgreSQL()`, `isSqlite()`, `isOracle()` and `isSqlServer()` to tell databases
  apart. MariaDB is not MySQL here. A migration that calls `abortIfUnsupportedPlatform()` runs on the named ones only.
- Statements of a file run as they are. Oracle refuses a plain statement that ends with a semicolon, but needs one at
  the end of a PL/SQL block.
- Migrations run in a transaction on PostgreSQL, SQLite and SQL Server. MySQL, MariaDB and Oracle cannot roll back
  schema changes, so a migration that fails there may leave a part of its changes. One that changes only data may
  override `isTransactional()` and return true.
- `isDryRun()` tells whether the current run is a dry run.

## Tests

```bash
composer update
vendor/bin/phpunit
DATABASE_URL='postgresql://user:password@127.0.0.1:5432/test?serverVersion=16' vendor/bin/phpunit
vendor/bin/phpstan analyse
```

The tests delete every table of the database they are given.

## License

Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.

GNU General Public License v2.0 (or any later version), see [LICENSE](LICENSE).
