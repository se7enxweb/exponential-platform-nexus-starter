# Performance: TTFB, LCP und Bundle-Größe

> Stufe: Profi · [Alle Leitfäden](index.md)

Ein React-Frontend kann langsamer sein als die PHP-Site, die es ersetzt. react_media hält mit einem Seitencache vor
jedem Render dagegen, mit einem Cache für API-Antworten, einem Aufwärm-Crawl und einem kleinen Browser-Bundle. Diese
Seite erklärt jeden Hebel, wie er gemessen wird und wo das Budget steht.

## Time to First Byte

Die meisten Requests treffen den Seitencache: Der fertige HTML-String kommt aus dem Speicher.

| Zustand (`X-Exp-SSR-Cache`) | Was geschah |
|---|---|
| `HIT` | eine Kopie, jünger als `EXP_SSR_CACHE_TTL` (60 s) |
| `STALE` | eine ältere Kopie, sofort gesendet; ein Render im Hintergrund erneuert sie |
| `MISS` | keine Kopie: Der Besucher wartet auf die API und den Render |

Fehltreffer sind konstruktionsbedingt selten:

- Der Seitencache wird nach `EXP_SSR_CACHE_DIR` geschrieben und beim Start wiederhergestellt; nach einem Neustart
  liefert der Dienst seine letzten Kopien.
- Das Aufwärmen rendert beim Start die Startseite und jede Adresse, auf die sie verlinkt, wieder alle
  `EXP_SSR_REWARM_SECONDS` (1800), und die Startseite alle `EXP_SSR_FRONT_SECONDS` (60).
- Mit dem Cache für API-Antworten (in Valkey mit `EXP_SSR_VALKEY_URL`) holt ein Fehltreffer meist nur den eigenen
  Knoten und das Layout der Seite; Menüs und der geteilte Kopf liegen schon vor.
- `loadPage()` startet seine Abfragen parallel und lehnt eine Seite, die es nicht rendern kann, ab, sobald der Knoten
  bekannt ist; der PHP-Rückfall wartet also nicht auf eine Layout-Abfrage.

Messen:

```bash
curl -s -o /dev/null -w '%{http_code} %{time_starttransfer}\n' https://www.example.com/react/recipes
curl -sI https://www.example.com/react/recipes | grep -i x-exp-ssr-cache
tail -n 5 /var/log/exp-react-ssr/example.log     # eine JSON-Zeile je Request, mit "ms" und "cache"
```

## Largest Contentful Paint

- Die Stylesheets sind die von media, genau so verlinkt wie bei media (das Bundle des ezjscore-Packers), gelesen aus
  dem Seitenkopf von media durch `ssr/src/theme.ts`.
- Vor dem ersten Zeichnen lädt nur ein Kopf-Skript: der Farbmodus-Schutz von media, der ein Aufblitzen des falschen
  Themes verhindert.
- Das Browser-Bundle ist ein `type="module"`-Skript am Ende des Body; es blockiert nie das erste Zeichnen.
- Bilder haben Breite und Höhe, `srcset` und `sizes`. Alle Eintragsbilder und das Bild der Vollansicht laden lazy; das
  kann das LCP verzögern, wenn das größte Element ein Bild im ersten Bildschirm ist. Siehe [Bilder](bilder.md).

## Bundle-Größe

`vite.client.config.ts` baut einen Einstieg, `src/client.tsx`, nach `dist/client/assets/`; der Dienst liefert es mit
`Cache-Control: public, max-age=31536000, immutable`. Der Editor ist ein eigener Chunk und lädt nur mit dem Cookie
`is_logged_in=true`; Besucher laden ihn nie. Die Größe nach einem Build prüfen:

```bash
cd ssr && npm run build && ls -l dist/client/assets/
```

Das Bundle enthält React, ReactDOM und die Seitenkomponenten. Hydriert wird das ganze Dokument; jede Komponente der
Seite wird also mitgeliefert, auch statische.

## Stand des Budgets

Ein verbindliches Performance-Budget gibt es noch nicht. `exp:react:parity` nennt „speed and accessibility budgets“
als geplant; heute ist das Release-Gate die DOM-Parität und die Screenshots. Bis dahin hilft der Vergleich einer
React-Seite mit ihrem PHP-Zwilling (`X-Exp-SSR: off`) in Lighthouse oder WebPageTest, kalt und warm.

## Im eigenen Fork

- Das Laden der Daten in `loadPage()` und parallel lassen; neue Abfragen mit `Promise.all`, nicht nacheinander.
- Keine großen Bibliotheken in Komponenten importieren, die auf jeder Seite rendern; für seltene, interaktive Teile
  ein dynamisches `import()` wie beim Editor.
- `EXP_SSR_CACHE_TTL` nur zusammen mit dem Webhook erhöhen, damit Veröffentlichungen weiterhin leeren.

## Stolperfallen

- `MemoryMax=512M` in der systemd-Unit begrenzt den Dienst; 2000 gecachte Seiten mit großem HTML brauchen Platz.
- Eine API-Antwort langsamer als `EXP_SSR_API_TIMEOUT_MS` (4000) schickt den Request an PHP; den Wert anpassen, nicht
  abschalten.

## Siehe auch

- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Suspense und Streaming](suspense-und-streaming.md)
- [Bilder und responsive Varianten](bilder.md)
- [Cache und Leeren](cache-und-leeren.md)
