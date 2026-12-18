# Changelog

## 1.0.2

- Fixed: removing a page or moving it to the trash now purges the page's own URL, its history aliases, translations and
  custom aliases, not only its parent and list pages. The kernel removes a location's aliases before it announces the
  change, so in 1.0.1 a CDN purging by URL (Cloudflare) kept answering the removed page from its cache. The extension
  now listens to the kernel event `content/location/remove` (Exponential 6.0.15), sent while the aliases still exist.
- Fixed: a token file that only root can read is no longer reported as a problem on the status page when the sends
  of web requests are queued and made by a root cron part or timer (`QueueThreshold=1`, or a command driver): the
  page shows "token read by the queue runner" instead. A missing token file is still reported.
- Added: a LiteSpeed driver (`Type=litespeed`) for LiteSpeed Cache on OpenLiteSpeed and LiteSpeed Enterprise. By
  default a publish purges with the `X-LiteSpeed-Purge` header of its own response (tags with the installation's
  prefix, and the changed URLs of the response's host as bare paths, one per line); cron parts, console commands and
  anything a header cannot reach (another host) go over HTTP to the new purge endpoint `exp_proxy_purge/lspurge`
  through the LiteSpeed listener. `Delivery=both` and `Delivery=http` choose otherwise; `UrlMethod=PURGE` sends URLs
  as PURGE requests; `Stale=enabled` purges as stale (grace).
- Added: the purge endpoint `exp_proxy_purge/lspurge`: POST only, a token read from a file of mode 0600 and compared
  in constant time, callers from `[LiteSpeedSettings] PurgeAllowedAddresses[]` only (loopback by default), never
  cached, the token never logged.
- Added: `./console ext:exp_proxy_purge:litespeed`: state, `--kill` and `--revive` (the kill switch: every answer
  no-cache at once and everything purged), `--check` (the cross-user check), `--purge-all`, and `--config=ols|lsws|htaccess`
  (the server configuration the installers write; `--disable` for the one-step disable).
- Added: the cross-user check in the cron part: the site's pages are fetched twice without cookies; a page holding a
  signed-in marker (`/user/logout` by default) switches the kill switch on and logs an ALERT.
- Added: LiteSpeed on the status page: kernel headers, signed-in mode, tag prefix, kill switch, and buttons to purge
  everything, tags or URLs and to switch the kill switch.
- Added: `[GeneralSettings] AlertAfterFailures` (5): after that many failed sends in a row of one driver the log gets
  an ALERT line and the status page a warning; the purges stay queued and are retried, publishing never waits.
- Updated: the drivers of a CDN (Cloudflare) are always sent after the caches next to the site, so a CDN never
  fetches a page again from a cache that still holds the old one.
- Verified against OpenLiteSpeed 1.9.6 with the kernel's LiteSpeed headers (Exponential 6.0.15): purge by header on a
  publish redirect, purge from the cron part through the endpoint, wrong token 403, GET 405, PURGE from an untrusted
  address 405, kill switch, for LSAPI PHP and a proxied backend.

## 1.0.1

- Fixed: the Varnish driver's `TagMode=ban` sent a ban expression with spaces in it (`(^|[ ,])…([ ,]|$)`).
  Varnish ends a ban argument at the first space, quoting does not help, so every tag ban failed with "Regex compile
  error" (seen on Varnish 7.7). The separators are now written `[[:space:],]`, which matches the same tags separated
  by spaces or commas, and the expression holds no space. Verified against Varnish 7.7: the 1.0.0 expression is
  refused, the 1.0.1 expression bans exactly the objects carrying the tag.
- Updated: the VCL example in `doc/USAGE.md` refuses ban headers with a space, reports ban errors with
  `std.ban_error()`, and points to the complete reference VCL Exponential ships in `share/varnish/default.vcl`.
- Added: regression tests: the generated ban headers hold no space, and the tag expression matches tags separated by
  a space, a comma, a comma and a space, or a tab, as whole words only.

## 1.0.0

- Added: purges for reverse proxies and CDNs on every content change, from the kernel's `content/cache` and
  `content/cache/all` events, with the kernel's own purge tags and tag header and the URLs of the changed nodes
  (their current alias and, after a rename or move, the old one).
- Added: drivers for Varnish (xkey PURGE, BAN, URL PURGE, several servers, auth header), nginx (cache purge module,
  refresh request, local command for a microcache), generic HTTP (method and URL template) and Cloudflare (URLs, tags
  and prefixes where the plan allows, token from a 0600 file).
- Added: one de-duplicated batch per request sent at its end; a queue and the cron part `exp_proxy_purge` for large
  batches, failed sends and local commands; timeouts, retries and a log.
- Added: console commands `ext:exp_proxy_purge:purge`, `:test`, `:status` and `:queue`, with `--dry-run`.
- Added: the admin status page `exp_proxy_purge/status` (read only) and the policy function `exp_proxy_purge/status`.
