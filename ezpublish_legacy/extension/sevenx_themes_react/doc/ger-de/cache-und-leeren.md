# Cache und Leeren im SSR-Dienst

Der SSR-Dienst von react_media hält zwei Caches und entfernt Einträge aus beiden anhand der Cache-Tags der
Exponential-API. Eine Veröffentlichung in der Administration erreicht sie über einen Webhook des Kernels.

## Die beiden Caches

| Cache | Enthält | Frisch für | Wo |
|---|---|---|---|
| Seiten-Cache | eine gerenderte Seite je Adresse, mit den Cache-Tags von allem, was sie zeigte | 60 s (`EXP_SSR_CACHE_TTL`), danach wird die alte Fassung ausgeliefert, während ein Rendern sie erneuert | der Dienstprozess |
| Cache der API-Antworten | die Antwort einer GraphQL-Abfrage (Abfrage + Variablen + Siteaccess), mit ihren Cache-Tags (`X-Exponential-Cache-Tags`) | `EXP_SSR_API_CACHE_TTL` Sekunden: 3600 mit eingerichtetem Webhook, sonst 60 | Valkey/Redis, wenn `EXP_SSR_VALKEY_URL` gesetzt ist, sonst der Dienstprozess |

Eine Seite braucht zwei bis vier Abfragen. Die meisten davon (die Menüs, die Site-Informationen, die Fußzeilen-Links,
das geteilte Layout von Kopf und Fuß) sind für jede Seite gleich. Mit dem Antwort-Cache wird eine Seite, die nicht im
Seiten-Cache liegt, aus Antworten gerendert, die andere Seiten schon geholt haben; nur ihr eigener Knoten und ihr
Layout gehen an die API.

Gespeichert werden nur anonyme, erfolgreiche, lesende Antworten: eine Mutation, eine Antwort mit Fehlern, eine
angemeldete Anfrage oder ein Upload gehen immer an die API. Ist Valkey nicht erreichbar, antwortet der Cache innerhalb
von einer halben Sekunde mit "nicht im Cache", und die Seite wird aus der API gerendert; ein Ausfall von Valkey lässt keine Seite
scheitern.

Mit Valkey teilen sich alle Dienste mit derselben Adresse und demselben Schlüsselpräfix den Antwort-Cache, auf jedem
Knoten: eine auf einem Knoten geholte Antwort ist auf den anderen ein Treffer, und ein Leeren auf einem Knoten
entfernt sie überall.

## Der Antwort-Cache des Kernels (persistierte Abfragen)

Die Abfragen, deren Text für jede Seite gleich ist (die Seite, ihr Layout, das geteilte Layout von Kopf und Fuß, der
Rahmen, die Themen), gehen als automatische persistierte Abfragen hinaus: mit ihrem SHA-256 (`extensions.persistedQuery`).
Der Kernel speichert jede einmal und beantwortet sie danach aus seinem eigenen Antwort-Cache (graphql.ini
`ResponseCache`), gehalten je Siteaccess, Schema, Rechten des Lesers und Variablen, bis Inhalt oder ein Layout
veröffentlicht wird. Ein Layout, dessen Aufbau 1,5-2 s dauerte, kommt dann in wenigen Dutzend Millisekunden, für
anonyme Seiten wie für angemeldete Besucher (deren Abfragen werden für ihre Rollen gehalten, nie für einen Besucher).
Abfragen, die für eine Seite gebaut werden (die Einträge eines Blocks, ein Brotkrumenpfad), gehen unverändert hinaus
und füllen den Speicher des Kernels nie.

Eine Installation ohne persistierte Abfragen (`PersistedQueries=disabled`) bekommt die einfache Abfrage noch einmal
und fünf Minuten lang keine persistierte. Auf einem Cluster bekommt jeder Knoten dasselbe
`ResponseCacheSharedDirectory` (graphql.ini), damit eine Veröffentlichung auf einem Knoten die Antworten auf allen
verfallen lässt. `EXP_SSR_PERSISTED_QUERIES=off` schickt jede Abfrage unverändert.

## Einstellungen

| Variable | Vorgabe | Bedeutung |
|---|---|---|
| `EXP_SSR_API_CACHE` | `on` | `off` schickt jede Abfrage an die API |
| `EXP_SSR_PERSISTED_QUERIES` | `on` | `off` schickt die seitenunabhängigen Abfragen als einfache statt als persistierte Abfragen |
| `EXP_SSR_VALKEY_URL` | keine (im Prozess) | `redis://[benutzer:passwort@]host[:port][/db]`, `rediss://` mit TLS (`valkey://`, `valkeys://` ebenso), `unix:///pfad/zum/socket?db=N` |
| `EXP_SSR_VALKEY_PREFIX` | `expssr:<siteaccess>:` | das Schlüsselpräfix; jede Site bekommt ihr eigenes |
| `EXP_SSR_API_CACHE_TTL` | `3600` mit Webhook-Secret, sonst `60` | Sekunden, die eine Antwort bleibt, wenn kein Leeren sie früher entfernt |
| `EXP_SSR_WEBHOOK_SECRET` | keins | das Signatur-Secret des Webhook-Endpunkts im Kernel; schaltet `POST /_ssr/webhook` ein |

