# Deployment recipes

> Level: Intermediate · [All guides](index.md)

The SSR service is one Node.js file (`ssr/dist/server.js`) plus the browser bundle (`ssr/dist/client/`). It needs
Node.js 22 or later and no `node_modules`: `vite.server.config.ts` bundles React and the SDK into the build
(`ssr.noExternal: true`). This page collects ready recipes for the ways to run it; the reference is
[Installing and deploying](install-and-deploy.md).

## Build once, copy everywhere

```bash
cd extension/sevenx_themes_react/ssr
npm run deps && npm run typecheck && npm test && npm run build
ls dist/server.js dist/client/.vite/manifest.json
```

Or let the upgrade step fetch the prebuilt bundle of the installed release (checked against `ssr/bundle.sha256`):
`./console exp:upgrade --apply` (xne runs it). It never replaces a build of your own.

After a menu change or a new installation, write the site settings the service reads:

```bash
./console exp:react:config --siteaccess=react --dry-run   # look first
./console exp:react:config --siteaccess=react
```

`site.config.json` is read again when it changes; a new `dist/` needs a restart.

## Recipe 1: vcc (Plesk with Velocity)

```bash
vcc node enable <site> --prefix=/react/ --siteaccess=react --port=7390 \
    --entry=<site>/extension/sevenx_themes_react/ssr/dist/server.js
vcc node restart <site>        # after each new build
```

vcc writes the systemd unit, routes the prefix through Plesk's nginx with the PHP fallback, and restarts the service
when its health check fails.

## Recipe 2: Velocity's node module

```bash
./console exp:velocity mod enable node
```

Then set the host's `node` option (upstream `127.0.0.1:7390`, prefix, timeout) in its site file. Velocity sends the
prefix's `GET` and `HEAD` to Node and serves PHP for a pass, an error or a refused connection.

## Recipe 3: systemd and nginx

```bash
cp ssr/systemd/exp-react-ssr@.service /etc/systemd/system/
mkdir -p /etc/exp-react-ssr /var/log/exp-react-ssr
cp ssr/systemd/example.env /etc/exp-react-ssr/<site user>.env    # edit: EXP_SSR_ENTRY, EXP_SSR_SITE_URL, ...
chown <site user> /var/log/exp-react-ssr
systemctl daemon-reload
systemctl enable --now exp-react-ssr@<site user>
curl -s http://127.0.0.1:7390/_ssr/health
```

The nginx `location` with the `@php` fallback is in `ssr/systemd/README.md`. Deploy a new build with
`systemctl restart exp-react-ssr@<site user>`.

## Recipe 4: a container (example, not shipped)

No Dockerfile ships with the extension. Because the build needs no `node_modules`, a container is small. Example for
your own setup:

```dockerfile
FROM node:24-alpine
WORKDIR /srv/ssr
COPY ssr/dist/ ./dist/
COPY ssr/site.config.json ./site.config.json
ENV EXP_SSR_LISTEN=0.0.0.0:7390 EXP_SSR_ALLOW_PUBLIC=1 \
    EXP_SSR_SITE_CONFIG=/srv/ssr/site.config.json EXP_SSR_CACHE_DIR=/var/cache/react-ssr
USER node
EXPOSE 7390
CMD ["node", "dist/server.js"]
```

Notes for containers:

- Inside a container, the service must listen on the container's interface, so `EXP_SSR_ALLOW_PUBLIC=1` is needed.
  Publish the port only on the host's loopback or a private network (`-p 127.0.0.1:7390:7390`), never publicly.
- Set `EXP_SSR_SITE_URL` and, if the API is reached another way, `EXP_SSR_API_URL`.
- `EXP_SSR_CACHE_DIR` defaults to a path inside the installation; set it to a writable volume.
- Without the request shield's key file the service sends no `X-Exp-Self` header; mount the key read-only and set
  `EXP_SSR_SELF_KEY_FILE` if your installation uses the shield.

## Several web nodes

Each node runs its own service with its own page cache. Share the API answers through Valkey
(`EXP_SSR_VALKEY_URL`, one `EXP_SSR_VALKEY_PREFIX` per site), and register one webhook end point per node, or purge the
others from the first ([Caching and purging](caching-and-purging.md)).

## After every deploy

```bash
curl -s http://127.0.0.1:7390/_ssr/health            # version, client: true, counters
curl -sI https://www.example.com/react/ | grep -i '^x-exp'
./console exp:react:parity --url=https://www.example.com/react/ --min=96
```

## See also

- [Installing and deploying](install-and-deploy.md)
- [CI recipes](ci-recipes.md)
- [Configuration reference](configuration-reference.md)
- [Security](security.md)
- [Debugging SSR](debugging-ssr.md)
