# expcomponents-persistent-object

This component allows you to store an arbitrary data structures to a fixed database table. The component provides all the functionality needed to fetch, list, delete etc these datastructures.

This is the Exponential Components fork of [zetacomponents/PersistentObject](https://github.com/zetacomponents/PersistentObject),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components PersistentObject component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-persistent-object` and replaces `zetacomponents/persistent-object`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-persistent-object
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

The component runs on PHP 8.6. What was checked:

- The test suite (539 tests) on PHP 8.6 and 8.5 with `error_reporting=-1`
  and PHPUnit's `convertDeprecationsToExceptions`, so that any deprecation
  raised by the component fails the run.
- `php -l` of every file in `src/` and `tests/` on PHP 7.4 (the oldest
  version the suite runs on), 8.0 and 8.6.
- The workflow in `.github/workflows` runs the suite on PHP 7.4 to 8.6
  (on SQLite). It also runs the suite against MySQL 8.4, MariaDB LTS and
  PostgreSQL 18, started as service containers, on PHP 8.0 and 8.6.

To run the suite against another database, set `ZETA_TESTSUITE_DSN` to its
DSN (for example `mysql://user:password@127.0.0.1/test` or
`pgsql://user:password@127.0.0.1/test`). Without it the suite uses an
in-memory SQLite database.

The repository configures no static analysis (PHPStan, PHPCompatibility).

What changed for 8.6:

- The identity map stored relation sets with
  `SplObjectStorage::attach()`, which PHP 8.5 deprecates. It now uses
  `SplObjectStorage::offsetSet()`, which exists on every supported PHP
  version and does the same. With deprecations treated as errors this was
  the cause of 55 failing tests of the identity session decorator on 8.5
  and 8.6.

No other deprecated construct (non-canonical casts, the backtick operator,
`__sleep()`/`__wakeup()`, implicitly nullable parameters, dynamic
properties) is used in `src/`.

PHP 8.5 and 8.6 changes relevant to this component:

- `SplObjectStorage::attach()`, `detach()` and `contains()` are
  deprecated since 8.5; the component now uses only the `ArrayAccess`
  methods (`offsetSet()`, `offsetUnset()`, `offsetExists()`).
- The component builds on PDO through `se7enxweb/expcomponents-database`;
  its PDO notes apply here too.

Where problems could still come up:

- Oracle is not covered. The tests create their tables with the
  Database Schema writer (`zetacomponents/database-schema`, not part of the
  fork), whose Oracle writer reads a result column as `count` while Oracle
  returns `COUNT`; nearly every database test fails in its setup on Oracle
  before Persistent Object code runs. MSSQL is not covered either.
- Database server versions other than the ones the workflow runs.
- Persistent objects of your own that set undeclared properties get the
  dynamic property deprecation from your classes, not from the component.
- Code paths without tests and the dependencies
  `se7enxweb/expcomponents-base` and `se7enxweb/expcomponents-database`.

To find them in your own installation, run with all errors shown, including
deprecations (`error_reporting=E_ALL`, `display_errors=1` or a log you
read), and run the component's tests on your PHP version:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

Report problems as an issue on
[se7enxweb/expcomponents-persistent-object](https://github.com/se7enxweb/expcomponents-persistent-object/issues), with the
PHP version, the message and the code that triggers it.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
