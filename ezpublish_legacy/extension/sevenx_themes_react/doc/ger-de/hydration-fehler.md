# Hydration-Fehler

> Stufe: Profi · [Alle Leitfäden](index.md)

Ein Hydration-Fehler (hydration mismatch) heißt: Das HTML vom Server und der Baum, den React im Browser aufbaut,
unterscheiden sich. React 19 repariert die Seite dann im Client; das kostet Zeit und kann flackern. Diese Seite
erklärt, wie react_media das vermeidet und wie man einen solchen Fehler findet.

## So funktioniert die Hydration hier

- Der Server rendert das ganze Dokument mit `renderToString(<Document doc page />)` (`ssr/src/server.ts`).
- Dieselben Objekte `doc` und `page` landen in `<script type="application/json" id="exp-react-data">`, maskiert von
  `jsonForScript()`.
- `ssr/src/client.tsx` liest dieses JSON und ruft `hydrateRoot(document, <Document doc={doc} page={page} />)` auf.

Der Browser rendert also aus genau den Daten, die der Server verwendet hat. Abweichungen können nur aus Code kommen,
der an beiden Orten unterschiedlich rendert.

## Wo sie gemeldet werden

`client.tsx` übergibt `onRecoverableError` an `hydrateRoot`. Jede reparierte Abweichung steht in der Browser-Konsole
als:

```text
react_media: hydration <error>
```

Die Konsole auf einer Seite öffnen, die React geliefert hat (`X-Exp-Render: react-ssr`), und nach dieser Zeile suchen.

## Häufige Ursachen und das Muster im Code

| Ursache | Was der Code stattdessen tut |
|---|---|
| `document.cookie`, `window`, `localStorage` beim Rendern lesen | in `useEffect` lesen; der Cookie-Banner (`CookieControl.tsx`) startet geschlossen und öffnet sich nach dem Mount |
| Uhrzeit oder Zufallswert im Markup | Datumsangaben kommen formatiert aus den Daten (`formatDate()` in `lib.ts`), nie aus `new Date()` beim Rendern |
| Formatierung je nach Locale (`toLocaleString`) | feste Formate, von Hand geschrieben, wie media sie schreibt |
| Browser-Erweiterungen ändern das DOM | nicht beeinflussbar; in einem sauberen Profil testen |
| Ein Slider berechnet seinen Zustand aus der Fensterbreite | Sushi-Bar und Galerie schreiben auf dem Server das einfache Swiper-Markup von media; der Zustand kommt nach der Hydration |
| Ungültige HTML-Verschachtelung (ein `div` in einem `p`) | der Browser hängt es um, bevor React es sieht; das gültige Markup von media beibehalten |

Faustregel: Der erste Render im Client muss eine reine Funktion von `doc` und `page` sein. Alles andere gehört in einen
Effect.

## Rich Text und `dangerouslySetInnerHTML`

Rich Text wird als HTML-String eingefügt. React vergleicht das innere HTML eines solchen Elements nicht, der String
muss aber auf beiden Seiten gleich sein; das ist er, weil er aus demselben JSON kommt. Ihn vor der Hydration im Browser
nicht nachbearbeiten.

## Einen Fehler finden

1. Das Server-HTML holen: `curl -s https://www.example.com/react/page > server.html`.
2. Die Seite mit offener Konsole öffnen und die Hydration-Warnung notieren.
3. In `server.html` das in der Warnung genannte Element suchen und mit dem Element im DOM-Inspektor vergleichen.
4. Die Komponente so ändern, dass ihr erster Render nicht vom Browser abhängt, neu bauen (`npm run build`), den Dienst
   neu starten und die Seite leeren.

## Siehe auch

- [SSR debuggen](ssr-debuggen.md)
- [Suspense und Streaming](suspense-und-streaming.md)
- [Zustand verwalten](zustand.md)
- [Fehlergrenzen](fehlergrenzen.md)
