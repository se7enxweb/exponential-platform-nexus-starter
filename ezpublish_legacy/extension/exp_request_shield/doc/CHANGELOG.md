# Changelog

## 0.0.1.25

- Updated: the crawler address lists embedded in the bundled library (`lib/requestshield/request-shield.php` and its
  PHP 7.4 build) as request-shield main has them: anthropic, google-googlebot, google-special-crawlers,
  openai-chatgpt-user and perplexitybot. The bundle carried the lists of request-shield 0.4.0 (2026-11-09); nothing
  else of the bundled library changed. A site that runs the cronjob part `requestshield` keeps its own, fresher copies
  in its store.
- Added: `bin/update-crawler-lists` and the workflow `.github/workflows/crawler-lists.yml`: every Monday (and on
  demand) the crawler address lists embedded in the bundled library are compared with request-shield's main and, when
  an operator published new ranges, proposed as a pull request; nothing else of the bundled library changes
  (doc/library.md, "Crawler address lists").

## 0.0.1.24

- Updated: the file store (counters without APCu, so under Velocity) no longer grows without bound. The sweep that
  runs on one request in a thousand listed every file of the store with one glob before it looked at the first 500;
  once the store had grown (1.8 million files on one site), each sweep read the whole tree from disk on the request
  path and still removed only 500. It now reads one subdirectory picked at random and stops after 500 removals or
  2,000 names. The bundled library (lib/requestshield and its PHP 7.4 build) carries the change on top of
  request-shield 0.4.0.
- Added: `FileStore::prune()` and the cronjob part `requestshieldprune` (hourly, `runcronjobs.php
  requestshieldprune`): removes every expired counter file of the main rule file's store-dir, one subdirectory
  after the other. Marks, lists, feeds and the secret stay. `EXP_REQUEST_SHIELD_PRUNE_PAUSE_MS` paces a large
  first prune.

## 0.0.1.23

- Updated: `EXP-POST` in `rules/exponential.rules` takes a POST at `**/oauth/authorize`. The OAuth consent page of
  Exponential 6.0.15 (app sign-in with PKCE: the Exponential App, public clients) posts its Authorize and Deny back to
  that address; the shield answered 405 ("method not allowed here", `rule=EXP-POST`), so a user who had signed in on
  the site's login page could never return to the app. `EXP-ORIGIN` still refuses the POST from another website, and
  an example checks the address.

## 0.0.1.22

- Updated: `SCAN-CGI` lets the standard names below `/.well-known/` through. Up to 0.0.1.21 it refused every name
  there except `acme-challenge`, `security.txt` and `change-password`, so RFC 8414 discovery at
  `/.well-known/oauth-authorization-server`, which Exponential 6.0.15 serves from `rest.ini` `[WellKnownSettings]`,
  answered 404 with `X-RS: ... rule=SCAN-CGI`, and OAuth clients and apps could not find the server. Now
  `oauth-authorization-server`, `oauth-protected-resource`, `openid-configuration`, `apple-app-site-association` and
  `assetlinks.json` pass as well, each as a whole path segment (`/.well-known/openid-configuration.php` stays
  refused); `/cgi-bin/` and every other name below `/.well-known/` stay refused. Changed in both builds of the bundled
  library (`lib/requestshield/` and `lib/requestshield/php74/`), with examples for each name in the built-in rules,
  and a unit test. A site opens a further name with `unblock [SCAN-CGI] at /.well-known/<name>` in its main rule file
  (doc/configuration.md, "Names below /.well-known/"). The compiled settings are rebuilt when a rule file changes:
  after the update, touch the site's main rule file (or remove `var/request-shield/cache/settings-*.php`).

## 0.0.1.21

