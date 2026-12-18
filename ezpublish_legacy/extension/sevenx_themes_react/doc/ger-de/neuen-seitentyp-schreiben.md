# Einen neuen Seitentyp schreiben

> Stufe: Profi · [Alle Leitfäden](index.md)

[Einen Seitentyp portieren](seitentyp-portieren.md) kopiert eine Seite, die media schon rendert. Diese Seite behandelt
eine neue Klasse: eine Inhaltsklasse, die der Installation hinzugefügt wird und im eigenen Fork vom ersten Tag an mit
React gerendert werden soll.

## Die Teile, die ein Seitentyp berührt

| Teil | Datei | Was hinzukommt |
|---|---|---|
| Inhaltsklasse | die Administration (Setup, Klassen) | die Klasse und ihre Felder |
| API | nichts | jede Klasse steht im GraphQL-Schema als Typ mit ihrem Bezeichner |
| Abfrage | `ssr/src/data.ts`, `pageQuery()` | ein Inline-Fragment `... on <class> { ... }` |
| Datenform | `ssr/src/types.ts` (`FullData`), `toFull()` | die Felder, die die Komponente braucht |
| Komponente | `ssr/src/content/full.tsx` | die Komponente, eingetragen in `FULL_VIEWS` |
| Listenansichten | `ssr/src/content/views.tsx`, `ITEM_SELECTION` in `data.ts` | wie die Klasse in einem Listenblock aussieht |
| Schalter | `ssr/site.config.json`, `enabledTypes` | der Klassenbezeichner |
| PHP-Rückfall | `full_<class>.tpl` des eigenen Designs (optional) | die Seite, die PHP zeigt, wenn Node ablehnt |

## Der PHP-Rückfall entscheidet über die Sicherheit

`react_media` hat keine eigenen Templates; sein Rückfall ist `media`. Für eine neue Klasse hat media keine Vollansicht,
PHP würde sie also mit der allgemeinen Vollansicht von `standard` rendern. Zwei Möglichkeiten:

- **Zusätzlich eine TPL-Vollansicht schreiben**, im Design des Forks. Dann sieht der Rückfall richtig aus, und die
  Parität kann beide vergleichen.
- **Nur mit React rendern.** Dann zeigt eine abgelehnte Seite (ein nicht portierter Block, ein API-Fehler, der Dienst
  ist aus) die allgemeine PHP-Ansicht. Für einen internen Seitentyp vertretbar, für einen öffentlichen riskant.

## Schritt für Schritt

1. Die Klasse mit klaren Bezeichnern anlegen (`ng_event`, Felder `title`, `start`, `location`, `body`).
2. Sie abfragen:

   ```bash
   curl -s https://www.example.com/api/graphql -H 'Content-Type: application/json' -H 'X-Siteaccess: react' \
     -d '{"query":"{ node(urlAlias: \"events/launch\") { name classIdentifier ... on ng_event { title body { html } } } }"}'
   ```

3. Das Fragment in `pageQuery()` und die Felder in `FullData` ergänzen (nullbar, in `toFull()` nur für die eigene
   Klasse gefüllt).
4. Die Komponente in `full.tsx` schreiben, mit `FullHeader`, `FullImage` und `FullBody`, und in `FULL_VIEWS`
   eintragen.
5. Erscheint die Klasse in Listenblöcken, ein Fragment in `ITEM_SELECTION` ergänzen, es in `toItem()` abbilden und in
   `ItemView` (`views.tsx`) behandeln.
6. `npm run typecheck && npm test && npm run build` in `ssr/`.
7. Den Bezeichner in `enabledTypes` eintragen, den Dienst mit dem neuen Build neu starten und die Header prüfen:

   ```bash
   curl -sI http://127.0.0.1:7390/react/events/launch | grep -i '^x-exp'
   ```

8. Mit TPL-Rückfall `exp:react:parity` auf einigen Adressen der Klasse ausführen.

## Regeln, die es wartbar halten

- Das Laden der Daten bleibt in `data.ts`, reine Hilfsfunktionen in `lib.ts`; Komponenten rendern nur Props.
- Klassennamen verwenden, die das CSS des Designs schon kennt; die Stylesheets werden aus dem Kopf der PHP-Seite
  verlinkt.
- Rich Text wie die anderen Ansichten rendern (`html` der API, `localizeHtml()`), damit Links im Siteaccess bleiben.
- Alles Interaktive hinter `useEffect`, damit Server-Markup und erster Render im Browser gleich sind
  ([Hydration-Fehler](hydration-fehler.md)).

## Siehe auch

- [Einen Seitentyp portieren](seitentyp-portieren.md)
- [Komponenten und Props](komponenten-und-props.md)
- [TypeScript](typescript.md)
- [Bitte forken!](forken.md)
- [Einen Block schreiben](block-schreiben.md)
