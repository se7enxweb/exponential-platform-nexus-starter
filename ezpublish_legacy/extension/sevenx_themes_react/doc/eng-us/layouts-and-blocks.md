# Layouts and blocks

> Level: Intermediate · [All guides](index.md)

Exponential Layouts is the page builder of Exponential: editors arrange **blocks** in the **zones** of a **layout**,
and a layout is attached to a page by rules. This page shows how react_media reads a layout through the GraphQL API
and renders it with the same markup as media's `explayouts/*.tpl` templates.

## The model in one picture

```text
layout (type layout_1 ... layout_4)
 ├─ zone "header"   ── linked to the shared layout's header zone (zone linking)
 ├─ zone "main"     ── blocks: title, list (grid), rich_text, two_columns ...
 │                      └─ a container block (column, two_columns) has child blocks
 └─ zone "footer"   ── linked to the shared layout's footer zone
```

- A **block** has a `definition` (`list`, `title`, `button` ...), a `viewType` (`grid`, `list`, `mini` ...), an
  `itemViewType` for its items (`overlay`, `standard`, `line` ...), `parameters` (strings) and, for lists, a
  **collection** of items: `manual` (picked by an editor) or `dynamic` (a query).
- **Zone linking**: the header and footer of most pages come from a shared layout. The API resolves the link, so the
  service gets the blocks of the shared zone as if they were the page's own.

## How the data arrives

`loadPage()` in `ssr/src/data.ts` calls `fetchLayout()` of `@exponentialcms/layouts` with the page's URL alias,
`depth: 3` and `ITEM_SELECTION`, the fields media's item views read:

```ts
const layoutPromise = fetchLayout(totalsClient(client, totals), { urlAlias: alias }, { items: ITEM_SELECTION, depth: 3 });
```

`totalsClient()` adds `totalCount` to every block of the query (`withBlockTotals()` in `ssr/src/lib.ts`), so a paged
list knows how many pages it has. An API that refuses the field gets the plain query for five minutes, then is asked
again, so a kernel update reaches the pages without a restart.

`toBlock()` turns each `LayoutBlock` into the serializable `BlockData` of `ssr/src/types.ts` (parameters as strings,
items as `Item`, children as `BlockData[]`).

## How it is rendered

`ssr/src/explayouts/Layout.tsx` mirrors the templates:

| media template | component |
|---|---|
| `explayouts/layout.tpl` | `Layout` (header zones, `<main>`, footer zones; `Layout4` for `layout_4`) |
| `explayouts/zone.tpl` | `Zone` (`<section class="zone zone-<identifier>">`) |
| `explayouts/block/block.tpl` | `Block` (wrapper classes from `blockClassName()`, optional container) |
| `block/title`, `button`, `list`, `gallery` ... | `Title`, `Button`, `List`, `SushiBar`, `TwoColumns`, `TplBlock` |

`BlockBody` dispatches on `block.definition`. The wrapper `div` carries exactly media's classes, for example
`ngl-block ngl-list ngl-vt-grid whitespace-top-md`, so media's stylesheets apply unchanged.

## The component blocks

The `exp_component_<type>` blocks show one content object (`ng_component_<type>`) that the block's `content`
parameter names. `ssr/src/explayouts/component-data.ts` reads them as media's operators do:

- **The object** (`component_content()`): the parameter is an id of the installation the demo content came from, so
  it is looked up as remote id `media-o-<id+776>`, then `media-o-<id>`, then as content id `<id+776>`, then `<id>`.
  The wrapper gets media's `data-component`, `data-content-id` and `data-location-id`.
- **The links** (`enhanced_link()`, `ssr/src/explayouts/component-lib.ts`): an internal reference is looked up the same
  way; a node of another site, or of a site the siteaccess is not one of, gets that site's address
  (`relatedSites` in `site.config.json`, written by `exp:react:config` from `RelatedSiteAccessList`), so on `/react/`
  a link to the contact page is `/contact`, as media writes it. A video target becomes a video modal trigger with
  media's `data-video-options` (PHP `json_encode()`, key for key), a form target an embedded lead form or a form
  modal trigger.
- **Behaviour** after hydration, loaded only on pages that need it: the quote swiper with Swiper 11.2 and media's
  options, the video and form modals with Bootstrap 5.2's `Modal` (only the modal, no other data API), YouTube in the
  modal through media's own `exp-youtube-consent.js`. The embedded lead form sends itself as the contact form does.

