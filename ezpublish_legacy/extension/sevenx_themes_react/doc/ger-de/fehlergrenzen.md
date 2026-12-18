# Error Boundaries und Fehlerbehandlung

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

In einer typischen React-Anwendung fängt eine Error Boundary eine defekte Komponente ab und zeigt einen Ersatz.
react_media hat einen stärkeren Rückfall, als eine Boundary je zeichnen könnte: die ganze PHP-Seite von media. Diese
Seite erklärt, was passiert, wenn etwas auf dem Server, im Browser oder in der API schiefgeht, und wo eine Error
Boundary trotzdem sinnvoll ist.

## Auf dem Server: jeder Fehler wird zur PHP-Seite

`server.ts` rendert mit `renderToString`. Error Boundaries greifen beim Rendern auf dem Server nicht; eine Komponente,
die wirft, lässt den ganzen Render werfen. Das ist gewollt: `handle()` fängt den Fehler und antwortet

```text
HTTP/1.1 503
X-Exp-SSR: pass
X-Accel-Redirect: @exp_ssr_php
X-Exp-SSR-Reason: error
```

Das Frontend (vcc, das Velocity-Modul `node` oder das nginx-Snippet in `ssr/systemd/README.md`) liefert dann die
PHP-Seite von media aus. Der Besucher sieht eine vollständige Seite, das Log bekommt eine Zeile mit `status: 503` und
der Fehlermeldung, und der Zähler `errors` im Health-Endpunkt steigt.

Ein Fehler im Hintergrund (das Auffrischen einer veralteten Seite, das Vorwärmen) erreicht nie einen Besucher: Die alte
Kopie wird weiter ausgeliefert, und das Log bekommt `{"event":"render-failed","path":...,"error":...}`.

| Was ausfällt | Was der Besucher bekommt |
|---|---|
| Eine Komponente wirft beim Rendern | PHP-media (503 + pass, Grund `error`) |
| Die API antwortet zu langsam (`EXP_SSR_API_TIMEOUT_MS`, 4000 ms) oder mit Fehler | die gecachte Kopie, falls vorhanden, sonst PHP-media |
| Die API antwortet, aber die Seite hat eine Klasse, einen Block oder ein Modul, das React nicht rendert | PHP-media (501 + pass, der Grund nennt es) |
| Der Node.js-Dienst läuft nicht oder verweigert die Verbindung | PHP-media (das Frontend bekommt 502 und fällt zurück) |
| Der Seitenkopf von media ist nicht lesbar (`theme.ts`) | PHP-media |
| Valkey ist nicht erreichbar | die Seite wird aus der API gerendert; der Cache antwortet binnen einer halben Sekunde mit „nicht gecacht“ |

## Ablehnen ist kein Fehler

Die meisten „pass“-Antworten sind Entscheidungen, keine Fehler: `NotMine` in `data.ts` wird für eine abgeschaltete
Klasse geworfen (`switched off: ng_video`), für eine nicht portierte, eine zurückgehaltene (`holdAliases`) oder für ein
Layout mit einem Block, den React nicht zeichnet. `produce()` legt auch diese Entscheidung im Seitencache ab; der
nächste Request wird sofort weitergereicht. Der Grund-Header unterscheidet beides:

```bash
curl -sI https://www.example.com/react/videos/intro | grep -i '^x-exp'
```

## Im Browser

`client.tsx` hydriert das HTML des Servers:

```tsx
hydrateRoot(document, <Document doc={doc} page={page} />, {
  onRecoverableError(error) {
    console.warn('react_media: hydration', error);
  },
});
```

Die Seite ist vollständig, bevor irgendein Skript läuft; ein Skriptfehler hinterlässt also eine funktionierende, nur
nicht interaktive Seite (Links und Formulare gehen weiter). Ein Hydration-Fehler wird als Warnung protokolliert, und
React rendert den betroffenen Teil im Client neu ([Hydration-Fehler](hydration-fehler.md)). Der Editor-Chunk wird mit
einem `.catch()` geladen, das nur `react_media: editing` protokolliert.

Eine `ErrorBoundary`-Komponente gibt es im Code heute nicht.

## Wo eine Boundary im Fork hilft

Kommen interaktive Teile hinzu, die im Browser laden oder rechnen (eine „Mehr laden“-Liste mit `useQuery`, eine Karte,
ein Kommentar-Widget), sollten sie umschlossen werden, damit ein defektes Widget nicht die ganze Seite aushängt. React 19
bringt keine fertige Boundary-Komponente mit; man schreibt die Klasse selbst oder nimmt eine kleine Bibliothek.
Beispiel für einen Fork (nicht im Lieferumfang):

```tsx
class WidgetBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.warn('widget', error); }
  render() { return this.state.failed ? null : this.props.children; }
}
```

Den Ersatz (hier `null`) auf dem Server genauso rendern, damit die Hydration weiter passt. React 19 nimmt außerdem
`onCaughtError` und `onUncaughtError` in den Optionen von `hydrateRoot` an, ein guter Ort, um Fehler an das eigene
Monitoring zu melden.

## Siehe auch

- [SSR debuggen](ssr-debuggen.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md)
