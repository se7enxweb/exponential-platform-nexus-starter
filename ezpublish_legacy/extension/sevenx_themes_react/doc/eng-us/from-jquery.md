# Coming from jQuery

> Level: Beginner · [All guides](index.md)

Many Exponential sites were built with jQuery on top of server templates, and the kernel's own ezjscore ships it.
If `$('.menu').on('click', ...)` is second nature to you, this page shows how the same jobs are done in
react_media, and where jQuery still has a place.

## The map

| jQuery | react_media |
|---|---|
| `$(function () { ... })` | `useEffect(() => { ... }, [])` |
| `$('.btn').on('click', fn)` | `<button onClick={fn}>` |
| `$el.addClass()` / `toggleClass()` | a class name computed from state |
| `$el.show()` / `hide()` | conditional rendering or the `hidden` attribute |
| `$.ajax()` / `$.getJSON()` | data is loaded on the server; the browser gets it in `#exp-react-data` |
| Plugins (sliders, lightboxes) | React components: the sushi bar slider in `explayouts/Layout.tsx` |
| `$.cookie()` | `document.cookie` inside an effect (`CookieControl.tsx`) |
| ezjscore packer bundles | Vite bundles, served by the service below `<prefix>/_ssr/assets/` |

## What carries over

- **The markup and the class names.** react_media writes media's exact markup, so selectors you know from media
  still match the React pages.
- **Event thinking.** Clicks, focus, keyboard: all of it is still there, only bound in JSX.
- **Progressive enhancement.** jQuery sites were built to work without scripts; so are these pages.

## What does not

- **Do not let jQuery change React's DOM.** React owns the nodes it rendered. A plugin that moves, wraps or
  removes them will break hydration or be undone on the next render.
- **No `$(document).ready` data loading.** Nothing on a React page fetches content from the browser, except the
  editor for signed-in editors.
- **media's scripts are not loaded on React pages.** The React document links media's stylesheets and only its
  first head script (the color mode guard); the rest is re-implemented in React.

## When you must keep a jQuery plugin (your fork)

Mount it in a ref and clean up on unmount. This is an example for your own fork; nothing in the extension uses jQuery:

```tsx
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  const el = ref.current;
  if (!el) return;
  const widget = startMyPlugin(el);   // your plugin, on a node React leaves empty
  return () => widget.destroy();
}, []);
return <div ref={ref} />;
```

Give the plugin a node whose children React does not render, or it will fight React.

## First hour checklist

1. Pick one jQuery snippet of your site and find the React component that does the same job.
2. Read the sushi bar (`SushiBar` in `explayouts/Layout.tsx`): a slider without a plugin.
3. Start the service and confirm `X-Exp-Render: react-ssr` on the front page.
4. Disable JavaScript: the page still reads correctly.
5. Read [State management](state-management.md).

## See also

- [Coming from vanilla JavaScript](from-vanilla-js.md)
- [Coming from server templates](from-server-templates.md)
- [Theming and CSS](theming-and-css.md)
- [Hydration mismatches](hydration-mismatches.md)
