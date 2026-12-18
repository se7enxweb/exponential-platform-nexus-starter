# Forken Sie uns!

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

react_media ist zum Kopieren gedacht. Wer ein eigenes React-Design für Exponential möchte, mit eigenem Markup und
eigener Marke, kommt von dieser Erweiterung aus am schnellsten ans Ziel: SSR-Dienst, PHP-Rückfall, Caches, Leeren per
Webhook, Paritätswerkzeuge und Upgrade-Schritt sind schon da und funktionieren. Diese Seite geht den Weg Schritt für
Schritt.

Bitte behalten Sie `se7enxweb/sevenx_themes_react` als Upstream-Remote und schicken Sie Korrekturen als Pull Requests
zurück. Jede Verbesserung an Renderer, Caches oder Rückfall hilft allen Forks.

## 1. Ein eigenes Repository

Auf GitHub entweder **Fork** wählen (sichtbare Verbindung, Pull Requests sind einfach) oder ein neues Repository
anlegen und eine Kopie hineinschieben. Danach Upstream behalten:

```bash
git clone https://github.com/<sie>/<ihre_erweiterung>.git
cd <ihre_erweiterung>
git remote add upstream https://github.com/se7enxweb/sevenx_themes_react.git
git fetch upstream
```

## 2. Namen wählen

Es braucht drei Namen. Die Beispiele verwenden `acme`:

| Was | Upstream | Ihr Fork (Beispiel) |
|---|---|---|
| Erweiterungsordner und `extra.ezpublish-legacy-extension-name` in Composer | `sevenx_themes_react` | `acme_themes_react` |
| Design | `react_media` | `react_acme` |
| Composer-Paket | `se7enxweb/sevenx-themes-react` | `acme/acme-themes-react` |

Für Erweiterungs- und Designnamen nur Kleinbuchstaben, Ziffern und Unterstriche verwenden.

## 3. In den Dateien umbenennen

- `composer.json`: `name`, `description`, `homepage`, `authors`, `extra.ezpublish-legacy-extension-name`.
- `ezinfo.php`: Klassenname (`<extension>Info`), `Name`, `Version`, `Copyright`, `Info_url`.
- `extension.xml`: `<name>`, beide `<version>`-Einträge, `<info_url>`, `<summary>`, `<author>`.
- `ssr/package.json`: `name` und `description`; `license` bleibt (siehe Lizenzen unten).
- `settings/design.ini.append.php`: `DesignExtensions[]=<ihre Erweiterung>`.
- `design/react_media/` -> `design/<ihr Design>/` (bleibt leer, solange keine PHP-Templates für den Rückfall
  überschrieben werden).
- `settings/siteaccess/react/`: die Einstellungen, die diese Erweiterung dem Siteaccess `react` gibt; den Ordner
  umbenennen, wenn der Siteaccess anders heißt, und `PathPrefix` sowie `TranslationExtensions[]` anpassen.
- `doc/siteaccess/react/site.ini.append.php`: die Designliste, etwa `SiteDesign=react_acme` mit
  `AdditionalSiteDesignList[]=media` (oder dem eigenen PHP-Design) und dem Rest der Kette.
- `bin/php/reactconfig.php`, `bin/php/reactparity.php`: der Standardpfad von `--file` und das Tag `@package`. Wer
  Upstream und Fork nebeneinander installiert, ändert auch den `@alias` (`exp:react:config`, `exp:react:parity`).
- `classes/expreactupgradestepssrbundle.php`: Klasse (und Datei) umbenennen, `REPOSITORY` auf das eigene
  GitHub-Repository setzen, `id()` auf eine eigene ID und den Archivnamen (`sevenx_themes_react-ssr-dist-<version>.tar.gz`,
  in der Klasse gebildet) auf den eigenen; die neue Klasse in `settings/upgrade.ini.append.php` eintragen
  (`ExtensionStepList[]`). Autoloads neu erzeugen: `php bin/php/ezpgenerateautoloads.php -e`.
- `ssr/systemd/exp-react-ssr@.service`: umbenennen, etwa in `acme-react-ssr@.service`, und `EnvironmentFile=` sowie
  `ReadWritePaths=` passend ändern.

