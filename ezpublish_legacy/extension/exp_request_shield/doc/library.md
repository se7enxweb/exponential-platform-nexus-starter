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
| 0.0.1.24 | the same as 0.0.1.22, plus the file store's `sweep()` that reads one subdirectory and `FileStore::prune()` (as request-shield main) | `v0.4.0` |
| 0.0.1.25 | the same as 0.0.1.24, with the crawler address lists (`CRAWLER_LISTS`) of request-shield main (`bin/update-crawler-lists`) | `v0.4.0` |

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

## Crawler address lists

The mini edition (`request-shield.php` and its PHP 7.4 build) embeds the address
lists the crawlers' operators publish (Googlebot, Bingbot, GPTBot, ClaudeBot and
the rest): the constant `CRAWLER_LISTS`, one entry per `rules/crawlers/<name>.json`
of the library. The library's weekly workflow refreshes those files on its main
branch. They reach the extension without a rebuild of the library:

```bash
php bin/update-crawler-lists <request-shield clone>           # writes; prints "changed: <name>" per list
php bin/update-crawler-lists <request-shield clone> --check   # writes nothing; exit 3 if a list would change
```

It replaces only the lists in `CRAWLER_LISTS`, in both builds, written exactly
as the library's `build/single-file.php` writes them, so an unchanged list stays
byte for byte as it is and the rest of the bundled library is not touched. Only
the lists the bundle already has are updated; a list the library added or dropped
comes with the next library update (`bin/update-library.sh`) and is reported as a
warning.

The workflow `.github/workflows/crawler-lists.yml` does this every Monday at 09:17
UTC (four hours after the library's own workflow) and on demand (Actions, "Crawler
address lists", Run workflow). It checks out the library's main, runs
`bin/update-crawler-lists`, and when a list changed runs `bin/request-shield check`
and `test` on the shipped rules and the unit tests, then opens a pull request
"Updated: Crawler address lists from the library (<names>)" from the branch
`automation/crawler-lists` (updated in place while it is open). It never merges
and never tags. Unchanged lists end green without a pull request. The workflow
uses only the default `GITHUB_TOKEN`: where the repository does not allow GitHub
Actions to create pull requests (Settings, Actions, General, "Allow GitHub Actions
to create and approve pull requests"), it pushes the branch and fails with the
link that opens the pull request by hand. A pull request opened with
`GITHUB_TOKEN` starts no other workflow, so the CI run comes with the first push
a maintainer makes to it, or from Actions, CI, Run workflow on the branch.

When such a pull request is merged, release the extension:

1. Choose the next patch version from what is published
   (`git tag -l --sort=version:refname | tail -5` and `gh release list`); the last
   position counts on (0.0.1.24 -> 0.0.1.25).
2. Set it in `ezinfo.php`, `extension.xml` and `doc/CHANGELOG.md` ("Updated: the
   crawler address lists ... from request-shield main"), commit, tag that commit,
   push, create the release.
3. Roll it out with xne (`xne plan`, `xne upgrade` per installation); never copy
   the files by hand. The prune timers (`xsh site:shield:prune-timer`) keep
   working: they run the extension's `requestshieldprune` cronjob part, which a
   lists update does not change. Under Velocity, see [velocity.md](velocity.md).

The embedded lists are the starting point only: a site that runs
`bin/request-shield crawlers <main.rules> update` (the cronjob part `requestshield`, daily) uses its own, fresher
copies from its store.
