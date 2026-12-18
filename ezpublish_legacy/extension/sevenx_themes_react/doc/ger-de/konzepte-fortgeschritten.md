# Fortgeschrittene Theorie: warum react_media sicher bleibt

> Stufe: Profi · [Alle Leitfäden](index.md)

Der [Leitfaden für Einsteiger](konzepte-einsteiger.md) endet mit sechs Ideen. Diese Seite erklärt jede davon mit dem
Code dahinter. Sie gehört gelesen, bevor man ändert, wie Seiten geroutet, gecacht oder abgelehnt werden.

## 1. Parität als Schranke

react_media ist kein „React-Theme, das ähnlich aussieht“. Es ist das Markup von media, erzeugt von React. Ein
Seitentyp wird erst eingeschaltet, wenn seine Ausgabe der PHP-Seite entspricht.

- `./console exp:react:parity --url=<Seite>` holt die Seite zweimal: mit `X-Exp-SSR: off` (PHP media) und ohne
  (React). `expReactParityDom` (`classes/expreactparitydom.php`) zerlegt beide in Tokens (Elemente mit ihren
  maßgeblichen Attributen, und Text) und ignoriert Leerraum, Reihenfolge von Attributen und Klassen, die Adressform
  von Bildaliasen, die Dateinamen des Packers und Skriptinhalte. Die Ähnlichkeit ist der Anteil übereinstimmender
  Tokens.
- Eine Seite besteht, wenn beide Antworten denselben Status haben und die Ähnlichkeit des Body mindestens `--min`
  erreicht (Standard 100).
- `--screens=<Verzeichnis>` ergänzt einen Screenshot-Vergleich bei 1440 px und 960 px mit Faktor 2, hell und dunkel
  (`ssr/scripts/screens.mjs`).
- `.github/workflows/parity.yml` installiert `sevenx_multisite_react` auf SQLite, MySQL 8.4, PostgreSQL 17,
  MongoDB 7, Oracle Free 23, SQL Server 2022 und Firebird 5, startet den Dienst mit Valkey und Webhook und schlägt unter
  `PARITY_MIN` fehl (heute 96 %; erster Lauf: Startseite 96,76 %, `/recipes` 98,43 %, ein Artikel 98,39 %). Ziel sind
  99,9 %.

Die Schranke steckt auch im Renderer: `layoutDeclineReason()` in `ssr/src/lib.ts` lehnt eine Seite ab, deren Layout
einen Block enthält, den React nicht wie media zeichnen kann. Eine halb portierte Seite erreicht so nie Besucher.

## 2. Schalter je Seitentyp

`ssr/site.config.json` wird neu gelesen, sobald sich das Änderungsdatum der Datei ändert (`getSiteConfig()` in
`ssr/src/siteconfig.ts`). Diese Schalter wirken also ohne Neustart:

| Schlüssel | Wirkung |
|---|---|
| `enabledTypes` | die Klassen, die React rendert; jede andere geht an PHP (`switched off: <class>`). Fehlt der Schlüssel: jede Klasse, die der Dienst kann. |
| `enabledModules` | Modulseiten und Knotenansichten in React, mit Namen: `content/view/sitemap`, `content/view/tagcloud`, `content/search`, `user/forgotpassword`, `user/login`, `user/register`, `user/edit`, `shop/cart`, `shop/basket`, `shop/wishlist` (alle ausgeliefert eingeschaltet) |
| `holdAliases` | einzelne Adressen, die bei PHP bleiben, jeweils mit Begründung (`held back: <reason>`) |

Eine ausgeschaltete Seite geht sofort an PHP, auch wenn der Seiten-Cache noch eine React-Kopie hat.

## 3. Cache und Leeren

Zwei Caches, ein Signal zum Leeren. Einzelheiten unter [Cache und Leeren](cache-und-leeren.md).

- **Seiten-Cache** (`server.ts`): eine `Map` mit höchstens 2000 gerenderten Seiten, jede mit den Cache-Tags von allem,
  was sie zeigt. 60 s frisch (`EXP_SSR_CACHE_TTL`); danach wird die alte Kopie in jedem Alter ausgeliefert, während ein
  einziges Rendering sie erneuert (Stale-while-revalidate ohne Obergrenze). Je Adresse läuft höchstens ein Rendering.
  Jedes gelungene Rendering wird nach `EXP_SSR_CACHE_DIR` geschrieben und beim Start zurückgelesen.
