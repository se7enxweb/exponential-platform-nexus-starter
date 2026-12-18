# Coming from Gatsby

> Level: Beginner · [All guides](index.md)

Gatsby pulls content from a CMS at build time into a GraphQL data layer and writes static HTML. react_media also
speaks GraphQL to a CMS, but at request time, and it keeps each rendered page in a cache instead of a build folder.

## The map

| Gatsby | react_media |
|---|---|
| Source plugin (`gatsby-source-*`) | `@exponentialcms/client` against the Exponential GraphQL API (`/api/graphql`, `X-Siteaccess`) |
| Build-time GraphQL data layer | the real API, queried per page in `ssr/src/data.ts` |
| Page queries / `useStaticQuery` | the queries of `loadPage()`: `pageQuery`, `fetchLayout`, the topics, children and gallery queries |
| `createPages` in `gatsby-node.js` | none: every URL alias of the content tree is a page; the service renders the classes in `enabledTypes` |
| Static HTML in `public/` | the page cache, persisted to `EXP_SSR_CACHE_DIR` and restored at start |
| Incremental builds | purge by cache tags (`POST /_ssr/webhook`) and the warm-up that renders marked pages again, two at a time |
| `gatsby-plugin-image` | image aliases (`i160`, `i320`, `i400`, `i480`, `i1320`) with `srcset` |
| `gatsby-plugin-react-helmet` | media's head in `Document.tsx` |
| Hydration of static pages | the same: `hydrateRoot(document, ...)` |

## What carries over

- **GraphQL.** You write selections with fragments on content classes, for example
  `... on ng_article { title body { html } }`. The class identifiers are the GraphQL types.
- **Hydrated HTML.** Pages are complete without JavaScript, then React takes over the interactive parts.
- **A pre-rendered feel.** The warm-up crawls the front page and every address it links to at start and every
  1800 s, so visitors rarely wait for a render.

## What does not

- **No build-time data.** Nothing is fetched during `npm run build`; the build only compiles code. Content changes
  never need a rebuild.
- **No static export.** The service must run. If it does not, the site still answers: PHP media renders it.
- **No plugin ecosystem.** Features are code in `ssr/src/`, small and explicit.

## Static builds, if you need them

The SDK package `@exponentialcms/query` has `walkChildren` and `collectChildren` to walk a whole subtree page by
page, for example for a static build of your own. That is not part of this extension; see
[Headless beyond this extension](headless-beyond-this-extension.md).

## First hour checklist

1. Run a query yourself: `curl -s -H 'Content-Type: application/json' -H 'X-Siteaccess: react' -d '{"query":"{ node(urlAlias: \"\") { name } }"}' https://www.example.com/api/graphql`.
2. Read `ITEM_SELECTION` and `pageQuery()` in `ssr/src/data.ts`.
3. Start the service and watch the log line `{"event":"warm",...}`.
4. Read [Caching and purging](caching-and-purging.md).
5. Read [GraphQL queries](graphql-queries.md).

## See also

- [GraphQL queries](graphql-queries.md)
- [Data fetching and caching](data-fetching-and-caching.md)
- [Images](images.md)
- [Service worker and page cache](service-worker-and-page-cache.md)
