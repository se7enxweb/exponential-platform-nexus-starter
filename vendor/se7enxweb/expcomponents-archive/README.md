# expcomponents-archive

Create, modify and extract archive files: Tar (ustar, v7, pax and GNU) and Zip.

This is the Exponential Components fork of [zetacomponents/Archive](https://github.com/zetacomponents/Archive)
by 7x (se7en.x), kept for Exponential and anyone else who still uses the Zeta Components
Archive component on current PHP versions. All credit for the component goes to the
Zeta Components authors listed in `composer.json` and `CREDITS`; the upstream copyright
and the Apache License 2.0 (`LICENSE.txt`) are unchanged.

## What is different from upstream

- Runs on PHP 7.4 to 8.6 without deprecation notices (see `ChangeLog`).
- The package is `se7enxweb/expcomponents-archive` and replaces `zetacomponents/archive`,
  so a project that requires the upstream package gets this one in its place.
- The class names (`ezcArchive*`) and the API are unchanged.

## Installation

```bash
composer require se7enxweb/expcomponents-archive
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6, and any
deprecation fails it. Some tests call the `tar`, `gzip` and `bzip2` executables and
compare archives byte for byte with the output of GNU tar 1.34; GNU tar 1.35 leaves the
device number fields of regular files empty, so those tests fail with it.

Known limitations of the component are listed in `README`.

## PHP 8.6 compatibility

Release 1.5.6 is tested on PHP 8.6.

### Why it runs on PHP 8.6

The test suite (366 tests) passes on PHP 8.6 and on PHP 8.5; the repository's
`phpunit.xml.dist` already turns every deprecation into a test error, and the run used
error reporting at `-1`. Every file in `src/` and `tests/` passes `php -l` on PHP 7.4, 8.0
and 8.6. The repository has no static analysis configuration, so none was run.

### What changed

Nothing in `src/` needed to change: the run raised no deprecation from the component's
code. Only the CI matrix gained PHP 8.6.

### PHP 8.6 changes that matter here

The component reads and writes tar, gzip, bzip2 and ZIP archives through PHP streams
(`compress.zlib://`, `compress.bzip2://`) and the `zlib` functions, and uses `posix`
functions for owners and groups. It uses neither the backtick operator, the non-canonical
casts, `__sleep()`/`__wakeup()`, nor null as an array offset.

### Where problems could still come up

- The `zlib`, `bz2` and `posix` extensions are optional; without them the matching
  formats or owner information are unavailable, and their PHP 8.6 builds can differ.
- Some tests compare archives with the output of the `tar`, `gzip` and `bzip2` executables
  and depend on their versions (see Tests above).
- Windows paths and permissions are handled in separate code paths that are not tested.
- Tests that change file permissions behave differently when run as root.

### Finding a problem yourself

Run your application with every error reported and deprecations shown, for example
`error_reporting=E_ALL` and `display_errors=1` (or `log_errors=1`) in `php.ini`, then
watch for `Deprecated:` and `Warning:` lines coming from `src/`. To run the package's
own tests on your PHP version:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

### Reporting a problem

Open an issue at https://github.com/se7enxweb/expcomponents-archive/issues with the PHP version
(`php -v`), the operating system, the loaded extensions (`php -m`) and the full message.
