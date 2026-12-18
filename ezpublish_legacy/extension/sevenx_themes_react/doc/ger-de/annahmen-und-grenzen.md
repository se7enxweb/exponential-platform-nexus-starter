# Annahmen und Grenzen

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Eine ehrliche Liste dessen, was react_media über die Site annimmt und was es noch nicht kann, Stand Version 0.0.1.7.
Alles, was hier nicht als React aufgeführt ist, liefert das PHP-Design media aus. Die Site ist also immer vollständig;
offen ist nur, welche Seiten React beantwortet.

## Annahmen

- **Das Design media ist installiert.** `design/react_media` ist leer; Templates, Stylesheets, Bilder und Schriften
  kommen aus `sevenx_themes_media`. Der Dienst liest sogar den Seitenkopf von media (mit `X-Exp-SSR: off`, alle fünf
  Minuten), um genau die Stylesheets von media zu verlinken. Ohne media gibt es nichts, worauf zurückgefallen werden
  kann.
- **Das Inhaltsmodell ist das von media.** Die Abfragen in `ssr/src/data.ts` nennen Klassen und Felder von media
  (`ng_article`, `full_intro`, `teaser_image`, Bildaliase `i1320`, `i480`, `i400`, `i320`, `i160` ...). Ein anderes
  Inhaltsmodell braucht eigene Abfragen. Felder, die manchen Installationen fehlen (`teaser_intro`,
  `sponsored_content_disclosure`), werden getrennt abgefragt; fehlen sie, scheitert die Seite nicht.
- **Menüs kommen aus der INI.** `ssr/site.config.json` enthält die Menüs und Site-Infos, die `menu.ini [SiteInfo]`
  für media liefert, geschrieben von `exp:react:config`. Nach jeder Menüänderung erneut ausführen.
- **Ein Dienst je Siteaccess.** Ein Dienst rendert einen Siteaccess (`EXP_SSR_SITEACCESS`) unter einem Präfix.
- **Ein Webserver davor**, der `GET`/`HEAD` an Node schickt und alles andere sowie jede abgelehnte Seite an PHP (vcc,
  das Node-Modul von Velocity oder der nginx-Ausschnitt in `ssr/systemd/README.md`).
- **Anonyme Daten.** Die API wird anonym gelesen (oder mit öffentlichem Lese-Key). Seiten zeigen nur öffentliche
  Inhalte.

## Seitentypen: heute React, sonst PHP

| Seite | Gerendert von | Wo |
|---|---|---|
| Startseite (`ng_frontpage`), Landingpages (`ng_landing_page`), Themen (`ng_topic`) | React, wenn jeder Block portiert ist | `LAYOUT_PAGES` |
| Artikel, Blogbeitrag, Nachricht (`ng_article`, `ng_blog_post`, `ng_news`) | React | `FULL_VIEWS` |
| Kategorie (`ng_category`), Rezept (`ng_recipe`), Galerie (`ng_gallery`) | React | `FULL_VIEWS` |
| Video (`ng_video`), Kontaktformular (`ng_contact_form`, braucht `Content.formFields` der API) | React | `FULL_VIEWS` |
| Die Showcase-Tour (die Landingpage mit der Remote-ID `showcase-s1-tour`) | React | `ssr/src/content/tour.tsx` |
| Autor (`ng_person`) | React antwortet mit der Weiterleitung von media zur Site-Wurzel | `REDIRECT_TO_ROOT` |
| Sitemap eines Knotens (`content/view/sitemap/<id>`) | React (eingeschaltet); ihre `(offset)`-Seiten PHP | `enabledModules` |
| Tag-Cloud (`content/view/tagcloud/<id>`) | React (eingeschaltet), braucht `tagCloud` der API | `enabledModules` |
| Suche (`content/search`, mit ihren View-Parametern) | React (eingeschaltet), braucht `search.page` der API; PHP für Besucher mit Session | `enabledModules` |
| Passwort vergessen (`user/forgotpassword`) | React (eingeschaltet); PHP für Besucher mit Session | `enabledModules` |
| Warenkorb (`shop/cart`, `shop/basket`), Merkliste (`shop/wishlist`) | React (eingeschaltet): ohne Session der leere Warenkorb von media, der Warenkorb der Session und die Merkliste eines angemeldeten Benutzers für eine Sitzung gezeichnet | `enabledModules` |
| 404-Seite einer Adresse, zu der nichts passt, oder eines nicht verfügbaren Inhalts | React, mit der Fehlerseite und dem Status von media | immer |
| Anmeldung (`user/login`), Registrierung (`user/register`) | React (eingeschaltet), je Session, braucht `accountForms` der API (siehe [Anmeldung und Sessions](anmeldung-und-sessions.md)) | `enabledModules` |
| Profil (`user/edit`) | React (eingeschaltet) für angemeldete Besucher, je Session; braucht `graphql/token` des Kernels | `enabledModules` |
| Das Bearbeitungsformular des eigenen HTML-Box-Entwurfs eines angemeldeten Redakteurs (`content/edit/<ID>/<Version>/<Sprache>`), mit der Redaktionsleiste für Redakteure, die sie haben | React (eingeschaltet), pro Session, nie gecacht; braucht das API-Set `editorial` | `enabledModules` |
| Jedes andere Bearbeitungsformular (andere Klassen, Öffnen eines Entwurfs, Übersetzungen, ein gesperrter Entwurf), Tag-Seiten, andere Shop-Seiten, jede andere Klasse | PHP | |
| Jede andere Seite mit View-Parametern (`(offset)/12`) oder mit Query-String | PHP | |
| Eine Seite, deren Layout einen nicht portierten Block enthält | PHP | `RENDERED_BLOCKS` |

