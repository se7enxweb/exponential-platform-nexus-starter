# Der Service Worker und der Seitencache

> Stufe: Profi · [Alle Leitfäden](index.md)

Zwischen einer Veröffentlichung der Redaktion und dem Bildschirm eines Besuchers können auf einer react_media-Site drei
Caches stehen: der Seitencache des SSR-Dienstes, sein Cache für API-Antworten und im Browser der Service Worker des
media-Designs. Diese Seite erklärt ihr Zusammenspiel und wie man erkennt, welcher eine Seite geliefert hat.

## Der Seitencache des SSR-Dienstes

`ssr/src/server.ts` hält gerenderte Seiten in einer `Map` im Prozess des Dienstes:

- **Frisch** für `EXP_SSR_CACHE_TTL` Sekunden (60). Eine frische Kopie antwortet mit `X-Exp-SSR-Cache: HIT`.
- **Veraltet** danach, in jedem Alter: Die alte Kopie antwortet sofort (`STALE`), während ein Render sie im Hintergrund
  erneuert. Ein Besucher wartet nie auf die API, wenn es eine Kopie gibt. (`EXP_SSR_CACHE_STALE` wird gelesen, hat
  in diesem Build aber keine Wirkung.)
- **Fehlend**: Der Request wartet auf den Render (`MISS`), höchstens `EXP_SSR_RENDER_WAIT_MS` (3500 ms). Danach
  antwortet PHP diesem Besucher (`X-Exp-SSR-Reason: render takes longer than 3500 ms`), während der Render weiterläuft
  und für den nächsten Request aufbewahrt wird. Gleichzeitige Requests für dieselbe Adresse teilen sich einen Render
  (`inflight`).
- Den Seitenkopf von media, den jede Seite verlinkt, liest der Dienst in höchstens `EXP_SSR_HEAD_TIMEOUT_MS`
  (3000 ms), einmal für alle wartenden Seiten; schlägt das Lesen fehl, gilt der letzte gute Kopf, sonst geht die Seite
  an PHP. Der Kopf wird `EXP_SSR_THEME_SECONDS` (60 s) aufbewahrt: seine Stylesheets, das erste Kopfskript, die
  Datenblöcke des Kopfs von media (exp-yt-config) und die Skripte am Ende des Body von media (exp-sw-config, die
  Skripte des Service Workers und des Bildtauschs), mit ihren Pack-Stempeln. Eine aufbewahrte Seite mit einem anderen
  Kopf (ein neuer Pack-Stempel nach einem Deploy) wird nie ausgeliefert, sondern wie eine Seite ohne Kopie neu
  gerendert, sodass keine Seite auf eine gepackte Datei verweist, die es nicht mehr gibt.
- Suchseiten haben einen eigenen Cache: nur im Speicher, 200 Suchen, frisch für `EXP_SSR_CACHE_TTL`, danach neu
  gerendert, während der Besucher wartet; bei jedem Leeren geleert, nie auf die Platte geschrieben oder vorgewärmt.
- Eine 404-Seite wird wie jede Seite aufbewahrt, solange sie frisch ist, aber nie veraltet ausgeliefert und nie auf die
  Platte geschrieben: Danach wird sie wie eine Seite ohne Kopie neu gezeichnet, denn die Adresse kann inzwischen Inhalt haben.
- Seiten, die für eine Sitzung gezeichnet werden (der Warenkorb der Sitzung, die Merkliste eines angemeldeten
  Benutzers, Anmeldung, Profil und Registrierung), werden nie gecacht: Sie werden bei jedem Request gezeichnet und mit
  `private, no-store` gesendet.
- Höchstens 2000 Einträge; der älteste fällt zuerst heraus.
- Jeder gelungene Render wird als JSON-Datei nach `EXP_SSR_CACHE_DIR` geschrieben (Standard `var/react-ssr-cache` der
  Installation) und beim Start zurückgelesen; ein neu gestarteter Dienst antwortet sofort aus seinen letzten Kopien.

Der Cache merkt sich auch Entscheidungen: Eine an PHP übergebene Seite (`pass`) und die Umleitung einer Autorenseite
werden genauso gecacht.

Schalter in `site.config.json` erreichen gecachte Seiten unterschiedlich:

- Eine Modulseite oder Knotenansicht, die in `enabledModules` fehlt, geht sofort an PHP: Diese Prüfung läuft vor dem
  Cache.
