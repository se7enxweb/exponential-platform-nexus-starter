# Coming from Create React App or a Vite SPA

> Level: Beginner · [All guides](index.md)

You have built single-page apps: one `index.html`, a bundle that fetches JSON and renders everything in the browser,
a client router. This page maps what you know to react_media, where React renders on the server first and the
browser only hydrates.

## The map

| In your SPA | In react_media |
|---|---|
| `index.html` with an empty `<div id="root">` | `Document.tsx` renders the whole `<html>` on the server |
| `createRoot(el).render(<App />)` | `hydrateRoot(document, <Document doc page />)` in `ssr/src/client.tsx` |
| React Router / TanStack Router | no client router; the URL alias of the content tree decides the page, every navigation is a full page load |
| `useEffect` + `fetch` / React Query | data is loaded on the server in `ssr/src/data.ts` (`loadPage()`), handed to the browser as JSON in `#exp-react-data` |
| `.env` with `VITE_API_URL` | `EXP_SSR_*` environment variables of the Node service ([configuration reference](configuration-reference.md)) |
| `vite build` to `dist/` and a static host | two Vite builds (`vite.client.config.ts`, `vite.server.config.ts`), a Node service on 127.0.0.1 |
| Your own CSS | media's stylesheets, linked unchanged |
| 404 route | a page the service cannot render goes to the PHP media design |

## What carries over

- Components, props, hooks, `useState`, `useEffect`, `useRef`: the interactive parts (main menu, color mode,
  search box, user menu, cookie control) are plain React components in `ssr/src/pagelayout/`.
- TypeScript in strict mode, Vite as the build tool, ES modules.
- Your testing habits: the service has `node --test` tests in `ssr/test/`.

## What does not

- **No data fetching in the browser.** A component receives everything as props from `PageData`
  (`ssr/src/types.ts`). Only the editor chunk for signed-in editors talks to the API from the browser.
- **No client-side routing.** Links are real `<a href>` to URL aliases; the server answers each one.
- **`window` is not there during render.** Code that touches `document` or `localStorage` belongs in `useEffect`,
  as `CookieControl.tsx` does.
- **Markup is not yours to invent.** react_media reproduces media's markup token for token; `exp:react:parity` checks it.

## A useful mental shift

Think of `loadPage()` as your "loader" and of `PageData` as the props of the whole app. The first paint is
complete HTML, so LCP and SEO do not depend on JavaScript; hydration only attaches event handlers.

```bash
cd ssr
npm run deps && npm run typecheck && npm test && npm run build
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -sI http://127.0.0.1:7399/react/
```

## If you still want a SPA

You can build one on the same API with the SDK packages (`@exponentialcms/client`, `@exponentialcms/react` with
`useQuery`), for example from `npx github:se7enxweb/create-exponentialcms my-site --sdk-source github --framework react`.
That is a separate app, not this extension: see [Headless beyond this extension](headless-beyond-this-extension.md).

## First hour checklist

1. Read [Exponential React concepts](concepts-beginners-guide.md) (content tree, nodes, siteaccesses).
2. Build and start the service as above; open `/_ssr/health`.
3. Read `ssr/src/client.tsx` (20 lines) and `ssr/src/Document.tsx`.
4. Follow one request through `server.ts` -> `data.ts` -> `Document.tsx`.
5. Change a class name in `pagelayout/Footer.tsx`, rebuild, compare with `exp:react:parity` and see it fail.

## See also

- [Routing and URL aliases](routing-and-url-aliases.md)
- [Data fetching and caching](data-fetching-and-caching.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Architecture](architecture.md)