- Added: Language switches in `rules/exponential-crawl-pace.rules` (rule set `EXP` version 0.0.1.21). The
  `switchlanguage/to/<siteaccess>/<page>` view redirects a page to its translation; a page's language menu links one
  such switch per language, and a crawler that follows them walks every page in every pair of languages, each one a
  full kernel start that ends in a redirect.
  - `EXP-SWITCHLANG-CHAIN`: a switch of a switch (`switchlanguage` twice in the path) is never a link a site writes:
    404 before the kernel starts.
  - `EXP-SWITCHLANG-DEEP`: more than 12 path segments after the target siteaccess: 404 before the kernel starts.
  - `EXP-SWITCHLANG`: every other switch, behind any siteaccess, counts against a budget of 20 an hour per visitor,
    then the browser check (solved, the counter starts again; a verified crawler gets a pause). Pages do not count.
  - New `expect` lines for each rule and a unit test through the shield (per-visitor budget). Sites with their own
    copy of `exponential-crawl-pace.rules` copy the new file next to their main file.

## 0.0.1.20

- Updated: PHP 8.6 support. exp_request_shield works out of the box on PHP 7.4 to 8.6 (`composer.json` already
  allowed it). The browser list update reads the response headers with `http_get_last_response_headers()` where PHP
  has it (8.4 and later): reading the predefined `$http_response_header` is deprecated from PHP 8.5. Its unit tests,
  the syntax check and the shipped rules' `test` pass on PHP 7.4 (syntax), 8.5 and 8.6 with every deprecation shown;
  CI lints on PHP 8.6 too.

## 0.0.1.19

- Updated: `EXP-POST` takes the forms of the version history page at `/content/history/` and
  `/content/versionview/` (compare versions, copy and edit, remove versions): signed-in editors got 405 ("method not
  allowed here") for each of them. It also takes the forms of the expformmail extension (se7enxweb/expformmail 1.0.0)
  at `/formmail/receive/` and `/formmail/withdraw/`, like the other extension forms listed there; on a site without
  expformmail those addresses answer 404 like any unknown module. New `expect` lines for each of the four addresses.
  Sites with their own copy of `exponential.rules` need the same change in their copy (`doc/troubleshooting.md`).
  Rule set version 2026-12-13.1.

## 0.0.1.18

- Added: `rules/exponential-crawl-pace.rules`, included by the default main file after the crawler and feed lines,
  and copied next to a site's own main file with the others (`expRequestShield::INCLUDED_RULES`). Rule set `EXP`
  version 0.0.1.18:
  - `EXP-DEEP-PAGES`: the deep pages of the forums, the directory and the community lists (`.../(offset)/<n>` below
    `/forums`, `/directory`, `/community`, behind any siteaccess) count against a budget of 30 an hour per visitor,
    then the browser check (solved, the counter starts again; a verified crawler gets a pause). Crawlers walked these
    uncached lists to their last page, a full render each. The first page of a list and every topic stay open.
  - `EXP-SEO-SEMRUSH`, `EXP-SEO-SERANKING`, `EXP-SEO-AHREFS`: SemrushBot, SERankingBacklinksBot and AhrefsBot ignore
    the `Crawl-delay` robots.txt asks of them; each is held to 6 requests a minute over all its addresses together,
    past it 429 with `Retry-After`.
  - `EXP-CHROME-AHEAD`: a User-Agent that claims a Chrome major above the current stable one gets the browser check up
    to three majors ahead (Beta, Dev, Canary, and a stable release not fetched yet) and 403 beyond. The stable major
    is fetched, never written in a rule; without a fresh one the rule decides nothing.
- Added: the extension's own words for the rule files, `agent-limit` (a budget for one User-Agent pattern, over all
  its addresses or per address) and `browser-ceiling` (a browser newer than its stable release), in
  `lib/exp/request-shield-pace.php` (`expRequestShieldPace`, a library extension with a rule provider), loaded and
  offered by `expRequestShield::loadLibrary()` for both builds of the library (PHP 7.4 and later). The new command
  `request-shield browsers <main.rules> [update] [--force]` keeps the stable Chrome major in the store from Google's
  version history (at most every 12 hours; an answer that cannot be read, or that falls more than one major below the
  stored one, keeps the stored one); `request-shield feeds <main.rules> update`, which the cronjob part and the timers
  of sites without `runcronjobs.php` run daily, runs it too. Documented in `doc/reference.md` ("The extension's own
  words"); tested in `CrawlPaceTest` (both decisions through the shield, the feed answer, the update's safeguards,
  the shipped file's examples).
- Updated: A request the browser makes ahead of a click (speculation rules or `<link rel=prefetch>`, header
  `Sec-Purpose: prefetch`) that a budget would send to the browser check or slow down is declined with a short 503
  (`Cache-Control: no-store`, `Retry-After`) instead of the check page or a 429. Nobody would see the check, and the
  browser drops a declined prefetch; the click itself then meets the shield as always. The request still counts in
  the budgets and in the ban signals, so the header is no way around them; a refusal (403, a ban) stays one, and
  monitor mode is unchanged. The statistics no longer count such a request as a page view. `Shield::isSpeculative()`
  tells it apart (GET and HEAD only). Both builds of the bundled library carry the change (see `doc/library.md`);
  tested in `RequestShieldTest`. For the kernel's hover preloading (`site.ini [SpeculationSettings]`).
- Added: `rules/exponential-basic.rules`, the frontend forms of Exponential Basic 2.4.x. Basic's modules post to their
  own paths (`/user/login/login/`, `/user/userwithaddress/edit/...`, `/forum/messageedit/...`, `/trade/cart/`,
  `/calendar/appointmentedit/...`, `/poll/...` ...), which `EXP-POST` does not know, so every Basic form answered 405
  under the default rules. `BASIC-POST` allows POST to the paths of Basic's modules that have forms (the form actions
  of their user templates); the root and any other path still answer 405. `BASIC-LOGIN` asks for the browser check on
  Basic's sign-in, registration and lost-password pages, as `EXP-LOGIN` does for the 4.x-6.x paths. A Basic site's
  main file includes it after `exponential.rules` and its settings, before the admin host's file; the default main
  file does not include it. It is copied next to a site's own main file with the others
  (`expRequestShield::INCLUDED_RULES`). The unit tests check and test a Basic main file built as
  `doc/configuration.md` says. Rule set `BASIC` version 2026-12-12.1.

