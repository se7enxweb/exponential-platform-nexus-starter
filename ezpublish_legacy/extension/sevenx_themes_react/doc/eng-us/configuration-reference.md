# Configuration reference

> Level: Intermediate · [All guides](index.md)

Every setting of the SSR service in one place: the environment variables, the keys of `ssr/site.config.json`, and the
command that writes that file. Defaults are the values in the code of version 0.0.1.7.

## Environment variables

Read at start; change them and restart the service. With systemd they live in `/etc/exp-react-ssr/<user>.env`
(example: `ssr/systemd/example.env`).

### The service

| Variable | Default | Meaning |
|---|---|---|
| `EXP_SSR_LISTEN` | `127.0.0.1:7390` | `host:port`; a host that is not loopback is refused unless `EXP_SSR_ALLOW_PUBLIC=1` |
| `EXP_SSR_ALLOW_PUBLIC` | unset | `1` allows a non-loopback address (several web nodes; keep the address closed to the outside) |
| `EXP_SSR_SITE_URL` | required | the site's origin, e.g. `https://www.example.com`, no path |
| `EXP_SSR_API_URL` | the site URL | where the GraphQL API is reached |
| `EXP_SSR_SITEACCESS` | `react` | the siteaccess pages are rendered in (letters, digits, underscore) |
| `EXP_SSR_PATH_PREFIX` | none | the siteaccess's URI prefix; `react`, `/react` and `/react/` all mean `/react` |
| `EXP_SSR_API_TIMEOUT_MS` | `4000` | the longest an API answer may take (0 or less means the default) |
| `EXP_SSR_HEAD_TIMEOUT_MS` | `3000` | the longest the read of media's page head may take (one read for all pages that wait); a failed read falls back to the last good head, else the page goes to PHP (`media head unavailable`) |
| `EXP_SSR_THEME_SECONDS` | `60` | how long media's page head (stylesheets, head scripts, data blocks, the scripts that end the body, with their pack stamps) is kept before it is read again; a kept page drawn with another head is drawn again |
| `EXP_SSR_LOG` | stdout | a log file, one JSON line per request |
| `EXP_SSR_API_KEY` | none | a public read key (`exp:graphql:public-key`); the API counts the service against its own limit |
| `EXP_SSR_SITE_CONFIG` | `ssr/site.config.json` | another site settings file |
| `EXP_SSR_SELF_KEY_FILE` | `<installation>/var/request-shield/cache/self.key` | the request shield's key for `X-Exp-Self` |

### The page cache and warm-up

| Variable | Default | Meaning |
|---|---|---|
| `EXP_SSR_CACHE_TTL` | `60` | seconds a rendered page is fresh; later it is served stale while one render refreshes it |
| `EXP_SSR_CACHE_DIR` | `<installation>/var/react-ssr-cache` | where rendered pages are written and restored from at start |
| `EXP_SSR_REWARM_SECONDS` | `1800` | how often the warm-up crawls the known addresses again |
| `EXP_SSR_FRONT_SECONDS` | `60` | how often the front page is rendered again |
| `EXP_SSR_WARM` | on | `off`: no warm-up and no front page timer; the service renders only the pages it is asked for (a test instance) |
| `EXP_SSR_RENDER_WAIT_MS` | `3500` | how long a request for a page with no copy yet waits for its render; after that PHP answers this visitor (`render takes longer than <n> ms`) while the render goes on and is kept for the next one |
| `EXP_SSR_CACHE_STALE` | `600` | read, but has no effect in this build: the last good copy is served at any age |

### The API answer cache and purges

