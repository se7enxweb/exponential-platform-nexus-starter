# HTTP headers and endpoints

> Level: Intermediate · [All guides](index.md)

What the SSR service reads from a request, what it answers, and the few addresses it serves besides pages. Useful
for writing the web server configuration in front, for debugging with `curl`, and for monitoring.

## Request headers the service reads

| Header | Effect |
|---|---|
| `X-Exp-SSR: off` | always declined, so the front serves PHP media (used by parity and the theme head fetch) |
| `Cookie` | `eZSESSID...` or `is_logged_in` means a session: answers become `private, no-store`, module pages go to PHP |
| `X-Request-Id` | reused as the request id in the answer and the log; otherwise a random one is made |

The service also declines any method other than `GET`/`HEAD`, any query string, any address outside the prefix and
any address with view parameters such as `(offset)/12`.

## A rendered page

```bash
curl -sI http://127.0.0.1:7390/react/recipes
```

| Header | Value |
|---|---|
| status | `200` (or `302` for a page media redirects, such as an author page) |
| `X-Exp-Render` | `react-ssr` |
| `X-Exp-SSR-Cache` | `HIT` (fresh copy), `STALE` (old copy, a refresh runs), `MISS` (rendered now) |
| `X-Exponential-Cache-Tags` | the API cache tags of everything the page showed, space separated |
| `X-Request-Id` | the request id, also in the log line |
| `Cache-Control` | `public, max-age=60` anonymous, `private, no-store` with a session (`max-age=300` for redirects) |
| `Content-Language` | the siteaccess's language, e.g. `en-US` |

## A declined page

```text
HTTP/1.1 501 Not Implemented
X-Exp-SSR: pass
X-Accel-Redirect: @exp_ssr_php
X-Exp-SSR-Reason: switched off: ng_recipe
Cache-Control: no-store
```

The front turns this into the PHP page: nginx through `X-Accel-Redirect` to the named location `@exp_ssr_php`, vcc and
Velocity through their node engine. An error while rendering answers `503` with the same headers and the reason
`error`. Reasons you will see:

