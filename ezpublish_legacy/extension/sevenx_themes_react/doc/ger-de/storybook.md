# Storybook

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

In Storybook bauen und prüfen viele React-Teams ihre Komponenten isoliert. react_media bringt kein Storybook mit, seine
Komponenten eignen sich aber gut dafür: Sie sind reine Funktionen schlichter, serialisierbarer Props (`PageData`,
`FullData`, `BlockData`, `Item` in `ssr/src/types.ts`) und laden selbst nichts. Diese Seite zeigt die Einrichtung in
einem Fork.

## Warum sich die Komponenten leicht isolieren lassen

- Daten werden nur in `ssr/src/data.ts` geladen. Komponenten bekommen fertige Daten; kein Hook ruft die API auf, eine
  Story braucht also keinen Mock-Server.
- Die Props sind JSON. Die Props einer echten Seite stehen in jeder gerenderten Seite, in
  `<script type="application/json" id="exp-react-data">`; echte Fixtures lassen sich also von einer laufenden Site kopieren.
- Das CSS ist das von media. Werden die Stylesheets von media in der Storybook-Vorschau geladen, sehen die Komponenten
  aus wie auf der Site.

## Echte Fixtures holen

```bash
curl -s https://www.example.com/react/recipes \
  | sed -n 's/.*<script type="application\/json" id="exp-react-data">\(.*\)<\/script>.*/\1/p' \
  > ssr/stories/fixtures/recipes.json
```

Die Datei enthält `{ "doc": ..., "page": ... }`. `page.full` ist ein `FullData`, `page.zones[].blocks[]` sind
`BlockData`, und die `items` jedes Blocks sind `Item`s. Die Daten sind öffentlich (die Seite zeigt sie jedem Besucher),
vor dem Commit in ein öffentliches Repository aber trotzdem durchsehen.

## Einrichtung im Fork

Nicht im Lieferumfang; ein Beispiel. In `ssr/`:

```bash
npx storybook@latest init --type react --builder vite
```

`.storybook/preview.ts`: die Stylesheets von media verlinken. Es sind die Dateien, die `theme.ts` aus dem Seitenkopf
von media liest; das Array `doc.stylesheets` der Fixture enthält genau diese Pfade, die nur noch den Origin der Site
brauchen.

```ts
import fixture from '../stories/fixtures/recipes.json';
for (const href of fixture.doc.stylesheets) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://www.example.com${href}`;
  document.head.append(link);
}
```

Eine Story für eine Vollansicht:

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

Für Blockansichten `Block` aus `src/explayouts/Layout.tsx` mit einem Block aus den Zonen einer Fixture rendern. Er
braucht den Kontext (`ctx`), den `Layout` aus der Seite baut; oft ist ein kleiner Wrapper einfacher, der `Layout` mit
einer Seite rendert, die nur diesen Block enthält.

## Storybook aus dem Dienst heraushalten

- Stories und Fixtures außerhalb von `src/` ablegen oder in `tsconfig.json` ausschließen; `npm run typecheck` prüft `src`.
- Die Abhängigkeiten von Storybook sind Dev-Abhängigkeiten; das gebaute `dist/` bündelt nur, was `server.ts` und
  `client.tsx` importieren.
- Eine Story ersetzt keine Parität: Eine Komponente, die in Storybook stimmt, kann trotzdem vom Markup von media
  abweichen. Vor dem Ausliefern `exp:react:parity` ausführen ([Testen](testen.md)).

## Siehe auch

- [Komponenten und Props](komponenten-und-props.md)
- [Testen](testen.md)
- [Theming und CSS](theming-und-css.md)
- [Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md)
