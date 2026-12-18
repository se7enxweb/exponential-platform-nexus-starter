# Coming from Astro and islands

> Level: Beginner · [All guides](index.md)

Astro renders HTML on the server and ships JavaScript only for the islands that need it. react_media sits close to
that idea in its output (complete HTML first, small interactive parts), but it uses classic full hydration: the
whole document is one React tree.

## The map

| Astro | react_media |
|---|---|
| `.astro` pages in `src/pages/` | no file routes; URL aliases of the content tree, parsed by `parseRequestPath()` |
| Frontmatter fetch in a page | `loadPage()` in `ssr/src/data.ts` |
| `<Component client:load />` islands | the whole document hydrates: `hydrateRoot(document, <Document />)` |
| `client:only`, `client:visible` | not available; browser-only code runs in `useEffect` |
| Zero JS by default | one browser bundle, plus a separate editor chunk loaded only for signed-in editors |
| Content collections | the Exponential content tree, read through GraphQL |
| SSR adapter (`@astrojs/node`) | the service itself is a Node HTTP server (`node dist/server.js`) |
| `Astro.redirect()` | `Redirect` in `data.ts` |
| Layouts in `src/layouts/` | `Document.tsx` and the page's Exponential Layouts layout |

## What carries over

- **HTML first.** Every React page is complete before any script runs; the cookie banner even stays hidden
  without JavaScript, as media's does.
- **Small interactive parts.** Header menu, color mode, search box, user menu, sushi bar and cookie control are the
  only places with state.
- **Lazy extras.** The editor is a dynamic `import('./edit/index.js')` that visitors never load.

## What does not

- **No partial hydration.** React hydrates the full tree, so markup must match between server and browser
  everywhere, not only inside islands. See [Hydration mismatches](hydration-mismatches.md).
- **No per-component framework choice.** It is React only.
- **The data for hydration is in the page** as JSON (`#exp-react-data`): all of `PageData`, not only what islands need.

## Islands in your own front end

`@exponentialcms/layouts` ships example components for Astro (copied from its `examples/`), and the SDK runs in
Astro's server code. If islands are your goal, build an Astro front end on the same API; see
[Headless beyond this extension](headless-beyond-this-extension.md). A move of react_media itself to islands is not
planned in the code today.

## First hour checklist

1. View source on a React page: find `#exp-react-data` and the single `<script type="module">`.
2. Read `ssr/src/client.tsx` and the dynamic import of the editor.
3. Disable JavaScript and click through a page: everything but the interactive widgets works.
4. Read [Performance](performance.md) for the bundle size view.
5. Read [Concepts: beginner's guide](concepts-beginners-guide.md).

## See also

- [Performance](performance.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Layouts and blocks](layouts-and-blocks.md)
- [Headless beyond this extension](headless-beyond-this-extension.md)
