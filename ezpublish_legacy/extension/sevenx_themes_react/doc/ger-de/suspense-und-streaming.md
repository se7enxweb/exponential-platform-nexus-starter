# Suspense und Streaming

> Stufe: Profi · [Alle Leitfäden](index.md)

React 19 kann HTML streamen, auf Daten warten (Suspense) und Server Components rendern. react_media nutzt heute
nichts davon, und zwar mit Absicht. Diese Seite beschreibt, was der Dienst stattdessen tut, warum, und was sich
ändert, wenn ein Fork streamen will.

## Was der Dienst tut

`produce()` in `ssr/src/server.ts` wartet auf alle Daten und rendert dann das ganze Dokument in einen String:

```ts
const html = `<!DOCTYPE html>${renderToString(createElement(Document, { doc, page }))}`;
```

Es gibt kein `renderToPipeableStream`, keine `<Suspense>`-Grenze, die auf dem Server auf Daten wartet, und keine
React Server Components. Der Browser hydriert das vollständige Dokument mit `hydrateRoot(document, ...)` in
`ssr/src/client.tsx`.

## Warum ein String

- **Der Seitencache speichert Strings.** Eine fertige Seite liegt im Speicher, wird nach `EXP_SSR_CACHE_DIR`
  geschrieben und bei späteren Requests in einem Rutsch ausgeliefert. Die meisten Requests sind Cache-Treffer;
  Streaming hilft nur bei einem Fehlschlag.
- **Die Parität braucht das fertige HTML.** `exp:react:parity` vergleicht die React-Seite mit der PHP-Seite von
  media als normalisiertes DOM. Eine Seite, die zuerst Platzhalter streamt, lässt sich schwerer vergleichen.
- **Ablehnen vor dem ersten Byte.** Der Dienst kann spät in `loadPage()` noch feststellen, dass eine Seite nicht
  seine ist (ein nicht portierter Block, eine leere dynamische Collection), und mit `501` und `X-Exp-SSR: pass`
  antworten, damit die Front PHP ausliefert. Hat ein Stream begonnen, ist diese Übergabe nicht mehr möglich.
- **Stale-while-revalidate verdeckt das Warten.** Ein Besucher bekommt die alte Kopie, während ein Render sie
  erneuert.

## Was ein Cache-Fehlschlag kostet

Bei einem Fehlschlag wartet der Besucher auf die langsamste Abfrage plus `renderToString`. `loadPage()` startet
Seitenabfrage, Layout und Themen-Abfrage gleichzeitig, um das kurz zu halten, und `EXP_SSR_API_TIMEOUT_MS` (4000)
begrenzt jede API-Antwort; bei Zeitüberschreitung oder Fehler liefert die Front PHP aus. Das Aufwärmen beim Start,
alle 1800 Sekunden, und die Startseite alle 60 Sekunden machen Fehlschläge selten.

## Streaming im eigenen Fork

Sind die Seiten groß und persönlich (also nicht cachebar), kann sich Streaming lohnen. Eine Skizze der Änderung,
kein Code der Erweiterung:

```ts
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(createElement(Document, { doc, page }), {
  onShellReady() {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.write('<!DOCTYPE html>');
    pipe(res);
  },
  onShellError() { /* mit 503 und X-Exp-SSR: pass antworten, damit die Front PHP ausliefert */ },
});
```

Was man dafür aufgibt: den gecachten String (man müsste den Stream zusätzlich in den Cache leiten), das späte
Ablehnen (die Entscheidung muss vor `onShellReady` fallen) und einfache Paritätsläufe. `X-Exp-SSR: pass` muss für
jeden Fehler vor der Shell weiter funktionieren.

## Suspense im Browser

`<Suspense>` mit `lazy()` funktioniert für Teile, die nur im Browser laufen. Das Beispiel der Erweiterung ist der
Editor: Er wird mit einem dynamischen `import('./edit/index.js')` nur für angemeldete Redakteure geladen, außerhalb
des React-Baums. Für Lazy-Komponenten im Baum muss der Server denselben Fallback rendern, den der Browser zuerst
zeigt, sonst scheitert die Hydration.

## Siehe auch

- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Performance](performance.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