## 0.0.1.17

- Updated: The layout editor's rules for the admin siteaccesses reached by a path (`SITE-ADMIN-SPA`, the
  `EXP-ADMIN-API` budget and their examples) moved from `rules/request-shield.rules` to the new
  `rules/site-admin-paths.rules`, included by the default main file right after its settings. They build on the
  library's `EXP-ADMIN-SPA` and `EXP-ADMIN-API`, which only `exponential-admin-uri.rules` defines. A site whose admin
  has a host of its own, made from the default main file as `doc/configuration.md` says, now leaves that one line out
  as well: with 0.0.1.16 its `request-shield check` stopped at "no rule has that ID", and with those lines removed by
  hand `request-shield test` still failed two examples (a `DELETE` to `/admin/...` and the admin host's
  `DELETE /content/view/full/2`, refused by `SITE-ADMIN-SPA` before `EXP-AH-SPA`). Setup > Request shield copies
  `site-admin-paths.rules` next to a site's new main file too. The unit tests check and test the shipped rules for
  both setups. Rule set `SITE` version 0.0.1.10. No change for a site that runs the default main file.

## 0.0.1.16

- Updated: `EXP-POST` takes the sign-in form at `/user/login/` (with the slash, as many designs post it), the forms of
  the digg extensions (sevenx_digg, sevenx_diggclone: `/contextual/action` votes, `/diggmoderation/report` and
  `/diggmoderation/confirm/`, `/diggcat/follow`, `/diggcat/members`, `/diggcat/followmember`) and, where missing,
  `/mailpreferences/` and `/apikey/`. Sites using these forms got 405 ("Not here") for every sign-in, vote, report or
  follow. On a site without the digg extensions those addresses answer 404 like any unknown module. New `expect`
  lines for the sign-in, the vote, the report and the follow form. Sites with their own copy of `exponential.rules`
  need the same change in their copy. Rule set version 2026-12-11.1.

## 0.0.1.15

