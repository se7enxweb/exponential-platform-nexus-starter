# Changelog

## 1.1.9 (2026-12-16)

- Added: Apps for phones, desktops and the browser. The source type `apps` (`expAppStoreClientAppsSource`) reads them
  from a JSON feed (`share/client-apps.json`). It lists the Exponential App with a download per platform (Android,
  macOS, Windows, Linux, the web) in the new category "Apps for phones, desktops and the web". Their page shows
  "Get the app" instead of Install, and the installer refuses them. `[DisplayRules] AllowClientApps` (enabled)
  lets the type `exponential-client-app` through the type gate. See [SOURCES.md](SOURCES.md), "Apps".
- Added: `se7enxweb/exp_app_connect` on the approved list, in Data > Web services and APIs. It is the extension that
  prepares a site for the app.

## 1.1.8 (2026-12-05)

- Added: The feature set `appstore` of the Exponential API contract ([app-store-api.md](app-store-api.md), German
  [ger-de/app-store-api.md](ger-de/app-store-api.md)), on a kernel with the operation catalogue: `appstore.categories`,
  `appstore.catalogue` (words, category, official status, paid) and `appstore.app` (stable releases with their PHP
  compatibility, license, offers) for everybody, through the display rules exactly like the store's pages;
  `appstore.purchases` and `appstore.licenses` (masked, never the full key) for their buyer, every one for
  `appstore/install`; `appstore.installStatus` (the runs, without their specification) for `appstore/install`.
  What this site has installed is answered only to `appstore/read`. Read-only: buying and installing stay in the
  administration. Registered in `settings/rest.ini.append.php`, off until a siteaccess sets
  `[ApiOperationSettings] EnabledSetList[]=appstore`; on an older kernel nothing changes.
- Updated: A claimed license records its buyer (`user_id` in `licenses.json`), so the API answers a buyer their own
  purchases. Licenses claimed before keep no buyer and are seen with `appstore/install` only.

## 1.1.7 (2026-12-04)

- Updated: an app's page takes its versions and type (with its license, keywords, installer name and latest release)
  from the Composer v2 metadata (`p2/<name>.json`), as the catalogue does. Packagist's CDN keeps `/packages/<name>.json`
  for 12 hours, so a package registered a moment before had no type there and its page was refused as hidden
  although the store listed it. That answer now gives only the counters and the dev branches.

## 1.1.6 (2026-12-04)

- Updated: `[DisplayRules] ApprovedPackages[]` is the App Store list of the official status list, approved by the
  owner on 2026-12-03: 198 packages (196 with the list, then ezcurlgateway and exp_static_html_imports), with
  `PackageStatus[]` for each one. It replaces the interim list of eleven; expmcp stays on it.
- Updated: sevenx_smarty is installed by default (owner, 2026-12-03) and is on `DefaultInstalledPackages[]`.
- Updated: `[Categories]` is the store's new taxonomy: twelve categories (Content and editing, Layout and design, Media
  and files, Search and SEO, Commerce and payments, Communication and community, Forms and surveys, Import, export
  and integration, Users, security and privacy, Performance and caching, Administration and developer tools,
  Languages and multisite) with 26 subcategories.
- Added: `[Categories] Packages[<vendor/name>]` places an app by name in a subcategory (`SubcategoryList[]`,
  `SubcategoryOf[]`) or a category; the keywords decide only for an app the list does not place. A category page has
  a tab per subcategory (`(sub)/<id>`), and an app's page names its subcategory in the path and the category badge.
  The cached catalogue and the approved extras are rebuilt when the placement changes.
- Updated: the stores' answers about an app ([Market] Stores: the offers on an app page, the entry of a paid app such as
  expmcp) are kept like the sources' answers: a page request never waits for a store when an answer is kept, however
  old, and the refresh timer asks the stores for every listed and approved app, so an app page is fast on its first view.
- Updated: the shipped-metadata test accepts the status of extension.xml as label or value (1.1.5 writes `supported`).

## 1.1.5 (2026-12-03)

- Updated: the official status Supported in ezinfo.php, extension.xml and composer.json, a status line in the README
  and a workflow that lints the PHP files on PHP 8.0 to 8.5.

## 1.1.4 (2026-12-03)

- Updated: the refresh (the timer, bin/php/appstore.php refresh) fetches the page of every app the store lists, not
  only the featured and installed ones, so the first view of an app page no longer waits 6 to 26 seconds for a source.

## 1.1.3 (2026-12-03)

- Fixed: the page of an approved paid app that no source lists (expmcp: sold by both stores, delivered from a registry
  with a license key) answered "App not found" after 13 to 17 seconds although Discover links to it. Its page is now
  built from the answer of the store that sells it (title, summary, price, type, the market page), unless the site holds
  a license key and reads the registry with it.
