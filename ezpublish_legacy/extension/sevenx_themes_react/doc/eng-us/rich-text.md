# Rich text

> Level: Intermediate · [All guides](index.md)

Articles, recipes, categories and rich text blocks carry formatted text written by editors. This page explains how
react_media shows it today, why, and what the SDK offers when your own design needs more control.

## What the extension does today

The page query in `ssr/src/data.ts` asks the API for the **rendered HTML** of each rich text field:

```graphql
... on ng_article { full_intro { html } body { html } }
```

The kernel renders that HTML the way media's own templates do, so the markup already matches. The service then
passes it through two helpers of `ssr/src/lib.ts` (both called by `html()` in `data.ts`):

- `localizeHtml(html, origin, prefix)`: the API links the main siteaccess with absolute addresses; inside the
  `react` siteaccess media links them below the prefix (`/react/...`). Static files (`/var`, `/extension`,
  `/design`, `/share`) stay outside the prefix.
- `tocAnchors(html)`: the API names header anchors after the field (`eztoc794_1`), media without it (`eztoc1`).

The result is put on the page with `dangerouslySetInnerHTML`, in the `Html` component of `ssr/src/content/full.tsx`
(class `exp_richtext-field`) and in `BlockBody` for `rich_text` blocks.

```tsx
function Html({ html, className }: { html: string; className?: string }): ReactElement {
  return <div className={className ?? 'exp_richtext-field'} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

## Is that safe?

The HTML comes from the site's own API, rendered by the kernel from the stored rich text format, not from a visitor.
The kernel escapes text and limits the elements editors can produce. The `rich_text` block is different: its
`content` parameter is HTML an editor typed into a layout block, and it is shown as stored, as media's
`block/rich_text.tpl` does. Who may edit layouts may write HTML into the page. See [Security](security.md).

## Why not the React renderer?

`@exponentialcms/richtext` and `<RichText>` of `@exponentialcms/react` turn the stored XML into a typed tree and
React elements. They are in `ssr/package.json` but not imported by `ssr/src` today: the goal of react_media is the
same bytes as media, and the kernel's own HTML is the shortest way there. A design of your own, which does not need
to match media, can use them:

```tsx
// An example for your own design; not code of this repository.
import { RichText } from '@exponentialcms/react';

// query: body { xml links { urlId nodeId objectId href anchor } }
<RichText xml={node.body.xml} links={node.body.links} headingOffset={1}
          resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)} />
```

Or in Node.js, without React:

```ts
import { parseRichText, toHtml, toText } from '@exponentialcms/richtext';
const tree = parseRichText(xml);
const html = toHtml(tree, { headingOffset: 1 });
const excerpt = toText(tree).slice(0, 160);
```

## Meta descriptions from rich text

`metaDescription()` in `ssr/src/lib.ts` makes the page's `<meta name="description">` from the intro HTML the way
media's `pagelayout/head/meta.tpl` does: tags become spaces, whitespace collapses, and text over 160 characters is cut
to 157 and ends with `...`.

## Embeds and custom tags

Embedded objects and custom tags inside rich text are rendered by the kernel into the `html` field, with media's
templates for them. react_media adds no behavior of its own to them; an embed that needs a script on the page
(a video player, for example) shows its server markup only.

## See also

- [GraphQL queries](graphql-queries.md)
- [Components and props](components-and-props.md)
- [SEO](seo.md)
- [Security](security.md)
- [Headless beyond this extension](headless-beyond-this-extension.md)
