# Theming und CSS

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

react_media hat kein eigenes Stylesheet. Es verlinkt genau die Stylesheets, die das PHP-Design `media` verlinkt;
React-Seite und PHP-Seite sehen deshalb gleich aus, Pixel für Pixel. Diese Seite zeigt, woher das CSS kommt, wie die
Farbmodi arbeiten und was für ein eigenes Erscheinungsbild zu ändern ist.

## Woher das CSS kommt

Das Design `react_media` (`design/react_media`) ist absichtlich leer. Der Siteaccess nennt es vor `media`:

```ini
[DesignSettings]
SiteDesign=react_media
AdditionalSiteDesignList[]=media
AdditionalSiteDesignList[]=ezwebin
AdditionalSiteDesignList[]=standard
AdditionalSiteDesignList[]=base
```

Jedes Stylesheet, jedes Bild und jede Schrift kommt so aus `media`. Der SSR-Dienst führt keine eigene Liste:
`theme.ts` holt den Seitenkopf von media (dieselbe Adresse mit dem Request-Header `X-Exp-SSR: off`) und liest mit
`extractThemeAssets()` zwei Dinge daraus:

- jedes `<link rel="stylesheet">`, das nicht `media="print"` ist (das Paket des ezjscore-Packers), und
- das erste Skript im Kopf, den Farbmodus-Wächter, der vor dem ersten Zeichnen läuft.

Die Antwort wird fünf Minuten gehalten. Hat der media-Kopf kein Stylesheet, wirft der Dienst einen Fehler, und das
Frontend liefert die PHP-Seite. `Document.tsx` schreibt die Links dann in media's Reihenfolge in den React-Kopf.

Die Folge: Eine Stylesheet-Änderung in `media` (oder in den Packer-Einstellungen) erreicht react_media ohne neuen Build
des SSR-Dienstes, innerhalb von fünf Minuten. Packer- und Template-Block-Cache werden geleert wie bei media.

## Klassennamen sind der Vertrag

Die Komponenten schreiben die Klassennamen und das Markup von media: `full-page-header`, `full-page-title`,
`exp_string-field`, `exp_richtext-field`, `ngl-block ngl-<definition> ngl-vt-<view type>` (gebaut von
`blockClassName()` in `ssr/src/lib.ts`), `view-type view-type-full ng-recipe` und so weiter. Deshalb passt das CSS von
media. Wer in einer Komponente eine Klasse umbenennt, verliert deren Stil, und `exp:react:parity` meldet die Abweichung.

## Farbmodi

Der Knopf im Kopf schaltet durch vier Modi: light, dark, darker und system (`MODES` in
`ssr/src/pagelayout/Header.tsx`). Bei einem Klick macht `stepColorMode()` Folgendes:

- Die Wahl wird in `localStorage` (`exp-media-theme`) und im Cookie `exp_media_theme` (ein Jahr) gespeichert.
- Auf `<html>` werden `data-exp-theme` (der wirksame Modus: `light`, `dark` oder `darker`) und
  `data-exp-theme-choice` gesetzt.
- Beschriftung des Knopfs und die Live-Region `#exp-theme-status` werden aktualisiert.

Hat media's `exp-color-mode.js` den Knopf schon übernommen (`data-wired`), überlässt React ihm den Klick. Das
Wächter-Skript im Kopf liest die gespeicherte Wahl vor dem ersten Zeichnen; ein Aufblitzen im falschen Modus gibt es
daher nicht.

Stil für einen Modus im eigenen CSS:

```css
html[data-exp-theme="dark"] .my-teaser { background: var(--my-surface-dark); }
```

## Das Erscheinungsbild ändern

| Ziel | Wo |
|---|---|
| Farben oder Abstände für beide Designs anpassen | in den Stylesheets von media (oder in einem eigenen Design vor `media` in der Designliste) |
| Ein Stylesheet nur für React-Seiten | eine API-Operation ersetzt `theme.ts` (geplant); heute im eigenen Fork den `<link>` in `Document.tsx` ergänzen |
| Ein ganz neues Erscheinungsbild | die Erweiterung forken ([Forken Sie uns!](forken.md)) und `theme.ts` auf das eigene Design zeigen lassen |

Ein Stylesheet, das nur React verlinkt, deckt der Paritätsvergleich mit media nicht mehr ab. Solche Änderungen klein
halten oder gegen das eigene PHP-Design vergleichen.

## Siehe auch

- [Tailwind und CSS-Module](tailwind-und-css-module.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Barrierefreiheit](barrierefreiheit.md)
- [Architektur](architektur.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
