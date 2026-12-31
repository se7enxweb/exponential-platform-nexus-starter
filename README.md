# Exponential Platform Nexus Starter, 2.x line (v6: Exponential Platform DXP v3.0, Symfony 8)

[![PHP](https://img.shields.io/badge/PHP-8.4%20to%208.6%20tested-8892BF?logo=php&logoColor=white)](https://php.net)
[![Symfony](https://img.shields.io/badge/Symfony-8%20(7x%20Synergy%208.2)-000000?logo=symfony&logoColor=white)](https://symfony.com)
[![Exponential Platform DXP](https://img.shields.io/badge/Exponential%20Platform%20DXP-v3.0-orange)](https://github.com/se7enxweb/exponential-platform-dxp)
[![License: GPL v2 or Ibexa BUL](https://img.shields.io/badge/License-GPL%20v2%20or%20Ibexa%20BUL-blue.svg)](LICENSE)

This repository is the **ready-to-run starter** of [Exponential Platform Nexus](https://github.com/se7enxweb/exponential-platform-nexus): a built copy of a
complete Exponential Platform Nexus installation. Everything a fresh installation produces is committed
(Composer packages, the Exponential 6 (Legacy) kernel, built front-end assets and a demo database on
SQLite), so a clone runs with PHP alone, without Composer, Yarn, Node.js or a database server.

Use it to look at Exponential Platform Nexus, to demonstrate it, or as a known-good reference tree. To
start a project you will develop further, install [se7enxweb/exponential-platform-nexus](https://github.com/se7enxweb/exponential-platform-nexus) itself
with Composer (see "Developing a Project" below).

> **This is the 2.x line** (branch `2.x`), the v6 line: the starter built from Exponential Platform Nexus 6.x on
> Exponential Platform DXP v3.0 and Symfony 8 (through 7x Synergy 8.2). It has no release and no build of its own
> yet. Its first release, **2.0.0.0**, is built from [Exponential Platform Nexus v6.0.0.0](https://github.com/se7enxweb/exponential-platform-nexus/releases/tag/v6.0.0.0), which is released.
> Until then, the committed tree on this branch is the 1.x build of release 1.0.0.3 (Symfony 7.4 LTS), described
> under "The Committed Tree" below. The maintained v5 line is branch [`1.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/1.x).

---

## Table of Contents

1. [Release Lines](#release-lines)
2. [The Committed Tree](#the-committed-tree)
3. [What Exponential Platform Nexus Contains](#what-exponential-platform-nexus-contains)
4. [Requirements](#requirements)
5. [Access Points](#access-points)
6. [Working With the Tree](#working-with-the-tree)
7. [Developing a Project](#developing-a-project)
8. [Documentation](#documentation)
9. [Issues, Help and Contributing](#issues-help-and-contributing)
10. [Who is 7x](#who-is-7x)
11. [Copyright](#copyright)
12. [License](#license)

---

## Release Lines

The starter has one branch per major line of Exponential Platform Nexus. Pick the branch, or a release tag
made from it, for the line you want to run.

| Branch | Exponential Platform Nexus | Exponential Platform DXP | Ibexa base | Symfony | PHP | Releases | Status |
|--------|----------------------------|--------------------------|------------|---------|-----|----------|--------|
| [`1.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/1.x) | [1.3.0.x](https://github.com/se7enxweb/exponential-platform-nexus/tree/1.3.0.x), the v5 line | DXP 5 (`se7enxweb/exponential-platform-dxp` ~0.0.0.6, core 5.1.x) | Ibexa 5 OSS | 7.4 LTS | 8.4 to 8.6 (built on 8.4; booted on 8.4, 8.5 and 8.6 for every change) | 1.0.0.x | Maintained: rebuilt for each Exponential Platform Nexus 1.3.0.x release that brings fixes or security updates |
| [`2.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/2.x) | [6.x](https://github.com/se7enxweb/exponential-platform-nexus/tree/6.x), the v6 line (released: [v6.0.0.0](https://github.com/se7enxweb/exponential-platform-nexus/releases/tag/v6.0.0.0)) | DXP v3.0 (`se7enxweb/exponential-platform-dxp` 6.0 line, v6.0.0.1) | Ibexa 6 OSS | 8, through 7x Synergy 8.2 | 8.4 to 8.6 tested (Exponential Platform Nexus 6.x CI); Exponential Platform DXP v3.0 targets 8.4 to 8.7 | 2.0.0.x | Pending: no release yet. 2.0.0.0 is built from Exponential Platform Nexus v6.0.0.0; from then on 2.x is the current line |
| [`main`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/main) | 1.3.0.x | as `1.x` | Ibexa 5 OSS | 7.4 LTS | 8.4 to 8.6 | none of its own | Kept for existing clones; holds the 1.x tree as of 1.0.0.3 |

### The v5 line and the v6 line

Both lines run two kernels side by side on one database: the Exponential Platform DXP kernel (Symfony, Twig,
the admin at `/adminui/`, REST and GraphQL) and the Exponential 6 (Legacy) kernel (the classic templates and
the Exponential 6 admin), connected through `se7enxweb/legacy-bridge`. Both ship Exponential Platform Layouts and the
media site demo. They differ in the platform underneath:

- **v5 line (branch `1.x`)**: Exponential Platform Nexus 1.3.0.x on Exponential Platform DXP 5, built on Ibexa 5
  OSS and Symfony 7.4 LTS. This is the stable line with released builds.
- **v6 line (branch `2.x`)**: Exponential Platform Nexus 6.x on Exponential Platform DXP v3.0, built on Ibexa 6 OSS
  and Symfony 8. 7x Synergy 8.2 supplies the Symfony 8 components the platform needs. PHP 8.4.1 is the minimum,
  as on the v5 line. Exponential Platform Nexus v6.0.0.0 is released; the starter build 2.0.0.0 follows.

A project moves from the v5 line to the v6 line by upgrading its Exponential Platform Nexus installation from
1.3.0.x to 6.x, not by switching starter branches.

### Release numbering

- **1.0.0.x** releases are built from the v5 line (Exponential Platform Nexus 1.3.0.x) on branch `1.x`.
- **2.0.0.x** releases are built from the v6 line (Exponential Platform Nexus 6.x) on branch `2.x`. The first one,
  2.0.0.0, is built from Exponential Platform Nexus v6.0.0.0.
- Only the last position counts up: `1.0.0.9` is followed by `1.0.0.10`, not `1.0.1.0`. Tags have no `v` prefix.
- A published release is never changed. A correction is published as the next release.
- The notes of each release name the Exponential Platform Nexus release it was built from.

### Installing a line

The v5 line (branch `1.x`), the built tree:

```bash
git clone --depth 1 --branch 1.x https://github.com/se7enxweb/exponential-platform-nexus-starter.git
# or a fixed release, for example: --branch 1.0.0.3
cd exponential-platform-nexus-starter
php bin/install-legacy-links --demo-files
php bin/console cache:clear
php -S 127.0.0.1:8000 -t public public/index.php
```

The v6 line (branch `2.x`): until 2.0.0.0 is released there is no built tree for this line. To try the v6 line
now, install the released Exponential Platform Nexus v6.0.0.0 on PHP 8.4 or later, with Composer and Node.js 24:

```bash
git clone --branch v6.0.0.0 https://github.com/se7enxweb/exponential-platform-nexus.git
cd exponential-platform-nexus
# set DATABASE_URL in .env.local (MariaDB / MySQL, PostgreSQL or SQLite)
composer install
php bin/install-legacy-links
php bin/console exponential:install exponential-media --no-interaction
yarn install
composer run-script ibexa-assets
```

Once 2.0.0.0 is released, the v6 starter installs like the v5 one, with `--branch 2.x` (or `--branch 2.0.0.0`).

---

## The Committed Tree

Until 2.0.0.0, the tree on this branch is the 1.x build (v5 line).

Release **1.0.0.3** is built from **Exponential Platform Nexus 1.3.0.13** (the v5 line) on Exponential Platform
DXP v0.0.0.6 (`se7enxweb/exponential-platform-dxp ~0.0.0.6`), with:

- the Exponential Platform DXP kernel: `se7enxweb/exponential-platform-dxp-core` 5.1.2 and
  `se7enxweb/site-bundle` 5.1.0;
- the Exponential 6 (Legacy) kernel next to it, through `se7enxweb/legacy-bridge` 5.0.15 and the database
  translator `se7enxweb/sevenx_exponential_platform_v5_database_translator` dev-main (66d59423f9);
- Exponential Platform Layouts 2.0 with the media site demo content.

What is committed:

| Path | Contents |
|------|----------|
| `vendor/` | Every Composer package, installed on PHP 8.4 |
| `ezpublish_legacy/` | The Exponential 6 (Legacy) kernel with its generated autoloads (no caches or logs) |
| `public/` | Published bundle and Exponential 6 assets (relative symlinks) and the built front-end assets |
| `var/data_dev.db` | The media site demo on SQLite, used by both kernels |

No audit keys are committed: every installation creates its own on its first requests.

Run it:

```bash
php bin/install-legacy-links --demo-files
php bin/console cache:clear
php -S 127.0.0.1:8000 -t public public/index.php
```

`--demo-files` copies the pictures and files of the demo from `vendor/` to `src/LegacyRoot/var/site/storage`,
about 100 MB. It does so only while that directory holds no files, and never replaces a file.
Git does not keep this directory: if you deploy your project with Git, copy and back up the files in it separately.

PHP's built-in server sends every request through Symfony, which is enough for a quick check. For the full
site with its static files served directly, use the Symfony CLI (`symfony server:start`) or a web server with
`public/` as the document root ([Apache](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/apache2/media-site-vhost.conf) and
[Nginx](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/nginx/media-site.conf) examples are in `doc/`).

How the tree is made and checked:

- The **Rebuild the starter** workflow (`.github/workflows/rebuild.yml`) builds it in GitHub Actions on PHP 8.4:
  `composer install` of the Exponential Platform Nexus release, the media site demo installed on SQLite, the
  project scripts and the front-end assets. It commits the result to a branch and opens a pull request.
- The **Starter check** workflow (`.github/workflows/starter-check.yml`) boots the committed tree, without
  Composer, Yarn or a database server, on PHP 8.4, 8.5 and 8.6 for every pull request. The front page, the
  Exponential Platform DXP admin login, the Exponential 6 front end and the Exponential 6 admin login must all
  answer HTTP 200.

---

## What Exponential Platform Nexus Contains

Exponential Platform Nexus is the 7x distribution of Exponential Platform DXP with a complete demo site. It
combines:

- **Exponential Platform DXP**: the content repository (content classes, versions, translations, locations),
  the admin at `/adminui/`, REST API v2 and GraphQL, on Symfony.
- **The Exponential 6 (Legacy) kernel**: the classic Exponential templates, modules and admin, running on the
  same content through `se7enxweb/legacy-bridge`.
- **Exponential Platform Layouts 2.0**: the page builder, with its admin at `/nglayouts/admin` and the content browser
  for picking content into blocks.
- **The media site demo**: a content model and demo content for two sites (Fit and Healthy, `fh_eng`, the
  default; and Bold Agency, `bold_eng` and `bold_ger`), with tags, information collection (contact forms) and
  the site API used by the templates.
- **7x maintained packages** (`se7enxweb/*`): forks of the upstream bundles that run on current PHP, Twig and
  Webpack Encore releases. They are installed under their own names in `vendor/se7enxweb/`.

---

## Requirements

To run the committed tree:

| Component | 1.x (v5 line) | 2.x (v6 line, from 2.0.0.0) |
|---|---|---|
| PHP | 8.4 (from 8.4.1), 8.5 or 8.6 | 8.4, 8.5 or 8.6 (tested); 8.7 is the target of Exponential Platform DXP v3.0 |
| PHP extensions | gd, curl, intl, xsl, xml, mbstring, ctype, iconv, zip, pdo_sqlite | the same |
| Web server | PHP's built-in server for a quick check; Symfony CLI, Apache 2.4 or Nginx for the full site | the same |

To develop a project with Exponential Platform Nexus (see below) you also need Composer 2, Node.js 22 with
Yarn 1.22 (through `corepack enable`), and, instead of SQLite, optionally MySQL 8.0+, MariaDB 10.3+ or
PostgreSQL 14+.

---

## Access Points

With the built-in server from "The Committed Tree" running on `http://127.0.0.1:8000`:

| Path | What it is |
|---|---|
| `/` | The Fit and Healthy demo site (`fh_eng`); `/bold_eng/` and `/bold_ger/` serve the Bold Agency site |
| `/adminui/login` | Exponential Platform DXP admin |
| `/legacy_site/` | The Exponential 6 (Legacy) front end |
| `/legacy_admin/user/login` | The Exponential 6 (Legacy) admin |
| `/nglayouts/admin` | Exponential Platform Layouts admin |
| `/api/ibexa/v2/` | REST API v2 (session authentication) |
| `/graphql` | GraphQL endpoint |

The demo administrator is `admin` with the password `publish`. **Change the password before the site can be
reached by anyone else.**

---

## Working With the Tree

```bash
php bin/console cache:clear                                   # clear the cache (dev environment)
php bin/console cache:clear --env=prod                        # clear the production cache
php bin/console exponential:reindex                           # rebuild the search index
php bin/console ibexa:graphql:generate-schema                 # regenerate the GraphQL schema
php bin/console lexik:jwt:generate-keypair                    # create the keys for JWT authentication (optional)
php bin/console fos:httpcache:invalidate:tag ez-all           # purge every tagged response from the HTTP cache
php bin/console ezpublish:legacy:script bin/php/ezcache.php --clear-all   # clear the Exponential 6 caches
```

Front-end assets are committed already built. To rebuild them after a change (Node.js 22 and Yarn 1.22):

```bash
corepack enable
yarn install
yarn build:prod      # the site assets, minified
yarn ibexa:build     # the Exponential Platform DXP admin assets
```

---

## Developing a Project

The starter is a built tree, not a project template. To build your own site, start from
[se7enxweb/exponential-platform-nexus](https://github.com/se7enxweb/exponential-platform-nexus) on the branch of your line, `1.3.0.x` (v5) or `6.x` (v6),
and install it with Composer. The step-by-step guide is [doc/INSTALL.md](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/INSTALL.md);
the full guide to installing, configuring, serving and operating a site is [the book](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/README.md).

---

## Documentation

- [doc/INSTALL.md](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/INSTALL.md): a working installation of any line in the fewest safe steps.
- [The book](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/README.md): requirements, installing, the demo site and Exponential
  Layouts, serving the site with Exponential Velocity or another web server, databases, configuration, the front
  end, operations, [upgrading between lines](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/11-upgrading-between-lines.md),
  [migrating a site in](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/12-migrating-into.md),
  [troubleshooting](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/13-troubleshooting.md) and
  [security hardening](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/book/14-security-hardening.md). Read chapter 14 before a site goes live.
- [doc/sevenx/INSTALL.md](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/sevenx/INSTALL.md): the 7x installation and operations guide,
  including the 7x maintained packages and database conversion between SQLite, MySQL and PostgreSQL, and from Oracle to
  PostgreSQL.
- [doc/netgen/](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/2.x/doc/netgen): notes on the front-end build, search suggestions and content
  migrations of the media site demo.
- Web server examples: [Apache](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/apache2/media-site-vhost.conf),
  [Nginx](https://github.com/se7enxweb/exponential-platform-nexus-starter/blob/2.x/doc/nginx/media-site.conf).
- Online: [doc.exponential.earth](https://doc.exponential.earth).

---

## Issues, Help and Contributing

- Problems with Exponential Platform Nexus itself: [Exponential Platform Nexus issues](https://github.com/se7enxweb/exponential-platform-nexus/issues).
- Problems with the starter (the build, the README, the workflows): [starter issues](https://github.com/se7enxweb/exponential-platform-nexus-starter/issues).
- Security issues: report them privately to [security@exponential.one](mailto:security@exponential.one).
- Changes to Exponential Platform Nexus go to its repository, as a pull request against `1.3.0.x` (v5) or `6.x`
  (v6). Changes to a 7x maintained package go to that package's repository first. The starter picks them up with
  its next rebuild.
- Changes to the starter itself go as a pull request against `1.x` or `2.x`.
- Help: [share.exponential.earth](https://share.exponential.earth) (forums),
  [t.me/exponentialcms](https://t.me/exponentialcms) (chat), [platform.exponential.earth](https://platform.exponential.earth).
- Commercial support: [support.exponential.earth](https://support.exponential.earth).

---

## Who is 7x

[7x](https://se7enx.com) is the North American company that develops, supports and hosts Exponential Platform
and its related open source projects. It has supported Exponential customers for over 24 years, before 2022 as
Brookins Consulting. 7x offers support subscriptions, hosting on [exponential.earth](https://exponential.earth),
custom development, migrations, upgrades and training.

---

## Copyright

Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.

Copyright (C) 1999-2025 Ibexa AS (formerly eZ Systems AS). All rights reserved.

Copyright (C) 2013-2026 Netgen. All rights reserved.

The bundled packages in `vendor/` and the Exponential 6 (Legacy) kernel in `ezpublish_legacy/` keep the
copyright notices of their own authors.

---

## License

This source code is available separately under the following licenses, as stated in the
[LICENSE](LICENSE) file:

**A - Ibexa Business Use License Agreement (Ibexa BUL)**, version 2.4 or later versions (as license terms
may be updated from time to time). Ibexa BUL is granted by having a valid Ibexa DXP subscription, as
described at https://www.ibexa.co/product. For the full Ibexa BUL license text, see the
[LICENSE-bul](LICENSE-bul) file in the root of this source code, or
https://www.ibexa.co/software-information/licenses-and-agreements (latest version applies).

**AND**

**B - GNU General Public License, version 2**. Grants a copyleft open source license with ABSOLUTELY NO
WARRANTY. For the full GPL license text, see the [LICENSE](LICENSE) file in the root of this source code, or
https://www.gnu.org/licenses/old-licenses/gpl-2.0.html.

The bundled packages in `vendor/` are distributed under their own licenses, named in each package's
`composer.json`.

## Custom tags

The Exponential Platform custom tag library
([`se7enxweb/exponential-platform-custom-tags-bundle`](https://github.com/se7enxweb/exponential-platform-custom-tags-bundle), branch 6.x) is an optional
package: ready-made rich text tags with typed attributes, nesting rules, English and German labels and accessible
templates. A release contains it when its `composer.lock` lists it; otherwise you add it with Composer. See
[doc/custom-tags.md](doc/custom-tags.md) (Deutsch: [doc/ger-de/custom-tags.md](doc/ger-de/custom-tags.md)).
