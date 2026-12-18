# FAQ

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Kurze Antworten, jeweils mit einem Link auf die Seite, die mehr erklärt.

## Die Grundlagen

**Was ist react_media?**
Das Design `media` von Exponential, gerendert mit React: Ein Node.js-Dienst rendert jede Seite auf dem Server, der
Browser hydriert sie. Inhalte, URLs, Stylesheets und Markup sind die von media. Siehe
[React-Konzepte: Einführung](konzepte-einsteiger.md).

**Muss ich die Template-Sprache von Exponential kennen?**
Für die Arbeit auf der React-Seite nicht. Beim Portieren liest man die `.tpl`-Dateien von media, um ihr Markup zu
übernehmen. Siehe [Von Server-Templates kommend](von-server-templates.md).

**Welche React-Version?**
React 19 (`^19.2.0` in `ssr/package.json`), TypeScript 5.9, Vite 7, Node.js 22 oder neuer (CI: 22 und 24). Siehe
[React- und Node.js-Versionen](react-und-node-versionen.md).

**Ist es eine Single-Page-App?**
Nein. Jede Seite wird auf dem Server gerendert und funktioniert ohne JavaScript. Links sind normale Links; einen
clientseitigen Router gibt es nicht.

**Was passiert, wenn der Node.js-Dienst ausfällt?**
Das Frontend (vcc, das node-Modul von Velocity oder nginx) bekommt eine abgewiesene Verbindung oder einen Timeout und
liefert die PHP-Seite von media. Besucher sehen dieselbe Site. Siehe [Annahmen und Grenzen](annahmen-und-grenzen.md).

## Seiten

**Welche Seiten sind heute React?**
Startseite, Landing Pages, Themen, Artikel, Blogbeiträge, News, Rezepte, Kategorien, Galerien, Videos,
Kontaktformulare und die Showcase-Tour; Autorenseiten leiten wie bei media um; die Ansichten Sitemap und Tag-Cloud, die
Suchseite, das Formular „Passwort vergessen“, der Warenkorb, die Merkliste eines angemeldeten Benutzers und die
404-Seite. Alles andere ist PHP media. Die Schalter sind `enabledTypes` und `enabledModules` in
`ssr/site.config.json`. Die ganze Tabelle steht in [Annahmen und Grenzen](annahmen-und-grenzen.md).

**Ist die Anmeldeseite React?**
Ja: `user/login` und `user/register` werden für eine Sitzung mit dem eigenen Cookie des Besuchers gezeichnet
(Passkey-Challenge, Formular-Token und Kontoentwurf kommen vom Sitzungs-Endpunkt); sie brauchen einen Kernel mit
`accountForms`. Das Profil (`user/edit`) ist für angemeldete Besucher ebenfalls React. Jede Antwort nach dem Absenden
ist die PHP-Seite. Siehe [Anmeldung und Sessions](anmeldung-und-sessions.md) und [Formulare](formulare.md).

**Warum geht eine ganze Landing Page wegen eines Blocks an PHP?**
Eine Seite wird entweder vollständig so gerendert wie bei media oder gar nicht. Ein Block, den React nicht kennt, lässt
die Seite ablehnen. Siehe [Layouts und Blöcke](layouts-und-bloecke.md) und [Einen Block schreiben](block-schreiben.md).

**Wie sehe ich, warum eine Seite abgelehnt wurde?**
`curl -sI http://127.0.0.1:7390/react/<alias> | grep -i x-exp-ssr-reason` auf dem Knoten. Siehe [Rezepte](rezepte.md).

**Ist der Warenkorb React?**
Ja, unter dem Ansichtsnamen des Warenkorbs (`shop/cart` oder `shop/basket` in `enabledModules`; `basketViewName`
gibt den Warenkorb-Link im Kopf). Ein Besucher ohne Session bekommt den leeren Warenkorb von media, ein Besucher mit
Session den Warenkorb der Session, für diese Anfrage mit seinem Cookie gezeichnet und nie gecacht. Ein Warenkorb mit
Versandzeile, die Kasse und die anderen Shop-Seiten sind PHP.

