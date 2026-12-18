# expcomponents-system-information

Provides access to common system variables, such as CPU type and speed, and the available amount of memory.

This is the Exponential Components fork of [zetacomponents/SystemInformation](https://github.com/zetacomponents/SystemInformation),
maintained by 7x (se7en.x) and the Exponential Foundation for Exponential and anyone else
who uses the Zeta Components SystemInformation component on current PHP versions. All credit for the
component goes to the Zeta Components authors listed in `composer.json` and `CREDITS`;
the upstream copyright notices (`NOTICE`) and the Apache License 2.0 (`LICENSE.txt`)
are kept unchanged.

## What is different from upstream

- The package is `se7enxweb/expcomponents-system-information` and replaces `zetacomponents/system-information`,
  so a project that requires the upstream package gets this one in its place.
- It requires the Exponential forks of the components it builds on (`se7enxweb/expcomponents-base`),
  which replace their upstream packages in the same way.
- The class names (`ezc*`) and the API are unchanged.
- Changes made in this fork are listed in `ChangeLog`.

## Installation

```bash
composer require se7enxweb/expcomponents-system-information
```

## Tests

```bash
composer update
vendor/bin/phpunit
```

The suite runs on every push for PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5 and 8.6.

## PHP 8.6 compatibility

Release 1.1.5 is tested on PHP 8.6.

### Why it runs on PHP 8.6

The test suite (23 tests) passes on PHP 8.6 and on PHP 8.5 with error reporting at
`-1` and every deprecation, notice and warning turned into a test error. Every file in
`src/` and `tests/` passes `php -l` on PHP 7.4, 8.0 and 8.6. The repository has no static
analysis configuration, so none was run.

### What changed

Nothing in `src/` needed to change: the run raised no deprecation from the component's
code. Only the CI matrix gained PHP 8.6.

Since 1.1.5 the readers also work on CPUs other than x86:

- The Linux reader counts the CPUs by their `processor` lines and names the CPU from
  `CPU implementer` and `CPU part` (as `lscpu` does) when `/proc/cpuinfo` has no
  `model name`, as on 64 bit ARM; older ARM, MIPS, POWER, RISC-V and s390 fields are
  used too, and the machine type last. Without `cpu MHz` the speed comes from cpufreq.
- The macOS reader works on macOS 11 and later (it gave up on every release after 10.x)
  and on Apple silicon: it reads `sysctl` first and asks `system_profiler` only for what
  is missing.
- The CPU type test accepts any vendor and model (it only accepted AMD, Intel and Cyrix)
  and checks that the type is one trimmed line of text. Samples of `/proc/cpuinfo` from
  aarch64, ARMv6, ARMv7, x86_64 (Hygon), RISC-V and POWER9 systems are tested on every run.
- The workflow also runs the suite on PHP 8.0 and 8.6 on ARM Linux (`ubuntu-24.04-arm`)
  and on macOS (`macos-latest`, Apple silicon).

### PHP 8.6 changes that matter here

The component reads `/proc` and `/sys` on Linux, reads `/var/run/dmesg.boot` on FreeBSD, calls `defaults`,
`sysctl` and `system_profiler` on macOS and `reg query` on Windows through `shell_exec()`, and reports
PHP settings and the loaded accelerator extensions. It uses neither the backtick operator,
the non-canonical casts, `__sleep()`/`__wakeup()`, nor null as an array offset.

### Where problems could still come up

- The FreeBSD and Windows readers have no automatic test on PHP 8.6 and depend on the
  output format of the system commands.
- The CPU clock speed is null where the system does not report one: ARM Linux without
  cpufreq (common in virtual machines) and Apple silicon. The speed test skips there.
- `shell_exec()` may be disabled (`disable_functions`), and then those readers return
  nothing.
- Accelerator detection depends on which extensions (OPcache, APCu and others) are loaded
  and on their PHP 8.6 builds.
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

Open an issue at https://github.com/se7enxweb/expcomponents-system-information/issues with the PHP version
(`php -v`), the operating system, the loaded extensions (`php -m`) and the full message.

## License

Apache License 2.0, see `LICENSE.txt` and `NOTICE`.
