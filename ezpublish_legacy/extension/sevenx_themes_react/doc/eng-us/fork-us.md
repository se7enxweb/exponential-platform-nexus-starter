# Fork us please!

> Level: Intermediate · [All guides](index.md)

react_media is meant to be copied. If you want your own React-based Exponential design, with your markup and your
brand, starting from this extension is the fastest way: you get the SSR service, the PHP fallback, the caches, the
webhook purge, the parity tooling and the upgrade step, all working. This page walks through it step by step.

Please keep `se7enxweb/sevenx_themes_react` as an upstream remote and send fixes back as pull requests. Every fix
to the renderer, the caches or the fallback helps every fork.

## 1. Get your own repository

On GitHub, use **Fork** (to keep a visible link and send pull requests easily) or create a new repository and push a
copy. Then keep upstream:

```bash
git clone https://github.com/<you>/<your_extension>.git
cd <your_extension>
git remote add upstream https://github.com/se7enxweb/sevenx_themes_react.git
git fetch upstream
```

## 2. Choose your names

You need three names. The examples use `acme`:

| What | Upstream | Your fork (example) |
|---|---|---|
| Extension folder and Composer `extra.ezpublish-legacy-extension-name` | `sevenx_themes_react` | `acme_themes_react` |
| Design | `react_media` | `react_acme` |
| Composer package | `se7enxweb/sevenx-themes-react` | `acme/acme-themes-react` |

Use lowercase letters, digits and underscores for the extension and design names.

## 3. Rename in the files

- `composer.json`: `name`, `description`, `homepage`, `authors`, `extra.ezpublish-legacy-extension-name`.
- `ezinfo.php`: the class name (`<extension>Info`), `Name`, `Version`, `Copyright`, `Info_url`.
- `extension.xml`: `<name>`, both `<version>` entries, `<info_url>`, `<summary>`, `<author>`.
- `ssr/package.json`: `name` and `description`; keep `license` as it is (see licensing below).
- `settings/design.ini.append.php`: `DesignExtensions[]=<your extension>`.
- `design/react_media/` -> `design/<your design>/` (it stays empty unless you override PHP templates for the fallback).
- `settings/siteaccess/react/`: the siteaccess settings this extension gives the `react` siteaccess; rename the
  folder if your siteaccess has another name, and adjust `PathPrefix` and `TranslationExtensions[]`.
- `doc/siteaccess/react/site.ini.append.php`: the design list, for example
  `SiteDesign=react_acme` with `AdditionalSiteDesignList[]=media` (or your own PHP design) and the rest of the chain.
- `bin/php/reactconfig.php`, `bin/php/reactparity.php`: the default `--file` path and the `@package` tag. If you
  install both upstream and your fork, change the `@alias` (`exp:react:config`, `exp:react:parity`) too.
- `classes/expreactupgradestepssrbundle.php`: rename the class (and the file), change `REPOSITORY` to your GitHub
  repository, `id()` to your own id and the archive name (`sevenx_themes_react-ssr-dist-<version>.tar.gz`, built in
  the class) to yours, and list the new class in `settings/upgrade.ini.append.php`
  (`ExtensionStepList[]`). Regenerate autoloads: `php bin/php/ezpgenerateautoloads.php -e`.
- `ssr/systemd/exp-react-ssr@.service`: rename to, for example, `acme-react-ssr@.service`, and change
  `EnvironmentFile=` and `ReadWritePaths=` to match.

`git grep -n -i -e sevenx_themes_react -e react_media -e sevenx-themes-react` lists what is left.

## 4. Point the service at your site

- `ssr/site.config.json`: generate it from your siteaccess, then set the switches:

  ```bash
  ./console exp:react:config --siteaccess=<your siteaccess> --dry-run
  ./console exp:react:config --siteaccess=<your siteaccess>
  ```

  Start with `enabledTypes` holding only the types you have ported (or `[]`), so everything else stays with PHP.
- The components in `ssr/src/` are media's markup. Replace them with yours one page type at a time; see
  [Migrating a page type](migrating-a-page-type.md) and [Writing a new page type](writing-a-new-page-type.md).
- If your PHP design is not `media`, the parity check compares against your PHP design: that is what `X-Exp-SSR: off`
  returns.

## 5. Build, test, compare

```bash
cd ssr && npm run deps && npm run typecheck && npm test && npm run build
./console exp:react:parity --url=https://www.example.com/react/ --ssr=http://127.0.0.1:7390
```

## 6. Release the prebuilt service

The upgrade step installs `ssr/dist` from your release, checked against `ssr/bundle.sha256`:

1. Bump the version in `ezinfo.php`, `extension.xml` (both places) and `ssr/package.json`.
2. Build, pack `ssr/dist` as `<your_extension>-ssr-dist-<version>.tar.gz` (the name your renamed step downloads),
   and write its SHA-256 into `ssr/bundle.sha256` in the same commit you tag.
3. Tag `v<version>` (the step downloads from `<REPOSITORY>/releases/download/v<version>/`), push, and attach the
   archive to the GitHub release of that tag. A tag is permanent: never move it.

## 7. A site package

To install a whole site with your design in one command, build a site package modeled on `sevenx_multisite_react`
(the media multisite plus this extension, which builds or unpacks the SSR service at install time). The parity
workflow installs exactly such a package with `bin/php/install.php --package=<name>`; change `--package=` in your
copy of `.github/workflows/parity.yml` to yours.

## 8. Publish on Packagist

Make sure `composer.json` has `"type": "exponential-extension"` (the CI checks it), push, then submit the repository
URL on packagist.org and set up the GitHub webhook so new tags appear.

## 9. Licensing

The extension is available under `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`, at your choice (`LICENSING.md`).
You may keep all three for your fork, or pick one. Either way, keep the existing copyright notices and the license
files, and add your own copyright line. The CI's metadata job checks that `composer.json`, `extension.xml`,
`ezinfo.php` and `ssr/package.json` name the same license; adjust it if you choose a single one.

## 10. Stay in touch with upstream

```bash
git fetch upstream
git merge upstream/main      # renamed files merge cleanly when you renamed with git mv
```

Send generic fixes (cache, fallback, signing, parity tooling) upstream as pull requests; they are welcome.

## See also

- [Exponential React concepts: a beginner's guide](concepts-beginners-guide.md)
- [Supported React and Node.js versions](react-and-node-versions.md)
- [Configuration reference](configuration-reference.md)
- [Deployment recipes](deployment-recipes.md)
- [CI recipes](ci-recipes.md)
