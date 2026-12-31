# Exponential Platform Custom Tags: Installation und Konfiguration

Das Bundle fügt einer Exponential-Platform-Installation eine Bibliothek fertiger Rich-Text-Custom-Tags hinzu: DXP,
Platform Legacy und Nexus, von der Generation v2 (2.5) bis v6. Jeder Tag hat typisierte Attribute, Verschachtelungs-
regeln, übersetzte Beschriftungen und ein barrierefreies Twig-Template, und das Bundle schreibt die Rich-Text- und
Online-Editor-Konfiguration für alle.

## Welcher Branch

Wählen Sie den Branch Ihrer Plattformgeneration; Composer erledigt das, wenn das Metapaket Ihrer Linie das Bundle
verlangt.

| Ihre Linie | Bundle |
| --- | --- |
| DXP v3.0, Platform Legacy 6.0, Nexus 6 | 6.x |
| DXP 5.x, Platform Legacy 5.0, Nexus 1.3 | 5.x |
| DXP 4.6, Platform Legacy 4.6, Nexus 1.2 | 4.x |
| DXP 3.3, Platform Legacy 3.3, Nexus 1.1, Exponential Platform 3.2 | 3.x |
| DXP 2.5, Platform Legacy 2.5, Nexus 1.0 | 2.x |

## Installation

1. `composer require se7enxweb/exponential-platform-custom-tags-bundle:^6.0`
2. `Exponential\Platform\CustomTags\ExponentialPlatformCustomTagsBundle` in `config/bundles.php` eintragen (2.x:
   `app/AppKernel.php`), falls Symfony Flex es nicht getan hat.
3. `bin/console assets:install` und `bin/console cache:clear`.

Öffnen Sie in der Administration einen Inhalt mit Rich-Text-Feld: Die kuratierten Tags stehen in der Custom-Tag-
Gruppe der Werkzeugleiste (CKEditor 5) oder im Einfügemenü (AlloyEditor in 2.x und 3.x).

## Einstellungen

Alle Einstellungen sind optional.

| Einstellung | Standard | Wirkung |
| --- | --- | --- |
| `tag_set` | `default` | `default` bietet die kuratierte Auswahl, `all` jeden Tag, `none` keinen. |
| `enabled` | `[]` | Zusätzlich angebotene Tags (IDs oder Aliase). |
| `disabled` | `[]` | Aus dem Editor genommene Tags. Inhalte, die sie schon haben, werden wie bisher dargestellt. |
| `scopes` | `[admin_group]` | Die Siteaccess-Scopes, deren Editor die Tags anbietet. |
| `library_paths` | `[]` | Weitere Bibliotheksdateien oder -verzeichnisse: Ihre eigenen Tags (siehe [Bibliothek](bibliothek.md)). |
| `color_tokens` | die sechs Design-Tokens | Die Werte von `color`-Attributen. |
| `validation` | `true` | Typisierte Werte und Verschachtelung beim Speichern prüfen. |
| `assets` | `true` | Templates binden die Stylesheets und Skripte der Tags einer Seite ein, jedes einmal. `false` bindet nichts ein: das Design bringt eigene mit. |
| `stylesheets` | `true` | `false` behält die Skripte, lässt aber die Stylesheets des Bundles weg (das gemeinsame `customtags.css` und die Familien-Stylesheets), für ein Design, das die Tags selbst gestaltet. |

## Was gleich bleibt

- Gespeicherte Inhalte werden nie umgeschrieben. Ein abgeschalteter Tag wird weiter dargestellt.
- Tags außerhalb der Bibliothek und Attribute, die ein Bibliothekstag nicht deklariert, überlässt das Bundle den
  Rich-Text-Regeln der Plattform; es lehnt sie nicht ab.
- Unter einem alten Namen gespeicherte Tags (ein Alias wie `Ausklappbarer_Textabschnitt`) werden mit dem Template
  des Tags dargestellt und lassen sich bearbeiten.

## Platform Legacy und Nexus: die Bibliothek des Exponential-6-Kernels

Platform Legacy und Nexus betreiben den Exponential-6-Kernel neben der Plattform. Seine eigene Custom-Tag-Bibliothek
(content.ini, der klassische Online-Editor und der admin4-Editor) kommt mit Kernel 6.0.15; die Kernel-Bedingung Ihrer
Linie erlaubt ihn bereits, ein `composer update` holt ihn nach der Veröffentlichung. Beide Bibliotheken teilen Tag-IDs,
Attributnamen und Markup, sodass aus dem klassischen Rich Text konvertierte Inhalte auf beiden Seiten gleich aussehen.
