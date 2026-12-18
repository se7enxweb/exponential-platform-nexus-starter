# Debugging SSR

> Level: Intermediate · [All guides](index.md)

When a page looks wrong, is slow, or comes from PHP when you expected React, these are the places to look, in order.

## 1. Who answered?

```bash
curl -sI https://www.example.com/react/recipes | grep -iE '^(x-exp|x-request-id|cache-control)'
```

| Header | Meaning |
|---|---|
| `X-Exp-Render: react-ssr` | the SSR service rendered the page |
| `X-Exp-Render: php-fallback` | PHP media answered |
| `X-Exp-SSR-Cache: HIT`, `STALE`, `MISS` | from the page cache, an old copy while it renders again, or rendered now |
| `X-Request-Id` | the id of the request in the service log |

Ask the service directly to see why it declines a page:

```bash
curl -sI http://127.0.0.1:7390/react/recipes | grep -i '^x-exp-ssr'
# X-Exp-SSR: pass
# X-Exp-SSR-Reason: block not ported: gallery/grid
```

The reasons are listed in [HTTP headers and end points](http-headers-and-endpoints.md).

## 2. The log

One JSON line per request, in `EXP_SSR_LOG` or on stdout (journal for systemd):

```bash
journalctl -u exp-react-ssr@<user> -n 50 --no-pager
grep '"status":503' /var/log/exp-react-ssr/example.log | tail
```

Lines with `"event":"render-failed"` carry the error message of a failed render; `"event":"warm"` reports each warm-up
round; `"event":"purge"` and `"event":"webhook"` the purges.

## 3. The health counters

```bash
curl -s http://127.0.0.1:7390/_ssr/health
```

`rendered`, `passed` and `errors` count requests since the start; `apiCache` shows the answer cache's hits, misses and
store errors; `client` is false when the browser bundle is missing (pages then render but never hydrate).

## 4. Run it locally

```bash
cd ssr && npm run build
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -s http://127.0.0.1:7399/react/ | head -40
```

The local service reads the API of the site you name. Its page cache is written to `EXP_SSR_CACHE_DIR`; point that to
a scratch folder (`EXP_SSR_CACHE_DIR=/tmp/ssr-cache`) so you do not restore old copies from the installation.

## 5. The API answer itself

Most data problems are query problems. Send the query by hand, with the siteaccess header:

```bash
curl -s https://www.example.com/api/graphql -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
  -d '{"query":"{ node(urlAlias: \"recipes\") { name classIdentifier } }"}'
```

An error that names a field (`Cannot query field ...`) means the class does not have it on this installation.

## Common symptoms

| Symptom | Likely cause |
|---|---|
| Every page from PHP, reason `outside prefix` | `EXP_SSR_PATH_PREFIX` does not match the siteaccess prefix |
| Every page from PHP, reason `error` | the API cannot be reached, or `media page head has no stylesheet` (theme fetch) |
| An edit does not show for a minute | page cache: fresh for 60 s; register the webhook ([Caching and purging](caching-and-purging.md)) |
| Old page after a deploy, only in one browser | the service worker of media ([Service worker and page cache](service-worker-and-page-cache.md)) |
| Page renders, menus do not open | the browser bundle did not load (`client: false`, or `<prefix>/_ssr/assets/` not routed to Node) |

## See also

- [Hydration mismatches](hydration-mismatches.md)
- [HTTP headers and end points](http-headers-and-endpoints.md)
- [Configuration reference](configuration-reference.md)
- [Recipes cookbook](recipes.md)
