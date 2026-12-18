# Coming from ezjscore and expui

> Level: Beginner · [All guides](index.md)

This page is for designers who built interactive Exponential pages the classic way: `ezjscore` server functions called
with `$.ez()`, scripts and stylesheets bundled by the ezjscore packer, template partials loaded over AJAX, and, on
current installations, Exponential UI (`expui`) with its `Exp.io` calls and `data-exp-*` modules. It maps each of those
ideas to react_media and gives a migration path for a design built on them.

## The two extensions in one paragraph each

**ezjscore** (1.8 line) is the kernel's JavaScript and AJAX layer. Server functions are PHP classes registered in
`ezjscore.ini` under `[ezjscServer_<name>]` and called at `/ezjscore/call/<class>::<function>::<args>`; they answer
JSON or, for template functions (`ezjsctemplate`), a rendered `.tpl`. The template operators `ezscript`, `ezcss` and
their `_require`/`_load` variants bundle files through the packer, with the time of the last change in the file name.
`ezjsc::jquery` loads jQuery 4.0.0 (jQuery UI 1.14.2 with `ezjsc::jqueryUI`; jQuery Migrate 4 ships but is off), and
`ezjsc::jqueryio` adds `$.ez()` and `$.fn.ez()`. YUI 2 and YUI 3 were removed in 1.5.0.

**expui** (Exponential UI, 1.0 line) is the supported JavaScript API on top of it: jQuery 4 as `Exp.$`, Promise-based
server calls (`Exp.io.call()`, `.form()`, `.poll()`), modules started from `data-exp-<name>` attributes
(`Exp.register()`, `Exp.start()`), and widgets that replaced YUI (collapse, sticky, dialog, upload, datatable,
datepicker, autosave). `exp::compat` keeps `$.ez()` working on top of `Exp.io`.

## The map

| ezjscore / expui | react_media |
|---|---|
| Server function `myclass::list::2` at `/ezjscore/call/` | a GraphQL query to `/api/graphql` through `@exponentialcms/client` (`ssr/src/data.ts`) |
| `$.ez('ezjscnode::subtree', ...)`, `Exp.io.call(...)` in the browser | the data is loaded on the server before render and shipped as JSON in `#exp-react-data`; no call from the browser |
| `ezjsctemplate::<tpl>` partials, `$('#box').ez(...)` | a React component, rendered on the server with the page (SSR) and hydrated |
| `{ezscript_require(array('ezjsc::jquery', 'my.js'))}` | the Vite client bundle `dist/client/assets/*.js`, one `type="module"` script per page |
| `{ezcss_require(...)}` and the packer | unchanged: React pages link media's packed stylesheets, read from media's own page head (`ssr/src/theme.ts`) |
| `AppendLastModifiedTime` file names | content hashes in the bundle's file names, served `immutable` for a year |
| `Exp.register('x', fn)` + `data-exp-x` | a component with `useEffect` for the browser-only part |
| `Exp.io.Error` kinds (`signedout`, `refused` ...) | `ExponentialGraphQLError` and the other typed errors of the client; on the server a failure hands the page to PHP |
| `Exp.prefs`, `$.ez.setPreference()` | not used by React pages; preferences stay with the kernel's PHP pages |
| `ezxform_token` read from `#ezxform_token_js` | no token in cached pages; the editor reads the session's `csrf-token` from the PHP page ([Editing in place](editing-in-place-for-developers.md)) |
| jQuery helpers (`$.fn.ez`, `.expCollapse`) | hooks: `useState`, `useEffect`, `useRef` in the components; `useQuery` of `@exponentialcms/react` for apps of your own |

## What carries over

- **The packer for CSS.** React pages use media's stylesheets exactly as the packer bundles them. The react siteaccess
  even switches the packer on (`settings/siteaccess/react/ezjscore.ini.append.php`, `Packer=enabled`).
- **Server functions for PHP pages and the admin.** Everything that stays on PHP (checkout, the edit form, answers after a post, the admin)
  keeps its ezjscore and expui code untouched.
- **The permission model.** A server function checks policies (`RequirePolicy`, `FunctionList`); the GraphQL API does
  the same for every field. Nothing in React bypasses the kernel.
- **Some markup that points at ezjscore.** A paged list block writes media's "Load more" link with
  `data-url=".../ezjscore/call/expajaxloadmore::loadMore"` (`Paged` in `ssr/src/explayouts/Layout.tsx`), and the
  header's search box keeps media's suggestion markup and loads `/design/standard/javascript/page/search_suggest.js`.

## What does not

- **No jQuery, no `$.ez()`, no expui on React pages.** The `Document` links only media's stylesheets and its color mode
  guard; media's packed scripts (including `ajax-load-more.js` and the expui modules) are not loaded. So in this build
  the "Load more" link carries its data but has no handler on React pages; the first page of the list is complete
  without it.
- **No HTML partials over AJAX.** A component renders on the server with the rest of the page. Interactive state lives
  in React after hydration.
- **No `ezjscore/call` from Node.** The SSR service reads only the GraphQL API; server functions are not part of the
  API contract it relies on.

## Migration path for an ezjscore/expui design

1. **Inventory.** List every `ezscript_require`, `$.ez()`, `Exp.io.call()`, `ezjsctemplate` partial and
   `data-exp-*` module of the design, and the server functions they call (`[ezjscServer_*]` in your `ezjscore.ini`).
2. **Sort them.** Reading content (lists, subtrees, search hints) moves to GraphQL. Writing (preferences, uploads,
   publishing queue) and anything tied to the session stays on PHP pages for now.
3. **Replace reads with the API.** For each server function that reads, write the matching query fragment in
   `ssr/src/data.ts` (see [GraphQL queries](graphql-queries.md)). Check the fields with `curl` against `/api/graphql`.
4. **Replace partials with components.** Each `ezjsctemplate` partial becomes a component that takes props; its first
   render must not depend on the browser ([Hydration mismatches](hydration-mismatches.md)).
5. **Replace `data-exp-*` modules with effects.** The `init($el, options)` of `Exp.register()` becomes a `useEffect` in
   the component; options become props.
6. **Keep the PHP fallback honest.** Leave the class out of `enabledTypes` until the React page passes
   `exp:react:parity`; until then visitors keep the PHP page with its ezjscore code.

## Pitfalls

- **`$.ez()` with a form token in cached HTML.** A React page is shared between visitors; never put
  `ezxform_token` or a session value into it.
- **Server functions answer HTML or JSON as they like.** GraphQL answers are typed and carry cache tags
  (`X-Exponential-Cache-Tags`); the purge model depends on them, so do not mix in data from `ezjscore/call`.
- **jQuery Migrate.** It is off in ezjscore 1.8; old plugins that need it break on PHP pages too, not only in React.
- **Two jQuery copies.** If a fork loads jQuery into React pages for a plugin, load it once, after hydration, and keep
  it away from elements React renders.

## First hour checklist

- [ ] Open a page with `X-Exp-SSR: off` and list its `ezscript` bundles in the page source.
- [ ] Find the `[ezjscServer_*]` blocks your design uses.
- [ ] Run one of your reads as a GraphQL query with `curl` against `/api/graphql`.
- [ ] Read `Paged` in `Layout.tsx` and `SearchBox` in `Header.tsx`: the two places React still writes ezjscore-era markup.
- [ ] Read [Migrating a page type](migrating-a-page-type.md).

## See also

- [Coming from jQuery](from-jquery.md)
- [Coming from server templates](from-server-templates.md)
- [GraphQL queries](graphql-queries.md)
- [Hooks and API data](hooks-and-api-data.md)
- [Theming and CSS](theming-and-css.md)
