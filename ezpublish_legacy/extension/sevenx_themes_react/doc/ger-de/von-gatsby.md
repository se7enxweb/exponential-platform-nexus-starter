# Umstieg von Gatsby

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Gatsby holt Inhalte beim Build aus einem CMS in eine GraphQL-Datenschicht und schreibt statisches HTML. react_media
spricht ebenfalls GraphQL mit einem CMS, aber zur Laufzeit jeder Anfrage, und hält jede gerenderte Seite in einem
Cache statt in einem Build-Ordner.

## Die Zuordnung

| Gatsby | react_media |
|---|---|
| Source-Plugin (`gatsby-source-*`) | `@exponentialcms/client` gegen die GraphQL-API von Exponential (`/api/graphql`, `X-Siteaccess`) |
| GraphQL-Datenschicht zur Build-Zeit | die echte API, je Seite abgefragt in `ssr/src/data.ts` |
| Page Queries / `useStaticQuery` | die Abfragen von `loadPage()`: `pageQuery`, `fetchLayout`, die Abfragen für Themen, Kinder und Galerie |
| `createPages` in `gatsby-node.js` | entfällt: jeder URL-Alias des Inhaltsbaums ist eine Seite; der Dienst rendert die Klassen aus `enabledTypes` |
| Statisches HTML in `public/` | der Seitencache, gespeichert in `EXP_SSR_CACHE_DIR` und beim Start wieder geladen |
| Inkrementelle Builds | Leeren nach Cache-Tags (`POST /_ssr/webhook`) und das Aufwärmen, das markierte Seiten neu rendert, zwei gleichzeitig |
| `gatsby-plugin-image` | Bild-Aliase (`i160`, `i320`, `i400`, `i480`, `i1320`) mit `srcset` |
| `gatsby-plugin-react-helmet` | der Kopf von media in `Document.tsx` |
| Hydration statischer Seiten | genauso: `hydrateRoot(document, ...)` |

## Was bleibt

- **GraphQL.** Selektionen entstehen mit Fragmenten auf Inhaltsklassen, etwa
  `... on ng_article { title body { html } }`. Die Klassen-Identifier sind die GraphQL-Typen.
- **Hydriertes HTML.** Seiten sind ohne JavaScript vollständig, danach übernimmt React die interaktiven Teile.
- **Gefühlt vorgerendert.** Das Aufwärmen besucht beim Start und alle 1800 s die Startseite und jede Adresse, auf
  die sie verlinkt; Besucher warten daher selten auf ein Rendering.

## Was nicht bleibt

- **Keine Daten zur Build-Zeit.** `npm run build` lädt nichts, es kompiliert nur Code. Inhaltsänderungen brauchen
  nie einen neuen Build.
- **Kein statischer Export.** Der Dienst muss laufen. Läuft er nicht, antwortet die Site trotzdem: PHP-media rendert
  sie.
- **Kein Plugin-Ökosystem.** Funktionen sind Code in `ssr/src/`, klein und nachvollziehbar.

## Statische Builds, falls nötig

Das SDK-Paket `@exponentialcms/query` bietet `walkChildren` und `collectChildren`, um einen ganzen Teilbaum
seitenweise zu durchlaufen, etwa für einen eigenen statischen Build. Das gehört nicht zu dieser Erweiterung; siehe
[Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md).

## Checkliste für die erste Stunde

1. Selbst eine Abfrage senden: `curl -s -H 'Content-Type: application/json' -H 'X-Siteaccess: react' -d '{"query":"{ node(urlAlias: \"\") { name } }"}' https://www.example.com/api/graphql`.
2. `ITEM_SELECTION` und `pageQuery()` in `ssr/src/data.ts` lesen.
3. Den Dienst starten und auf die Logzeile `{"event":"warm",...}` achten.
4. [Cache und Leeren](cache-und-leeren.md) lesen.
5. [GraphQL-Abfragen](graphql-abfragen.md) lesen.

## Siehe auch

- [GraphQL-Abfragen](graphql-abfragen.md)
- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Bilder](bilder.md)
- [Service Worker und Seitencache](service-worker-und-seitencache.md)
