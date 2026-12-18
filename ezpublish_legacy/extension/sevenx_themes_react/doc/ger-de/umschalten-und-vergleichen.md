# Zwischen media und react_media umschalten und beide vergleichen

`react_media` ist das Design `media`, gerendert mit React. Beide Designs nutzen dieselben Inhalte, dieselben
Siteaccess-Namen und dieselben Stylesheets; eine Site kann jederzeit in beide Richtungen umschalten.

## Einen Siteaccess auf react_media umstellen

1. Erweiterung aktivieren: `ActiveExtensions[]=sevenx_themes_react` in `settings/override/site.ini.append.php`
   (oder `ActiveAccessExtensions[]=sevenx_themes_react` im Siteaccess).
2. In der `site.ini.append.php` des Siteaccess:

   ```ini
   [DesignSettings]
   SiteDesign=react_media
   AdditionalSiteDesignList[]
   AdditionalSiteDesignList[]=media
   AdditionalSiteDesignList[]=ezwebin
   AdditionalSiteDesignList[]=standard
   AdditionalSiteDesignList[]=base
   ```

3. Die GraphQL-API für den Siteaccess einschalten (`./console exp:graphql:enable --siteaccess=<name> --apply`).
4. Den SSR-Dienst bauen und starten ([Installieren und ausliefern](installieren-und-ausliefern.md)) und die Seiten
   des Siteaccess an ihn leiten (vcc-Node-Engine, Velocity-Modul `node` oder das nginx-Beispiel in
   `ssr/systemd/README.md`).
5. INI- und Template-Caches leeren (`--clear-tag=ini`, dann template, template-override und design_base).

Bis Schritt 4 erledigt ist, und immer wenn der Node.js-Dienst nicht läuft, rendert der Siteaccess mit dem
PHP-Design `media`: react_media hat keine eigenen Templates, die Designkette fällt auf media zurück.

## Zurück zu media

`SiteDesign=media` setzen (und `media` aus `AdditionalSiteDesignList` nehmen), Caches leeren und den Siteaccess nicht
mehr an Node leiten. Inhalte, Adressen und Einstellungen bleiben gleich.

## Beide vergleichen

Jede Seite lässt sich unter derselben Adresse auf beide Arten abrufen: der Request-Header `X-Exp-SSR: off` liefert
die PHP-Seite von media, ohne ihn kommt die React-Seite. Der Antwort-Header `X-Exp-Render` nennt, wer geantwortet
hat (`react-ssr` oder `php-fallback`).

```bash
./console exp:react:parity --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes
```

Der Befehl vergleicht beide als normalisiertes DOM (Elemente, wesentliche Attribute und Text) und gibt die
Übereinstimmung von body und head je Seite aus. Ein Bildschirmvergleich (1440 px und 960 px bei 200 %, hell und
dunkel) gehört zur Freigabeprüfung.

Seiten, die react_media noch nicht rendert, lehnt der SSR-Dienst ab (`X-Exp-SSR: pass`); PHP media liefert sie aus.
Eine teilweise portierte Site ist so immer vollständig.
