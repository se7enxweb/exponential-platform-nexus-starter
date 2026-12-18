# Tailwind and CSS modules

> Level: Intermediate · [All guides](index.md)

Most React teams style with Tailwind, CSS modules or a CSS-in-JS library. react_media uses none of them: its job is
to reproduce media's markup, so it uses media's global class names and links media's stylesheets
([Theming and CSS](theming-and-css.md)). This page shows how to add utility classes or CSS modules in your own fork
without breaking that.

## What the build does today

- `vite.client.config.ts` builds the browser bundle from `src/client.tsx` into `dist/client/assets/`, with a manifest.
  No CSS entry, no PostCSS config, no Tailwind config ship with the repo.
- `vite.server.config.ts` builds `dist/server.js` and friends for Node.js 22 with everything bundled in
  (`ssr.noExternal: true`).
- `server.ts` serves files below `<prefix>/_ssr/assets/` itself, with `Cache-Control: public, max-age=31536000, immutable`
  and the types `.js`, `.css` and `.map`.

So a CSS file that Vite emits into `dist/client/assets/` can already be served. What is missing is the `<link>` in the
head; that is a small change in your fork.

## Rules that keep parity

1. Keep media's class names on every element media has. Add your classes next to them, never instead of them.
2. Prefix your own classes (`tw:` for Tailwind 4 via its `prefix()` option, or CSS modules, which hash names) so nothing
   collides with media's CSS.
3. Leave out Tailwind's preflight (its CSS reset; the imports below load only theme and utilities): media already ships a reset, and two resets change spacing and
   headings across the page.
4. Load your stylesheet after media's, so your rules win where they overlap.

## Example: Tailwind in a fork

Not shipped; an example for your own fork. Install the tools in `ssr/`:

```bash
cd ssr
npm i -D tailwindcss @tailwindcss/vite
```

Add the plugin to `vite.client.config.ts` and a CSS entry, for example `src/site.css`:

```css
@import "tailwindcss/theme" layer(theme) prefix(tw);
@import "tailwindcss/utilities" layer(utilities) prefix(tw);
```

Import it in `src/client.tsx` (`import './site.css';`). Vite then writes the CSS file into the manifest next to the
client entry. In `server.ts`, `clientEntry()` reads only the entry's `file`; extend it to also return the entry's `css`
list, and pass the paths to `Document` as extra stylesheets after `doc.stylesheets`.

Use the utilities next to media's classes:

```tsx
<h1 className="full-page-title tw:tracking-tight">
  <span className="exp_string-field">{full.title}</span>
</h1>
```

## Example: CSS modules in a fork

Vite supports `*.module.css` out of the box. Because the server build and the client build each process the import,
the hashed class names are the same on both sides, so hydration matches. The emitted CSS still needs the `<link>`
described above.

```tsx
import styles from './Teaser.module.css';
<article className={`view-type ${styles.teaser}`}>...</article>
```

## What to check

- `npm run build`, then `exp:react:parity`: the body similarity must not drop (new classes count as differences in
  the `class` attribute; compare against your own baseline once you diverge from media on purpose).
- Light and dark mode: media's tokens follow `data-exp-theme`; your utilities need dark variants too.
- Bundle size: keep an eye on the CSS file in `dist/client/assets/` ([Performance](performance.md)).

## See also

- [Theming and CSS](theming-and-css.md)
- [Fork us please!](fork-us.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Testing](testing.md)
