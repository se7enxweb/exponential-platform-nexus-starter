# GraphQL queries

> Level: Intermediate · [All guides](index.md)

Everything react_media shows comes from the GraphQL API of the Exponential kernel, read through
`@exponentialcms/client`. This page lists the queries a page needs, how to read and change them, and how to try one
by hand.

## Switch the API on

The API is off until a siteaccess allows it:

```bash
./console exp:graphql:enable --siteaccess=react --apply
```

The endpoint is `/api/graphql` of the site; the client names the siteaccess with the `X-Siteaccess` header.

## The client

`makeClient()` in `ssr/src/data.ts` builds one client for the whole service:

```ts
createClient({
  url: config.apiUrl,            // EXP_SSR_API_URL, default the site
  siteaccess: config.siteaccess, // EXP_SSR_SITEACCESS, default react
  timeoutMs: config.timeoutMs,   // EXP_SSR_API_TIMEOUT_MS, default 4000
  retry: { attempts: 1 },
  ...(config.apiKey ? { auth: apiKey(config.apiKey) } : {}),  // EXP_SSR_API_KEY
  fetch: signedFetch(fetch ?? ((i, n) => globalThis.fetch(i, n))),
});
```

`signedFetch()` adds the request shield's `X-Exp-Self` signature ([Request shield and signing](request-shield-and-signing.md)),
and the `fetch` handed in is the cache of API answers when it is on ([Caching and purging](caching-and-purging.md)).

## The queries of one page

| Query (operation name) | Where | What |
|---|---|---|
| `ReactMediaPage` | `pageQuery()` | the node with the fields of its class, plus the "chrome": site info, footer links, one aliased `node(id:)` per menu entry |
| `ExponentialLayout` | `fetchLayout()` of `@exponentialcms/layouts` | zones, blocks, items (`ITEM_SELECTION`), `totalCount` per block |
| topics | `TOPICS_QUERY` | the `ng_topic` pages and their keywords, for the main topic link |
| `ReactMediaPageExtras` | `pageExtras()` | `teaser_intro` and `sponsored_content_disclosure` of the page's class |
| breadcrumb | `loadBreadcrumb()` | name and alias of each ancestor below the home node |
| `ReactMediaChildren` | `CHILDREN_QUERY` | a category's first 12 children, newest first |
| `ReactMediaGallery` | `GALLERY_QUERY` | a gallery's image children by priority |

Module pages use `ReactMediaChrome` only; the sitemap and tag cloud views use `ReactMediaNodeView`,
`ReactMediaSitemap` and `ReactMediaTagCloud`.

The node query and the layout query start together. When the node's class is not rendered by React, the page is
declined as soon as the node is known, without waiting for the layout.

## Fragments per class

Fields differ per content class, so the queries use inline fragments:

```graphql
node(urlAlias: $alias) { id name classIdentifier
  ... on ng_recipe { title preparation_time serving_calories full_intro { html } body { html } } }
```

A query that names a field the class does not have fails as a whole. That is why `pageExtras()` asks for
`teaser_intro { html } sponsored_content_disclosure` first, then for `teaser_intro { html }` alone, and gives up quietly.
Follow the same pattern when your installation's classes differ from the media demo.

## Image aliases in a query

Images are asked for by alias, with aliases of the GraphQL field (`IMAGE()` in `data.ts`):

```graphql
image { alt u480: url(alias: "i480") u480W: width(alias: "i480") u480H: height(alias: "i480") }
```

See [Images](images.md).

## Try a query by hand

```bash
curl -s https://www.example.com/api/graphql \
  -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
  -d '{"query":"{ node(urlAlias: \"recipes\") { name classIdentifier } }"}'
```

The answer header `X-Exponential-Cache-Tags` lists the tags the service stores the answer under.

## Limits

- The API has a complexity limit. Large selections are split into queries of their own (the category children, the
  gallery, the sitemap), each with a lean selection (`CHILD_SELECTION`, `LEAN_IMAGE`).
- Anonymous requests count against a per-IP limit. A busy service should send a public read key
  (`EXP_SSR_API_KEY`), which has its own limit.

## See also

- [Data fetching and caching](data-fetching-and-caching.md)
- [Hooks and API data](hooks-and-api-data.md)
- [Layouts and blocks](layouts-and-blocks.md)
- [Request shield and signing](request-shield-and-signing.md)
- [Configuration reference](configuration-reference.md)
