# Installing exp_proxy_purge

## Requirements

- Exponential 6.x (older legacy installs: see "Older installs" in the README)
- PHP 7.4 to 8.6 with the curl and json extensions

## Steps

1. Install the package:

   ```bash
   composer require se7enxweb/exp_proxy_purge
   ```

   Without Composer, put the extension in `extension/exp_proxy_purge`.

2. Activate it in `settings/override/site.ini.append.php`:

   ```ini
   [ExtensionSettings]
   ActiveExtensions[]=exp_proxy_purge
   ```

3. Regenerate the autoloads and clear the caches:

   ```bash
   php bin/php/ezpgenerateautoloads.php -e
   php bin/php/ezcache.php --clear-all
   ```

   Reload PHP-FPM (and restart any persistent PHP worker) so the web requests see the new classes.

4. Configure it in `settings/override/exp_proxy_purge.ini.append.php` (see doc/USAGE.md), then check:

   ```bash
   ./console ext:exp_proxy_purge:test --dry-run
   ./console ext:exp_proxy_purge:test
   ```

5. Run the cron part every minute or two (it sends the queue: large batches, failed sends, local commands):

   ```bash
   php runcronjobs.php exp_proxy_purge
   ```

   A systemd timer or a crontab line that runs this as the user allowed to run your purge commands is enough.

6. Give editors who should see the status page the policy `exp_proxy_purge/status` (administrators have it).

## Secrets

Put the Cloudflare API token, or the value of an auth header, in a file only its owner can read, outside the web
root, and name the file in the INI:

```bash
install -m 600 -o <php user> /dev/null /etc/exponential/cloudflare-purge.token
editor /etc/exponential/cloudflare-purge.token
```

A file readable by anyone else is refused (the status page and `test` say why).

## LiteSpeed

On OpenLiteSpeed or LiteSpeed Enterprise, add a `[Driver_litespeed]`, create its token file (0600), print the server
configuration with `./console ext:exp_proxy_purge:litespeed --config=ols` (or `lsws`) and put it in the virtual host,
and set the kernel's `httpcache.ini [LiteSpeedSettings] Enabled=auto`. Step by step: [LITESPEED.md](LITESPEED.md).

## Removing

Remove the `ActiveExtensions[]` line, your `exp_proxy_purge.ini.append.php` override and the folder
`var/<site>/exp_proxy_purge` (queue and status), then clear the caches.
