# Security

> Level: Advanced · [All guides](index.md)

A React front end adds a second server (Node.js) and a second rendering path next to PHP. This page lists what
react_media does about the usual risks, XSS, CSRF, exposure of the service, forged purges and leaked keys, and what
you must keep in mind when you extend it.

## The service is not on the internet

`readConfig()` in `ssr/src/lib.ts` refuses any `EXP_SSR_LISTEN` that is not a loopback address (`127.0.0.1`, `::1`,
`localhost`) unless `EXP_SSR_ALLOW_PUBLIC=1` is set; that flag exists only for a private address between web nodes,
which must be closed to the outside. The front (vcc, Velocity, nginx) is the only thing that talks to it.

The systemd unit `ssr/systemd/exp-react-ssr@.service` runs it as the site's own user with `NoNewPrivileges`,
`ProtectSystem=strict`, `ProtectHome=read-only`, `PrivateTmp`, restricted address families and namespaces, and
`MemoryMax=512M`.

## Only reads, only anonymous

- The service renders only `GET` and `HEAD`. Every `POST` goes to PHP, so every form is handled by the kernel with its
  form tokens and policies.
- It reads the API anonymously (or with a public read key, `EXP_SSR_API_KEY`, which may only read): a rendered page
  contains public content only, which is why it may be cached and shared.
- A visitor with a session cookie (`eZSESSID*` or `is_logged_in`) gets the same public page with
  `Cache-Control: private, no-store`, and module pages with forms (`user/forgotpassword`) come from PHP so that the
  form carries the session's token.
- The API answer cache keeps only anonymous, successful, read-only answers; a request with `Authorization` or `Cookie`
  bypasses it.

## XSS

- React escapes every text and attribute it renders.
- Rich text is HTML from the API (`body { html }`, `full_intro { html }`), produced by the kernel's own renderer, and
  inserted with `dangerouslySetInnerHTML` (the `Html` component in `ssr/src/content/full.tsx`). Treat that HTML as
  trusted kernel output; never pass visitor input or another source through the same component.
- Links from block parameters go through `linkHref()` in `lib.ts`, which returns an empty string for `javascript:`,
  `vbscript:` and `data:` addresses.
- The hydration data is written with `jsonForScript()`, which escapes `<`, `>`, `&`, U+2028 and U+2029, so a value
  cannot close the `<script>` element.
- Static assets: `serveAsset()` normalizes the path, refuses anything outside `dist/client/assets/`, and serves three
  types only.

## CSRF

The service never changes anything, so it holds no CSRF token. In the browser:

- Forms (search, forgotten password) post to the kernel; PHP checks the token.
- The editor (`ssr/src/edit/index.ts`) reads the token from the PHP page's `<meta name="csrf-token">` (fetched with
  `X-Exp-SSR: off` and the editor's cookies) and sends it as `X-CSRF-Token` on every request to
  `<prefix>/graphql/query`. No key is stored in the page.

## Webhooks and purges

`POST /_ssr/webhook` exists only with `EXP_SSR_WEBHOOK_SECRET`. The receiver of `@exponentialcms/client` checks the
HMAC signature over the raw body and the timestamp, drops deliveries it has seen, and limits the body to 1 MiB
(`MAX_WEBHOOK_BODY`). Rotate with `./console exp:graphql:webhooks --rotate=react_ssr --grace=86400 --apply`.

`POST /_ssr/purge` has no authentication: it relies on the loopback listener. Do not proxy `/_ssr/purge` from your
front; the nginx snippet and vcc route only the prefix's `GET`/`HEAD` and the assets.

## Keys

- The public read key (`./console exp:graphql:public-key --siteaccess=react --apply`) goes into the service's
  environment, never into the repository or the browser bundle.
- The request shield's own-request key (`var/request-shield/cache/self.key`) is read on the server only; the
  `X-Exp-Self` signatures are valid for two minutes and one address ([Request shield and signing](request-shield-and-signing.md)).

## Content Security Policy

react_media sets no CSP itself; send it from your front. A React page needs, besides media's stylesheets and images:
`script-src 'self'` for the guard script, `/design/standard/javascript/page/search_suggest.js` and the bundle below
`<prefix>/_ssr/assets/`. Two inline JSON blocks (`exp-react-data`, `exp-cc-config`) and the JSON-LD block are data,
not scripts, so `script-src` does not need `'unsafe-inline'` for them.

## See also

- [Request shield and signing](request-shield-and-signing.md)
- [Auth and sessions](auth-and-sessions.md)
- [Caching and purging](caching-and-purging.md)
- [Deployment recipes](deployment-recipes.md)
- [Forms](forms.md)
