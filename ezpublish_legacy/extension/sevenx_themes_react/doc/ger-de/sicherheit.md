# Sicherheit

> Stufe: Profi · [Alle Leitfäden](index.md)

Ein React-Frontend bringt einen zweiten Server (Node.js) und einen zweiten Renderweg neben PHP. Diese Seite zeigt, was
react_media gegen die üblichen Risiken tut, XSS, CSRF, ein offen erreichbarer Dienst, gefälschte Purges und
durchgesickerte Schlüssel, und was bei Erweiterungen zu beachten ist.

## Der Dienst hängt nicht am Internet

`readConfig()` in `ssr/src/lib.ts` lehnt jedes `EXP_SSR_LISTEN` ab, das keine Loopback-Adresse ist (`127.0.0.1`,
`::1`, `localhost`), es sei denn, `EXP_SSR_ALLOW_PUBLIC=1` ist gesetzt. Diesen Schalter gibt es nur für eine private
Adresse zwischen Webknoten, die nach außen geschlossen sein muss. Allein das Frontend (vcc, Velocity, nginx) spricht mit
dem Dienst.

Die systemd-Unit `ssr/systemd/exp-react-ssr@.service` startet ihn als eigenen Benutzer der Site, mit
`NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome=read-only`, `PrivateTmp`, eingeschränkten Adressfamilien und
Namespaces sowie `MemoryMax=512M`.

## Nur lesen, nur anonym

- Der Dienst rendert nur `GET` und `HEAD`. Jedes `POST` geht an PHP; jedes Formular bearbeitet also der Kernel mit
  seinen Formular-Tokens und Policies.
- Er liest die API anonym (oder mit einem öffentlichen Leseschlüssel, `EXP_SSR_API_KEY`, der nur lesen darf). Eine
  gerenderte Seite enthält nur öffentliche Inhalte; deshalb darf sie gecacht und geteilt werden.
- Ein Besucher mit Session-Cookie (`eZSESSID*` oder `is_logged_in`) bekommt dieselbe öffentliche Seite mit
  `Cache-Control: private, no-store`, und Modulseiten mit Formularen (`user/forgotpassword`) kommen von PHP, damit das
  Formular das Token der Session trägt.
- Der Cache der API-Antworten hält nur anonyme, erfolgreiche, lesende Antworten; ein Request mit `Authorization` oder
  `Cookie` umgeht ihn.

## XSS

- React maskiert jeden Text und jedes Attribut, das es rendert.
- Rich Text ist HTML aus der API (`body { html }`, `full_intro { html }`), erzeugt vom Renderer des Kernels und mit
  `dangerouslySetInnerHTML` eingesetzt (die Komponente `Html` in `ssr/src/content/full.tsx`). Dieses HTML gilt als
  vertrauenswürdige Ausgabe des Kernels; Eingaben von Besuchern oder andere Quellen nie durch dieselbe Komponente geben.
- Links aus Blockparametern laufen durch `linkHref()` in `lib.ts`, das für Adressen mit `javascript:`, `vbscript:` und
  `data:` eine leere Zeichenkette liefert.
- Die Hydrationsdaten schreibt `jsonForScript()`, das `<`, `>`, `&`, U+2028 und U+2029 maskiert; ein Wert kann das
  `<script>`-Element also nicht schließen.
- Statische Dateien: `serveAsset()` normalisiert den Pfad, lehnt alles außerhalb von `dist/client/assets/` ab und
  liefert nur drei Typen aus.

## CSRF

Der Dienst ändert nie etwas und hält daher kein CSRF-Token. Im Browser gilt:

- Formulare (Suche, Passwort vergessen) senden an den Kernel; PHP prüft das Token.
- Der Editor (`ssr/src/edit/index.ts`) liest das Token aus `<meta name="csrf-token">` der PHP-Seite (abgerufen mit
  `X-Exp-SSR: off` und den Cookies des Redakteurs) und sendet es als `X-CSRF-Token` bei jedem Request an
  `<prefix>/graphql/query`. In der Seite liegt kein Schlüssel.

## Webhooks und Purges

`POST /_ssr/webhook` gibt es nur mit `EXP_SSR_WEBHOOK_SECRET`. Der Empfänger aus `@exponentialcms/client` prüft die
HMAC-Signatur über den rohen Body und den Zeitstempel, verwirft schon gesehene Zustellungen und begrenzt den Body auf
1 MiB (`MAX_WEBHOOK_BODY`). Rotieren: `./console exp:graphql:webhooks --rotate=react_ssr --grace=86400 --apply`.

`POST /_ssr/purge` hat keine Authentifizierung; er verlässt sich auf den Loopback-Listener. `/_ssr/purge` daher nicht
über das Frontend erreichbar machen; das nginx-Snippet und vcc leiten nur `GET`/`HEAD` des Präfixes und die Assets weiter.

## Schlüssel

- Der öffentliche Leseschlüssel (`./console exp:graphql:public-key --siteaccess=react --apply`) gehört in die
  Umgebung des Dienstes, nie ins Repository und nie ins Browser-Paket.
- Den Schlüssel des Request Shields für eigene Requests (`var/request-shield/cache/self.key`) liest nur der Server;
  die Signaturen `X-Exp-Self` gelten zwei Minuten und für eine Adresse
  ([Request Shield und Signatur](request-shield-und-signatur.md)).

## Content Security Policy

react_media setzt selbst keine CSP; sie kommt vom Frontend. Eine React-Seite braucht neben den Stylesheets und Bildern
von media: `script-src 'self'` für das Wächter-Skript, `/design/standard/javascript/page/search_suggest.js` und das
Paket unter `<prefix>/_ssr/assets/`. Zwei eingebettete JSON-Blöcke (`exp-react-data`, `exp-cc-config`) und der
JSON-LD-Block sind Daten, keine Skripte; `script-src` braucht dafür kein `'unsafe-inline'`.

## Siehe auch

- [Request Shield und Signatur](request-shield-und-signatur.md)
- [Anmeldung und Sessions](anmeldung-und-sessions.md)
- [Cache und Leeren](cache-und-leeren.md)
- [Auslieferung: Rezepte](auslieferung-rezepte.md)
- [Formulare](formulare.md)
