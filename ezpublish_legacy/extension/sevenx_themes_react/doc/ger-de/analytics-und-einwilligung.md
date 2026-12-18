# Analytics und Einwilligung

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Seitenaufrufe, Conversion-Tags, Google Tag Manager, Plausible, Matomo: Früher oder später fragt jede Site danach.
Diese Seite sagt offen, was react_media heute lädt (gar keine Analytics), wie das Cookie-Banner arbeitet und wie sich
ein Tracker im Fork ergänzen lässt, ohne Caching, Hydration oder Einwilligung zu brechen.

## Was React-Seiten heute laden

Das React-Dokument (`ssr/src/Document.tsx`) verlinkt die Stylesheets von media und nur das **erste** Skript aus dem
Kopf von media, den Farbmodus-Wächter (`theme.ts`, `extractThemeAssets()`). Die übrigen Skripte von media lädt es
nicht: kein `exp-google-tag-manager.js`, kein `exp-facebook-sdk.js`, kein `index.js`, keine Registrierung des Service
Workers. Auf einer React-Seite laufen nur dieser Wächter, das Skript für die Suchvorschläge im Kopf und das
Browser-Paket aus `<prefix>/_ssr/assets/`.

Eine React-Seite sendet also keine Analytics-Treffer. Zählt die media-Site ihre Besucher, tut der React-Siteaccess das
erst, wenn es ergänzt wird. Das gehört vor die Umstellung einer Produktivsite auf react_media eingeplant.

## Das Cookie-Banner

`ssr/src/pagelayout/CookieControl.tsx` ist `cookie_control.tpl` von media mit dem Verhalten von
`exp-cookie-consent.js`, in React nachgebaut:

- Auf dem Server und ohne JavaScript ist das Banner verborgen; ohne Skript wird nichts gespeichert.
- Nach der Hydration öffnet ein Effekt es, wenn noch keine Wahl gespeichert ist oder die Adresse auf
  `#cookie-settings` endet.
- Die Wahl steht im Cookie `ng-cc-consent`, Wert `v1.<Kategorien>` oder `v1.rejected`, `Path=/; SameSite=Lax`,
  182 Tage (`Secure` bei HTTPS). Die Version `1` entspricht der von media; eine auf einer PHP-Seite getroffene Wahl
  gilt also auch auf einer React-Seite.
- Kategorien heute: unbedingt notwendig (immer an) und `youtube` (eingebettete Videos). „Accept all“ speichert `v1.youtube`.

Die Wahl liest man so, wie die Komponente es tut:

```ts
function consented(category: string): boolean {
  const m = /(?:^|;\s*)ng-cc-consent=v1\.([a-z0-9_+-]+)/.exec(document.cookie);
  return !!m && m[1] !== 'rejected' && m[1].split('+').includes(category);
}
```

## Analytics im Fork ergänzen

Beispiel für einen Fork (nicht im Lieferumfang). Drei Regeln halten die Site korrekt:

1. **Den Tracker nur im Browser laden**, aus einem Effekt, nie beim Rendern. Der Server rendert ein HTML für alle, und
   dieses HTML wird gecacht (`public, max-age=60`) und geteilt.
2. **Zuerst die Einwilligung einholen**, wenn der Tracker Cookies setzt oder personenbezogene Daten sendet. Dem Banner
   eine Kategorie hinzufügen (in `CookieControl.tsx` die Liste im Panel) und sie vor dem Laden prüfen.
3. **Seitenaufrufe beim Laden zählen.** Es gibt keinen clientseitigen Router, jede Navigation lädt die ganze Seite;
   ein Treffer pro Laden ist also richtig, ein History-Listener ist unnötig.

```tsx
// im Body von Document, nach <CookieControl />
function Analytics({ siteId }: { siteId: string }) {
  useEffect(() => {
    if (!consented('statistics')) return;
    const s = document.createElement('script');
    s.src = 'https://analytics.example.com/script.js';
    s.defer = true;
    s.dataset['site'] = siteId;
    document.head.append(s);
  }, [siteId]);
  return null;
}
```

Weil beide Seiten `null` rendern, bleibt die Hydration identisch.

Eine cookielose Alternative auf dem Server: im Frontend zählen (nginx- oder Velocity-Log), mit dem Header
`X-Exp-Render`, um React- und PHP-Antworten zu unterscheiden, und `X-Request-Id`, um mit dem Log des SSR-Dienstes zu
verknüpfen.

## Content Security Policy

Sendet die Site eine CSP, gehört der Origin des Trackers in `script-src` und `connect-src`. Welche Skripte eine
React-Seite braucht, steht unter [Sicherheit](sicherheit.md).

## Siehe auch

- [Sicherheit](sicherheit.md)
- [Zustandsverwaltung](zustand.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
- [Performance](performance.md)
