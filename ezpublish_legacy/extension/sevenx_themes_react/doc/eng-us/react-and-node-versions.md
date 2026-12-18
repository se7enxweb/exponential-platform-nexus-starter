# Supported React and Node.js versions, and how to update

> Level: Intermediate · [All guides](index.md)

Which React and Node.js versions react_media runs on, and how to move to newer ones: with a 7x release, or on your
own fork without waiting for one.

## What is supported today

From `ssr/package.json` of version 0.0.1.7:

| Component | Version | Notes |
|---|---|---|
| React, React DOM | `^19.2.0` | React 19; `renderToString` on the server, `hydrateRoot` in the browser |
| `@types/react`, `@types/react-dom` | `^19.2.0` | |
| TypeScript | `^5.9.0` | strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| Vite | `^7.2.0` | two builds: browser bundle and server |
| Node.js | `>=22` (`engines`) | CI builds and tests on 22 and 24; 24 recommended |
| SDK packages | `@exponentialcms/*` `^1.0.2` | from npm |
| Bootstrap | `5.2.3` (exact) | only its Modal, in the browser: the video and form modals of the component blocks, as media's script uses it |
| Swiper | `11.2.10` (exact) | in the browser, loaded on the first slider, thumb gallery or quote swiper that needs it; media's version |
| PhotoSwipe | `5.4.4` (exact) | in the browser, the lightbox of the grid gallery; media's version |

The SDK's React bindings accept React 18 or later, but this extension is written, built and tested for React 19 only.
React 18 is not supported here.

The built service (`ssr/dist`) bundles React and the SDK (`noExternal` in `vite.server.config.ts`), so the server
needs Node.js and nothing from `node_modules` at run time.

## Updating with 7x releases

The usual way. A new release of the extension brings new sources and a pinned checksum of its prebuilt service:

1. Update the extension: `composer update se7enxweb/sevenx-themes-react`, or through xne on 7x servers.
2. Run the upgrade: `./console exp:upgrade --apply`. Its step `expReactUpgradeStepSsrBundle` downloads
   `sevenx_themes_react-ssr-dist-<version>.tar.gz` of the installed release, accepts it only when its SHA-256 equals
   `ssr/bundle.sha256`, and unpacks it into `ssr/dist`. A build of your own (no `ssr/dist/.bundle.sha256` mark) is
   never replaced. To check first: `./console exp:upgrade --stages=scripts`.
3. Restart the service: `vcc node restart <site>` or `systemctl restart exp-react-ssr@<user>`.
4. Look at `GET /_ssr/health` (the `version` field) and run parity on a few pages.

A React upgrade in a release has already passed the CI matrix (Node 22 and 24) and the parity workflow.

## Updating without a 7x release (your fork)

You can move React yourself, for example to take a patch release early.

```bash
cd ssr
npm i react@^19 react-dom@^19            # or an exact version
npm i -D @types/react@^19 @types/react-dom@^19
npm run typecheck
npm test                                  # builds, then node --test test/*.test.mjs
npm run build
```

Then compare with media on a page set that covers every enabled page type:

```bash
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js &
./console exp:react:parity --ssr=http://127.0.0.1:7399 \
  --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes --min=96
```

What to look for:

- **Typecheck**: React's types change more often than its runtime. Fix errors; do not loosen `tsconfig.json`.
- **Parity**: the same similarity as before the update. A drop usually means a change in how React writes an attribute
  or a self-closing tag.
- **Screens**: `--screens=<dir>` (needs Playwright in `ssr/`: `npm i -D playwright && npx playwright install chromium`).
- **Hydration**: open a few pages in the browser and watch the console for `react_media: hydration` warnings.
- **The editor**: sign in and check that the edit bar still appears.

A major React version (20 and later) is a larger step: read its upgrade guide, update in a branch, and let the parity
workflow run on all seven database engines before you deploy. Commit `package-lock.json` with the change, and if you
ship a prebuilt bundle, update `ssr/bundle.sha256` in the same commit as the release.

## Node.js

- Minimum 22 (`engines`, and `target: 'node22'` in the server build). 24 is recommended.
- Node 20 is not supported: the build targets Node 22.
- To try a newer Node, run the same steps on it; the CI matrix in `.github/workflows/ci.yml` is the place to add it.
- With systemd, the binary is `EXP_SSR_NODE` in `/etc/exp-react-ssr/<user>.env`, so several sites may use different
  Node versions.

## The parity workflow in CI

`.github/workflows/parity.yml` runs on every push to `main` touching `ssr/`, `design/`, `classes/`, `bin/`,
`settings/` or `tests/ci/`, on pull requests, nightly at 03:17 UTC (the kernel's `main` moves on its own), and by
hand with an optional floor (`min`). A fork keeps it working as long as the site package it installs exists; see
[Fork us please!](fork-us.md) and [CI recipes](ci-recipes.md).

## See also

- [Install and deploy](install-and-deploy.md)
- [Testing](testing.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Fork us please!](fork-us.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
