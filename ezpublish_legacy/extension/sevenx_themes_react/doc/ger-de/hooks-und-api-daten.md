# Hooks und API-Daten

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Wer aus einer React-App kommt, erwartet `useEffect` mit `fetch` oder einen Query-Hook in der Komponente, die die
Daten zeigt. react_media geht anders vor: Alle Daten werden vor dem Rendern auf dem Server geladen, und die Hooks im
Browser kümmern sich nur um die Interaktion. Diese Seite erklärt die Aufteilung und wann sich ein Daten-Hook
trotzdem lohnt.

## Welche Hooks die Erweiterung verwendet

`grep -rn "use[A-Z]" ssr/src` zeigt nur die eingebauten Hooks von React, und nur für Interaktion:

| Wo | Hooks | Wofür |
|---|---|---|
| `ssr/src/pagelayout/Header.tsx` | `useState`, `useRef`, `useCallback`, `useEffect` | Hauptmenü, Suchfeld, Benutzermenü, Escape und Klicks außerhalb |
| `ssr/src/pagelayout/CookieControl.tsx` | `useState`, `useEffect` | den Banner öffnen, wenn keine Wahl gespeichert ist |
| `ssr/src/explayouts/Layout.tsx` | `useState`, `useEffect` | den Zustand des Sushi-Bar-Sliders nach der Hydration |
| `ssr/src/content/full.tsx` | `useState`, `useEffect` | den Galerie-Slider einer Galerieseite |

Keine Komponente lädt Daten. `useEffect` läuft auf dem Server nicht; alles, was ein Hook lädt, fehlte also im
Server-HTML, im Paritätsvergleich und für Besucher ohne JavaScript.

## Woher die Daten stattdessen kommen

`loadPage()` in `ssr/src/data.ts` schickt die GraphQL-Abfragen über `@exponentialcms/client` und
`@exponentialcms/layouts`, baut ein `PageData`, und der Server rendert damit `Document`. Der Browser liest dasselbe
Objekt in `ssr/src/client.tsx` aus `#exp-react-data`:

```tsx
const el = document.getElementById('exp-react-data');
if (el?.textContent) {
  const { doc, page } = JSON.parse(el.textContent) as { doc: DocumentData; page: PageData };
  hydrateRoot(document, <Document doc={doc} page={page} />, { ... });
}
```

`loadPage()` entspricht damit dem „Loader“ von Remix oder `getServerSideProps` im älteren Next.js: eine Stelle je
Seitentyp.

## Der SDK-Hook: `useQuery`

`@exponentialcms/react` steht in `ssr/package.json`, wird von react_media heute aber nicht importiert. Sein
Query-Hook ist für Daten im Browser gedacht, in einer eigenen Site oder App:

```tsx
import { ExponentialProvider, useQuery } from '@exponentialcms/react';

function Related({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<{ node: { name: string } | null }>(
    'query ($alias: String) { node(urlAlias: $alias) { name } }',
    { alias },
  );
  if (loading || error || !data?.node) return null;
  return <p>{data.node.name}</p>;
}
```

Er liefert `data`, `result` (Cache-Tags, Schema-Hash, Request-ID), `error`, `loading` und `refetch()`. Er läuft
nur im Browser; auf dem Server ruft man den Client direkt auf, wie `data.ts` es tut. Das ist ein Beispiel für den
eigenen Fork, kein Code der Erweiterung.

## Wann ein Browser-Hook im Fork das richtige Werkzeug ist

- Persönliche Daten (Anzahl im Warenkorb, „meine Entwürfe“), die nie in den gemeinsamen Seitencache gehören.
- Daten, die sich schneller ändern, als der Seitencache auffrischt (standardmäßig 60 Sekunden).
- Zusätzliches weiter unten auf der Seite, das ohne Schaden fehlen darf.

Alles, was die Seite selbst ausmacht, gehört in `loadPage()`: Dann wird es gecacht, über Tags geleert und vom
Paritätsvergleich geprüft.

## Stolperfallen

- **Eine persönliche Antwort in `PageData` ist ein Datenleck.** Gerenderte Seiten werden gecacht und zwischen
  Besuchern geteilt. Der Dienst liest die API anonym; dabei sollte es bleiben.
- **Der Browser spricht mit der API als der Besucher**, mit dessen Rate-Limit und Session. Der öffentliche
  Leseschlüssel des SSR-Dienstes (`EXP_SSR_API_KEY`) bleibt auf dem Server; er gehört nie ins Browser-Paket.
- **Variablen, nie zusammengesetzte Strings.** Eingaben von Besuchern gehen als GraphQL-Variablen hinein, wie
  `data.ts` es mit `$alias` macht.

## Siehe auch

- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Zustand verwalten](zustand.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md)
- [Suspense und Streaming](suspense-und-streaming.md)
