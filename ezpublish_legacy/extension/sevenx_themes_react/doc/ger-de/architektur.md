# Architektur und Entwicklung

## Die Teile

- **Das Design `react_media`** (`design/react_media`): absichtlich leer. Ein Siteaccess nennt es vor `media`; jedes
  Template, Stylesheet, Bild und jede Schrift kommt so aus media, und media ist der Rückfall für jede Seite.
- **Der SSR-Dienst** (`ssr/`): TypeScript (strict), React 19, mit Vite gebaut zu einer Datei je Einstieg
  (`dist/server.js`, `dist/lib.js`) und dem Browser-Paket (`dist/client/assets/`). Daten kommen nur aus der
  GraphQL-API von Exponential über `@exponentialcms/client` und `@exponentialcms/layouts`.
- **Der Befehl** `exp:react:parity` (`bin/php/reactparity.php`, `classes/expreactparitydom.php`).

## Ein Request

1. `parseRequestPath()` trennt die Adresse in den URL-Alias im Siteaccess und seine View-Parameter.
2. `loadPage()` liest Knoten, Menüs und Site-Info in einer Abfrage und das Layout der Seite (Zonen, Blöcke und ihre
   Einträge; Kopf und Fuß des geteilten Layouts über die Zonenverknüpfung) in einer zweiten. Eine Seite, deren
   Klasse keine Komponente hat, wird abgelehnt, sobald der Knoten bekannt ist.
3. `Document` rendert das ganze HTML-Dokument: den Kopf von media (die Stylesheets, die media verlinkt, gelesen aus
   dem Kopf der media-Seite), die Zonen und Blöcke des Layouts mit dem Markup von media, die Cookie-Steuerung und die
   Daten für die Hydration.
4. Im Browser hydriert `client.tsx` das Dokument; interaktive Teile (Hauptmenü, Farbmodus, Suche, Benutzermenü,
   Sushi-Bar, Cookie-Steuerung) arbeiten mit React. Ohne JavaScript ist die Seite vollständig.

## Die Templates von media abbilden

Eine Komponente je media-Template, mit den Klassen und dem Markup von media:

| media | react_media |
|---|---|
| `pagelayout.tpl`, `pagelayout/header*.tpl`, `footer.tpl`, `cookie_control.tpl` | `src/Document.tsx`, `src/pagelayout/*` |
| `explayouts/layout.tpl`, `zone.tpl`, `block/*.tpl` | `src/explayouts/Layout.tsx` |
| `content/views/<view>/<class>.tpl` (Eintragsansichten) | `src/content/views.tsx` |
| `node/view/full/full_<class>.tpl` | `src/content/full.tsx` (`FULL_VIEWS`) |
| `full_ng_contact_form.tpl`, `content/views/payload/ng_contact_form.tpl`, `content/datatype/collect/*.tpl` | `src/content/ContactForm.tsx`: sendet an `content/action` des Kernels mit den Feldnamen von media (IDs aus `Content.formFields` der API), per `fetch()` wie das Formular-Skript von media, als normales Absenden, wenn der Request Shield seine Browserprüfung verlangt, und ohne JavaScript |
| `user/forgotpassword.tpl` (das leere Formular) | `src/module/ForgotPassword.tsx` (`moduleRoute()` in `src/lib.ts`) |
| `user/login.tpl` (mit `user/parts/passkey_login.tpl`) | `src/module/Login.tsx` (für eine Sitzung gezeichnet) |
| `user/edit.tpl` (das Profil) | `src/module/Profile.tsx` (für eine Sitzung gezeichnet) |
| `user/register.tpl` (mit den Bearbeitungs-Templates `ezstring`, `ezuser` und `mailpreferences/parts/signup.tpl` von media) | `src/module/Register.tsx` (für eine Sitzung gezeichnet) |
| `content/search.tpl` (das `content/front_search_page.tpl` des Kernels), `content/views/search.tpl`, `search/ng_video.tpl`, `navigator/google.tpl` | `src/module/Search.tsx`, `src/module/Navigator.tsx`, Daten: `src/module/search.ts` |
| `node/view/sitemap.tpl`, `node/view/tagcloud.tpl` | `src/module/Sitemap.tsx`, `src/module/TagCloud.tsx` (`nodeViewRoute()` in `src/lib.ts`) |
| `shop/basket.tpl`, `shop/wishlist.tpl` | `src/module/Basket.tsx`, `src/module/Wishlist.tsx` (für eine Sitzung gezeichnet; ohne Sitzung der leere Warenkorb von media) |
| `error/parts/page.tpl`, gefüllt wie `error/kernel/<n>.tpl` (Kernel-Fehler 3 und 20, Status 404) | `src/module/ErrorPage.tsx` (`kernelErrorPage()` in `src/lib.ts`) |
| `pagelayout/header/user_menu.tpl` (angemeldet) | `src/pagelayout/Header.tsx` (`page.account`) |

