# Coming from server templates: Twig, Smarty and Exponential TPL

> Level: Beginner · [All guides](index.md)

You have built sites where the server renders every page from templates, "SSR only", with little or no client
JavaScript. That is the closest starting point of all: react_media is the media design's TPL templates, rewritten
as React components that still render on the server.

## The map

| Twig / Smarty / Exponential TPL | react_media |
|---|---|
| `pagelayout.tpl` | `ssr/src/Document.tsx` and `ssr/src/pagelayout/*` |
| `node/view/full/full_<class>.tpl` | a component in `FULL_VIEWS` (`ssr/src/content/full.tsx`) |
| `content/views/<view>/<class>.tpl` | `ItemView` and its views in `ssr/src/content/views.tsx` |
| `explayouts/layout.tpl`, `zone.tpl`, `block/*.tpl` | `ssr/src/explayouts/Layout.tsx` |
| `{include uri='design:...'}` / `{% include %}` | importing and rendering a component |
| `{def}` / `{% set %}` | a `const` in the component |
| `{foreach}` / `{% for %}` | `array.map()` with a `key` |
| `{if}` / `{% if %}` | `&&`, the ternary operator or an early `return null` |
| `fetch('content', 'node', ...)` in a template | GraphQL queries in `ssr/src/data.ts`, before render |
| `\|wash` / `\|e` escaping | React escapes every text by default |
| `\|ezurl` | `aliasHref()` and `siteHref()` in `ssr/src/lib.ts` |
| Template override rules (`override.ini`) | the class identifier picks the component; the design chain stays for PHP |
| Template cache, view cache | page cache and API answer cache of the service |

## What carries over

- **Every page is complete HTML.** No loading spinners, nothing for crawlers to wait for.
- **The design chain.** `design/react_media` is empty on purpose; the siteaccess lists `react_media, media,
  ezwebin, standard, base`, so PHP media renders any page React does not.
- **Your knowledge of media's markup.** The helpers in `lib.ts` copy template logic literally, for example
  `blockClassName()` builds exactly what `block.tpl` builds, and `metaDescription()` copies `shorten(160)`.

## What does not

- **No database access from the view.** A component gets props; it never runs a fetch. If it needs a field, the
  query in `data.ts` must ask for it.
- **No implicit globals.** There is no `$node` or `$module_result`: everything is in `PageData` (`ssr/src/types.ts`).
- **Raw HTML must be explicit.** Rich text arrives as HTML from the API and goes in with
  `dangerouslySetInnerHTML`, only for fields the API rendered.

A short comparison:

```tpl
{* TPL *}
<h1 class="full-page-title">{$node.data_map.title.content|wash}</h1>
```

```tsx
// React, as in ssr/src/content/full.tsx (simplified)
<h1 className="full-page-title">{full.title}</h1>
```

## First hour checklist

1. Open media's `full_ng_article.tpl` and the `Article` component in `full.tsx` side by side.
2. Read `blockClassName()` in `lib.ts` next to media's `block.tpl`.
3. Request one page with `X-Exp-SSR: off` and without; diff the two with `exp:react:parity`.
4. Read [Switching and comparing](switch-and-compare.md).
5. Read [Migrating a page type](migrating-a-page-type.md).

## See also

- [Concepts: beginner's guide](concepts-beginners-guide.md)
- [Components and props](components-and-props.md)
- [Migrating a page type](migrating-a-page-type.md)
- [Architecture](architecture.md)
