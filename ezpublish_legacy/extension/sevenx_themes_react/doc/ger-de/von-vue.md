# Umstieg von Vue

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Vue und React lösen dieselben Probleme mit anderer Syntax. Wer Vue 3 (und vielleicht Nuxt) kennt, findet hier die
meisten Ideen wieder; die Unterschiede liegen bei Templates gegenüber JSX und darin, wie Reaktivität geschrieben wird.

## Die Zuordnung

| Vue / Nuxt | react_media |
|---|---|
| Single-File-Component (`.vue`) | eine Funktionskomponente in einer `.tsx`-Datei |
| `<template>` mit `v-if`, `v-for` | JSX mit `&&`, ternärem Operator und `.map()` |
| `props` / `defineProps` | Funktionsparameter mit TypeScript-Typen (`{ page }: { page: PageData }`) |
| `ref()`, `reactive()` | `useState()` |
| `computed()` | ein einfaches `const`, beim Rendern berechnet (oder `useMemo`) |
| `watch()` / `onMounted()` | `useEffect()` |
| `:class="{ active: open }"` | `className={open ? 'active' : undefined}` |
| Nuxt-Seiten und `useAsyncData` | die Loader in `ssr/src/data.ts`, vor dem Rendern |
| Nuxt-SSR plus Hydration | `renderToString` in `server.ts`, `hydrateRoot` in `client.tsx` |
| Pinia | nicht nötig: Seitendaten sind Props, Widget-Zustand ist lokal |
| `nuxt build` | `npm run build` (zwei Vite-Builds) |

## Was bleibt

- **Vite.** Dasselbe Build-Werkzeug, derselbe Konfigurationsstil (`vite.client.config.ts`, `vite.server.config.ts`).
- **Server-Rendering plus Hydration.** Konzepte und Stolperfallen (Browser-APIs beim SSR, Abweichungen beim
  Hydrieren) sind dieselben wie bei Nuxt.
- **Denken in Komponenten.** Kleine Komponenten mit klaren Props; die Templates von media lassen sich eins zu eins
  abbilden.

## Was nicht bleibt

- **Keine Templates.** JSX ist JavaScript, Direktiven gibt es nicht. Attribute stehen in camelCase (`className`,
  `tabIndex`).
- **Keine automatische Reaktivität.** Zustandsänderungen laufen über Setter; ein verändertes Objekt löst kein neues
  Rendern aus.
- **Kein Vue auf diesen Seiten.** react_media ist reines React.

## Vue auf denselben Inhalten

Das SDK ist framework-neutral. `@exponentialcms/layouts` hat Vue-Bindings (`./vue` mit `ExpLayout` und
`UnknownBlock`), und `create-exponentialcms` legt mit `--framework vue` eine Vue-App an. Ein Vue-Frontend auf derselben
API ist ein eigenes Projekt; siehe [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md).

## Eine kleine Übersetzung

```vue
<!-- Vue -->
<li v-for="item in items" :key="item.id" :class="{ active: item.active }">
  <a :href="item.href">{{ item.name }}</a>
</li>
```

```tsx
// React, in der Form von MainMenu in ssr/src/pagelayout/Header.tsx (vereinfacht)
{items.map((item) => (
  <li key={item.id} className={item.active ? 'active' : undefined}>
    <a href={item.href}>{item.name}</a>
  </li>
))}
```

## Checkliste für die erste Stunde

1. `MainMenu` und `ColorMode` in `ssr/src/pagelayout/Header.tsx` lesen.
2. Die `useEffect`-Aufrufe finden und ihre Entsprechung in Vue benennen.
3. Den Dienst bauen und starten; die Startseite abrufen.
4. [Komponenten und Props](komponenten-und-props.md) und [Zustand verwalten](zustand.md) lesen.
5. Für eigene Projekte das Vue-Beispiel in der README von `@exponentialcms/layouts` ansehen.

## Siehe auch

- [Komponenten und Props](komponenten-und-props.md)
- [Zustand verwalten](zustand.md)
- [Umstieg von Svelte](von-svelte.md)
- [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md)