## Seiten von Modulen

Die Seite eines Moduls hat keinen Inhaltsknoten, also lehnt `loadPage()` sie ab. `moduleRoute()` nennt die, die
react_media selbst zeichnet, mit ihrer genauen Adresse (ohne View-Parameter, ohne Query-String); `loadModulePage()`
liest nur, was um sie herum steht (Menüs, Fußzeilen-Links, Site-Info), und `Document` zeichnet sie mit dem
Pagelayout von media, ohne Layout. Ihre Formulare senden mit Action, Feldnamen und Knöpfen von media an den Kernel; sie
funktionieren also ohne JavaScript, und jede Antwort ist die PHP-Seite. Besucher mit Sitzungs-Cookie bekommen das
Formular „Passwort vergessen“ und die Suchseite von PHP, dessen Formulare dann das Formular-Token der Sitzung tragen.
Warenkorb, Merkliste und die Benutzerseiten werden stattdessen für eine Sitzung gezeichnet (unten).

Jede Modulseite und Knotenansicht wird in `site.config.json` unter `enabledModules` mit Namen eingeschaltet (von
`exp:react:config` übernommen), eine nach der anderen, sobald sie die Parität besteht: `content/view/sitemap`,
`content/view/tagcloud` (braucht `tagCloud` des Kernels), `content/search`, `user/forgotpassword`, `user/login`,
`user/register`, `user/edit` sowie der Warenkorb unter seinem Ansichtsnamen
(`shop/cart`, `shop/basket`) und `shop/wishlist`. Eine fehlende Seite geht sofort an PHP, auch wenn der Seitencache
noch eine Kopie hat. Die 404-Seite einer Adresse, zu der nichts passt (`ErrorPage` in `src/data.ts`,
`src/module/ErrorPage.tsx`), braucht keinen Schalter.

Der Kernel hält einen Warenkorb je Sitzung. Ein Besucher ohne Sitzungs-Cookie bekommt den leeren Warenkorb von media
(gecacht wie jede Seite). Ein anonymer Besucher mit Sitzung bekommt den Warenkorb der Sitzung: Der Dienst liest ihn
mit dem Cookie des Besuchers von `<prefix>/graphql/query` (der Commerce-Warenkorb der Web-Sitzung; der Aufruf trägt
die Eigenanfrage-Signatur des Dienstes), rendert ihn nur für diese Anfrage (kein Seitencache, kein API-Cache,
`private, no-store`), und seine Formulare senden wie die von media an den Kernel. Der Warenkorb eines angemeldeten
Besuchers und die Merkliste (die Seite eines angemeldeten Benutzers) werden genauso gelesen, zusammen mit dem
Seitenkopf und dem Formular-Token des Benutzers (`accountForms { profile }`), das in jedes POST-Formular geschrieben
wird, wo ezformtoken es in die PHP-Seite schreibt. Alles andere bleibt bei PHP: ein Warenkorb mit Versandzeile (der
Link des Handlers ist nicht in der API), eine Merkliste ohne angemeldete Sitzung und jede Antwort des Endpunkts, die
nicht das ist, was die Seite braucht.

### Seiten, die bei PHP bleiben

| Seite | Warum |
|---|---|
| jede Antwort nach dem Absenden | der Kernel beantwortet den POST mit seiner eigenen Seite; der Dienst beantwortet nur `GET` und `HEAD` |
| `content/edit/...` | das Bearbeitungsformular hängt an einem Entwurf und dem Formular-Token der Sitzung; geht vor jeder API-Anfrage an PHP |
| die Seiten einer angemeldeten Sitzung auf einem Kernel ohne `graphql/token` | der Sitzungs-Endpunkt lehnt einen angemeldeten POST ohne das Formular-Token der Sitzung ab (`form token 404`) |
| der zweite Anmeldeschritt (Zwei-Faktor) | er lebt in der Sitzung des Kernels, nur im Webformular |
| ein Warenkorb mit Versandzeile | der Link des Versand-Handlers ist nicht in der API |
| Kasse und die anderen Shop-Seiten, Tag-Seiten | nicht portiert |
| die `(offset)`-Seiten der Sitemap | View-Parameter außer denen der Suche |

### Seiten, die für eine Sitzung gezeichnet werden

`user/login`, `user/edit` und `user/register` hängen von der Sitzung des Besuchers ab. Sie werden bei jeder Anfrage gezeichnet und nie
aufbewahrt (`SESSION_KINDS` in `src/lib.ts`, `renderSession()` in `src/server.ts`). `loadSessionForms()` schickt die
Abfrage `accountForms` des Kernels **mit dem eigenen Cookie des Besuchers** an den Sitzungs-Endpunkt
(`<prefix>/graphql/query`); die Sitzung des Kernels bleibt so die einzige Wahrheit:

