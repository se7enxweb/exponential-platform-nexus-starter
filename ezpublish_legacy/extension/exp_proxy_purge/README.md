# Exponential Proxy Purge

When an editor publishes, moves, hides or removes content, the pages that show it change. Exponential clears its
own caches at once, but a reverse proxy (Varnish, LiteSpeed, nginx) or a CDN (Cloudflare) in front of the site keeps serving
the copy it stored until that copy expires. Visitors see the old article, an old menu or a removed page for minutes,
and with a "serve stale while refreshing" policy sometimes a page two publishes old.

`exp_proxy_purge` tells those caches what changed, the moment it changes:

- It listens to the kernel's own cache events (`content/cache`, `content/cache/all`), the same ones the kernel's
  HTTP cache purges its pages on, so it purges exactly what Smart View Cache Clear cleared.
- It purges with the kernel's purge tags (`l<node>`, `pl<node>`, `c<object>`, `ez-all` ...) and reads the tag
  header name from `httpcache.ini`, so the tags it sends are the tags the pages were served with. URL-only caches
  get the URLs of the changed nodes.
- Drivers, configured in INI: **Varnish** (xkey PURGE or BAN, several servers, an auth header), **nginx**
  (`proxy_cache_purge`, a refresh request for stock nginx, or a local command for a microcache), **generic HTTP**
  (method and URL template) and **Cloudflare** (URLs, or tags and prefixes on plans that offer them; the API token is
  read from a 0600 file).
- Everything of one request is collected, de-duplicated and sent once at its end; a large batch, a failed send and a
  local command go to a queue the cron part `exp_proxy_purge` sends. Timeouts, retries and a log.
- Console: `ext:exp_proxy_purge:purge` (by node, object, tag, URL, prefix or everything), `:test` (check and probe
  every driver), `:status`, `:queue`, all with `--dry-run`. Admin: `exp_proxy_purge/status` (read only).

## The kernel part first

Exponential 6.x has a role-aware HTTP cache of its own (`settings/httpcache.ini`). It tags every page it stores,
purges its own copies on publish (`ContentChangePurges=all|tags`) and can send the tags in a response header for a
proxy (`TagHeader=xkey|Surrogate-Key|Cache-Tag`). It sends nothing to a proxy. This extension is that missing part:
enable the kernel's cache and its `TagHeader` first, then add the drivers here. Without the kernel's cache, the
URL-based drivers (nginx, Cloudflare URL purge, Varnish URL purge) still work.

## Install

```bash
composer require se7enxweb/exp_proxy_purge
```

Add `ActiveExtensions[]=exp_proxy_purge` to `settings/override/site.ini.append.php`, then regenerate the autoloads
and clear the caches (`php bin/php/ezpgenerateautoloads.php -e`, `php bin/php/ezcache.php --clear-all`). Details:
[doc/INSTALL.md](doc/INSTALL.md).

## Configure

In `settings/override/exp_proxy_purge.ini.append.php`:

```ini
[GeneralSettings]
Enabled=enabled
Drivers[]
Drivers[]=varnish
SiteUrls[]
SiteUrls[]=https://www.example.com
PathPrefix=home

[Driver_varnish]
Type=varnish
Servers[]
Servers[]=http://127.0.0.1:6081
TagMode=xkey
```

Every setting is described in [settings/exp_proxy_purge.ini.append.php](settings/exp_proxy_purge.ini.append.php);
the Varnish VCL, the nginx configurations and the Cloudflare setup are in [doc/USAGE.md](doc/USAGE.md).

## Use

```bash
./console ext:exp_proxy_purge:test --dry-run        # every request each driver would send
./console ext:exp_proxy_purge:test                  # check settings and send a harmless probe
./console ext:exp_proxy_purge:purge --node=2        # purge a node's pages as a publish would
./console ext:exp_proxy_purge:purge --url=https://www.example.com/news --dry-run
./console ext:exp_proxy_purge:status
php runcronjobs.php exp_proxy_purge                 # send the queue (every minute or two)
```

The admin page `/exp_proxy_purge/status` shows the drivers and their checks, the queue, the last sends and the log.

## Compatibility

| Exponential | PHP |
|---|---|
| Exponential 6.x | PHP 7.4 - 8.6 |

Older installs (4.7, 5.4 legacy): the `content/cache` event exists since 4.5, so the listeners work there too.
`ezpHttpCacheContract` does not: set `[GeneralSettings] TagHeader` to the header your proxy setup adds, or use
URL purges. Run the commands with `php extension/exp_proxy_purge/bin/php/<name>.php`.

## License

GNU General Public License v2.0 or (at your option) any later version. See [LICENSE](LICENSE).