Schlüssel in Valkey: `<präfix>a:<sha-256>` eine Antwort (mit Ablaufzeit), `<präfix>t:<tag>` die Menge der Antworten
mit diesem Tag. `GET /_ssr/health` zeigt den Speicher, die Zahl der Antworten und die Zähler (`hits`, `misses`,
`bypassed`, `stored`, `storeErrors`).

## Leeren

Beide Caches werden über Cache-Tags geleert; `ez-all` (oder gar kein Tag) leert alles. API-Antworten werden entfernt; Seiten werden als veraltet markiert und neu gerendert, bis dahin wird die alte Fassung ausgeliefert.

- **Der Webhook des Kernels** (empfohlen): `POST /_ssr/webhook`. Exponential schickt jedes `publish`, `update`,
  `trash`, `delete`, `move`, `hide`, `reveal`, `clear` und `layout.publish` mit den Tags, die es veraltet hat
  (`purgeTags`), signiert mit dem Secret des Endpunkts. Der Dienst prüft die Signatur über den rohen Body und den
  Zeitstempel (`verifyWebhook` aus `@exponentialcms/client`; sonst 401), verwirft eine schon verarbeitete Zustellung
  und leert die Tags von `tagsForEvent()`: zuerst die API-Antworten, dann die Seiten. Scheitert das Leeren (Valkey
  nicht erreichbar), antwortet er 500, und Exponential stellt erneut zu.
- **Von Hand**, auf dem Knoten: `curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'`
  (`{}` leert alles). Die Antwort nennt die Zahl der geleerten Seiten und Antworten.

## Den Webhook einrichten

In der Installation, als ihr Systembenutzer (ohne `--apply` ein Probelauf):

```bash
./console exp:graphql:webhooks --add=react_ssr --url=http://127.0.0.1:7390/_ssr/webhook \
    --events=publish,update,trash,delete,move,hide,reveal,clear,layout.publish --apply
# PASS ... the signing secret, shown this once: <64 Hexadezimalziffern>
```

1. Das Secret als `EXP_SSR_WEBHOOK_SECRET` in die Umgebung des Dienstes eintragen (`/etc/exp-react-ssr/<benutzer>.env`
   bei systemd, oder die Umgebung des Dienstes in vcc oder Velocity) und den Dienst neu starten.
2. Testen: `./console exp:graphql:webhooks --test=react_ssr --apply` muss `204` melden. Der Dienst protokolliert
   `{"event":"webhook","status":204,"kind":"ping"}`.
3. Zugestellt wird vom Cronjob-Teil `graphqlwebhooks` (Gruppe `frequent`). Für ein Leeren binnen einer Minute ihn
   jede Minute einzeln laufen lassen: `php runcronjobs.php -q graphqlwebhooks`.

Für diesen Endpunkt keinen Siteaccess, keine Klasse und keinen Teilbaum angeben: Ereignisse ohne Inhaltsobjekt
(`clear`, `layout.publish`) erreichen nie einen Endpunkt, der danach filtert.

Die Adresse darf `http://` sein, weil der Empfänger auf demselben Host läuft. Bei mehreren Web-Knoten hat der Dienst
jedes Knotens seinen eigenen Seiten-Cache: je Knoten einen Endpunkt an einer Adresse einrichten, die der Host des
Cronjob-Teils erreicht (der Dienst braucht dann `EXP_SSR_LISTEN` auf dieser privaten Adresse und
`EXP_SSR_ALLOW_PUBLIC=1`, und die Adresse muss nach außen geschlossen sein), oder die anderen Knoten vom ersten aus
leeren. Die API-Antworten in Valkey brauchen nur ein Leeren.

Secret wechseln: `./console exp:graphql:webhooks --rotate=react_ssr --grace=86400 --apply`, dann das neue Secret
innerhalb dieses Tages in die Umgebung des Dienstes eintragen; während der Übergangszeit werden beide Signaturen
gesendet, und jede wird angenommen.

## Messen

`X-Exp-SSR-Cache` an einer Seite meldet `HIT`, `STALE` oder `MISS` (Seiten-Cache). Die Logzeile jeder Seite enthält
ihre Zeit in `ms`; `GET /_ssr/health` die Zähler des Antwort-Caches.
