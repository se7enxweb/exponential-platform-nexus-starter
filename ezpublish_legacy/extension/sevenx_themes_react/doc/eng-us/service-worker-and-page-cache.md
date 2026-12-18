# The service worker and the page cache

> Level: Advanced · [All guides](index.md)

Three caches can stand between an editor's publish and a visitor's screen on a react_media site: the SSR service's
page cache, its cache of API answers, and, in the browser, the service worker of the media design. This page explains
how they interact and how to tell which one served a page.

## The page cache of the SSR service

`ssr/src/server.ts` keeps rendered pages in a `Map` in the service process:

- **Fresh** for `EXP_SSR_CACHE_TTL` seconds (60). A fresh copy answers with `X-Exp-SSR-Cache: HIT`.
- **Stale** after that, at any age: the old copy answers at once (`STALE`) while one render refreshes it in the
  background. A visitor never waits for the API when a copy exists. (`EXP_SSR_CACHE_STALE` is read but has no
  effect in this build.)
- **Missing**: the request waits for the render (`MISS`), at most `EXP_SSR_RENDER_WAIT_MS` (3500 ms). After that PHP
  answers this visitor (`X-Exp-SSR-Reason: render takes longer than 3500 ms`) while the render goes on and is kept
  for the next request. Concurrent requests for the same address share one render (`inflight`).
- Media's page head, which every page links, is read in at most `EXP_SSR_HEAD_TIMEOUT_MS` (3000 ms), once for all
  pages that wait; a failed read falls back to the last good head, or the page goes to PHP. The head is kept
  `EXP_SSR_THEME_SECONDS` (60 s): its stylesheets, the first head script, media's head data blocks (exp-yt-config)
  and the scripts that end media's body (exp-sw-config, the service worker's and the image swap's scripts), with their
  pack stamps. A kept page drawn with another head (a new pack stamp after a deploy) is never served: it is drawn
  again like a page with no copy, so no page links a packed file that is gone.
- Search pages have a cache of their own: in memory only, 200 searches, fresh for `EXP_SSR_CACHE_TTL`, then
  rendered again while the visitor waits; emptied by every purge, never written to disk or warmed.
- A 404 page is kept like any page while fresh, but never served stale and never written to disk: once out of date,
  it is drawn again as a page with no copy, since the address may have content by now.
- Pages drawn for one session (the session's basket, a signed-in user's wish list, the sign-in, profile and
  registration pages) are never cached: they are drawn on every request and sent `private, no-store`.
- At most 2000 entries; the oldest is dropped first.
- Every good render is written as a JSON file to `EXP_SSR_CACHE_DIR` (default `var/react-ssr-cache` of the
  installation) and read back at start, so a restarted service answers from its last copies at once.

The cache also remembers decisions: a page left to PHP (`pass`) and the redirect of an author page are cached the same
way.

Switches in `site.config.json` reach cached pages differently:

- A module page or node view left out of `enabledModules` goes to PHP at once: that check runs before the cache.
- A class left out of `enabledTypes`, or an address added to `holdAliases`, is checked inside the render. A page
  already cached as React is served until it is rendered again (once its copy is older than 60 seconds, the next
  request still gets the old copy and starts that render). To have it rendered again right away, purge; the warm-up
  then renders the marked pages, two at a time: `curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'`.

## Purging and warm-up

A purge (webhook or `POST /_ssr/purge`) **marks** pages that showed a purged tag as out of date; it does not delete
them. The warm-up then renders marked pages again, two at a time, and the old copy is served until the new one is
there. The warm-up also runs at start (the front page, then every address it links to), every
`EXP_SSR_REWARM_SECONDS` (1800), and the front page alone every `EXP_SSR_FRONT_SECONDS` (60). Addresses of modules
and system views (`content/`, `user/`, `shop/`, `tags/` ...) are not crawled.

Details and the API answer cache: [Caching and purging](caching-and-purging.md).

## Browser and CDN caching

| Answer | `Cache-Control` |
|---|---|
| React page, anonymous | `public, max-age=60` |
| React page, visitor with a session cookie (`eZSESSID...` or `is_logged_in`) | `private, no-store` |
| Author page redirect (302) | `public, max-age=300` (anonymous) |
| Browser bundle below `<prefix>/_ssr/assets/` | `public, max-age=31536000, immutable` (file names carry a hash) |
| Declined pages, health, purge | `no-store` |

A CDN in front can key its purges on `X-Exponential-Cache-Tags`, which every React page carries.

## The media service worker

The PHP media design registers a service worker for anonymous visitors: `pagelayout/script_bottom.tpl` prints
`exp-service-worker.js`, which registers `/index.js` (falling back to `/sw.js` on older installations) after the
page's load, and steps aside when a session cookie is present.

react_media pages do **not** register it: the React `Document` links only media's stylesheets and its first head
script (the color mode guard), not the scripts at the end of media's page.

But a worker is registered per origin and scope, not per page. A visitor who once saw a PHP page of the same site
(a search result, a login form, any page React declines) may have the worker installed, and it can then answer
navigations to React pages within its scope too. Symptoms: a page looks old for a reload or two after a deploy, or
`X-Exp-Render` is missing in the browser's network panel (the answer came from the worker).

How to check and rule it out:

- DevTools, Application, Service workers: is one active for the origin? "Bypass for network" takes it out of the way.
- `curl -sI https://www.example.com/react/ | grep -i x-exp` never involves a worker.
- The screenshot comparison of `exp:react:parity --screens` runs with service workers blocked
  (`serviceWorkers: 'block'` in `ssr/scripts/screens.mjs`), so it always compares what the server sends.

## Which cache answered?

| Symptom | Look at |
|---|---|
| `X-Exp-SSR-Cache: HIT` with old content | the purge did not arrive: webhook registered? `GET /_ssr/health` shows `webhook: true`? |
| `STALE` for a long time | renders are failing: the log has `"event":"render-failed"` |
| Old page, no `X-Exp-Render` in DevTools | the service worker or the browser cache |
| `php-fallback` | not a cache problem: the page is not rendered by React ([Debugging SSR](debugging-ssr.md)) |

## See also

- [Caching and purging](caching-and-purging.md)
- [Data fetching and caching](data-fetching-and-caching.md)
- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Performance](performance.md)
- [Debugging SSR](debugging-ssr.md)
