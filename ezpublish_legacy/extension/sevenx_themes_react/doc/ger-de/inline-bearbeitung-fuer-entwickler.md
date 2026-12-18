# Inline-Bearbeitung: die Sicht der Entwickler

> Stufe: Profi · [Alle Leitfäden](index.md)

Angemeldete Redakteure können Titel und Intro einer Seite direkt auf der React-Seite ändern, als Entwürfe, und sie per
Button veröffentlichen. Der [Redaktionsleitfaden](redaktionsleitfaden.md) beschreibt das für die Redaktion; diese Seite
zeigt, wie es gebaut ist, worauf es sich verlässt und wie ein Fork es erweitert.

## Wann der Editor lädt

`ssr/src/client.tsx` hydriert die Seite und dann:

```ts
if (!page.module && /(?:^|;\s*)is_logged_in=true/.test(document.cookie)) {
  import('./edit/index.js').then((m) => m.startEditing(page)).catch((e: unknown) => console.warn('react_media: editing', e));
}
```

- Der Editor ist ein **eigener Chunk** (dynamisches `import()`); Besucher laden ihn nie.
- `is_logged_in=true` ist das Cookie des Kernels für angemeldete Benutzer. Es ist nur ein Hinweis: Ob jemand bearbeiten
  darf, entscheidet der Kernel bei jedem Request.
- Modulseiten (Passwort vergessen, Sitemap, Schlagwortwolke) bekommen keinen Editor.

Die Seite eines angemeldeten Besuchers zeichnet React bei jeder Anfrage für ihn, mit seiner Session beim Lesen der
API, und behält sie nie (`Cache-Control: private, no-store`); siehe [Anmeldung und Sessions](anmeldung-und-sessions.md).

## Wie er sich anmeldet

Auf der Seite liegt kein Schlüssel. `startEditing()` in `ssr/src/edit/index.ts` arbeitet mit der eigenen Session des
Redakteurs:

1. `formToken()` holt dieselbe Adresse mit `X-Exp-SSR: off` und `credentials: 'include'`, also die PHP-Seite für diese
   Session, und liest `<meta name="csrf-token" content="...">` aus ihrem Kopf.
2. Der Client sendet GraphQL an `<prefix>/graphql/query` (den Session-Endpunkt des Siteaccess), mit dem Session-Cookie
   und dem Header `X-CSRF-Token`.
3. `{ currentUser { anonymous } }` muss `false` liefern; sonst hört die Bearbeitung still auf.

```ts
const client = createClient({
  url: window.location.origin,
  retry: false,
  fetch: (_input, init) =>
    fetch(endpoint, { ...init, credentials: 'include', headers: { ...(init?.headers as Record<string, string>), 'X-CSRF-Token': token } }),
});
```

## Was bearbeitbar wird

`mark()` setzt `data-exp-*`-Attribute auf vorhandene Elemente:

| Element | Feld | Format |
|---|---|---|
| `.full-page-title .exp_string-field` | `title` | `raw` |
| `.full-page-intro .exp_richtext-field`, `.full-page-header-text .exp_richtext-field` | `full_intro` | `text` (mehrzeilig) |

Dann übernimmt `@exponentialcms/layouts/edit`: `createEditSession({ writer: createWriter(client), reader: client })`,
`defineLiveEditElement(window)`, und ein Element `<exp-live-edit>` mit `createLocalChannel({ session })` wird an den Body
angehängt. Die Klasse `exp-react-editing` kommt an `<html>`.

Der Writer aus `@exponentialcms/write` speichert **Entwürfe**; veröffentlicht wird nur über den Button „Publish“ des
Overlays, sodass die Workflows des Inhalts (Freigabe und Ähnliches) wie bei jeder Veröffentlichung laufen. Mutationen
werden nie automatisch wiederholt.

## Voraussetzungen auf der Site

- Die GraphQL-API ist für den Siteaccess eingeschaltet, Mutationen sind erlaubt (`MutationsEnabled`, standardmäßig an).
- Der Redakteur braucht `content/edit` auf dem Inhalt.
- Das PHP-Design schreibt `<meta name="csrf-token">` für angemeldete Benutzer (media tut das).

## Im eigenen Fork erweitern

Um ein weiteres Feld bearbeitbar zu machen, sein Element in `startEditing()` mit dem Feldbezeichner der Klasse und dem
Format markieren, das der Writer erwartet, zum Beispiel (ein Beispiel für einen Fork):

```ts
mark(document.querySelector('.full-page-body > .exp_richtext-field'), id, 'body', 'text');
```

Vorher prüfen, dass das Element in der eigenen Komponente existiert, dass der Feldbezeichner in jeder Klasse des
Seitentyps vorkommt und dass die Rolle des Redakteurs die Änderung erlaubt. Layout-Blöcke werden in der Administration
bearbeitet; das Overlay bearbeitet in react_media heute keine Blöcke.

## Siehe auch

- [Redaktionsleitfaden](redaktionsleitfaden.md)
- [Anmeldung und Sessions](anmeldung-und-sessions.md)
- [Sicherheit](sicherheit.md)
- [Formulare](formulare.md)
- [Hydration-Fehler](hydration-fehler.md)
