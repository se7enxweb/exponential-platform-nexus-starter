# expcomponents-webdav

This component allows you to set up and run your own WebDAV (RFC 2518) server, to enable online content editing for the users of your system through the WebDAV HTTP extension.

This is the Exponential Components fork of [zetacomponents/Webdav](https://github.com/zetacomponents/Webdav),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components Webdav component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-webdav` and replaces `zetacomponents/webdav`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-webdav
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

- `ezcWebdavMemoryBackend` passed null to `strlen()` for a resource created
  without content (deprecated since PHP 8.1), and the transport did the same for the
  Content-Length of a HEAD response; both cast the content to a string first.
- The lock plugin's COPY and MOVE handlers created the property `lockDiscoveryProp`
  dynamically (deprecated since PHP 8.2); it is declared now.
- The tests no longer raise deprecations: test properties are declared,
  `ReflectionProperty::setAccessible()` (a no-op since 8.1, deprecated since 8.5) is
  called only before PHP 8.1, `E_STRICT` (deprecated since 8.4) is dropped from
  `error_reporting()` calls, an implicitly nullable parameter is marked `?`, and the
  helper scripts in `tests/scripts` use `spl_autoload_register()` instead of
  `__autoload()`.

### PHP 8.6 changes relevant to this component

- `ReflectionProperty::setAccessible()` and `E_STRICT` are deprecated (8.5 and 8.4);
  both were used only in the tests.
- Passing null to non-nullable internal parameters is deprecated since 8.1 and
  stays so in 8.6.

- The file backend's six permission tests (`testLockDirNotWritable`,
  `testResourceDeleteFailure` and others) skip when the suite runs as root, with
  the message "Running as root: file permissions are not enforced for root.",
  because root can read and write the files they make inaccessible. Run as an
  ordinary user, as in CI, they run and pass.

### Where problems could still come up

- Code paths the tests do not reach, including deprecated functions kept behind a
  PHP version check and properties set dynamically by calling code.
- Real WebDAV clients and HTTP servers (SAPI, header handling, large uploads) are
  covered only through recorded client sessions, not live.
- DOM/libxml versions and file system behaviour (locking, permissions) differ by
  platform.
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

Report problems at https://github.com/se7enxweb/expcomponents-webdav/issues with the PHP
version, the platform and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
