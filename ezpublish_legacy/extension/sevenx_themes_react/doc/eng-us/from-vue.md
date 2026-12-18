# Coming from Vue

> Level: Beginner · [All guides](index.md)

Vue and React solve the same problems with different syntax. If you know Vue 3 (and maybe Nuxt), most ideas here
will feel familiar; the differences are in templates versus JSX and in how reactivity is written.

## The map

| Vue / Nuxt | react_media |
|---|---|
| Single-file component (`.vue`) | a function component in a `.tsx` file |
| `<template>` with `v-if`, `v-for` | JSX with `&&`, ternaries and `.map()` |
| `props` / `defineProps` | function parameters typed with TypeScript (`{ page }: { page: PageData }`) |
| `ref()`, `reactive()` | `useState()` |
| `computed()` | a plain `const` computed during render (or `useMemo`) |
| `watch()` / `onMounted()` | `useEffect()` |
| `:class="{ active: open }"` | `className={open ? 'active' : undefined}` |
| Nuxt pages and `useAsyncData` | the loaders in `ssr/src/data.ts`, before render |
| Nuxt SSR + hydration | `renderToString` in `server.ts`, `hydrateRoot` in `client.tsx` |
| Pinia | not needed: page data is props, widget state is local |
| `nuxt build` | `npm run build` (two Vite builds) |

## What carries over

- **Vite.** Same build tool, same config style (`vite.client.config.ts`, `vite.server.config.ts`).
- **Server rendering plus hydration.** The concepts and the pitfalls (browser-only APIs during SSR, mismatches)
  are the same as in Nuxt.
- **Component thinking.** Small components with clear props; the media templates map one to one.

## What does not

- **No templates.** JSX is JavaScript; there are no directives. Attributes are camelCase (`className`, `tabIndex`).
- **No automatic reactivity.** State changes go through setters; a mutated object does not re-render.
- **No Vue on these pages.** react_media is React only.

## Vue on the same content

The SDK is framework-neutral. `@exponentialcms/layouts` has Vue bindings (`./vue` with `ExpLayout` and
`UnknownBlock`), and `create-exponentialcms` scaffolds a Vue app with `--framework vue`. A Vue front end on the
same API is a separate project; see [Headless beyond this extension](headless-beyond-this-extension.md).

## A small translation

```vue
<!-- Vue -->
<li v-for="item in items" :key="item.id" :class="{ active: item.active }">
  <a :href="item.href">{{ item.name }}</a>
</li>
```

```tsx
// React, the shape of MainMenu in ssr/src/pagelayout/Header.tsx (simplified)
{items.map((item) => (
  <li key={item.id} className={item.active ? 'active' : undefined}>
    <a href={item.href}>{item.name}</a>
  </li>
))}
```

## First hour checklist

1. Read `MainMenu` and `ColorMode` in `ssr/src/pagelayout/Header.tsx`.
2. Find the `useEffect` calls and name their Vue equivalents.
3. Build and start the service; request the front page.
4. Read [Components and props](components-and-props.md) and [State management](state-management.md).
5. Look at the Vue example in the `@exponentialcms/layouts` README for your own projects.

## See also

- [Components and props](components-and-props.md)
- [State management](state-management.md)
- [Coming from Svelte](from-svelte.md)
- [Headless beyond this extension](headless-beyond-this-extension.md)
