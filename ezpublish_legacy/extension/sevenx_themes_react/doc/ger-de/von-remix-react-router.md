# Umstieg von Remix und React Router

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Remix (heute React Router im Framework-Modus) hat vielen React-Entwicklern Loader, einfache Formulare und Progressive
Enhancement nahegebracht. react_media teilt diese Haltung: Seiten funktionieren ohne JavaScript, Formulare senden an
den Server, und Daten werden vor dem Rendern geladen.

## Die Zuordnung

| Remix / React Router | react_media |
|---|---|
| Routenmodul mit `loader` | ein Loader je Seitenart: `loadPage()`, `loadModulePage()`, `loadNodeViewPage()` in `ssr/src/data.ts` |
| `useLoaderData()` | die Prop `page: PageData`, die `Document` nach unten weitergibt |
| Verschachtelte Routen und `<Outlet>` | die Zonen und Blöcke des Layouts (`explayouts/Layout.tsx`), festgelegt von der Redaktion statt von Dateien |
| `action` | keine in Node; `<form method="post">` geht mit Action und Feldnamen von media an den Kernel |
| `<Form>`, `useFetcher` | einfaches `<form>`; jede Antwort auf ein POST ist eine PHP-Seite |
| `<Link>` mit Prefetch | einfaches `<a href>`; vollständige Seitenaufrufe |
| `throw redirect()` | `throw new Redirect(location)` in `data.ts` (heute nur für `ng_person`) |
| `throw new Response(404)` | `throw new NotMine(reason)`: die Seite geht an PHP-media |
| Export `headers()` | feste Header je Antwort: `Cache-Control`, `X-Exponential-Cache-Tags`, `Content-Language` |
| `ErrorBoundary` | jeder Renderfehler wird zu einem 503-Pass, und PHP rendert die Seite |
| `entry.server.tsx` / `entry.client.tsx` | `ssr/src/server.ts` / `ssr/src/client.tsx` |

## Was bleibt

- **Progressive Enhancement.** Das Formular „Passwort vergessen“ (`src/module/ForgotPassword.tsx`) ist das Formular
  von media und sendet an den Kernel. Es funktioniert auch ohne JavaScript.
- **Parallel laufende Loader.** `loadPage()` startet die Layout- und die Themen-Abfrage, bevor es auf den Knoten
  wartet, und lehnt früh ab, wenn die Klasse nicht gerendert wird.
- **HTTP als API.** Statuscodes und Header haben Bedeutung: 501 mit `X-Exp-SSR: pass` ist eine Entscheidung, kein
  Fehler.

## Was nicht bleibt

- **Keine clientseitigen Übergänge.** Im Browser gibt es keinen Router, also auch keine Pending-UI und keine
  Revalidierung nach Actions.
- **Keine Actions in Node.** Änderungen sind Sache des Kernels. Nur das Editor-Chunk schreibt Entwürfe, mit der
  eigenen Session der Redakteurin oder des Redakteurs (`@exponentialcms/write`).
- **Wer eine Session hat, bekommt Modulseiten von PHP**, weil das Formular-Token des Kernels zur Session gehört.

## Muster für den eigenen Fork

Wer im Fork eine neue Seitenart ergänzt, orientiert sich an den vorhandenen Loadern: eine Funktion, die
`{ page: PageData; cacheTags: string[] }` zurückgibt und für alles, was sie nicht exakt rendern kann, `NotMine`
wirft. So bleibt der Rückfall-Vertrag erhalten.

## Checkliste für die erste Stunde

1. `moduleRoute()` und `MODULE_PAGES` in `ssr/src/lib.ts` lesen: das kommt einer Routentabelle am nächsten.
2. `ForgotPassword.tsx` lesen: ein Formular ganz ohne JavaScript.
3. Ein `POST` an eine react_media-Adresse schicken und sehen, dass PHP antwortet.
4. Die `NotMine`-Gründe in `data.ts` lesen und mit dem Header `X-Exp-SSR-Reason` vergleichen.
5. [Formulare](formulare.md) und [Anmeldung und Sessions](anmeldung-und-sessions.md) lesen.

## Siehe auch

- [Routing und URL-Aliase](routing-und-url-aliase.md)
- [Formulare](formulare.md)
- [Fehlergrenzen](fehlergrenzen.md)
- [Architektur](architektur.md)
