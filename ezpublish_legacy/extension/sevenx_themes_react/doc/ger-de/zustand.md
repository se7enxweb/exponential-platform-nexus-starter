# Zustandsverwaltung

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Redux, Zustand, Jotai, TanStack Query, React Context: Die meisten React-Projekte bringen eine Bibliothek für den
Zustand mit. react_media braucht davon fast nichts, denn der Server rendert jede Seite vollständig, und der Browser
hydriert sie nur. Diese Seite zeigt, wo der Zustand heute liegt und wie sich in einem Fork mehr ergänzen lässt, ohne
gegen das SSR-Modell zu arbeiten.

## Die drei Arten von Zustand in react_media

| Art | Wo er liegt | Beispiel |
|---|---|---|
| Seitendaten | auf dem Server in `PageData` gerendert, in `<script id="exp-react-data">` serialisiert, einmal von `client.tsx` gelesen | der Knoten, Zonen und Blöcke des Layouts, die Menüs |
| UI-Zustand | `useState` und `useRef` in einer Komponente | offenes Hauptmenü, Suchfeld, Benutzermenü, Cookie-Panel, die Folie der Sushi-Bar |
| Dauerhafte Einstellungen | Cookies und `localStorage`, von Event-Handlern geschrieben | der Farbmodus (`exp_media_theme`, `exp-media-theme`), die Cookie-Wahl (`ng-cc-consent`) |

Es gibt keinen globalen Store, keinen Context-Provider und keinen clientseitigen Cache für API-Daten. Jede Navigation
lädt die ganze Seite; Seitendaten müssen also nie mit einer späteren Seite abgeglichen werden.

## Seitendaten sind nur lesbar

`client.tsx` liest das JSON und übergibt es an `hydrateRoot(document, <Document doc={doc} page={page} />)`. `page`
ist als unveränderliche Props zu behandeln. Wer es im Browser ändert, bekommt einen Render, der vom HTML des Servers
abweicht, also genau einen Hydration-Fehler ([Hydration-Fehler](hydration-fehler.md)).

## UI-Zustand: das Muster im Code

Interaktive Teile halten ihren Zustand lokal, starten auf dem Server „geschlossen“ und öffnen sich erst nach einem
Ereignis oder in einem Effekt:

```tsx
// ssr/src/pagelayout/CookieControl.tsx
const [open, setOpen] = useState(false);       // der Server rendert es verborgen
useEffect(() => {
  if (storedChoice() === null || window.location.hash === '#cookie-settings') setOpen(true);
}, []);
```

`document.cookie` während des Renderns zu lesen, bräche die Hydration; in `useEffect` ist es sicher, denn Effekte
laufen nur im Browser, nach der Hydration.

## Einen Store im Fork ergänzen

Zustand, Redux oder ein Context-Provider lassen sich im Fork ergänzen. Dabei gelten drei Regeln:

1. **Gleicher Anfangszustand auf Server und Client.** Den Store aus `page` (oder aus Konstanten) erzeugen, nie
   während des Renderns aus `window`, `localStorage` oder der Uhrzeit.
2. **Ein Store pro Request auf dem Server.** `server.ts` rendert viele Seiten in einem Prozess; ein Store auf
   Modulebene trüge den Zustand eines Besuchers in eine andere Seite. Ihn in `Document` erzeugen (oder per Props
   durchreichen), nicht beim Import.
3. **Nichts Privates in den Seitendaten.** Das JSON in `#exp-react-data` ist öffentlich, und die gerenderte Seite wird
   gecacht und an alle Besucher ausgeliefert (`Cache-Control: public, max-age=60` für anonyme Besucher).

Beispiel für einen Fork (nicht im Lieferumfang):

```tsx
const FavoritesContext = createContext<{ ids: number[]; toggle(id: number): void } | null>(null);

function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);       // leer auf dem Server und bei der Hydration
  useEffect(() => setIds(JSON.parse(localStorage.getItem('favorites') ?? '[]')), []);
  const toggle = (id: number) => setIds((xs) => { const next = xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id];
    localStorage.setItem('favorites', JSON.stringify(next)); return next; });
  return <FavoritesContext.Provider value={{ ids, toggle }}>{children}</FavoritesContext.Provider>;
}
```

## Serverdaten im Browser

Braucht ein Fork frische Daten im Browser (eine „Mehr laden“-Liste, einen Live-Zähler), führt `useQuery` aus
`@exponentialcms/react` Abfragen im Browser aus, mit `data`, `loading`, `error` und `refetch()`. Das Paket steht in
`ssr/package.json`, wird von react_media heute aber nicht verwendet; siehe [Hooks und API-Daten](hooks-und-api-daten.md).

## Siehe auch

- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Anmeldung und Sessions](anmeldung-und-sessions.md)
