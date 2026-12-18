# Exponential React concepts: a beginner's guide

> Level: Beginner · [All guides](index.md)

You know React. You may never have touched Exponential. This page explains the handful of Exponential ideas that
react_media is built on, in the order you meet them when a page is requested. The last part, "Advanced theory",
shows what makes the design safe to run in production; read it once the basics feel familiar.

## The content tree

Exponential stores everything as **content** in one tree. Each place in the tree is a **node** (also called a
location). The front page of the demo site is a node, "Recipes" is a node below it, and each recipe is a node below
"Recipes". A node has:

- a **node id** (for example `89` for the home node in `ssr/site.config.json`, `homeNodeId`);
- a **path** of node ids from the root (`pathString`, which `loadPage()` turns into `pathArray`);
- a **URL alias**, the readable address (`recipes/banana-bread`).

React developers can think of the tree as the router's source of truth: there is no route file. A URL is looked up
by its alias, and the node it finds decides what is shown.

## Classes and fields

Every content object has a **class**, identified by a string such as `ng_article`, `ng_recipe` or `ng_category`.
The class is the content type: it lists the **fields** (attributes) the object has, for example `title`,
`full_intro`, `body`, `image`, `preparation_time`.

In react_media, the class picks the component. `FULL_VIEWS` in `ssr/src/content/full.tsx` maps a class identifier
to a React component, the same way media's PHP design picks `node/view/full/full_<class>.tpl`:

```ts
export const FULL_VIEWS = {
  ng_article: Article,
  ng_blog_post: Article,
  ng_news: Article,
  ng_gallery: Gallery,
  ng_category: Category,
  ng_recipe: Recipe,
};
```

Fields reach the component as props, after `ssr/src/data.ts` has read them from the API and shaped them
(`toFull()` and `toItem()` produce the `FullData` and `Item` types of `ssr/src/types.ts`).

## Siteaccesses

A **siteaccess** is one way into the same installation: a URL prefix or a host, plus its own settings (design,
language, menus). The demo installation has a `site` siteaccess rendered by PHP and a `react` siteaccess rendered by
this extension, both on the same content. The SSR service is told its siteaccess and its prefix:

```bash
EXP_SSR_SITEACCESS=react EXP_SSR_PATH_PREFIX=/react
```

Every API request carries the siteaccess (the `X-Siteaccess` header, set by `@exponentialcms/client`), so the API
answers with that siteaccess's language and rights.

## Designs and the design chain

A siteaccess lists designs in order: `react_media, media, ezwebin, standard, base`. A template, stylesheet or image
is taken from the first design that has it. `design/react_media` is empty on purpose, so everything comes from
`media`. That chain is also the PHP fallback described below.

## Layouts and blocks

Most pages are built with **Exponential Layouts**, the page builder. A layout has **zones** (header, main, footer
...), a zone holds **blocks** (title, rich text, list, button, gallery ...), and a list block has a **collection**
of items (manual, or dynamic: "the newest articles below this node"). Zones of a shared layout (the site's header and
footer) are linked into every page.

`fetchLayout()` of `@exponentialcms/layouts` reads the layout of a page in one query; `ssr/src/explayouts/Layout.tsx`
renders zones and blocks with media's markup. The block definitions react_media can render are listed in
`RENDERED_BLOCKS` in `ssr/src/lib.ts`. See [Layouts and blocks](layouts-and-blocks.md).

## The GraphQL API and the SDK packages

The service reads all its data from the Exponential **GraphQL API** (`/api/graphql`), switched on per siteaccess:

```bash
./console exp:graphql:enable --siteaccess=react --apply
```

The SDK packages live on GitHub (not on npm yet) and are installed from there by `ssr/package.json`:

| Package | What it does | Used by react_media today |
|---|---|---|
| `@exponentialcms/client` | the typed GraphQL client: queries, cache tags, API keys, webhooks | yes (`data.ts`, `apicache.ts`, `webhook.ts`) |
| `@exponentialcms/layouts` | layouts, zones and blocks; `./edit` for live editing | yes (`fetchLayout`, the editor) |
| `@exponentialcms/write` | typed mutations (drafts, publish) | yes (the editor) |
| `@exponentialcms/react` | `ExponentialProvider`, `useQuery`, `<RichText>`, `<ExpImage>` | installed, not imported |
| `@exponentialcms/query` | query builders (`nodeQuery`, `childrenQuery`, `searchQuery`) | installed, not imported |
| `@exponentialcms/richtext` | rich text as a typed tree, safe HTML, Markdown, text | installed, not imported |

The pages use the API's rendered `html` of rich text fields today. The other three packages are there for your own
components; see [Hooks and API data](hooks-and-api-data.md).

## SSR and hydration

A small Node.js service (`ssr/src/server.ts`) renders each page with `renderToString` and sends complete HTML. The
data it rendered from is written into the page as JSON (`<script type="application/json" id="exp-react-data">`).
In the browser, `ssr/src/client.tsx` calls `hydrateRoot(document, <Document ... />)` with that same data, and the
interactive parts (menu, color mode, search, user menu, sushi bar, cookie control) start working. Without
JavaScript the page is still complete.

There is no client-side router: a click on a link is a normal page load, answered by the service (usually from its
page cache).

## The PHP fallback

The service renders only what it can render exactly as media does. For anything else it answers status `501` with
`X-Exp-SSR: pass`, and the web server in front serves the PHP media page instead. The same happens when Node is down,
slow, or fails. A visitor always gets a page.

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp-render'
# X-Exp-Render: react-ssr       (React rendered it)
curl -sI -H 'X-Exp-SSR: off' https://www.example.com/react/recipes | grep -i '^x-exp-render'
# the PHP media page, for comparison
```

## Advanced theory

Once the basics sit, these are the ideas that make react_media safe to switch on for a real site. Each has its own
page in [Advanced theory](concepts-advanced-theory.md).

- **Parity gating.** React may only answer a page if its HTML matches media's. `exp:react:parity` compares both as a
  normalized DOM; a CI job installs a whole site on seven database engines and fails below a floor (96 % today, the
  goal is 99.9 %).
- **Per-type switches.** `enabledTypes`, `enabledModules` and `holdAliases` in `ssr/site.config.json` switch page
  types, module pages and single addresses on or off at run time, without a restart.
- **Cache and purge model.** A page cache with stale-while-revalidate and an API answer cache (in process or in
  Valkey), both dropped by the API's cache tags when the kernel's signed webhook reports a publish.
- **Signing.** The service's own calls carry `X-Exp-Self`, an HMAC the request shield checks, and may carry a public
  read key, so visitor rate limits never block the renderer.
- **Warm-up.** The service crawls its own front page and links after start and every 30 minutes, so visitors rarely
  wait for a render.
- **Failure modes.** Every failure (API timeout, error, Node down) ends in the PHP page, never in an error page.

## See also

- [Advanced theory](concepts-advanced-theory.md)
- [Architecture and development](architecture.md)
- [Routing and URL aliases](routing-and-url-aliases.md)
- [Components and props](components-and-props.md)
- [Glossary](glossary.md)
