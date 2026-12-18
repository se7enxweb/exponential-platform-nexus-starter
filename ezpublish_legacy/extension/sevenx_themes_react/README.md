# 7x Themes : React (`sevenx_themes_react`)

The design **`react_media`** for Exponential 6: the `media` design of
[sevenx_themes_media](https://github.com/se7enxweb/sevenx_themes_media), rendered by React.

- **The same site.** Markup, stylesheets, behavior, pages, layouts and blocks match `media`; the stylesheets are
  `media`'s, unchanged.
- **React on the server and in the browser.** A small Node.js service renders each page (server-side rendering),
  and the browser hydrates it. Pages work without JavaScript.
- **Data from the API contract only**, through [`@exponentialcms/client`](https://github.com/se7enxweb/exponentialcms-client)
  and [`@exponentialcms/react`](https://github.com/se7enxweb/exponentialcms-react). The kernel's view-resolve
  operation tells the service which template `media` would use for a page, so React picks the matching component.
- **Completely optional.** A site switches between `media` and `react_media` at any time. When the Node.js service
  is down, the site renders with the PHP `media` design automatically.

Status: **0.0.1.17, early development.** React renders the front page, landing and topic pages, articles, blog posts,
news, categories, recipes, galleries, videos, the contact form, the showcase and its blocks, the site map and tag
cloud, search, the 404 page, the sign-in, registration and profile pages, the basket, wish list and checkout (each
switched on by name in `ssr/site.config.json`) and the edit form of an HTML box draft; every other page comes from
`media` through the design chain. The full list:
[Assumptions and limitations](doc/eng-us/assumptions-and-limitations.md).

## Requirements

- Exponential 6 with the extension `sevenx_themes_media` (design `media`).
- Node.js 22 LTS or 24 for the SSR service.

The service is built with React 19 (`^19.2.0`), TypeScript `^5.9.0` and Vite `^7.2.0`; its browser bundle carries
the libraries media's scripts use, at media's versions: Bootstrap 5.2.3 (Modal only), Swiper 11.2.10 and
PhotoSwipe 5.4.4. All of it is bundled into `ssr/dist`, so nothing from `node_modules` is needed at run time. See
[Supported React and Node.js versions](doc/eng-us/react-and-node-versions.md).

## Install

```bash
composer require se7enxweb/sevenx-themes-react
```

Activate the extension (`ActiveExtensions[]=sevenx_themes_react`) and give a siteaccess the design list
`react_media, media, ezwebin, standard, base`. [doc/siteaccess/react/](doc/siteaccess/react/README.md) sets up a
test siteaccess next to the media site, on the same content.

## The SSR service

The sources are in [ssr/](ssr/). It listens on 127.0.0.1 only and runs as the site's own user, in one of three ways:

- as a node engine of vcc;
- as the Velocity (`vc`) node module, enabled Debian style from `mods-available`;
- as a systemd service from the unit template in [ssr/systemd/](ssr/systemd/).

## Comparing with media

```bash
./console exp:react:parity --url=https://www.example.com/react/
./console exp:react:parity --url=https://www.example.com/react/ --ssr=http://127.0.0.1:7390 --json
```

Each page is fetched as the PHP media design renders it (request header `X-Exp-SSR: off`) and as react_media
renders it, and compared as a normalized DOM (elements, significant attributes and text; whitespace, attribute
order and the address form of image aliases do not count). The screenshot diff and the full page set follow.

## Documentation

About 55 guides for React designers and integrators, in English and German, with a reading path from beginner to
advanced: coming from Next.js, Vite, Remix, Astro, Vue, Svelte, Angular, jQuery or server templates; the concepts;
versions and updates; data, routing, SEO, images, accessibility, testing, deployment; and how to fork this design into
your own.

- English: [doc/eng-us/index.md](doc/eng-us/index.md)
- Deutsch: [doc/ger-de/index.md](doc/ger-de/index.md)

## Credits

The footer's page formats line (Print, OPML, Outline of the page, as media draws it) uses these icons, drawn inline:
the OPML icon in one color, adapted from "OPML icon" by Ken Rossi, The OPML Icon Project, via
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Opml-icon.svg), licensed
[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) (the original and the adaptation are in
sevenx_themes_media, `design/media/images/icons/`, with their README); and
[Bootstrap Icons](https://icons.getbootstrap.com/) "printer" and "list-nested", MIT License, Copyright (c) 2019-2024
The Bootstrap Authors.

## License

Available under the MIT License, the GNU Lesser General Public License v2.1 (or any later version) or the GNU
General Public License v2.0 (or any later version), at your choice: `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`.
See [LICENSING.md](LICENSING.md).
