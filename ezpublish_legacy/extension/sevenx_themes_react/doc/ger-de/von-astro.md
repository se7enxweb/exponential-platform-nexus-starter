# Umstieg von Astro und Islands

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Astro rendert HTML auf dem Server und liefert JavaScript nur für die Islands, die es brauchen. react_media kommt dem im
Ergebnis nahe (zuerst vollständiges HTML, kleine interaktive Teile), nutzt aber klassische vollständige Hydration:
das ganze Dokument ist ein einziger React-Baum.

## Die Zuordnung

| Astro | react_media |
|---|---|
| `.astro`-Seiten in `src/pages/` | keine Datei-Routen; URL-Aliase des Inhaltsbaums, zerlegt von `parseRequestPath()` |
| Datenabruf im Frontmatter | `loadPage()` in `ssr/src/data.ts` |
| Islands mit `<Component client:load />` | das ganze Dokument hydriert: `hydrateRoot(document, <Document />)` |
| `client:only`, `client:visible` | nicht vorhanden; Code nur für den Browser läuft in `useEffect` |
| Standardmäßig kein JS | ein Browser-Bundle, dazu ein eigenes Editor-Chunk nur für angemeldete Redakteure |
| Content Collections | der Inhaltsbaum von Exponential, gelesen über GraphQL |
| SSR-Adapter (`@astrojs/node`) | der Dienst ist selbst ein Node-HTTP-Server (`node dist/server.js`) |
| `Astro.redirect()` | `Redirect` in `data.ts` |
| Layouts in `src/layouts/` | `Document.tsx` und das Exponential-Layouts-Layout der Seite |

## Was bleibt

- **HTML zuerst.** Jede React-Seite ist vollständig, bevor ein Skript läuft; das Cookie-Banner bleibt ohne
  JavaScript sogar verborgen, wie bei media.
- **Kleine interaktive Teile.** Hauptmenü, Farbmodus, Suchfeld, Benutzermenü, Sushi-Bar und Cookie-Steuerung sind die
  einzigen Stellen mit Zustand.
- **Extras nur bei Bedarf.** Der Editor ist ein dynamisches `import('./edit/index.js')`, das Besucher nie laden.

## Was nicht bleibt

- **Keine partielle Hydration.** React hydriert den ganzen Baum; das Markup muss also überall zwischen Server und
  Browser übereinstimmen, nicht nur in Islands. Siehe [Hydration-Fehler](hydration-fehler.md).
- **Keine Framework-Wahl pro Komponente.** Es gibt nur React.
- **Die Daten für die Hydration stehen in der Seite** als JSON (`#exp-react-data`): das ganze `PageData`, nicht nur
  das, was Islands brauchen würden.

## Islands im eigenen Frontend

`@exponentialcms/layouts` bringt Beispielkomponenten für Astro mit (zum Kopieren aus `examples/`), und das SDK läuft
im Servercode von Astro. Wer Islands will, baut ein Astro-Frontend auf derselben API; siehe
[Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md). Eine Umstellung von react_media selbst auf
Islands ist im Code derzeit nicht geplant.

## Checkliste für die erste Stunde

1. Den Quelltext einer React-Seite ansehen: `#exp-react-data` und das einzige `<script type="module">` finden.
2. `ssr/src/client.tsx` und den dynamischen Import des Editors lesen.
3. JavaScript abschalten und durch eine Seite klicken: alles außer den interaktiven Elementen funktioniert.
4. [Performance](performance.md) lesen, dort geht es um die Bundle-Größe.
5. [Konzepte für Einsteiger](konzepte-einsteiger.md) lesen.

## Siehe auch

- [Performance](performance.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Layouts und Blöcke](layouts-und-bloecke.md)
- [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md)