- Eine Klasse, die in `enabledTypes` fehlt, oder eine Adresse in `holdAliases` wird im Render geprüft. Eine schon als
  React gecachte Seite wird geliefert, bis sie neu gerendert ist (ist ihre Kopie älter als 60 Sekunden, bekommt der
  nächste Request noch die alte Kopie und stößt diesen Render an). Damit sie sofort neu gerendert wird, leeren; das
  Aufwärmen rendert die markierten Seiten dann, zwei auf einmal:
  `curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'`.

## Leeren und Aufwärmen

Eine Leerung (Webhook oder `POST /_ssr/purge`) **markiert** Seiten, die ein geleertes Tag gezeigt haben, als veraltet;
sie löscht sie nicht. Das Aufwärmen rendert markierte Seiten dann neu, zwei auf einmal, und die alte Kopie wird
geliefert, bis die neue da ist. Das Aufwärmen läuft auch beim Start (die Startseite, dann jede Adresse, auf die sie
verlinkt), alle `EXP_SSR_REWARM_SECONDS` (1800) und für die Startseite allein alle `EXP_SSR_FRONT_SECONDS` (60).
Adressen von Modulen und Systemansichten (`content/`, `user/`, `shop/`, `tags/` ...) werden nicht gecrawlt.

Details und der Cache für API-Antworten: [Cache und Leeren](cache-und-leeren.md).

## Browser- und CDN-Caching

| Antwort | `Cache-Control` |
|---|---|
| React-Seite, anonym | `public, max-age=60` |
| React-Seite, Besucher mit Session-Cookie (`eZSESSID...` oder `is_logged_in`) | `private, no-store` |
| Umleitung einer Autorenseite (302) | `public, max-age=300` (anonym) |
| Browser-Bundle unter `<prefix>/_ssr/assets/` | `public, max-age=31536000, immutable` (Dateinamen enthalten einen Hash) |
| Abgelehnte Seiten, Health, Purge | `no-store` |

Ein vorgeschaltetes CDN kann seine Leerungen an `X-Exponential-Cache-Tags` ausrichten; jede React-Seite trägt diesen
Header.

## Der Service Worker von media

Das PHP-Design media registriert für anonyme Besucher einen Service Worker: `pagelayout/script_bottom.tpl` gibt
`exp-service-worker.js` aus, das nach dem Laden der Seite `/index.js` registriert (auf älteren Installationen
ersatzweise `/sw.js`) und sich zurückhält, wenn ein Session-Cookie da ist.

react_media-Seiten registrieren ihn **nicht**: Das React-`Document` verlinkt nur die Stylesheets von media und dessen
erstes Kopf-Skript (den Farbmodus-Schutz), nicht die Skripte am Ende der media-Seite.

Ein Worker wird aber je Origin und Scope registriert, nicht je Seite. Wer einmal eine PHP-Seite derselben Site gesehen
hat (ein Suchergebnis, ein Anmeldeformular, irgendeine Seite, die React ablehnt), kann den Worker installiert haben, und
er kann dann auch Navigationen zu React-Seiten in seinem Scope beantworten. Anzeichen: Eine Seite sieht nach einer
Auslieferung für ein, zwei Reloads alt aus, oder `X-Exp-Render` fehlt im Netzwerk-Panel des Browsers (die Antwort kam
vom Worker).

Prüfen und ausschließen:

- DevTools, Application, Service workers: Ist einer für den Origin aktiv? „Bypass for network“ schaltet ihn aus dem
  Weg.
- `curl -sI https://www.example.com/react/ | grep -i x-exp` hat nie mit einem Worker zu tun.
- Der Screenshot-Vergleich von `exp:react:parity --screens` läuft mit blockierten Service Workern
  (`serviceWorkers: 'block'` in `ssr/scripts/screens.mjs`) und vergleicht daher immer, was der Server sendet.

## Welcher Cache hat geantwortet?

| Anzeichen | Wo nachsehen |
|---|---|
| `X-Exp-SSR-Cache: HIT` mit altem Inhalt | die Leerung kam nicht an: Webhook registriert? Zeigt `GET /_ssr/health` `webhook: true`? |
| Lange `STALE` | Renders scheitern: Das Log enthält `"event":"render-failed"` |
| Alte Seite, kein `X-Exp-Render` in den DevTools | der Service Worker oder der Browser-Cache |
| `php-fallback` | kein Cache-Problem: Die Seite wird nicht von React gerendert ([SSR debuggen](ssr-debuggen.md)) |

## Siehe auch

- [Cache und Leeren](cache-und-leeren.md)
- [Daten laden und cachen](daten-laden-und-cachen.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [Performance](performance.md)
- [SSR debuggen](ssr-debuggen.md)
