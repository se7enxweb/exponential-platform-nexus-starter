# Coming from Next.js

> Level: Beginner · [All guides](index.md)

Next.js developers already think in server rendering, loaders and cache revalidation. react_media is much smaller
than Next.js: one Node service, one document component, no framework router. This page shows where each Next.js
idea lives here, and where it does not exist.

## The map

| Next.js | react_media |
|---|---|
| `app/` or `pages/` file routes | no file routes: the URL alias of a content node decides the page (`parseRequestPath()` in `ssr/src/lib.ts`) |
| `[...slug]` catch-all | the service is one catch-all below `EXP_SSR_PATH_PREFIX` |
| `getServerSideProps`, server components fetching | `loadPage()`, `loadModulePage()`, `loadNodeViewPage()` in `ssr/src/data.ts` |
| `layout.tsx` | `Document.tsx` plus the Exponential Layouts layout of the page (`explayouts/Layout.tsx`) |
| `revalidate`, `revalidateTag()` | page cache fresh for 60 s, then stale-while-revalidate; purge by the API's cache tags through `POST /_ssr/webhook` |
| ISR on demand | the kernel's webhook (`exp:graphql:webhooks`) on publish |
| `notFound()` | `NotMine`: the page is declined with 501 `X-Exp-SSR: pass` and PHP media answers |
| `redirect()` | `Redirect`: a 302, used for `ng_person` |
| Streaming, `loading.tsx`, Suspense | not used: `renderToString` renders the whole page |
| Server Actions | none; forms post to the kernel (PHP) |
| `next/image` | image aliases of the kernel (`i480`, `i1320` ...) with `srcset` |
| `next/head`, `metadata` | `Document.tsx` writes media's head: title, description, Open Graph, canonical, JSON-LD |
| Middleware | the front (vcc, Velocity node module or nginx) routes GET/HEAD to Node and everything else to PHP |
| Vercel deploy | a systemd unit, vcc or Velocity on your own server |

## What carries over

- The habit of loading data on the server and passing plain serializable props.
- Tag-based cache invalidation: the API returns `X-Exponential-Cache-Tags`, the service stores them with each page
  and each API answer, and purges by tag.
- Thinking about TTFB, LCP and hydration cost.

## What does not

- **No React Server Components, no streaming.** The whole document is rendered with `renderToString` and hydrated
  whole with `hydrateRoot(document, ...)`.
- **No route handlers.** The service's own endpoints are fixed: `/_ssr/health`, `/_ssr/purge`, `/_ssr/webhook`.
- **Fallback instead of errors.** Where Next.js would throw a 500, react_media hands the request to PHP media.
- **The CMS owns the URLs.** Editors move a node; its URL alias changes; nothing in the code changes.

## Next.js on the same content

If you want Next.js itself, use the SDK packages in a Next.js app: on the server call the client directly
(`client.execute()` gives `data` and `cacheTags`), and use `layoutResponseHeaders()` of `@exponentialcms/layouts`
for CDN tag headers. That is your own app; see [Headless beyond this extension](headless-beyond-this-extension.md).

## First hour checklist

1. Map one Next.js route of yours to a content class: which class would be its page?
2. Read `loadPage()` in `ssr/src/data.ts` end to end: it is the loader.
3. Read `cached()`, `render()` and `purge()` in `ssr/src/server.ts`: they are the revalidation.
4. Start the service and request a page twice: `X-Exp-SSR-Cache` goes from `MISS` to `HIT`.
5. Request a page with `?x=1` and read `X-Exp-SSR-Reason: query`.

## See also

- [Concepts: advanced theory](concepts-advanced-theory.md)
- [Data fetching and caching](data-fetching-and-caching.md)
- [Suspense and streaming](suspense-and-streaming.md)
- [Caching and purging](caching-and-purging.md)
- [SEO](seo.md)
