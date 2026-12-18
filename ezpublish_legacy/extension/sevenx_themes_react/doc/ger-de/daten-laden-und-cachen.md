# Daten laden und cachen

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

React-Entwickler jonglieren mit TanStack Query, SWR, `fetch`-Caches und CDN-Regeln. react_media kommt mit zwei
Caches im SSR-Dienst aus, die beide über die Cache-Tags der Exponential-API geleert werden. Diese Seite verfolgt
einen Request von der Abfrage bis zur gecachten Seite und zeigt, was man in einem Fork ändert.

## Die Abfragen einer Seite

`loadPage()` in `ssr/src/data.ts` startet seine Abfragen gleichzeitig und lehnt die Seite ab, sobald klar ist, dass
der Dienst sie nicht rendern kann:

1. `pageQuery()`: der Knoten mit den Feldern seiner Klasse, dazu der „Rahmen“, den jede Seite zeigt (Site-Info,
   Fußzeilen-Links, die Menüknoten aus `site.config.json`).
2. `fetchLayout()` aus `@exponentialcms/layouts`: Zonen, Blöcke und deren Einträge (`ITEM_SELECTION`, Tiefe 3), mit
   dem `totalCount` jedes Blocks, sofern der Kernel ihn anbietet.
3. Die Themen-Abfrage (für die Links des Hauptthemas), die Extras der Seite (`teaser_intro`,
   `sponsored_content_disclosure`), die Breadcrumb, Block-Links und für manche Klassen eine eigene Abfrage
   (Kinder einer Kategorie, Bilder einer Galerie).

Jede Antwort trägt Cache-Tags (`X-Exponential-Cache-Tags`); `loadPage()` sammelt sie in den `cacheTags` der Seite.

## Zwei Caches

| Cache | Schlüssel | Frisch | Speicher |
|---|---|---|---|
| Seitencache | der URL-Alias | 60 s (`EXP_SSR_CACHE_TTL`), danach wird die alte Kopie ausgeliefert, während ein Render sie erneuert | der Dienstprozess, höchstens 2000 Einträge, zusätzlich in `EXP_SSR_CACHE_DIR` geschrieben |
| Cache der API-Antworten | Abfrage + Variablen + Siteaccess | `EXP_SSR_API_CACHE_TTL` (3600 mit Webhook-Secret, sonst 60) | im Prozess (5000 Einträge) oder in Valkey mit `EXP_SSR_VALKEY_URL` |

Der API-Cache sitzt als `fetch` des Clients vor der API (`cachingFetch()` in `ssr/src/apicache.ts`). Menüs,
Site-Info und das geteilte Kopf-Layout werden so einmal für alle Seiten geholt. Er behält nur anonyme,
erfolgreiche, lesende Antworten.

Der Seitencache verhält sich wie `stale-while-revalidate` ohne Obergrenze: Eine Kopie wird in jedem Alter
ausgeliefert, während ein einziger Render im Hintergrund sie erneuert (`render()` in `server.ts` erlaubt einen
Render je Adresse gleichzeitig). Auf die API wartet ein Besucher nur, wenn es noch keine Kopie gibt.

## Leeren über Tags

Eine Veröffentlichung in der Administration löst den Webhook des Kernels aus (`POST /_ssr/webhook`). Der Dienst
verwirft die API-Antworten mit den Tags des Ereignisses, markiert die betroffenen Seiten als veraltet, und das
Aufwärmen rendert sie neu, zwei gleichzeitig. Von Hand:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'   # ein Inhalt
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'                  # alles
```

Einzelheiten, Einstellungen und das Registrieren des Webhooks: [Cache und Leeren](cache-und-leeren.md).

## Beobachten

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp'
# X-Exp-Render: react-ssr
# X-Exp-SSR-Cache: HIT
curl -s http://127.0.0.1:7390/_ssr/health
```

`/_ssr/health` zeigt die Größe des Seitencaches und die Zähler des API-Caches (`hits`, `misses`, `bypassed`,
`stored`, `storeErrors`). Jede Logzeile enthält die Renderzeit in `ms`.

## Im eigenen Fork

- **Eine Abfrage in `loadPage()` ergänzen und ihre `cacheTags` in die Tags der Seite übernehmen**, wie es die
  Galerie-Abfrage mit `extraTags` tut. Eine Abfrage, deren Tags verloren gehen, wird beim Veröffentlichen nie
  geleert.
- **Unabhängige Abfragen parallel starten**, wie `loadPage()` es mit `layoutPromise` und `topicsPromise` macht, und
  Promises, auf die eventuell nie gewartet wird, mit `.catch(() => undefined)` versehen.
- **Das Komplexitätslimit der API beachten.** Kinder einer Kategorie und Galeriebilder sind genau deshalb eigene
  Abfragen.

## Stolperfallen

- `EXP_SSR_CACHE_STALE` wird gelesen, hat in diesem Build aber keine Wirkung. `EXP_SSR_RENDER_WAIT_MS` (3500) wirkt:
  Eine Seite ohne Kopie, deren Rendern länger dauert, beantwortet PHP, während der Render weiterläuft. Eine langsame
  neue Abfrage zeigt sich also als `render takes longer than 3500 ms` in `X-Exp-SSR-Reason`, nicht als langsame Seite.
- Mit mehreren Web-Knoten hat jeder Knoten seinen eigenen Seitencache; die API-Antworten in Valkey brauchen nur ein
  Leeren.
- Ein Leeren markiert Seiten, es rendert sie nicht alle auf einmal. Einige Sekunden nach dem Veröffentlichen ist
  noch die alte Kopie zu sehen.

## Siehe auch

- [Cache und Leeren](cache-und-leeren.md)
- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Performance](performance.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Service Worker und Seitencache](service-worker-und-seitencache.md)
