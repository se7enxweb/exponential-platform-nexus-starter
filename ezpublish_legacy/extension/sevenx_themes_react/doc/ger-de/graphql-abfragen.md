# GraphQL-Abfragen

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Alles, was react_media zeigt, kommt aus der GraphQL-API des Exponential-Kernels, gelesen über
`@exponentialcms/client`. Diese Seite listet die Abfragen einer Seite auf, zeigt, wie man sie liest und ändert, und wie
man eine von Hand ausprobiert.

## Die API einschalten

Die API ist aus, bis ein Siteaccess sie erlaubt:

```bash
./console exp:graphql:enable --siteaccess=react --apply
```

Der Endpunkt ist `/api/graphql` der Site; der Client nennt den Siteaccess im Header `X-Siteaccess`.

## Der Client

`makeClient()` in `ssr/src/data.ts` baut einen Client für den ganzen Dienst:

```ts
createClient({
  url: config.apiUrl,            // EXP_SSR_API_URL, Standard: die Site
  siteaccess: config.siteaccess, // EXP_SSR_SITEACCESS, Standard: react
  timeoutMs: config.timeoutMs,   // EXP_SSR_API_TIMEOUT_MS, Standard: 4000
  retry: { attempts: 1 },
  ...(config.apiKey ? { auth: apiKey(config.apiKey) } : {}),  // EXP_SSR_API_KEY
  fetch: signedFetch(fetch ?? ((i, n) => globalThis.fetch(i, n))),
});
```

`signedFetch()` ergänzt die Signatur `X-Exp-Self` des Request Shield
([Request Shield und Signatur](request-shield-und-signatur.md)); das übergebene `fetch` ist, wenn eingeschaltet, der
Cache für API-Antworten ([Cache und Leeren](cache-und-leeren.md)).

## Die Abfragen einer Seite

| Abfrage (Operationsname) | Wo | Was |
|---|---|---|
| `ReactMediaPage` | `pageQuery()` | der Knoten mit den Feldern seiner Klasse, dazu das „Drumherum“: Site-Info, Fußlinks, ein `node(id:)` mit Alias je Menüeintrag |
| `ExponentialLayout` | `fetchLayout()` aus `@exponentialcms/layouts` | Zonen, Blöcke, Einträge (`ITEM_SELECTION`), `totalCount` je Block |
| Themen | `TOPICS_QUERY` | die `ng_topic`-Seiten und ihre Schlagworte, für den Link des Hauptthemas |
| `ReactMediaPageExtras` | `pageExtras()` | `teaser_intro` und `sponsored_content_disclosure` der Klasse der Seite |
| Brotkrumen | `loadBreadcrumb()` | Name und Alias jedes Vorfahren unterhalb des Startknotens |
| `ReactMediaChildren` | `CHILDREN_QUERY` | die ersten 12 Kinder einer Kategorie, neueste zuerst |
| `ReactMediaGallery` | `GALLERY_QUERY` | die Bildkinder einer Galerie nach Priorität |

Modulseiten verwenden nur `ReactMediaChrome`; Sitemap und Schlagwortwolke verwenden `ReactMediaNodeView`,
`ReactMediaSitemap` und `ReactMediaTagCloud`.

Knoten- und Layout-Abfrage starten gemeinsam. Rendert React die Klasse des Knotens nicht, wird die Seite abgelehnt,
sobald der Knoten bekannt ist, ohne auf das Layout zu warten.

## Fragmente je Klasse

Die Felder unterscheiden sich je Inhaltsklasse; die Abfragen verwenden daher Inline-Fragmente:

```graphql
node(urlAlias: $alias) { id name classIdentifier
  ... on ng_recipe { title preparation_time serving_calories full_intro { html } body { html } } }
```

Eine Abfrage mit einem Feld, das die Klasse nicht hat, scheitert als Ganzes. Deshalb fragt `pageExtras()` erst
`teaser_intro { html } sponsored_content_disclosure` ab, dann nur `teaser_intro { html }`, und gibt dann still auf.
Dasselbe Muster verwenden, wenn die Klassen der eigenen Installation von der media-Demo abweichen.

## Bild-Aliase in einer Abfrage

Bilder werden nach Alias abgefragt, mit Aliasen des GraphQL-Feldes (`IMAGE()` in `data.ts`):

```graphql
image { alt u480: url(alias: "i480") u480W: width(alias: "i480") u480H: height(alias: "i480") }
```

Siehe [Bilder](bilder.md).

## Eine Abfrage von Hand ausprobieren

```bash
curl -s https://www.example.com/api/graphql \
  -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
  -d '{"query":"{ node(urlAlias: \"recipes\") { name classIdentifier } }"}'
```

Der Antwort-Header `X-Exponential-Cache-Tags` nennt die Tags, unter denen der Dienst die Antwort speichert.

## Grenzen

- Die API hat eine Komplexitätsgrenze. Große Auswahlen werden in eigene Abfragen aufgeteilt (die Kinder einer
  Kategorie, die Galerie, die Sitemap), jede mit einer schlanken Auswahl (`CHILD_SELECTION`, `LEAN_IMAGE`).
- Anonyme Requests zählen gegen ein Limit je IP-Adresse. Ein stark genutzter Dienst sollte einen öffentlichen
  Leseschlüssel senden (`EXP_SSR_API_KEY`), der ein eigenes Limit hat.

## Siehe auch

- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Layouts und Blöcke](layouts-und-bloecke.md)
- [Request Shield und Signatur](request-shield-und-signatur.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
