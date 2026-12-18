# CI-Rezepte

> Stufe: Profi · [Alle Leitfäden](index.md)

Die Erweiterung bringt zwei GitHub-Actions-Workflows mit. Diese Seite erklärt, was sie prüfen und wie ein Fork oder
eine eigene Pipeline sie wiederverwendet.

## Was mitgeliefert wird

| Workflow | Wann | Was er tut |
|---|---|---|
| `.github/workflows/ci.yml` | bei jedem Push auf main und jedem Pull Request | prüft die Syntax des PHP auf jeder Version, die `composer.json` zulässt, führt `tests/parity-dom-test.php` und `tests/ssr-bundle-unpack-test.php` aus, prüft, dass `ezinfo.php`, `extension.xml`, `composer.json` und `ssr/package.json` bei Version und Lizenz übereinstimmen, und prüft die Typen, testet und baut den SSR-Dienst auf Node.js 22 und 24 |
| `.github/workflows/parity.yml` | bei Pushes und Pull Requests, die `ssr/`, `design/`, `classes/`, `bin/` oder `settings/` ändern, nachts um 03:17 UTC, von Hand | installiert eine ganze Site (`sevenx_multisite_react`) auf sieben Datenbank-Engines, startet den SSR-Dienst mit Valkey und Webhook und führt `exp:react:parity` aus |

## Der SSR-Job allein

Der kleinste sinnvolle Job für einen Fork, mit denselben Schritten wie `ci.yml`:

```yaml
ssr:
  runs-on: ubuntu-latest
  strategy:
    matrix:
      node: ['22', '24']
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node }}
    - working-directory: ssr
      run: |
        npm run deps
        npm run typecheck
        npm test
        npm run build
```

`npm test` baut zuerst und führt dann `node --test test/*.test.mjs` gegen `dist/` aus.

## Der Paritäts-Job in Kürze

1. Den Kernel (`se7enxweb/exponential`, main) auschecken und diesen Commit der Erweiterung hineinlegen.
2. `composer install`, dann `bin/php/install.php --package=sevenx_multisite_react --apply --no-crontab` mit den
   `--db-*`-Optionen der Engine.
3. Den eingebauten PHP-Server mit `tests/ci/php-server-router.php` starten (er schickt `/api/` an den REST-Einstieg).
4. Den Webhook mit `exp:graphql:webhooks --add=react_ssr ... --apply` registrieren und das Geheimnis in die Umgebung
   des Jobs legen.
5. `node extension/sevenx_themes_react/ssr/dist/server.js` mit `EXP_SSR_VALKEY_URL` und dem Webhook-Geheimnis starten.
6. Prüfen, dass `exp:graphql:webhooks --test=react_ssr --apply` den Dienst erreicht (`"status":204` in seinem Log).
7. `reactparity.php` zweimal ausführen (ein Aufwärmdurchlauf, dann der gemessene mit `--min="$PARITY_MIN" --json`) und
   das JSON mit `tests/ci/parity-report.php` in die Zusammenfassung des Jobs schreiben.

Die Untergrenze `PARITY_MIN` liegt heute bei 96 (erster Lauf: Startseite 96,76 %, `/recipes` 98,43 %, ein Artikel
98,39 %); das Ziel ist 99,9. Von Hand lässt sich der Workflow mit einer anderen Grenze über die Eingabe `min` starten.

## Rezepte für die eigene Pipeline

**Einen Pull Request unter einer Grenze scheitern lassen.** `exp:react:parity` endet mit 1, wenn eine Seite unter
`--min` liegt:

```bash
php bin/php/console exp:react:parity --url="$BASE/" --url="$BASE/recipes" --ssr=http://127.0.0.1:7390 --min=98
```

**Die Bundle-Prüfsumme ehrlich halten.** Ein Release legt `ssr/bundle.sha256` fest; ein Job kann vor einem Tag neu
bauen und vergleichen (diese Prüfsumme prüft der Upgrade-Schritt; siehe
[React- und Node.js-Versionen](react-und-node-versionen.md)).

**Screenshots.** `--screens=<Ordner>` ergänzt den Pixelvergleich bei 1440 px und bei 960 px mit Skalierung 2, hell und
dunkel; der Job braucht Playwright mit Chromium in `ssr/` (`npm i -D playwright && npx playwright install chromium`).
Den Ordner als Artefakt hochladen.

**Wenn die gehostete CI nicht verfügbar ist.** Jeder Schritt oben läuft auf einem einfachen Linux-Rechner: Dieselben
Befehle in einem Shell-Skript liefern dasselbe Ergebnis.

## Siehe auch

- [Testen](testen.md)
- [React- und Node.js-Versionen](react-und-node-versionen.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
- [Fortgeschrittene Theorie](konzepte-fortgeschritten.md)
