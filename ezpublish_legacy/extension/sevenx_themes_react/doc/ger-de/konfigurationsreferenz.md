# Konfigurationsreferenz

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Alle Einstellungen des SSR-Dienstes an einem Ort: die Umgebungsvariablen, die Schlüssel von `ssr/site.config.json`
und der Befehl, der diese Datei schreibt. Die Standardwerte sind die im Code der Version 0.0.1.7.

## Umgebungsvariablen

Werden beim Start gelesen; nach einer Änderung den Dienst neu starten. Mit systemd stehen sie in
`/etc/exp-react-ssr/<user>.env` (Beispiel: `ssr/systemd/example.env`).

### Der Dienst

| Variable | Standard | Bedeutung |
|---|---|---|
| `EXP_SSR_LISTEN` | `127.0.0.1:7390` | `host:port`; ein Host, der nicht Loopback ist, wird abgelehnt, außer mit `EXP_SSR_ALLOW_PUBLIC=1` |
| `EXP_SSR_ALLOW_PUBLIC` | nicht gesetzt | `1` erlaubt eine Adresse außerhalb von Loopback (mehrere Webknoten; die Adresse nach außen geschlossen halten) |
| `EXP_SSR_SITE_URL` | Pflicht | der Origin der Site, z. B. `https://www.example.com`, ohne Pfad |
| `EXP_SSR_API_URL` | die Site-URL | wo die GraphQL-API erreichbar ist |
| `EXP_SSR_SITEACCESS` | `react` | der Siteaccess, in dem gerendert wird (Buchstaben, Ziffern, Unterstrich) |
| `EXP_SSR_PATH_PREFIX` | keins | das URI-Präfix des Siteaccess; `react`, `/react` und `/react/` bedeuten alle `/react` |
| `EXP_SSR_API_TIMEOUT_MS` | `4000` | wie lange eine API-Antwort höchstens dauern darf (0 oder weniger heißt: der Standard) |
| `EXP_SSR_HEAD_TIMEOUT_MS` | `3000` | wie lange das Lesen des Seitenkopfs von media höchstens dauern darf (ein Lesen für alle wartenden Seiten); schlägt es fehl, gilt der letzte gute Kopf, sonst geht die Seite an PHP (`media head unavailable`) |
| `EXP_SSR_THEME_SECONDS` | `60` | wie lange der Seitenkopf von media (Stylesheets, Kopfskripte, Datenblöcke, die Skripte am Ende des Body, mit ihren Pack-Stempeln) aufbewahrt wird, bevor er neu gelesen wird; eine aufbewahrte Seite mit einem anderen Kopf wird neu gerendert |
| `EXP_SSR_LOG` | stdout | eine Logdatei, eine JSON-Zeile je Anfrage |
| `EXP_SSR_API_KEY` | keiner | ein öffentlicher Lese-Key (`exp:graphql:public-key`); die API zählt den Dienst gegen ein eigenes Limit |
| `EXP_SSR_SITE_CONFIG` | `ssr/site.config.json` | eine andere Datei mit den Site-Einstellungen |
| `EXP_SSR_SELF_KEY_FILE` | `<Installation>/var/request-shield/cache/self.key` | der Schlüssel des Request Shield für `X-Exp-Self` |

### Seiten-Cache und Vorwärmen

| Variable | Standard | Bedeutung |
|---|---|---|
| `EXP_SSR_CACHE_TTL` | `60` | Sekunden, die eine gerenderte Seite frisch ist; danach wird sie veraltet ausgeliefert, während ein Rendering sie erneuert |
| `EXP_SSR_CACHE_DIR` | `<Installation>/var/react-ssr-cache` | wohin gerenderte Seiten geschrieben und woraus sie beim Start gelesen werden |
| `EXP_SSR_REWARM_SECONDS` | `1800` | wie oft das Vorwärmen die bekannten Adressen erneut durchläuft |
| `EXP_SSR_FRONT_SECONDS` | `60` | wie oft die Startseite neu gerendert wird |
| `EXP_SSR_WARM` | an | `off`: kein Vorwärmen und kein Zeitgeber für die Startseite; der Dienst rendert nur die Seiten, nach denen gefragt wird (eine Testinstanz) |
| `EXP_SSR_RENDER_WAIT_MS` | `3500` | wie lange eine Anfrage nach einer Seite ohne Kopie auf ihr Rendering wartet; danach antwortet PHP diesem Besucher (`render takes longer than <n> ms`), während das Rendering weiterläuft und für den nächsten aufbewahrt wird |
| `EXP_SSR_CACHE_STALE` | `600` | wird gelesen, wirkt in diesem Build nicht: die letzte gute Kopie wird in jedem Alter ausgeliefert |