- Updated: The sitemap's and tag cloud's own paging links are open again: the new rule `EXP-SYSVIEW-PAGES` lifts
  `EXP-SYSVIEW` for `/content/view/sitemap/<node>` and `/content/view/tagcloud/<node>` followed by `(name)/value`
  view parameters only (`/(offset)/12`, also percent-encoded), behind any siteaccess. Until now `EXP-SYSVIEW-OK`
  opened one segment after the view only, so the paging answered 404. Every other `content/view` mode stays blocked,
  with or without view parameters. Rule set version 2026-12-08.1.

## 0.0.1.14

- Updated: The documentation and release links in the shipped PHP, the rules file and the docs point to the public
  [se7enxweb/request-shield](https://github.com/se7enxweb/request-shield) repository. Attribution and the MIT license
  notice of the bundled library are unchanged.

## 0.0.1.13

- Added: The feature set `shield` of the Exponential API contract ([doc/api.md](api.md), German
  [doc/api.ger-DE.md](api.ger-DE.md)): `shield.status` and `shield.events` (the log of the last hours summed up, and
  its newest entries), over REST and GraphQL, for `requestshield/read`, read only, on kernels with the operation
  catalogue. No file system path, no user agent; client addresses shortened to their network unless
  `[ApiSettings] FullClientAddress=enabled`. Off until a siteaccess sets `[ApiOperationSettings] EnabledSetList[]=shield`.
  Test: `tests/unit/ApiOperationsTest.php`.
- Fixed: `expRequestShield::VERSION` read 0.0.1.11 in 0.0.1.12; it is the release's version again.

## 0.0.1.12

- Updated: The official status Supported is stated in ezinfo.php, extension.xml and composer.json
  (`extra.exponential.status`).

## 0.0.1.11

- Fixed: On a Velocity instance that serves several installations, every request is decided with the rules, the store
  and the log of its own installation. A worker keeps the first copy of the extension's class it loaded, and
  `EXP_REQUEST_PREPEND_FILE` names the copy of the first installation that defined it, so every other installation of
  the instance was decided with that first one's rules, or not at all: Velocity runs installations whose `index.php`
  has no prepend line (kernels before 6.0.15) with one fresh worker per request, and there the hook only defined the
  constant and returned. Their budgets were never counted and their blocked paths (`/wp-login.php`) reached the site.
  Now the installation is the one at the request's document root (`expRequestShield::forRequestRoot()`,
  `requestRootFor()`), and the hook decides a request it sees being served (a worker forked for it runs `config.php`
  with the request; the warm-up has no address and no URI). A request both the hook and the prepend file reach is
  decided once (`protectOnce()`). PHP-FPM is unchanged. Roll out to every installation an instance serves: a worker
  takes the class from whichever installation it loads first.
- Fixed: `expRequestShield::VERSION` read 0.0.1.9 in 0.0.1.10; it is the release's version again.

## 0.0.1.10

- Updated: The Composer package type is `exponential-extension`, with `se7enxweb/exponential-legacy-installer: ^2.2.6`
  (see the release notes of 0.0.1.10).


## 0.0.1.9

- Added: `EXP-SETUP-POST`, shipped commented out. With `[SiteAccessSettings] CheckValidity=true` every address is the
  setup wizard, and from Exponential 6.0.15 on its pages (the "already installed" page, the confirm page and every
  step) post back to the site root instead of `/setup/init`, which `EXP-MODULES` rightly refuses in the frontend.
  `EXP-POST` answers a POST at `/` with 405, so take the `#` away from `EXP-SETUP-POST` (`allow POST /`) only while
  the wizard runs, and put it back afterwards: the shield cannot see `CheckValidity`. `/setup/...` stays 404.
