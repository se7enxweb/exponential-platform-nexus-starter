# The shield on the Exponential API contract (feature set shield)

The feature set `shield` puts the state of the request shield and what it did on the Exponential API contract (REST
and GraphQL from one description, the OpenAPI document and generated clients such as `@exponentialcms/api/shield`), for
dashboards and monitoring. It needs an Exponential kernel with the operation catalogue (6.0.15 and later); on an older
kernel the provider defines nothing.

| Operation | REST | GraphQL | What |
|---|---|---|---|
| `shield.status` | `GET /api/content/v1/shield/status` | `shieldStatus` | `mode` (enforce, monitor, off), `paused`, `hooked`, `extensionVersion`, `libraryVersion`, `ruleSource` (site, extension, constant), `store`, `logLevel`, `tier`, `plugins`, `stats`, `error` (why the rules cannot be used) |
| `shield.events` | `GET /api/content/v1/shield/events?hours=&limit=&group=` | `shieldEvents(hours, limit, group)` | the log of the last `hours` (1 to 168, default 24): `lines`, counts by `groups` (refused, checked, watched, other), `checksSent`, `checksPassed`, `actions` and the 25 top `rules` (name, count), and the newest `limit` entries (0 to 500, default 50; `group` filters): `time`, `action`, `group`, `status`, `reason`, `rule`, `method`, `url`, `client` |

```bash
curl -s -H "Authorization: Bearer $KEY" "https://www.example.com/api/content/v1/shield/events?hours=1&limit=2&group=refused"
# {"hours":1,"lines":3,"groups":{"refused":2,"checked":1,"watched":0,"other":0},"checksSent":1,"checksPassed":0,
#  "actions":[{"name":"reject","count":2},{"name":"challenge","count":1}],"rules":[{"name":"EXP-WP","count":1}, ...],
#  "items":[{"time":"2026-12-05T04:57:08Z","action":"reject","group":"refused","status":404,"rule":"EXP-ENV","method":"GET",
#            "url":"https://www.example.com/.env","client":"198.51.100.0/24", ...}]}
```

**Who.** The policy `requestshield/read`, the one of the dashboard; never a public request (anonymous: 401, a user
without the policy: 403). Read only: the mode is switched in Setup > Request shield, where it is audited.

**What is not answered.** No file system path (the rule file, the log, the store directory; a rule error names the file
only). No user agent. The client address is shortened to its network (IPv4 `/24`, IPv6 `/48`); requestshield.ini
`[ApiSettings] FullClientAddress=enabled` answers it whole, as the log page shows it.

**Switching it on.** `settings/rest.ini.append.php` registers the provider; switch the set on per siteaccess, then
clear the INI and GraphQL caches:

```ini
[ApiOperationSettings]
EnabledSetList[]=shield
```

Tests: `tests/unit/ApiOperationsTest.php` (no kernel).
