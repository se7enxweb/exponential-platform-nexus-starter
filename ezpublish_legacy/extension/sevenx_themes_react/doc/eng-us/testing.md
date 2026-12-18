# Testing

> Level: Intermediate · [All guides](index.md)

react_media is tested in three layers: unit tests of the pure helpers on Node's built-in test runner, PHP tests of
the parity tooling and the upgrade step, and the parity proof, which installs a whole site and compares every page
with the PHP media design. This page shows how to run each one, and how to add Vitest or Playwright in a fork.

## Unit tests: `node --test`

```bash
cd ssr
npm run deps
npm run typecheck
npm test            # npm run build, then node --test test/*.test.mjs
```

The tests import the **build** (`dist/lib.js`, `dist/apicache.js`, `dist/webhook.js`, `dist/selfsign.js`), not the
sources, so they test what is deployed. That is why `npm test` builds first. The files in `ssr/test/`:

| File | Covers |
|---|---|
| `lib.test.mjs` | `readConfig` (loopback only, origin required), `parseRequestPath`, `aliasHref`, block classes, links, `layoutDeclineReason` |
| `module.test.mjs` | which module pages React draws (`moduleRoute`), `hasSession` |
| `nodeview.test.mjs` | the sitemap and tag cloud routes and their switches |
| `apicache.test.mjs` | the API answer cache: what is kept, tags, purges |
| `webhook.test.mjs` | signed webhooks purge, unsigned ones are refused (uses `signWebhook` of `@exponentialcms/client`) |
| `selfsign.test.mjs` | the `X-Exp-Self` signature |
| `theme.test.mjs` | reading media's stylesheets from its page head |

A new test follows the same pattern:

```js
// ssr/test/prefix.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliasHref, normalizePrefix } from '../dist/lib.js';

test('a prefix without slashes still links inside the siteaccess', () => {
  assert.equal(aliasHref(normalizePrefix('react/'), 'recipes'), '/react/recipes');
});
```

Only pure functions are exported from `lib.ts`; keep new logic there (no network, no React) so it can be tested this way.

## PHP tests

```bash
php tests/parity-dom-test.php          # the normalized DOM tokens of exp:react:parity
php tests/ssr-bundle-unpack-test.php   # the upgrade step that unpacks the prebuilt bundle
```

The extension's CI runs them on every PHP version `composer.json` admits.

## Parity: the test that matters most

```bash
./console exp:react:parity --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes \
    --ssr=http://127.0.0.1:7390 --min=99
```

Each page is fetched as PHP media (`X-Exp-SSR: off`) and as React, both are reduced to tokens (elements, significant
attributes, text), and the body similarity must reach `--min` percent (default 100). A page also fails when the two
status codes differ. `--json` gives a report, `--show=20` lists more of the tokens "only in media".

Screenshots: `--screens=<dir>` runs `ssr/scripts/screens.mjs` per page, at 1440 px and at 960 px with scale 2, light
and dark, with service workers blocked and the cookie banner dismissed. It needs Playwright in `ssr/`:

```bash
cd ssr && npm i -D playwright && npx playwright install chromium
```

The workflow `.github/workflows/parity.yml` does all of this on a fresh install on seven database engines
([CI recipes](ci-recipes.md)).

## Vitest and Playwright tests in a fork

No Vitest config and no Playwright test suite ship with the repo. If your team prefers them, they fit:

- **Vitest** for components: render with `renderToString` from `react-dom/server` and assert on the HTML, which is
  exactly what the service does. Example for a fork (not shipped):

  ```tsx
  import { renderToString } from 'react-dom/server';
  import { expect, test } from 'vitest';
  import { RecipeInfo } from '../src/content/full';
  import { base } from './fixtures'; // a FullData of your own

  test('a recipe without calories shows no calorie line', () => {
    const html = renderToString(<RecipeInfo full={{ ...base, recipe: { calories: null, fat: 3, carbs: null, protein: null, preparationTime: 20 } }} />);
    expect(html).not.toContain('recipe-calories');
  });
  ```

- **Playwright** for interactions the parity check cannot see: the main menu opens on a phone, the color mode
  changes `data-exp-theme`, the cookie banner keeps focus. Point it at the React siteaccess, block service workers
  as `screens.mjs` does (`serviceWorkers: 'block'`).

## See also

- [CI recipes](ci-recipes.md)
- [Storybook](storybook.md)
- [Debugging SSR](debugging-ssr.md)
- [Switching and comparing](switch-and-compare.md)
- [Migrating a page type](migrating-a-page-type.md)
