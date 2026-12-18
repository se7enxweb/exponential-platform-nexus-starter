# Umstieg von Next.js

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Wer mit Next.js arbeitet, denkt bereits in Server-Rendering, Loadern und Cache-Revalidierung. react_media ist viel
kleiner als Next.js: ein Node-Dienst, eine Dokument-Komponente, kein Framework-Router. Diese Seite zeigt, wo jede
Next.js-Idee hier zu finden ist und wo es sie nicht gibt.

## Die Zuordnung

| Next.js | react_media |
|---|---|
| Datei-Routen in `app/` oder `pages/` | keine Datei-Routen: der URL-Alias eines Inhaltsknotens bestimmt die Seite (`parseRequestPath()` in `ssr/src/lib.ts`) |
| Catch-all `[...slug]` | der Dienst ist ein einziges Catch-all unterhalb von `EXP_SSR_PATH_PREFIX` |
| `getServerSideProps`, Server Components mit Datenzugriff | `loadPage()`, `loadModulePage()`, `loadNodeViewPage()` in `ssr/src/data.ts` |
| `layout.tsx` | `Document.tsx` plus das Exponential-Layouts-Layout der Seite (`explayouts/Layout.tsx`) |
| `revalidate`, `revalidateTag()` | Seitencache 60 s frisch, danach stale-while-revalidate; Leeren nach den Cache-Tags der API über `POST /_ssr/webhook` |
| ISR auf Abruf | der Webhook des Kernels (`exp:graphql:webhooks`) beim Veröffentlichen |
| `notFound()` | `NotMine`: die Seite wird mit 501 `X-Exp-SSR: pass` abgelehnt, PHP-media antwortet |
| `redirect()` | `Redirect`: ein 302, verwendet für `ng_person` |
| Streaming, `loading.tsx`, Suspense | nicht verwendet: `renderToString` rendert die ganze Seite |
| Server Actions | keine; Formulare senden an den Kernel (PHP) |
| `next/image` | Bild-Aliase des Kernels (`i480`, `i1320` ...) mit `srcset` |
| `next/head`, `metadata` | `Document.tsx` schreibt den Kopf von media: Titel, Beschreibung, Open Graph, Canonical, JSON-LD |
| Middleware | das Frontend (vcc, Velocity-Node-Modul oder nginx) schickt GET/HEAD an Node und alles andere an PHP |
| Deployment auf Vercel | eine systemd-Unit, vcc oder Velocity auf dem eigenen Server |

## Was bleibt

- Die Gewohnheit, Daten auf dem Server zu laden und einfache, serialisierbare Props weiterzugeben.
- Invalidierung über Tags: die API liefert `X-Exponential-Cache-Tags`, der Dienst speichert sie mit jeder Seite und
  jeder API-Antwort und leert nach Tag.
- Der Blick auf TTFB, LCP und die Kosten der Hydration.

## Was nicht bleibt

- **Keine React Server Components, kein Streaming.** Das ganze Dokument entsteht mit `renderToString` und wird
  vollständig mit `hydrateRoot(document, ...)` hydriert.
- **Keine Route Handler.** Die Endpunkte des Dienstes stehen fest: `/_ssr/health`, `/_ssr/purge`, `/_ssr/webhook`.
- **Rückfall statt Fehler.** Wo Next.js einen 500er wirft, übergibt react_media die Anfrage an PHP-media.
- **Die URLs gehören dem CMS.** Verschiebt die Redaktion einen Knoten, ändert sich sein URL-Alias; im Code ändert
  sich nichts.

## Next.js auf denselben Inhalten

Wer Next.js selbst einsetzen will, nutzt die SDK-Pakete in einer Next.js-App: auf dem Server den Client direkt
aufrufen (`client.execute()` liefert `data` und `cacheTags`) und für CDN-Tag-Header `layoutResponseHeaders()` aus
`@exponentialcms/layouts` verwenden. Das ist eine eigene App; siehe
[Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md).

## Checkliste für die erste Stunde

1. Eine eigene Next.js-Route einer Inhaltsklasse zuordnen: welche Klasse wäre ihre Seite?
2. `loadPage()` in `ssr/src/data.ts` vollständig lesen: das ist der Loader.
3. `cached()`, `render()` und `purge()` in `ssr/src/server.ts` lesen: das ist die Revalidierung.
4. Den Dienst starten und eine Seite zweimal abrufen: `X-Exp-SSR-Cache` wechselt von `MISS` auf `HIT`.
5. Eine Seite mit `?x=1` abrufen und `X-Exp-SSR-Reason: query` lesen.

## Siehe auch

- [Konzepte für Fortgeschrittene](konzepte-fortgeschritten.md)
- [Daten laden und cachen](daten-laden-und-cachen.md)
- [Suspense und Streaming](suspense-und-streaming.md)
- [Cache und Leeren](cache-und-leeren.md)
- [SEO](seo.md)
