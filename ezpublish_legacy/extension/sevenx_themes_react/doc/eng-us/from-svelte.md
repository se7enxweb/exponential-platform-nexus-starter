# Coming from Svelte

> Level: Beginner · [All guides](index.md)

Svelte compiles components to small, direct DOM code, and SvelteKit adds routing, loaders and SSR. React works at
run time with a virtual DOM. The concepts line up well; the main adjustment is writing state updates explicitly.

## The map

| Svelte / SvelteKit | react_media |
|---|---|
| `.svelte` component | a function component in `.tsx` |
| `export let prop` / `$props()` | typed function parameters |
| `let count = 0` (reactive) / `$state` | `const [count, setCount] = useState(0)` |
| `$:` reactive statements / `$derived` | values computed during render |
| `onMount` | `useEffect(() => { ... }, [])` |
| `{#if}`, `{#each}` | `&&` or ternaries, `.map()` with `key` |
| `class:active={open}` | `className={open ? 'active' : undefined}` |
| `+page.server.ts` `load` | the loaders in `ssr/src/data.ts` |
| `error(404)` | `NotMine`: the page goes to PHP media |
| `redirect(302, ...)` | `Redirect` (used for `ng_person`) |
| `form actions` | forms post to the kernel |
| `adapter-node` | the service is its own Node HTTP server |

## What carries over

- **SSR by default, hydration after.** SvelteKit's model matches: HTML from the server, then the browser takes over.
- **Loaders on the server.** Data is ready before any markup is written.
- **Vite.** The same tool builds both bundles here.

## What does not

- **No compiler magic.** A change to a variable does not update the page; call the state setter.
- **Larger runtime.** React ships its runtime to the browser; see [Performance](performance.md) for the bundle view.
- **No client navigation.** SvelteKit's router does client-side transitions; here every link is a page load.

## Svelte on the same content

`@exponentialcms/layouts` documents Svelte 4 and Svelte 5 (non-runes mode) components to copy from its
`examples/svelte/`, without a Svelte compiler in the package. A Svelte front end on the same API is a separate
project; see [Headless beyond this extension](headless-beyond-this-extension.md).

## A small translation

```svelte
<!-- Svelte -->
<button on:click={() => (open = !open)} class:active={open}>Menu</button>
```

```tsx
// React
const [open, setOpen] = useState(false);
<button type="button" onClick={() => setOpen(!open)} className={open ? 'active' : undefined}>Menu</button>
```

This is an illustration; the real menu button is in `ssr/src/pagelayout/Header.tsx` and sets media's class names.

## First hour checklist

1. Read `Header.tsx` and count the pieces of state; compare with how you would write them in Svelte.
2. Read `loadPage()` as a `+page.server.ts` load function.
3. Build, start and request a page; read the response headers.
4. Request an address React does not render and read `X-Exp-SSR-Reason`.
5. Read [Concepts: beginner's guide](concepts-beginners-guide.md).

## See also

- [Components and props](components-and-props.md)
- [State management](state-management.md)
- [Coming from Vue](from-vue.md)
- [Performance](performance.md)
