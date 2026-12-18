# Umstieg von Svelte

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Svelte kompiliert Komponenten zu kleinem, direktem DOM-Code, und SvelteKit ergänzt Routing, Loader und SSR. React
arbeitet zur Laufzeit mit einem virtuellen DOM. Die Konzepte passen gut zusammen; die größte Umstellung ist, dass
Zustandsänderungen ausdrücklich geschrieben werden.

## Die Zuordnung

| Svelte / SvelteKit | react_media |
|---|---|
| `.svelte`-Komponente | eine Funktionskomponente in `.tsx` |
| `export let prop` / `$props()` | typisierte Funktionsparameter |
| `let count = 0` (reaktiv) / `$state` | `const [count, setCount] = useState(0)` |
| Reaktive Anweisungen `$:` / `$derived` | beim Rendern berechnete Werte |
| `onMount` | `useEffect(() => { ... }, [])` |
| `{#if}`, `{#each}` | `&&` oder ternärer Operator, `.map()` mit `key` |
| `class:active={open}` | `className={open ? 'active' : undefined}` |
| `load` in `+page.server.ts` | die Loader in `ssr/src/data.ts` |
| `error(404)` | `NotMine`: die Seite geht an PHP-media |
| `redirect(302, ...)` | `Redirect` (verwendet für `ng_person`) |
| Form Actions | Formulare senden an den Kernel |
| `adapter-node` | der Dienst ist ein eigener Node-HTTP-Server |

## Was bleibt

- **Standardmäßig SSR, danach Hydration.** Das Modell von SvelteKit passt: HTML vom Server, dann übernimmt der Browser.
- **Loader auf dem Server.** Die Daten liegen bereit, bevor Markup entsteht.
- **Vite.** Dasselbe Werkzeug baut hier beide Bundles.

## Was nicht bleibt

- **Keine Compiler-Magie.** Eine geänderte Variable aktualisiert die Seite nicht; der Setter des Zustands muss
  aufgerufen werden.
- **Größere Laufzeit.** React bringt seine Laufzeit in den Browser mit; zur Bundle-Größe siehe [Performance](performance.md).
- **Keine Client-Navigation.** Der Router von SvelteKit wechselt Seiten im Browser; hier ist jeder Link ein
  Seitenaufruf.

## Svelte auf denselben Inhalten

`@exponentialcms/layouts` beschreibt Komponenten für Svelte 4 und Svelte 5 (ohne Runes) zum Kopieren aus
`examples/svelte/`, ohne Svelte-Compiler im Paket. Ein Svelte-Frontend auf derselben API ist ein eigenes Projekt;
siehe [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md).

## Eine kleine Übersetzung

```svelte
<!-- Svelte -->
<button on:click={() => (open = !open)} class:active={open}>Menu</button>
```

```tsx
// React
const [open, setOpen] = useState(false);
<button type="button" onClick={() => setOpen(!open)} className={open ? 'active' : undefined}>Menu</button>
```

Das dient nur der Veranschaulichung; der echte Menü-Button steht in `ssr/src/pagelayout/Header.tsx` und setzt die
Klassennamen von media.

## Checkliste für die erste Stunde

1. `Header.tsx` lesen und die Zustände zählen; überlegen, wie sie in Svelte aussähen.
2. `loadPage()` lesen, als wäre es eine `load`-Funktion in `+page.server.ts`.
3. Bauen, starten und eine Seite abrufen; die Antwort-Header lesen.
4. Eine Adresse abrufen, die React nicht rendert, und `X-Exp-SSR-Reason` lesen.
5. [Konzepte für Einsteiger](konzepte-einsteiger.md) lesen.

## Siehe auch

- [Komponenten und Props](komponenten-und-props.md)
- [Zustand verwalten](zustand.md)
- [Umstieg von Vue](von-vue.md)
- [Performance](performance.md)
