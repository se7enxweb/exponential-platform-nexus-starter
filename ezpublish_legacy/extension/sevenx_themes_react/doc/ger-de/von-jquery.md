# Umstieg von jQuery

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Viele Exponential-Sites entstanden mit jQuery über Server-Templates, und ezjscore im Kernel bringt es selbst mit. Wem
`$('.menu').on('click', ...)` in Fleisch und Blut übergegangen ist, findet hier, wie dieselben Aufgaben in
react_media gelöst werden und wo jQuery noch Platz hat.

## Die Zuordnung

| jQuery | react_media |
|---|---|
| `$(function () { ... })` | `useEffect(() => { ... }, [])` |
| `$('.btn').on('click', fn)` | `<button onClick={fn}>` |
| `$el.addClass()` / `toggleClass()` | ein aus dem Zustand berechneter Klassenname |
| `$el.show()` / `hide()` | bedingtes Rendern oder das Attribut `hidden` |
| `$.ajax()` / `$.getJSON()` | Daten lädt der Server; der Browser bekommt sie in `#exp-react-data` |
| Plugins (Slider, Lightboxen) | React-Komponenten: der Sushi-Bar-Slider in `explayouts/Layout.tsx` |
| `$.cookie()` | `document.cookie` in einem Effect (`CookieControl.tsx`) |
| Bundles des ezjscore-Packers | Vite-Bundles, ausgeliefert vom Dienst unter `<prefix>/_ssr/assets/` |

## Was bleibt

- **Markup und Klassennamen.** react_media schreibt exakt das Markup von media; Selektoren, die von media bekannt
  sind, treffen also auch auf den React-Seiten.
- **Denken in Ereignissen.** Klicks, Fokus, Tastatur: alles ist noch da, nur in JSX gebunden.
- **Progressive Enhancement.** jQuery-Sites sollten ohne Skripte funktionieren; diese Seiten tun es auch.

## Was nicht bleibt

- **jQuery darf das DOM von React nicht ändern.** React gehören die Knoten, die es gerendert hat. Ein Plugin, das sie
  verschiebt, umhüllt oder entfernt, bricht die Hydration oder wird beim nächsten Rendern rückgängig gemacht.
- **Kein Datenladen per `$(document).ready`.** Keine React-Seite holt Inhalte vom Browser aus, abgesehen vom Editor
  für angemeldete Redakteure.
- **Die Skripte von media werden auf React-Seiten nicht geladen.** Das React-Dokument verlinkt die Stylesheets von
  media und nur dessen erstes Kopf-Skript (den Schutz für den Farbmodus); der Rest ist in React nachgebaut.

## Wenn ein jQuery-Plugin bleiben muss (eigener Fork)

Das Plugin in einem Ref starten und beim Unmount aufräumen. Das ist ein Beispiel für den eigenen Fork; die
Erweiterung selbst verwendet kein jQuery:

```tsx
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
  const el = ref.current;
  if (!el) return;
  const widget = startMyPlugin(el);   // das eigene Plugin, auf einem Knoten, den React leer lässt
  return () => widget.destroy();
}, []);
return <div ref={ref} />;
```

Das Plugin braucht einen Knoten, dessen Kinder React nicht rendert, sonst kommen sich beide in die Quere.

## Checkliste für die erste Stunde

1. Ein jQuery-Schnipsel der eigenen Site wählen und die React-Komponente finden, die dieselbe Aufgabe erfüllt.
2. Die Sushi-Bar lesen (`SushiBar` in `explayouts/Layout.tsx`): ein Slider ohne Plugin.
3. Den Dienst starten und auf der Startseite `X-Exp-Render: react-ssr` prüfen.
4. JavaScript abschalten: die Seite bleibt vollständig lesbar.
5. [Zustand verwalten](zustand.md) lesen.

## Siehe auch

- [Umstieg von reinem JavaScript](von-vanilla-js.md)
- [Umstieg von Server-Templates](von-server-templates.md)
- [Theming und CSS](theming-und-css.md)
- [Hydration-Fehler](hydration-fehler.md)
