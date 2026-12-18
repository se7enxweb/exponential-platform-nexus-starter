# Der Schutzschild im Exponential-API-Vertrag (Funktionsbereich shield)

Der Funktionsbereich `shield` bringt den Zustand des Request Shield und was er getan hat in den Exponential-API-Vertrag
(REST und GraphQL aus einer Beschreibung, das OpenAPI-Dokument und generierte Clients wie `@exponentialcms/api/shield`),
für Dashboards und Überwachung. Er braucht einen Exponential-Kernel mit dem Operationskatalog (6.0.15 und später); auf
einem älteren Kernel definiert der Anbieter nichts.

| Operation | REST | GraphQL | Was |
|---|---|---|---|
| `shield.status` | `GET /api/content/v1/shield/status` | `shieldStatus` | `mode` (enforce, monitor, off), `paused`, `hooked`, `extensionVersion`, `libraryVersion`, `ruleSource` (site, extension, constant), `store`, `logLevel`, `tier`, `plugins`, `stats`, `error` (warum die Regeln nicht nutzbar sind) |
| `shield.events` | `GET /api/content/v1/shield/events?hours=&limit=&group=` | `shieldEvents(hours, limit, group)` | das Protokoll der letzten `hours` (1 bis 168, Standard 24): `lines`, Zahlen je `groups` (refused, checked, watched, other), `checksSent`, `checksPassed`, `actions` und die 25 häufigsten `rules` (Name, Anzahl) und die neuesten `limit` Einträge (0 bis 500, Standard 50; `group` filtert): `time`, `action`, `group`, `status`, `reason`, `rule`, `method`, `url`, `client` |

**Wer.** Die Policy `requestshield/read`, die des Dashboards; nie eine öffentliche Anfrage (anonym: 401, ein Benutzer
ohne die Policy: 403). Nur lesend: der Modus wird in Setup > Request shield umgeschaltet, wo es protokolliert wird.

**Was nicht geliefert wird.** Kein Pfad im Dateisystem (Regeldatei, Protokoll, Store-Verzeichnis; ein Regelfehler nennt
nur die Datei). Kein User-Agent. Die Client-Adresse wird auf ihr Netz gekürzt (IPv4 `/24`, IPv6 `/48`);
requestshield.ini `[ApiSettings] FullClientAddress=enabled` liefert sie ganz, wie die Protokollseite sie zeigt.

**Einschalten.** `settings/rest.ini.append.php` registriert den Anbieter; den Bereich je Siteaccess einschalten, dann
die INI- und GraphQL-Caches leeren:

```ini
[ApiOperationSettings]
EnabledSetList[]=shield
```

Tests: `tests/unit/ApiOperationsTest.php` (ohne Kernel).
