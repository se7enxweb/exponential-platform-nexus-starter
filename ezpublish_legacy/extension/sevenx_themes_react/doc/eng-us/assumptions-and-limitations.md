# Assumptions and limitations

> Level: Intermediate · [All guides](index.md)

An honest list of what react_media assumes about your site and what it does not do yet, as of version 0.0.1.7.
Everything not listed as React here is served by the PHP media design, so the site is always complete; the question
is only which pages React answers.

## Assumptions

- **The media design is installed.** `design/react_media` is empty; templates, stylesheets, images and fonts come
  from `sevenx_themes_media`. The service even reads media's page head (with `X-Exp-SSR: off`, every five minutes)
  to link exactly media's stylesheets. Without media, there is nothing to fall back to.
- **The content model is media's.** Queries in `ssr/src/data.ts` name media's classes and fields (`ng_article`,
  `full_intro`, `teaser_image`, image aliases `i1320`, `i480`, `i400`, `i320`, `i160` ...). Another content model
  needs its own queries. Fields some installations lack (`teaser_intro`, `sponsored_content_disclosure`) are asked for
  separately, so their absence does not fail the page.
- **Menus come from INI.** `ssr/site.config.json` holds the menus and site info that `menu.ini [SiteInfo]` gives media,
  written by `exp:react:config`. Run it again after a menu change.
- **One service per siteaccess.** A service renders one siteaccess (`EXP_SSR_SITEACCESS`) under one prefix.
- **A web server in front** that sends `GET`/`HEAD` to Node and everything else, and every declined page, to PHP
  (vcc, the Velocity node module, or the nginx snippet in `ssr/systemd/README.md`).
- **Anonymous data.** The API is read anonymously (or with a public read key). Pages show public content only.

## Page types: React today, PHP otherwise

