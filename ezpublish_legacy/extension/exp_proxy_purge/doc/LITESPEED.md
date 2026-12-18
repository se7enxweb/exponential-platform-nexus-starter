# LiteSpeed Cache with exp_proxy_purge

For sites served by OpenLiteSpeed or LiteSpeed Enterprise with LSCache in front. The kernel (Exponential 6.0.15,
`httpcache.ini [LiteSpeedSettings]`) marks every answer with LSCache's own headers (`X-LiteSpeed-Cache-Control`,
`X-LiteSpeed-Tag`); this extension purges what a publish changed with `X-LiteSpeed-Purge`. The full guide is in the
kernel's documentation: `doc/eng-us/guides/litespeed/README.md` (German: `doc/ger-de/anleitungen/litespeed/README.md`).
Header names: https://docs.litespeedtech.com/lscache/devguide/controls/.

## Settings

```ini
# settings/override/exp_proxy_purge.ini.append.php
[GeneralSettings]
Enabled=enabled
Drivers[]
Drivers[]=litespeed
SiteUrls[]
SiteUrls[]=https://www.example.com
# failed sends in a row before an ALERT (log and status page)
AlertAfterFailures=5

[Driver_litespeed]
Type=litespeed
# header (default): the publish's own answer carries the purge; cron parts, the console and other hosts go over
# HTTP automatically.  both: header and HTTP.  http: HTTP only.
Delivery=header
# the LiteSpeed listener HTTP purges go through, with each site's Host
Servers[]
Servers[]=http://127.0.0.1:80
PurgePath=/exp_proxy_purge/lspurge
# a 0600 file holding a random token, never the token itself
TokenFile=/etc/exponential/litespeed-purge.token
# endpoint, or PURGE (the server must trust the sender: accessControl allow ALL, 127.0.0.1T)
UrlMethod=endpoint
UrlPurges=enabled
# stale purges: the old copy is served while the page renders again
Stale=disabled
TagPrefix=inherit

[LiteSpeedSettings]
# who may call the purge endpoint (the token is checked too)
PurgeAllowedAddresses[]
PurgeAllowedAddresses[]=127.0.0.1
PurgeAllowedAddresses[]=::1
# the cross-user check of the cron part
Check=enabled
CheckUrls[]
CheckMarkers[]
CheckMarkers[]=/user/logout
```

Create the token: `openssl rand -hex 32 > /etc/exponential/litespeed-purge.token`, then `chown <php user>` and
`chmod 600`. The driver refuses a file others can read; the token never appears in a log line or on the status page.

How the purge is written: tags bare and comma-separated with the installation's prefix (`e1a2b3c_l2,e1a2b3c_pl2`), one
bare path per line for URLs (`/news/a?x=1`; OpenLiteSpeed ignores `url=`), `stale,` in front with `Stale=enabled`.
"Everything" is the prefixed `ez-all`; only the kill switch and "Purge everything" send `*`. A CDN driver
(`cloudflare`) is always sent after LiteSpeed.

## Console

| Command | What it does |
|---|---|
| `ext:exp_proxy_purge:litespeed` | the state: kernel headers, signed-in mode, lifetimes, tag prefix, kill switch, drivers |
| `ext:exp_proxy_purge:litespeed --kill="reason"` | kill switch on: everything purged (`*`), every answer `no-cache` from now on |
| `ext:exp_proxy_purge:litespeed --revive` | kill switch off |
| `ext:exp_proxy_purge:litespeed --check [--dry-run]` | the cross-user check now (throws the kill switch on failure unless `--dry-run`) |
| `ext:exp_proxy_purge:litespeed --purge-all [--dry-run]` | everything LSCache holds for the vhost |
| `ext:exp_proxy_purge:litespeed --config=ols\|lsws\|htaccess [--disable] [--purge-from=127.0.0.1,10.0.0.5]` | the server configuration to write; `--disable` the same with caching off |
| `ext:exp_proxy_purge:purge --tag=l2 --driver=litespeed` | purge tags (or `--url=`, `--node=`) by hand |

## Status page

Setup > `exp_proxy_purge/status`, section **LiteSpeed Cache**: the kernel's headers (or "off: kill switch" with the
reason), the signed-in mode, the tag prefix, the cross-user check, and the buttons **Purge everything**, **Purge tags**,
**Purge URLs** (a comma-separated list in the field) and **Kill switch: stop caching now** / **Kill switch off**. An
**Alert** section appears when a driver's sends failed `AlertAfterFailures` times in a row.

## Taking LiteSpeed caching off one virtual host

1. `./console ext:exp_proxy_purge:litespeed --config=ols --disable` (or `--config=lsws --disable`), write it into the
   virtual host, reload the server gracefully.
2. `httpcache.ini [LiteSpeedSettings] Enabled=disabled`, then `php bin/php/ezcache.php --clear-tag=ini`.

## Rollback

The kill switch is the immediate rollback: one command or one button, every runtime, no server reload. For good:
the two steps above, then remove `litespeed` from `Drivers[]`. Nothing else of the extension changes; the other drivers
keep working.

## Prefer the virtual host to .htaccess

`--config=htaccess` prints only `CacheLookup on` for servers whose virtual host you cannot change. LiteSpeed reads
and applies `.htaccess` per directory on every request, which is heavy load in production and hard to administer;
write the virtual host configuration whenever you can, and never add an `E=cache-control` rule there.
