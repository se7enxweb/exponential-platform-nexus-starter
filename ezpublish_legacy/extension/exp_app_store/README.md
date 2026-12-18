# Exponential App Store

The App Store tab of the Exponential administration: find apps for Exponential, see what the site has installed
and what has an update, and install, update and roll back apps on every node of the site.

- **Discover, Search, Categories, Downloads:** the apps of Packagist.org (the se7enxweb packages first, all of
  Packagist in search), with their versions, downloads and the GitHub release notes of each release.
- **Library:** what this site has installed: composer.lock, vendor/composer/installed.json, the extension
  directories (git working copies with their tag) and the active extensions.
- **Updates:** the installed version of each app against its newest release.
- **Install, update, remove, roll back:** with Composer (through ezupdate: a snapshot of composer.json and composer.lock
  first, put back on failure or rollback) or with git (through git_manager: a clone at the release tag, an update
  to another tag, the earlier checkout restored on rollback). Local changes are refused or stashed. Every node of
  `settings/cluster.ini` runs the same step, then its deploy (autoloads, caches, PHP-FPM, Velocity); a failure on
  one node rolls back the nodes before it. Runs are jobs of expqueue when it is active, with their progress on the
  page.
- **Remove:** from an app's page or the Library, after a confirmation page; refused when another active extension or
  package needs the app; the extension is switched off, the package removed with Composer (nothing else may move) or
  the folder moved aside, and a rollback puts it all back.
- **Sources:** a source is a class; Packagist.org and Composer repositories (Satis, Private Packagist, the coming
  packages.exponential.earth registry) are built in. Answers are cached; a systemd timer refreshes them.
- **Policies:** `appstore/read` (see the store), `appstore/install` (change the site) and `appstore/buy` (buy apps
  from a store and claim their license keys; see doc/BUYING.md).

The pages are built from the administration's shared components and tokens (light and dark mode, every admin
design), with no inline CSS or script.

## Install

```bash
composer require se7enxweb/exp_app_store
```

Then switch the extension on (Setup > Extensions), regenerate the autoloads, clear the caches, and give the
Administrator role the policies `appstore/*`. The details, the refresh timer and the settings are in
[doc/INSTALL.md](doc/INSTALL.md).

## Documentation

- [doc/buyer-guide.md](doc/buyer-guide.md): finding, buying and installing apps, licenses, refunds, where purchases
  show (German: [doc/ger-de/buyer-guide.md](doc/ger-de/buyer-guide.md))
- [doc/BUYING.md](doc/BUYING.md): buying from the admin, the technical flow and its settings
- [doc/INSTALL.md](doc/INSTALL.md): installing the extension and the refresh timer
- [doc/CONFIGURATION.md](doc/CONFIGURATION.md): appstore.ini, setting by setting
- [doc/DISPLAY_RULES.md](doc/DISPLAY_RULES.md): which apps the store shows (type, status, allow list, default-installed and
  mass exclusions), the labels Supported, Approved and Deprecated (German: [doc/ger-de/DISPLAY_RULES.md](doc/ger-de/DISPLAY_RULES.md))
- [doc/INSTALLING_APPS.md](doc/INSTALLING_APPS.md): how an install, update and rollback run on every node
- [doc/SOURCES.md](doc/SOURCES.md): the sources and how to add one
- [doc/COMMAND_LINE.md](doc/COMMAND_LINE.md): bin/php/appstore.php
- [doc/ARCHITECTURE.md](doc/ARCHITECTURE.md): the classes, views and templates
- [doc/app-store-api.md](doc/app-store-api.md): the App Store API (catalogue, app, purchases, masked license keys, runs) over REST
  and GraphQL (German: [doc/ger-de/app-store-api.md](doc/ger-de/app-store-api.md))
- [doc/CHANGELOG.md](doc/CHANGELOG.md)

## License

GNU General Public License v2.0 or later, see [LICENSE](LICENSE).
Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.

**Official status:** Officially Supported for Exponential 6.
