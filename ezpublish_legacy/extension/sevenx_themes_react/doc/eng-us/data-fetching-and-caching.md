# Data fetching and caching

> Level: Intermediate · [All guides](index.md)

React developers juggle TanStack Query, SWR, `fetch` caches and CDN rules. react_media keeps it to two caches in the
SSR service, both emptied by the cache tags of the Exponential API. This page walks through one request from query
to cached page, and through what to change in a fork.

## The queries of one page

`loadPage()` in `ssr/src/data.ts` starts its queries together and declines the page as soon as it knows it cannot
render it:

1. `pageQuery()`: the node with its class fields, plus the "chrome" every page shows (site info, footer links,
   the menu nodes from `site.config.json`).
2. `fetchLayout()` of `@exponentialcms/layouts`: zones, blocks and their items (`ITEM_SELECTION`, depth 3), with each
   block's `totalCount` when the kernel offers it.
3. The topics query (for main topic links), the page extras (`teaser_intro`, `sponsored_content_disclosure`), the
   breadcrumb, block links, and for some classes a query of their own (category children, gallery images).

Every answer carries cache tags (`X-Exponential-Cache-Tags`); `loadPage()` collects them into the page's `cacheTags`.

## Two caches

| Cache | Key | Fresh | Store |
|---|---|---|---|
| Page cache | the URL alias | 60 s (`EXP_SSR_CACHE_TTL`), then served stale while one render refreshes it | the service process, max 2000 entries, also written to `EXP_SSR_CACHE_DIR` |
| API answer cache | query + variables + siteaccess | `EXP_SSR_API_CACHE_TTL` (3600 with a webhook secret, else 60) | in process (5000 entries) or Valkey with `EXP_SSR_VALKEY_URL` |

The API cache sits in front of the API as the `fetch` of the client (`cachingFetch()` in `ssr/src/apicache.ts`), so
the menus, site info and shared header layout are fetched once for all pages. It keeps only anonymous, successful,
read-only answers.

The page cache behaves like `stale-while-revalidate` without an upper bound: a copy is served at any age while a
single background render refreshes it (`render()` in `server.ts` allows one render per address at a time). A
visitor waits for the API only when no copy exists.

## Invalidation by tags

A publish in the administration triggers the kernel's webhook (`POST /_ssr/webhook`). The service drops the API
answers carrying the event's tags, marks matching pages out of date, and the warm-up renders them again, two at a
time. By hand:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'   # one content
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'                  # everything
```

Details, settings and webhook registration: [Caching and purging](caching-and-purging.md).

## Watching it

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp'
# X-Exp-Render: react-ssr
# X-Exp-SSR-Cache: HIT
curl -s http://127.0.0.1:7390/_ssr/health
```

`/_ssr/health` shows the page cache size and the API cache counters (`hits`, `misses`, `bypassed`, `stored`,
`storeErrors`). Each log line has the render time in `ms`.

## In your fork

- **Add a query to `loadPage()` and push its `cacheTags`** into the page's tags, as the gallery query does with
  `extraTags`. A query whose tags you drop will never be purged on publish.
- **Run independent queries in parallel**, as `loadPage()` does with `layoutPromise` and `topicsPromise`, and
  attach `.catch(() => undefined)` to promises you may never await.
- **Mind the API's complexity limit.** Category children and gallery images are separate queries for that reason.

## Pitfalls

- `EXP_SSR_CACHE_STALE` is read but has no effect in this build. `EXP_SSR_RENDER_WAIT_MS` (3500) does: a page with
  no copy yet that takes longer to render is answered by PHP while the render goes on, so a slow new query shows up
  as `render takes longer than 3500 ms` in `X-Exp-SSR-Reason`, not as a slow page.
- With several web nodes, each node has its own page cache; the API answers in Valkey need one purge only.
- A purge marks pages; it does not render them all at once. Expect the old copy for a few seconds after a publish.

## See also

- [Caching and purging](caching-and-purging.md)
- [Hooks and API data](hooks-and-api-data.md)
- [Performance](performance.md)
- [GraphQL queries](graphql-queries.md)
- [Service worker and page cache](service-worker-and-page-cache.md)
