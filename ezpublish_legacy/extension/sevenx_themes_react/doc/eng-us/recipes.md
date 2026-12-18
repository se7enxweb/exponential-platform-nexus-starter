# Recipes

> Level: Intermediate · [All guides](index.md)

Short, tested answers to everyday tasks on a react_media site. Commands run in the installation's root as the site's
system user, unless they say otherwise; the service is assumed on `127.0.0.1:7390` with the prefix `/react`.

## 1. Which design rendered this page?

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp-render'
# react-ssr = React, php-fallback = PHP media
```

## 2. Why did React decline a page?

Ask the service directly; the reason is in a header and in its log:

```bash
curl -sI http://127.0.0.1:7390/react/recipes | grep -i '^x-exp-ssr'
# X-Exp-SSR: pass
# X-Exp-SSR-Reason: switched off: ng_video
```

## 3. See the PHP page on the same address

```bash
curl -s -H 'X-Exp-SSR: off' https://www.example.com/react/recipes | head
```

## 4. Compare one page with media

```bash
./console exp:react:parity --url=https://www.example.com/react/recipes --ssr=http://127.0.0.1:7390
# ... body 98.43% (.../... tokens)  head ...%  PASS|FAIL, then "only in media:" lines
```

Add `--json` for a machine-readable report, `--min=99` for a stricter floor, `--show=30` for more differences.

## 5. Read the health counters

```bash
curl -s http://127.0.0.1:7390/_ssr/health
```

`rendered`, `passed`, `errors`, `cached` (pages), and `apiCache` with `hits`, `misses`, `bypassed`, `stored`,
`storeErrors`; `webhook: true` when the webhook secret is set.

## 6. Purge one content object everywhere

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'
# {"purged":3,"answers":7}
```

`{}` purges everything. Pages are marked out of date and rendered again by the warm-up; the old copy is served until then.

## 7. Register the kernel's webhook

```bash
./console exp:graphql:webhooks --add=react_ssr --url=http://127.0.0.1:7390/_ssr/webhook \
    --events=publish,update,trash,delete,move,hide,reveal,clear,layout.publish --apply
# put the secret shown into EXP_SSR_WEBHOOK_SECRET, restart the service, then:
./console exp:graphql:webhooks --test=react_ssr --apply    # must answer 204
```

## 8. Switch a page type off without a restart

Remove the class from `enabledTypes` in `extension/sevenx_themes_react/ssr/site.config.json`. The service reads the
file again when it changes. Pages already cached as React go to PHP once they are rendered again; purge to hurry it:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'
```

## 9. Hold one address back for PHP

```json
"holdAliases": {
  "video": "its manual collection shows all items until the kernel keeps the stored limit",
  "recipes/old-landing-page": "a banner block differs; see the parity report"
}
```

The key is the URL alias without the prefix; the reason appears as `X-Exp-SSR-Reason: held back: <reason>`.

## 10. Switch the site map on (or off)

```json
"enabledModules": ["content/view/sitemap", "content/view/tagcloud"]
```

A module page left out goes to PHP at once, even from the cache. The tag cloud needs the kernel's `tagCloud` field.

## 11. Rewrite site.config.json after a menu change

```bash
./console exp:react:config --siteaccess=react --dry-run   # print it
./console exp:react:config --siteaccess=react             # write it; enabledTypes, enabledModules, holdAliases are kept
```

The service reads the new file on its next render; menus already in cached pages change when those are rendered again.

## 12. Make a public read key for the service

```bash
./console exp:graphql:public-key --siteaccess=react --apply
# put the expk_... token into EXP_SSR_API_KEY and restart the service
```

See [Request shield and signing](request-shield-and-signing.md) for the effect on the API answer cache.

## 13. Rebuild and restart

```bash
cd extension/sevenx_themes_react/ssr
npm run deps && npm run typecheck && npm test && npm run build
vcc node restart <site>                    # or: systemctl restart exp-react-ssr@<site user>
curl -s http://127.0.0.1:7390/_ssr/health
```

## 14. Restore the prebuilt service after an update

```bash
./console exp:upgrade --stages=scripts     # check
./console exp:upgrade --apply              # puts ssr/dist back from the release bundle (checked against ssr/bundle.sha256)
```

## 15. Run the service by hand for development

```bash
cd extension/sevenx_themes_react/ssr
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -sI http://127.0.0.1:7399/react/
```

## 16. Follow the service's log

```bash
tail -f /var/log/exp-react-ssr/example.log | grep -v '"status":200'
```

One JSON line per request (`rid`, `path`, `status`, `ms`, `cache` or `pass`), plus `warm`, `purge`, `webhook` and
`render-failed` events.

## 17. Switch a siteaccess back to media

Set `SiteDesign=media` in the siteaccess, clear the INI and template caches, stop routing the prefix to Node.
Details: [Switch and compare](switch-and-compare.md).

## See also

- [FAQ](faq.md)
- [Configuration reference](configuration-reference.md)
- [HTTP headers and endpoints](http-headers-and-endpoints.md)
- [Debugging SSR](debugging-ssr.md)
- [Caching and purging](caching-and-purging.md)
