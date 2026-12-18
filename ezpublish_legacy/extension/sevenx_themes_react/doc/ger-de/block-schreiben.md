# Einen Block schreiben

> Stufe: Profi · [Alle Leitfäden](index.md)

Eine Seite, deren Layout einen Block enthält, den react_media nicht kennt, geht an PHP media. Diese Seite zeigt, wie
eine weitere Blockdefinition (oder ein weiterer View-Typ von `list`) portiert wird, damit auch diese Seiten mit React
rendern. Die Arbeit ist immer dieselbe: das Template von media lesen, eine Komponente mit demselben Markup schreiben,
einschalten, Parität nachweisen.

## 1. Herausfinden, welcher Block eine Seite aufhält

Den Dienst direkt fragen, auf dem Knoten, auf dem er läuft:

```bash
curl -sI http://127.0.0.1:7390/react/some/landing-page | grep -i x-exp-ssr-reason
# X-Exp-SSR-Reason: block not ported: list/carousel
```

Die Log-Zeile des Requests sagt dasselbe (`"pass":"block not ported: list/carousel"`).

## 2. Das Template von media lesen

Die Block-Templates liegen in `extension/sevenx_themes_media/design/media/templates/explayouts/block/`. Zu notieren:

- die Wrapper-Klassen (`block.tpl` baut sie; `blockClassName()` in `ssr/src/lib.ts` bildet das schon nach);
- die Parameter, die das Template liest (`param(block.parameters, '<name>')` liefert `''` für einen fehlenden, wie die
  Template-Sprache);
- die Eintragsansicht, die das Template für jeden Eintrag einbindet (`ItemView` in `ssr/src/content/views.tsx` kennt
  `overlay`, `standard`, `standard_with_intro`, `listitem`, `listitem_with_intro`, `line`, `line_with_intro`, `mini`).

## 3. Sicherstellen, dass die Daten da sind

Die Felder der Einträge kommen aus `ITEM_SELECTION` in `ssr/src/data.ts`. Liest das Template ein Feld, das nicht in der
Auswahl steht, es dort im Fragment der Klasse ergänzen (`... on ng_article { ... }`) und in `toItem()` abbilden. Jedes
Feld wird Teil von `Item` in `ssr/src/types.ts`.

## 4. Die Komponente schreiben

In `ssr/src/explayouts/Layout.tsx`, neben `Grid` und `GridFeatured`. Eine Skizze für einen neuen View-Typ von `list`
(ein Beispiel; `carousel` ist kein View-Typ, den dieses Repository mitliefert):

```tsx
function Carousel({ block }: { block: BlockData }): ReactElement | null {
  if (block.items.length === 0) return null;
  const view = block.itemViewType || 'overlay';
  return (
    <div className="carousel-row">
      {block.items.map((item) => (
        <div className="carousel-item" key={item.locationId}>
          <ItemView item={item} view={view} />
        </div>
      ))}
    </div>
  );
}
```

Aus `List` aufrufen (`if (vt === 'carousel') return <Carousel block={block} />;`), oder für eine neue Definition einen
`case` in `BlockBody` ergänzen.

Regeln, die die Parität halten:

- Dieselben Elementnamen, Klassennamen und Attributwerte wie bei media. Text, den das Template schreibt, ist Englisch
  und bleibt hier Englisch.
- Kein `Date.now()`, `Math.random()` oder `window` beim Rendern: Server und Browser müssen dasselbe Markup erzeugen
  ([Hydration-Fehler](hydration-fehler.md)). Verhalten, das nur im Browser läuft, gehört in `useEffect`, wie bei
  `SushiBar` mit dem Zustand des Sliders.

## 5. Einschalten

Den View-Typ (oder die Definition) in `RENDERED_BLOCKS` in `ssr/src/lib.ts` eintragen:

```ts
list: ['', 'list', 'grid', 'grid_featured', 'mini', 'carousel'],
```

Solange diese Zeile unverändert ist, lehnt `unportedBlock()` die Seite weiter ab; eine halb fertige Komponente erreicht
also nie einen Besucher.

## 6. Bauen, testen, vergleichen

```bash
cd ssr && npm run typecheck && npm test && npm run build
./console exp:react:parity --url=https://www.example.com/react/some/landing-page --ssr=http://127.0.0.1:7390
```

Für jede neue Hilfsfunktion einen Unit-Test in `ssr/test/lib.test.mjs` ergänzen (die Tests importieren `dist/lib.js`,
Hilfsfunktionen gehören daher in `lib.ts`). Dann den Build ausliefern und den Dienst neu starten
([Auslieferung: Rezepte](auslieferung-rezepte.md)).

## Siehe auch

- [Layouts und Blöcke](layouts-und-bloecke.md)
- [Einen Seitentyp portieren](seitentyp-portieren.md)
- [Komponenten und Props](komponenten-und-props.md)
- [Testen](testen.md)
- [Hydration-Fehler](hydration-fehler.md)
