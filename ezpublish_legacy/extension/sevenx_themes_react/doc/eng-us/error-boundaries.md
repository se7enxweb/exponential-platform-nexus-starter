# Error boundaries and failure handling

> Level: Intermediate · [All guides](index.md)

In a typical React app an error boundary catches a broken component and shows a fallback. react_media has a stronger
fallback than any boundary could draw: the whole PHP media page. This page explains what happens when something fails
on the server, in the browser and in the API, and where an error boundary still makes sense.

## On the server: any failure becomes the PHP page

`server.ts` renders with `renderToString`. Error boundaries do not run during server rendering, so a component that
throws makes the whole render throw. That is intended: `handle()` catches it and answers

```text
HTTP/1.1 503
X-Exp-SSR: pass
X-Accel-Redirect: @exp_ssr_php
X-Exp-SSR-Reason: error
```

The front (vcc, the Velocity `node` module or the nginx snippet in `ssr/systemd/README.md`) then serves the PHP media
page. The visitor sees a complete page, the log gets a line with `status: 503` and the error message, and the health
counter `errors` goes up.

A failure in the background (a refresh of a stale page, the warm-up) never reaches a visitor: the old copy keeps being
served, and the log gets `{"event":"render-failed","path":...,"error":...}`.

| What fails | What the visitor gets |
|---|---|
| A component throws during render | PHP media (503 + pass, reason `error`) |
| The API answers too slowly (`EXP_SSR_API_TIMEOUT_MS`, 4000 ms) or with an error | the cached copy if there is one, else PHP media |
| The API answers, but the page has a class, block or module React does not render | PHP media (501 + pass, the reason names it) |
| The Node.js service is down or refuses the connection | PHP media (the front gets 502 and falls back) |
| media's page head cannot be read (`theme.ts`) | PHP media |
| Valkey is unreachable | the page renders from the API; the cache answers "not cached" within half a second |

## Declining is not an error

Most "pass" answers are decisions, not failures: `NotMine` in `data.ts` is thrown for a class that is switched off
(`switched off: ng_video`), not ported, held back (`holdAliases`), or a layout with a block React does not draw.
`produce()` stores that decision in the page cache too, so the next request is passed at once. Use the reason header
to tell the two apart:

```bash
curl -sI https://www.example.com/react/videos/intro | grep -i '^x-exp'
```

## In the browser

`client.tsx` hydrates the server's HTML:

```tsx
hydrateRoot(document, <Document doc={doc} page={page} />, {
  onRecoverableError(error) {
    console.warn('react_media: hydration', error);
  },
});
```

The page is complete before any script runs, so a script error leaves a working, non-interactive page (links and forms
still work). A hydration mismatch is logged as a warning and React re-renders the affected part on the client
([Hydration mismatches](hydration-mismatches.md)). The editor chunk is loaded with a `.catch()` that only logs
`react_media: editing`.

There is no `ErrorBoundary` component in the code today.

## Where a boundary helps in a fork

When you add interactive parts that fetch or compute in the browser (a "load more" list with `useQuery`, a map, a
comment widget), wrap them so one failing widget does not unmount the page. React 19 has no built-in boundary
component; write the class or use a small library. Example for a fork (not shipped):

```tsx
class WidgetBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.warn('widget', error); }
  render() { return this.state.failed ? null : this.props.children; }
}
```

Render the fallback (`null` here) the same way on the server, so hydration still matches. React 19 also accepts
`onCaughtError` and `onUncaughtError` in the options of `hydrateRoot`, a good place to report errors to your monitoring.

## See also

- [Debugging SSR](debugging-ssr.md)
- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Advanced theory](concepts-advanced-theory.md)
