# Theming and CSS

> Level: Beginner · [All guides](index.md)

react_media has no stylesheet of its own. It links exactly the stylesheets the PHP `media` design links, so the
React page and the PHP page look the same, pixel for pixel. This page explains where the CSS comes from, how the
color modes work, and what to change when you want a look of your own.

## Where the CSS comes from

The design `react_media` (`design/react_media`) is empty on purpose. The siteaccess lists it before `media`:

```ini
[DesignSettings]
SiteDesign=react_media
AdditionalSiteDesignList[]=media
AdditionalSiteDesignList[]=ezwebin
AdditionalSiteDesignList[]=standard
AdditionalSiteDesignList[]=base
```

So every stylesheet, image and font comes from `media`. The SSR service does not keep a copy of the list: `theme.ts`
fetches media's own page head (the same address, with the request header `X-Exp-SSR: off`) and reads two things
from it with `extractThemeAssets()`:

- every `<link rel="stylesheet">` that is not `media="print"` (the ezjscore packer's bundle), and
- the first head script, the color mode guard that runs before paint.

The answer is kept for five minutes. A page whose media head has no stylesheet throws, and the front serves the PHP
page instead. `Document.tsx` then writes these links into the React head, in media's order.

The result: a stylesheet change in `media` (or in the packer settings) reaches react_media without a rebuild of the
SSR service, within five minutes. Clear the packer and template-block caches as you would for media.

## Class names are the contract

The components write media's class names and markup: `full-page-header`, `full-page-title`, `exp_string-field`,
`exp_richtext-field`, `ngl-block ngl-<definition> ngl-vt-<view type>` (built by `blockClassName()` in
`ssr/src/lib.ts`), `view-type view-type-full ng-recipe` and so on. That is why media's CSS fits. If you rename a
class in a component, the style for it is gone and `exp:react:parity` reports the difference.

## Color modes

The header button cycles through four modes: light, dark, darker and system (`MODES` in
`ssr/src/pagelayout/Header.tsx`). On a press, `stepColorMode()`:

- stores the choice in `localStorage` (`exp-media-theme`) and in the cookie `exp_media_theme` (one year),
- sets `data-exp-theme` (the mode in effect: `light`, `dark` or `darker`) and `data-exp-theme-choice` on `<html>`,
- updates the button's label and the live region `#exp-theme-status`.

When media's `exp-color-mode.js` has already wired the button (`data-wired`), React leaves the press to it. The guard
script in the head reads the stored choice before the first paint, so there is no flash of the wrong mode.

Style for a mode in your own CSS:

```css
html[data-exp-theme="dark"] .my-teaser { background: var(--my-surface-dark); }
```

## Changing the look

| Goal | Where |
|---|---|
| Adjust colors or spacing for both designs | media's stylesheets (or a design of your own placed before `media` in the design list) |
| Add a stylesheet only React pages use | a planned API operation replaces `theme.ts`; today, add the `<link>` in `Document.tsx` of your fork |
| A new look entirely | fork this extension ([Fork us please!](fork-us.md)) and point `theme.ts` at your design |

A stylesheet that only React links is no longer covered by the parity check against media; keep such changes small,
or compare against your own PHP design instead.

## See also

- [Tailwind and CSS modules](tailwind-and-css-modules.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Accessibility](accessibility.md)
- [Architecture](architecture.md)
- [Switching and comparing](switch-and-compare.md)