- Updated: a source's refusal (HTTP 401, 403, 404, 410) is cached for the TTL like an answer, so a page no longer waits
  for the same refusals on every view.

## 1.1.2 (2026-12-03)

- Fixed: Discover's subtitle printed template code (an edit of 1.1.1 had put the empty-state block into it), and the app
  page's "Not in any source" notice was cut in two. A new test (TemplateSyntaxTest) checks every App Store template:
  each block closed, no line starting with an operator, no template code in a translated string.

## 1.1.1 (2026-12-03)

- Added: display rules (appstore.ini [DisplayRules], doc/DISPLAY_RULES.md in English and German): every list of apps
  the site does not have (Discover, Categories, Downloads, Search, an app's page, Featured, the curated entries) passes
  through a type gate (exponential-extension; ezpublish-legacy-extension only with AllowLegacyType), a status gate
  (Supported or Approved; Deprecated never), an owner-reviewed allow list (RequireApproval=enabled, ApprovedPackages[]),
  the exclusion of the packages every installation has (DefaultInstalledPackages[], and with HideKernelRequirements what
  the installation requires through the kernel and php-floor; ExclusionMode=separate or combined; a default-installed
  component package is always hidden) and mass exclusions (ExcludePatterns[] glob or regular expression,
  ExcludeTypes[], ExcludePackages[]), whatever source an app comes from. With the rules on, a search covers the store's
  catalogue after the rules, and a hidden app has no page unless the site has it installed.
- Added: the official status of a package, read from composer.json extra.exponential.status (and replaced-by), ezinfo.php
  'Official status' ('Replaced by'), extension.xml <status>, or the store's own list (PackageStatus[], ReplacedBy[]).
  Library and Updates show it, a deprecated app with what replaces it.
- Added: a read-only Display rules panel on Information: each rule with its settings and how many apps it hides, and the
  lookup "Why is a package shown or hidden?" (appstore/view/information/(vendor)/<v>/(package)/<p>).
- Updated: the list in force (owner, 2026-12-03): RequireApproval=enabled with eleven packages on the allow list
  (sevenx_payment_stripe, sevenx_paypal, ezauthorize, sevenx_valkey_cache, sevenx_valkey, ticketsystem, ezpm, adminaid,
  bcurlaliaswithdash, cjw-bootstrap5, expmcp), none installed by default in Exponential 6.0.15, their labels in
  PackageStatus[]; DefaultInstalledPackages[] holds the 49 se7enxweb requirements of the 6.0.15 kernel and the 42
  packages of the php-floor lines, and HideKernelRequirements adds what the installation itself requires.
- Updated: one package type on every surface: [Source_packagist] Types[] lists only exponential-extension (it listed six
  types, libraries, kernels and metapackages among them).
- Added: an approved paid app that no public source lists (expmcp, delivered from a registry with a license key) shows
  in Discover from the answer of a store that sells it ([Market] Stores, market/api/app with the package's type).
- Added: the fourth official status, Official Community Project (composer.json "community", ezinfo.php 'Community
  Project'): published on Packagist and the registries, never shown in the stores unless ShowCommunity=enabled (default
  disabled, for later, case by case); an installed one stays in Library and Updates.
- Updated: approved apps no source's catalogue holds (another vendor, a paid app) are kept in
  <var>/appstore/approved-extras.json, built only when that list of names changes and renewed by the refresh timer, so
  Discover, Search and Categories stay fast with an allow list of some 250 packages.
- Updated: a deprecated package is shown nowhere, not even in Library and Updates; every other installed package stays
  there, approved or not.
- Added: eZ Platform, Ibexa and Exponential Platform bundles are not offered at this time (owner, 2026-12-03): the rule
  platform-bundle hides the types symfony-bundle, ezplatform-bundle and ibexa-bundle and the names of
  PlatformBundlePatterns[] (se7enxweb/exponential-platform*, */*-bundle, ezsystems/*, ibexa/*, */ez*-bundle,
  */ezplatform*, */ibexa*, netgen/*-bundle); ShowPlatformBundles=enabled offers them later.
- Added: every app card and app page shows its official status (Supported, Approved) with the shared badge, and the
  compatibility "Exponential 6"; Supported apps come before Approved ones in Discover, a category and the search, and
  fill the featured row after the [Featured] Apps[].
- Added: the Develop page says how a package gets listed: a request on a store site (market/listing), a review, then
  the owner's approval.
- Updated: exp_app_store states its own status (Supported) in composer.json, ezinfo.php and extension.xml.

## 1.1.0 (2026-12-02)

- Added: buying an app from the admin (policy appstore/buy, appstore.ini [Market] Stores): an app page shows what the
  stores (exp_app_market) sell of it, with price, warranty, support and guarantees, and a Buy button that opens the
  store's checkout. Back at appstore/bought the license key is claimed from that store only, kept in the secret store as
  appstore_license_<vendor>_<name>, and the app installs itself on every node with Composer. Without the policy, a
  user asks the site's administrators by mail (appstore/request).
- Added: licensed Composer installs and updates: the registry of the key joins composer.json's repositories, and the
  key reaches Composer in COMPOSER_AUTH for that run only (never a file, never the run's log). A private app no source
  lists is read from the registry with the site's key, so its page, installs and updates work.
- Added: a bundle's license key is kept for every package of the bundle: when the store's claim names a bundle, the
  same key goes into the secret store under each of its packages, so each installs and updates as a licensed app.
- Added: a buyer guide in English and German (doc/buyer-guide.md, doc/ger-de/buyer-guide.md), linked from the README;
  the Help control of appstore/buy, appstore/bought and appstore/request opens it in the help center.
- Fixed: the purchase flow's notices (appstore/bought, appstore/request) show once on the next App Store page.

## 1.0.2 (2026-12-02)

- Fixed: a page of Downloads holds [AppStore] DownloadsPerPage apps (48), so a store whose own Downloads page shows
  one page of the ranking lists as many apps as before 1.0.1.

## 1.0.1 (2026-12-02)

- Fixed: the store renders fast for its visitors: the curated entries are kept in <var>/appstore/curated.json until
  the directory changes ([Curated] CacheTTL, 3600 s at most) and built by the refresh; an app's page fetches only
  its own hand-written text. An anonymous visitor no longer gets a session (and its cookie) from the store's view,
  so a cache can keep its public pages.
- Fixed: the App Store's script loads again (the view kept the persistent variable the templates fill): the shelf
  arrows, confirmations, a run's progress and the left column tab work.
- Added: every table sorts by its column headings, on the server with the view parameters (sort) and (order),
  keeping the filter and the page; versions by version_compare, dates as dates, counts as numbers.
- Added: every app in the lists (Categories, search, Downloads, Library) has Open, Install, Update, Remove and its
  source; Install and Update without a version take the newest stable release.
- Added: every package the store lists links to its app page; a package no source knows (or a plain local
  extension, app-detail/(extension)/<dir>) shows a "Not in any source" page instead of an error.
- Added: the shelves scroll with a slim slider and are dragged with the mouse; Categories has cards and a sortable
  table; Develop has a "Join the community" section.
- Fixed: the tables fit their column (no sideways scroll); Discover's banners stay dark in dark mode; package names
  in the tables are links (an include parameter called name had swallowed them).

- Added: curated content (appstore.ini [Curated], expAppStoreCurated): the site's hand-written entries, such as an
  extension directory of content objects, found by package name and shown on the app's page above the sources' data
  and on Discover by their directory category; entries without a package are "not yet packaged". Off by default.
- Added: appstore.ini [Install] Enabled=disabled with DisabledNote: a site browses the store and installs nothing from
  the administration (every install button and run shows the note), for sites whose other nodes an install cannot
  reach yet.

## 1.0.0 (2026-12-01)

- Added: the App Store tab in every admin design (admin, admin3, admin4, admin4l), with its own navigation:
  Discover, Search, Library, Updates, Downloads, Categories, Sources, History, Develop, Information.
- Added: dynamic mode on Packagist.org: the catalogue of the se7enxweb packages, search of all of Packagist,
  versions, downloads and GitHub release notes; a source abstraction with the packagist and composer types.
- Added: the cache of the sources' answers (appstore.ini [Cache]) and a systemd timer that refreshes it.
- Added: installs, updates and rollbacks on every node of settings/cluster.ini with Composer (ezupdate snapshots)
  or git (git_manager working copies), local changes refused or stashed, as jobs of expqueue or within the
  request, followed live on the run's page, then the deploy of each node.
- Added: the policies appstore/read and appstore/install.
- Added: Update (adopt into Composer) for an app installed as plain files: its local edits are refused or carried
  over onto the Composer install, and a rollback puts the plain folder back.
- Added: Remove for apps, from the app page and the Library through a confirmation page, on every node: the extension
  switched off first, Composer packages removed through the guarded update (refused when another package would
  move), git and plain folders moved into the run's folder; refused when another active extension or package needs
  the app; a rollback puts everything back.
- Fixed: adopting into Composer treats a node whose folder is empty or missing as a fresh install there, and never
  applies the files a folder lacks as deletions.
- Added: a tree sync between the nodes is held during a run (var/appstore/sync.hold) and is given the paths each run
  changed (var/appstore/sync-writeback.list), so a mirror pulled with --delete neither copies a half-done state in
  nor undoes the run; the adopt step counts files that already carry the edits as applied.
- Updated: the prototype's screens rebuilt from the administration's shared components and tokens, light and dark,
  without inline CSS; the mockup's stylesheet, Tabler icons and Splide are no longer needed.