| Variable | Default | Meaning |
|---|---|---|
| `EXP_SSR_API_CACHE` | `on` | `off` sends every query to the API |
| `EXP_SSR_PERSISTED_QUERIES` | `on` | `off` sends the page-independent questions as plain queries, not as automatic persisted queries (the kernel's response cache) |
| `EXP_SSR_VALKEY_URL` | none (in process) | `redis://`, `rediss://`, `valkey://`, `valkeys://` or `unix:///path?db=N` |
| `EXP_SSR_VALKEY_PREFIX` | `expssr:<siteaccess>:` | key prefix; one per site |
| `EXP_SSR_API_CACHE_TTL` | `3600` with a webhook secret, else `60` | seconds an answer is kept unless purged |
| `EXP_SSR_WEBHOOK_SECRET` | none | the kernel webhook's signing secret; switches on `POST /_ssr/webhook` |

### systemd only

| Variable | Meaning |
|---|---|
| `EXP_SSR_NODE` | the Node.js binary the unit starts (default `node`) |
| `EXP_SSR_ENTRY` | the built `ssr/dist/server.js` |

## `ssr/site.config.json`

Read at run time and read again when the file's modification time changes: no restart needed.

| Key | Type | Written by `exp:react:config` | Meaning |
|---|---|---|---|
| `siteName` | string | yes (`site.ini SiteName`) | the site's name in titles and the logo |
| `siteDescription` | string | yes (`MetaDataArray[description]`) | the meta and Open Graph description fallback |
| `language` | string | yes (the locale's HTTP code) | `<html lang>`, `Content-Language`, `og:locale` |
| `mainMenu`, `footerMenu` | `{nodeId, displayId}[]` | yes (`menu.ini [SiteInfo]`) | the menus' nodes |
| `siteInfoRemoteId` | string | yes | remote id of the site info object (social links) |
| `footerLinksRemoteId` | string | yes | remote id of the footer links folder |
| `homeNodeId` | number | yes (`IndexPage`, else `RootNode`) | the site's root, for breadcrumbs, sitemap, topics |
| `cookiePolicyNodeId`, `privacyPolicyNodeId` | number | yes | the policy pages |
| `basketViewName` | string | yes (`shop.ini [BasketSettings] BasketViewName`) | the basket's view name: the header's cart link `/shop/<name>`; absent: `basket` |
| `phpModules` | string[] | yes | the modules PHP serves for the siteaccess (every module directory of its module repositories): an address in one of them that the API cannot resolve (kernel 20) goes to PHP instead of React's 404 page; `info-collection` (the lead form's pop-up) is always included |
| `relatedSites` | `{siteaccess, prefix, locale, homePath, homeAlias}[]` | yes | the sites of `RelatedSiteAccessList` as media's link operators see them: a component link to a node of another site gets that site's address |
| `footerNotice` | string | yes (translated) | the footer line |
| `exponentialVersion` | string | yes (`fetch('setup', 'version')`) | the version of Exponential the site runs (the showcase tour) |
| `siteaccesses` | string[] | yes (`site.ini AvailableSiteAccessList`) | the installation's siteaccesses: links into another one stay as they are, and served at the site root, the service hands their addresses to PHP |
| `enabledTypes` | string[] | kept | classes React renders; absent = all it can render |
| `enabledModules` | string[] | kept | module pages and node views React renders, by name: `content/view/sitemap`, `content/view/tagcloud`, `content/search`, `user/forgotpassword`, `user/login`, `user/edit`, `user/register`, `shop/basket`, `shop/cart`, `shop/wishlist`; absent or empty: none |
| `holdAliases` | `{alias: reason}` | kept | addresses that stay with PHP |

The file this version ships switches on these classes in `enabledTypes`: `ng_frontpage`, `ng_landing_page`,
`ng_topic`, `ng_article`, `ng_blog_post`, `ng_news`, `ng_category`, `ng_recipe`, `ng_gallery`, `ng_person`,
`ng_video`, `ng_contact_form`; and these pages in `enabledModules`: `content/view/sitemap`, `content/view/tagcloud`,
`content/search`, `user/forgotpassword`, `user/login`, `user/register`, `user/edit`, `shop/cart`, `shop/basket`,
`shop/wishlist`. The user pages need a kernel with `accountForms`; for a signed-in session (the profile, a signed-in
visitor's basket and wish list) also its `graphql/token` view (kernel 6.0.15), which gives the session's form token. `holdAliases` is empty. The 404 page of an address that matches nothing needs no switch.

```bash
./console exp:react:config --siteaccess=react --dry-run     # print the JSON
./console exp:react:config --siteaccess=react               # write ssr/site.config.json
./console exp:react:config --siteaccess=react --file=/etc/exp-react-ssr/react.json
```

The command keeps `holdAliases`, `enabledTypes` and `enabledModules` from the existing file. A switch example:

```json
{
  "enabledTypes": ["ng_frontpage", "ng_article", "ng_category"],
  "enabledModules": ["content/view/sitemap"],
  "holdAliases": { "about/team": "a block differs from media until its fix lands" }
}
```

## Kernel and INI settings

- Design list of the siteaccess: `SiteDesign=react_media`, then `media, ezwebin, standard, base`
  (`doc/siteaccess/react/site.ini.append.php`).
- `settings/design.ini.append.php`: `DesignExtensions[]=sevenx_themes_react`.
- `settings/upgrade.ini.append.php`: `ExtensionStepList[]=expReactUpgradeStepSsrBundle`.
- `settings/siteaccess/react/`: the media site's settings for the `react` siteaccess (`PathPrefix`,
  `TranslationExtensions[]`, menus, overrides).
- The GraphQL API on for the siteaccess: `./console exp:graphql:enable --siteaccess=react --apply`.

## See also

- [Install and deploy](install-and-deploy.md)
- [Caching and purging](caching-and-purging.md)
- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Request shield and signing](request-shield-and-signing.md)
