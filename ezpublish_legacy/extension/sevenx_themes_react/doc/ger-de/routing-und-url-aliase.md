# Routing und URL-Aliase

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

In react_media gibt es keinen `routes/`-Ordner und keinen Client-Router. Die Adressen gehören Exponential: Jeder
Inhaltsknoten hat einen URL-Alias, und der Dienst rendert den Knoten, der unter diesem Alias liegt. Diese Seite
erklärt, wie aus einem Request-Pfad eine Seite wird und was zwischen React und PHP entscheidet.

## Vom Pfad zum Knoten

`parseRequestPath()` in `ssr/src/lib.ts` entfernt das Präfix des Siteaccess und zerlegt den Rest in den Alias und die
View-Parameter:

```ts
parseRequestPath('/react/fitness/(offset)/10', '/react');
// { alias: 'fitness', viewParameters: { offset: '10' } }
parseRequestPath('/react/', '/react');
// { alias: '', viewParameters: {} }     die Startseite
```

`loadPage()` fragt die API dann nach `node(urlAlias: $alias)`. Die Klasse des Knotens bestimmt die Komponente:
`FULL_VIEWS` in `ssr/src/content/full.tsx` für Vollansichten, `LAYOUT_PAGES` in `ssr/src/data.ts` für Seiten, die nur
aus ihrem Layout bestehen. Die Redaktion benennt und verschiebt Inhalte in der Administration; der Alias ändert sich,
und die Seite folgt ohne Codeänderung.

## Was an PHP geht

Der Dienst rendert nur `GET`- und `HEAD`-Requests innerhalb von `EXP_SSR_PATH_PREFIX`, ohne Query-String, ohne Header
`X-Exp-SSR: off` und ohne View-Parameter (die Ausnahme ist die Suchseite: Ihre Suche sind View-Parameter, und einen
Query-String ignoriert sie wie media). Alles andere wird mit `501`, `X-Exp-SSR: pass` und einem Grund beantwortet,
und das Frontend liefert das PHP-Design media:

```bash
curl -sI 'http://127.0.0.1:7390/react/fitness/(offset)/12' | grep -i reason
# X-Exp-SSR-Reason: view parameters
curl -sI 'http://127.0.0.1:7390/react/recipes?page=2' | grep -i reason
# X-Exp-SSR-Reason: query
```

Modulseiten (`user/login`, `content/search`, `shop/...`) haben keinen Knoten; `loadPage()` lehnt sie ab
(`no content at the address`). Die, die der Dienst selbst zeichnet, stehen in `MODULE_PAGES` in `ssr/src/lib.ts` und
werden in `site.config.json` unter `enabledModules` mit Namen eingeschaltet: `content/view/sitemap`,
`content/view/tagcloud`, `content/search`, `user/forgotpassword`, `user/login`, `user/register`, `shop/cart`,
`user/edit`, `shop/basket`, `shop/wishlist`, alle in der ausgelieferten Datei eingeschaltet. Eine
fehlende geht sofort an PHP (`module switched off`). Das Bearbeitungsformular (`content/edit/...`) geht für alle
Besucher an PHP, vor jeder API-Anfrage (`edit form`). Eine Adresse, zu der nichts passt, bekommt die 404-Seite von
media, von React mit ihrem Status gezeichnet.

## Links innerhalb des Siteaccess

Jeder interne Link braucht das Präfix. Dafür gibt es Hilfsfunktionen statt Zeichenketten-Verkettung:

```ts
aliasHref('/react', 'fitness');        // '/react/fitness'
aliasHref('/react', '');               // '/react'
siteHref('/react', '/content/search'); // '/react/content/search'
siteHref('/react', 'https://example.com/x'); // unverändert
```

Rich Text aus der API verlinkt den Haupt-Siteaccess mit absoluten Adressen; `localizeHtml()` schreibt sie in das
Präfix um und lässt statische Dateien (`/var`, `/extension`, `/design`, `/share`) unberührt.

## Navigation

Links sind einfache `<a href>`. Ein Klick lädt die ganze Seite, meist aus dem Seitencache. Es gibt keine
`<Link>`-Komponente, kein Prefetching und keinen clientseitigen Übergang. So bleibt jede Seite ohne JavaScript
erreichbar, und der PHP-Rückfall bleibt nahtlos: Ein Link auf eine Seite, die React ablehnt, landet einfach bei PHP.

## Im eigenen Fork

Ein Client-Router (React Router, TanStack Router) ist möglich, bedeutet aber: `PageData` bei jeder Navigation im
Browser laden, abgelehnte Seiten mit einem vollen Reload behandeln und Scrollposition und Fokus richtig setzen. Für die
meisten Forks ist das volle Laden plus Seitencache die bessere Wahl.

## Stolperfallen

- Ein fest eingetragenes `/fitness` ohne Präfix verlässt den Siteaccess.
- Seiten von `ng_person` leiten mit `302` auf die Wurzel des Siteaccess um, wie media mit `redirect_to_site_root()`.
- Adressen in `holdAliases` bleiben bei PHP, egal welche Klasse sie haben.

## Siehe auch

- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [React-Konzepte: Einführung](konzepte-einsteiger.md)
- [SEO](seo.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
