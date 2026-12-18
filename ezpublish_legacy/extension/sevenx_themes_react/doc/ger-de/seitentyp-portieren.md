# Einen Seitentyp portieren, Schritt für Schritt

> Stufe: Profi · [Alle Leitfäden](index.md)

Diese Seite führt durch den Umzug einer Inhaltsklasse vom PHP-Design `media` nach React, so wie jeder Seitentyp von
`react_media` umgezogen ist: Abfrage, Daten, Komponente, Schalter, Build, Parität, Auslieferung. Das Beispiel ist eine
Klasse, für die `media` schon eine Vollansicht hat; braucht die Klasse ein eigenes, neues Design, danach
[Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md) lesen.

Bis zum letzten Schritt ändert sich für Besucher nichts: Eine Klasse, die React nicht kennt, wird abgelehnt
(`X-Exp-SSR: pass`), und PHP antwortet.

## 0. Wissen, was media rendert

Die Vollansicht von media öffnen, `node/view/full/full_<class>.tpl` in `sevenx_themes_media`, und die Teile, die sie
einbindet. Jedes gelesene Feld notieren, jede geschriebene Klasse und die Reihenfolge. Die Parität vergleicht
Elemente, wichtige Attribute und Text; das Markup muss also übereinstimmen, nicht nur das Aussehen.

Wie die Seite heute antwortet:

```bash
curl -sI https://www.example.com/react/some/page | grep -i '^x-exp'
# X-Exp-SSR-Reason: not ported: ng_myclass   (oder "switched off: ng_myclass")
```

## 1. Die Felder abfragen (ssr/src/data.ts)

`pageQuery()` enthält ein Inline-Fragment je Klasse. Das eigene hinzufügen, nur mit den Feldern, die das Template
liest:

```ts
... on ng_myclass { title main_topic { keyword url } tags { keyword url } image { alt url(alias: "i1320") } full_intro { html } body { html } }
```

Eine Abfrage mit einem Feld, das die Klasse nicht hat, scheitert als Ganzes; daher gegen die echte Klassendefinition
testen (`./console exp:graphql:enable` muss für den Siteaccess eingeschaltet sein). Felder, die nur manche
Installationen haben, gehören in eine eigene Abfrage mit Rückfall, wie `pageExtras()` es für `teaser_intro` und
`sponsored_content_disclosure` macht.

## 2. Die Daten formen (toFull und FullData)

`toFull()` macht aus dem rohen Knoten `FullData` (`ssr/src/types.ts`). Die gemeinsamen Felder (`title`, `mainTopic`,
`authors`, `date`, `image`, `introHtml`, `bodyHtml`, `tags`) wiederverwenden, wo sie passen. Ein eigenes Feld kommt als
optionale oder nullbare Eigenschaft in `FullData` und wird in `toFull()` nur für die eigene Klasse gefüllt, wie
`recipe` für `ng_recipe`.

Rich Text kommt als `html` der API und läuft durch `html()` (das `localizeHtml()` und `tocAnchors()` aufruft); Links
bleiben so im Siteaccess, und die Anker des Inhaltsverzeichnisses entsprechen denen von media.

## 3. Die Komponente schreiben (ssr/src/content/full.tsx)

Aus den vorhandenen Teilen zusammensetzen und in `FULL_VIEWS` eintragen:

```tsx
function MyClass({ full }: { full: FullData }): ReactElement {
  return (
    <article className="view-type view-type-full ng-myclass">
      <FullHeader full={full} name={full.title} />
      {full.image && <FullImage full={full} name={full.title} />}
      <div className="container container-narrow">
        <FullBody full={full} />
      </div>
    </article>
  );
}

export const FULL_VIEWS = { /* ... */ ng_myclass: MyClass };
```

Eine Klasse, deren Seite nur aus ihrem Layout besteht (keine Vollansicht), kommt stattdessen in `LAYOUT_PAGES` in
`data.ts`. Eine Klasse, die media umleitet, in `REDIRECT_TO_ROOT`.

## 4. Layout und Blöcke prüfen

`loadPage()` liest auch das Layout der Seite. Enthält es einen Block, den React nicht rendert (`RENDERED_BLOCKS` in
`ssr/src/lib.ts`), geht die Seite weiter an PHP, mit `block not ported: ...`. Zuerst den Block portieren
([Einen Block schreiben](block-schreiben.md)) oder hinnehmen, dass diese Seiten bei PHP bleiben.

## 5. Bauen und testen

```bash
cd ssr
npm run typecheck && npm test && npm run build
```

Für jede neue reine Hilfsfunktion in `lib.ts` einen Test in `ssr/test/` ergänzen (die Tests laufen gegen
`dist/lib.js`).

## 6. Erst für eine Adresse einschalten

`ssr/site.config.json` wird bei jeder Änderung neu gelesen; für den Schalter selbst ist kein Neustart nötig (ein neuer
Build braucht ihn). Die Klasse in `enabledTypes` eintragen:

```json
"enabledTypes": ["ng_frontpage", "ng_article", "ng_myclass"]
```

Um eine bekannt fehlerhafte Adresse bei PHP zu halten, während sie repariert wird, sie mit Begründung in
`holdAliases` eintragen.

## 7. Mit der Parität vergleichen

```bash
./console exp:react:parity --url=https://www.example.com/react/some/page --ssr=http://127.0.0.1:7390 --min=99
```

Die Zeilen `only in media:` lesen, korrigieren, neu bauen, wiederholen. Mit `--screens=var/parity-screens` kommt der
Screenshot-Vergleich dazu (braucht Playwright in `ssr/`). Die Untergrenze des Paritäts-Workflows liegt heute bei 96 %,
das Ziel bei 99,9 %.

## 8. Ausliefern

Das neue `ssr/dist` auf jeden Knoten bringen und den Dienst neu starten (`vcc node restart <site>` oder
`systemctl restart exp-react-ssr@<user>`). Die Seiten der Klasse leeren, oder alles:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'
```

Zurück geht es, indem die Klasse aus `enabledTypes` entfernt wird: Der nächste Request geht an PHP, auch wenn der
Seitencache noch eine React-Kopie hat.

## Siehe auch

- [Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md)
- [Layouts und Blöcke](layouts-und-bloecke.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Testen](testen.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
