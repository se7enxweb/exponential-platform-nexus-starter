# Routing and URL aliases

> Level: Beginner · [All guides](index.md)

There is no `routes/` folder and no client router in react_media. Exponential owns the addresses: every content
node has a URL alias, and the service renders whatever node sits at that alias. This page explains how a request
path becomes a page, and what decides between React and PHP.

## From path to node

`parseRequestPath()` in `ssr/src/lib.ts` strips the siteaccess prefix and splits the rest into the alias and view
parameters:

```ts
parseRequestPath('/react/fitness/(offset)/10', '/react');
// { alias: 'fitness', viewParameters: { offset: '10' } }
parseRequestPath('/react/', '/react');
// { alias: '', viewParameters: {} }     the front page
```

`loadPage()` then asks the API for `node(urlAlias: $alias)`. The node's class picks the component:
`FULL_VIEWS` in `ssr/src/content/full.tsx` for full views, `LAYOUT_PAGES` in `ssr/src/data.ts` for pages that are
their layout alone. Editors rename and move content in the administration; the alias changes and the page follows,
with no code change.

## What goes to PHP

The service renders only `GET` and `HEAD` requests inside `EXP_SSR_PATH_PREFIX` with no query string, no
`X-Exp-SSR: off` header and no view parameters (the search page is the exception: its search is view parameters, and
it ignores a query string as media does). Everything else is answered with `501`, `X-Exp-SSR: pass` and a reason,
and the front serves the PHP media design:

```bash
curl -sI 'http://127.0.0.1:7390/react/fitness/(offset)/12' | grep -i reason
# X-Exp-SSR-Reason: view parameters
curl -sI 'http://127.0.0.1:7390/react/recipes?page=2' | grep -i reason
# X-Exp-SSR-Reason: query
```

Module pages (`user/login`, `content/search`, `shop/...`) have no node, so `loadPage()` declines them
(`no content at the address`). The ones the service draws itself are listed in `MODULE_PAGES` in `ssr/src/lib.ts`
and switched on by name in `site.config.json` `enabledModules`: `content/view/sitemap`, `content/view/tagcloud`,
`content/search`, `user/forgotpassword`, `user/login`, `user/register`, `user/edit`, `shop/cart`, `shop/basket`,
`shop/wishlist`, all on in the shipped file. One left out goes to PHP at once
(`module switched off`). The edit form (`content/edit/...`) goes to PHP for every visitor, before any API call
(`edit form`). An address that matches nothing gets media's 404 page, drawn by React with its status.

## Links inside the siteaccess

Every internal link must carry the prefix. Use the helpers rather than string concatenation:

```ts
aliasHref('/react', 'fitness');        // '/react/fitness'
aliasHref('/react', '');               // '/react'
siteHref('/react', '/content/search'); // '/react/content/search'
siteHref('/react', 'https://example.com/x'); // unchanged
```

Rich text from the API links the main siteaccess with absolute addresses; `localizeHtml()` rewrites them into the
prefix and leaves static files (`/var`, `/extension`, `/design`, `/share`) alone.

## Navigation

Links are plain `<a href>`. A click is a full page load, answered from the page cache in most cases. There is no
`<Link>` component, no prefetching and no client-side transition. That keeps every page reachable without
JavaScript and keeps the PHP fallback seamless: a link to a page React declines simply lands on PHP.

## In your fork

A client router (React Router, TanStack Router) is possible but means fetching `PageData` in the browser for each
navigation, handling declined pages by a full reload, and keeping scroll and focus right. Most forks are better
served by the full page load plus the page cache.

## Pitfalls

- A hard-coded `/fitness` without the prefix leaves the siteaccess.
- `ng_person` pages redirect (`302`) to the siteaccess root, as media's `redirect_to_site_root()` does.
- Addresses in `holdAliases` stay with PHP whatever their class.

## See also

- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Concepts: a beginner's guide](concepts-beginners-guide.md)
- [SEO](seo.md)
- [Switching and comparing](switch-and-compare.md)