`git grep -n -i -e sevenx_themes_react -e react_media -e sevenx-themes-react` zeigt, was noch übrig ist.

## 4. Den Dienst auf die eigene Site ausrichten

- `ssr/site.config.json`: aus dem eigenen Siteaccess erzeugen, dann die Schalter setzen:

  ```bash
  ./console exp:react:config --siteaccess=<ihr Siteaccess> --dry-run
  ./console exp:react:config --siteaccess=<ihr Siteaccess>
  ```

  Am Anfang in `enabledTypes` nur die schon portierten Typen eintragen (oder `[]`), damit alles andere bei PHP bleibt.
- Die Komponenten in `ssr/src/` sind das Markup von media. Sie Seitentyp für Seitentyp durch eigene ersetzen; siehe
  [Einen Seitentyp portieren](seitentyp-portieren.md) und [Einen neuen Seitentyp schreiben](neuen-seitentyp-schreiben.md).
- Ist das PHP-Design nicht `media`, vergleicht die Paritätsprüfung mit dem eigenen PHP-Design: Das liefert
  `X-Exp-SSR: off`.

## 5. Bauen, testen, vergleichen

```bash
cd ssr && npm run deps && npm run typecheck && npm test && npm run build
./console exp:react:parity --url=https://www.example.com/react/ --ssr=http://127.0.0.1:7390
```

## 6. Den vorgebauten Dienst veröffentlichen

Der Upgrade-Schritt installiert `ssr/dist` aus dem eigenen Release, geprüft gegen `ssr/bundle.sha256`:

1. Version in `ezinfo.php`, `extension.xml` (an beiden Stellen) und `ssr/package.json` anheben.
2. Bauen, `ssr/dist` als `<ihre_erweiterung>-ssr-dist-<version>.tar.gz` packen (der Name, den der umbenannte Schritt
   lädt) und seine SHA-256 im selben Commit, der getaggt wird, in `ssr/bundle.sha256` schreiben.
3. `v<version>` taggen (der Schritt lädt von `<REPOSITORY>/releases/download/v<version>/`), pushen und das Archiv an
   das GitHub-Release dieses Tags hängen. Ein Tag ist endgültig: nie verschieben.

## 7. Ein Site-Paket

Um eine ganze Site mit dem eigenen Design in einem Befehl zu installieren, ein Site-Paket nach dem Vorbild von
`sevenx_multisite_react` bauen (die media-Multisite plus diese Erweiterung, die den SSR-Dienst bei der Installation
baut oder entpackt). Der Paritäts-Workflow installiert genau so ein Paket mit
`bin/php/install.php --package=<name>`; in der eigenen Kopie von `.github/workflows/parity.yml` `--package=` auf das
eigene Paket ändern.

## 8. Auf Packagist veröffentlichen

`composer.json` braucht `"type": "exponential-extension"` (die CI prüft das). Pushen, dann die Repository-URL auf
packagist.org eintragen und den GitHub-Webhook einrichten, damit neue Tags erscheinen.

## 9. Lizenzen

Die Erweiterung steht nach Wahl unter `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later` (`LICENSING.md`). Ein Fork
kann alle drei behalten oder eine wählen. In jedem Fall bleiben die vorhandenen Copyright-Vermerke und
Lizenzdateien erhalten, und eine eigene Copyright-Zeile kommt hinzu. Der Metadaten-Job der CI prüft, dass
`composer.json`, `extension.xml`, `ezinfo.php` und `ssr/package.json` dieselbe Lizenz nennen; bei nur einer Lizenz
den Job anpassen.

## 10. Mit Upstream in Verbindung bleiben

```bash
git fetch upstream
git merge upstream/main      # mit git mv umbenannte Dateien lassen sich sauber zusammenführen
```

Allgemeine Korrekturen (Cache, Rückfall, Signatur, Paritätswerkzeuge) bitte als Pull Request an Upstream schicken;
sie sind willkommen.

## Siehe auch

- [Exponential-React-Konzepte für Einsteiger](konzepte-einsteiger.md)
- [Unterstützte React- und Node.js-Versionen](react-und-node-versionen.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Auslieferung: Rezepte](auslieferung-rezepte.md)
- [CI-Rezepte](ci-rezepte.md)
