# Tailwind und CSS-Module

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Die meisten React-Teams stylen mit Tailwind, CSS-Modulen oder einer CSS-in-JS-Bibliothek. react_media nutzt nichts
davon: Seine Aufgabe ist, das Markup von media nachzubilden, also verwendet es die globalen Klassennamen von media und
verlinkt dessen Stylesheets ([Theming und CSS](theming-und-css.md)). Diese Seite zeigt, wie sich Utility-Klassen oder
CSS-Module in einem eigenen Fork ergänzen lassen, ohne das zu brechen.

## Was der Build heute macht

- `vite.client.config.ts` baut das Browser-Paket aus `src/client.tsx` nach `dist/client/assets/`, mit Manifest. Es gibt
  keinen CSS-Einstieg, keine PostCSS- und keine Tailwind-Konfiguration im Repository.
- `vite.server.config.ts` baut `dist/server.js` und die übrigen Einstiege für Node.js 22, alles eingebündelt
  (`ssr.noExternal: true`).
- `server.ts` liefert Dateien unter `<prefix>/_ssr/assets/` selbst aus, mit
  `Cache-Control: public, max-age=31536000, immutable` und den Typen `.js`, `.css` und `.map`.

Eine CSS-Datei, die Vite nach `dist/client/assets/` schreibt, kann also schon ausgeliefert werden. Es fehlt nur der
`<link>` im Kopf; das ist eine kleine Änderung im eigenen Fork.

## Regeln, die die Parität erhalten

1. Die Klassennamen von media auf jedem Element behalten, das media hat. Eigene Klassen daneben setzen, nie statt ihrer.
2. Eigene Klassen mit Präfix versehen (`tw:` über die Option `prefix()` von Tailwind 4, oder CSS-Module, die Namen hashen),
   damit nichts mit dem CSS von media kollidiert.
3. Tailwinds Preflight (den CSS-Reset) weglassen; die Importe unten laden nur Theme und Utilities: media bringt schon einen Reset mit, und zwei Resets verschieben
   Abstände und Überschriften auf der ganzen Seite.
4. Das eigene Stylesheet nach dem von media laden, damit die eigenen Regeln bei Überschneidung gewinnen.

## Beispiel: Tailwind in einem Fork

Nicht im Lieferumfang; ein Beispiel für den eigenen Fork. Die Werkzeuge in `ssr/` installieren:

```bash
cd ssr
npm i -D tailwindcss @tailwindcss/vite
```

Das Plugin in `vite.client.config.ts` eintragen und einen CSS-Einstieg anlegen, etwa `src/site.css`:

```css
@import "tailwindcss/theme" layer(theme) prefix(tw);
@import "tailwindcss/utilities" layer(utilities) prefix(tw);
```

In `src/client.tsx` importieren (`import './site.css';`). Vite trägt die CSS-Datei dann im Manifest neben dem
Client-Einstieg ein. In `server.ts` liest `clientEntry()` nur das Feld `file` des Einstiegs; erweitert man es um die
Liste `css` des Einstiegs, lassen sich die Pfade als zusätzliche Stylesheets nach `doc.stylesheets` an `Document`
übergeben.

Die Utilities stehen neben den Klassen von media:

```tsx
<h1 className="full-page-title tw:tracking-tight">
  <span className="exp_string-field">{full.title}</span>
</h1>
```

## Beispiel: CSS-Module in einem Fork

Vite kann `*.module.css` ohne weitere Einrichtung. Server- und Client-Build verarbeiten den Import beide; die
gehashten Klassennamen sind auf beiden Seiten gleich, die Hydration passt. Auch hier braucht das erzeugte CSS den oben
beschriebenen `<link>`.

```tsx
import styles from './Teaser.module.css';
<article className={`view-type ${styles.teaser}`}>...</article>
```

## Was zu prüfen ist

- `npm run build`, dann `exp:react:parity`: Die Ähnlichkeit des Body darf nicht sinken (neue Klassen zählen als
  Unterschied im Attribut `class`; wer bewusst von media abweicht, vergleicht gegen eine eigene Grundlinie).
- Heller und dunkler Modus: Die Tokens von media folgen `data-exp-theme`; eigene Utilities brauchen ebenfalls
  dunkle Varianten.
- Paketgröße: die CSS-Datei in `dist/client/assets/` im Blick behalten ([Performance](performance.md)).

## Siehe auch

- [Theming und CSS](theming-und-css.md)
- [Forken Sie uns!](forken.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Testen](testen.md)
