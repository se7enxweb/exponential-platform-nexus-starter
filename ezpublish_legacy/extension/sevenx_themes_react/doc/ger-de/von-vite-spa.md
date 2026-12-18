# Umstieg von Create React App oder einer Vite-SPA

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Wer Single-Page-Apps gebaut hat, kennt das Muster: eine `index.html`, ein Bundle, das JSON lädt und alles im Browser
rendert, dazu ein Client-Router. Diese Seite überträgt dieses Wissen auf react_media, wo React zuerst auf dem Server
rendert und der Browser nur hydriert.

## Die Zuordnung

| In der SPA | In react_media |
|---|---|
| `index.html` mit leerem `<div id="root">` | `Document.tsx` rendert das ganze `<html>` auf dem Server |
| `createRoot(el).render(<App />)` | `hydrateRoot(document, <Document doc page />)` in `ssr/src/client.tsx` |
| React Router / TanStack Router | kein Client-Router; der URL-Alias im Inhaltsbaum bestimmt die Seite, jede Navigation lädt die Seite neu |
| `useEffect` + `fetch` / React Query | Daten lädt der Server in `ssr/src/data.ts` (`loadPage()`) und gibt sie als JSON in `#exp-react-data` an den Browser |
| `.env` mit `VITE_API_URL` | `EXP_SSR_*`-Umgebungsvariablen des Node-Dienstes ([Konfigurationsreferenz](konfigurationsreferenz.md)) |
| `vite build` nach `dist/` und statisches Hosting | zwei Vite-Builds (`vite.client.config.ts`, `vite.server.config.ts`), ein Node-Dienst auf 127.0.0.1 |
| Eigenes CSS | die Stylesheets von media, unverändert verlinkt |
| 404-Route | eine Seite, die der Dienst nicht rendern kann, übernimmt das PHP-Design media |

## Was bleibt

- Komponenten, Props, Hooks, `useState`, `useEffect`, `useRef`: die interaktiven Teile (Hauptmenü, Farbmodus,
  Suchfeld, Benutzermenü, Cookie-Steuerung) sind gewöhnliche React-Komponenten in `ssr/src/pagelayout/`.
- TypeScript im Strict-Modus, Vite als Build-Werkzeug, ES-Module.
- Testgewohnheiten: der Dienst hat Tests mit `node --test` in `ssr/test/`.

## Was nicht bleibt

- **Kein Datenladen im Browser.** Eine Komponente bekommt alles als Props aus `PageData` (`ssr/src/types.ts`). Nur
  das Editor-Chunk für angemeldete Redakteure spricht vom Browser aus mit der API.
- **Kein clientseitiges Routing.** Links sind echte `<a href>` auf URL-Aliase; der Server beantwortet jeden davon.
- **`window` gibt es beim Rendern nicht.** Code, der `document` oder `localStorage` anfasst, gehört in `useEffect`,
  so wie in `CookieControl.tsx`.
- **Das Markup ist vorgegeben.** react_media bildet das Markup von media Token für Token nach; `exp:react:parity`
  prüft das.

## Ein hilfreicher Perspektivwechsel

`loadPage()` ist der „Loader“, `PageData` sind die Props der ganzen App. Der erste Paint ist vollständiges HTML,
LCP und SEO hängen also nicht von JavaScript ab; die Hydration hängt nur noch Event-Handler an.

```bash
cd ssr
npm run deps && npm run typecheck && npm test && npm run build
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -sI http://127.0.0.1:7399/react/
```

## Wenn es trotzdem eine SPA sein soll

Auf derselben API lässt sich mit den SDK-Paketen (`@exponentialcms/client`, `@exponentialcms/react` mit `useQuery`)
eine SPA bauen, etwa mit `npx github:se7enxweb/create-exponentialcms my-site --sdk-source github --framework react`.
Das ist eine eigene App, nicht diese Erweiterung: siehe [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md).

## Checkliste für die erste Stunde

1. [Exponential-React-Konzepte](konzepte-einsteiger.md) lesen (Inhaltsbaum, Knoten, Siteaccesses).
2. Den Dienst wie oben bauen und starten; `/_ssr/health` aufrufen.
3. `ssr/src/client.tsx` (20 Zeilen) und `ssr/src/Document.tsx` lesen.
4. Einen Request durch `server.ts` -> `data.ts` -> `Document.tsx` verfolgen.
5. Einen Klassennamen in `pagelayout/Footer.tsx` ändern, neu bauen, mit `exp:react:parity` vergleichen und den
   Unterschied sehen.

## Siehe auch

- [Routing und URL-Aliase](routing-und-url-aliase.md)
- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Architektur](architektur.md)