- **Cache der API-Antworten** (`apicache.ts`): GraphQL-Antworten, geschlüsselt nach Abfrage, Variablen und
  Siteaccess, im Prozess (5000 Einträge) oder in Valkey (`EXP_SSR_VALKEY_URL`), geteilt von allen Knoten mit demselben
  Präfix. Gespeichert werden nur anonyme, erfolgreiche, rein lesende Antworten.
- **Leeren**: Der Webhook des Kernels (`POST /_ssr/webhook`, signiert) oder `POST /_ssr/purge` nennt Cache-Tags.
  Zuerst fallen die API-Antworten weg, dann werden die Seiten nur als veraltet **markiert** (`at = 0`) und vom
  Vorwärmen neu gerendert, je zwei gleichzeitig. Scheitert das Leeren in Valkey, antwortet der Dienst mit 500, und
  Exponential stellt erneut zu.

## 4. Signatur

Der Dienst ist Client seiner eigenen Installation. Läuft dort der Request Shield (`exp_request_shield`), würden
Prüfungen für Besucher wie das Tempolimit oder die Browserprüfung auch den Renderer treffen. Deshalb trägt jeder
serverseitige Aufruf:

```text
X-Exp-Self: <Unix-Zeit>.<hex HMAC-SHA256 über "time\nMETHOD\nhost\npath?query">
```

erzeugt mit `var/request-shield/cache/self.key` (`ssr/src/selfsign.ts`). Der Shield akzeptiert das zwei Minuten lang
und nur für diese Adresse; die Regeln des Kernels (Policies, Sessions, Formular-Tokens) gelten weiter. Unabhängig
davon sorgt ein **öffentlicher Lese-Key** in `EXP_SSR_API_KEY` dafür, dass die API den Dienst gegen ein eigenes Limit
zählt. Siehe [Request Shield und Signatur](request-shield-und-signatur.md).

## 5. Vorwärmen

Beim Start stellt der Dienst seine Cache-Dateien wieder her, rendert die Startseite, dann jede Adresse dieses
Siteaccess, auf die sie verlinkt, und die Links dieser Seiten, je zwei gleichzeitig. Das wiederholt er alle 1800 s
(`EXP_SSR_REWARM_SECONDS`), die Startseite zusätzlich alle 60 s (`EXP_SSR_FRONT_SECONDS`). Adressen von Modulen und
Systemansichten (`content/`, `user/`, `shop/`, `tags/` ...) werden nicht durchlaufen: Sie gehen meist an PHP, und jedes
Rendering kostet mehrere API-Anfragen.

## 6. Fehlerfälle

| Was ausfällt | Was Besucher bekommen |
|---|---|
| Node läuft nicht | der Frontserver bekommt eine abgewiesene Verbindung und liefert PHP media |
| API langsamer als `EXP_SSR_API_TIMEOUT_MS` (4000) oder fehlerhaft | eine Kopie aus dem Cache, wenn es eine gibt; sonst 503 + `X-Exp-SSR: pass`, PHP media |
| Seitentyp, Block oder Modul nicht portiert | 501 + `X-Exp-SSR: pass` mit Begründung, PHP media |
| Valkey nicht erreichbar | der Antwort-Cache meldet nach spätestens einer halben Sekunde „nicht im Cache“; die Seite kommt aus der API |
| Fehlerhafter Build nach dem Ausliefern | der Dienst startet nicht oder antwortet mit 5xx; PHP media |
| Hydration-Abweichung im Browser | React rendert den abweichenden Teil im Client neu; Warnung `react_media: hydration` in der Konsole |

Die Regel hinter allen Fällen: React ist ein Beschleuniger vor einer vollständigen PHP-Site, nie ein einzelner Punkt,
an dem alles scheitert.

## Siehe auch

- [Exponential-React-Konzepte für Einsteiger](konzepte-einsteiger.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
