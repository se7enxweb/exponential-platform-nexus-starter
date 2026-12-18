# expcomponents-cache

A solution for caching, supporting multiple backends allowing you to specify the best performing solution for your caching-problem.

This is the Exponential Components fork of [zetacomponents/Cache](https://github.com/zetacomponents/Cache),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components Cache component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-cache` and replaces `zetacomponents/cache`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Two storages use the APCu user cache: `ezcCacheStorageApcuPlain` and
  `ezcCacheStorageFileApcuArray`. They need the `apcu` extension, and on the command line
  `apc.enable_cli=1`; without the extension their constructors throw
  `ezcBaseExtensionNotFoundException`.
- The APC storages (`ezcCacheStorageApcPlain`, `ezcCacheStorageFileApcArray`) keep calling
  the `apc_*()` functions. They need the `apc` extension, on PHP 7 the `apcu_bc` compatibility
  layer next to `apcu`; PHP 8 has neither, use the APCu storages there.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-cache
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

Release 1.6.7 is tested on PHP 8.6.

### Why it runs on PHP 8.6

The test suite (462 tests) ran on PHP 8.6 and on PHP 8.5 with error reporting at `-1`
and every deprecation, notice and warning turned into a test error. On that host the
Memcache tests were skipped (no memcached server); CI runs them, and the APCu tests, on
every PHP version including 8.6 (see "What CI covers" below). Every file in `src/` and `tests/`
passes `php -l` on PHP 7.4, 8.0 and 8.6. The repository has no static analysis
configuration, so none was run.

On both versions all tests pass. Three file permission tests
(`testCreateCacheFailUnreadable`, `testCreateCacheFailUnwritable`,
`testResetFailureTopFile`) expect a read or write to be refused, which root is never
refused; since 1.6.7 they skip with "Running as root: file permissions are not enforced
for root." when the suite runs as root, and run as before for any other user.

### What CI covers

Every PHP version in the matrix (7.4 to 8.6) runs the whole suite with a memcached
server and APCu (`apc.enable_cli=1`). A separate job, "Memcached and APCu", runs the
Memcache, APCu and stack tests on PHP 8.0 and 8.6 with `CACHE_TEST_MEMCACHE_HOST`,
`CACHE_TEST_MEMCACHE_PORT` and `CACHE_TEST_REQUIRE_APCU=1` set: there a missing
`memcache` or `apcu` extension or an unreachable server fails the job instead of
skipping the tests. The storages use the `memcache` extension (class `Memcache`), not
`memcached`.

To run the same tests locally against your own server:

```bash
CACHE_TEST_MEMCACHE_HOST=127.0.0.1 CACHE_TEST_MEMCACHE_PORT=11211 CACHE_TEST_REQUIRE_APCU=1 \
  php -d apc.enable_cli=1 vendor/bin/phpunit
```

Without these variables the tests use localhost:11211 and skip when the server or the
extension is missing.

### What changed

- The memory storages (APCu, APC, Memcache) used a `null` cache ID directly as an array
  key when restoring, deleting or searching without an ID. PHP 8.5 deprecates null as an
  array offset. The registries now use the empty string for a missing ID, which is the key
  PHP always converted null to, so stored data and behaviour are unchanged.
- `ezcCacheStorageFilePlain::restoreMetaData()` passed an empty or missing meta data file
  to `unserialize()`, which warns on an empty string on PHP 8.6. It now returns no meta
  data without calling `unserialize()`.
- `ezcCacheStorage::__construct()` passed a `null` location to `substr()` (deprecated
  since PHP 8.1); the location is cast to string first.
- The tests call `ReflectionProperty::setAccessible()` (deprecated in PHP 8.5, a no-op
  since 8.1) only on PHP versions before 8.1.

### PHP 8.6 changes that matter here

PHP 8.5 deprecates null as an array offset and `ReflectionProperty::setAccessible()`;
PHP 8.6 is stricter about `unserialize()` on empty input. The component uses neither the
backtick operator nor the non-canonical casts, and it has no `__sleep()`/`__wakeup()`
methods.

### Where problems could still come up

- The APCu and Memcache storages are tested in CI with the `apcu` and `memcache`
  releases that setup-php installs; other extension builds, other memcached versions and
  memcached setups with several servers are not tested.
- The APC storages call the `apc_*()` functions, which no PHP 8 build provides.
- File storages depend on the file system: permissions, `NAME_MAX`, and `rename()`
  semantics differ between platforms and are only tested on Linux.
- Code paths without tests, and the `se7enxweb/expcomponents-base` dependency, can still
  show deprecations that the suite does not reach.

### Finding a problem yourself

Run your application with every error reported and deprecations shown, for example
`error_reporting=E_ALL` and `display_errors=1` (or `log_errors=1`) in `php.ini`, then
watch for `Deprecated:` and `Warning:` lines coming from `src/`. To run the package's
own tests on your PHP version:

```bash
composer update
php -d error_reporting=-1 -d display_errors=1 vendor/bin/phpunit --display-deprecations
```

### Reporting a problem

Open an issue at https://github.com/se7enxweb/expcomponents-cache/issues with the PHP version
(`php -v`), the operating system, the loaded extensions (`php -m`) and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