### Cache der API-Antworten und Leeren

| Variable | Standard | Bedeutung |
|---|---|---|
| `EXP_SSR_API_CACHE` | `on` | `off` schickt jede Abfrage an die API |
| `EXP_SSR_PERSISTED_QUERIES` | `on` | `off` schickt die seitenunabhängigen Abfragen als einfache, nicht als automatische persistierte Abfragen (der Antwort-Cache des Kernels) |
| `EXP_SSR_VALKEY_URL` | keine (im Prozess) | `redis://`, `rediss://`, `valkey://`, `valkeys://` oder `unix:///pfad?db=N` |
| `EXP_SSR_VALKEY_PREFIX` | `expssr:<siteaccess>:` | Schlüsselpräfix; eines je Site |
| `EXP_SSR_API_CACHE_TTL` | `3600` mit Webhook-Secret, sonst `60` | Sekunden, die eine Antwort bleibt, wenn sie nicht vorher geleert wird |
| `EXP_SSR_WEBHOOK_SECRET` | keins | das Signatur-Secret des Kernel-Webhooks; schaltet `POST /_ssr/webhook` ein |

### Nur systemd

| Variable | Bedeutung |
|---|---|
| `EXP_SSR_NODE` | das Node.js-Programm, das die Unit startet (Standard `node`) |
| `EXP_SSR_ENTRY` | das gebaute `ssr/dist/server.js` |

## `ssr/site.config.json`

Wird zur Laufzeit gelesen und neu gelesen, sobald sich das Änderungsdatum der Datei ändert: kein Neustart nötig.

| Schlüssel | Typ | Von `exp:react:config` geschrieben | Bedeutung |
|---|---|---|---|
| `siteName` | String | ja (`site.ini SiteName`) | der Name der Site in Titeln und im Logo |
| `siteDescription` | String | ja (`MetaDataArray[description]`) | Rückfallwert für Meta- und Open-Graph-Beschreibung |
| `language` | String | ja (HTTP-Code der Locale) | `<html lang>`, `Content-Language`, `og:locale` |
| `mainMenu`, `footerMenu` | `{nodeId, displayId}[]` | ja (`menu.ini [SiteInfo]`) | die Knoten der Menüs |
| `siteInfoRemoteId` | String | ja | Remote-ID des Site-Info-Objekts (Social-Links) |
| `footerLinksRemoteId` | String | ja | Remote-ID des Ordners der Fußzeilen-Links |
| `homeNodeId` | Zahl | ja (`IndexPage`, sonst `RootNode`) | die Wurzel der Site, für Brotkrumen, Sitemap, Themen |
| `cookiePolicyNodeId`, `privacyPolicyNodeId` | Zahl | ja | die Richtlinienseiten |
| `basketViewName` | String | ja (`shop.ini [BasketSettings] BasketViewName`) | der Ansichtsname des Warenkorbs: der Warenkorb-Link im Kopf, `/shop/<name>`; fehlt er: `basket` |
| `phpModules` | String[] | ja | die Module, die PHP für den Siteaccess bedient (jedes Modulverzeichnis seiner Modul-Repositories): eine Adresse in einem davon, die die API nicht auflösen kann (Kernel 20), geht an PHP statt an die 404-Seite von React; `info-collection` (das Pop-up des Lead-Formulars) ist immer dabei |
| `relatedSites` | `{siteaccess, prefix, locale, homePath, homeAlias}[]` | ja | die Sites aus `RelatedSiteAccessList`, wie die Link-Operatoren von media sie sehen: ein Komponenten-Link auf einen Knoten einer anderen Site erhält deren Adresse |
| `footerNotice` | String | ja (übersetzt) | die Zeile in der Fußzeile |
| `exponentialVersion` | String | ja (`fetch('setup', 'version')`) | die Version von Exponential, auf der die Site läuft (die Showcase-Tour) |
| `siteaccesses` | String[] | ja (`site.ini AvailableSiteAccessList`) | die Siteaccesses der Installation: Links in einen anderen bleiben, wie sie sind, und an der Wurzel der Site gibt der Dienst ihre Adressen an PHP |
| `enabledTypes` | String[] | bleibt erhalten | Klassen, die React rendert; fehlt der Schlüssel: alle, die es kann |
| `enabledModules` | String[] | bleibt erhalten | Modulseiten und Knotenansichten, die React rendert, mit Namen: `content/view/sitemap`, `content/view/tagcloud`, `content/search`, `user/forgotpassword`, `user/login`, `user/edit`, `user/register`, `shop/basket`, `shop/cart`, `shop/wishlist`; fehlt oder leer: keine |
| `holdAliases` | `{alias: Grund}` | bleibt erhalten | Adressen, die bei PHP bleiben |

