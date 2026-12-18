# TypeScript

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Der SSR-Dienst ist durchgehend striktes TypeScript. Diese Seite zeigt die Compiler-Einstellungen, woher die Typen
kommen (die der Erweiterung und die des SDK) und wie ungetypte GraphQL-Antworten von den Komponenten ferngehalten
werden.

## Die Compiler-Einstellungen

`ssr/tsconfig.json` ist strenger als die meisten Vorlagen:

| Option | Wirkung |
|---|---|
| `strict` | alle strikten Prüfungen |
| `noUncheckedIndexedAccess` | `array[i]` und `record[key]` sind `T \| undefined` |
| `exactOptionalPropertyTypes` | `foo?: string` nimmt kein ausdrücklich geschriebenes `undefined` an |
| `verbatimModuleSyntax` | reine Typ-Importe müssen `import type` heißen |
| `noEmit` | `tsc` prüft nur; gebaut wird mit Vite |

Geprüft wird mit:

```bash
cd ssr
npm run deps
npm run typecheck      # tsc --noEmit -p tsconfig.json
```

Die CI macht dasselbe auf Node.js 22 und 24.

## Die Typen der Erweiterung

`ssr/src/types.ts` enthält das Seitenmodell: `PageData`, `FullData`, `Item`, `BlockData`, `ZoneData`, `ImageData`,
`MenuItem`, `SitemapData`, `TagCloudData` und `DocumentData`. Die Typen der Einstellungen liegen beim Code, der sie
liest: `ServiceConfig` in `ssr/src/lib.ts`, `SiteConfig` in `ssr/src/siteconfig.ts`.

## Die Typen des SDK

Die Importe, die der Dienst verwendet, sind typisiert:

```ts
import { apiKey, createClient, ExponentialGraphQLError, type ExponentialClient, type FetchLike } from '@exponentialcms/client';
import { fetchLayout, type LayoutBlock } from '@exponentialcms/layouts';
```

Für eigene Abfragen bietet `@exponentialcms/client` `gql<Data, Variables>`, damit `client.request()` typisierte
Daten liefert:

```ts
import { createClient, gql } from '@exponentialcms/client';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'react' });
const About = gql<{ node: { name: string } | null }, { alias: string }>`
  query About($alias: String) { node(urlAlias: $alias) { name } }`;
const { node } = await client.request(About, { alias: 'about' });
```

`client.execute()` liefert außerdem `schemaHash`; ändert er sich, sollten die eigenen Typen neu erzeugt oder geprüft
werden.

## Rohe Antworten: erst eingrenzen, dann abbilden

`data.ts` behandelt jede GraphQL-Antwort als `Record<string, unknown>` (`type Raw`) und grenzt sie mit kleinen
Prüffunktionen ein, bevor etwas eine Komponente erreicht:

```ts
function str(v: unknown): string | null {
  return typeof v === 'string' && v !== '' ? v : null;
}
```

`toItem()`, `toFull()` und `toBlock()` machen aus rohen Antworten das typisierte Modell. Komponenten sehen nur
`PageData`. In einem Fork sollte diese Grenze bleiben: Sie verhindert, dass ein umbenanntes Feld einen Render mit
`undefined` abstürzen lässt.

## Tests gegen den Build

Die Tests in `ssr/test/*.test.mjs` sind einfaches JavaScript und importieren die gebauten Dateien (`dist/lib.js` und
die anderen); getestet wird also, was ausgeliefert wird. `npm test` baut vorher.

## Stolperfallen

- **`noUncheckedIndexedAccess` erzwingt `?? ''`.** Genau das ist gewollt: Ein fehlender Menüeintrag oder
  Blockparameter darf beim SSR keine Ausnahme werfen.
- **Typen beweisen nicht das Schema.** Fehlt einer Klasse ein Feld, scheitert die ganze Abfrage trotzdem zur
  Laufzeit; siehe die Rückfall-Schleife in `pageExtras()` in `data.ts`.
- **`PageData` muss JSON-tauglich bleiben.** Das Typsystem verhindert kein `Date`; die Hydration scheitert daran.

## Siehe auch

- [Komponenten und Props](komponenten-und-props.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Testen](testen.md)
- [React- und Node.js-Versionen](react-und-node-versionen.md)
