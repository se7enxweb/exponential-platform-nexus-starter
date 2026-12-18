# Exponential-React-Konzepte: ein Leitfaden für Einsteiger

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

React ist vertraut, Exponential vielleicht noch nicht. Diese Seite erklärt die wenigen Begriffe aus Exponential, auf
denen react_media aufbaut, in der Reihenfolge, in der sie bei einem Seitenaufruf vorkommen. Der letzte Teil,
„Fortgeschrittene Theorie“, zeigt, warum das Design im Produktivbetrieb sicher ist; er lohnt sich, sobald die
Grundlagen sitzen.

## Der Inhaltsbaum

Exponential speichert alles als **Inhalt** in einem einzigen Baum. Jeder Platz im Baum ist ein **Knoten** (auch
Location genannt). Die Startseite der Demo-Site ist ein Knoten, „Recipes“ ein Knoten darunter, und jedes Rezept ein
Knoten unter „Recipes“. Ein Knoten hat:

- eine **Knoten-ID** (zum Beispiel `89` für den Startknoten in `ssr/site.config.json`, `homeNodeId`);
- einen **Pfad** aus Knoten-IDs ab der Wurzel (`pathString`, den `loadPage()` zu `pathArray` macht);
- einen **URL-Alias**, die lesbare Adresse (`recipes/banana-bread`).

Aus React-Sicht ist der Baum die Quelle des Routings: Eine Routendatei gibt es nicht. Eine URL wird über ihren Alias
nachgeschlagen, und der gefundene Knoten bestimmt, was angezeigt wird.

## Klassen und Felder

Jedes Inhaltsobjekt hat eine **Klasse**, benannt mit einem String wie `ng_article`, `ng_recipe` oder `ng_category`.
Die Klasse ist der Inhaltstyp: Sie legt die **Felder** (Attribute) fest, etwa `title`, `full_intro`, `body`, `image`
oder `preparation_time`.

In react_media wählt die Klasse die Komponente. `FULL_VIEWS` in `ssr/src/content/full.tsx` ordnet einer Klasse eine
React-Komponente zu, so wie das PHP-Design media `node/view/full/full_<class>.tpl` wählt:

```ts
export const FULL_VIEWS = {
  ng_article: Article,
  ng_blog_post: Article,
  ng_news: Article,
  ng_gallery: Gallery,
  ng_category: Category,
  ng_recipe: Recipe,
};
```

Die Felder kommen als Props in der Komponente an, nachdem `ssr/src/data.ts` sie aus der API gelesen und aufbereitet
hat (`toFull()` und `toItem()` erzeugen die Typen `FullData` und `Item` aus `ssr/src/types.ts`).

## Siteaccesses

Ein **Siteaccess** ist ein Zugang zur selben Installation: ein URL-Präfix oder ein Host, dazu eigene Einstellungen
(Design, Sprache, Menüs). Die Demo-Installation hat den Siteaccess `site`, gerendert von PHP, und den Siteaccess
`react`, gerendert von dieser Erweiterung, beide auf denselben Inhalten. Der SSR-Dienst erfährt Siteaccess und
Präfix aus der Umgebung:

```bash
EXP_SSR_SITEACCESS=react EXP_SSR_PATH_PREFIX=/react
```

Jede API-Anfrage trägt den Siteaccess (Header `X-Siteaccess`, gesetzt von `@exponentialcms/client`), damit die API in
dessen Sprache und mit dessen Rechten antwortet.

## Designs und die Designkette

Ein Siteaccess nennt Designs in einer Reihenfolge: `react_media, media, ezwebin, standard, base`. Ein Template, ein
Stylesheet oder ein Bild kommt aus dem ersten Design, das es hat. `design/react_media` ist absichtlich leer, also
kommt alles aus `media`. Diese Kette ist zugleich der PHP-Rückfall, der weiter unten beschrieben ist.

## Layouts und Blöcke

Die meisten Seiten entstehen mit **Exponential Layouts**, dem Page-Builder. Ein Layout hat **Zonen** (Kopf, Hauptteil,
Fuß ...), eine Zone enthält **Blöcke** (Titel, Rich Text, Liste, Button, Galerie ...), und ein Listenblock hat eine
**Collection** von Einträgen (manuell oder dynamisch: „die neuesten Artikel unter diesem Knoten“). Die Zonen eines
geteilten Layouts (Kopf und Fuß der Site) werden in jede Seite verknüpft.

`fetchLayout()` aus `@exponentialcms/layouts` liest das Layout einer Seite in einer Abfrage;
`ssr/src/explayouts/Layout.tsx` rendert Zonen und Blöcke mit dem Markup von media. Welche Blockdefinitionen
react_media zeichnen kann, steht in `RENDERED_BLOCKS` in `ssr/src/lib.ts`. Mehr dazu unter
[Layouts und Blöcke](layouts-und-bloecke.md).

## Die GraphQL-API und die SDK-Pakete

Der Dienst liest alle Daten aus der **GraphQL-API** von Exponential (`/api/graphql`), die je Siteaccess eingeschaltet
wird:

