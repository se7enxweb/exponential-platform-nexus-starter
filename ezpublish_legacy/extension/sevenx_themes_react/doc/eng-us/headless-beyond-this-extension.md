# Headless beyond this extension

> Level: Intermediate · [All guides](index.md)

react_media is one way to put React in front of Exponential: an SSR service that copies the media design exactly
and falls back to PHP. The same SDK packages also serve a front end that owns its whole markup: a Vite app, a
Next.js site, a static build. This page shows which package does what and how to start.

## The SDK packages

All are MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later, installed from GitHub until they are on npm.

| Package | What it gives you | Used by react_media |
|---|---|---|
| `@exponentialcms/client` | typed GraphQL client: `createClient`, `gql`, `request`, `execute` (data plus cache tags, schema hash, request id), API keys, retries, webhook receiver | yes |
| `@exponentialcms/layouts` | `fetchLayout`, `createBlockRegistry`, `renderTree`, `layoutResponseHeaders`; `./react` with `Layout`, `UnknownBlock`; `./edit` live edit | yes (`fetchLayout`, `./edit`) |
| `@exponentialcms/write` | typed mutations: `createWriter` -> `createContent`, `updateContent`, `publishDraft` ... | yes (editor) |
| `@exponentialcms/react` | `ExponentialProvider`, `useQuery`, `<RichText>`, `<ExpImage>` | installed, not imported |
| `@exponentialcms/query` | query builders: `nodeQuery`, `childrenQuery`, `searchQuery`, `walkChildren`, `collectChildren` | installed, not imported |
| `@exponentialcms/richtext` | `parseRichText`, `toHtml`, `toMarkdown`, `toText` | installed, not imported |

```bash
npm i @exponentialcms/client @exponentialcms/react @exponentialcms/richtext
```

## Start a new app in five minutes

The SDK's own starter (not part of this repository):

```bash
npx github:se7enxweb/create-exponentialcms my-site --sdk-source github --framework react \
  --url https://www.example.com --siteaccess site --yes
cd my-site && npm install && npm run dev
```

## A page with the React hooks

An example for your own app (from the `@exponentialcms/react` README, adapted):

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

`useQuery` runs in the browser. On a server (Node.js SSR, React Server Components, Next.js), call the client
directly, as `ssr/src/data.ts` does with `client.execute()`.

## Layout blocks with a registry

```tsx
import { createBlockRegistry, fetchLayout } from '@exponentialcms/layouts';
import { Layout, UnknownBlock, type BlockProps } from '@exponentialcms/layouts/react';

function Title({ block }: BlockProps) { return <h1>{block.parameters['title']}</h1>; }
const registry = createBlockRegistry({ blocks: { title: Title }, fallback: UnknownBlock });
const { layout } = await fetchLayout(client, { urlAlias: 'fit-healthy' });
// <Layout layout={layout} registry={registry} />
```

react_media does not use the registry: it needs media's exact wrapper markup, so `ssr/src/explayouts/Layout.tsx`
dispatches with a `switch`. A design of your own can use either.

## What you take over when you leave react_media's model

| react_media gives you | A headless app has to bring its own |
|---|---|
| the PHP media page as the fallback for every page | a 404 or error page for every case it does not handle |
| media's stylesheets, unchanged | a design system |
| login, registration, search, shop, contact forms from PHP | its own forms against the API, or links into a PHP siteaccess |
| purges through the kernel's webhook | the same: `createWebhookReceiver` of the client, or `layoutResponseHeaders` for a CDN |

## See also

- [Hooks and API data](hooks-and-api-data.md)
- [Coming from Next.js](from-nextjs.md)
- [Coming from a Vite SPA](from-vite-spa.md)
- [GraphQL queries](graphql-queries.md)
- [Fork us please!](fork-us.md)
