# Performance: TTFB, LCP and bundle size

> Level: Advanced · [All guides](index.md)

A React front end can be slower than the PHP site it replaces. react_media counters that with a page cache in front
of every render, an API answer cache, a warm-up crawl, and a small browser bundle. This page explains each lever,
how to measure it, and where the budget stands.

## Time to first byte

Most requests are page cache hits: the finished HTML string is sent from memory.

| State (`X-Exp-SSR-Cache`) | What happened |
|---|---|
| `HIT` | a copy younger than `EXP_SSR_CACHE_TTL` (60 s) |
| `STALE` | an older copy, sent at once; one background render refreshes it |
| `MISS` | no copy: the visitor waits for the API and the render |

Misses are made rare by design:

- The page cache is written to `EXP_SSR_CACHE_DIR` and restored at start, so a restart serves its last copies.
- The warm-up renders the front page and every address it links to at start, again every
  `EXP_SSR_REWARM_SECONDS` (1800), and the front page every `EXP_SSR_FRONT_SECONDS` (60).
- The API answer cache (in Valkey with `EXP_SSR_VALKEY_URL`) means a miss usually fetches only the page's own node
  and layout; menus and the shared header are already there.
- `loadPage()` starts its queries in parallel and declines a page it cannot render as soon as the node is known, so
  the PHP fallback is not delayed by a layout query.

Measure:

```bash
curl -s -o /dev/null -w '%{http_code} %{time_starttransfer}\n' https://www.example.com/react/recipes
curl -sI https://www.example.com/react/recipes | grep -i x-exp-ssr-cache
tail -n 5 /var/log/exp-react-ssr/example.log     # one JSON line per request, with "ms" and "cache"
```

## Largest Contentful Paint

- The stylesheets are media's, linked exactly as media links them (the ezjscore packer bundle), read from media's own
  page head by `ssr/src/theme.ts`.
- Only one head script loads before paint: media's color mode guard, which prevents a flash of the wrong theme.
- The browser bundle is a `type="module"` script at the end of the body; it never blocks the first paint.
- Images carry width and height, `srcset` and `sizes`. All item images and the full view image are lazy, which can
  delay LCP when the largest element is an image on the first screen. See [Images](images.md).

## Bundle size

`vite.client.config.ts` builds one entry, `src/client.tsx`, into `dist/client/assets/`, served by the service with
`Cache-Control: public, max-age=31536000, immutable`. The editor is a separate chunk loaded only with the
`is_logged_in=true` cookie, so visitors never download it. Check the size after a build:

```bash
cd ssr && npm run build && ls -l dist/client/assets/
```

The bundle contains React, ReactDOM and the page components. Hydration is of the whole document, so every component
on the page ships, even static ones.

## Budget status

There is no enforced performance budget yet. `exp:react:parity` mentions "speed and accessibility budgets" as
planned; today the release gate is DOM parity and screenshots. Until then, compare a React page with its PHP twin
(`X-Exp-SSR: off`) in Lighthouse or WebPageTest, cold and warm.

## In your fork

- Keep data loading in `loadPage()` and in parallel; add queries with `Promise.all`, not one after the other.
- Do not import large libraries into components that render on every page; use a dynamic `import()` for rare,
  interactive parts, as the editor does.
- Raise `EXP_SSR_CACHE_TTL` only together with the webhook, so publishes still purge.

## Pitfalls

- `MemoryMax=512M` in the systemd unit caps the service; 2000 cached pages of large HTML need room.
- A slow API answer above `EXP_SSR_API_TIMEOUT_MS` (4000) sends that request to PHP; tune it, do not disable it.

## See also

- [Data fetching and caching](data-fetching-and-caching.md)
- [Suspense and streaming](suspense-and-streaming.md)
- [Images and responsive variants](images.md)
- [Caching and purging](caching-and-purging.md)
