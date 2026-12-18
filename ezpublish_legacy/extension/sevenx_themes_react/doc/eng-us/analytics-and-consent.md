# Analytics and consent

> Level: Intermediate · [All guides](index.md)

Page views, conversion tags, Google Tag Manager, Plausible, Matomo: every site asks for them sooner or later. This page
says honestly what react_media loads today (no analytics at all), how its cookie banner works, and how to add a
tracker in a fork without breaking caching, hydration or consent.

## What React pages load today

The React document (`ssr/src/Document.tsx`) links media's stylesheets and only media's **first** head script, the
color mode guard (`theme.ts`, `extractThemeAssets()`). It does not load media's other scripts: no
`exp-google-tag-manager.js`, no `exp-facebook-sdk.js`, no `index.js`, no service worker registration. The only
scripts on a React page are that guard, the search suggestions script of the header, and the browser bundle from
`<prefix>/_ssr/assets/`.

So a React page sends no analytics hits. If your media site tracks visitors, the React siteaccess does not until you
add it. Plan for it before switching a production site to react_media.

## The cookie banner

`ssr/src/pagelayout/CookieControl.tsx` is media's `cookie_control.tpl` with the behavior of its
`exp-cookie-consent.js`, re-implemented in React:

- The banner is hidden on the server and without JavaScript; nothing is stored without a script.
- After hydration, an effect opens it when there is no stored choice, or when the address ends in `#cookie-settings`.
- The choice is the cookie `ng-cc-consent`, value `v1.<categories>` or `v1.rejected`, `Path=/; SameSite=Lax`,
  182 days (`Secure` on HTTPS). The version `1` matches media's, so a choice made on a PHP page counts on a React page.
- Categories today: strictly necessary (always on) and `youtube` (embedded videos). "Accept all" stores `v1.youtube`.

Read the choice the way the component does:

```ts
function consented(category: string): boolean {
  const m = /(?:^|;\s*)ng-cc-consent=v1\.([a-z0-9_+-]+)/.exec(document.cookie);
  return !!m && m[1] !== 'rejected' && m[1].split('+').includes(category);
}
```

## Adding analytics in a fork

Example for a fork (not shipped). Three rules keep the site correct:

1. **Load the tracker in the browser only**, from an effect, never during render. The server renders one HTML for
   everybody, and that HTML is cached (`public, max-age=60`) and shared.
2. **Ask for consent first** if the tracker sets cookies or sends personal data. Add a category to the banner (in
   `CookieControl.tsx` the panel's list) and check it before loading.
3. **Count page views on load.** There is no client-side router, every navigation is a full page load, so one hit per
   load is right; no history listener needed.

```tsx
// in Document's body, after <CookieControl />
function Analytics({ siteId }: { siteId: string }) {
  useEffect(() => {
    if (!consented('statistics')) return;
    const s = document.createElement('script');
    s.src = 'https://analytics.example.com/script.js';
    s.defer = true;
    s.dataset['site'] = siteId;
    document.head.append(s);
  }, [siteId]);
  return null;
}
```

Rendering `null` on both sides keeps hydration identical.

A cookieless, server-side alternative: count in your front (nginx or Velocity log) using the `X-Exp-Render` header to
tell React and PHP answers apart, and `X-Request-Id` to join with the SSR service's log.

## Content Security Policy

If your site sends a CSP, add the tracker's origin to `script-src` and `connect-src`. See [Security](security.md) for
the scripts a React page needs.

## See also

- [Security](security.md)
- [State management](state-management.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
- [Performance](performance.md)
