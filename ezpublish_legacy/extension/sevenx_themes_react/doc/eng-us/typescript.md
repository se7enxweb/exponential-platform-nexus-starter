# TypeScript

> Level: Intermediate · [All guides](index.md)

The SSR service is strict TypeScript from end to end. This page shows the compiler settings, where the types come
from (the extension's own and the SDK's), and how to keep untyped GraphQL answers from leaking into components.

## The compiler settings

`ssr/tsconfig.json` is stricter than most templates:

| Option | Effect |
|---|---|
| `strict` | all strict checks |
| `noUncheckedIndexedAccess` | `array[i]` and `record[key]` are `T \| undefined` |
| `exactOptionalPropertyTypes` | `foo?: string` does not accept `undefined` written out |
| `verbatimModuleSyntax` | type-only imports must say `import type` |
| `noEmit` | `tsc` only checks; Vite builds |

Check it with:

```bash
cd ssr
npm run deps
npm run typecheck      # tsc --noEmit -p tsconfig.json
```

CI runs the same on Node.js 22 and 24.

## The extension's types

`ssr/src/types.ts` holds the page model: `PageData`, `FullData`, `Item`, `BlockData`, `ZoneData`, `ImageData`,
`MenuItem`, `SitemapData`, `TagCloudData` and `DocumentData`. Settings types live next to the code that reads them:
`ServiceConfig` in `ssr/src/lib.ts`, `SiteConfig` in `ssr/src/siteconfig.ts`.

## The SDK's types

The imports the service uses are typed:

```ts
import { apiKey, createClient, ExponentialGraphQLError, type ExponentialClient, type FetchLike } from '@exponentialcms/client';
import { fetchLayout, type LayoutBlock } from '@exponentialcms/layouts';
```

For queries of your own, `@exponentialcms/client` offers `gql<Data, Variables>` so `client.request()` returns typed
data:

```ts
import { createClient, gql } from '@exponentialcms/client';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'react' });
const About = gql<{ node: { name: string } | null }, { alias: string }>`
  query About($alias: String) { node(urlAlias: $alias) { name } }`;
const { node } = await client.request(About, { alias: 'about' });
```

`client.execute()` also returns `schemaHash`; when it changes, regenerate or recheck your types.

## Raw answers: narrow, then map

`data.ts` treats every GraphQL answer as `Record<string, unknown>` (`type Raw`) and narrows with small guards before
anything reaches a component:

```ts
function str(v: unknown): string | null {
  return typeof v === 'string' && v !== '' ? v : null;
}
```

`toItem()`, `toFull()` and `toBlock()` turn raw answers into the typed model. Components only see `PageData`. In a
fork, keep this boundary: it is what keeps a renamed field from crashing a render with `undefined`.

## Tests against the build

The tests in `ssr/test/*.test.mjs` are plain JavaScript that import the built files (`dist/lib.js` and the
others), so they test what is deployed. `npm test` builds first.

## Pitfalls

- **`noUncheckedIndexedAccess` makes you write `?? ''`.** That is the point: a missing menu item or block parameter
  should not throw during SSR.
- **Types do not prove the schema.** A class without a field still makes the whole query fail at run time; see the
  fallback loop in `pageExtras()` in `data.ts`.
- **Keep `PageData` JSON-safe.** The type system will not stop you from adding a `Date`; hydration will.

## See also

- [Components and props](components-and-props.md)
- [GraphQL queries](graphql-queries.md)
- [Testing](testing.md)
- [React and Node versions](react-and-node-versions.md)
