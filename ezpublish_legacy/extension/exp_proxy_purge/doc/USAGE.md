# Using exp_proxy_purge

## How a purge happens

1. An editor publishes (or moves, hides, removes) content. The kernel's content cache manager computes the nodes
   whose pages changed (Smart View Cache Clear) and announces them: `content/cache` with the node and object lists,
   or `content/cache/all` when the change is too large to list.
2. `expProxyPurge::onContentCache()` turns that into a batch:
   - the tags the kernel's HTTP cache purges for the change (`ezpHttpCacheListener::purgeNodes()`): `l<node>`,
     `pl<node>`, `rl<node>` per node, `c<object>`, `r<object>` per object, and `dq`; or `ez-all` when
     `ChangePurges` (default: the kernel's `ContentChangePurges`) is `all`;
   - the public URL of every node in the list (`url_alias` without `PathPrefix`, on each `SiteUrls[]` base), and
     its other aliases (`HistoryUrlsPerNode`): the URL it had before a rename or move, translations, custom aliases.
3. Every batch of the request is merged (each tag and URL once) and sent when the request ends, through each driver
   of `Drivers[]`. A batch larger than `QueueThreshold`, a failed send (`QueueFailures`) and the `command` mode of
   the nginx driver go to the queue in `var/<site>/exp_proxy_purge/queue/`, which the cron part sends.
4. Each request is written to `var/log/exp_proxy_purge.log`; the last sends are on the status page.

Scripts (cron parts, imports) do not attach the site.ini `[Event]` listeners. A script that publishes and should
purge calls `expProxyPurge::registerListeners();` after `$script->initialize()`.

## Tags must match

A tag purge only works when the cached page carries the same tags. The kernel adds them in the header that
`httpcache.ini [HttpCacheSettings] TagHeader` names (`xkey`, `Surrogate-Key`, `Cache-Tag`), on pages its HTTP cache
stores. This extension reads that same setting (`[GeneralSettings] TagHeader=inherit`), and the status page and
`test` warn when a tag driver is configured but no tag header is sent.

## Varnish

```ini
[Driver_varnish]
Type=varnish
Servers[]
Servers[]=http://10.0.0.11:6081
Servers[]=http://10.0.0.12:6081
TagMode=xkey
AuthHeaderName=X-Purge-Token
AuthHeaderValueFile=/etc/exponential/varnish-purge.token
```

VCL for `TagMode=xkey` (xkey vmod; the kernel's `TagHeader=xkey`) and URL purges:

```vcl
vcl 4.1;
import xkey;
import std;

acl purgers { "127.0.0.1"; "10.0.0.0"/24; }

sub vcl_recv {
    if (req.method == "PURGE") {
        if (!client.ip ~ purgers || req.http.X-Purge-Token != "change-me") {
            return (synth(403, "Forbidden"));
        }
        if (req.http.xkey-purge) {
            set req.http.n-gone = xkey.purge(req.http.xkey-purge);
            return (synth(200, "Purged " + req.http.n-gone));
        }
        return (purge);
    }
    if (req.method == "BAN") {
        if (!client.ip ~ purgers) { return (synth(403, "Forbidden")); }
        # A ban argument ends at the first space: the expressions must hold none.
        if (req.http.X-Ban-Tags ~ "\s" || req.http.X-Ban-Url ~ "\s" || req.http.X-Ban-Host ~ "\s") {
            return (synth(400, "Space in a ban header"));
        }
        if (req.http.X-Ban-Tags && req.http.X-Ban-Header ~ "^(?i)(xkey|Surrogate-Key|Cache-Tag)$") {
            if (!std.ban("obj.http." + req.http.X-Ban-Header + " ~ " + req.http.X-Ban-Tags)) {
                return (synth(400, std.ban_error()));
            }
            return (synth(200, "Banned tags"));
        }
        if (req.http.X-Ban-Url && req.http.X-Ban-Host) {
            if (!std.ban("obj.http.x-url ~ " + req.http.X-Ban-Url + " && obj.http.x-host == " + req.http.X-Ban-Host)) {
                return (synth(400, std.ban_error()));
            }
            return (synth(200, "Banned URLs"));
        }
        return (synth(400, "Nothing to ban"));
    }
}

sub vcl_backend_response {
    # for bans by URL (lurker friendly)
    set beresp.http.x-url = bereq.url;
    set beresp.http.x-host = bereq.http.host;
}

sub vcl_deliver {
    # internal: never show the purge tags and the ban helpers to visitors
    unset resp.http.xkey;
    unset resp.http.x-url;
    unset resp.http.x-host;
}
```

`TagMode=ban` needs no vmod: it sends one BAN with a regular expression that matches any of the tags as a whole
word in the tag header, separated by spaces or commas. The expression holds no space (the separators are written
`[[:space:],]`), because Varnish ends a ban argument at the first space and quoting does not help; before 1.0.1 the
driver sent `[ ,]` and Varnish 7.7 refused every tag ban with "Regex compile error".

The VCL above is a short example. Exponential ships a complete, tested reference VCL for every mode of this driver
(xkey, ban, URL purges and prefix bans, with an ACL and an optional token): `share/varnish/default.vcl` in the
Exponential distribution (<https://github.com/se7enxweb/exponential/blob/main/share/varnish/default.vcl>). Start
from that file. It also accepts the `[ ,]` patterns of 1.0.0 and rewrites them, so an older driver keeps working
against it.

## nginx

nginx keys its cache by URL, so this driver purges the changed URLs (tags are ignored).

**`Mode=purge`** with the cache purge module (`ngx_cache_purge`). A separate purge location, allowed for the
purging host only:

```nginx
location ~ /purge(/.*) {
    allow 127.0.0.1;
    deny all;
    proxy_cache_purge microcache "$scheme://$host$1$is_args$args";
}
```

```ini
[Driver_nginx]
Type=nginx
Mode=purge
Servers[]=http://127.0.0.1
PurgeMethod=GET
PurgeLocation=/purge
```

The key in `proxy_cache_purge` must be the same expression as the site's `proxy_cache_key`, or nothing matches.

**`Mode=refresh`** for stock nginx: a GET for the page with a header nginx bypasses the cache on; the fresh answer
replaces the stored copy.

```nginx
geo $exp_refresh_allowed { default 0; 127.0.0.1 1; }
map "$exp_refresh_allowed:$http_x_exp_refresh" $exp_refresh { default 0; "1:1" 1; }
proxy_cache_bypass $exp_refresh;
```

**`Mode=command`** for a microcache managed by a tool on the same server (its files belong to root, or the tool
also purges other layers):

```ini
[Driver_microcache]
Type=nginx
Mode=command
Command=/usr/local/sbin/my-cache-tool purge {host} {path}
AllCommand=/usr/local/sbin/my-cache-tool purge {host}
```

Commands never run inside a web request: the batch is queued and the cron part (run as the user allowed to run
the tool) sends it, so add the cron part to a timer that runs every minute. `{host}`, `{path}` and `{url}` are
shell-quoted.

### The microcache case

A microcache keeps pages for seconds to minutes and often serves an expired copy while it fetches a new one in
the background (`proxy_cache_use_stale updating`, `proxy_cache_background_update on`). Without a purge, the first
visitor after a publish gets the old page, and when two publishes come close together, the copy refreshed in the
background between them can be served after the second one: a page two publishes old. A purge removes the copy,
so the next visitor gets the new page and nothing stale is left to serve. Purge with `Mode=purge`, `Mode=command`
or `Mode=refresh`; with `refresh` the purge request itself renders and stores the new page.

## Generic HTTP

```ini
[Driver_hook]
Type=http
Method=POST
UrlTemplate=https://purge.example.com/api/purge
Each=batch
Body=json
AuthHeaderName=Authorization
AuthHeaderValueFile=/etc/exponential/purge-hook.secret
```

`Body=json` sends `{"all":false,"tags":["l2","pl2"],"urls":["https://..."],"prefixes":[]}`. `Each=tag` and
`Each=url` send one request per tag or URL with `{tag}`, `{url}`, `{host}`, `{path}` in `UrlTemplate`. For a
Fastly-style API: `Each=tag`, `Method=POST`, `UrlTemplate=https://api.fastly.com/service/<id>/purge/{tag}`,
`Body=none`, `AuthHeaderName=Fastly-Key` (the kernel's `TagHeader=Surrogate-Key`).

## Cloudflare

```ini
[Driver_cdn]
Type=cloudflare
ZoneId=0123456789abcdef0123456789abcdef
TokenFile=/etc/exponential/cloudflare-purge.token
TagPurge=disabled
PrefixPurge=disabled
PurgeEverything=disabled
```

- The token needs the permission "Zone, Cache Purge" for the zone; keep it in a 0600 file, never in an INI file.
- `TagPurge=disabled` (the default) purges the changed URLs ("files"), which every plan can do. Purge by cache tag
  was an Enterprise feature for a long time; if your plan has it, set `TagPurge=enabled` and the kernel's
  `TagHeader=Cache-Tag`, and the tags of a change are purged as well.
- "Everything" (a large change, `content/cache/all`) purges the zone only with `PurgeEverything=enabled` (it also
  empties the cache of the zone's other hosts); with `PrefixPurge=enabled` it purges the `SiteUrls[]` prefixes
  instead; otherwise only the URLs are purged and the rest expires.
- At most 30 items go in one API call.
- Try it with `./console ext:exp_proxy_purge:test --driver=cdn --dry-run` first: it shows the calls, token hidden.

## LiteSpeed

```ini
[Driver_litespeed]
Type=litespeed
Delivery=header
Servers[]
Servers[]=http://127.0.0.1:80
TokenFile=/etc/exponential/litespeed-purge.token
```

- A publish in a web request puts `X-LiteSpeed-Purge` on its own answer (the tags with the installation's prefix,
  one bare path per URL of that answer's host); LiteSpeed applies it and removes it. Cron parts, the console, imports
  and URLs of other hosts go over HTTP to the purge endpoint `exp_proxy_purge/lspurge` through `Servers[]`, with the
  token of `TokenFile` (0600).
- The kernel must send the matching headers: `httpcache.ini [LiteSpeedSettings] Enabled=auto` (LSAPI) or `enabled`
  (PHP-FPM or Velocity behind LiteSpeed), and `[HttpCacheSettings] TagHeader=X-LiteSpeed-Tag`.
- Kill switch, cross-user check, status page buttons and the server configuration: [LITESPEED.md](LITESPEED.md).

## Console

| Command | What it does |
|---|---|
| `ext:exp_proxy_purge:purge --node=ID[,ID]` | the tags and URLs a change of the nodes purges |
| `ext:exp_proxy_purge:purge --object=ID --tag=l2,pl2 --url=... --prefix=... --all` | the given items |
| `ext:exp_proxy_purge:purge ... --driver=name --dry-run --queue` | one driver, show only, or queue |
| `ext:exp_proxy_purge:test [--driver=name] [--dry-run]` | settings check and a harmless probe per driver |
| `ext:exp_proxy_purge:status` | settings, driver checks, queue, last sends |
| `ext:exp_proxy_purge:queue [--dry-run]` | send the queue now (what the cron part does) |
| `ext:exp_proxy_purge:litespeed [--kill=... --revive --check --purge-all --config=ols\|lsws\|htaccess]` | LiteSpeed: state, kill switch, cross-user check, purge everything, server configuration ([LITESPEED.md](LITESPEED.md)) |

## A driver of your own

Extend `expProxyPurgeDriver`, implement `requests( expProxyPurgeBatch $batch )` (or `send()` when it does not speak
HTTP) and `check()`, and register it:

```ini
[DriverSettings]
Types[fastly]=myFastlyPurgeDriver
```

## Pitfalls

- Purge tags only match pages that carry them: the kernel adds the tag header only when its HTTP cache is enabled
  and `TagHeader` is set. Use URL purges otherwise.
- `SiteUrls[]` and `PathPrefix` must describe the public site, or URL purges name URLs nobody visits.
- A rename changes the URL alias when the URL pattern uses the title: the page is cached under the old URL. The
  old alias is purged too (`HistoryUrlsPerNode`); keep it above 0.
- A proxy keyed on more than the URL (the encoding, a device class, a time bucket) needs a purge per key variant;
  a purge that matches by URL prefix or by tag avoids that.
- Browser caches cannot be purged: keep the public `max-age` short and let the proxy hold pages longer
  (`s-maxage`).
- Scripts that publish must call `expProxyPurge::registerListeners()`.
