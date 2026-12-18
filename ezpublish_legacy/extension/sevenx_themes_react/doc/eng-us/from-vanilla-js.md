# Coming from vanilla JavaScript

> Level: Beginner · [All guides](index.md)

You write DOM code by hand: `querySelector`, `addEventListener`, `classList.toggle`. That knowledge is directly
useful here, because react_media reproduces media's vanilla scripts in React, and you can read both side by side.

## The map

| Vanilla JS | react_media |
|---|---|
| HTML from the server, scripts enhance it | the same: HTML from the Node service, React hydrates it |
| `document.querySelector('.x').addEventListener('click', ...)` | `onClick` on the element in JSX |
| `el.classList.toggle('mainnav-active')` | state (`useState`) and a class name computed from it, see `Header.tsx` |
| `DOMContentLoaded` | `useEffect(() => { ... }, [])` runs after hydration |
| `document.cookie` | still `document.cookie`, inside `useEffect` (`CookieControl.tsx`) |
| `<script src>` per feature | one module bundle, built by Vite |
| Global variables | props and component state |
| `fetch()` in the page | not used for pages; data comes with the HTML |

## Side by side

media's scripts live in `extension/sevenx_themes_media/design/media/javascript/` of an installation, for example
`exp-cookie-consent.js` and `exp-color-mode.js`. Their React counterparts:

- the cookie banner: `ssr/src/pagelayout/CookieControl.tsx` (same cookie `ng-cc-consent`, same values
  `v1.<categories>` or `v1.rejected`, 182 days);
- color modes (light, dark, darker, system), the main menu, search box and user menu: `ssr/src/pagelayout/Header.tsx`.

A typical translation:

```tsx
// vanilla: button.addEventListener('click', () => document.body.classList.toggle('searchbox-active'));
const [open, setOpen] = useState(false);
useEffect(() => {
  document.body.classList.toggle('searchbox-active', open);
}, [open]);
return <button type="button" onClick={() => setOpen(!open)}>Search</button>;
```

This is a pattern, shown to explain; read `Header.tsx` for what the extension actually does.

## What carries over

- Knowing that the page must work without JavaScript.
- Careful DOM work in effects: measuring widths (the sushi bar), focusing inputs, reading cookies.
- CSS class names as the contract with the stylesheets.

## What does not

- **No direct DOM changes to React's markup** outside effects and refs; React would overwrite them or report a
  hydration mismatch.
- **No inline `<script>` in templates.** Data travels as JSON in `#exp-react-data`.

## First hour checklist

1. Open `CookieControl.tsx` and media's `exp-cookie-consent.js` side by side.
2. Find every `useEffect` in `ssr/src/pagelayout/`: those are the "DOM ready" handlers.
3. Build and start the service ([install and deploy](install-and-deploy.md)).
4. Toggle the color mode and watch the `<html>` attributes change in the dev tools.
5. Read [Components and props](components-and-props.md).

## See also

- [Coming from jQuery](from-jquery.md)
- [Components and props](components-and-props.md)
- [State management](state-management.md)
- [Hydration mismatches](hydration-mismatches.md)
