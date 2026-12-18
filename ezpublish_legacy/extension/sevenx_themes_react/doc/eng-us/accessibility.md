# Accessibility

> Level: Intermediate · [All guides](index.md)

react_media starts from an accessible baseline: complete server HTML that works without JavaScript, media's
markup and focus styles, and interactive parts that follow the ARIA patterns. This page lists what the components do
and what to keep when you change them.

## Works without JavaScript

The server renders the whole page. Links are plain `<a href>`, forms post to the kernel. A visitor whose script
fails, or a screen reader that reads before hydration, gets the complete content. Keep it that way: never render
content only in an effect.

## What the components do

From `ssr/src/Document.tsx` and `ssr/src/pagelayout/Header.tsx`:

| Part | Behavior |
|---|---|
| Skip link | `#skip-to-main-content` jumps to `#main`, first in the body |
| `<html lang>` | the siteaccess language |
| Main menu button | `aria-label="Menu"`, `aria-controls="mainNavigation"`, `aria-expanded` follows the state |
| Search | toggle with `aria-expanded` and `aria-controls="site-wide-search"`; form with `role="search"`, a visually hidden `<label>`; suggestions in a `role="listbox"` with a live `role="status"` |
| User menu | `aria-expanded`, opens with ArrowDown; ArrowUp, ArrowDown, Home and End move between links; focus returns to the button |
| Escape and outside click | close the open panel and give focus back where it came from |
| Color mode button | cycles light, dark, darker, system; the label changes and `#exp-theme-status` (`aria-live="polite"`) announces it |
| Icons | decorative SVGs and icon fonts carry `aria-hidden="true"`, the text sits in `.sr-only` |
| Tags | a `role="list"` with `aria-label="Related tags"` |
| Share buttons | `aria-label="Share on ..."` |

The cookie banner is hidden on the server and without JavaScript, as media's is: nothing is stored without a script.

## Images

Item images write the content's name as `alt`, as media's item views do; gallery thumbnails in line views have an
empty `alt`. Width and height are set when known, which prevents layout jumps for zoom and magnifier users too. See
[Images](images.md).

## Checking it

- Keyboard: Tab through header, menu, search, user menu; Escape closes each; focus stays visible.
- Zoom: compare at 1440 px and at 960 px with a device scale of 2 (about 200 % zoom), light and dark.
  `exp:react:parity --screens=<dir>` makes exactly these four screenshots of both designs.
- Automated: run axe or Lighthouse against the React page and the PHP page (`X-Exp-SSR: off`) and compare;
  differences are regressions of the port. Neither tool is part of the repository.

## In your fork

- Prefer native elements (`<button>`, `<a>`, `<form>`) over `div` with handlers; they work before hydration.
- When a component toggles a panel, keep `aria-expanded` and `aria-controls` in sync with the DOM state, and
  return focus on close, as `setUser(false, true)` does in `Header.tsx`.
- Announce changes that are not visible from focus with a polite live region.
- Keep the `.sr-only` utility class of media's stylesheet for hidden labels.

## Pitfalls

- **Hydration resets nothing, but effects can.** An effect that moves focus on mount steals focus from a user who
  already started tabbing.
- **Color contrast belongs to media's stylesheet.** Check both color modes if you add components.
- **Do not drop the skip link** when you restructure `Document`.

## See also

- [Theming and CSS](theming-and-css.md)
- [Forms and validation](forms.md)
- [Testing](testing.md)
- [Images and responsive variants](images.md)
