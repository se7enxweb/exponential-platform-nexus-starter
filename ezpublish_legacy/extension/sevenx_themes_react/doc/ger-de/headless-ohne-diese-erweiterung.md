# Headless ohne diese Erweiterung

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

react_media ist ein Weg, React vor Exponential zu stellen: ein SSR-Dienst, der das media-Design exakt nachbildet und
auf PHP zurückfällt. Dieselben SDK-Pakete taugen auch für ein Frontend, dem sein ganzes Markup selbst gehört: eine
Vite-App, eine Next.js-Site, ein statischer Build. Diese Seite zeigt, welches Paket was tut und wie man anfängt.

## Die SDK-Pakete

Alle stehen unter MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later und werden von GitHub installiert, bis sie auf npm
liegen.

| Paket | Was es bietet | Von react_media genutzt |
|---|---|---|
| `@exponentialcms/client` | typisierter GraphQL-Client: `createClient`, `gql`, `request`, `execute` (Daten plus Cache-Tags, Schema-Hash, Request-ID), API-Schlüssel, Wiederholungen, Webhook-Empfänger | ja |
| `@exponentialcms/layouts` | `fetchLayout`, `createBlockRegistry`, `renderTree`, `layoutResponseHeaders`; `./react` mit `Layout`, `UnknownBlock`; `./edit` Live-Bearbeitung | ja (`fetchLayout`, `./edit`) |
| `@exponentialcms/write` | typisierte Mutationen: `createWriter` -> `createContent`, `updateContent`, `publishDraft` ... | ja (Editor) |
| `@exponentialcms/react` | `ExponentialProvider`, `useQuery`, `<RichText>`, `<ExpImage>` | installiert, nicht importiert |
| `@exponentialcms/query` | Abfrage-Bausteine: `nodeQuery`, `childrenQuery`, `searchQuery`, `walkChildren`, `collectChildren` | installiert, nicht importiert |
| `@exponentialcms/richtext` | `parseRichText`, `toHtml`, `toMarkdown`, `toText` | installiert, nicht importiert |

```bash
npm i @exponentialcms/client @exponentialcms/react @exponentialcms/richtext
```

## Eine neue App in fünf Minuten

Der eigene Starter des SDK (nicht Teil dieses Repositorys):

```bash
npx github:se7enxweb/create-exponentialcms my-site --sdk-source github --framework react \
  --url https://www.example.com --siteaccess site --yes
cd my-site && npm install && npm run dev
```

## Eine Seite mit den React-Hooks

Ein Beispiel für eine eigene App (nach der README von `@exponentialcms/react`, angepasst):

```tsx
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery, RichText } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });

function Page({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<{ node: { name: string; body?: { xml: string } } | null }>(
    `query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article { body { xml } } } }`,
    { alias },
  );
  if (loading) return <p>Loading</p>;
  if (error || !data?.node) return <p>Not found</p>;
  return <article><h1>{data.node.name}</h1>{data.node.body && <RichText xml={data.node.body.xml} headingOffset={1} />}</article>;
}

export default () => <ExponentialProvider client={client}><Page alias="about" /></ExponentialProvider>;
```

`useQuery` läuft im Browser. Auf einem Server (Node.js-SSR, React Server Components, Next.js) den Client direkt
aufrufen, wie `ssr/src/data.ts` es mit `client.execute()` tut.

## Layout-Blöcke mit einer Registry

```tsx
import { createBlockRegistry, fetchLayout } from '@exponentialcms/layouts';
import { Layout, UnknownBlock, type BlockProps } from '@exponentialcms/layouts/react';

function Title({ block }: BlockProps) { return <h1>{block.parameters['title']}</h1>; }
const registry = createBlockRegistry({ blocks: { title: Title }, fallback: UnknownBlock });
const { layout } = await fetchLayout(client, { urlAlias: 'fit-healthy' });
// <Layout layout={layout} registry={registry} />
```

react_media nutzt die Registry nicht: Es braucht das exakte Wrapper-Markup von media; `ssr/src/explayouts/Layout.tsx`
verzweigt daher mit einem `switch`. Ein eigenes Design kann beides verwenden.

## Was man übernimmt, wenn man das Modell von react_media verlässt

| react_media liefert | Eine Headless-App braucht selbst |
|---|---|
| die PHP-Seite von media als Rückfall für jede Seite | eine 404- oder Fehlerseite für jeden Fall, den sie nicht behandelt |
| die Stylesheets von media, unverändert | ein Designsystem |
| Anmeldung, Registrierung, Suche, Shop, Kontaktformulare von PHP | eigene Formulare gegen die API oder Links in einen PHP-Siteaccess |
| Leerungen über den Webhook des Kernels | dasselbe: `createWebhookReceiver` des Clients oder `layoutResponseHeaders` für ein CDN |

## Siehe auch

- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Von Next.js kommend](von-nextjs.md)
- [Von einer Vite-SPA kommend](von-vite-spa.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Bitte forken!](forken.md)
