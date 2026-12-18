# Installing and deploying react_media

## Requirements

- Exponential 6 with the extensions `sevenx_themes_media` and `sevenx_themes_react`.
- Node.js 22 or later (24 recommended) on each web node. The built service needs no `node_modules`.

## Install

```bash
composer require se7enxweb/sevenx-themes-react
cd extension/sevenx_themes_react/ssr
npm run deps && npm run build        # or unpack the prebuilt bundle of the GitHub release into ssr/dist
```

The site package `sevenx_multisite_react` does all of this at install time, and uses the prebuilt bundle of the
release when npm is not reachable, checked against the SHA-256 pinned in the extension itself
(`ssr/bundle.sha256`, part of the tagged release); a bundle that does not match is refused. The `.sha256` file on the
GitHub release is a convenience only.

## The prebuilt service after an update

A Composer or xne update brings the extension's sources, not its build (`ssr/dist`). The upgrade step
`expReactUpgradeStepSsrBundle` (scripts stage of `./console exp:upgrade --apply`, which xne runs) puts it back:

- It acts when `ssr/dist/server.js` is missing, or when `ssr/dist` is an older release bundle.
- It downloads `sevenx_themes_react-ssr-dist-<version>.tar.gz` from the release of the installed version.
- It accepts the file only if its SHA-256 equals `ssr/bundle.sha256`, unpacks it into `ssr/dist`, and marks it
  (`ssr/dist/.bundle.sha256`).
- A build of your own (`npm run build`, no mark) is never replaced.

Restart the SSR service afterwards (`vcc node restart <site>` or `systemctl restart exp-react-ssr@<user>`).
To check without changing anything: `./console exp:upgrade --stages=scripts`.

## Run the SSR service

The service listens on 127.0.0.1 only and runs as the site's own user. Settings, by environment:

| Variable | Default | Meaning |
|---|---|---|
| `EXP_SSR_LISTEN` | `127.0.0.1:7390` | address and port (loopback only) |
| `EXP_SSR_SITE_URL` | (required) | the site's origin, e.g. `https://www.example.com` |
| `EXP_SSR_API_URL` | the site | where the GraphQL API is reached |
| `EXP_SSR_SITEACCESS` | `react` | the siteaccess the pages are rendered in (`X-Siteaccess`) |
| `EXP_SSR_PATH_PREFIX` | none | the siteaccess's URI prefix, e.g. `/react` |
| `EXP_SSR_API_TIMEOUT_MS` | `4000` | the longest an API answer may take; then PHP answers |
| `EXP_SSR_LOG` | stdout | a log file (one JSON line per request, with its request id) |

Three ways to run it:

- **vcc** (Plesk with Velocity): `vcc node enable <site> --prefix=/react/ --siteaccess=react --port=7390
  --entry=<site>/extension/sevenx_themes_react/ssr/dist/server.js`. vcc writes the systemd unit, routes the prefix
  through Plesk's nginx with the PHP fallback, and restarts the service when its health check fails.
- **Velocity** (`vc`): enable the `node` module (`exp:velocity mod enable node`) and set the host's `node` option
  (upstream, prefix, timeout).
- **systemd**: the unit template `ssr/systemd/exp-react-ssr@.service`, with the nginx snippet in
  `ssr/systemd/README.md`.

Health: `GET http://127.0.0.1:7390/_ssr/health`.

The page cache, the cache of API answers (in Valkey with `EXP_SSR_VALKEY_URL`) and the kernel's webhook that purges
them (`EXP_SSR_WEBHOOK_SECRET`): [Caching and purging](caching-and-purging.md).

## How requests are routed

`GET` and `HEAD` requests below the prefix go to Node. Node answers a page it renders with
`X-Exp-Render: react-ssr`, and declines any other page with status 501, `X-Exp-SSR: pass` and
`X-Accel-Redirect: @exp_ssr_php`; the front then serves PHP media. A refused connection, a timeout, a 5xx answer,
a `POST`, or a request with `X-Exp-SSR: off` go to PHP as well. Static files never reach Node, except the service's
own browser bundle below `<prefix>/_ssr/`.

## Deploy a new build

Build (`npm run build` in `ssr/`), put `ssr/dist` on every node, then restart the service: `vcc node restart <site>`
(or `systemctl restart exp-react-ssr@<user>`).
