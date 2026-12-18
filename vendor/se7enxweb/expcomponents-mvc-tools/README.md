# expcomponents-mvc-tools

The MvcTools component provides functionality for request parsing, routing, dispatching, views and response writing. With the tools in this component you can very easily build an MVC framework.

This is the Exponential Components fork of [zetacomponents/MvcTools](https://github.com/zetacomponents/MvcTools),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components MvcTools component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-mvc-tools` and replaces `zetacomponents/mvc-tools`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-mvc-tools
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

The component runs on PHP 8.6 without deprecations from its own code.

### What was checked

- The test suite ran on PHP 8.6 with `error_reporting=-1`, `display_errors=1` and
  PHPUnit's `convertDeprecationsToExceptions="true"`, so any deprecation, notice or
  warning raised by the component fails the test that triggered it. The same run on
  PHP 8.5 gave the same result.
- Every file in `src/` and `tests/` passed `php -l` on PHP 7.4 (the oldest version
  the CI covers), 8.0 and 8.6.
- `src/` was searched for the constructs PHP 8.5 deprecated and 8.6 keeps
  deprecated: the backtick operator, the non-canonical casts `(boolean)`,
  `(integer)`, `(double)` and `(binary)`, `__sleep()`/`__wakeup()`, `case` labels
  ending in a semicolon, and the no-op resource closers (`curl_close()`,
  `xml_parser_free()`, `finfo_close()`, `imagedestroy()`).
- The repository configures no static analysis (PHPStan or PHPCompatibility).

### What changed

Nothing in the component needed changing: the suite and the lint were clean on PHP 8.6 as they were.

### PHP 8.6 changes relevant to this component

- The component reads `$_SERVER`, request headers and bodies and builds responses;
  PHP 8.5 and 8.6 did not change the functions it uses for that.
- Dynamic properties, implicitly nullable parameters and null passed to non-nullable
  internal parameters do not occur in the tested paths.

### Where problems could still come up

- Code paths the tests do not reach, including deprecated functions kept behind a
  PHP version check and properties set dynamically by calling code.
- Request parsing under a real SAPI (FPM, Apache, CLI server) is tested only with
  prepared `$_SERVER` arrays.
- View handlers that call other components (templates, JSON, PHP views) depend on
  those components and their versions.
- Tests marked skipped (they need optional extensions or components) do not cover
  their code paths.
- Third-party dependencies, including `se7enxweb/expcomponents-base`, are checked
  in their own repositories.

### Detecting problems

Run with all errors shown (`error_reporting=E_ALL`, `display_errors=1` or a log that
records deprecations), and run the component's tests on the PHP version in use:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

### Reporting issues

Report problems at https://github.com/se7enxweb/expcomponents-mvc-tools/issues with the PHP
version, the platform and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
