# Hooks and API data

> Level: Intermediate · [All guides](index.md)

If you come from a React app, you expect `useEffect` plus `fetch`, or a query hook, in the component that shows the
data. react_media does it differently: all data is loaded on the server before rendering, and the hooks in the
browser handle only interaction. This page explains the split and when a data hook still makes sense.

## Which hooks the extension uses

`grep -rn "use[A-Z]" ssr/src` shows only React's built-in hooks, and only for interaction:

| Where | Hooks | What for |
|---|---|---|
| `ssr/src/pagelayout/Header.tsx` | `useState`, `useRef`, `useCallback`, `useEffect` | main menu, search box, user menu, Escape and outside clicks |
| `ssr/src/pagelayout/CookieControl.tsx` | `useState`, `useEffect` | opening the banner when no choice is stored |
| `ssr/src/explayouts/Layout.tsx` | `useState`, `useEffect` | the sushi bar slider state after hydration |
| `ssr/src/content/full.tsx` | `useState`, `useEffect` | the gallery slider of a gallery page |

No component fetches data. `useEffect` does not run on the server, so anything a hook loads would be missing from the
server HTML, from the parity check and for visitors without JavaScript.

## Where the data comes from instead

`loadPage()` in `ssr/src/data.ts` runs the GraphQL queries through `@exponentialcms/client` and
`@exponentialcms/layouts`, builds a `PageData`, and the server renders `Document` with it. The browser reads the
same object from `#exp-react-data` in `ssr/src/client.tsx`:

```tsx
const el = document.getElementById('exp-react-data');
if (el?.textContent) {
  const { doc, page } = JSON.parse(el.textContent) as { doc: DocumentData; page: PageData };
  hydrateRoot(document, <Document doc={doc} page={page} />, { ... });
}
```

Think of `loadPage()` as the "loader" of Remix or the `getServerSideProps` of older Next.js: one place per page type.

## The SDK hook: `useQuery`

`@exponentialcms/react` is a dependency in `ssr/package.json`, but react_media does not import it today. Its query
hook is meant for browser-side data in a site or app of your own:

```tsx
import { ExponentialProvider, useQuery } from '@exponentialcms/react';

function Related({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<{ node: { name: string } | null }>(
    'query ($alias: String) { node(urlAlias: $alias) { name } }',
    { alias },
  );
  if (loading || error || !data?.node) return null;
  return <p>{data.node.name}</p>;
}
```

It returns `data`, `result` (cache tags, schema hash, request id), `error`, `loading` and `refetch()`. It runs in the
browser only; on the server, call the client directly, as `data.ts` does. This is an example for your own fork, not
code of the extension.

## When a browser hook is the right tool in a fork

- Data that is personal (a basket count, "my drafts"), which must never enter the shared page cache.
- Data that changes faster than the page cache refreshes (60 seconds by default).
- Progressive extras below the fold that may be missing without harm.

Everything that makes up the page itself belongs in `loadPage()`, so it is cached, purged by tags and compared by
parity.

## Pitfalls

- **A personal answer in `PageData` is a leak.** Rendered pages are cached and shared between visitors. The service
  reads the API anonymously; keep it that way.
- **The browser talks to the API under the visitor's identity**, with their rate limit and session. The SSR's public
  read key (`EXP_SSR_API_KEY`) is server-only; never ship it to the browser bundle.
- **Variables, never string building.** Pass visitor input as GraphQL variables, as `data.ts` does with `$alias`.

## See also

- [Data fetching and caching](data-fetching-and-caching.md)
- [State management](state-management.md)
- [GraphQL queries](graphql-queries.md)
- [Headless beyond this extension](headless-beyond-this-extension.md)
- [Suspense and streaming](suspense-and-streaming.md)
