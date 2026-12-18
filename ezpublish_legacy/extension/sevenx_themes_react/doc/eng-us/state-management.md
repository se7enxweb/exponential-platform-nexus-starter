# State management

> Level: Intermediate · [All guides](index.md)

Redux, Zustand, Jotai, TanStack Query, React context: React developers bring a state library to most projects.
react_media needs almost none of that, because the server renders each page complete and the browser only hydrates
it. This page shows where state lives today and how to add more in a fork without fighting the SSR model.

## The three kinds of state in react_media

| Kind | Where it lives | Example |
|---|---|---|
| Page data | rendered on the server into `PageData`, serialized into `<script id="exp-react-data">`, read once by `client.tsx` | the node, the layout's zones and blocks, the menus |
| UI state | `useState` and `useRef` inside a component | the open main menu, the search box, the user menu, the cookie panel, the sushi bar's slide |
| Persistent preferences | cookies and `localStorage`, written by event handlers | the color mode (`exp_media_theme`, `exp-media-theme`), the cookie choice (`ng-cc-consent`) |

There is no global store, no context provider and no client-side cache of API data. Every navigation is a full page
load, so page data never has to be kept in sync with a later page.

## Page data is read-only

`client.tsx` parses the JSON and passes it to `hydrateRoot(document, <Document doc={doc} page={page} />)`. Treat
`page` as immutable props. Changing it in the browser makes the next render differ from the server's HTML, which is
exactly a hydration mismatch ([Hydration mismatches](hydration-mismatches.md)).

## UI state: the pattern the code uses

Interactive parts keep their state local, start "closed" on the server, and open only after an event or an effect:

```tsx
// ssr/src/pagelayout/CookieControl.tsx
const [open, setOpen] = useState(false);       // the server renders it hidden
useEffect(() => {
  if (storedChoice() === null || window.location.hash === '#cookie-settings') setOpen(true);
}, []);
```

Reading `document.cookie` during render would break hydration; reading it in `useEffect` is safe because effects run
only in the browser, after hydration.

## Adding a store in a fork

You can add Zustand, Redux or a context provider in your fork. Keep three rules:

1. **Same initial state on server and client.** Create the store from `page` (or from constants), never from
   `window`, `localStorage` or the time of day during render.
2. **One store per request on the server.** `server.ts` renders many pages in one process; a module-level store would
   leak one visitor's state into another page. Create it inside `Document` (or pass it through props), not at import time.
3. **Nothing private in the page data.** The JSON in `#exp-react-data` is public, and the rendered page is cached and
   shared between visitors (`Cache-Control: public, max-age=60` for anonymous visitors).

Example for a fork (not shipped):

```tsx
const FavoritesContext = createContext<{ ids: number[]; toggle(id: number): void } | null>(null);

function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);       // empty on the server and at hydration
  useEffect(() => setIds(JSON.parse(localStorage.getItem('favorites') ?? '[]')), []);
  const toggle = (id: number) => setIds((xs) => { const next = xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id];
    localStorage.setItem('favorites', JSON.stringify(next)); return next; });
  return <FavoritesContext.Provider value={{ ids, toggle }}>{children}</FavoritesContext.Provider>;
}
```

## Server data in the browser

If a fork needs fresh data in the browser (a "load more" list, a live count), `useQuery` of `@exponentialcms/react`
runs queries in the browser with `data`, `loading`, `error` and `refetch()`. It is a dependency of `ssr/package.json`
but not used by react_media today; see [Hooks and API data](hooks-and-api-data.md).

## See also

- [Hooks and API data](hooks-and-api-data.md)
- [Data fetching and caching](data-fetching-and-caching.md)
- [Hydration mismatches](hydration-mismatches.md)
- [Auth and sessions](auth-and-sessions.md)