Die Datei dieser Version schaltet in `enabledTypes` diese Klassen ein: `ng_frontpage`, `ng_landing_page`, `ng_topic`,
`ng_article`, `ng_blog_post`, `ng_news`, `ng_category`, `ng_recipe`, `ng_gallery`, `ng_person`, `ng_video`,
`ng_contact_form`; und in `enabledModules` diese Seiten: `content/view/sitemap`, `content/view/tagcloud`,
`content/search`, `user/forgotpassword`, `user/login`, `user/register`, `user/edit`, `shop/cart`, `shop/basket`,
`shop/wishlist`. Die Benutzerseiten brauchen einen Kernel mit `accountForms`; für eine angemeldete Session (das Profil,
Warenkorb und Merkliste eines angemeldeten Besuchers) auch seine View `graphql/token` (Kernel 6.0.15), die das
Formular-Token der Session liefert. `holdAliases` ist leer. Die 404-Seite einer Adresse, zu der nichts passt, braucht keinen Schalter.

```bash
./console exp:react:config --siteaccess=react --dry-run     # JSON ausgeben
./console exp:react:config --siteaccess=react               # ssr/site.config.json schreiben
./console exp:react:config --siteaccess=react --file=/etc/exp-react-ssr/react.json
```

Der Befehl übernimmt `holdAliases`, `enabledTypes` und `enabledModules` aus der vorhandenen Datei. Ein Beispiel für
die Schalter:

```json
{
  "enabledTypes": ["ng_frontpage", "ng_article", "ng_category"],
  "enabledModules": ["content/view/sitemap"],
  "holdAliases": { "about/team": "a block differs from media until its fix lands" }
}
```

## Kernel- und INI-Einstellungen

- Designliste des Siteaccess: `SiteDesign=react_media`, dann `media, ezwebin, standard, base`
  (`doc/siteaccess/react/site.ini.append.php`).
- `settings/design.ini.append.php`: `DesignExtensions[]=sevenx_themes_react`.
- `settings/upgrade.ini.append.php`: `ExtensionStepList[]=expReactUpgradeStepSsrBundle`.
- `settings/siteaccess/react/`: die Einstellungen der media-Site für den Siteaccess `react` (`PathPrefix`,
  `TranslationExtensions[]`, Menüs, Overrides).
- Die GraphQL-API für den Siteaccess einschalten: `./console exp:graphql:enable --siteaccess=react --apply`.

## Siehe auch

- [Installieren und ausliefern](installieren-und-ausliefern.md)
- [Cache und Leeren](cache-und-leeren.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [Request Shield und Signatur](request-shield-und-signatur.md)
