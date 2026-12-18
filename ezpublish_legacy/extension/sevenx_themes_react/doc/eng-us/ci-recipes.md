# CI recipes

> Level: Advanced · [All guides](index.md)

The extension ships two GitHub Actions workflows. This page explains what they check and how to reuse them in a fork
or in your own pipeline.

## What ships

| Workflow | When | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | every push to main and every pull request | lints the PHP on every version `composer.json` admits, runs `tests/parity-dom-test.php` and `tests/ssr-bundle-unpack-test.php`, checks that `ezinfo.php`, `extension.xml`, `composer.json` and `ssr/package.json` agree on version and license, and type-checks, tests and builds the SSR service on Node.js 22 and 24 |
| `.github/workflows/parity.yml` | pushes and pull requests that touch `ssr/`, `design/`, `classes/`, `bin/`, `settings/`, nightly at 03:17 UTC, by hand | installs a whole site (`sevenx_multisite_react`) on seven database engines, starts the SSR service with Valkey and the webhook, and runs `exp:react:parity` |

## The SSR job on its own

The smallest useful job for a fork, the same steps as `ci.yml`:

```yaml
ssr:
  runs-on: ubuntu-latest
  strategy:
    matrix:
      node: ['22', '24']
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node }}
    - working-directory: ssr
      run: |
        npm run deps
        npm run typecheck
        npm test
        npm run build
```

`npm test` builds first and then runs `node --test test/*.test.mjs` against `dist/`.

## The parity job, in short

1. Check out the kernel (`se7enxweb/exponential`, main) and this commit of the extension into it.
2. `composer install`, then `bin/php/install.php --package=sevenx_multisite_react --apply --no-crontab` with the
   engine's `--db-*` options.
3. Start PHP's built-in server with `tests/ci/php-server-router.php` (it sends `/api/` to the REST entry).
4. Register the webhook with `exp:graphql:webhooks --add=react_ssr ... --apply` and put the secret into the job's
   environment.
5. Start `node extension/sevenx_themes_react/ssr/dist/server.js` with `EXP_SSR_VALKEY_URL` and the webhook secret.
6. Check that `exp:graphql:webhooks --test=react_ssr --apply` reaches the service (`"status":204` in its log).
7. Run `reactparity.php` twice (a warm-up pass, then the measured one with `--min="$PARITY_MIN" --json`) and turn the
   JSON into the job summary with `tests/ci/parity-report.php`.

The floor `PARITY_MIN` is 96 today (first run: front page 96.76 %, `/recipes` 98.43 %, an article 98.39 %); the goal
is 99.9. Run it by hand with another floor through the workflow's `min` input.

## Recipes for your own pipeline

**Fail a pull request below a floor.** `exp:react:parity` exits 1 when a page is below `--min`:

```bash
php bin/php/console exp:react:parity --url="$BASE/" --url="$BASE/recipes" --ssr=http://127.0.0.1:7390 --min=98
```

**Keep the bundle pin honest.** A release pins `ssr/bundle.sha256`; a job can rebuild and compare it before a tag (the
pin is what the upgrade step checks; see [React and Node.js versions](react-and-node-versions.md)).

**Screenshots.** `--screens=<dir>` adds the pixel diff at 1440 px and 960 px at scale 2, light and dark; the job needs
Playwright with Chromium in `ssr/` (`npm i -D playwright && npx playwright install chromium`). Upload the folder as an
artifact.

**When hosted CI is unavailable.** Every step above runs on a plain Linux machine: the same commands in a shell script
give the same result.

## See also

- [Testing](testing.md)
- [React and Node.js versions](react-and-node-versions.md)
- [Switch and compare](switch-and-compare.md)
- [Advanced theory](concepts-advanced-theory.md)
