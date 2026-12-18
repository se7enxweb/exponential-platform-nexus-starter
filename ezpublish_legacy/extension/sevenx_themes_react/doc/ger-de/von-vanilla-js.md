# Umstieg von reinem JavaScript

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Wer DOM-Code von Hand schreibt, mit `querySelector`, `addEventListener` und `classList.toggle`, kann dieses Wissen hier
direkt nutzen: react_media bildet die Skripte von media in React nach, und beide lassen sich nebeneinander lesen.

## Die Zuordnung

| Reines JS | react_media |
|---|---|
| HTML vom Server, Skripte erweitern es | genauso: HTML vom Node-Dienst, React hydriert es |
| `document.querySelector('.x').addEventListener('click', ...)` | `onClick` am Element in JSX |
| `el.classList.toggle('mainnav-active')` | Zustand (`useState`) und ein daraus berechneter Klassenname, siehe `Header.tsx` |
| `DOMContentLoaded` | `useEffect(() => { ... }, [])` läuft nach der Hydration |
| `document.cookie` | weiterhin `document.cookie`, innerhalb von `useEffect` (`CookieControl.tsx`) |
| ein `<script src>` je Funktion | ein Modul-Bundle, gebaut mit Vite |
| Globale Variablen | Props und Komponentenzustand |
| `fetch()` in der Seite | für Seiten nicht verwendet; die Daten kommen mit dem HTML |

## Nebeneinander

Die Skripte von media liegen in einer Installation unter `extension/sevenx_themes_media/design/media/javascript/`,
zum Beispiel `exp-cookie-consent.js` und `exp-color-mode.js`. Ihre React-Gegenstücke:

- das Cookie-Banner: `ssr/src/pagelayout/CookieControl.tsx` (gleiches Cookie `ng-cc-consent`, gleiche Werte
  `v1.<Kategorien>` oder `v1.rejected`, 182 Tage);
- Farbmodi (light, dark, darker, system), Hauptmenü, Suchfeld und Benutzermenü: `ssr/src/pagelayout/Header.tsx`.

Eine typische Übertragung:

```tsx
// reines JS: button.addEventListener('click', () => document.body.classList.toggle('searchbox-active'));
const [open, setOpen] = useState(false);
useEffect(() => {
  document.body.classList.toggle('searchbox-active', open);
}, [open]);
return <button type="button" onClick={() => setOpen(!open)}>Search</button>;
```

Das ist ein Muster zur Erklärung; was die Erweiterung tatsächlich tut, steht in `Header.tsx`.

## Was bleibt

- Das Wissen, dass die Seite ohne JavaScript funktionieren muss.
- Sorgfältige DOM-Arbeit in Effects: Breiten messen (Sushi-Bar), Eingabefelder fokussieren, Cookies lesen.
- CSS-Klassennamen als Vertrag mit den Stylesheets.

## Was nicht bleibt

- **Keine direkten DOM-Änderungen am Markup von React** außerhalb von Effects und Refs; React würde sie
  überschreiben oder einen Hydration-Fehler melden.
- **Kein Inline-`<script>` in Templates.** Daten reisen als JSON in `#exp-react-data`.

## Checkliste für die erste Stunde

1. `CookieControl.tsx` und `exp-cookie-consent.js` von media nebeneinander öffnen.
2. Jedes `useEffect` in `ssr/src/pagelayout/` finden: das sind die „DOM bereit“-Handler.
3. Den Dienst bauen und starten ([Installieren und ausliefern](installieren-und-ausliefern.md)).
4. Den Farbmodus umschalten und in den Entwicklerwerkzeugen die Attribute von `<html>` beobachten.
5. [Komponenten und Props](komponenten-und-props.md) lesen.

## Siehe auch

- [Umstieg von jQuery](von-jquery.md)
- [Komponenten und Props](komponenten-und-props.md)
- [Zustand verwalten](zustand.md)
- [Hydration-Fehler](hydration-fehler.md)