- Fixed: The layout editor works in every admin siteaccess, not only in `/admin` (exponential#378). In `/adminui`
  (and `/editor`, `/admin2` to `/admin4l`, `/admintest_*`) discarding a draft (`DELETE .../layouts/<id>/draft`) was
  answered 405, because the library's `EXP-ADMIN-SPA` allows PUT, PATCH and DELETE at `/admin/explayouts_ui_api/**`
  only; `SITE-ADMIN-SPA` allows them at the editor's API of the other admin siteaccesses too, and nowhere else.
- Fixed: The admin's background calls (the layout editor's API and its form routes, ezjscore calls) no longer get the
  browser check. The pass is bound to the visitor's address, so a browser that sent some calls over IPv4 and others
  over IPv6 (to a host with both) had every call over the other family refused with 429, and the editor showed
  "Something went wrong!" when it opened a block's form, loaded a layout or created a draft. A fetch cannot show the
  check anyway, and these calls need the editor's session and CSRF token. `SITE-ADMIN-API-NOCHECK` exempts them in
  every admin siteaccess; the editor's page and every other admin page keep the check, and the calls keep their budget
  (`EXP-ADMIN-API`, 1800 a minute, past it 429). `EXP-PACE` and `EXP-ADMIN-API` are replaced so that these calls count
  apart from page views in every admin siteaccess, not only in `/admin`. Sites with a rule file of their own
  (`settings/request-shield/request-shield.rules`) should take the new `SITE-ADMIN-SPA`, `SITE-ADMIN-API-NOCHECK` and
  the two `replace` lines.

## 0.0.1.8

- Fixed: Packed stylesheets and scripts load on cluster sites. On a cluster site the cluster gateway
  (`index_cluster.php`) serves the public part of the cache, the packed stylesheets and scripts and the text images,
  so those requests reach PHP. `EXP-INTERNAL` refused them as internal files, and a cluster site lost its styles
  whenever it rebuilt its packed files. `EXP-PUBLIC-CACHE` opens `var/<site>/cache/public/` and
  `var/<site>/cache/texttoimage/` again; the rest of the cache stays refused.
- Fixed: A page the browser loads itself always gets the HTML check page, never the JSON task. A navigation
  (`Sec-Fetch-Mode: navigate`, or `Sec-Fetch-Dest: document`) was answered as an API when its path matched an
  `api-path` rule or its request came through a service worker, so the browser showed the raw JSON challenge instead
  of "One moment, please" (exponential#367). Background calls (`fetch()`, `XMLHttpRequest`) still get JSON.

## 0.0.1.7

- Fixed: The passkeys, sessions, security, deactivation and two-step sign-in forms are no longer refused with 405.
  `EXP-POST` let a POST through only at the older account forms, so adding or removing a passkey
  (`/user/passkeys`), signing out other sessions (`/user/sessions`), the security page (`/user/security`), deactivating
  an account (`/user/deactivate`) and the second sign-in step and its setup (`/user2fa/...`) were answered 405. They
  are allowed now, with `expect` lines for each. Sites that copied `EXP-POST` into a rule file of their own should
  take the new line.
- Fixed: Setup > Ini settings and the template views work in the administration. `EXP-INI` (`*.ini`, `*.tpl`,
  anywhere) refused `/admin/settings/view/admin/site.ini`, `/admin/settings/edit/...` and
  `/admin/visual/templateview|templateedit|templatecreate/...` with 404: those are module views named after a file,
  not the file. `EXP-ADMIN-INI` (admin as `/admin`) and `EXP-AH-INI` (admin on a host of its own) take the block back
  at those paths only; on an admin host `EXP-AH-SETTINGS` also takes `EXP-INTERNAL` back for `/settings/view|edit/**`
  (the settings module, not the `settings/` folder). Every other address named `.ini` or `.tpl` stays refused.
- Fixed: The layout editor no longer meets the pace check while an editor works. Its API
  (`/admin/explayouts_ui_api/app/api/...`) asks 10 to 30 times for one opening, one drag or one publish, and the
  admin's ezjscore calls poll; counted as pages, `EXP-PACE` answered them 429 past 300 a minute and every call of the
  editor failed. They are left out of `EXP-PACE` and counted by `EXP-ADMIN-API` (1800 a minute per visitor); on an
  admin host `EXP-AH-PAGES` and `EXP-AH-API` do the same. A frontend's editor calls still count as pages. Sites that
  copied the `replace [EXP-PACE]` recipe should take the new one.

## 0.0.1.6

- Added: A configuration reference, `doc/reference.md`: where the configuration lives, the constants, `requestshield.ini`
  and the cronjob part, the files on disk, the rule file format, the order a request is checked in, every rule line and
  every `set` key with its default and effect, every shipped Exponential rule by ID, the `expect` line, the log line
  and the signed own requests.
- Added: A cookbook, `doc/cookbook.md`: 26 recipes to copy, each with `expect` examples that `request-shield test`
  passes against the shipped rules: host names and URI siteaccesses, the search, downloads and PDFs, help PDFs, login
  and registration, forms of your own extensions, the REST API, the administration (office only, other admin
  siteaccesses), webhooks, monitoring and uptime checks, signing your own scripts' requests (`selfHeader()`),
  image-heavy pages and busy intranets, page aliases that look like system paths, print layouts and keyword lists,
  query parameters, Cloudflare and other proxies, nginx, Apache, LiteSpeed and Velocity in front, several web servers,
  shared hosting, a monitor mode rollout, bans, deny and allow lists, own texts and error pages, reading the log,
  testing with `expect`, `trace` and `replay`, and refreshing the rule copies after an update.
- Updated: `doc/troubleshooting.md` covers 429 for real visitors (what each log line means), 405 for forms, the REST
  API and the layout editor, preloaders and own scripts, a proxy, CDN or second web server in front (nginx on the
  same machine made every visitor `127.0.0.1`, which is exempt), shared hosting, a `replace` that counted everywhere,
  and rule copies that an update does not change.
- Updated: The README says what the shield does as installed, rule by rule, and what can be configured, with an
  example; the default rule file `rules/request-shield.rules` ends with the cookbook's recipes, commented out. Its
  rules are unchanged: the compiled settings are the same as in 0.0.1.5.

## 0.0.1.5

- Added: The installation's own requests pass: Setup > Preload sites, the address checks after an upgrade and static
  publishing sign each request to the site's own pages (`X-Exp-Self`, an HMAC with a key only the installation has,
  valid two minutes and only for that address), and `protect()` lets a signed request through before the shield
  runs. Before, the pace limit answered the preloader with the browser check (429) after 120 pages, and the
  upgrade's check of `/user/login` failed. Needs Exponential 6.0.15 from 2026-11-14 on (the kernel sends the header).

