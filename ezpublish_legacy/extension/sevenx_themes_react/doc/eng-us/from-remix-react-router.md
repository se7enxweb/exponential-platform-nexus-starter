# Coming from Remix and React Router

> Level: Beginner · [All guides](index.md)

Remix (now React Router in framework mode) taught a generation of React developers to love loaders, plain forms
and progressive enhancement. Good news: react_media shares that philosophy. Pages work without JavaScript, forms
post to the server, and data is loaded before render.

## The map

| Remix / React Router | react_media |
|---|---|
| Route module with `loader` | one loader per page kind: `loadPage()`, `loadModulePage()`, `loadNodeViewPage()` in `ssr/src/data.ts` |
| `useLoaderData()` | the `page: PageData` prop passed down from `Document` |
| Nested routes and `<Outlet>` | the layout's zones and blocks (`explayouts/Layout.tsx`), decided by editors, not by files |
| `action` | none in Node; `<form method="post">` goes to the kernel with media's action and field names |
| `<Form>`, `useFetcher` | plain `<form>`; every answer to a POST is a PHP page |
| `<Link>` with prefetch | plain `<a href>`; full page loads |
| `throw redirect()` | `throw new Redirect(location)` in `data.ts` (only `ng_person` today) |
| `throw new Response(404)` | `throw new NotMine(reason)`: the page goes to PHP media |
| `headers()` export | fixed headers per answer: `Cache-Control`, `X-Exponential-Cache-Tags`, `Content-Language` |
| `ErrorBoundary` | any render error becomes a 503 pass, and PHP renders the page |
| `entry.server.tsx` / `entry.client.tsx` | `ssr/src/server.ts` / `ssr/src/client.tsx` |

## What carries over

- **Progressive enhancement.** The forgotten password form (`src/module/ForgotPassword.tsx`) is media's form,
  posting to the kernel. It works with JavaScript off.
- **Loaders that run in parallel.** `loadPage()` starts the layout query and the topics query before it waits for
  the node, and declines early when the class is not rendered.
- **HTTP as the API.** Status codes and headers mean something: 501 with `X-Exp-SSR: pass` is a decision, not a failure.

## What does not

- **No client-side transitions.** There is no router in the browser, so no pending UI and no revalidation after
  actions.
- **No actions in Node.** Mutations are the kernel's job. Only the editor chunk writes drafts, with the editor's
  own session (`@exponentialcms/write`).
- **A visitor with a session gets module pages from PHP**, because the kernel's form token belongs to the session.

## Pattern for your fork

If your fork adds a page kind, mirror the existing loaders: one function that returns
`{ page: PageData; cacheTags: string[] }` and throws `NotMine` for anything it cannot render exactly. That keeps
the fallback contract intact.

## First hour checklist

1. Read `moduleRoute()` and `MODULE_PAGES` in `ssr/src/lib.ts`: the closest thing to a route table.
2. Read `ForgotPassword.tsx`: a form with no JavaScript at all.
3. Send a `POST` to a react_media address and see PHP answer.
4. Read the `NotMine` reasons in `data.ts` and compare them with the `X-Exp-SSR-Reason` header.
5. Read [Forms](forms.md) and [Auth and sessions](auth-and-sessions.md).

## See also

- [Routing and URL aliases](routing-and-url-aliases.md)
- [Forms](forms.md)
- [Error boundaries](error-boundaries.md)
- [Architecture](architecture.md)
