# The bundled library

`lib/requestshield/` holds request-shield by JAC Systeme GmbH (CJW Network),
https://github.com/se7enxweb/request-shield, MIT License
(`lib/requestshield/LICENSE`).

| File | Edition | Contents |
|---|---|---|
| `request-shield.php` | mini | the checks, the answers, the browser check, the log, the rule compiler, the command line, the shipped rule sets |
| `request-shield-stats.php` | stats | the statistics |
| `request-shield-api.php` | api | the JSON API below `/rs/api/v1` |
| `request-shield-waf.php` | waf | the firewall's pages (rules, live, lists) |
| `request-shield-cache.php` | cache | the HTTP cache (`set http-cache on`) |

On PHP 7.4, `expRequestShield::libraryDir()` loads `lib/requestshield/php74/`
instead: the same five files with their syntax downgraded to PHP 7.4 by Rector
(`build/rector-php74.php`, the `DOWN_TO_PHP_74` set). Only the syntax and the PHP
8.0 functions change. The proof that they decide alike: `check`, `test` (all
examples) and `trace` give the same results on PHP 7.4, 8.0, 8.1, 8.2, 8.3, 8.4,
8.5 and 8.6, and under a web server (PHP's built-in server) the same requests get the
same answers on all eight.

The files keep the library's own names, with the suffix `.php`: Exponential Velocity
turns `exit()` into its exit signal only in included `*.php` files, so under another
suffix every refusal would end the worker. Both builds declare the same classes, so
the folder must stay out of the kernel's autoload array: Exponential 6.0.15's root
`.autoloadignore` lists `extension/exp_request_shield/lib`; on an older kernel, add
that line (the extension loads its build itself, never through the autoloader).

Each file is built, unchanged, by the library's own `build/single-file.php`
from the release tag, so `Shield::BUILD` names the tag:

| exp_request_shield | request-shield | Build |
|---|---|---|
| 0.0.1.0 | 0.4.0 (tag v0.4.0) | `v0.4.0` |
| 0.0.1.1 | 0.4.0 (tag v0.4.0) | `v0.4.0` |
| 0.0.1.2 to 0.0.1.7 | 0.4.0 (tag v0.4.0) | `v0.4.0` |
| 0.0.1.8 | 0.4.0 (tag v0.4.0), plus one change in `Shield::isApi()`: a page load the browser makes itself gets the HTML check page | `v0.4.0` |
| 0.0.1.9 | the same as 0.0.1.8 | `v0.4.0` |
| after 0.0.1.17 | the same as 0.0.1.8, plus `Shield::isSpeculative()`: a request made ahead of a click (`Sec-Purpose: prefetch`) that would be checked or slowed down is declined with a 503, and the statistics do not count it as a page view | `v0.4.0` |
| 0.0.1.22 | the same as after 0.0.1.17, plus `SCAN-CGI` (built-in rule and `Shield::scannerPaths()`): below `/.well-known/` it lets the standard names through -- `acme-challenge`, `security.txt`, `change-password`, `oauth-authorization-server`, `oauth-protected-resource`, `openid-configuration`, `apple-app-site-association`, `assetlinks.json` -- each followed by `/` or the end of the path; every other name stays refused | `v0.4.0` |

## Updating it

```bash
# once, in a work directory outside the site: composer require --dev rector/rector
RECTOR=<work dir>/vendor/bin/rector \
PHPS="/opt/php/7.4/bin/php /opt/php/8.5/bin/php" \
bin/update-library.sh <request-shield clone> <tag>
```

The script checks out the tag in a temporary worktree, builds the five files
with `--build=<tag>`, copies them, the license and the three
`examples/exponential/*.rules` into the extension, makes the PHP 7.4 build, and
runs `check` and `test` on the shipped rules with every PHP named in `PHPS`. Then note the new version in this file, in `ezinfo.php`
and in [CHANGELOG.md](CHANGELOG.md), and release the extension.

On a running site under Velocity, see [velocity.md](velocity.md) before
replacing the files.