## 0.0.1.4

- Updated: The admin rules let the layout editor (Exponential Layouts) save and discard drafts: `PUT`, `PATCH` and
  `DELETE` are allowed for the editor's API only (`EXP-ADMIN-SPA` below `/admin/explayouts_ui_api/`, `EXP-AH-SPA` on
  an admin host), and refused everywhere else as before. Without them, "discard draft" in the editor answered
  405 ("Something went wrong") on every site with the shield. A site's copy of the admin rules is written once,
  when its rule file is made: take these two rules into it, or the new copy.
- Added: The dashboard shows how many browser checks were passed (the answers that set a pass), next to how many
  were sent, and the activity summary counts both.
- Updated: The default rules give images a budget of their own (`EXP-IMAGES`, 3000 a minute per visitor, then the
  browser check) and leave them out of the pace (`EXP-PACE`, still the check past 120 pages a minute). Exponential
  6.0.15 makes image aliases on demand: a page with hundreds of new images asks `content/image`, or
  `index_image.php` for a storage image that is not there yet, once per image, and the pace counted each of those
  as a page view, so a page of 500 new images got a few hundred answers 429 and never finished loading. The default
  budget `requests` is switched off (`no-limit requests`) and the pace is the budget `pages`. A site rule file that
  restated the pace the same way (a `limit pages` of its own) must drop it when it takes this copy.

## 0.0.1.3

