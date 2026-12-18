# Komponenten und Props für Inhaltsfelder

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

In react_media hat jedes PHP-Template des media-Designs eine React-Komponente mit demselben Markup. Ihre Props
kommen aus einem einzigen serialisierbaren Objekt, `PageData`, das der Server aus der GraphQL-API von Exponential
baut. Diese Seite zeigt, wie aus Inhaltsfeldern Props werden und wie man in einem Fork eigene ergänzt.

## Ein Objekt hinein, die ganze Seite heraus

`ssr/src/types.ts` legt die Formen fest, die jede Komponente liest:

| Typ | Inhalt | Gebaut von |
|---|---|---|
| `PageData` | die Seite: Präfix, Menüs, Breadcrumb, Zonen, Vollansicht, Fußzeile | `loadPage()` in `ssr/src/data.ts` |
| `FullData` | die Vollansicht eines Knotens: Titel, Autoren, Datum, Bild, Intro- und Body-HTML, Tags, Rezeptangaben, Galerie, Kinder einer Kategorie | `toFull()` in `data.ts` |
| `Item` | ein Eintrag aus der Collection eines Blocks, mit den Feldern, die die Item-Views von media lesen | `toItem()` in `data.ts` |
| `BlockData`, `ZoneData` | Zonen und Blöcke eines Layouts mit Parametern und Einträgen | `toBlock()` in `data.ts` |
| `ImageData` | `src`, `alt`, `width`, `height`, `srcset` | `image()` in `data.ts` |

Komponenten rufen die API nie selbst auf. Der Server lädt, bildet die rohen GraphQL-Antworten auf diese Typen ab
und reicht sie nach unten durch. Dasselbe Objekt landet in `<script id="exp-react-data">`, damit der Browser mit
identischen Props hydriert.

## Ein Feld als Prop

Die Item-Views in `ssr/src/content/views.tsx` sind typisch. Zubereitungszeit und Kalorien eines Rezepts sind
einfache Zahlen auf `Item`:

```tsx
function RecipeDetails({ item }: { item: Item }): ReactElement {
  return (
    <span className="recipe-details">
      {item.preparationTime !== null && (
        <span>
          <i className="icon-clock"></i> <span className="exp_integer-field">{item.preparationTime}</span> min
        </span>
      )}
      ...
    </span>
  );
}
```

Zwei Konventionen stammen aus den Templates von media:

- **Leer heißt `null`, nicht fehlend.** Die Helfer `str()` und `num()` in `data.ts` machen aus leeren Strings und
  Nicht-Zahlen `null`, sodass eine Komponente nur einmal auf `!== null` prüft.
- **Feldklassen entsprechen der PHP-Ausgabe.** `exp_integer-field`, `exp_string-field` und `exp_richtext-field`
  sind die Hüllen, die media um ein Feld schreibt; der Paritätsvergleich prüft sie, und der Inline-Editor findet
  Felder darüber.

## Rich-Text-Felder

Rich Text kommt als fertiges HTML (`body { html }`, `full_intro { html }`). `data.ts` schickt es durch
`localizeHtml()` und `tocAnchors()`, und die Komponente gibt es mit einem kleinen Helfer in
`ssr/src/content/full.tsx` aus:

```tsx
function Html({ html, className }: { html: string; className?: string }): ReactElement {
  return <div className={className ?? 'exp_richtext-field'} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

Warum das so ist und welche Alternative mit React-Elementen `@exponentialcms/react` bietet, steht unter
[Rich Text](rich-text.md).

## Ein Feld im eigenen Fork ergänzen

1. Das Feld abfragen. Für eine Vollansicht gehört es in das Klassenfragment in `pageQuery()` in `data.ts`, etwa
   `... on ng_article { ... subtitle }`. Eine Abfrage, die ein Feld nennt, das die Klasse nicht hat, scheitert als
   Ganzes; also nur Felder ergänzen, die es in dieser Klasse gibt.
2. Die Prop im Typ in `types.ts` ergänzen (`FullData` oder `Item`), typisiert als `string | null`.
3. Sie in `toFull()` oder `toItem()` mit `str()` / `num()` abbilden.
4. Sie in der Komponente ausgeben, mit dem Markup von media, falls media das Feld zeigt.
5. `cd ssr && npm run typecheck && npm test && npm run build`, danach mit `exp:react:parity` vergleichen.

## Stolperfallen

- **Props müssen JSON sein.** `PageData` wird für die Hydration serialisiert. Kein `Date`, keine `Map`, keine
  Funktionen oder Klasseninstanzen; deshalb liefert `formatDate()` in `lib.ts` ein `{ iso, text }`.
- **Im Browser nichts anders berechnen als auf dem Server.** Sprachabhängige Formatierung oder `Math.random()`
  beim Rendern führen zu [Hydration-Fehlern](hydration-fehler.md).
- **Die Klassennamen von media behalten**, auch wenn sie seltsam wirken: Die Stylesheets sind die von media,
  unverändert.

## Siehe auch

- [TypeScript](typescript.md)
- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Bilder und responsive Varianten](bilder.md)
- [Rich Text](rich-text.md)
- [Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md)
