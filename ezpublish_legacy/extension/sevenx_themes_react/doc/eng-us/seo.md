# SEO: meta tags, Open Graph, canonical, sitemaps

> Level: Intermediate · [All guides](index.md)

Search engines get finished HTML from react_media: the service renders every page on the server, and hydration only
adds behavior. This page lists what the head contains today, where it comes from, and how to extend it in a fork.

## What every React page has

`Document` in `ssr/src/Document.tsx` writes the head as media's `pagelayout.tpl` does:

| Tag | Value |
|---|---|
| `<html lang>` | `page.language` (from `site.config.json` `language`) |
| `<title>` | the node's name, followed by a dash and the site name except on the front page |
| `meta name="description"` | `metaDescription()`: the page's intro without tags, cut to 160 characters, else the site description |
| `og:site_name`, `og:type`, `og:title`, `og:description`, `og:url`, `og:locale` | site name, `website`, node name, site description, the page's address, the language |
| `twitter:card`, `twitter:title`, `twitter:description` | `summary`, node name, site description |
| `link rel="canonical"` | the page in the main siteaccess, without this siteaccess's prefix |
| JSON-LD | a `BreadcrumbList` and a `WebPage` with its license |
| `link rel="home"`, `index`, `search`, `license` | as media writes them |

Check a page:

```bash
curl -s https://www.example.com/react/recipes | grep -Eo '<(title|meta|link rel="canonical")[^>]*>' | head -20
```

## Canonical addresses

`doc.canonical` is built in `produce()` in `ssr/src/server.ts`: `${siteUrl}/${alias}`. A react siteaccess that runs
next to the media site under `/react` therefore points search engines at the main site, and the two do not compete.
Module pages (the forgotten password form) point at the front page, as media does.

## Status codes

- A rendered page answers `200`.
- `ng_person` pages answer `302` to the siteaccess root, as media does.
- Pages the service does not render (including unknown addresses) are passed to PHP, so a missing page gets the
  kernel's own error page and status.

## Sitemaps

- The HTML sitemap of a node (`content/view/sitemap/<node id>`, in the user menu) is drawn by React when
  `enabledModules` contains `content/view/sitemap`.
- The service does not produce XML sitemaps or `robots.txt`. Anything your installation serves for them stays
  with PHP: those addresses are static files, outside the prefix, or declined.

## What is not there yet

- No `og:image` or `twitter:image`: media's head does not write them either, and the head is compared by
  `exp:react:parity` (it prints a head similarity next to the body similarity).
- No per-page `robots` meta.
- `og:description` is always the site description, not the page's, again as media writes it.

## In your fork

The head is plain JSX. To add an Open Graph image from the full view's image:

```tsx
{page.full?.image && (
  <meta property="og:image" content={`${doc.siteUrl}${page.full.image.src}`} />
)}
```

`page.full.image.src` is a site-relative path inside the siteaccess, so prefix it with `doc.siteUrl`. This is an
example for your fork, not shipped code; once you change the head, media is no longer your parity reference for it.

## Pitfalls

- **The description comes from rich text.** `metaDescription()` strips tags and collapses whitespace; entities stay
  as the API wrote them.
- **Duplicate content.** If the react siteaccess has its own host, keep the canonical pointing at one address.
- **JavaScript is not needed for SEO here.** Do not move head tags into effects; the head is not hydrated for data.

## See also

- [Routing and URL aliases](routing-and-url-aliases.md)
- [Images and responsive variants](images.md)
- [Performance](performance.md)
- [Multi-language and i18n](i18n.md)
