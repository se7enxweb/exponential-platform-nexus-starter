# expcomponents-database

A lightweight database layer on top of PHP's PDO that allows you to utilize a database without having to take care of differences in SQL dialects.

This is the Exponential Components fork of [zetacomponents/Database](https://github.com/zetacomponents/Database),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components Database component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-database` and replaces `zetacomponents/database`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-database
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

The component runs on PHP 8.6. What was checked:

- The test suite (339 tests) on PHP 8.6 and 8.5 with `error_reporting=-1`
  and PHPUnit's `convertDeprecationsToExceptions`, so that any deprecation
  raised by the component fails the run.
- `php -l` of every file in `src/` and `tests/` on PHP 7.4 (the oldest
  version the suite runs on), 8.0 and 8.6.
- The workflow in `.github/workflows` runs the suite on PHP 7.4 to 8.6
  (on SQLite). It also runs the suite against MySQL 8.4, MariaDB LTS,
  PostgreSQL 18 and Oracle Database 23 Free, started as service containers,
  on PHP 8.0 and 8.6.

To run the suite against another database, set `ZETA_TESTSUITE_DSN` to its
DSN (for example `mysql://user:password@127.0.0.1/test` or
`pgsql://user:password@127.0.0.1/test`). Without it the suite uses an
in-memory SQLite database. For Oracle the database part of the DSN is a net
service name (`oracle://user:password@/NAME`, with `NAME` in `tnsnames.ora`).

The repository configures no static analysis (PHPStan, PHPCompatibility).

What changed for 8.6:

Nothing in the component needed to change. The SQLite handler registers
its helper SQL functions with `PDO::sqliteCreateFunction()`, which PHP 8.5
deprecates in favour of `Pdo\Sqlite::createFunction()`. The handler extends
`PDO` itself and cannot become a `Pdo\Sqlite` without changing the class
hierarchy, so it keeps the old method and masks `E_DEPRECATED` for exactly
those calls, as it already did before 8.6. No other deprecated construct
(non-canonical casts, the backtick operator, `__sleep()`/`__wakeup()`,
implicitly nullable parameters, driver-specific `PDO::*_ATTR_*` constants,
dynamic properties) is used in `src/`.

PHP 8.5 and 8.6 changes relevant to this component:

- PDO driver methods and constants: the PHP 8.4 driver subclasses
  (`Pdo\Sqlite`, `Pdo\Mysql`, `Pdo\Pgsql`) are the long-term API; the
  generic `PDO::sqlite*()` methods are deprecated since 8.5.
- Deprecations introduced in 8.5 and 8.6 (casts, backticks, magic
  serialization methods) do not occur in the component.

Where problems could still come up:

- `PDO::sqliteCreateFunction()` is still called (with deprecations
  masked). If a future PHP removes the method, the SQLite handler will
  fail when it connects; this is the first place to look.
- The MSSQL handler and its SQL dialect classes are linted but not
  executed: `pdo_sqlsrv` is not covered. Oracle is tested on 23 Free only;
  `md5()` needs `STANDARD_HASH()`, so Oracle 12c or later.
- Database server versions other than the ones the workflow runs.
- Code paths without tests and the third-party dependency
  `se7enxweb/expcomponents-base`.

To find them in your own installation, run with all errors shown, including
deprecations (`error_reporting=E_ALL`, `display_errors=1` or a log you
read), and run the component's tests on your PHP version:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

Report problems as an issue on
[se7enxweb/expcomponents-database](https://github.com/se7enxweb/expcomponents-database/issues), with the
PHP version, the message and the code that triggers it.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
