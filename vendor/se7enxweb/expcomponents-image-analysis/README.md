# expcomponents-image-analysis

This class allows you to analyse image files in different ways. At least the MIME type of the file is returned. In some cases (JPEG, TIFF and GIF) additional information is gathered as well.

This is the Exponential Components fork of [zetacomponents/ImageAnalysis](https://github.com/zetacomponents/ImageAnalysis),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components ImageAnalysis component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-image-analysis` and replaces `zetacomponents/image-analysis`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-image-analysis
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

Nothing in the code needed to change: no deprecation from this package's code
appears on PHP 8.5 or 8.6. This release adds PHP 8.6 to the CI matrix and
documents the result.

### PHP 8.5 and 8.6 changes relevant to this package

- Implicitly nullable parameter types, `null` used as an array offset and the
  backtick operator are deprecated; this package uses none of them.
- The ImageMagick handler runs `identify` as an external program, and the PHP
  handler reads EXIF data with `exif_read_data()` when the exif extension is
  loaded.

- `ezcImageAnalysisAnalyzerTest::testImagemagickHandlerUnreadableFile` makes a
  file unreadable with `chmod()`. Run as root, it skips with the message
  "Running as root: file permissions are not enforced for root.", because root
  can still read the file. Run as an ordinary user, as in CI, it runs and passes.

### Where problems could still come up

- The ImageMagick handler depends on the installed `identify` binary; its
  output differs between ImageMagick versions.
- The EXIF data returned by `exif_read_data()` depends on the exif extension
  and on the image; a missing or unusual tag is a typical source of warnings.
- Code paths that the tests do not reach (rare image formats) are less proven.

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

Open an issue at https://github.com/se7enxweb/expcomponents-image-analysis/issues with the
PHP version (`php -v`), the operating system, the extensions involved
(exif, ImageMagick and its version), the full message and a short script or image that reproduces it.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
