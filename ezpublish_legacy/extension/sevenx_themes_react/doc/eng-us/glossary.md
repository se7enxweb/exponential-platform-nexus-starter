# Glossary

> Level: Beginner · [All guides](index.md)

The words these guides use, in alphabetical order.

| Term | Meaning |
|---|---|
| **Alias (image alias)** | a named size of an image (`i160`, `i320`, `i480`, `i1320`), made by the kernel on demand; see [Images](images.md) |
| **API answer cache** | the SSR service's cache of GraphQL answers, in process or in Valkey, purged by cache tags |
| **Block** | one piece of a layout zone: a title, rich text, a list, a button; rendered by `Layout.tsx` |
| **Block definition** | the kind of a block (`list`, `title`, `gallery` ...); `RENDERED_BLOCKS` lists the ones React renders |
| **Cache tag** | a label on an answer or page (`c312`, `ez-all`) that a purge names; sent as `X-Exponential-Cache-Tags` |
| **Class (content class)** | the type of a content object, with its fields; identifiers like `ng_article` |
| **Collection** | the items of a list block: manual, or dynamic (a query that follows the page) |
| **Content object** | one piece of content with versions and translations; it lives at one or more nodes |
| **Content tree** | the hierarchy of nodes; URLs follow it |
| **Decline** | the SSR service's answer for a page it does not render: 501, `X-Exp-SSR: pass` |
| **Design chain** | the list of designs a siteaccess searches for templates: `react_media, media, ezwebin, standard, base` |
| **enabledModules** | the module pages and node views React renders, switched on by name in `site.config.json` |
| **enabledTypes** | the content classes React renders, switched on by name in `site.config.json` |
| **Exponential Layouts** | the page builder of Exponential: layouts with zones and blocks |
| **Field (attribute)** | one value of a content object: text, rich text, image, relation ... |
| **Front** | the web server in front of Node (vcc, Velocity's node module, nginx) that falls back to PHP |
| **Full view** | the page of a content object; in React the components of `FULL_VIEWS` |
| **GraphQL API** | the kernel's API at `/api/graphql`, switched on per siteaccess with `exp:graphql:enable` |
| **holdAliases** | single addresses kept with PHP, each with a reason |
| **Hydration** | the browser attaching React to the server's HTML (`hydrateRoot`) |
| **Item view** | how a content object looks inside a list (standard, line, mini, overlay ...); `views.tsx` |
| **Layout** | the arrangement of zones and blocks of a page, chosen by layout rules |
| **media** | the PHP design of `sevenx_themes_media` that `react_media` copies and falls back to |
| **Node (location)** | a place of a content object in the tree, with a node id and a URL alias |
| **Page cache** | the SSR service's in-process cache of rendered pages, persisted to disk |
| **Parity** | how close the React page is to media's page, as a normalized DOM comparison |
| **PHP fallback** | PHP `media` answering any page Node declines, fails or cannot reach |
| **Public read key** | an API key that only reads, made with `exp:graphql:public-key`; `EXP_SSR_API_KEY` |
| **Purge** | dropping cached answers and marking pages old by tag (webhook or `/_ssr/purge`) |
| **react_media** | this design: media rendered by React; its template folder is empty on purpose |
| **Request shield** | the kernel's guard against abusive traffic (`exp_request_shield`); the SSR signs its own calls for it |
| **Shared layout** | a layout whose zones others link to (header, footer) |
| **Site package** | a package that installs a whole site; `sevenx_multisite_react` installs this design |
| **Siteaccess** | one face of the installation: its settings, design, language and URL prefix |
| **site.config.json** | the run-time settings of the SSR service (menus, switches), written by `exp:react:config` |
| **SSR** | server-side rendering: React producing HTML in Node before the browser runs any script |
| **Stale-while-revalidate** | serving the last copy while a new render runs in the background |
| **URL alias** | the readable address of a node (`fitness/ten-minutes`); `parseRequestPath()` reads it |
| **vcc** | the Plesk-side control tool that runs node engines with a PHP fallback |
| **Velocity (vc)** | Exponential's own application server; its `node` module routes a prefix to Node |
| **View parameters** | `(offset)/10` segments of a URL; such pages go to PHP |
| **Warm-up** | the service rendering the front page and the pages it links to ahead of visitors |
| **Webhook** | the kernel's signed call to `/_ssr/webhook` after a publish, with the tags to purge |
| **X-Exp-Self** | the header with the SSR's own-request signature for the request shield |
| **Zone** | an area of a layout that holds blocks; a zone can link to a shared layout's zone |

## See also

- [Exponential React concepts](concepts-beginners-guide.md)
- [FAQ](faq.md)
- [Configuration reference](configuration-reference.md)
- [HTTP headers and end points](http-headers-and-endpoints.md)
