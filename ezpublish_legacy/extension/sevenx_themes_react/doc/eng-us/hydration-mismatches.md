# Hydration mismatches

> Level: Advanced · [All guides](index.md)

A hydration mismatch means the HTML the server sent and the tree React builds in the browser differ. React 19 then
repairs the page on the client, which costs time and can flash. This page explains how `react_media` avoids them and
how to find one.

## How hydration works here

- The server renders the whole document with `renderToString(<Document doc page />)` (`ssr/src/server.ts`).
- The same `doc` and `page` objects go into `<script type="application/json" id="exp-react-data">`, escaped by
  `jsonForScript()`.
- `ssr/src/client.tsx` reads that JSON and calls `hydrateRoot(document, <Document doc={doc} page={page} />)`.

So the browser renders from exactly the data the server used. Mismatches can only come from code that renders
differently in the two places.

## Where they are reported

`client.tsx` passes `onRecoverableError` to `hydrateRoot`. Every recovered mismatch is logged in the browser console as:

```text
react_media: hydration <error>
```

Open the console on a page served by React (`X-Exp-Render: react-ssr`) and look for that line.

## Usual causes, and the pattern the code uses

| Cause | What the code does instead |
|---|---|
| Reading `document.cookie`, `window`, `localStorage` while rendering | read them in `useEffect`; the cookie banner (`CookieControl.tsx`) starts closed and opens after mount |
| The time or a random value in markup | dates come formatted from the data (`formatDate()` in `lib.ts`), never from `new Date()` at render |
| Locale-dependent formatting (`toLocaleString`) | fixed formats written by hand, as media writes them |
| Browser extensions changing the DOM | not in your control; test in a clean profile |
| A slider computing state from the window width | the sushi bar and the gallery write media's plain Swiper markup on the server; the state comes after hydration |
| Invalid HTML nesting (a `div` in a `p`) | the browser re-parents it before React sees it; keep media's valid markup |

A rule of thumb: the first client render must be a pure function of `doc` and `page`. Everything else goes into an
effect.

## Rich text and `dangerouslySetInnerHTML`

Rich text is inserted as HTML strings. React does not compare the inner HTML of such an element, but the string must
still be identical on both sides; it is, because it comes from the same JSON. Do not post-process it in the browser
before hydration.

## Finding a mismatch

1. Fetch the server HTML: `curl -s https://www.example.com/react/page > server.html`.
2. Open the page with the console open and note the hydration warning.
3. Search `server.html` for the element named in the warning and compare it with the element in the DOM inspector.
4. Fix the component so its first render does not depend on the browser, rebuild (`npm run build`), restart the
   service and purge the page.

## See also

- [Debugging SSR](debugging-ssr.md)
- [Suspense and streaming](suspense-and-streaming.md)
- [State management](state-management.md)
- [Error boundaries](error-boundaries.md)
