# HTTP-Header und Endpunkte

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Was der SSR-Dienst aus einer Anfrage liest, was er antwortet und welche wenigen Adressen er außer Seiten bedient.
Nützlich für die Konfiguration des Webservers davor, für die Fehlersuche mit `curl` und für das Monitoring.

## Request-Header, die der Dienst liest

| Header | Wirkung |
|---|---|
| `X-Exp-SSR: off` | wird immer abgelehnt, der Frontserver liefert also PHP media (genutzt von der Paritätsprüfung und beim Lesen des Theme-Kopfs) |
| `Cookie` | `eZSESSID...` oder `is_logged_in` bedeutet eine Session: Antworten werden `private, no-store`, Modulseiten gehen an PHP |
| `X-Request-Id` | wird als Request-ID in Antwort und Log übernommen; sonst wird eine zufällige erzeugt |

Außerdem lehnt der Dienst jede Methode außer `GET`/`HEAD` ab, jeden Query-String, jede Adresse außerhalb des Präfixes
und jede Adresse mit View-Parametern wie `(offset)/12`.

## Eine gerenderte Seite

```bash
curl -sI http://127.0.0.1:7390/react/recipes
```

| Header | Wert |
|---|---|
| Status | `200` (oder `302` für eine Seite, die media weiterleitet, etwa eine Autorenseite) |
| `X-Exp-Render` | `react-ssr` |
| `X-Exp-SSR-Cache` | `HIT` (frische Kopie), `STALE` (alte Kopie, eine Erneuerung läuft), `MISS` (eben gerendert) |
| `X-Exponential-Cache-Tags` | die Cache-Tags der API von allem, was die Seite zeigt, durch Leerzeichen getrennt |
| `X-Request-Id` | die Request-ID, auch in der Logzeile |
| `Cache-Control` | `public, max-age=60` anonym, `private, no-store` mit Session (`max-age=300` bei Weiterleitungen) |
| `Content-Language` | die Sprache des Siteaccess, z. B. `en-US` |

## Eine abgelehnte Seite

```text
HTTP/1.1 501 Not Implemented
X-Exp-SSR: pass
X-Accel-Redirect: @exp_ssr_php
X-Exp-SSR-Reason: switched off: ng_recipe
Cache-Control: no-store
```

Der Frontserver macht daraus die PHP-Seite: nginx über `X-Accel-Redirect` zur benannten Location `@exp_ssr_php`, vcc
und Velocity über ihre Node-Anbindung. Ein Fehler beim Rendern antwortet mit `503`, denselben Headern und dem Grund
`error`. Gründe, die vorkommen:

| Grund | Bedeutung |
|---|---|
| `method`, `off`, `query`, `outside prefix`, `view parameters` | die Anfrage selbst gehört PHP |
| `module switched off`, `session form` | eine Modulseite, die nicht in `enabledModules` steht, oder Besucher mit Session |
| `edit form` | das Bearbeitungsformular des Kernels (`content/edit/...`): Öffnen eines Entwurfs, eine Übersetzung, View-Parameter und jede Bearbeitungsadresse, solange `content/edit` nicht in `enabledModules` steht; vor jeder API-Anfrage beantwortet und nie gecacht |
| `edit form: <Grund>` | das Formular eines Entwurfs, das React zeichnen würde, an PHP übergeben: `not signed in`, `<Klasse> not ported`, `<Datentyp> not ported`, `locked` (ein anderer Benutzer hält die Bearbeitungssperre), `<Feld> hidden`, `not translatable field`, `no form token`, `no page from the API`, `no metadata state`, `no form from the API`, `session end point <Status>`, `editor sidebar: kernel page <Status>`, `editor sidebar: unknown markup` (die Kopie des Formulars beim Kernel, für die Redaktionsleiste gelesen, war nicht lesbar, oder ihre Leiste hat eine unbekannte Form) |
| `not a page` | ein Endpunkt des Kernels unter dem Präfix (`graphql/`, `api/`, `expwt/`, `ezjscore/`, `explayouts_ui_api/`): sofort PHP, vor jeder Session-Prüfung |
| `editor sidebar` | ein angemeldeter Benutzer, der auf den Seiten von media die Redaktionsleiste bekommt (Erweiterung expwt, Richtlinie `expwt/use`), auf einer Session-Seite: PHP, bis React die Leiste zeichnet. Aus dem Sitzungs-Endpunkt gelesen (`accountForms.profile`; bis der Kernel die Richtlinie selbst nennt, zählt ein Benutzer, der sich an einem Admin-Siteaccess anmelden darf), einmal pro Sitzung und zehn Minuten, über einen Hash des Sitzungs-Cookies gemerkt |
| `editor sidebar: pending` | ein angemeldeter Besucher auf einer Session-Seite, dessen Antwort zur Redaktionsleiste noch nicht gemerkt ist: diese Anfrage kommt sofort von PHP (standardmäßig ohne Warten; `EXP_SSR_SIDEBAR_WAIT_MS` setzt eine Wartezeit), die Prüfung läuft weiter und ihre Antwort gilt für die nächsten Anfragen |
| `editor sidebar: unknown` | ein angemeldeter Besucher, für den der Sitzungs-Endpunkt keine Antwort geben konnte (kein Formular-Token, eine Ablehnung, ein Fehler): PHP |
| `switched off: <class>`, `held back: <reason>` | `enabledTypes` oder `holdAliases` in `site.config.json` |
| `not ported: <class>` | keine Komponente für die Klasse |
| `no content at the address`, `no layout for the page` | die API fand keinen Knoten oder kein Layout |
| `block not ported: <definition>[/<view type>]`, `full view not ported` | das Layout hat einen Block, den React nicht zeichnet |
| `item view not ported: <view>/<class>` | ein Block zeigt einen Eintrag in einer Eintragsansicht, deren Template für diese Klasse nicht portiert ist (`PORTED_ITEM_VIEWS` in `ssr/src/lib.ts`) |
| `empty dynamic collection`, `paged collection without total` | die API kann eine Collection nicht so beantworten, wie media sie zeigt |
| `siteaccess <name>` | an der Wurzel der Site: eine Adresse eines anderen Siteaccess der Installation (`siteaccesses`) |
| `render takes longer than <n> ms` | noch keine Kopie, und das Rendern dauert länger als `EXP_SSR_RENDER_WAIT_MS`; es läuft weiter und wird für den nächsten Request aufbewahrt |
| `media head unavailable: <Grund>` | der Seitenkopf von media ließ sich nicht in `EXP_SSR_HEAD_TIMEOUT_MS` lesen, und es gibt keinen früheren |
| `contact form: <Grund>` | ein Kontaktformular, dessen Felder die API nicht liefert (`Content.formFields`) |
| `session basket: <Grund>`, `session wish list: <Grund>` | ein Warenkorb mit Versandzeile oder keine Antwort des Sitzungs-Endpunkts |
| `signed in`, `not signed in`, `no session yet`, `no account`, `session end point <status>`, `form token <status>` ... | eine für eine Sitzung gezeichnete Seite, die dieser Besucher von PHP bekommt (siehe [Anmeldung und Sessions](anmeldung-und-sessions.md)) |
| `vimeo or dailymotion video`, `no search.page`, `a hit ...` | eine Suchseite, die media mit Daten zeichnet, die die API nicht liefert |
| `error` | das Rendern ist gescheitert (API-Timeout, Fehler) |

