# Auth and sessions

> Level: Intermediate · [All guides](index.md)

React tutorials usually add a JWT, an auth context and protected routes. react_media has none of these: sign-in,
sessions and permissions stay with the Exponential kernel, and the SSR service renders only public content. This
page explains the model and its consequences.

## The service is anonymous

The SSR service reads the GraphQL API without any visitor's identity. Optionally it sends a public read key
(`EXP_SSR_API_KEY`), which changes only the rate limit it is counted against, not what it may read. Every rendered
page therefore shows what an anonymous visitor may see, and can be cached and shared.

Make the key with one command (a dry run without `--apply`):

```bash
./console exp:graphql:public-key --siteaccess=react --apply
```

It creates a read-only role, group and user and shows the key once. Put it in the service's environment, never in a
repository or the browser bundle.

## Signed-in visitors

The kernel signs people in. React draws its sign-in form (`user/login`), but the form posts to the kernel exactly as
media's does, and every answer after the submit (a wrong password, the second sign-in step, the redirect) is the PHP
page. After that, the browser sends the session cookie with every request:

- **Content pages** come from one cache shared by every visitor, drawn from the API read anonymously, and are served
  from it to visitors who are **not signed in** only (an anonymous session, such as a basket, included; marked
  `private, no-store`). For a signed-in visitor (the kernel's `is_logged_in=true` cookie) React draws the page on
  every request (`renderSignedIn()` in `ssr/src/server.ts`): the API is read through `<prefix>/graphql/query` with
  the visitor's own cookie and form token (`sessionReader()` in `ssr/src/data.ts`), so the header shows the user's
  name, Sign out and account links, and the page shows what the user may read. The menus stay the shared anonymous
  ones. That render is never kept (`Cache-Control: private, no-store`, `X-Exp-SSR-Cache: BYPASS`, `Vary: Cookie`);
  the browser hydrates it with the same account. The session's form token, account and page data (never HTML,
  never shared) are kept 45 s by a hash of its cookie (`EXP_SSR_SESSION_DATA_SECONDS`), so its next views ask the
  API nothing; a signed-in render may take up to 8 s (`EXP_SSR_SIGNED_IN_WAIT_MS`) before PHP answers it. Signed-in editors get the in-place editor on these pages.
- **In the browser**, the hydrating script compares the page with the visitor (`drawnForOtherVisitor()` in
  `ssr/src/lib.ts`): a page without an account in a signed-in browser, or with one after a sign-out (a copy from the
  browser's cache or its back-forward cache), is loaded again once, at most once per address and half minute.
- **Editors** (the editor sidebar, expwt) get the React content pages above with the in-place editor; on the session
  pages the sidebar check (`accountForms.profile`) is started in the
  background and the request goes to PHP at once (`editor sidebar: pending`) until its answer is kept. Requests are
  never held for it. The kernel's end points under the prefix (`graphql/`, `api/`, `expwt/` ...) go to PHP before
  any session check (`not a page`), so the check's own calls are never held either.
- **The forgotten password form and the search page** go to PHP for a visitor with a session
  (`X-Exp-SSR-Reason: session form`): the form carries the session's form token, and the hits follow the visitor's
  read rights.
- **Pages drawn for one session** (`SESSION_KINDS` in `ssr/src/lib.ts`): the basket, a signed-in user's wish list,
  `user/login`, `user/register` and `user/edit`. `renderSession()` in `ssr/src/server.ts` reads
  them from `<prefix>/graphql/query` **with the visitor's own cookie** (the call carries the service's own-request
  signature), writes the session's form token into every POST form, passes the kernel's `Set-Cookie` on, and answers
  `private, no-store`, never cached. A visitor the page does not fit (a signed-in visitor on the sign-in page, a
  visitor who is not signed in on the profile or wish list) gets PHP (`signed in`, `not signed in`, `no session yet`).
- `hasSession()` in `ssr/src/lib.ts` decides: a cookie named `eZSESSID...` or `is_logged_in`.

## Sign-in, registration and profile pages

`user/login`, `user/register` and `user/edit` are drawn for one session (`SESSION_KINDS` in `ssr/src/lib.ts`), when
`enabledModules` names them. `renderSession()` in `ssr/src/server.ts` asks the kernel's session end point
(`accountForms`, a POST to `<prefix>/graphql/query`) with the visitor's own cookie, so the page carries that
session's form token, passkey challenge and draft account, and passes the kernel's `Set-Cookie` on to the browser.
These pages are never cached (`Cache-Control: private, no-store`, `X-Exp-SSR-Cache: BYPASS`).

| Page | React draws it for | PHP draws it for (`X-Exp-SSR-Reason`) |
|---|---|---|
| `user/login` | a visitor who is not signed in, with or without a session | a signed-in visitor (`signed in`) |
| `user/register` | a visitor with a session who is not signed in | no session yet (`no session yet`: PHP's cookie check runs first), a signed-in visitor (`signed in`) |
| `user/edit` | a signed-in visitor (the profile without a user id in the address), when switched on | a visitor who is not signed in (`not signed in`), `user/edit/<id>`, and every visitor while it is off |

Every form posts to the kernel with media's field names. The request shield, the form token and the second sign-in
step (two-factor authentication on the web form only) all stay the kernel's: React never answers a POST.

For a signed-in session the kernel's form token check (ezformtoken) refuses a POST without the session's token, so
the service first reads the token from `<prefix>/graphql/token` with the visitor's cookie (kernel 6.0.15) and sends it
in `X-CSRF-Token`. A kernel without that view answers 404 and the page goes to PHP (`X-Exp-SSR-Reason: form token 404`).

## Editors

`ssr/src/client.tsx` loads the editor chunk only when the kernel's `is_logged_in=true` cookie is present. The editor
then works with the visitor's own session:

1. It fetches the same page from PHP (`X-Exp-SSR: off`) and reads `<meta name="csrf-token">`.
2. It calls `<prefix>/graphql/query` with `credentials: 'include'` and the `X-CSRF-Token` header.
3. It asks `{ currentUser { anonymous } }` and stops if the session is anonymous.

Nothing on the page holds a key; the kernel checks every write against the editor's policies. See
[Editing in place for developers](editing-in-place-for-developers.md).

## Personal content

Cached pages hold none: no "Hello, name", no basket count. Personal content appears only on the pages drawn for one
session (above): the session's basket, the wish list, and the profile with the header's signed-in user menu
(`page.account`). The header's user menu links to `user/login`, `user/register` and the basket page; all three are
drawn per session (see above) and never cached.

## In your fork

- To show personal data, load it in the browser after hydration with the visitor's session (see
  [Hooks and API data](hooks-and-api-data.md)), never in `loadPage()`.
- Do not add an auth layer in Node: the kernel's policies already apply to every API call, and a second system will
  disagree with it sooner or later.
- If a page must differ for signed-in visitors, send it to PHP (decline it), or render it uncached.

## Pitfalls

- A cookie check in Node is a routing hint, not a permission check.
- Passkeys and two-factor sign-in belong to the kernel's session. React's sign-in page asks the session end point for the passkey challenge with the visitor's cookie and posts to the kernel; the second step (two-factor) stays on PHP.

## See also

- [Forms and validation](forms.md)
- [Security](security.md)
- [Request shield and signing](request-shield-and-signing.md)
- [Editing in place for developers](editing-in-place-for-developers.md)
