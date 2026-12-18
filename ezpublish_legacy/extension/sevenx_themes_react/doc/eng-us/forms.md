# Forms and validation

> Level: Intermediate · [All guides](index.md)

In a React app, a form is usually controlled state, a validation library and a `fetch` on submit. In react_media,
forms are plain HTML that post to the Exponential kernel, exactly as media's forms do. This page explains why,
which forms React draws, and how to add one in a fork.

## The rule: the kernel handles every post

The SSR service answers only `GET` and `HEAD`. A `POST` goes to PHP (`X-Exp-SSR-Reason: method`), where the kernel
checks the form, runs its workflows and answers with media's PHP page. React never sees the submitted data.

That gives you, for free: the kernel's validation and error messages, its form tokens, its permission checks, and
forms that work without JavaScript.

## Forms React draws today

| Form | Where | Posts to |
|---|---|---|
| Forgotten password (empty form) | `ssr/src/module/ForgotPassword.tsx`, switched on by `enabledModules` `user/forgotpassword` | `<prefix>/user/forgotpassword` |
| Site search box in the header | `SearchBox` in `ssr/src/pagelayout/Header.tsx` | `<prefix>/content/search` |
| The search page (search field, filter bar, pager) | `ssr/src/module/Search.tsx`, switched on by `enabledModules` `content/search` | `<prefix>/content/search` |
| Contact form (`ng_contact_form`) | `ssr/src/content/ContactForm.tsx`, switched on by `enabledTypes` `ng_contact_form` | `<prefix>/content/action` |
| Basket (`shop/cart`, `shop/basket`) | `ssr/src/module/Basket.tsx`, switched on by `enabledModules` under the basket's view name | `<prefix>/shop/<view name>` |
| Wish list of a signed-in user | `ssr/src/module/Wishlist.tsx`, switched on by `enabledModules` `shop/wishlist` | `<prefix>/shop/wishlist` |
| Sign-in, profile, registration | `ssr/src/module/Login.tsx`, `Profile.tsx`, `Register.tsx`, switched on by `user/login`, `user/register`, `user/edit` | `<prefix>/user/login`, `user/edit/<id>`, `user/register` |

The contact form's input names carry content attribute ids (`ContentObjectAttribute_ezstring_data_text_<id>`); the
service reads them from the API's `Content.formFields`, so it needs a kernel that has it (else the page goes to PHP,
`contact form: ...`). It sends itself as media's embed form script does: by `fetch()`, falling back to a normal post
when the request shield asks for its browser check, and as a plain post without JavaScript. The search page carries
its search as view parameters (`/content/search/(text)/easter/(offset)/10`) and comes from the API's `search.page`;
see [Architecture](architecture.md).

The basket, the wish list and the user pages are drawn for one session: the service reads them with the visitor's own
cookie from the session end point, writes the session's form token into every POST form as ezformtoken does, and
never caches them. A visitor without the kernel's session cookie gets media's empty basket (cached like any page).

The forgotten password form, as React writes it:

```tsx
<form method="post" name="forgotpassword" action={aliasHref(page.prefix, 'user/forgotpassword')} className="embed-form">
  <label htmlFor="forgotpassword-email" className="form-label required">Email address</label>
  <input id="forgotpassword-email" className="form-control" type="email" name="UserEmail" autoComplete="email" required />
  <input className="btn btn-primary" type="submit" name="GenerateButton" value="Send me a link" />
</form>
```

The field names (`UserEmail`, `GenerateButton`) and the action are media's. Validation in the browser is the
native kind (`type="email"`, `required`); the kernel validates again. Every answer after the submit (link sent,
unknown address) is the PHP page.

## Forms that stay with PHP

| Page | Why |
|---|---|
| every answer after a post | the kernel answers the post with its own PHP page (sent, saved, an error message) |
| the edit form (`content/edit/...`) | bound to a draft and the session's form token; handed to PHP before any API call (`edit form`) |
| a second sign-in step (two-factor) | it lives in the kernel's session |
| a basket with a shipping line | the shipping handler's link is not in the API (`session basket: a shipping line ...`) |
| the wish list without a signed-in session | it is a signed-in user's page |
| `user/register` on a first visit without the session cookie | PHP's cookie check (the redirect to `user/register/2`) |
| a contact form on a kernel without `Content.formFields` | its input ids are unknown (`contact form: ...`) |
| a search with a Vimeo or Dailymotion hit, or a hit of a class the content API does not serve | media draws those with data the API does not give |

A visitor who already has a session (cookie `eZSESSID...` or `is_logged_in`) gets the forgotten password form and the
search page from PHP (`X-Exp-SSR-Reason: session form`): the form must carry the session's form token, and the hits
follow the visitor's read rights. The pages drawn for one session (basket, wish list, sign-in, profile, registration)
carry that token themselves.

## Adding a form in your fork

1. Pick a form that needs nothing from the session: no form token, no draft object, no ids only PHP knows. (A form
   that does need them is drawn for one session, as `SESSION_KINDS` in `ssr/src/lib.ts` and `renderSession()` in
   `ssr/src/server.ts` do: read with the visitor's cookie from the session end point, never cached.)
2. Copy media's template markup into a component: same `action`, `method`, field names and button names.
3. Add it to `MODULE_PAGES` in `ssr/src/lib.ts` and render it in `ModuleBody` in `ssr/src/Document.tsx`.
4. Switch it on in `site.config.json` `enabledModules`, compare with `exp:react:parity`, and keep the session rule.

Client-side validation libraries (React Hook Form, Zod) can enhance such a form after hydration, but must not
replace the native submit: without JavaScript the form still has to post.

## Pitfalls

- **Never put a form token in a cached page.** Pages are shared between visitors.
- **Do not submit with `fetch` to the kernel's module views**; they answer HTML pages, not JSON. For data writes
  from JavaScript, use the GraphQL mutations through `@exponentialcms/write`, as the inline editor does. (The contact form's `fetch()` is the one exception: it copies media's own embed form script, which reads the kernel's HTML answer.)
- Media's field names are part of the contract with the kernel; a renamed field is silently ignored.

## See also

- [Auth and sessions](auth-and-sessions.md)
- [Security](security.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
- [Editing in place for developers](editing-in-place-for-developers.md)
