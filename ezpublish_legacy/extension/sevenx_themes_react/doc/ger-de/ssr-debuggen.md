# SSR debuggen

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Sieht eine Seite falsch aus, ist sie langsam oder kommt sie von PHP, obwohl React erwartet wurde, sind das die Stellen,
an denen man nachsieht, in dieser Reihenfolge.

## 1. Wer hat geantwortet?

```bash
curl -sI https://www.example.com/react/recipes | grep -iE '^(x-exp|x-request-id|cache-control)'
```

| Header | Bedeutung |
|---|---|
| `X-Exp-Render: react-ssr` | der SSR-Dienst hat die Seite gerendert |
| `X-Exp-Render: php-fallback` | PHP media hat geantwortet |
| `X-Exp-SSR-Cache: HIT`, `STALE`, `MISS` | aus dem Seitencache, eine alte Kopie während des neuen Renders, oder gerade gerendert |
| `X-Request-Id` | die ID des Requests im Log des Dienstes |

Den Dienst direkt fragen, um zu sehen, warum er eine Seite ablehnt:

```bash
curl -sI http://127.0.0.1:7390/react/recipes | grep -i '^x-exp-ssr'
# X-Exp-SSR: pass
# X-Exp-SSR-Reason: block not ported: gallery/grid
```

Die Gründe stehen in [HTTP-Header und Endpunkte](http-header-und-endpunkte.md).

## 2. Das Log

Eine JSON-Zeile je Request, in `EXP_SSR_LOG` oder auf stdout (Journal bei systemd):

```bash
journalctl -u exp-react-ssr@<user> -n 50 --no-pager
grep '"status":503' /var/log/exp-react-ssr/example.log | tail
```

Zeilen mit `"event":"render-failed"` enthalten die Fehlermeldung eines gescheiterten Renders; `"event":"warm"` meldet
jede Aufwärmrunde; `"event":"purge"` und `"event":"webhook"` die Leerungen.

## 3. Die Health-Zähler

```bash
curl -s http://127.0.0.1:7390/_ssr/health
```

`rendered`, `passed` und `errors` zählen Requests seit dem Start; `apiCache` zeigt Treffer, Fehltreffer und
Speicherfehler des Antwort-Caches; `client` ist false, wenn das Browser-Bundle fehlt (Seiten rendern dann, werden aber
nie hydriert).

## 4. Lokal starten

```bash
cd ssr && npm run build
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -s http://127.0.0.1:7399/react/ | head -40
```

Der lokale Dienst liest die API der angegebenen Site. Sein Seitencache wird nach `EXP_SSR_CACHE_DIR` geschrieben; den
Wert auf einen Arbeitsordner setzen (`EXP_SSR_CACHE_DIR=/tmp/ssr-cache`), damit keine alten Kopien aus der
Installation wiederhergestellt werden.

## 5. Die API-Antwort selbst

Die meisten Datenprobleme sind Abfrageprobleme. Die Abfrage von Hand senden, mit dem Siteaccess-Header:

```bash
curl -s https://www.example.com/api/graphql -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
  -d '{"query":"{ node(urlAlias: \"recipes\") { name classIdentifier } }"}'
```

Ein Fehler, der ein Feld nennt (`Cannot query field ...`), heißt: Die Klasse hat dieses Feld in dieser Installation
nicht.

## Häufige Symptome

| Symptom | Wahrscheinliche Ursache |
|---|---|
| Jede Seite von PHP, Grund `outside prefix` | `EXP_SSR_PATH_PREFIX` passt nicht zum Präfix des Siteaccess |
| Jede Seite von PHP, Grund `error` | die API ist nicht erreichbar, oder `media page head has no stylesheet` (Theme-Abruf) |
| Eine Änderung erscheint erst nach einer Minute | Seitencache: 60 s frisch; den Webhook registrieren ([Cache und Leeren](cache-und-leeren.md)) |
| Alte Seite nach einer Auslieferung, nur in einem Browser | der Service Worker von media ([Service Worker und Seitencache](service-worker-und-seitencache.md)) |
| Seite rendert, Menüs öffnen nicht | das Browser-Bundle wurde nicht geladen (`client: false`, oder `<prefix>/_ssr/assets/` wird nicht an Node geleitet) |

## Siehe auch

- [Hydration-Fehler](hydration-fehler.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Rezepte](rezepte.md)
