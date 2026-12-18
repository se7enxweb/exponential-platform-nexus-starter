# Barrierefreiheit

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

react_media startet von einer barrierearmen Grundlage: vollständiges Server-HTML, das ohne JavaScript funktioniert,
das Markup und die Fokus-Stile von media und interaktive Teile nach den ARIA-Mustern. Diese Seite zeigt, was die
Komponenten tun und was bei Änderungen erhalten bleiben sollte.

## Funktioniert ohne JavaScript

Der Server rendert die ganze Seite. Links sind einfache `<a href>`, Formulare senden an den Kernel. Wer ein
fehlgeschlagenes Skript hat oder einen Screenreader, der vor der Hydration liest, bekommt den vollständigen Inhalt.
Das soll so bleiben: Inhalte nie nur in einem Effect rendern.

## Was die Komponenten tun

Aus `ssr/src/Document.tsx` und `ssr/src/pagelayout/Header.tsx`:

| Teil | Verhalten |
|---|---|
| Skip-Link | `#skip-to-main-content` springt zu `#main`, als Erstes im Body |
| `<html lang>` | die Sprache des Siteaccess |
| Menü-Button | `aria-label="Menu"`, `aria-controls="mainNavigation"`, `aria-expanded` folgt dem Zustand |
| Suche | Umschalter mit `aria-expanded` und `aria-controls="site-wide-search"`; Formular mit `role="search"`, ein unsichtbares `<label>`; Vorschläge in einer `role="listbox"` mit einem Live-`role="status"` |
| Benutzermenü | `aria-expanded`, öffnet mit Pfeil nach unten; Pfeil hoch/runter, Pos1 und Ende wechseln zwischen den Links; der Fokus kehrt zum Button zurück |
| Escape und Klick außerhalb | schließen das offene Panel und geben den Fokus dorthin zurück, wo er herkam |
| Farbmodus-Button | wechselt hell, dunkel, dunkler, System; die Beschriftung ändert sich, und `#exp-theme-status` (`aria-live="polite"`) sagt es an |
| Icons | dekorative SVGs und Icon-Fonts tragen `aria-hidden="true"`, der Text steht in `.sr-only` |
| Tags | eine `role="list"` mit `aria-label="Related tags"` |
| Teilen-Buttons | `aria-label="Share on ..."` |

Der Cookie-Banner ist auf dem Server und ohne JavaScript verborgen, wie bei media: Ohne Skript wird nichts gespeichert.

## Bilder

Eintragsbilder schreiben den Namen des Inhalts als `alt`, wie die Eintragsansichten von media; Galerie-Vorschaubilder
in Zeilenansichten haben ein leeres `alt`. Breite und Höhe werden gesetzt, wenn bekannt; das verhindert Sprünge auch
für Menschen mit Zoom oder Bildschirmlupe. Siehe [Bilder](bilder.md).

## Prüfen

- Tastatur: mit Tab durch Kopf, Menü, Suche, Benutzermenü; Escape schließt jedes Panel; der Fokus bleibt sichtbar.
- Zoom: bei 1440 px und bei 960 px mit Geräteskalierung 2 (etwa 200 % Zoom) vergleichen, hell und dunkel.
  `exp:react:parity --screens=<Ordner>` macht genau diese vier Screenshots beider Designs.
- Automatisch: axe oder Lighthouse gegen die React-Seite und die PHP-Seite (`X-Exp-SSR: off`) laufen lassen und
  vergleichen; Unterschiede sind Rückschritte der Portierung. Keines der beiden Werkzeuge gehört zum Repository.

## Im eigenen Fork

- Native Elemente (`<button>`, `<a>`, `<form>`) statt `div` mit Handlern; sie funktionieren schon vor der Hydration.
- Wenn eine Komponente ein Panel umschaltet, `aria-expanded` und `aria-controls` mit dem DOM-Zustand synchron halten
  und den Fokus beim Schließen zurückgeben, wie `setUser(false, true)` in `Header.tsx`.
- Änderungen, die vom Fokus aus nicht sichtbar sind, über eine höfliche Live-Region ansagen.
- Die Hilfsklasse `.sr-only` aus dem Stylesheet von media für versteckte Beschriftungen beibehalten.

## Stolperfallen

- **Die Hydration setzt nichts zurück, Effects schon.** Ein Effect, der beim Mount den Fokus verschiebt, nimmt ihn
  jemandem weg, der schon mit Tab unterwegs ist.
- **Der Farbkontrast gehört zum Stylesheet von media.** Bei neuen Komponenten beide Farbmodi prüfen.
- **Den Skip-Link nicht verlieren**, wenn `Document` umgebaut wird.

## Siehe auch

- [Theming und CSS](theming-und-css.md)
- [Formulare und Validierung](formulare.md)
- [Testen](testen.md)
- [Bilder und responsive Varianten](bilder.md)