Blöcke, die React rendert: `tpl_block`, `title`, `rich_text`, `column`, `two_columns`, `full_view`, `button`, `list`
(View-Typen `list`, `grid`, `grid_featured`, `mini`, `list_zigzag`, `list_accordion` oder keiner), `gallery`
(`sushi_bar`, `slider`, `thumb_gallery`, `grid_gallery`) und `product_highlight`. Eine dynamische
Collection ohne Gesamtzahl (ein älterer Kernel ohne `LayoutBlock.totalCount`), die leer oder seitenweise ist, schickt
die Seite ebenfalls an PHP.

Auch die Komponenten-Blöcke werden gerendert: `exp_component_hero` (Stile 1-3), `_lead` (1-2), `_quote` (1), `_logos`
(1-2), `_features` (1-7) und `_about` (1-5); siehe [Layouts und Blöcke](layouts-und-bloecke.md#die-komponenten-blöcke).

## Parität ist die Schranke, und sie steht noch nicht bei 100 %

Ein Seitentyp wird eingeschaltet, wenn er media sehr nahe kommt, nicht wenn er perfekt ist. Die Untergrenze des
Paritäts-Workflows liegt bei 96 % des normalisierten Body-DOM; die bekannten Unterschiede stehen je Seite im Log
(`srcset` und `sizes` der Eintragsbilder, die Links zur Cookie-Richtlinie, der Link des Hauptthemas eines Artikels und
die Anker seines Inhaltsverzeichnisses). Ziel sind 99,9 %.

## Formulare

React zeichnet das Formular „Passwort vergessen“, die Suchseite, das Kontaktformular, den Warenkorb, die Merkliste und
(wenn eingeschaltet) Anmeldung, Profil und Registrierung. Jedes Formular sendet mit den Feldnamen von media an den
Kernel, jede Antwort nach dem Absenden ist also eine PHP-Seite. Formulare, die die Session brauchen (Warenkorb,
Merkliste, Benutzerseiten), werden für eine Anfrage mit dem Formular-Token der Session gezeichnet; das Formular
„Passwort vergessen“ und die Suchseite gehen für Besucher mit Session an PHP. Siehe [Formulare](formulare.md).

## Shop und Warenkorb der Session

Der Warenkorb-Link im Kopf nutzt `basketViewName` (`/shop/cart` in der Demo), und die Warenkorbseite antwortet unter
diesem Ansichtsnamen (`shop/cart` oder `shop/basket` in `enabledModules`). Ohne das Sitzungs-Cookie des Kernels ist sie
der leere Warenkorb von media, gecacht wie jede Seite; mit ihm liest der Dienst den Warenkorb der Session mit dem Cookie
des Besuchers vom Sitzungs-Endpunkt und zeichnet ihn nur für diese Anfrage. Ein Warenkorb mit Versandzeile geht an PHP
(der Link des Handlers ist nicht in der API). Die Merkliste eines angemeldeten Benutzers (`shop/wishlist`) wird genauso
gezeichnet. Kasse und die anderen Shop-Seiten kommen von PHP.

## Suche und Benutzerseiten

`content/search` ist React, wenn eingeschaltet, so wie media die Seite zeichnet, aus `search.page` der API; Besucher
mit Session bekommen PHP, denn die Treffer folgen ihren Leserechten. `user/forgotpassword`, `user/login` und
`user/register` sind React; die beiden letzten brauchen einen Kernel mit `accountForms` und für die Anmeldeseite die
Richtlinie `graphql/query` für die Rolle Anonymous. `user/edit` (das Profil) ist für angemeldete Besucher React
und braucht zusätzlich die View `graphql/token` des Kernels (siehe [Anmeldung und Sessions](anmeldung-und-sessions.md)). Jede andere `user/*`-Seite kommt von PHP.

## Bearbeiten

Die Administration bleibt, wie sie ist. Direkt auf der Seite kann eine angemeldete Redakteurin Titel und Intro der
Seite (Artikel, Blogbeiträge, Kategorien) als Entwurf ändern und dann veröffentlichen. Alles andere, auch Layouts und
Blöcke, wird in der Administration bearbeitet. Siehe
[Inline-Bearbeitung für Entwickler](inline-bearbeitung-fuer-entwickler.md).

## Mehrsprachigkeit

Der Dienst hat keine i18n-Bibliothek. Jeder Siteaccess (jede Sprache) braucht einen eigenen Dienst mit eigener
`site.config.json` (`language`, `footerNotice`, übersetzt von `exp:react:config`). Die Texte in den Komponenten
(Button-Beschriftungen, „Skip to main content“, die Beschriftungen des Farbmodus) sind die englischen Texte von media,
fest im Code. Siehe [Mehrsprachigkeit](mehrsprachigkeit.md).

## Grenzen beim Caching

- Leeren markiert Seiten als veraltet; bis das Vorwärmen sie neu rendert, wird die alte Kopie ausgeliefert. Mit Webhook
  erreichen Veröffentlichungen Besucher binnen Sekunden, sonst nach Ablauf der TTL des API-Cache (60 s) plus einem
  Rendering.
- Der Seiten-Cache gilt je Prozess und je Knoten; bei mehreren Knoten jeden Knoten leeren (ein Webhook-Endpunkt je
  Knoten).
- `EXP_SSR_CACHE_STALE` wird gelesen, wirkt in diesem Build aber nicht: Eine veraltete Kopie wird in jedem Alter
  ausgeliefert.
- Eine Seite ohne Kopie wartet höchstens `EXP_SSR_RENDER_WAIT_MS` (3,5 s) auf ihr Rendering; eine langsamere
  beantwortet dieses eine Mal PHP, und das fertige Rendering bedient den nächsten Besucher.
- Angemeldete Besucher bekommen die gecachten anonymen Inhaltsseiten, markiert als `private, no-store`. Die einzigen
  persönlichen Seiten, die React zeichnet (der Warenkorb der Sitzung, die Merkliste eines angemeldeten Benutzers sowie
  Anmeldung, Profil und Registrierung, wenn eingeschaltet), werden für eine Anfrage gezeichnet und nie gecacht.

## Performance-Budget

Ein erzwungenes Budget für Geschwindigkeit oder Barrierefreiheit gibt es noch nicht: Die Hilfe von
`exp:react:parity` führt „speed and accessibility budgets“ als kommend auf, sie sind also **geplant**. Vorhanden sind
`X-Exp-SSR-Cache` und die `ms` jeder Anfrage im Log, die Zähler in `GET /_ssr/health` und `MemoryMax=512M` in der
systemd-Unit. Siehe [Performance](performance.md).

## Weitere Grenzen

- Kein Streaming-SSR, kein Suspense auf dem Server, keine React Server Components: `renderToString` rendert die ganze
  Seite.
- Kein clientseitiges Routing: Jede Navigation lädt eine Seite.
- Der Dienst lauscht nur auf Loopback, außer mit `EXP_SSR_ALLOW_PUBLIC=1`.
- Es wird kein Dockerfile mitgeliefert; ein Beispiel steht unter [Auslieferung: Rezepte](auslieferung-rezepte.md).

## Siehe auch

- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md)
- [Einen Seitentyp portieren](seitentyp-portieren.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
- [FAQ](faq.md)