```bash
./console exp:graphql:enable --siteaccess=react --apply
```

Die SDK-Pakete liegen auf GitHub (noch nicht auf npm) und werden von dort über `ssr/package.json` installiert:

| Paket | Aufgabe | Heute von react_media genutzt |
|---|---|---|
| `@exponentialcms/client` | typisierter GraphQL-Client: Abfragen, Cache-Tags, API-Keys, Webhooks | ja (`data.ts`, `apicache.ts`, `webhook.ts`) |
| `@exponentialcms/layouts` | Layouts, Zonen und Blöcke; `./edit` für die Live-Bearbeitung | ja (`fetchLayout`, der Editor) |
| `@exponentialcms/write` | typisierte Mutationen (Entwürfe, Veröffentlichen) | ja (der Editor) |
| `@exponentialcms/react` | `ExponentialProvider`, `useQuery`, `<RichText>`, `<ExpImage>` | installiert, nicht importiert |
| `@exponentialcms/query` | Query-Builder (`nodeQuery`, `childrenQuery`, `searchQuery`) | installiert, nicht importiert |
| `@exponentialcms/richtext` | Rich Text als typisierter Baum, sicheres HTML, Markdown, Text | installiert, nicht importiert |

Die Seiten nutzen heute das von der API gerenderte `html` der Rich-Text-Felder. Die übrigen drei Pakete stehen für
eigene Komponenten bereit; siehe [Hooks und API-Daten](hooks-und-api-daten.md).

## SSR und Hydration

Ein kleiner Node.js-Dienst (`ssr/src/server.ts`) rendert jede Seite mit `renderToString` und liefert vollständiges
HTML. Die Daten, aus denen gerendert wurde, stehen als JSON in der Seite
(`<script type="application/json" id="exp-react-data">`). Im Browser ruft `ssr/src/client.tsx`
`hydrateRoot(document, <Document ... />)` mit genau diesen Daten auf, und die interaktiven Teile (Menü, Farbmodus,
Suche, Benutzermenü, Sushi-Bar, Cookie-Steuerung) werden lebendig. Ohne JavaScript ist die Seite trotzdem vollständig.

Einen clientseitigen Router gibt es nicht: Ein Klick auf einen Link lädt die Seite ganz normal, und der Dienst
beantwortet das meist aus seinem Seiten-Cache.

## Der PHP-Rückfall

Der Dienst rendert nur, was er genau so rendern kann wie media. Für alles andere antwortet er mit Status `501` und
`X-Exp-SSR: pass`, und der Webserver davor liefert die PHP-Seite von media aus. Dasselbe passiert, wenn Node nicht
läuft, zu langsam ist oder scheitert. Eine Besucherin bekommt immer eine Seite.

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp-render'
# X-Exp-Render: react-ssr       (React hat gerendert)
curl -sI -H 'X-Exp-SSR: off' https://www.example.com/react/recipes | grep -i '^x-exp-render'
# die PHP-Seite von media, zum Vergleich
```

## Fortgeschrittene Theorie

Wenn die Grundlagen sitzen: Diese Ideen machen react_media sicher genug für eine echte Site. Jede hat ihren eigenen
Abschnitt unter [Fortgeschrittene Theorie](konzepte-fortgeschritten.md).

- **Parität als Schranke.** React darf eine Seite nur beantworten, wenn ihr HTML dem von media entspricht.
  `exp:react:parity` vergleicht beide als normalisiertes DOM; ein CI-Job installiert eine ganze Site auf sieben
  Datenbanken und schlägt unter einer Untergrenze fehl (heute 96 %, Ziel 99,9 %).
- **Schalter je Seitentyp.** `enabledTypes`, `enabledModules` und `holdAliases` in `ssr/site.config.json` schalten
  Seitentypen, Modulseiten und einzelne Adressen zur Laufzeit ein oder aus, ohne Neustart.
- **Cache und Leeren.** Ein Seiten-Cache mit Stale-while-revalidate und ein Cache der API-Antworten (im Prozess oder
  in Valkey), beide geleert über die Cache-Tags der API, sobald der signierte Webhook des Kernels eine Veröffentlichung
  meldet.
- **Signatur.** Die eigenen Aufrufe des Dienstes tragen `X-Exp-Self`, ein HMAC, das der Request Shield prüft, und auf
  Wunsch einen öffentlichen Lese-Key, damit Limits für Besucher nie den Renderer bremsen.
- **Vorwärmen.** Nach dem Start und alle 30 Minuten durchläuft der Dienst die eigene Startseite und ihre Links, damit
  Besucher selten auf ein Rendering warten.
- **Fehlerfälle.** Jeder Fehler (API-Timeout, Fehler, Node aus) endet in der PHP-Seite, nie in einer Fehlerseite.

## Siehe auch

- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md)
- [Architektur und Entwicklung](architektur.md)
- [Routing und URL-Aliase](routing-und-url-aliase.md)
- [Komponenten und Props](komponenten-und-props.md)
- [Glossar](glossar.md)
