# expcomponents-console-tools

A set of classes to do different actions with the console (also called shell). It can render a progress bar, tables and a status bar and contains a class for parsing command line options.

This is the Exponential Components fork of [zetacomponents/ConsoleTools](https://github.com/zetacomponents/ConsoleTools),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components ConsoleTools component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-console-tools` and replaces `zetacomponents/console-tools`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-console-tools
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

Release 1.7.7 is tested on PHP 8.6.

### Why it runs on PHP 8.6

The test suite (789 tests) passes on PHP 8.6 and on PHP 8.5 with error reporting at
`-1` and every deprecation, notice and warning turned into a test error. Every file in
`src/` and `tests/` passes `php -l` on PHP 7.4, 8.0 and 8.6. The repository has no static
analysis configuration, so none was run.

### What changed

Nothing in `src/` needed to change: the run raised no deprecation from the component's
code. Only the CI matrices gained PHP 8.6.

### PHP 8.6 changes that matter here

The component detects a terminal with `stream_isatty()`, measures and cuts text with
the `iconv` functions, reads dialog input from `STDIN` and writes to `STDOUT` and
`STDERR`. It uses neither the backtick operator, the non-canonical casts
(`(boolean)`, `(integer)`, `(double)`, `(binary)`), `__sleep()`/`__wakeup()`, nor null as
an array offset, which are the PHP 8.5 and 8.6 deprecations most likely to affect it.

### Where problems could still come up

- Terminal detection and colour output depend on the operating system and terminal; the
  tests run without a terminal on Linux only. Windows consoles are not tested.
- Text width and wrapping depend on the `iconv` extension and its character set
  support, which can differ between PHP builds and platforms.
- Interactive dialogs read from `STDIN` and have little automatic test coverage.
- The `se7enxweb/expcomponents-base` dependency is tested in its own repository.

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

Open an issue at https://github.com/se7enxweb/expcomponents-console-tools/issues with the PHP version
(`php -v`), the operating system, the loaded extensions (`php -m`) and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
