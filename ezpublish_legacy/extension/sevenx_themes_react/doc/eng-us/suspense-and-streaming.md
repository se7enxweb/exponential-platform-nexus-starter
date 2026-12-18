# Suspense and streaming

> Level: Advanced · [All guides](index.md)

React 19 can stream HTML, suspend on data and render server components. react_media uses none of that today, on
purpose. This page says what the service does instead, why, and what changes if a fork wants streaming.

## What the service does

`produce()` in `ssr/src/server.ts` waits for all data, then renders the whole document to one string:

```ts
const html = `<!DOCTYPE html>${renderToString(createElement(Document, { doc, page }))}`;
```

There is no `renderToPipeableStream`, no `<Suspense>` boundary waiting for data on the server, and no React Server
Components. The browser hydrates the complete document with `hydrateRoot(document, ...)` in `ssr/src/client.tsx`.

## Why a string

- **The page cache stores strings.** A finished page is kept in memory, written to `EXP_SSR_CACHE_DIR`, and served
  on later requests in one write. Most requests are cache hits; streaming helps only on a miss.
- **Parity needs the final HTML.** `exp:react:parity` compares the React page with the PHP media page as a
  normalized DOM. A page that streams placeholders first is harder to compare.
- **Decline before the first byte.** The service may still decide, late in `loadPage()`, that a page is not its own
  (an unported block, an empty dynamic collection) and answer `501` with `X-Exp-SSR: pass`, so the front serves
  PHP. Once a stream has started, that hand-off is no longer possible.
- **Stale-while-revalidate hides the wait.** A visitor gets the old copy while one render refreshes it.

## What a cache miss costs

On a miss the visitor waits for the slowest query plus `renderToString`. `loadPage()` starts the page query, the
layout and the topics query together to keep that short, and `EXP_SSR_API_TIMEOUT_MS` (4000) caps each API answer;
on timeout or error the front serves PHP. The warm-up crawl at start, every 1800 seconds, and the front page every
60 seconds make misses rare.

## Streaming in your own fork

If your pages are large and personal (so uncacheable), streaming can pay off. A sketch of the change, not code of the
extension:

```ts
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(createElement(Document, { doc, page }), {
  onShellReady() {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.write('<!DOCTYPE html>');
    pipe(res);
  },
  onShellError() { /* answer 503 with X-Exp-SSR: pass so the front serves PHP */ },
});
```

What you give up: the cached string (you would tee the stream into the cache), the late decline (decide before
`onShellReady`), and simple parity runs. Keep `X-Exp-SSR: pass` working for every error before the shell.

## Suspense in the browser

`<Suspense>` with `lazy()` works for client-only parts. The extension's own example is the editor chunk: it is loaded
with a dynamic `import('./edit/index.js')` only for signed-in editors, outside the React tree. For lazy components in
the tree, make sure the server renders the same fallback the browser first shows, or hydration fails.

## See also

- [Data fetching and caching](data-fetching-and-caching.md)
- [Performance](performance.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