| Reason | Meaning |
|---|---|
| `method`, `off`, `query`, `outside prefix`, `view parameters` | the request itself is PHP's |
| `module switched off`, `session form` | a module page not in `enabledModules`, or a visitor with a session |
| `edit form` | the kernel's edit form (`content/edit/...`): opening a draft, a translation, view parameters, and every edit address while `content/edit` is not in `enabledModules`; answered before any API call and never cached |
| `edit form: <reason>` | the edit form of a draft React would draw, left to PHP: `not signed in`, `<class> not ported`, `<datatype> not ported`, `locked` (another user holds the edit lock), `<field> hidden`, `not translatable field`, `no form token`, `no page from the API`, `no metadata state`, `no form from the API`, `session end point <status>`, `editor sidebar: kernel page <status>`, `editor sidebar: unknown markup` (the kernel's copy of the form, read for the editor sidebar, could not be read, or its sidebar has an unknown shape) |
| `not a page` | a kernel end point under the prefix (`graphql/`, `api/`, `expwt/`, `ezjscore/`, `explayouts_ui_api/`): PHP at once, before any session check |
| `editor sidebar` | a signed-in user who gets the editor sidebar (extension expwt, policy `expwt/use`) on media's pages, on a session page: PHP until React draws the sidebar. Read from the session end point (`accountForms.profile`; until the kernel names the policy, a user who may sign in to an admin siteaccess counts) once per session and ten minutes, kept by a hash of the session cookie |
| `editor sidebar: pending` | a signed-in visitor on a session page whose sidebar answer is not kept yet: this request is PHP's at once (no wait by default; `EXP_SSR_SIDEBAR_WAIT_MS` sets one), the check goes on and its answer serves the next requests |
| `editor sidebar: unknown` | a signed-in visitor for whom the session end point could not tell (no form token, a refusal, an error): PHP |
| `switched off: <class>`, `held back: <reason>` | `enabledTypes` or `holdAliases` in `site.config.json` |
| `not ported: <class>` | no component for the class |
| `no content at the address`, `no layout for the page` | the API found no node, or no layout |
| `block not ported: <definition>[/<view type>]`, `full view not ported` | the layout has a block React does not draw |
| `item view not ported: <view>/<class>` | a block shows an item in an item view whose template for that class is not ported (`PORTED_ITEM_VIEWS` in `ssr/src/lib.ts`) |
| `empty dynamic collection`, `paged collection without total` | the API cannot answer a collection as media shows it |
| `siteaccess <name>` | served at the site root: an address of another siteaccess of the installation (`siteaccesses`) |
| `render takes longer than <n> ms` | no copy yet and the render takes longer than `EXP_SSR_RENDER_WAIT_MS`; it goes on and is kept for the next request |
| `media head unavailable: <why>` | media's page head could not be read within `EXP_SSR_HEAD_TIMEOUT_MS`, and there is no earlier one |
| `contact form: <why>` | a contact form whose fields the API does not give (`Content.formFields`) |
| `session basket: <why>`, `session wish list: <why>` | a basket with a shipping line, or no answer from the session end point |
| `signed in`, `not signed in`, `no session yet`, `no account`, `session end point <status>`, `form token <status>` ... | a page drawn for one session that this visitor gets from PHP (see [Auth and sessions](auth-and-sessions.md)) |
| `vimeo or dailymotion video`, `no search.page`, `a hit ...` | a search page media draws with data the API does not give |
| `error` | the render failed (API timeout, error) |

The PHP answer is marked `X-Exp-Render: php-fallback` (see [Switching and comparing](switch-and-compare.md)).

## Service endpoints

| Method and path | What it does |
|---|---|
| `GET /_ssr/health` (also `<prefix>/_ssr/health`) | JSON: `status`, `version`, `siteaccess`, `prefix`, `client` (browser bundle present), `cached` (pages), `apiCache` (store, ttl, entries, hits, misses, bypassed, stored, storeErrors), `webhook`, `rendered`, `passed`, `errors`, `started` |
| `POST /_ssr/purge` | body `{"tags":["c312"]}`; `{}` purges everything; answers `{"purged":n,"answers":m}` |
| `POST /_ssr/webhook` (also under the prefix) | the kernel's signed webhook; `404` without `EXP_SSR_WEBHOOK_SECRET`, `401` on a bad signature, `204` when handled, `500` when the purge failed (Exponential retries) |
| `GET <prefix>/_ssr/assets/*` | the browser bundle, `Cache-Control: public, max-age=31536000, immutable` |

```bash
curl -s http://127.0.0.1:7390/_ssr/health
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["ez-all"]}'
```

The service listens on loopback, so `/_ssr/purge` is reachable only from the host. It is served at `/_ssr/purge`
only (not below the prefix); never route it from the public front.

## Headers on the service's own outgoing calls

| Header | When |
|---|---|
| `X-Siteaccess` | every API request (set by `@exponentialcms/client`) |
| `X-Exp-Self` | every server-side call, when the request shield's key file exists |
| the API key (`apiKey()` of `@exponentialcms/client`) | API requests, when `EXP_SSR_API_KEY` is set |
| `X-Exp-SSR: off`, `User-Agent: exp-react-ssr` | the fetch of media's page head (stylesheets), every five minutes |

## The log

One JSON line per request, for example:

```json
{"time":"2026-12-08T10:00:00.000Z","rid":"9f2c1a7b3d4e5f60","path":"/react/recipes","status":200,"ms":12,"cache":"HIT"}
```

Other events: `listening`, `warm`, `purge`, `webhook`, `render-failed`, `stopping`. Declined requests log
`"status":501,"pass":"<reason>"`.

## See also

- [Configuration reference](configuration-reference.md)
- [Debugging SSR](debugging-ssr.md)
- [Caching and purging](caching-and-purging.md)
- [Security](security.md)
