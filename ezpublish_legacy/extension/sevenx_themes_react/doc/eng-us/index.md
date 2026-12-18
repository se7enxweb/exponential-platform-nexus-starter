# react_media guides: a reading path

> All guides of `sevenx_themes_react` in English. [Deutsch](../ger-de/index.md)

`react_media` is the `media` design of Exponential rendered by React 19: a small Node.js service renders each page
on the server, the browser hydrates it, and the PHP `media` design answers every page React does not render yet. These
guides are for React designers and integrators who want to use it, extend it or copy it into a design of their own.

Read from top to bottom, or jump to the part you need. Each page says its level at the top.

## 1. Start here (beginner)

Pick the page for the stack you know; each one maps its ideas to this extension.

| You come from | Read |
|---|---|
| Create React App or a Vite single-page app | [from-vite-spa.md](from-vite-spa.md) |
| Next.js | [from-nextjs.md](from-nextjs.md) |
| Remix or React Router | [from-remix-react-router.md](from-remix-react-router.md) |
| Gatsby | [from-gatsby.md](from-gatsby.md) |
| Astro and islands | [from-astro.md](from-astro.md) |
| Plain JavaScript, no framework | [from-vanilla-js.md](from-vanilla-js.md) |
| jQuery | [from-jquery.md](from-jquery.md) |
| ezjscore and Exponential UI (expui): server functions, the packer, `$.ez()`, `Exp.io` | [from-ezjscore-expui.md](from-ezjscore-expui.md) |
| Server templates only (Twig, Smarty, Exponential TPL) | [from-server-templates.md](from-server-templates.md) |
| Vue | [from-vue.md](from-vue.md) |
| Svelte | [from-svelte.md](from-svelte.md) |
| Angular | [from-angular.md](from-angular.md) |

Then the basics, in this order:

1. [Exponential React concepts: a beginner's guide](concepts-beginners-guide.md)
2. [Routing and URL aliases](routing-and-url-aliases.md)
3. [Components and props for content fields](components-and-props.md)
4. [Theming and CSS](theming-and-css.md)
5. [Install and deploy](install-and-deploy.md), then [Switch and compare](switch-and-compare.md)
6. [FAQ](faq.md) and [Glossary](glossary.md)

## 2. Build with it (intermediate)

- Versions and updates: [React and Node.js versions](react-and-node-versions.md)
- What it does not do (yet): [Assumptions and limitations](assumptions-and-limitations.md)
- Data: [Hooks and API data](hooks-and-api-data.md), [Data fetching and caching](data-fetching-and-caching.md),
  [GraphQL queries](graphql-queries.md), [TypeScript](typescript.md)
- Content: [Layouts and blocks](layouts-and-blocks.md), [Rich text](rich-text.md), [Images](images.md)
- The page around it: [SEO](seo.md), [Accessibility](accessibility.md), [Internationalization](i18n.md)
- Interaction: [Forms](forms.md), [Auth and sessions](auth-and-sessions.md), [State management](state-management.md),
  [Error boundaries](error-boundaries.md), [Analytics and consent](analytics-and-consent.md)
- Styling: [Tailwind and CSS modules](tailwind-and-css-modules.md)
- Quality: [Testing](testing.md), [Storybook](storybook.md), [Debugging SSR](debugging-ssr.md)
- Running it: [Deployment recipes](deployment-recipes.md), [Caching and purging](caching-and-purging.md),
  [Configuration reference](configuration-reference.md), [HTTP headers and endpoints](http-headers-and-endpoints.md)
- Beyond this design: [Headless beyond this extension](headless-beyond-this-extension.md)
- Short answers: [Recipes cookbook](recipes.md)

## 3. Go deep (advanced)

- [Advanced theory](concepts-advanced-theory.md): parity gating, per-type switches, cache and purge model, signing,
  warm-up, failure modes
- [Architecture and development](architecture.md)
- [Suspense and streaming](suspense-and-streaming.md), [Hydration mismatches](hydration-mismatches.md),
  [Performance](performance.md)
- [Migrating a page type, step by step](migrating-a-page-type.md), [Writing a new page type](writing-a-new-page-type.md),
  [Writing a block](writing-a-block.md)
- [Service worker and page cache](service-worker-and-page-cache.md),
  [Request shield and signing](request-shield-and-signing.md), [Security](security.md)
- [Editing in place, for developers](editing-in-place-for-developers.md) (editors: [Editor guide](editor-guide.md))
- [CI recipes](ci-recipes.md)

## 4. Make it yours

[Fork us, please!](fork-us.md) Copy the extension's features into a React design package of your own, keep this
repository as an upstream remote, and send back what you fix.