| Page | Rendered by | Where |
|---|---|---|
| Front page (`ng_frontpage`), landing pages (`ng_landing_page`), topics (`ng_topic`) | React, when every block is ported | `LAYOUT_PAGES` |
| Article, blog post, news (`ng_article`, `ng_blog_post`, `ng_news`) | React | `FULL_VIEWS` |
| Category (`ng_category`), recipe (`ng_recipe`), gallery (`ng_gallery`) | React | `FULL_VIEWS` |
| Video (`ng_video`), contact form (`ng_contact_form`, needs the API's `Content.formFields`) | React | `FULL_VIEWS` |
| The showcase tour (the landing page with remote id `showcase-s1-tour`) | React | `ssr/src/content/tour.tsx` |
| Author (`ng_person`) | React answers media's redirect to the site root | `REDIRECT_TO_ROOT` |
| Site map of a node (`content/view/sitemap/<id>`) | React (switched on); its `(offset)` pages PHP | `enabledModules` |
| Tag cloud (`content/view/tagcloud/<id>`) | React (switched on), needs the API's `tagCloud` | `enabledModules` |
| Search (`content/search`, with its view parameters) | React (switched on), needs the API's `search.page`; PHP for a visitor with a session | `enabledModules` |
| Forgotten password (`user/forgotpassword`) | React (switched on); PHP for a visitor with a session | `enabledModules` |
| Basket (`shop/cart`, `shop/basket`), wish list (`shop/wishlist`) | React (switched on): media's empty basket without a session, the session's basket and a signed-in user's wish list drawn for one session | `enabledModules` |
| 404 page of an address that matches nothing, or content that is not available | React, with media's error page and status | always |
| Sign-in (`user/login`), registration (`user/register`) | React (switched on), per session, needs the API's `accountForms` (see [Auth and sessions](auth-and-sessions.md)) | `enabledModules` |
| Profile (`user/edit`) | React (switched on) for a signed-in visitor, per session; needs the kernel's `graphql/token` | `enabledModules` |
| The edit form of a signed-in editor's own HTML box draft (`content/edit/<id>/<version>/<language>`), with the editor sidebar for an editor who has it | React (switched on), per session, never cached; needs the API set `editorial` | `enabledModules` |
| Any other edit form (other classes, opening a draft, translations, a locked draft), tags pages, other shop pages, any other class | PHP | |
| Any other page with view parameters (`(offset)/12`), or with a query string | PHP | |
| A page whose layout has an unported block | PHP | `RENDERED_BLOCKS` |

Blocks React renders: `tpl_block`, `title`, `rich_text`, `column`, `two_columns`, `full_view`, `button`, `list` (view
types `list`, `grid`, `grid_featured`, `mini`, `list_zigzag`, `list_accordion`, or none), `gallery` (`sushi_bar`,
`slider`, `thumb_gallery`, `grid_gallery`) and `product_highlight`. A dynamic collection without
its total (an older kernel without `LayoutBlock.totalCount`) that is empty or paged sends the page to PHP too.

The component blocks are rendered too: `exp_component_hero` (styles 1-3), `_lead` (1-2), `_quote` (1), `_logos`
(1-2), `_features` (1-7) and `_about` (1-5); see [Layouts and blocks](layouts-and-blocks.md#the-component-blocks).

## Parity is the gate, and it is not 100 % yet

A page type is switched on when it matches media closely, not perfectly. The parity workflow's floor is 96 % of the
normalized body DOM; the known differences are listed per page in its log (item image `srcset` and `sizes`, the cookie
policy links, an article's main topic link and its table of contents anchors). The goal is 99.9 %.

## Forms

React draws the forgotten password form, the search page, the contact form, the basket, the wish list and (when
switched on) the sign-in, profile and registration pages. Every form posts to the kernel with media's field names, so
every answer after a post is a PHP page. Forms that need the session (basket, wish list, user pages) are drawn for one
request with the session's form token; the forgotten password form and the search page go to PHP for a visitor with a
session. See [Forms](forms.md).

## The shop and the session basket

The header's cart link uses `basketViewName` (`/shop/cart` on the demo), and the basket page answers under that view
name (`shop/cart` or `shop/basket` in `enabledModules`). Without the kernel's session cookie it is media's empty
basket, cached like any page; with one, the service reads the session's basket from the session end point with the
visitor's cookie and draws it for that request only. A basket with a shipping line goes to PHP (the handler's link is
not in the API). A signed-in user's wish list (`shop/wishlist`) is drawn the same way. Checkout and the other shop
pages are PHP.

## Search and user pages

`content/search` is React when switched on, as media draws it, from the API's `search.page`; a visitor with a session
gets PHP, since the hits follow the visitor's read rights. `user/forgotpassword`, `user/login` and `user/register`
are React; the last two need a kernel with `accountForms` and, for the sign-in page, the policy `graphql/query` for
the Anonymous role. `user/edit` (the profile) is React for a signed-in visitor; it also needs the kernel's
`graphql/token` view (see [Auth and sessions](auth-and-sessions.md)). Every other `user/*` page is PHP.

## Editing

The administration stays as it is. In place, a signed-in editor can change the title and intro of the page (articles,
blog posts, categories) as drafts, then publish. Everything else, including layouts and blocks, is edited in the
administration. See [Editing in place for developers](editing-in-place-for-developers.md).

## Multi-language

There is no i18n library in the service. Each siteaccess (language) needs its own service with its own
`site.config.json` (`language`, `footerNotice` translated by `exp:react:config`). The strings inside components
(button labels, "Skip to main content", color mode labels) are media's English strings, fixed in the code. See
[Internationalization](i18n.md).

## Caching caveats

- A purge marks pages out of date; until the warm-up renders them again, the old copy is served. Publishes reach
  visitors within seconds with the webhook, otherwise within the API cache TTL (60 s) plus a render.
- The page cache is per process and per node; with several nodes, purge each node (one webhook end point per node).
- `EXP_SSR_CACHE_STALE` is read but has no effect in this build: a stale copy is served at any age.
- A page with no copy yet waits at most `EXP_SSR_RENDER_WAIT_MS` (3.5 s) for its render; a slower one is answered by
  PHP that once, and the finished render serves the next visitor.
- Signed-in visitors get the cached anonymous content pages marked `private, no-store`. The only personal pages React
  draws (the session's basket, a signed-in user's wish list, and the sign-in, profile and registration pages when
  switched on) are drawn for one request and never cached.

## Performance budget

There is no enforced speed or accessibility budget yet: `exp:react:parity`'s help lists "speed and accessibility
budgets" as to come, so they are **planned**. What exists: `X-Exp-SSR-Cache` and the `ms` of each request in the log,
the counters in `GET /_ssr/health`, and `MemoryMax=512M` in the systemd unit. See [Performance](performance.md).

## Other limits

- No streaming SSR, no Suspense on the server, no React Server Components: `renderToString` renders the whole page.
- No client-side routing: each navigation is a page load.
- The service listens on loopback only unless `EXP_SSR_ALLOW_PUBLIC=1`.
- No Dockerfile ships; see [Deployment recipes](deployment-recipes.md) for an example.

## See also

- [Advanced theory](concepts-advanced-theory.md)
- [Migrating a page type](migrating-a-page-type.md)
- [Switching and comparing](switch-and-compare.md)
- [FAQ](faq.md)