Die PHP-Antwort ist mit `X-Exp-Render: php-fallback` gekennzeichnet (siehe
[Umschalten und vergleichen](umschalten-und-vergleichen.md)).

## Endpunkte des Dienstes

| Methode und Pfad | Wirkung |
|---|---|
| `GET /_ssr/health` (auch `<prefix>/_ssr/health`) | JSON: `status`, `version`, `siteaccess`, `prefix`, `client` (Browser-Paket vorhanden), `cached` (Seiten), `apiCache` (Speicher, TTL, Einträge, hits, misses, bypassed, stored, storeErrors), `webhook`, `rendered`, `passed`, `errors`, `started` |
| `POST /_ssr/purge` | Body `{"tags":["c312"]}`; `{}` leert alles; Antwort `{"purged":n,"answers":m}` |
| `POST /_ssr/webhook` (auch unter dem Präfix) | der signierte Webhook des Kernels; `404` ohne `EXP_SSR_WEBHOOK_SECRET`, `401` bei falscher Signatur, `204` wenn verarbeitet, `500` wenn das Leeren scheiterte (Exponential stellt erneut zu) |
| `GET <prefix>/_ssr/assets/*` | das Browser-Paket, `Cache-Control: public, max-age=31536000, immutable` |

```bash
curl -s http://127.0.0.1:7390/_ssr/health
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["ez-all"]}'
```

Der Dienst lauscht auf Loopback, `/_ssr/purge` ist also nur vom Host aus erreichbar. Er wird nur unter `/_ssr/purge`
bedient (nicht unter dem Präfix); nie vom öffentlichen Frontserver aus routen.

## Header der eigenen ausgehenden Aufrufe

| Header | Wann |
|---|---|
| `X-Siteaccess` | jede API-Anfrage (gesetzt von `@exponentialcms/client`) |
| `X-Exp-Self` | jeder serverseitige Aufruf, wenn die Schlüsseldatei des Request Shield existiert |
| der API-Key (`apiKey()` von `@exponentialcms/client`) | API-Anfragen, wenn `EXP_SSR_API_KEY` gesetzt ist |
| `X-Exp-SSR: off`, `User-Agent: exp-react-ssr` | das Lesen des Seitenkopfs von media (Stylesheets), alle fünf Minuten |

## Das Log

Eine JSON-Zeile je Anfrage, zum Beispiel:

```json
{"time":"2026-12-08T10:00:00.000Z","rid":"9f2c1a7b3d4e5f60","path":"/react/recipes","status":200,"ms":12,"cache":"HIT"}
```

Weitere Ereignisse: `listening`, `warm`, `purge`, `webhook`, `render-failed`, `stopping`. Abgelehnte Anfragen loggen
`"status":501,"pass":"<reason>"`.

## Siehe auch

- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [SSR debuggen](ssr-debuggen.md)
- [Cache und Leeren](cache-und-leeren.md)
- [Sicherheit](sicherheit.md)
