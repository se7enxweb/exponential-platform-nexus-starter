# Exponential Platform Nexus Starter Distribution (2.x line: Platform 6 and Exponential 6; Symfony 8; Pending its first release)

[![PHP](https://img.shields.io/badge/PHP-8.4%2B-8892BF?logo=php&logoColor=white)](https://php.net)
[![Symfony](https://img.shields.io/badge/Symfony-8-000000?logo=symfony&logoColor=white)](https://symfony.com)
[![Platform](https://img.shields.io/badge/Platform-6%20OSS-orange)](https://github.com/se7enxweb)
[![License: GPL v2 or Ibexa BUL](https://img.shields.io/badge/License-GPL%20v2%20or%20Ibexa%20BUL-blue.svg)](LICENSE)

> **Exponential Platform Nexus v5** is the **7x fork and customization** of the
> Netgen Media Site blueprint for Ibexa DXP v5 (Open Source edition). It runs on
> **Symfony 7.4 LTS**, **PHP 8.4+** (tested on PHP 8.5), and ships with a suite of
> **7x-maintained forks** that fix upstream incompatibilities with PHP 8.4, Twig 3.24,
> and Webpack Encore 5.x. This repository is the starting skeleton for all new
> Nexus-branded Exponential Platform v5 projects.

---

> **This is the 2.x line** (branch `2.x`): the starter for Exponential Platform Nexus 6.x, the v6 line
> (DXP v3.0 on Platform 6, Symfony 8 through 7x Synergy 8.2, PHP 8.4 and later). It has no release and no build
> of its own yet: its first release, **2.0.0.0**, follows Exponential Platform Nexus 6.0.0.0. Until that first
> rebuild, the tree on this branch is the 1.x build, release 1.0.0.3, and the sections below describe that v5
> build; the 2.0.0.0 rebuild brings them to the v6 line. The maintained v5 line is on branch [`1.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/1.x).

## Release Lines

This starter has one branch per major line of Exponential Platform Nexus. Pick the branch, or a
release tag of it, that matches the line you want to run.

| Branch | Exponential Platform Nexus | Exponential Platform DXP / Ibexa base | Symfony | PHP | Releases | Status |
|--------|----------------------------|---------------------------------------|---------|-----|----------|--------|
| [`1.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/1.x) | [1.3.0.x](https://github.com/se7enxweb/exponential-platform-nexus/tree/1.3.0.x), the v5 line | DXP 5 (`se7enxweb/exponential-platform-dxp` ~0.0.0.6, Platform v5 on Ibexa 5 OSS), with the Exponential 6 (Legacy) kernel | 7.4 LTS | 8.4, 8.5, 8.6 | 1.0.0.x | Maintained: rebuilt on every Nexus 1.3.0.x release for fixes and security updates |
| [`2.x`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/2.x) | [6.x](https://github.com/se7enxweb/exponential-platform-nexus/tree/6.x), the v6 line (6.0.0.0 pending) | DXP v3.0 (`se7enxweb/exponential-platform-dxp` 6.0 line, v6.0.0.1, Platform 6 on Ibexa 6), with the Exponential 6 (Legacy) kernel | 8, through 7x Synergy 8.2 | 8.4 and later | 2.0.0.x | Pending: no release yet. 2.0.0.0 follows Exponential Platform Nexus 6.0.0.0; from then on 2.x is the current line |
| [`main`](https://github.com/se7enxweb/exponential-platform-nexus-starter/tree/main) | 1.3.0.x | as `1.x` | 7.4 LTS | 8.4, 8.5, 8.6 | none of its own | Kept for existing clones; it holds the 1.x tree as of 1.0.0.3. New 1.0.0.x releases are made from `1.x` |

### Release numbering

- **1.0.0.x** releases are built from the v5 line (Exponential Platform Nexus 1.3.0.x) on branch `1.x`.
- **2.0.0.x** releases are built from the v6 line (Exponential Platform Nexus 6.x) on branch `2.x`. The first one,
  2.0.0.0, is built from Exponential Platform Nexus 6.0.0.0 once that is released.
- Only the last position counts up: `1.0.0.9` is followed by `1.0.0.10`, never by `1.0.1.0`.
  Tags carry no `v` prefix. A published release is never changed; a correction is the next release.
- Each release says in its notes which Exponential Platform Nexus release it was built from.

### Installing a line

1.x (v5 line, maintained), the built tree, which runs with PHP alone:

```bash
git clone --depth 1 --branch 1.x https://github.com/se7enxweb/exponential-platform-nexus-starter.git
# or a fixed release: --branch 1.0.0.3
cd exponential-platform-nexus-starter
php bin/console cache:clear
php -S 127.0.0.1:8000 -t public public/index.php
```

2.x (v6 line): until 2.0.0.0 is released there is no built tree for this line, and the `2.x` branch still
holds the 1.x build. To try the v6 line before then, install Exponential Platform Nexus 6.x from source on
PHP 8.4 or later:

```bash
git clone --branch 6.x https://github.com/se7enxweb/exponential-platform-nexus.git
cd exponential-platform-nexus
composer install
php bin/console exponential:install exponential-media --no-interaction
```

Once 2.0.0.0 is out, the starter of the v6 line installs like the 1.x one:
`git clone --depth 1 --branch 2.x https://github.com/se7enxweb/exponential-platform-nexus-starter.git`.

To start a project you will develop further on either line, use
[se7enxweb/exponential-platform-nexus](https://github.com/se7enxweb/exponential-platform-nexus) on its
`1.3.0.x` or `6.x` branch instead of the starter.

---

## The Tree on This Branch Until 2.0.0.0: the 1.x Build, Release 1.0.0.3

This repository is the **ready-to-run starter** of Exponential Platform Nexus. It is a built copy
of the project, not a skeleton: everything a fresh installation produces is committed, so a clone
runs with PHP alone, without Composer, Yarn, Node.js or a database server.

Release **1.0.0.3** is built from **Exponential Platform Nexus 1.3.0.13**, the dual kernel line, on the released
Exponential Platform DXP v0.0.0.6 (`se7enxweb/exponential-platform-dxp ~0.0.0.6`):

- the Platform v5 kernel: `se7enxweb/exponential-platform-dxp-core` 5.1.2 and `se7enxweb/site-bundle` 5.1.0;
- the Exponential 6 (Legacy) kernel next to it, through `se7enxweb/legacy-bridge` 5.0.15 and the
  database translator `se7enxweb/sevenx_exponential_platform_v5_database_translator` 1.0.2;
- Exponential Layouts 2.0 with the media site demo content.

What is committed:

| Path | Contents |
|------|----------|
| `vendor/` | Every Composer package, installed on PHP 8.4 |
| `ezpublish_legacy/` | The Exponential 6 (Legacy) kernel with its generated autoloads (caches and logs excluded) |
| `public/` | Published bundle and legacy assets (relative symlinks) and the built front-end assets |
| `var/data_dev.db` | The media site demo on SQLite, used by both kernels |

Run it:

```bash
git clone --depth 1 https://github.com/se7enxweb/exponential-platform-nexus-starter.git
cd exponential-platform-nexus-starter
php bin/console cache:clear
php -S 127.0.0.1:8000 -t public public/index.php   # quick check: every request goes through Symfony
```

For the full site with its static assets, serve `public/` with the Symfony CLI (`symfony server:start`) or a web server.

Then open `http://127.0.0.1:8000/` (Platform site), `/adminui/login` (Platform admin),
`/legacy_site/` (Exponential 6 site) and `/legacy_admin/user/login` (Exponential 6 admin).
Change the demo administrator's password before exposing the site.
PHP 8.4, 8.5 and 8.6 are supported, with the extensions gd, curl, intl, xsl, xml, mbstring,
pdo_sqlite and zip.

The tree is rebuilt by the **Rebuild the starter** workflow (`.github/workflows/rebuild.yml`) in
GitHub Actions, and every pull request is booted from the committed tree on PHP 8.4, 8.5 and 8.6 by
the **Starter check** workflow. To start a project you will develop further, use
[se7enxweb/exponential-platform-nexus](https://github.com/se7enxweb/exponential-platform-nexus) instead.

---

## Table of Contents

1. [Release Lines](#release-lines)
2. [Project Notice](#project-notice)
3. [Project Status](#project-status)
4. [Who is 7x](#who-is-7x)
5. [What is Exponential Platform Nexus v5?](#what-is-exponential-platform-nexus-v5)
6. [Technology Stack](#technology-stack)
7. [Requirements](#requirements)
8. [Quick Start](#quick-start)
9. [Main Features](#main-features)
10. [Installation](#installation)
11. [Key CLI Commands Reference](#key-cli-commands-reference)
12. [Database Conversion](#database-conversion)
13. [Access Points](#access-points)
14. [Issue Tracker](#issue-tracker)
15. [Where to Get More Help](#where-to-get-more-help)
16. [How to Contribute](#how-to-contribute)
17. [Copyright](#copyright)
18. [License](#license)
19. [Documentation](#documentation)

---

## Project Notice

> "This project is not associated with the original eZ Publish software or its original
> developer, eZ Systems. It is an independent, 7x-driven continuation and customization."

This skeleton is developed and maintained by [7x (se7enx.com)](https://se7enx.com) and
is used as the canonical starting point for client projects built on Exponential Platform
v5 OSS with the Netgen Media Site technology stack.

---

## Project Status

**Pending: branch `2.x`** is the v6 line of this starter, built from Exponential Platform Nexus `6.x` once
6.0.0.0 is released. The maintained v5 line is branch `1.x` (Exponential Platform Nexus `1.3.0.x`).

The Nexus v5 skeleton targets:
- **Symfony 7.4 LTS** new-stack kernel
- **PHP 8.4+** (PHP 8.5 is the tested and recommended runtime)
- **Ibexa DXP 5.x Open Source Edition**
- **Exponential Layouts 2.0.x** with Ibexa Site API integration
- **Netgen Media Site** content model and demo data

Ongoing work focuses on:
- PHP 8.4 / PHP 8.5 full compatibility across all dependencies
- 7x fork maintenance for upstream packages with PHP 8.4 regressions
- Dependency upgrades across Composer and Yarn ecosystems
- Symfony Flex recipe maintenance via `se7enxweb/sevenx-recipes`

---

## Who is 7x

[7x](https://se7enx.com) is the North American corporation driving the continued
development, support, hosting, and community growth of Exponential Platform and related
open source projects. 7x has supported Exponential Platform customers for over 24 years
(previously as Brookins Consulting).

**7x offers:**
- Commercial support subscriptions for Exponential Platform deployments
- Hosting on the Exponential Platform cloud infrastructure (`exponential.earth`)
- Custom development, migrations, upgrades, and training
- Community stewardship via [share.exponential.earth](https://share.exponential.earth)

---

## What is Exponential Platform Nexus v5?

Exponential Platform Nexus v5 is a **Symfony 7.4 LTS application skeleton** combining:

- **Ibexa DXP v5 Open Source Edition** — the Symfony-native content management
  platform providing the content repository, REST API v2, GraphQL, and Platform v5
  Admin UI
- **Netgen Media Site** — a production-grade blueprint skeleton with demo content model,
  Exponential Layouts, Netgen Content Browser, Netgen Information Collection, and the full
  Netgen toolkit for Ibexa
- **7x Customizations** — forks and patches that bring the above upstream packages into
  full PHP 8.4/8.5 and Twig 3.24 compatibility

The skeleton is distributed via the `se7enxweb/exponential-platform-nexus` GitHub
repository and is composed using the `se7enxweb/exponential-platform-dxp` Composer
metapackage.

### What the 7x Customizations Solve

Upstream packages in the Netgen / Ibexa ecosystem had several incompatibilities with
PHP 8.4, Twig 3.24, and Webpack Encore 5.x that were not fixed upstream at the time of
this project's initial deployment. The 7x forks are the permanent fix:

- **PHP 8.4 `private(set)` property modifier** — PHP 8.4 introduced the `private(set)`
  syntax for asymmetric property visibility. Twig 3.24's attribute resolver uses
  `ReflectionProperty::isInitialized()` before falling back to method lookup. Properties
  declared with `private(set)` fail this check, causing Twig to never find getter methods
  and throw `"Call to undefined method"` errors. The `se7enxweb/layouts-core` fork adds
  explicit getter shims to the affected class.
- **RichText XSL stylesheet paths** — `ibexa/fieldtype-richtext` hardcodes XSL
  stylesheet paths as `vendor/ibexa/fieldtype-richtext/...`. When replaced by the
  `se7enxweb/fieldtype-richtext` fork, these paths are rewritten to match the fork's
  actual vendor location.
- **Admin UI webpack alias** — the `@ibexa-admin-ui` webpack alias used in Admin UI
  asset builds needs to resolve to the correct `vendor/se7enxweb/fieldtype-richtext`
  path rather than the upstream location.

---

## Technology Stack

| Component | Value |
|---|---|
| Language | PHP 8.4+ (PHP 8.5 recommended) |
| Framework | Symfony 7.4 LTS |
| CMS Core | Ibexa DXP v5 Open Source Edition |
| ORM / DBAL | Doctrine ORM + DBAL 3.x |
| Template Engine | Twig 3.x |
| Frontend Build | Webpack Encore 5.x + Yarn 1.x + **Node.js 22** |
| Page Builder | Exponential Layouts 2.0.x |
| Search | Legacy search (default) · Solr 8.x (optional) |
| HTTP Cache | Symfony HttpCache (default) · Varnish 6/7 (optional) |
| App Cache | Filesystem (default) · Redis 6+ (optional) |
| Database | SQLite 3.35+ (dev default) · MySQL 8.0+ · MariaDB 10.3+ · PostgreSQL 14+ |
| API | REST API v2 · GraphQL (schema auto-generated) · JWT auth (optional, firewalls ship commented out) |
| Admin UI | Ibexa Platform v5 Admin UI (`/adminui/`) |
| Dependency Mgmt | Composer 2.x · Yarn 1.x |
| Metapackage | `se7enxweb/exponential-platform-dxp` |

> **⚠ Node.js 22 is required.** This project requires Node.js **v22** for all Yarn
> and Webpack Encore builds. Node.js 20 and earlier are not compatible with the
> dependencies in this project's `package.json`. Always run `nvm use 22` before any
> `yarn` command.

---

## Requirements

- **PHP 8.4+** (PHP 8.5 recommended, tested on PHP 8.5.5)
- PHP extensions: `gd`, `curl`, `json`, `xsl`, `xml`, `intl`, `mbstring`, `ctype`, `iconv`, `pdo_sqlite` or `pdo_mysql` or `pdo_pgsql`
- **Composer 2.x**
- **Node.js 22** (via [nvm](https://github.com/nvm-sh/nvm) recommended)
- **Yarn 1.22.x** (via corepack after `nvm use 22`)
- A web server: Apache 2.4 or Nginx 1.18+ (or Symfony CLI for development)
- A database: SQLite 3.35+ (dev), MySQL 8.0+, MariaDB 10.3+, or PostgreSQL 14+

### Full Requirements Summary

| Component | Minimum | Recommended |
|---|---|---|
| PHP | 8.4 | 8.5 |
| Composer | 2.x | latest 2.x |
| Node.js | **22** | **22 LTS** (via nvm) |
| Yarn | 1.x | 1.22.22 (corepack) |
| MySQL | 8.0 | 8.0+ (utf8mb4) |
| MariaDB | 10.3 | 10.6+ |
| PostgreSQL | 14 | 16+ |
| SQLite | 3.35 | 3.39+ (dev/testing) |
| Redis | 6.0 | 7.x (optional) |
| Solr | 8.x | 8.11.x (optional) |
| Varnish | 6.0 | 7.1+ (optional) |
| Apache | 2.4 | 2.4 (event + PHP-FPM) |
| Nginx | 1.18 | 1.24+ |

---

## Quick Start

```bash
# 1. Clone the project
git clone git@github.com:se7enxweb/exponential-platform-nexus.git
cd exponential-platform-nexus

# 2. Install PHP dependencies
COMPOSER_ALLOW_SUPERUSER=1 composer install

# 3. Configure environment (SQLite zero-config default — no server needed)
cp .env .env.local
# Edit .env.local: set APP_SECRET, and adjust DATABASE_URL if using MySQL/PostgreSQL

# 4. Install the demo database (creates var/data_dev.db automatically for SQLite)
php bin/console exponential:install exponential-media --no-interaction

# 5. Fix permissions for the SQLite file (web server must be able to write it)
chmod 660 var/data_dev.db
chown $USER:www-data var/data_dev.db   # replace www-data with your FPM user

# 6. Activate Node.js 22 (REQUIRED — do not use Node 20 or earlier)
source ~/.nvm/nvm.sh && nvm use 22
corepack enable

# 7. Install Node dependencies
yarn install

# 8. Build site frontend assets (CSS/JS)
yarn build:prod

# 9. Publish Symfony bundle assets and build the Admin UI
php bin/console assets:install --symlink --relative public
yarn ibexa:build

# 10. Generate JWT keypair for REST API
php bin/console lexik:jwt:generate-keypair

# 11. Generate GraphQL schema
php bin/console ibexa:graphql:generate-schema

# 12. Clear the cache
php bin/console cache:clear

# 13. Start the Symfony CLI dev server
symfony server:start
```

After install, the following URLs are live:

| URL | Description |
|---|---|
| `https://127.0.0.1:8000/` | Public Symfony/Twig site (`fh_eng`, the default siteaccess; `/bold_eng/` and `/bold_ger/` for the Bold Agency site) |
| `https://127.0.0.1:8000/adminui/` | **Platform v5 Admin UI** (React) |
| `https://127.0.0.1:8000/api/ibexa/v2/` | REST API v2 (session authentication; JWT firewalls ship commented out in `config/packages/security.yaml`) |
| `https://127.0.0.1:8000/graphql` | GraphQL endpoint |
| `https://127.0.0.1:8000/graphql/explorer` | GraphiQL browser (dev mode only) |
| `https://127.0.0.1:8000/nglayouts/admin` | Exponential Layouts admin |
| `https://127.0.0.1:8000/nglayouts/app` | Exponential Layouts app (iframe editor) |

Default credentials: **`admin` / `publish`** — change immediately after first login.

See [doc/sevenx/INSTALL.md](doc/sevenx/INSTALL.md) for the complete step-by-step
installation and operations guide, including all 7x fork details.

---

## Main Features

- Full Ibexa DXP v5 OSS content repository (content classes, versions, translations, locations)
- Exponential Layouts 2.0.x page builder with Ibexa and Ibexa Site API integration
- Netgen Content Browser for content selection in layouts
- Netgen Information Collection (contact forms, data collection)
- Netgen Ibexa Site API (high-performance content read API, custom `twigGetAttribute`)
- Netgen Tags field type (taxonomy/tagging)
- RichText field type with XSL/AlloyEditor/CKEditor 5 support
- REST API v2 (session authentication; JWT can be enabled)
- GraphQL API (auto-generated from content model)
- Platform v5 Admin UI (React, at `/adminui/`)
- Exponential Layouts Admin UI (at `/nglayouts/admin`)
- Webpack Encore 5.x frontend build pipeline (Node.js 22, Yarn 1.x)
- SQLite zero-config database (default for development)
- MySQL 8.0+ / MariaDB 10.3+ / PostgreSQL 14+ for production
- Multi-siteaccess support
- Solr search engine support (optional)
- Varnish HTTP cache support (optional)
- Redis application cache support (optional)
- Sentry error tracking integration
- Kaliop Migration Bundle for content migrations
- Lexik JWT Authentication Bundle
- Google reCAPTCHA v3 integration

---

## Installation

```bash
git clone git@github.com:se7enxweb/exponential-platform-nexus.git
cd exponential-platform-nexus
```

See [doc/sevenx/INSTALL.md](doc/sevenx/INSTALL.md) for the complete installation and
operations guide covering:

- Requirements (PHP 8.4+, Node.js 22, etc.)
- Environment configuration (`.env.local` reference)
- Database setup (SQLite, MySQL/MariaDB, PostgreSQL)
- All 7x forks — what they fix, how to install, how to update
- Web server setup (Apache 2.4, Nginx, Symfony CLI)
- File & directory permissions
- Frontend asset build (Webpack Encore / Yarn — **Node.js 22 required**)
- Admin UI asset build
- JWT keypair generation
- GraphQL schema generation
- Search index initialization
- Cache management
- Day-to-day operations (start / stop / restart / deploy)
- Production deployment checklist
- Cron job setup
- Solr search engine integration (optional)
- Varnish HTTP cache integration (optional)
- Troubleshooting — including all 7x fork-specific issues
- Database conversion (SQLite ↔ MySQL ↔ PostgreSQL ↔ Oracle)

---

## Key CLI Commands Reference

### Symfony Core

```bash
php bin/console list                                           # list all commands
php bin/console cache:clear                                    # clear dev cache
php bin/console cache:clear --env=prod                         # clear prod cache
php bin/console cache:warmup --env=prod                        # warm up prod cache
php bin/console assets:install --symlink --relative public     # publish bundle assets
php bin/console debug:router                                   # list all routes
php bin/console debug:container                                # list all services
php bin/console debug:config ibexa                             # dump Ibexa config
```

### Platform v5

```bash
php bin/console exponential:install exponential-media --no-interaction  # install demo DB
php bin/console exponential:reindex                                      # reindex search
php bin/console ibexa:cron:run                                           # run cron
php bin/console ibexa:graphql:generate-schema                            # regenerate GraphQL schema
php bin/console lexik:jwt:generate-keypair                               # generate JWT keys
php bin/console bazinga:js-translation:dump public/assets --merge-domains  # dump JS translations
php bin/console liip:imagine:cache:remove                                # clear image variation cache
php bin/console fos:httpcache:invalidate:tag ez-all                     # purge HTTP cache (every tagged response)
```

### Doctrine / Migrations

```bash
php bin/console doctrine:migration:migrate --allow-no-migration   # run migrations
php bin/console doctrine:migration:status                         # migration status
php bin/console doctrine:schema:validate                          # validate schema
```

### Frontend / Asset Build (Node.js 22 required)

```bash
# Always activate Node.js 22 first
source ~/.nvm/nvm.sh && nvm use 22
corepack enable

# Site frontend
yarn build:prod     # build site CSS/JS for production (minified)
yarn build:dev      # build site CSS/JS with source maps
yarn watch          # watch mode — auto-rebuild site assets on change

# Admin UI
yarn ibexa:build    # build Platform v5 Admin UI — production
yarn ibexa:dev      # build Platform v5 Admin UI — dev mode
yarn ibexa:watch    # watch Admin UI assets

# Dependencies
yarn install        # install / sync all Node dependencies
```

> **All `ibexa:*` build scripts** route through the project's `webpack.config.js`
> using `--config-name ibexa`. This ensures the `@ibexa-admin-ui` webpack alias
> resolves to the correct `vendor/se7enxweb/fieldtype-richtext` path.

---

## Database Conversion

See **[doc/sevenx/INSTALL.md — Section 22: Database Conversion](doc/sevenx/INSTALL.md#22-database-conversion)**
for the full command reference covering all conversion paths, tool install instructions,
`.env.local` DSN updates, and the post-conversion checklist.

Supported engines and conversion paths:

| From | To | Tool |
|---|---|---|
| MySQL / MariaDB | SQLite | `mysql2sqlite` (MIT) |
| PostgreSQL | SQLite | `pgloader` (BSD-like) |
| SQLite | MySQL / MariaDB | `sqlite3-to-mysql` (MIT) |
| SQLite | PostgreSQL | `pgloader` (BSD-like) |
| MySQL / MariaDB | PostgreSQL | `pgloader` (BSD-like) |
| PostgreSQL | MySQL / MariaDB | `pgloader` + CSV export |
| Oracle | PostgreSQL | `ora2pg` (GPL v3) — then use any path above |

---

## Access Points

After a fresh install with the Symfony CLI dev server (`symfony server:start`), all of
the following URLs are live. Replace `https://127.0.0.1:8000` with your actual domain
in production.

| URL | Description |
|---|---|
| `https://127.0.0.1:8000/` | Public Symfony/Twig site (`fh_eng`, the default siteaccess; `/bold_eng/` and `/bold_ger/` for the Bold Agency site) |
| `https://127.0.0.1:8000/adminui/` | **Platform v5 Admin UI** (React) — login: `admin` / `publish` |
| `https://127.0.0.1:8000/api/ibexa/v2/` | REST API v2 (session authentication; JWT optional) |
| `https://127.0.0.1:8000/graphql` | GraphQL endpoint |
| `https://127.0.0.1:8000/graphql/explorer` | GraphiQL browser (APP_ENV=dev only) |
| `https://127.0.0.1:8000/nglayouts/admin` | Exponential Layouts admin interface |
| `https://127.0.0.1:8000/nglayouts/app` | Exponential Layouts iframe editor |

**Default credentials: `admin` / `publish` — change immediately after first login.**

---

## Issue Tracker

Bugs, improvements and feature requests:
https://github.com/se7enxweb/exponential-platform-nexus/issues

Security issues: please report responsibly via email to
[security@exponential.one](mailto:security@exponential.one)

---

## Where to Get More Help

| Resource | URL |
|---|---|
| Platform Website | platform.exponential.earth |
| Documentation Hub | doc.exponential.earth |
| Community Forums | share.exponential.earth |
| GitHub Organization | github.com/se7enxweb |
| This Repository | github.com/se7enxweb/exponential-platform-nexus |
| DXP Metapackage | github.com/se7enxweb/exponential-platform-dxp |
| Issue Tracker | [Issues](https://github.com/se7enxweb/exponential-platform-nexus/issues) |
| Telegram Chat | t.me/exponentialcms |
| 7x Corporate | se7enx.com |
| Support Subscriptions | support.exponential.earth |

---

## How to Contribute

1. Fork `se7enxweb/exponential-platform-nexus` on GitHub
2. Clone your fork and create a feature branch: `git checkout -b feature/my-improvement`
3. Install the dev stack per [doc/sevenx/INSTALL.md](doc/sevenx/INSTALL.md)
4. Make your changes and test thoroughly
5. Push your branch and open a Pull Request against `1.3.0.x`

When contributing fixes that touch upstream forks (`se7enxweb/fieldtype-richtext`,
`se7enxweb/layouts-core`, `se7enxweb/site-bundle`), changes must be committed to the
respective fork repositories first, then the updated `composer.lock` committed here.

---

## Copyright

Copyright (C) 1998-2026 Exponential Foundation and 7x (se7enx.com, formerly Brookins Consulting). All rights reserved unless otherwise noted.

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

---

## Documentation

* [The short installation guide](doc/INSTALL.md): a working installation of any line in the fewest safe steps.
* [The book](doc/book/README.md): installing and running Exponential Platform Nexus on all four lines (1.0.0.x / 2.5,
  1.1.0.x, 1.2.0.x, 1.3.0.x), from the requirements to serving the site with Exponential Velocity, databases,
  configuration, the front end and operations, and on to
  [upgrading between lines](doc/book/11-upgrading-between-lines.md),
  [migrating a site into Nexus](doc/book/12-migrating-into.md), [troubleshooting](doc/book/13-troubleshooting.md) and
  [security hardening](doc/book/14-security-hardening.md). The copy on this branch is the one released with it; the
  newest copy is on [master](https://github.com/se7enxweb/exponential-platform-nexus/blob/master/doc/book/README.md).
* Before going live, read [chapter 14](doc/book/14-security-hardening.md): the releases of 5 October 2026
  (`v2.5.0.7`, `1.0.0.11`, `v1.1.0.8`, `v1.2.0.1`, `1.3.0.6`) fix the `dev` host switch and the cache header rewriting
  of the 2.5 generation and wire trusted proxies and the HTTP cache switch of the newer lines; the chapter says how to
  check an installation made from an older tag and how to take the fixes.
* [7x Installation & Operations Guide](doc/sevenx/INSTALL.md) — **start here** for all
  installation, configuration, and operations details including 7x fork specifics
* [Netgen Install Instructions](doc/netgen/INSTALL.md) — upstream Netgen Media Site install guide
* [Frontend Setup](doc/netgen/FRONTEND.md) — webpack/yarn frontend asset guide
* [Search Suggestions](doc/netgen/SEARCH_SUGGESTIONS.md) — search configuration
* [Ibexa Migrations](doc/netgen/IBEXA_MIGRATIONS.md) — Ibexa content migration guide
* [Apache vhost example](doc/apache2/media-site-vhost.conf)
* [Nginx vhost example](doc/nginx/media-site.conf)
