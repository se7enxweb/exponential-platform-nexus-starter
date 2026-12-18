# FAQ

> Level: Beginner · [All guides](index.md)

Short answers, with a link to the page that explains more.

## The basics

**What is react_media?**
The `media` design of Exponential rendered by React: a Node.js service renders each page on the server, the browser
hydrates it. Content, URLs, stylesheets and markup are media's. See [Concepts for beginners](concepts-beginners-guide.md).

**Do I need to know the Exponential template language?**
No, to work on the React side. You will read media's `.tpl` files to copy their markup when you port something.
See [Coming from server templates](from-server-templates.md).

**Which React version?**
React 19 (`^19.2.0` in `ssr/package.json`), TypeScript 5.9, Vite 7, Node.js 22 or later (CI: 22 and 24).
See [React and Node versions](react-and-node-versions.md).

**Is it a single-page app?**
No. Every page is rendered on the server and works without JavaScript. Links are normal links; there is no
client-side router.

**What happens when the Node.js service is down?**
The front (vcc, the Velocity node module or nginx) gets a refused connection or a timeout and serves the PHP media page.
Visitors see the same site. See [Assumptions and limitations](assumptions-and-limitations.md).

## Pages

**Which pages are React today?**
The front page, landing pages, topics, articles, blog posts, news, recipes, categories, galleries, videos, contact
forms and the showcase tour; author pages redirect as in media; the site map and tag cloud views, the search page,
the forgotten password form, the basket, a signed-in user's wish list, and the 404 page. Everything else is PHP media.
The switches are `enabledTypes` and `enabledModules` in `ssr/site.config.json`. See
[Assumptions and limitations](assumptions-and-limitations.md) for the full table.

**Is the login page React?**
Yes: `user/login` and `user/register` are drawn for one session with the visitor's own cookie (the passkey
challenge, the form token and the draft account come from the session end point); they need a kernel with
`accountForms`. The profile (`user/edit`) is React too for a signed-in visitor. Every answer after a post is the PHP
page.
See [Auth and sessions](auth-and-sessions.md) and [Forms](forms.md).

**Why does a whole landing page go to PHP because of one block?**
A page is rendered either completely as media renders it or not at all. A block React does not know declines the page.
See [Layouts and blocks](layouts-and-blocks.md) and [Writing a block](writing-a-block.md).

**How do I see why a page was declined?**
`curl -sI http://127.0.0.1:7390/react/<alias> | grep -i x-exp-ssr-reason` on the node. See [Recipes](recipes.md).

**Is the shop basket React?**
Yes, under the basket's view name (`shop/cart` or `shop/basket` in `enabledModules`; `basketViewName` gives the
header's cart link). A visitor without a session gets media's empty basket; a visitor with one gets the session's
basket, drawn for that request with the visitor's cookie and never cached. A basket with a shipping line, checkout and
the other shop pages are PHP.

## Data and caching

**Where does the data come from?**
Only from the GraphQL API, through `@exponentialcms/client` and `@exponentialcms/layouts`. The service never reads
the database. See [GraphQL queries](graphql-queries.md).

**Does the browser call the API?**
Not for visitors: the page carries its data as JSON for hydration. Only the editor chunk of signed-in editors talks to
the API, with the editor's session.

**How fast does a publish show up?**
With the kernel's webhook registered and the cron part `graphqlwebhooks` running every minute: within about a minute.
Without the webhook: when the copies age out (60 seconds for pages, 60 for API answers). See
[Caching and purging](caching-and-purging.md).

**I published, the page is still old. Why?**
Check `X-Exp-SSR-Cache`, the webhook (`webhook: true` in `/_ssr/health`) and the browser's service worker. See
[Service worker and page cache](service-worker-and-page-cache.md).

**Do I need Valkey or Redis?**
No. Without `EXP_SSR_VALKEY_URL` the API answers are cached in the service process. Valkey shares them across services
and nodes.

## Development

**Can I use hooks like `useQuery`?**
`@exponentialcms/react` has `useQuery`, but react_media does not use it: the data is loaded on the server before
rendering. Use it in your own designs. See [Hooks and API data](hooks-and-api-data.md).

**Can I use Tailwind?**
In your own fork, yes, alongside media's CSS. react_media itself uses media's stylesheets unchanged. See
[Tailwind and CSS modules](tailwind-and-css-modules.md).

**Is there Suspense or streaming?**
No. The service uses `renderToString`. See [Suspense and streaming](suspense-and-streaming.md).

**How are changes tested?**
`npm test` (Node's test runner on the built `dist/`), the PHP tests, and the parity job that installs a whole site on
seven database engines and compares pages. See [Testing](testing.md).

**Why does `npm test` build first?**
The tests import the built modules from `dist/` (`dist/lib.js`, `dist/apicache.js` ...), the same files that run in
production.

**Does the running service need `node_modules`?**
No. Vite bundles React and the SDK into `dist/`; Node.js 22 or later is all it needs.

## Operations

**Can the service listen on a public address?**
Only with `EXP_SSR_ALLOW_PUBLIC=1`, for a private network between nodes. It has no authentication on `/_ssr/purge`, so
the address must be closed to the outside. See [Security](security.md).

**Is there a Docker image?**
No image ships. [Deployment recipes](deployment-recipes.md) has an example for your own.

**Can I use it on a site that is not the media demo?**
The components copy media's templates and classes (`ng_article`, `ng_recipe` ...). Another design needs a fork. See
[Fork us please!](fork-us.md).

**Can I switch back to media?**
Any time: `SiteDesign=media`, clear caches, stop routing to Node. Content and URLs are shared.

## See also

- [Glossary](glossary.md)
- [Recipes](recipes.md)
- [All guides](index.md)
