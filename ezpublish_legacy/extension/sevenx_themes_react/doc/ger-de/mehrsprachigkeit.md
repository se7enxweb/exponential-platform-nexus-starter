# Mehrsprachigkeit und i18n

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

React-Projekte greifen zu react-intl oder i18next. In Exponential gehören Sprachen zum Inhalt und zum Siteaccess: Jeder
Siteaccess hat sein Locale und seine Sprachliste, und die API antwortet darin. Diese Seite zeigt, wie react_media
diesem Modell folgt, was heute übersetzt ist und was nicht.

## Ein Siteaccess, eine Sprachkonfiguration, ein Dienst

Eine Instanz des Dienstes rendert genau einen Siteaccess (`EXP_SSR_SITEACCESS`, bei jedem API-Aufruf als
`X-Siteaccess` gesendet). Die API liefert die Inhalte in den Sprachen dieses Siteaccess, mit seinen Rückfällen; die
React-Komponenten wählen also nie selbst eine Sprache.

Die Sprache der Seite kommt aus `language` in `site.config.json`; `exp:react:config` leitet sie aus
`[RegionalSettings] Locale` des Siteaccess ab:

```bash
./console exp:react:config --siteaccess=react --dry-run
# ... "language": "en-US" ...
```

Sie landet in `<html lang>`, in `og:locale` und im Antwort-Header `Content-Language`.

## Mehrere Sprachen

Je Sprach-Siteaccess läuft ein Dienst, jeder mit eigenem Port, Präfix und eigener Einstellungsdatei:

```ini
# /etc/exp-react-ssr/<user>.env einer zweiten Instanz (Beispiel)
EXP_SSR_LISTEN=127.0.0.1:7391
EXP_SSR_SITEACCESS=react_de
EXP_SSR_PATH_PREFIX=/react_de
EXP_SSR_SITE_CONFIG=/var/www/example/extension/sevenx_themes_react/ssr/site.config.react_de.json
```

```bash
./console exp:react:config --siteaccess=react_de --file=extension/sevenx_themes_react/ssr/site.config.react_de.json
```

Die mitgelieferte systemd-Unit ist eine Instanz je Site-Benutzer (`exp-react-ssr@<user>`); eine zweite Sprache unter
demselben Benutzer braucht eine eigene Unit oder ein Routing je Präfix über vcc oder Velocity. Die Schlüssel des
Antwort-Caches enthalten den Siteaccess, und `EXP_SSR_VALKEY_PREFIX` ist standardmäßig `expssr:<siteaccess>:`;
Instanzen vermischen also nie ihre Antworten.

## Oberflächentexte

| Text | Übersetzt? |
|---|---|
| Inhalte (Namen, Intros, Texte, Menüeinträge) | ja, durch die API, je Siteaccess |
| Die Fußzeile (`footerNotice`) | ja: `exp:react:config` übersetzt sie mit dem i18n des Kernels aus `translations/` (eng-US, eng-GB, ger-DE) |
| Kopf, Cookie-Banner, Formulare, Beschriftungen („Search“, „Sign in“, „Color mode: Dark“) | nein, englischer Text in den Komponenten |
| Datumsangaben | nein: `formatDate()` in `ssr/src/lib.ts` schreibt englische Monatsnamen (`22 Aug 2018`) |

Ein deutscher Siteaccess zeigt heute also deutsche Inhalte in einer englischen Oberfläche. Ein Nachrichtenkatalog für
die Komponenten ist noch nicht gebaut.

## Im eigenen Fork

- Die Sprache der Inhalte aus React heraushalten: Siteaccess und API entscheiden.
- Für Oberflächentexte ein kleines Wörterbuch nach `page.language` neben die Komponenten legen und beim Rendern daraus
  wählen; es wird mit `PageData` serialisiert, Server und Browser sind sich also einig. Kataloge nicht in einem Effect
  laden: Das Server-HTML wäre in der falschen Sprache.
- Datum und Zahlen mit ausdrücklichem Locale und Zeitzone formatieren
  (`Intl.DateTimeFormat(page.language, { timeZone })`), nie mit den Voreinstellungen des Browsers, sonst weicht die
  Hydration ab.
- Bei mehreren Sprach-Siteaccesses `hreflang`-Links zwischen ihnen ergänzen; der Kopf schreibt sie heute nicht.

## Stolperfallen

- `toLocaleString()` ohne Argumente liefert auf dem Server und im Browser Verschiedenes.
- Eine fehlende Übersetzung im Kernel fällt auf den Ausgangstext zurück; das ist erwartet.

## Siehe auch

- [SEO](seo.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Auslieferung: Rezepte](auslieferung-rezepte.md)
