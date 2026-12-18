# Umstieg von Server-Templates: Twig, Smarty und Exponential TPL

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Wer Sites gebaut hat, bei denen der Server jede Seite aus Templates rendert („nur SSR“), mit wenig oder gar keinem
JavaScript im Browser, hat den kürzesten Weg von allen: react_media sind die TPL-Templates des Designs media, neu
geschrieben als React-Komponenten, die weiterhin auf dem Server rendern.

## Die Zuordnung

| Twig / Smarty / Exponential TPL | react_media |
|---|---|
| `pagelayout.tpl` | `ssr/src/Document.tsx` und `ssr/src/pagelayout/*` |
| `node/view/full/full_<class>.tpl` | eine Komponente in `FULL_VIEWS` (`ssr/src/content/full.tsx`) |
| `content/views/<view>/<class>.tpl` | `ItemView` und seine Ansichten in `ssr/src/content/views.tsx` |
| `explayouts/layout.tpl`, `zone.tpl`, `block/*.tpl` | `ssr/src/explayouts/Layout.tsx` |
| `{include uri='design:...'}` / `{% include %}` | eine Komponente importieren und rendern |
| `{def}` / `{% set %}` | ein `const` in der Komponente |
| `{foreach}` / `{% for %}` | `array.map()` mit `key` |
| `{if}` / `{% if %}` | `&&`, der ternäre Operator oder ein frühes `return null` |
| `fetch('content', 'node', ...)` im Template | GraphQL-Abfragen in `ssr/src/data.ts`, vor dem Rendern |
| Escaping mit `\|wash` / `\|e` | React escapt jeden Text von sich aus |
| `\|ezurl` | `aliasHref()` und `siteHref()` in `ssr/src/lib.ts` |
| Override-Regeln (`override.ini`) | der Klassen-Identifier wählt die Komponente; die Design-Kette bleibt für PHP |
| Template-Cache, View-Cache | Seitencache und Cache der API-Antworten im Dienst |

## Was bleibt

- **Jede Seite ist vollständiges HTML.** Keine Lade-Spinner, nichts, worauf Crawler warten müssten.
- **Die Design-Kette.** `design/react_media` ist absichtlich leer; der Siteaccess nennt `react_media, media, ezwebin,
  standard, base`, sodass PHP-media jede Seite rendert, die React nicht rendert.
- **Das Wissen über das Markup von media.** Die Helfer in `lib.ts` übernehmen Template-Logik wörtlich:
  `blockClassName()` baut genau, was `block.tpl` baut, und `metaDescription()` bildet `shorten(160)` nach.

## Was nicht bleibt

- **Kein Datenbankzugriff aus der Ansicht.** Eine Komponente bekommt Props und lädt nie selbst. Braucht sie ein Feld,
  muss die Abfrage in `data.ts` danach fragen.
- **Keine impliziten Globals.** Es gibt kein `$node` und kein `$module_result`: alles steht in `PageData`
  (`ssr/src/types.ts`).
- **Rohes HTML muss ausdrücklich sein.** Rich Text kommt als HTML aus der API und wird mit `dangerouslySetInnerHTML`
  eingesetzt, nur für Felder, die die API gerendert hat.

Ein kurzer Vergleich:

```tpl
{* TPL *}
<h1 class="full-page-title">{$node.data_map.title.content|wash}</h1>
```

```tsx
// React, wie in ssr/src/content/full.tsx (vereinfacht)
<h1 className="full-page-title">{full.title}</h1>
```

## Checkliste für die erste Stunde

1. `full_ng_article.tpl` von media und die Komponente `Article` in `full.tsx` nebeneinander öffnen.
2. `blockClassName()` in `lib.ts` neben `block.tpl` von media lesen.
3. Eine Seite mit `X-Exp-SSR: off` und ohne abrufen; beide mit `exp:react:parity` vergleichen.
4. [Umschalten und vergleichen](umschalten-und-vergleichen.md) lesen.
5. [Einen Seitentyp portieren](seitentyp-portieren.md) lesen.

## Siehe auch

- [Konzepte für Einsteiger](konzepte-einsteiger.md)
- [Komponenten und Props](komponenten-und-props.md)
- [Einen Seitentyp portieren](seitentyp-portieren.md)
- [Architektur](architektur.md)
