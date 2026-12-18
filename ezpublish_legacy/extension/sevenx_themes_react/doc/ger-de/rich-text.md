# Rich Text

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Artikel, Rezepte, Kategorien und Rich-Text-Blöcke enthalten formatierten Text aus der Redaktion. Diese Seite erklärt,
wie react_media ihn heute zeigt, warum, und was das SDK bietet, wenn ein eigenes Design mehr Kontrolle braucht.

## Was die Erweiterung heute tut

Die Seitenabfrage in `ssr/src/data.ts` fragt die API nach dem **gerenderten HTML** jedes Rich-Text-Feldes:

```graphql
... on ng_article { full_intro { html } body { html } }
```

Der Kernel rendert dieses HTML so wie die Templates von media; das Markup stimmt also schon. Der Dienst schickt es dann
durch zwei Hilfsfunktionen aus `ssr/src/lib.ts` (beide ruft `html()` in `data.ts` auf):

- `localizeHtml(html, origin, prefix)`: Die API verlinkt den Haupt-Siteaccess mit absoluten Adressen; im Siteaccess
  `react` verlinkt media sie unterhalb des Präfixes (`/react/...`). Statische Dateien (`/var`, `/extension`,
  `/design`, `/share`) bleiben außerhalb des Präfixes.
- `tocAnchors(html)`: Die API benennt Überschriften-Anker nach dem Feld (`eztoc794_1`), media ohne (`eztoc1`).

Das Ergebnis kommt mit `dangerouslySetInnerHTML` auf die Seite, in der Komponente `Html` aus
`ssr/src/content/full.tsx` (Klasse `exp_richtext-field`) und in `BlockBody` für `rich_text`-Blöcke.

```tsx
function Html({ html, className }: { html: string; className?: string }): ReactElement {
  return <div className={className ?? 'exp_richtext-field'} dangerouslySetInnerHTML={{ __html: html }} />;
}
```

## Ist das sicher?

Das HTML kommt aus der eigenen API der Site, vom Kernel aus dem gespeicherten Rich-Text-Format gerendert, nicht von
einem Besucher. Der Kernel maskiert Text und begrenzt die Elemente, die die Redaktion erzeugen kann. Der Block
`rich_text` ist anders: Sein Parameter `content` ist HTML, das jemand in einen Layout-Block geschrieben hat, und es wird
wie gespeichert gezeigt, so wie `block/rich_text.tpl` von media es tut. Wer Layouts bearbeiten darf, darf HTML in die
Seite schreiben. Siehe [Sicherheit](sicherheit.md).

## Warum nicht der React-Renderer?

`@exponentialcms/richtext` und `<RichText>` aus `@exponentialcms/react` machen aus dem gespeicherten XML einen
typisierten Baum und React-Elemente. Sie stehen in `ssr/package.json`, werden aber heute in `ssr/src` nicht importiert:
Ziel von react_media sind dieselben Bytes wie bei media, und das eigene HTML des Kernels ist der kürzeste Weg dorthin.
Ein eigenes Design, das nicht zu media passen muss, kann sie verwenden:

```tsx
// Ein Beispiel für ein eigenes Design; kein Code dieses Repositorys.
import { RichText } from '@exponentialcms/react';

// Abfrage: body { xml links { urlId nodeId objectId href anchor } }
<RichText xml={node.body.xml} links={node.body.links} headingOffset={1}
          resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)} />
```

Oder in Node.js, ohne React:

```ts
import { parseRichText, toHtml, toText } from '@exponentialcms/richtext';
const tree = parseRichText(xml);
const html = toHtml(tree, { headingOffset: 1 });
const excerpt = toText(tree).slice(0, 160);
```

## Meta-Beschreibungen aus Rich Text

`metaDescription()` in `ssr/src/lib.ts` macht aus dem Intro-HTML das `<meta name="description">` der Seite, so wie
`pagelayout/head/meta.tpl` von media: Tags werden zu Leerzeichen, Leerraum wird zusammengefasst, und Text über 160
Zeichen wird auf 157 gekürzt und endet mit `...`.

## Eingebettete Objekte und Custom Tags

Eingebettete Objekte und Custom Tags im Rich Text rendert der Kernel mit den Templates von media in das Feld `html`.
react_media fügt ihnen kein eigenes Verhalten hinzu; eine Einbettung, die ein Skript auf der Seite braucht (etwa ein
Videoplayer), zeigt nur ihr Server-Markup.

## Siehe auch

- [GraphQL-Abfragen](graphql-abfragen.md)
- [Komponenten und Props](komponenten-und-props.md)
- [SEO](seo.md)
- [Sicherheit](sicherheit.md)
- [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md)