## Daten und Caching

**Woher kommen die Daten?**
Nur aus der GraphQL-API, über `@exponentialcms/client` und `@exponentialcms/layouts`. Der Dienst liest nie die
Datenbank. Siehe [GraphQL-Abfragen](graphql-abfragen.md).

**Ruft der Browser die API auf?**
Für Besucher nicht: Die Seite trägt ihre Daten als JSON für die Hydration. Nur der Editor-Chunk angemeldeter
Redakteure spricht mit der API, mit deren Session.

**Wie schnell erscheint eine Veröffentlichung?**
Mit registriertem Webhook des Kernels und dem Cron-Teil `graphqlwebhooks` im Minutentakt: innerhalb etwa einer
Minute. Ohne Webhook: wenn die Kopien ablaufen (60 Sekunden für Seiten, 60 für API-Antworten). Siehe
[Cache und Leeren](cache-und-leeren.md).

**Ich habe veröffentlicht, die Seite ist noch alt. Warum?**
`X-Exp-SSR-Cache` prüfen, den Webhook (`webhook: true` in `/_ssr/health`) und den Service Worker im Browser. Siehe
[Service Worker und Seitencache](service-worker-und-seitencache.md).

**Brauche ich Valkey oder Redis?**
Nein. Ohne `EXP_SSR_VALKEY_URL` werden die API-Antworten im Prozess des Dienstes gecacht. Valkey teilt sie zwischen
Diensten und Knoten.

## Entwicklung

**Kann ich Hooks wie `useQuery` verwenden?**
`@exponentialcms/react` bietet `useQuery`, react_media nutzt es aber nicht: Die Daten werden vor dem Rendern auf dem
Server geladen. In eigenen Designs ist es verwendbar. Siehe [Hooks und API-Daten](hooks-und-api-daten.md).

**Kann ich Tailwind verwenden?**
Im eigenen Fork ja, neben dem CSS von media. react_media selbst verwendet die Stylesheets von media unverändert. Siehe
[Tailwind und CSS-Module](tailwind-und-css-module.md).

**Gibt es Suspense oder Streaming?**
Nein. Der Dienst verwendet `renderToString`. Siehe [Suspense und Streaming](suspense-und-streaming.md).

**Wie werden Änderungen getestet?**
`npm test` (der Test-Runner von Node auf dem gebauten `dist/`), die PHP-Tests und der Paritäts-Job, der eine ganze
Site auf sieben Datenbank-Engines installiert und Seiten vergleicht. Siehe [Testen](testen.md).

**Warum baut `npm test` zuerst?**
Die Tests importieren die gebauten Module aus `dist/` (`dist/lib.js`, `dist/apicache.js` ...), dieselben Dateien, die
im Betrieb laufen.

**Braucht der laufende Dienst `node_modules`?**
Nein. Vite bündelt React und das SDK nach `dist/`; Node.js 22 oder neuer genügt.

## Betrieb

**Darf der Dienst auf einer öffentlichen Adresse lauschen?**
Nur mit `EXP_SSR_ALLOW_PUBLIC=1`, für ein privates Netz zwischen Knoten. `/_ssr/purge` hat keine Authentifizierung;
die Adresse muss also nach außen geschlossen sein. Siehe [Sicherheit](sicherheit.md).

**Gibt es ein Docker-Image?**
Es wird keines mitgeliefert. [Auslieferung: Rezepte](auslieferung-rezepte.md) enthält ein Beispiel für ein eigenes.

**Kann ich es auf einer Site verwenden, die nicht die media-Demo ist?**
Die Komponenten bilden die Templates und Klassen von media nach (`ng_article`, `ng_recipe` ...). Ein anderes Design
braucht einen Fork. Siehe [Bitte forken!](forken.md).

**Kann ich zurück zu media wechseln?**
Jederzeit: `SiteDesign=media`, Caches leeren, nicht mehr an Node leiten. Inhalte und URLs sind gemeinsam.

## Siehe auch

- [Glossar](glossar.md)
- [Rezepte](rezepte.md)
- [Alle Leitfäden](index.md)