- `user/login` (nicht angemeldet): Die Passkey-Challenge wird in die Sitzung des Besuchers ausgestellt, und das
  `Set-Cookie` des Kernels geht an den Browser weiter. „Angemeldet bleiben“ und „Sign Up“ folgen der Antwort des
  Kernels. Ein angemeldeter Besucher bekommt die PHP-Seite.
- `user/edit` (angemeldet): die Kontodaten, die Links des Profils, das Benutzermenü im Seitenkopf (`page.account`)
  und das Formular-Token der Sitzung in jedem POST-Formular und im Kopf, wie ezformtoken sie schreibt. Ein nicht
  angemeldeter Besucher bekommt die PHP-Seite, die zur Anmeldung weiterleitet.
- `user/register` (mit Sitzungs-Cookie, nicht angemeldet): die Attribute des Kontoentwurfs der Sitzung
  (`RegisterUserID`, vom Kernel wie in seiner Ansicht angelegt), die optionalen E-Mails und die Knöpfe; das Formular
  sendet an `user/register`, dessen Ansicht ihren Entwurf findet. Ein erster Besuch ohne Sitzungs-Cookie bekommt die
  Cookie-Prüfung von PHP (die Weiterleitung nach `user/register/2`).
- Die Antworten tragen `Cache-Control: private, no-store`; lehnt der Sitzungs-Endpunkt ab, übernimmt PHP.
- Jedes Formular sendet an den Kernel. Ein zweiter Anmeldeschritt (Zwei-Faktor) und jede Antwort nach dem Absenden
  bleiben PHP-Seiten.
- Knöpfe für Social Login werden nicht gezeichnet: Sind Anbieter in `[SocialLogin]` eingeschaltet, die Seite vorher
  vergleichen.
- Mit Namen eingeschaltet wie die anderen (`user/login`, `user/edit`, `user/register` in `enabledModules`). Voraussetzung: Exponential mit `accountForms` (GraphQL, „Kontoformulare“) und für die Anmeldeseite die Richtlinie
  `graphql/query` für die Rolle Anonymous im Siteaccess.

Eine angemeldete Sitzung braucht für den POST an den Sitzungs-Endpunkt das Formular-Token der Sitzung (ezformtoken
weist einen POST eines angemeldeten Benutzers ohne es ab). Der Dienst liest es deshalb zuerst mit dem Cookie des
Besuchers von `<prefix>/graphql/token` (Kernel 6.0.15; GET, privat, ohne CORS) und sendet es in `X-CSRF-Token`; ohne
diese View geht die Seite an PHP.

## Die Suchseite

`content/search` und seine View-Parameter (`/content/search/(text)/ostern/(offset)/10`) zeichnet der Dienst selbst,
wenn `enabledModules` `content/search` nennt; ein Query-String wird dort ignoriert, wie media ihn ignoriert. Die Seite
kommt aus `search.page` des Bereichs search (GraphQL `searchPage`, Kernel-main von Exponential 6 ab 2b5b93b717; der
Siteaccess nennt `search` in `rest.ini [ApiOperationSettings] EnabledSetList[]`): dieselbe Suchmaschine, Sortierung,
Seitengröße, derselbe Teilbaum, dieselbe Filterleiste, aktiven Filter und Seitenzahlen wie media, aus demselben
Kernel-Code. Die Felder, die die Suchansicht von media je Treffer zeigt (Intro, Bild, Datum), kommen aus der
Inhalts-API; welche davon eine Klasse hat, ist nicht öffentlich, also lernt der Dienst es, wenn die Klasse zum ersten
Mal unter den Treffern ist (eine kleine Abfrage je Feld, gemerkt, solange der Prozess läuft). Die Formulare senden an
den Kernel wie die von media.

Suchseiten haben einen eigenen Cache: nur im Speicher, 200 Suchen, frisch für `EXP_SSR_CACHE_TTL`, bei jedem Purge
geleert, nie auf die Platte geschrieben oder vorgewärmt. Besucher mit Sitzung bekommen PHP (die Treffer folgen ihren
Leserechten). Die Seite geht auch an PHP, wenn die Klasse eines Treffers nicht in der Inhalts-API ist, die Felder einer
Klasse nicht gelernt werden können oder ein Treffer ein Vimeo- oder Dailymotion-Video ist.

Einen Seitentyp portieren: seine Felder in die Abfrage in `src/data.ts`, seine Komponente in `FULL_VIEWS`,
`npm run build`, mit `exp:react:parity` vergleichen, dann ausliefern.

## Entwickeln

```bash
cd ssr
npm run deps
npm run typecheck && npm test && npm run build
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -s http://127.0.0.1:7399/react/ | head
```

Die CI der Erweiterung prüft das PHP auf jeder Version, die composer.json zulässt, die Versions- und
Lizenzangaben, und typprüft, testet und baut den Dienst auf Node.js 22 und 24.
