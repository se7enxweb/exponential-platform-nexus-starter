# Writing a block

> Level: Advanced · [All guides](index.md)

A page whose layout holds a block react_media does not know goes to PHP media. This page walks through porting one
more block definition (or one more view type of `list`) so those pages render with React too. The work is always the
same: read media's template, write a component with the same markup, switch it on, prove parity.

## 1. Find out which block stops a page

Ask the service directly, on the node where it runs:

```bash
curl -sI http://127.0.0.1:7390/react/some/landing-page | grep -i x-exp-ssr-reason
# X-Exp-SSR-Reason: block not ported: list/carousel
```

The log line of the request says the same (`"pass":"block not ported: list/carousel"`).

## 2. Read media's template

The block templates are in `extension/sevenx_themes_media/design/media/templates/explayouts/block/`. Note:

- the wrapper classes (`block.tpl` builds them; `blockClassName()` in `ssr/src/lib.ts` already copies that);
- the parameters the template reads (`param(block.parameters, '<name>')` gives `''` for a missing one, as the
  template language does);
- the item view the template includes for each item (`ItemView` in `ssr/src/content/views.tsx` has `overlay`,
  `standard`, `standard_with_intro`, `listitem`, `listitem_with_intro`, `line`, `line_with_intro`, `mini`).

## 3. Make sure the data is there

The item fields come from `ITEM_SELECTION` in `ssr/src/data.ts`. If the template reads a field that is not in the
selection, add it there, inside the fragment of the class (`... on ng_article { ... }`), and map it in `toItem()`.
Every field becomes part of `Item` in `ssr/src/types.ts`.

## 4. Write the component

In `ssr/src/explayouts/Layout.tsx`, next to `Grid` and `GridFeatured`. A sketch for a new `list` view type
(an example; `carousel` is not a view type this repository ships):

```tsx
function Carousel({ block }: { block: BlockData }): ReactElement | null {
  if (block.items.length === 0) return null;
  const view = block.itemViewType || 'overlay';
  return (
    <div className="carousel-row">
      {block.items.map((item) => (
        <div className="carousel-item" key={item.locationId}>
          <ItemView item={item} view={view} />
        </div>
      ))}
    </div>
  );
}
```

Call it from `List` (`if (vt === 'carousel') return <Carousel block={block} />;`), or for a new definition add a
`case` to `BlockBody`.

Rules that keep parity:

- Same element names, same class names, same attribute values as media. Text the template writes is English and
  stays English here.
- No `Date.now()`, `Math.random()` or `window` while rendering: the server and the browser must produce the same
  markup ([Hydration mismatches](hydration-mismatches.md)). Browser-only behavior goes into `useEffect`, as `SushiBar`
  does with the slider state.

## 5. Switch it on

Add the view type (or the definition) to `RENDERED_BLOCKS` in `ssr/src/lib.ts`:

```ts
list: ['', 'list', 'grid', 'grid_featured', 'mini', 'carousel'],
```

Until this line changes, `unportedBlock()` keeps declining the page, so a half-finished component never reaches a
visitor.

## 6. Build, test, compare

```bash
cd ssr && npm run typecheck && npm test && npm run build
./console exp:react:parity --url=https://www.example.com/react/some/landing-page --ssr=http://127.0.0.1:7390
```

Add a unit test for any helper you wrote to `ssr/test/lib.test.mjs` (the tests import `dist/lib.js`, so helpers belong
in `lib.ts`). Then deploy the build and restart the service ([Deployment recipes](deployment-recipes.md)).

## See also

- [Layouts and blocks](layouts-and-blocks.md)
- [Migrating a page type](migrating-a-page-type.md)
- [Components and props](components-and-props.md)
- [Testing](testing.md)
- [Hydration mismatches](hydration-mismatches.md)
