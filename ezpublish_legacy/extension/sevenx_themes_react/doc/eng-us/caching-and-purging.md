# Caching and purging in the SSR service

The SSR service of react_media keeps two caches, and drops entries from both by the cache tags of the Exponential
API. A publish in the administration reaches them through a webhook of the kernel.

## The two caches

| Cache | Holds | Fresh for | Where |
|---|---|---|---|
| Page cache | a rendered page per address, with the cache tags of everything it showed | 60 s (`EXP_SSR_CACHE_TTL`), then the old copy is served while one render refreshes it | the service process |
| API answer cache | the answer of one GraphQL query (query + variables + siteaccess), with its cache tags (`X-Exponential-Cache-Tags`) | `EXP_SSR_API_CACHE_TTL` seconds: 3600 when the webhook is set up, else 60 | Valkey/Redis when `EXP_SSR_VALKEY_URL` is set, else the service process |

A page needs two to four queries. Most of them (the menus, the site information, the footer links, the shared
header and footer layout) are the same for every page, so with the answer cache a page that is not in the page cache
is rendered from answers other pages already fetched, and only its own node and layout go to the API.

Only anonymous, successful, read-only answers are kept: a mutation, an answer with errors, a request that signs in
or uploads files always goes to the API. When Valkey cannot be reached, the cache answers "not cached" within half a second
and the page is rendered from the API; a Valkey outage never fails a page.

With Valkey the answer cache is shared by every service that uses the same address and key prefix, on every node:
an answer fetched on one node is a hit on the others, and a purge on one node drops it everywhere.

## The kernel's response cache (persisted queries)

The questions whose text is the same for every page (the page, its layout, the shared header and footer layout, the
chrome, the topics) are sent as automatic persisted queries: with their SHA-256 (`extensions.persistedQuery`). The
kernel stores each once and then answers it from its own response cache (graphql.ini `ResponseCache`), kept per
siteaccess, schema, the reader's rights and the variables, until content or a layout is published. A layout that took
1.5-2 s to build is then answered in a few dozen milliseconds, for anonymous pages and for signed-in visitors alike
(their reads are kept for their roles, never for one visitor). Questions built for one page (the items of a block, a
breadcrumb) are sent as they are, so they never fill the kernel's store.

An installation that does not take persisted queries (`PersistedQueries=disabled`) gets the plain query again, and
none for five minutes. On a cluster, give every node the same `ResponseCacheSharedDirectory` (graphql.ini) so a
publish on one node expires the answers on all of them. `EXP_SSR_PERSISTED_QUERIES=off` sends every query as it is.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `EXP_SSR_API_CACHE` | `on` | `off` sends every query to the API |
| `EXP_SSR_PERSISTED_QUERIES` | `on` | `off` sends the page-independent questions as plain queries instead of persisted ones |
| `EXP_SSR_VALKEY_URL` | none (in process) | `redis://[user:password@]host[:port][/db]`, `rediss://` with TLS (`valkey://`, `valkeys://` the same), `unix:///path/to/socket?db=N` |
| `EXP_SSR_VALKEY_PREFIX` | `expssr:<siteaccess>:` | the key prefix; give each site its own |
| `EXP_SSR_API_CACHE_TTL` | `3600` with a webhook secret, else `60` | seconds an answer is kept unless a purge drops it sooner |
| `EXP_SSR_WEBHOOK_SECRET` | none | the signing secret of the kernel's webhook end point; switches on `POST /_ssr/webhook` |

Keys in Valkey: `<prefix>a:<sha-256>` an answer (with an expiry), `<prefix>t:<tag>` the set of answers that carry a
tag. `GET /_ssr/health` shows the store, the number of answers and the counters (`hits`, `misses`, `bypassed`,
`stored`, `storeErrors`).

## Purging

Both caches are purged by cache tags; `ez-all` (or no tag at all) purges everything. API answers are dropped; pages are marked out of date and rendered again, and the old copy is served until the new one is there.

- **The kernel's webhook** (recommended): `POST /_ssr/webhook`. Exponential sends each `publish`, `update`, `trash`,
  `delete`, `move`, `hide`, `reveal`, `clear` and `layout.publish` with the tags it made stale (`purgeTags`), signed
  with the end point's secret. The service checks the signature over the raw body and the timestamp (`verifyWebhook`
  of `@exponentialcms/client`; 401 otherwise), drops a delivery it has already handled, and purges the tags of
  `tagsForEvent()`: first the API answers, then the pages. A purge that fails (Valkey unreachable) answers 500, and
  Exponential retries the delivery.
- **By hand**, on the node: `curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'`
  (`{}` purges everything). The answer says how many pages and answers it purged.

## Registering the webhook

On the installation, as its system user (a dry run without `--apply`):

```bash
./console exp:graphql:webhooks --add=react_ssr --url=http://127.0.0.1:7390/_ssr/webhook \
    --events=publish,update,trash,delete,move,hide,reveal,clear,layout.publish --apply
# PASS ... the signing secret, shown this once: <64 hexadecimal digits>
```

1. Put the secret into the service's environment as `EXP_SSR_WEBHOOK_SECRET` (`/etc/exp-react-ssr/<user>.env`
   for systemd, or the service's environment in vcc or Velocity), and restart the service.
2. Test it: `./console exp:graphql:webhooks --test=react_ssr --apply` must answer `204`. The service logs
   `{"event":"webhook","status":204,"kind":"ping"}`.
3. Deliveries are sent by the cron part `graphqlwebhooks` (group `frequent`). For purges within a minute, run it on
   its own every minute: `php runcronjobs.php -q graphqlwebhooks`.

Do not name a siteaccess, class or subtree for this end point: events without a content object (`clear`,
`layout.publish`) never reach an end point that filters by them.

The address may be `http://` because the receiver is on the same host. With several web nodes, each node's service
has its own page cache: register one end point per node at an address the host running the cron part can reach
(the service then needs `EXP_SSR_LISTEN` on that private address and `EXP_SSR_ALLOW_PUBLIC=1`, and the address must
be closed to the outside), or purge the other nodes from the first. The API answers in Valkey need only one purge.

Rotating the secret: `./console exp:graphql:webhooks --rotate=react_ssr --grace=86400 --apply`, then put the new
secret into the service's environment within that day; during the grace period both signatures are sent and either
is accepted.

## Measuring

`X-Exp-SSR-Cache` on a page says `HIT`, `STALE` or `MISS` (page cache). The log line of each page has its time in
`ms`; `GET /_ssr/health` the answer cache's counters.
