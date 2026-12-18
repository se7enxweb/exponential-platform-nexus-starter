# Writing a new page type

> Level: Advanced · [All guides](index.md)

[Migrating a page type](migrating-a-page-type.md) copies a page media already renders. This page is about a class
that is new: a content class you add to the installation and want to render with React from day one, in your own fork.

## The parts a page type touches

| Part | File | What you add |
|---|---|---|
| Content class | the administration (Setup, Classes) | the class and its fields |
| API | nothing | every class is in the GraphQL schema as a type named after its identifier |
| Query | `ssr/src/data.ts`, `pageQuery()` | an inline fragment `... on <class> { ... }` |
| Data shape | `ssr/src/types.ts` (`FullData`), `toFull()` | the fields your component needs |
| Component | `ssr/src/content/full.tsx` | the component, registered in `FULL_VIEWS` |
| List views | `ssr/src/content/views.tsx`, `ITEM_SELECTION` in `data.ts` | how the class looks inside a list block |
| Switch | `ssr/site.config.json`, `enabledTypes` | the class identifier |
| PHP fallback | your design's `full_<class>.tpl` (optional) | the page PHP shows when Node declines |

## The PHP fallback decides how safe you are

`react_media` has no templates of its own; its fallback is `media`. For a new class media has no full view, so PHP
would render it with the generic full view of `standard`. Two choices:

- **Write a TPL full view too** in your fork's design. Then the fallback looks right, and parity can compare the two.
- **Render it with React only.** Then a declined page (a block not ported, an API error, the service down) shows the
  generic PHP view. Acceptable for an internal page type, risky for a public one.

## Step by step

1. Create the class with clear identifiers (`ng_event`, fields `title`, `start`, `location`, `body`).
2. Query it:

   ```bash
   curl -s https://www.example.com/api/graphql -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
     -d '{"query":"{ node(urlAlias: \"events/launch\") { name classIdentifier ... on ng_event { title body { html } } } }"}'
   ```

3. Add the fragment to `pageQuery()` and the fields to `FullData` (nullable, filled in `toFull()` for your class).
4. Write the component in `full.tsx`, reusing `FullHeader`, `FullImage` and `FullBody`, and add it to `FULL_VIEWS`.
5. If the class appears in list blocks, add a fragment to `ITEM_SELECTION`, map it in `toItem()` and handle it in
   `ItemView` (`views.tsx`).
6. `npm run typecheck && npm test && npm run build` in `ssr/`.
7. Add the identifier to `enabledTypes`, restart the service with the new build, and check the headers:

   ```bash
   curl -sI http://127.0.0.1:7390/react/events/launch | grep -i '^x-exp'
   ```

8. With a TPL fallback, run `exp:react:parity` on a few addresses of the class.

## Design rules that keep it maintainable

- Keep data loading in `data.ts` and pure helpers in `lib.ts`; components only render props.
- Write class names your design's CSS already has; the stylesheets are linked from the PHP page head.
- Render rich text the way the other views do (API `html`, `localizeHtml()`), so links stay in the siteaccess.
- Put anything interactive behind `useEffect`, so the server markup and the first browser render are equal
  ([Hydration mismatches](hydration-mismatches.md)).

## See also

- [Migrating a page type](migrating-a-page-type.md)
- [Components and props](components-and-props.md)
- [TypeScript](typescript.md)
- [Fork us, please!](fork-us.md)
- [Writing a block](writing-a-block.md)
