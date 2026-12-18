# SEO: Meta-Tags, Open Graph, Canonical, Sitemaps

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Suchmaschinen bekommen von react_media fertiges HTML: Der Dienst rendert jede Seite auf dem Server, die Hydration fügt
nur Verhalten hinzu. Diese Seite zeigt, was der Kopf heute enthält, woher es kommt und wie ein Fork ihn erweitert.

## Was jede React-Seite hat

`Document` in `ssr/src/Document.tsx` schreibt den Kopf so wie `pagelayout.tpl` von media:

| Tag | Wert |
|---|---|
| `<html lang>` | `page.language` (aus `language` in `site.config.json`) |
| `<title>` | der Name des Knotens, außer auf der Startseite gefolgt von einem Bindestrich und dem Site-Namen |
| `meta name="description"` | `metaDescription()`: das Intro der Seite ohne Tags, auf 160 Zeichen gekürzt, sonst die Site-Beschreibung |
| `og:site_name`, `og:type`, `og:title`, `og:description`, `og:url`, `og:locale` | Site-Name, `website`, Knotenname, Site-Beschreibung, Adresse der Seite, Sprache |
| `twitter:card`, `twitter:title`, `twitter:description` | `summary`, Knotenname, Site-Beschreibung |
| `link rel="canonical"` | die Seite im Haupt-Siteaccess, ohne das Präfix dieses Siteaccess |
| JSON-LD | eine `BreadcrumbList` und eine `WebPage` mit ihrer Lizenz |
| `link rel="home"`, `index`, `search`, `license` | wie media sie schreibt |

Eine Seite prüfen:

```bash
curl -s https://www.example.com/react/recipes | grep -Eo '<(title|meta|link rel="canonical")[^>]*>' | head -20
```

## Kanonische Adressen

`doc.canonical` entsteht in `produce()` in `ssr/src/server.ts`: `${siteUrl}/${alias}`. Ein react-Siteaccess, der unter
`/react` neben der media-Site läuft, verweist Suchmaschinen also auf die Haupt-Site, und beide konkurrieren nicht.
Modulseiten (das Formular für ein vergessenes Passwort) verweisen wie bei media auf die Startseite.

## Statuscodes

- Eine gerenderte Seite antwortet mit `200`.
- Seiten von `ng_person` antworten wie bei media mit `302` auf die Wurzel des Siteaccess.
- Seiten, die der Dienst nicht rendert (auch unbekannte Adressen), gehen an PHP; eine fehlende Seite bekommt also die
  Fehlerseite und den Status des Kernels.

## Sitemaps

- Die HTML-Sitemap eines Knotens (`content/view/sitemap/<Knoten-ID>`, im Benutzermenü) zeichnet React, wenn
  `enabledModules` den Eintrag `content/view/sitemap` enthält.
- XML-Sitemaps und `robots.txt` erzeugt der Dienst nicht. Was die Installation dafür ausliefert, bleibt bei PHP: Diese
  Adressen sind statische Dateien, liegen außerhalb des Präfixes oder werden abgelehnt.

## Was noch fehlt

- Kein `og:image` und kein `twitter:image`: Der Kopf von media schreibt sie auch nicht, und `exp:react:parity`
  vergleicht den Kopf (es gibt neben der Ähnlichkeit des Body auch die des Kopfes aus).
- Kein `robots`-Meta je Seite.
- `og:description` ist immer die Site-Beschreibung, nicht die der Seite, ebenfalls wie bei media.

## Im eigenen Fork

Der Kopf ist einfaches JSX. Ein Open-Graph-Bild aus dem Bild der Vollansicht:

```tsx
{page.full?.image && (
  <meta property="og:image" content={`${doc.siteUrl}${page.full.image.src}`} />
)}
```

`page.full.image.src` ist ein Pfad relativ zur Site im Siteaccess; davor gehört `doc.siteUrl`. Das ist ein Beispiel für
einen Fork, kein ausgelieferter Code; sobald der Kopf geändert ist, taugt media für ihn nicht mehr als
Paritätsreferenz.

## Stolperfallen

- **Die Beschreibung kommt aus Rich Text.** `metaDescription()` entfernt Tags und fasst Leerraum zusammen; Entities
  bleiben so, wie die API sie schreibt.
- **Doppelter Inhalt.** Hat der react-Siteaccess einen eigenen Host, sollte die kanonische Adresse auf eine einzige
  Adresse zeigen.
- **Für SEO ist hier kein JavaScript nötig.** Kopf-Tags gehören nicht in Effects; der Kopf wird nicht für Daten
  hydriert.

## Siehe auch

- [Routing und URL-Aliase](routing-und-url-aliase.md)
- [Bilder und responsive Varianten](bilder.md)
- [Performance](performance.md)
- [Mehrsprachigkeit](mehrsprachigkeit.md)
