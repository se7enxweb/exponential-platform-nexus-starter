# Components and props for content fields

> Level: Beginner · [All guides](index.md)

In react_media, every PHP template of the media design has a React component with the same markup. Those
components get their props from one serializable object, `PageData`, which the server builds from the Exponential
GraphQL API. This page shows how content fields become props, and how to add your own in a fork.

## One object in, the whole page out

`ssr/src/types.ts` defines the shapes every component reads:

| Type | What it holds | Built by |
|---|---|---|
| `PageData` | the page: prefix, menus, breadcrumb, zones, the full view, the footer | `loadPage()` in `ssr/src/data.ts` |
| `FullData` | the full view of a node: title, authors, date, image, intro and body HTML, tags, recipe facts, gallery, category children | `toFull()` in `data.ts` |
| `Item` | one item of a block's collection, with the fields media's item views read | `toItem()` in `data.ts` |
| `BlockData`, `ZoneData` | a layout's zones and blocks with their parameters and items | `toBlock()` in `data.ts` |
| `ImageData` | `src`, `alt`, `width`, `height`, `srcset` | `image()` in `data.ts` |

Components never call the API. The server fetches, maps raw GraphQL answers to these types, and passes them down.
The same object is serialized into `<script id="exp-react-data">` so the browser hydrates with identical props.

## A field as a prop

The item views in `ssr/src/content/views.tsx` are typical. A recipe's preparation time and calories are plain
numbers on `Item`:

```tsx
function RecipeDetails({ item }: { item: Item }): ReactElement {
  return (
    <span className="recipe-details">
      {item.preparationTime !== null && (
        <span>
          <i className="icon-clock"></i> <span className="exp_integer-field">{item.preparationTime}</span> min
        </span>
      )}
      ...
    </span>
  );
}
```

Two conventions follow media's templates:

- **Empty is `null`, not missing.** The mapping helpers `str()` and `num()` in `data.ts` turn empty strings and
  non-numbers into `null`, so a component checks `!== null` once.
- **Field classes match the PHP output.** `exp_integer-field`, `exp_string-field` and `exp_richtext-field` are the
  wrappers media writes around a field; the parity check compares them, and the inline editor finds fields by them.

## Rich text fields

Rich text arrives as rendered HTML (`body { html }`, `full_intro { html }`). `data.ts` passes it through
`localizeHtml()` and `tocAnchors()` and the component renders it with a small helper in `ssr/src/content/full.tsx`:

```tsx
function Html({ html, className }: { html: string; className?: string }): ReactElement {
  return <div className={className ?? 'exp_richtext-field'} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

See [Rich text](rich-text.md) for why, and for the React-element alternative in `@exponentialcms/react`.

## Adding a field in your fork

1. Ask for it in the query. For a full view, add it to the class fragment in `pageQuery()` in `data.ts`, for example
   `... on ng_article { ... subtitle }`. A query naming a field the class lacks fails as a whole, so only add fields
   that exist on that class.
2. Add the prop to the type in `types.ts` (`FullData` or `Item`), typed as `string | null`.
3. Map it in `toFull()` or `toItem()` with `str()` / `num()`.
4. Render it in the component, with media's markup if media shows it.
5. `cd ssr && npm run typecheck && npm test && npm run build`, then compare with `exp:react:parity`.

## Pitfalls

- **Props must be JSON.** `PageData` is serialized for hydration. No `Date`, `Map`, functions or class instances;
  `formatDate()` in `lib.ts` returns `{ iso, text }` for that reason.
- **Do not compute in the browser what the server computed differently.** Locale-dependent formatting or
  `Math.random()` in render produces [hydration mismatches](hydration-mismatches.md).
- **Keep media's class names**, even if they look odd: the stylesheets are media's, unchanged.

## See also

- [TypeScript](typescript.md)
- [Hooks and API data](hooks-and-api-data.md)
- [Images and responsive variants](images.md)
- [Rich text](rich-text.md)
- [Writing a new page type](writing-a-new-page-type.md)
