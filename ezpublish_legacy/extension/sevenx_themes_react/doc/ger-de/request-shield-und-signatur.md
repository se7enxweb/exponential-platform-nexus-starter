# Der Request Shield, die Signatur X-Exp-Self und der öffentliche Leseschlüssel

> Stufe: Profi · [Alle Leitfäden](index.md)

Eine Exponential-Site mit der Erweiterung `exp_request_shield` prüft Besucher: ein Tempolimit und eine Browser-Prüfung.
Der SSR-Dienst ist kein Besucher, sendet aber viele Requests von einer Adresse. Diese Seite erklärt die beiden
Mechanismen, die verhindern, dass Shield und Ratenlimits der API zwischen dem Dienst und seiner eigenen Site stehen:
die Eigensignatur `X-Exp-Self` und einen öffentlichen Leseschlüssel.

## X-Exp-Self: die Eigensignatur

`ssr/src/selfsign.ts` signiert die serverseitigen Requests des Dienstes mit einem Schlüssel, den nur die Installation
hat:

```text
X-Exp-Self: <Unix-Zeit>.<hex HMAC-SHA256>
HMAC-Eingabe: "<Zeit>\n<METHODE>\n<Host, kleingeschrieben>\n<Pfad mit Query>"
Schlüssel:    var/request-shield/cache/self.key   (64 Hexadezimalziffern; EXP_SSR_SELF_KEY_FILE nennt eine andere Datei)
```

Es ist dieselbe Signatur, die der Shield selbst erzeugt (`expRequestShield::selfHeader()`). Der Shield lässt einen
Request mit gültiger Signatur **vor seinen Besucherprüfungen** durch, zwei Minuten lang und nur für die signierte
Adresse. Die eigenen Regeln des Kernels gelten weiterhin vollständig: Richtlinien, die Session, Formular-Tokens. Eine
Signatur verleiht keine Rechte; sie sagt nur „dieser Request kommt von der Installation selbst“.

Welche Requests signiert werden:

| Request | Code |
|---|---|
| Jede GraphQL-Abfrage | `signedFetch()` in `ssr/src/data.ts`, um das `fetch` des Clients gelegt |
| Der Seitenkopf von media (um die Stylesheet-Links zu lesen) | `themeAssets()` in `ssr/src/theme.ts`, Signierer von `server.ts` übergeben |
| Die `HEAD`-Prüfungen für Video-Vorschaubilder | `resolveVideoThumbs()` in `ssr/src/videothumb.ts` |

```ts
export function ownRequestSignature(url: string, method: string, now = Math.floor(Date.now() / 1000), file = KEY_FILE): string | null
```

Keine Schlüsseldatei (kein Shield installiert) heißt kein Header: `ownRequestSignature()` liefert `null`, und die
Requests gehen unsigniert hinaus.

### Regeln

- Der Dienst läuft als eigener Benutzer der Site und kann `self.key` daher lesen. Den Schlüssel nie woandershin
  kopieren, nie in eine Umgebungsdatei, ein Repository oder ein Container-Image legen.
- Der Browser sieht weder den Schlüssel noch eine Signatur: `theme.ts` und `videothumb.ts` stecken auch im
  Browser-Bundle; deshalb bekommen sie den Signierer als Parameter, statt `selfsign.ts` zu importieren (dieses Modul
  nutzt `node:crypto` und `node:fs`).
- Die Uhrzeit zählt: Die Signatur trägt ihre Zeit. Ein Knoten, dessen Uhr Minuten abweicht, erzeugt abgelehnte
  Signaturen; NTP laufen lassen.

Test des Signierers: `ssr/test/selfsign.test.mjs` (`npm test`).

## Der öffentliche Leseschlüssel

Die API begrenzt anonyme Requests je IP-Adresse. Alle Requests des Dienstes kommen von 127.0.0.1 (oder der Adresse des
Knotens); eine stark besuchte Site kann dieses Limit erreichen. Ein **öffentlicher Leseschlüssel** gibt dem Dienst
stattdessen ein eigenes Limit (`RateLimitPublicKey` in `graphql.ini`).

Ein öffentlicher Leseschlüssel darf nur lesen (`graphql:read`), nur in den Siteaccesses, die er nennt, und sein
Besitzer ist ein Benutzer, der nur liest. Der Kernel legt all das mit einem Befehl an (ohne `--apply` ein Probelauf):

```bash
./console exp:graphql:public-key --siteaccess=react                 # was angelegt würde
./console exp:graphql:public-key --siteaccess=react --apply         # anlegen; das Token wird einmal gezeigt
./console exp:graphql:public-key --list
./console exp:graphql:public-key --revoke=expk_4f2a9c1d7e3b --apply
```

`--new` legt einen zweiten Schlüssel an, obwohl einer existiert, `--days` setzt die Laufzeit. Der allgemeine Befehl
geht auch: `./console exp:graphql:keys --create --public ...` (siehe den Leitfaden des Kernels zu API-Schlüsseln).

Das Token an den Dienst geben:

```bash
# /etc/exp-react-ssr/<site user>.env (systemd), oder die Umgebung des Dienstes in vcc oder Velocity
EXP_SSR_API_KEY=expk_...
```

`readConfig()` in `ssr/src/lib.ts` liest es; `makeClient()` übergibt es als `auth: apiKey(config.apiKey)`.

Auch wenn er „öffentlich“ heißt: Das Token gehört nicht in Repositorys. Es kennzeichnet das eigene Frontend und sein
Kontingent.

### Der Schlüssel und der Cache für API-Antworten

`apiKey()` aus `@exponentialcms/client` sendet den Schlüssel als `Authorization: Bearer expk_...`. `cacheKey()` in
`ssr/src/apicache.ts` speichert nie eine Antwort auf einen Request mit Header `Authorization` oder `Cookie`. Mit
gesetztem `EXP_SSR_API_KEY` kommen die Abfragen also nicht aus dem Cache für API-Antworten (Valkey oder im Prozess);
sie erscheinen in `GET /_ssr/health` als `bypassed`. Der Seitencache ist nicht betroffen. Beides abwägen: Der Schlüssel
hebt das API-Limit für den Dienst an, der Antwort-Cache senkt die Zahl der API-Requests. Auf einer Site mit Webhook und
Valkey hält der Antwort-Cache allein den Dienst meist deutlich unter dem anonymen Limit; vor dem Hinzufügen eines
Schlüssels die Zähler prüfen.

## Siehe auch

- [Sicherheit](sicherheit.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Auslieferung: Rezepte](auslieferung-rezepte.md)
- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md)
