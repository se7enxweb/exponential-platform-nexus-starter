# Editing in place: the developer's view

> Level: Advanced · [All guides](index.md)

Signed-in editors can change a page's title and intro right on the React page, as drafts, and publish them with a
button. The [editor guide](editor-guide.md) describes it for editors; this page shows how it is built, what it relies
on, and how to extend it in a fork.

## When the editor loads

`ssr/src/client.tsx` hydrates the page, then:

```ts
if (!page.module && /(?:^|;\s*)is_logged_in=true/.test(document.cookie)) {
  import('./edit/index.js').then((m) => m.startEditing(page)).catch((e: unknown) => console.warn('react_media: editing', e));
}
```

- The editor is a **chunk of its own** (dynamic `import()`); visitors never download it.
- `is_logged_in=true` is the kernel's cookie for a signed-in user. It is only a hint: whether the user may edit is
  decided by the kernel on every request.
- Module pages (forgotten password, sitemap, tag cloud) get no editor.

A signed-in visitor's page is drawn by React for that visitor on every request, with the visitor's session on the
API reads, and never kept (`Cache-Control: private, no-store`); see [Auth and sessions](auth-and-sessions.md).

## How it authenticates

Nothing on the page holds a key. `startEditing()` in `ssr/src/edit/index.ts` works with the editor's own session:

1. `formToken()` fetches the same address with `X-Exp-SSR: off` and `credentials: 'include'`, i.e. the PHP page for
   this session, and reads `<meta name="csrf-token" content="...">` from its head.
2. The client sends GraphQL to `<prefix>/graphql/query` (the session endpoint of the siteaccess) with the session
   cookie and the header `X-CSRF-Token`.
3. `{ currentUser { anonymous } }` must answer `false`; otherwise editing stops quietly.

```ts
const client = createClient({
  url: window.location.origin,
  retry: false,
  fetch: (_input, init) =>
    fetch(endpoint, { ...init, credentials: 'include', headers: { ...(init?.headers as Record<string, string>), 'X-CSRF-Token': token } }),
});
```

## What becomes editable

`mark()` sets `data-exp-*` attributes on existing elements:

| Element | Field | Format |
|---|---|---|
| `.full-page-title .exp_string-field` | `title` | `raw` |
| `.full-page-intro .exp_richtext-field`, `.full-page-header-text .exp_richtext-field` | `full_intro` | `text` (multi-line) |

Then `@exponentialcms/layouts/edit` takes over: `createEditSession({ writer: createWriter(client), reader: client })`,
`defineLiveEditElement(window)`, and an `<exp-live-edit>` element with a `createLocalChannel({ session })` is appended
to the body. The class `exp-react-editing` goes on `<html>`.

The writer of `@exponentialcms/write` saves **drafts**; only the overlay's Publish button publishes, so the content's
workflows (approval and the like) run as for any publish. Mutations are never retried automatically.

## Requirements on the site

- The GraphQL API on for the siteaccess, with mutations allowed (`MutationsEnabled`, on by default).
- The editor needs `content/edit` on the content.
- The PHP design writes `<meta name="csrf-token">` for a signed-in user (media does).

## Extending it in a fork

To make another field editable, mark its element in `startEditing()` with the field identifier of the class and the
format the writer expects, for example (an example for your fork):

```ts
mark(document.querySelector('.full-page-body > .exp_richtext-field'), id, 'body', 'text');
```

Check first that the element exists in your component, that the field identifier exists on every class the page type
covers, and that the editor's role allows the change. Layout blocks are edited in the administration; the overlay
does not edit blocks in react_media today.

## See also

- [Editor guide](editor-guide.md)
- [Auth and sessions](auth-and-sessions.md)
- [Security](security.md)
- [Forms](forms.md)
- [Hydration mismatches](hydration-mismatches.md)