- Updated: The default rules say out loud that search engines and AI crawlers are welcome (`crawlers search`,
  `ai-search`, `ai-user` and `ai-training` `allow`, the library's default): a crawler verified by its operator's
  published address list or by DNS never gets the browser check; one that only sends the name is treated like any
  visitor. Examples prove both for Googlebot.
- Added: The default rules deny two public blocklists, Spamhaus DROP (hijacked and criminal networks) and abuse.ch
  Feodo (botnet command servers).
- Added: The cronjob part `requestshield` (daily at 04:23, written into the crontab by the kernel's crontab
  installer): fetches the blocklists the rules name (`request-shield feeds update`) and the crawlers' published
  address lists (`request-shield crawlers update`), so feed rules and crawler verification stay current. The
  library's command line runs as a process of its own, since it ends with exit().

## 0.0.1.2

- Updated: The default rules include the library's `@wordpress` set: an Exponential site is no WordPress, so
  `/wp-admin`, `/wp-login.php`, `xmlrpc.php`, `wp-content` and the rest are refused (404) before the kernel starts.
  Before, they reached the site, which answered its own "not found" page.
- Updated: The rule file and doc/configuration.md no longer say that a site with an admin host needs absolute paths
  for the store and the log: relative paths (relative to the rule file) work with a `site` block too. What the
  0.0.1.1 notes took for that was the include order: `exponential.rules` sets a store and a log of its own, so the
  site's settings must come after it.

## 0.0.1.1

- Updated: The default rules treat every admin siteaccess of a default installation like `/admin`: `adminui`,
  `editor`, `admin2`, `admin3`, `admin4`, `admin4l` and `admintest_*` may use system URLs and admin modules, save
  forms everywhere, and ask for the browser check once per pass (`SITE-ADMIN-*`, the same rules as the library's
  `match /admin/**`). Before, their system URLs were refused in enforce mode.
- Updated: The default rules keep the library's JSON API off (`set api off`): a `restrict` refuses nobody in
  monitor mode, so a site that switched to monitor had the API open.
- Updated: The default rules include the Exponential rules first, so the settings after them win (the library's
  `exponential.rules` sets a mode, a store and a log of its own), and say how to set up a site whose admin has a
  host of its own (the include order and absolute paths it needs).
- Updated: The library files keep the suffix `.php`, now stated and tested: Exponential Velocity turns `exit()` into
  its exit signal only in included `*.php` files. The kernel's `.autoloadignore` (6.0.15) keeps `lib/` out of the
  autoload array.

## 0.0.1.0

The first release.

- Added: request-shield 0.4.0 (tag v0.4.0) bundled as single files in
  `lib/requestshield/`: the core, statistics, API, firewall pages and HTTP cache.
- Added: `bootstrap/hook.php` for `config.php`: filters every request under
  PHP-FPM before the kernel and the HTTP cache's early exit, and under
  Exponential Velocity through `EXP_REQUEST_PREPEND_FILE`.
- Added: `expRequestShield`: the main rule file from `EXP_REQUEST_SHIELD_RULES`,
  `settings/request-shield/request-shield.rules` or the extension's default; the
  compiled settings in `var/request-shield/cache/`; `var/request-shield/PAUSED`
  switches the shield off; under Velocity the library's exit signal passes
  through, so a refusal, the browser check and the shield's own pages answer
  exactly as under PHP-FPM (same headers, no false "shield failed" in the log).
- Added: the default main rule file (enforce mode: on as installed; the store and log in
  `var/request-shield/`, the library's own pages closed to all but the server)
  and the library's Exponential rules.
- Added: Setup > Request shield (module `requestshield`, policy
  `requestshield/read`): switches on the dashboard (policy `requestshield/manage`:
  pause and switch on, enforce, monitor, off; with a backup of the rule file,
  a compile check and a log of who switched what), a dashboard with a chart of the decisions per hour, the
  log by period and decision, the rule files. Templates for admin4, adminui and
  the classic admin design, light and dark.
- Added: `bin/request-shield`, the library's command line with every part loaded.
- Added: a PHP 7.4 build of the library (`lib/requestshield/php74/`, syntax
  downgraded by Rector), loaded below PHP 8.0: the extension supports PHP 7.4 to 8.5.
- Added: `bin/update-library.sh`, which builds the library and its PHP 7.4 build
  from a release tag and checks the rules on every PHP named.
- The extension is licensed GPL-2.0-or-later; the bundled request-shield files
  stay MIT.
