# The request shield, X-Exp-Self signing and the public read key

> Level: Advanced · [All guides](index.md)

An Exponential site with the `exp_request_shield` extension checks visitors: a pace limit and a browser check.
The SSR service is not a visitor, but it sends many requests from one address. This page explains the two
mechanisms that keep the shield and the API's rate limits from standing between the service and its own site:
the own-request signature `X-Exp-Self`, and a public read key.

## X-Exp-Self: the own-request signature

`ssr/src/selfsign.ts` signs the service's server-side requests with a key only the installation has:

```text
X-Exp-Self: <unix time>.<hex HMAC-SHA256>
HMAC input: "<time>\n<METHOD>\n<host, lower case>\n<path with query>"
key:        var/request-shield/cache/self.key   (64 hexadecimal digits; EXP_SSR_SELF_KEY_FILE names another file)
```

This is the same signature the shield makes itself (`expRequestShield::selfHeader()`). The shield lets a request with
a valid signature through **before its visitor checks**, for two minutes and only for the address that was signed.
The kernel's own rules still apply in full: policies, the session, form tokens. A signature grants no rights; it only
says "this request comes from the installation itself".

Which requests are signed:

| Request | Code |
|---|---|
| Every GraphQL query | `signedFetch()` in `ssr/src/data.ts`, wrapped around the client's `fetch` |
| The media page head (to read the stylesheet links) | `themeAssets()` in `ssr/src/theme.ts`, signer handed in by `server.ts` |
| The `HEAD` checks for video preview images | `resolveVideoThumbs()` in `ssr/src/videothumb.ts` |

```ts
export function ownRequestSignature(url: string, method: string, now = Math.floor(Date.now() / 1000), file = KEY_FILE): string | null
```

No key file (no shield installed) means no header: `ownRequestSignature()` returns `null` and requests go out unsigned.

### Rules

- The service runs as the site's own user, so it can read `self.key`. Never copy the key elsewhere, never put it in an
  environment file, a repository or a container image.
- The browser never sees the key or a signature: `theme.ts` and `videothumb.ts` are also in the browser bundle, which
  is why they take the signer as a parameter instead of importing `selfsign.ts` (that module uses `node:crypto` and
  `node:fs`).
- Clocks matter: the signature carries its time. A node whose clock is minutes off produces rejected signatures; keep
  NTP running.

Test of the signer: `ssr/test/selfsign.test.mjs` (`npm test`).

## The public read key

The API limits anonymous requests per IP address. All of the service's requests come from 127.0.0.1 (or the node's
address), so a busy site can hit that limit. A **public read key** gives the service a limit of its own
(`RateLimitPublicKey` in `graphql.ini`) instead.

A public read key may only read (`graphql:read`), only in the siteaccesses it names, and its owner is a user that only
reads. The kernel makes all of that in one command (a dry run without `--apply`):

```bash
./console exp:graphql:public-key --siteaccess=react                 # what would be made
./console exp:graphql:public-key --siteaccess=react --apply         # make it; the token is shown once
./console exp:graphql:public-key --list
./console exp:graphql:public-key --revoke=expk_4f2a9c1d7e3b --apply
```

`--new` makes a second key although one exists, `--days` sets the lifetime. The general command works too:
`./console exp:graphql:keys --create --public ...` (see the kernel's guide on API keys).

Give the token to the service:

```bash
# /etc/exp-react-ssr/<site user>.env (systemd), or the service environment in vcc or Velocity
EXP_SSR_API_KEY=expk_...
```

`readConfig()` in `ssr/src/lib.ts` reads it; `makeClient()` passes it as `auth: apiKey(config.apiKey)`.

Even though it is called "public", keep the token out of repositories: it identifies your front end and its quota.

### The key and the API answer cache

`apiKey()` of `@exponentialcms/client` sends the key as `Authorization: Bearer expk_...`. `cacheKey()` in
`ssr/src/apicache.ts` never stores an answer to a request with an `Authorization` or `Cookie` header. So with
`EXP_SSR_API_KEY` set, the queries are not taken from the API answer cache (Valkey or in process); they show up as
`bypassed` in `GET /_ssr/health`. The page cache is not affected. Weigh the two: the key raises the API's limit for the
service, the answer cache lowers the number of API requests. On a site with the webhook and Valkey, the answer cache
alone usually keeps the service well below the anonymous limit; check the counters before adding a key.

## See also

- [Security](security.md)
- [GraphQL queries](graphql-queries.md)
- [Configuration reference](configuration-reference.md)
- [Deployment recipes](deployment-recipes.md)
- [Concepts: advanced theory](concepts-advanced-theory.md)
