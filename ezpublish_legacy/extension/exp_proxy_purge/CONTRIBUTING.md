# Contributing to exp_proxy_purge

Thank you for helping. Changes that keep purges correct, small and safe are merged quickly.

## Before you start

- For a bug, open an issue with the version, the PHP version, the driver and its settings (without tokens), the
  log lines (`var/log/exp_proxy_purge.log`) and what you expected.
- For a new driver or a behavior change, open an issue first: driver settings are public interface.
- Security problems: never in an issue, see [SECURITY.md](SECURITY.md).

## Working on the code

```bash
git clone https://github.com/se7enxweb/exp_proxy_purge.git
cd exp_proxy_purge
php tests/run.php                                   # kernel-free tests
for f in $(find . -name '*.php' -not -path './.git/*'); do php -l "$f"; done
```

On a test site, `./console ext:exp_proxy_purge:test --dry-run` shows every request a driver builds without sending it.

## Rules of the code

- PHP 7.4 syntax as the floor (no `match`, no constructor promotion, no union types, no nullsafe operator, no
  named arguments); nothing deprecated in the newest PHP.
- A driver extends `expProxyPurgeDriver`, builds its requests in `requests()`, checks its settings in `check()`,
  reads secrets with `readSecretFile()` only, and is registered in `[DriverSettings] Types[]`. It comes with tests
  in `tests/run.php` and a documented example group in `settings/exp_proxy_purge.ini.append.php` and doc/USAGE.md.
- Tags are the kernel's: never invent a tag name the kernel's pages do not carry.
- No inline CSS and no `<style>` in templates; the status page uses the shared admin components only.
- American English; no emojis.

## Commits and pull requests

- One change per commit, the message starting with `Added:`, `Updated:`, `Removed:` or `Renamed:`, saying what
  and why.
- Every pull request keeps `php tests/run.php` passing and adds a line to doc/CHANGELOG.md.
