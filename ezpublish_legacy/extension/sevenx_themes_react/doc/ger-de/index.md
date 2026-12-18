# Leitfäden zu react_media: ein Lesepfad

> Alle Leitfäden von `sevenx_themes_react` auf Deutsch. [English](../eng-us/index.md)

`react_media` ist das Design `media` von Exponential, gerendert mit React 19: Ein kleiner Node.js-Dienst rendert jede
Seite auf dem Server, der Browser hydriert sie, und das PHP-Design `media` beantwortet jede Seite, die React noch nicht
rendert. Diese Leitfäden richten sich an React-Designer und Integratoren, die das Design nutzen, erweitern oder in ein
eigenes Design übernehmen wollen.

Von oben nach unten lesen oder direkt zum passenden Teil springen. Jede Seite nennt oben ihre Stufe.

## 1. Der Einstieg (Einsteiger)

Die Seite zum vertrauten Stack wählen; jede überträgt dessen Begriffe auf diese Erweiterung.

| Herkunft | Seite |
|---|---|
| Create React App oder eine Vite-Single-Page-App | [von-vite-spa.md](von-vite-spa.md) |
| Next.js | [von-nextjs.md](von-nextjs.md) |
| Remix oder React Router | [von-remix-react-router.md](von-remix-react-router.md) |
| Gatsby | [von-gatsby.md](von-gatsby.md) |
| Astro und Islands | [von-astro.md](von-astro.md) |
| Reines JavaScript ohne Framework | [von-vanilla-js.md](von-vanilla-js.md) |
| jQuery | [von-jquery.md](von-jquery.md) |
| ezjscore und Exponential UI (expui): Serverfunktionen, der Packer, `$.ez()`, `Exp.io` | [von-ezjscore-expui.md](von-ezjscore-expui.md) |
| Nur Server-Templates (Twig, Smarty, Exponential TPL) | [von-server-templates.md](von-server-templates.md) |
| Vue | [von-vue.md](von-vue.md) |
| Svelte | [von-svelte.md](von-svelte.md) |
| Angular | [von-angular.md](von-angular.md) |

Danach die Grundlagen, in dieser Reihenfolge:

1. [React-Konzepte von Exponential: Einführung](konzepte-einsteiger.md)
2. [Routing und URL-Aliase](routing-und-url-aliase.md)
3. [Komponenten und Props für Inhaltsfelder](komponenten-und-props.md)
4. [Theming und CSS](theming-und-css.md)
5. [Installieren und ausliefern](installieren-und-ausliefern.md), dann [Umschalten und vergleichen](umschalten-und-vergleichen.md)
6. [FAQ](faq.md) und [Glossar](glossar.md)

## 2. Damit bauen (Fortgeschritten)

- Versionen und Updates: [React- und Node.js-Versionen](react-und-node-versionen.md)
- Was es (noch) nicht kann: [Annahmen und Grenzen](annahmen-und-grenzen.md)
- Daten: [Hooks und API-Daten](hooks-und-api-daten.md), [Daten laden und cachen](daten-laden-und-cachen.md),
  [GraphQL-Abfragen](graphql-abfragen.md), [TypeScript](typescript.md)
- Inhalte: [Layouts und Blöcke](layouts-und-bloecke.md), [Rich Text](rich-text.md), [Bilder](bilder.md)
- Rund um die Seite: [SEO](seo.md), [Barrierefreiheit](barrierefreiheit.md), [Mehrsprachigkeit](mehrsprachigkeit.md)
- Interaktion: [Formulare](formulare.md), [Anmeldung und Sessions](anmeldung-und-sessions.md), [Zustand](zustand.md),
  [Fehlergrenzen](fehlergrenzen.md), [Analytics und Einwilligung](analytics-und-einwilligung.md)
- Styling: [Tailwind und CSS-Module](tailwind-und-css-module.md)
- Qualität: [Testen](testen.md), [Storybook](storybook.md), [SSR debuggen](ssr-debuggen.md)
- Betrieb: [Auslieferung: Rezepte](auslieferung-rezepte.md), [Cache und Leeren](cache-und-leeren.md),
  [Konfigurationsreferenz](konfigurationsreferenz.md), [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- Über dieses Design hinaus: [Headless ohne diese Erweiterung](headless-ohne-diese-erweiterung.md)
- Kurze Antworten: [Rezepte](rezepte.md)

## 3. In die Tiefe (Profi)

- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md): Paritäts-Gate, Schalter je Seitentyp, Cache- und
  Leerungsmodell, Signatur, Aufwärmen, Fehlerfälle
- [Architektur und Entwicklung](architektur.md)
- [Suspense und Streaming](suspense-und-streaming.md), [Hydration-Fehler](hydration-fehler.md),
  [Performance](performance.md)
- [Einen Seitentyp portieren, Schritt für Schritt](seitentyp-portieren.md),
  [Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md), [Einen Block schreiben](block-schreiben.md)
- [Service Worker und Seitencache](service-worker-und-seitencache.md),
  [Request Shield und Signatur](request-shield-und-signatur.md), [Sicherheit](sicherheit.md)
- [Inline-Bearbeitung für Entwickler](inline-bearbeitung-fuer-entwickler.md) (Redaktion:
  [Redaktionsleitfaden](redaktionsleitfaden.md))
- [CI-Rezepte](ci-rezepte.md)

## 4. Daraus etwas Eigenes machen

[Bitte forken!](forken.md) Die Funktionen der Erweiterung in ein eigenes React-Designpaket übernehmen, dieses
Repository als Upstream-Remote behalten und Verbesserungen zurückschicken.
