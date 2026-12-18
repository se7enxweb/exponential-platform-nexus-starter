# Switching between media and react_media, and comparing them

`react_media` is the `media` design rendered by React. Both designs use the same content, the same siteaccess
names and the same stylesheets, so a site can switch in either direction at any time.

## Switch a siteaccess to react_media

1. Activate the extension: `ActiveExtensions[]=sevenx_themes_react` in `settings/override/site.ini.append.php`
   (or `ActiveAccessExtensions[]=sevenx_themes_react` in the siteaccess).
2. In the siteaccess's `site.ini.append.php`:

   ```ini
   [DesignSettings]
   SiteDesign=react_media
   AdditionalSiteDesignList[]
   AdditionalSiteDesignList[]=media
   AdditionalSiteDesignList[]=ezwebin
   AdditionalSiteDesignList[]=standard
   AdditionalSiteDesignList[]=base
   ```

3. Switch the GraphQL API on for the siteaccess (`./console exp:graphql:enable --siteaccess=<name> --apply`).
4. Build and start the SSR service ([install and deploy](install-and-deploy.md)) and send the siteaccess's pages to
   it (vcc node engine, the Velocity `node` module, or the nginx snippet in `ssr/systemd/README.md`).
5. Clear the INI and template caches (`--clear-tag=ini`, then template, template-override and design_base).

Until step 4 is done, and whenever the Node.js service is down, the siteaccess renders with the PHP `media` design:
react_media has no templates of its own, so the design chain falls through to media.

## Switch back to media

Set `SiteDesign=media` (and remove `media` from `AdditionalSiteDesignList`), clear the caches, and stop routing the
siteaccess to Node. Nothing else changes: content, URLs and settings are shared.

## Compare the two

Every page can be rendered both ways on the same URL: the request header `X-Exp-SSR: off` asks for the PHP media
page, without it the React page is served. The answer header `X-Exp-Render` says which one answered
(`react-ssr` or `php-fallback`).

```bash
./console exp:react:parity --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes
```

The command compares the two as a normalized DOM (elements, significant attributes and text) and prints the
similarity of body and head per page. A screenshot comparison (1440 px and 960 px at 200 %, light and dark) is part
of the release gate.

Pages react_media does not render yet are declined by the SSR service (`X-Exp-SSR: pass`) and served by PHP media,
so a partly ported site is always complete.