The API needs the fields of Exponential 6.0.15 (kernel PR #485): `Image.focalPoint`, `BinaryFile.path` and
`EnhancedLink.reference`. An ng_video whose type selection is empty (the demo package) has its type told from what it
has (a file: upload; a numeric id: Vimeo; `x...`: Dailymotion; else YouTube), because the API does not give the stored
index media maps.

## Which blocks React renders

`RENDERED_BLOCKS` in `ssr/src/lib.ts` is the list:

| definition | view types |
|---|---|
| `tpl_block`, `title`, `rich_text`, `column`, `two_columns`, `full_view`, `button` | all |
| `exp_component_hero`, `_lead`, `_quote`, `_logos`, `_features`, `_about` | `hero_style_1`-`3`, `lead_style_1`-`2`, `quote_style_1`, `logos_style_1`-`2`, `features_style_1`-`7`, `about_style_1`-`5` |
| `list` | `''`, `list`, `grid`, `grid_featured`, `mini`, `list_zigzag`, `list_accordion` |
| `gallery` | `sushi_bar`, `slider`, `thumb_gallery`, `grid_gallery` |
| `product_highlight` | all |

Any other block, at any depth, makes `layoutDeclineReason()` hand **the whole page** to PHP media
(`X-Exp-SSR-Reason: block not ported: <definition>/<view>`). It also declines:

- a `full_view` block on a page whose class has no React full view (`full view not ported`);
- a dynamic collection with no items and no total (`empty dynamic collection`): an API without the page context
  cannot run a collection that follows the current location;
- a paged dynamic collection without its total (`paged collection without total`);
- an item drawn in an item view whose template for its class is not ported (`item view not ported: <view>/<class>`):
  `PORTED_ITEM_VIEWS` in `ssr/src/lib.ts` lists the view / class pairs `content/views.tsx` draws as media does: media's
  `content/views/{standard,listitem,line,mini,overlay}/<class>.tpl` for its fourteen content classes, the
  `*_with_intro` variants list.tpl makes of them, and the generic `<view>.tpl` for `product`. What those templates read
  beyond the layout query's item (an intro, the published date, an audio's image, a gallery's first image's name)
  comes from one more query for just those items (`resolveItemExtras()` in `ssr/src/data.ts`, `itemExtraNeed()` in
  `lib.ts`).

A page is either rendered completely as media renders it, or not at all. There is no half-React page.

## The showcase blocks

`product_highlight`, the `list` view types `list_zigzag` and `list_accordion` and the `gallery` view types `slider`,
`thumb_gallery` and `grid_gallery` are in `ssr/src/explayouts/showcase.tsx`, one component per media template
(`product_highlight.tpl` with `content/views/product_card/product.tpl` and `content/parts/product_buy_form.tpl`,
`list/list_zigzag.tpl`, `list/list_accordion.tpl`, `gallery/slider.tpl`, `gallery/thumb_gallery.tpl`,
`gallery/grid_gallery.tpl`). What their items show beyond the layout query's item (the published date, the image in
i1320, i320 and original with its focal point, a banner's eyebrow title and description, a product's number,
description, first image and price) comes from one more query, only on a page that has such a block
(`ssr/src/showcase-data.ts`, `showcaseQuery()` and `toShowcaseItem()` in `lib.ts`).

The server writes media's markup; once hydrated, the browser does what media's scripts do with it, with the same
options: Swiper 11 for the slider and the thumb gallery (`SwiperBase`, `SwiperThumb` of media's
`index-noncritical.js`), PhotoSwipe 5 for the grid gallery's lightbox (`GalleryBlock`), and Bootstrap 5.2's collapse
for the accordion. Swiper and PhotoSwipe are loaded only on a page that needs them.

The page goes to PHP media when media would draw something these components do not:

- an item of a class the block's item view has no template for here (`block not ported: <view> item <class>`), for
  example a product highlight with something other than a product, or a zigzag list with something other than a
  banner;
- a product highlight with another item view than `product_card`;
- a product with options (the multi-option field is drawn inside the buy form), or a zigzag banner with a link;
- an API without `Price.hasDiscount` (Exponential before the price discount fields): the buy form shows the reader's
  discount.

A signed-in visitor gets a page with a product highlight from PHP (`X-Exp-SSR-Reason: session form`): media writes
that user's form token and the "Add to wish list" button into the buy form.

## Check a page's blocks

```bash
curl -sI https://www.example.com/react/fitness | grep -i '^x-exp-render'
# X-Exp-Render: react-ssr      rendered by React
# X-Exp-Render: php-fallback   left to PHP media
```

To see the service's own reason, ask it directly on the node:
`curl -sI http://127.0.0.1:7390/react/fitness | grep -i x-exp-ssr-reason`.

## See also

- [Writing a block](writing-a-block.md)
- [Rich text](rich-text.md)
- [GraphQL queries](graphql-queries.md)
- [Migrating a page type](migrating-a-page-type.md)
- [Architecture](architecture.md)
