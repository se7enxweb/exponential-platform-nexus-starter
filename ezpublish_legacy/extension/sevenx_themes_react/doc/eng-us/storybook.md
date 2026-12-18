# Storybook

> Level: Intermediate · [All guides](index.md)

Storybook is where many React teams build and review components in isolation. react_media does not ship a Storybook,
but its components are a good fit: they are pure functions of plain, serializable props (`PageData`, `FullData`,
`BlockData`, `Item` in `ssr/src/types.ts`) and fetch nothing themselves. This page shows how to set one up in a fork.

## Why the components are easy to isolate

- Data loading happens in `ssr/src/data.ts` only. Components receive finished data; there is no hook that calls the
  API, so a story needs no mock server.
- The props are JSON. A real page's props are in every rendered page, in `<script type="application/json"
  id="exp-react-data">`, so you can copy real fixtures from a running site.
- The CSS is media's. Load media's stylesheets in Storybook's preview and the components look as they do on the site.

## Getting real fixtures

```bash
curl -s https://www.example.com/react/recipes \
  | sed -n 's/.*<script type="application\/json" id="exp-react-data">\(.*\)<\/script>.*/\1/p' \
  > ssr/stories/fixtures/recipes.json
```

The file holds `{ "doc": ..., "page": ... }`. `page.full` is a `FullData`, `page.zones[].blocks[]` are `BlockData`,
and each block's `items` are `Item`s. The data is public (the page shows it to every visitor), but check it before you
commit it to a public repository.

## Setup in a fork

Not shipped; an example. In `ssr/`:

```bash
npx storybook@latest init --type react --builder vite
```

`.storybook/preview.ts`: link media's stylesheets. They are the files `theme.ts` reads from media's page head; take
the `doc.stylesheets` array from the fixture, which holds exactly those paths, and prefix them with your site's origin.

```ts
import fixture from '../stories/fixtures/recipes.json';
for (const href of fixture.doc.stylesheets) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://www.example.com${href}`;
  document.head.append(link);
}
```

A story for a full view:

```tsx
// ssr/stories/FullView.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FullView } from '../src/content/full';
import fixture from './fixtures/article.json';

const meta: Meta<typeof FullView> = { component: FullView };
export default meta;

export const Article: StoryObj<typeof FullView> = {
  args: { full: fixture.page.full, href: fixture.page.href },
};
export const WithoutImage: StoryObj<typeof FullView> = {
  args: { full: { ...fixture.page.full, image: null }, href: fixture.page.href },
};
```

For block views, render `Block` from `src/explayouts/Layout.tsx` with one block of a fixture's zones; it needs the
context (`ctx`) that `Layout` builds from the page, so a small wrapper that renders `Layout` with a page holding only
that block is often simpler.

## Keep Storybook out of the service

- Put stories and fixtures outside `src/`, or exclude them in `tsconfig.json`; `npm run typecheck` includes `src`.
- Storybook's dependencies are dev dependencies; the built `dist/` bundles only what `server.ts` and `client.tsx` import.
- A story is no substitute for parity: a component that looks right in Storybook can still differ from media's markup.
  Run `exp:react:parity` before a deploy ([Testing](testing.md)).

## See also

- [Components and props](components-and-props.md)
- [Testing](testing.md)
- [Theming and CSS](theming-and-css.md)
- [Writing a new page type](writing-a-new-page-type.md)
