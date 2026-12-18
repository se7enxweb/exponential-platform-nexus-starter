# expcomponents-image-conversion

A set of classes to apply different filters on images, such as colour changes, resizing and special effects.

This is the Exponential Components fork of [zetacomponents/ImageConversion](https://github.com/zetacomponents/ImageConversion),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components ImageConversion component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-image-conversion` and replaces `zetacomponents/image-conversion`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`, `se7enxweb/expcomponents-image-analysis`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-image-conversion
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

### Why it runs on PHP 8.6

- The test suite was run on PHP 8.6 and 8.5 with `error_reporting=-1` and
  `display_errors=1`, and every deprecation was counted: none comes from this
  package's code.
- Every file under `src/` and `tests/` passes `php -l` on PHP 7.4 (the oldest
  version tested), 8.0 and 8.6.
- The suite also passes on PHP 7.4, so the changes keep the old versions
  working.
- The GitHub Actions workflow runs the suite on PHP 7.4 to 8.6.

### What changed for 8.6

Nothing in the code needed to change. The PHP 8.5 work of 1.5.2 already covers
what PHP 8.6 checks here: `imagedestroy()` is called only before PHP 8.0 (it has
had no effect since and is deprecated in 8.5), and the optional parameters that
take an object are declared nullable (`?Type`). This release adds PHP 8.6 to the
CI matrix and documents the result.

### PHP 8.5 and 8.6 changes relevant to this package

- `imagedestroy()` is deprecated; GD images are objects (`GdImage`) and are
  freed when the last reference goes.
- Implicitly nullable parameter types and `null` used as an array offset are
  deprecated.
- The ImageMagick handler runs `convert` through `proc_open()` with an
  argument list, so the deprecation of the backtick operator does not apply.

### Where problems could still come up

- Code paths behind `PHP_VERSION_ID` checks (the `imagedestroy()` calls) run
  only on PHP 7, so they are tested only there.
- The ImageMagick handler depends on the installed ImageMagick binary. Its
  output and error handling differ between versions: with ImageMagick 6.9.13,
  `ezcImageConversionHandlerShellTest::testLoadCorruptJpegFailure` fails on
  every PHP version (7.4, 8.5 and 8.6 alike) because that build loads the
  damaged JPEG without an error. This is not a PHP 8.6 problem.
- The GD handler depends on the GD build (bundled or system libgd) and the
  libjpeg/libpng/libwebp versions it was compiled with.
- Two tests make a file unreadable or unwritable with `chmod()`; run as root
  they fail because root can still read and write the file. Run the suite as
  an ordinary user.
- Third-party packages (`se7enxweb/expcomponents-base`,
  `se7enxweb/expcomponents-image-analysis`) and the test tools have their own
  PHP 8.6 status; the test tools still print a deprecation from
  `zetacomponents/unit-test`, which is not part of this package.

### Finding a problem yourself

Run your code and the package tests with every notice shown, so that a
deprecation is not hidden:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit
```

Any line starting with `Deprecated:` that names a file under `src/` of this
package is a problem in this package; lines naming `vendor/` come from the test
tools. In an application, set `error_reporting = E_ALL` and log or display
`E_DEPRECATED` while you test on PHP 8.6.

### Reporting an issue

Open an issue at https://github.com/se7enxweb/expcomponents-image-conversion/issues with the
PHP version (`php -v`), the operating system, the extensions involved
(GD, or ImageMagick and its version), the full message and a short script or image that reproduces it.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
