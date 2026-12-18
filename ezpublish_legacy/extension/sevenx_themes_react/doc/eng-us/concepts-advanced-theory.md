# Advanced theory: how react_media stays safe

> Level: Advanced · [All guides](index.md)

The [beginner's guide](concepts-beginners-guide.md) ends with six ideas. This page explains each one with the code
behind it. Read it before you change how pages are routed, cached or declined.

## 1. Parity gating

react_media is not "a React theme that looks similar". It is media's markup, produced by React. A page type is
switched on only when its output matches the PHP page.

- `./console exp:react:parity --url=<page>` fetches the page twice: with `X-Exp-SSR: off` (PHP media) and without
  (React). `expReactParityDom` (`classes/expreactparitydom.php`) turns both into tokens (elements with significant
  attributes, and text), ignoring whitespace, attribute and class order, the address form of image aliases, the
  packer's file names and script bodies. The similarity is matching tokens over all tokens.
- A page passes when both answers have the same status and the body similarity is at least `--min` (default 100).
- `--screens=<dir>` adds a screenshot diff at 1440 px and 960 px at scale 2, light and dark (`ssr/scripts/screens.mjs`).
- `.github/workflows/parity.yml` installs `sevenx_multisite_react` on SQLite, MySQL 8.4, PostgreSQL 17, MongoDB 7,
  Oracle Free 23, SQL Server 2022 and Firebird 5, starts the service with Valkey and the webhook, and fails below
  `PARITY_MIN` (96 % today; first run: front page 96.76 %, `/recipes` 98.43 %, an article 98.39 %). The goal is 99.9 %.

The gate is also built into the renderer: `layoutDeclineReason()` in `ssr/src/lib.ts` refuses a page whose layout
has a block React cannot draw as media does, so a half-ported page never reaches a visitor.

## 2. Per-type switches

`ssr/site.config.json` is read again whenever its modification time changes (`getSiteConfig()` in
`ssr/src/siteconfig.ts`), so these switches act without a restart:

| Key | Effect |
|---|---|
| `enabledTypes` | the content classes React renders; any other class goes to PHP (`switched off: <class>`). Absent: every class the service can render. |
| `enabledModules` | module pages and node views React renders, by name: `content/view/sitemap`, `content/view/tagcloud`, `content/search`, `user/forgotpassword`, `user/login`, `user/register`, `user/edit`, `shop/cart`, `shop/basket`, `shop/wishlist` (all shipped on) |
| `holdAliases` | single addresses kept with PHP, each with a reason (`held back: <reason>`) |

A switched-off page goes to PHP at once, even when the page cache still has a React copy of it.

## 3. The cache and purge model

Two caches, one purge signal. Details in [Caching and purging](caching-and-purging.md).

- **Page cache** (`server.ts`): a `Map` of at most 2000 rendered pages, each with the cache tags of everything it
  showed. Fresh for 60 s (`EXP_SSR_CACHE_TTL`); after that the old copy is served at any age while one render
  refreshes it (stale-while-revalidate without an upper bound). Only one render per address runs at a time. Every
  good render is written to `EXP_SSR_CACHE_DIR` and read back at start.
- **API answer cache** (`apicache.ts`): GraphQL answers keyed by query, variables and siteaccess, in process (5000
  entries) or in Valkey (`EXP_SSR_VALKEY_URL`), shared by every node using the same prefix. Only anonymous,
  successful, read-only answers are kept.
- **Purge**: the kernel's webhook (`POST /_ssr/webhook`, signed) or `POST /_ssr/purge` names cache tags. API answers
  are dropped first, then the pages are only **marked** out of date (`at = 0`) and re-rendered by the warm-up, two at
  a time. A failing Valkey purge answers 500, so Exponential retries the delivery.

## 4. Signing

The service is a client of its own installation. If the installation runs the request shield
(`exp_request_shield`), visitor checks such as the pace limit and the browser check would also hit the renderer. So
every server-side call carries:

```text
X-Exp-Self: <unix time>.<hex HMAC-SHA256 of "time\nMETHOD\nhost\npath?query">
```

made with `var/request-shield/cache/self.key` (`ssr/src/selfsign.ts`). The shield accepts it for two minutes and for
that address only; the kernel's own rules (policies, sessions, form tokens) still apply. Separately, a **public read
key** in `EXP_SSR_API_KEY` makes the API count the service against its own limit. See
[Request shield and signing](request-shield-and-signing.md).

## 5. Warm-up

At start the service restores its cache files, renders the front page, then every address in this siteaccess the
front page links to, and the links of those pages, two at a time. It repeats this every 1800 s
(`EXP_SSR_REWARM_SECONDS`) and renders the front page every 60 s (`EXP_SSR_FRONT_SECONDS`). Addresses of modules and
system views (`content/`, `user/`, `shop/`, `tags/` ...) are not crawled: they mostly go to PHP, and every render
costs several API requests.

## 6. Failure modes

| What fails | What the visitor gets |
|---|---|
| Node not running | the front gets a refused connection and serves PHP media |
| API slower than `EXP_SSR_API_TIMEOUT_MS` (4000) or failing | a cached copy when there is one; else 503 + `X-Exp-SSR: pass`, PHP media |
| Page type, block or module not ported | 501 + `X-Exp-SSR: pass` with the reason, PHP media |
| Valkey unreachable | the answer cache reports "not cached" within half a second; the page renders from the API |
| Bad build after deploy | the service does not start or answers 5xx; PHP media |
| Hydration mismatch in the browser | React recovers by rendering the differing part on the client; `react_media: hydration` warning in the console |

The design rule behind all of them: React is an accelerator in front of a complete PHP site, never a single point of
failure.

## See also

- [Exponential React concepts: a beginner's guide](concepts-beginners-guide.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
- [Configuration reference](configuration-reference.md)
- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Switching and comparing](switch-and-compare.md)
