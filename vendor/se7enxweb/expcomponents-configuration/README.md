# expcomponents-configuration

A component that allows you to use configuration files in different formats. The formats include the standard .ini file, and an array based format.

This is the Exponential Components fork of [zetacomponents/Configuration](https://github.com/zetacomponents/Configuration),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components Configuration component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-configuration` and replaces `zetacomponents/configuration`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-configuration
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

The component runs on PHP 8.6 and is tested on PHP 7.4 to 8.6.

### Why it runs on PHP 8.6

- The test suite was run on PHP 8.6 and on PHP 8.5 with `error_reporting=-1`
  and PHPUnit set to turn every deprecation, notice and warning into an error
  (`convertDeprecationsToExceptions`, `convertNoticesToExceptions`,
  `convertWarningsToExceptions`). No deprecation comes from the component's code.
- Every file in `src/` and `tests/` passes `php -l` on PHP 7.4, 8.0 and 8.6.
- The code was searched for the language changes of PHP 8.5 and 8.6 (see below).
- The repository configures no static analysis, so none was run.

### What changed

- `ezcConfigurationFileWriter::__construct()` declares `?ezcConfiguration $config = null`
  (an implicitly nullable parameter, deprecated since PHP 8.4).
- `ezcConfigurationIniParser` marks `current()`, `key()`, `next()`, `rewind()`
  and `valid()` with `#[ReturnTypeWillChange]`.

Both changes run on PHP 7.1 and later: the attribute is a comment before PHP 8.0.

### PHP 8.6 changes that matter here

- Implicitly nullable parameters (`Type $x = null`) and optional parameters
  before required ones are deprecated since PHP 8.4 and stay so in 8.6.
- Internal interface methods (`Iterator`, `ArrayAccess`, `Countable`,
  `IteratorAggregate`) without a return type raise a deprecation unless they
  carry `#[ReturnTypeWillChange]`.
- Dynamic properties are deprecated since PHP 8.2.
- The PHP 8.5 deprecations (backtick operator, non-canonical casts such as
  `(integer)` or `(boolean)`, `__sleep`/`__wakeup`, `null` as an array offset,
  `case` ending in a semicolon, no-op `*_close()`/`*_free()` calls) do not
  occur in the component.

### Where problems could still come up

- Code paths without tests: a deprecation is only seen when the line runs.
- Classes you derive from the component's classes: a subclass that adds
  properties at run time, or overrides an interface method without
  `#[ReturnTypeWillChange]` or a return type, raises its own deprecation.
- Behaviour of PHP extensions (file system functions and `var_export`) can differ between builds and platforms.
- File system tests depend on the user running them: run as root, the tests
  that expect an unreadable or unwritable file fail, on every PHP version.
- Third-party packages your project installs next to this one.

### How to find them

Run with all errors shown, for example `error_reporting = E_ALL` and
`display_errors = On` (or a log you read), and run the component's tests on
your PHP version:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

To make deprecations fail the run, copy `phpunit.xml.dist` and add
`convertDeprecationsToExceptions="true"` to its `<phpunit>` element.

### Reporting issues

Please open an issue at https://github.com/se7enxweb/expcomponents-configuration/issues with the PHP
version, the message and the steps that lead to it.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
