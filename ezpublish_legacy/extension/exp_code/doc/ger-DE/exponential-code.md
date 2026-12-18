# Exponential Code

Exponential Code ist die Code- und Template-Arbeitsfläche der Exponential-Administration. Sie ersetzt das einfache
Textfeld des alten Template-Editors durch eine Arbeitsfläche, die Nutzern von Visual Studio Code vertraut ist: ein
Explorer über mehrere Arbeitsbereichs-Wurzeln, Tabs, der Monaco-Editor, eine Befehlspalette, eine Statusleiste,
Entwürfe pro Benutzer und ein Veröffentlichungsschritt mit Sicherung und Git-Commit.

Ausgeliefert als Erweiterung `exp_code`; die Browser-Bibliotheken liegen in `exponential_editor_assets`
(Paket `se7enxweb/exponential-editor-assets`).

## Adressen

| Adresse | Was sich öffnet |
|---|---|
| `visual/code` | Die Arbeitsfläche |
| `visual/code/<Pfad>` | Die Arbeitsfläche mit dieser Datei (Pfad relativ zur Installation) |
| `visual/code/<Pfad>/(line)/<n>` | Die Datei in Zeile `n` (auch `visual/templateedit/<Pfad>/(line)/<n>`) |
| `visual/code/(node)/<ID>/(siteaccess)/<Name>` | Das Template, das die Vollansicht des Knotens auf diesem Siteaccess darstellt |
| `visual/templatelist` | Die Arbeitsfläche mit der Ansicht Overrides |
| `visual/templateedit/<Pfad>` | Die Arbeitsfläche mit dieser Datei (die alte Adresse funktioniert weiter) |
| `visual/templateview/<Template>` | Die klassische Override-Seite eines Templates (Regeln bearbeiten; später der Override-Assistent) |
| `visual/templatecreate/...` | Die klassische Seite "Neues Override" (später der Override-Assistent) |
| `visual/toolbar*`, `visual/menuconfig` | Unveränderte Kernel-Seiten |

### Einstiege an anderen Stellen der Administration

- **Der Reiter "Templates" eines Knotens** (Inhaltsstruktur, `admininterface.ini [AdditionalTab_code]`): je
  verwandtem Siteaccess ein Link zum Template, das den Knoten darstellt; nur für Benutzer mit `visual/read`.
- **Die Template-Liste der Debug-Ausgabe**: "Template bearbeiten" öffnet die Datei in der Arbeitsfläche
  (`visual/templateedit`).
- **Protokolle** (Befehlspalette, "Protokolle"): die neuesten Zeilen aus `var/log/error.log` und `warning.log`, die
  eine Datei der Installation und eine Zeile nennen (Template-Fehler `@ datei.tpl:12`, PHP `in datei.php on line
  40`); ein Klick öffnet die Datei in dieser Zeile. Dateien außerhalb der Installation und unter `var/` fehlen.

Das Modul `visual` der Erweiterung tritt an die Stelle des Kernel-Moduls (Modul-Verzeichnisse von Erweiterungen werden
zuerst durchsucht); jede Kernel-Ansicht von `visual` läuft unverändert über `kernel_view.php`.

## Installation

1. Beide Pakete installieren (oder nach `extension/exp_code` und `extension/exponential_editor_assets` klonen).
2. Aktivieren: `ActiveExtensions[]=exponential_editor_assets` und `ActiveExtensions[]=exp_code`.
3. Autoloads erzeugen: `php bin/php/ezpgenerateautoloads.php -e`.
4. Entwurfstabelle anlegen: `./console exp:upgrade` (Probelauf), dann `./console exp:upgrade --apply`
   (Schritt `6.0.15-exp-code-draft-table`, alle unterstützten Datenbanken).
5. Optional die Rolle Designer: `./console exp:addcodepolicies` (Probelauf), dann `--apply`; die Rolle der
   Benutzergruppe der Designer zuweisen.
6. Caches leeren (`ini`, `template`, `template-override`, `template-block`, Packer) und mit
   `./console exp:code:status` prüfen.

Die Arbeitsfläche läuft unter der Content Security Policy der Administration (`script-src 'self'` mit Nonce,
`worker-src 'self'`): jedes Skript und jeder Worker kommt von der Website selbst. Monacos Inline-Styles brauchen
`style-src 'unsafe-inline'`, wie die Richtlinie der Administration es erlaubt; eine report-only-Richtlinie ohne
diese Angabe meldet sie.

## Die Arbeitsfläche

- **Aktivitätsleiste** (links): Explorer, Overrides, Entwürfe, Befehlspalette und Einstellungen.
- **Explorer**: die Wurzeln aus `code.ini` (Kernel-Designs, Einstellungen, Installation) und je eine Wurzel pro
  aktiver Erweiterung mit Design-Ordner. Filter: ganzer Arbeitsbereich, nur Design-Dateien, Dateien mit Entwurf.
  `vendor/`, `var/`, `.git` und `node_modules` werden nie gezeigt. Pfeiltasten bewegen, Enter öffnet.
- **Tabs**: einer pro Datei; ein Punkt markiert ungespeicherte Änderungen, ein "D" einen Entwurf. Mittelklick oder
  Strg+W schließt.
- **Editor**: Monaco, mit Hervorhebung für Exponential-Templates (`.tpl`), PHP, INI, CSS, JavaScript, JSON, HTML,
  XML, Markdown, YAML, Twig. Dateien über 2 MB öffnen schreibgeschützt ohne Hervorhebung, über 20 MB gar nicht.
- **Bereich** (unten): Ausgabe (jeder Schritt einer Veröffentlichung) und Probleme (Compiler-Fehler, im Editor
  markiert).
- **Statusleiste**: Pfad, Entwurfsstand, Zeile und Spalte, Sprache, der Siteaccess für die Override-Kette,
  Veröffentlichen und Fokusmodus.
- **Fokusmodus** (Strg+K Z): die Arbeitsfläche füllt das Fenster; Esc oder die Schaltfläche beendet ihn.

## Entwürfe und Veröffentlichen

Jede Änderung ist ein Entwurf des angemeldeten Benutzers (Tabelle `exp_code_draft`), gespeichert mit Strg+S und
automatisch 1,5 Sekunden nach dem Tippen. Entwürfe bleiben, bis sie veröffentlicht oder verworfen werden. Ein Entwurf,
dessen Datei sich seit seinem Beginn geändert hat, ist **veraltet**: er öffnet mit einem Hinweis und der Schaltfläche
Vergleichen; eine Veröffentlichung wird abgelehnt und die aktuelle Datei neben dem Entwurf gezeigt. "Über die aktuelle
Datei veröffentlichen" veröffentlicht nach dieser Prüfung.

**Veröffentlichen** (Statusleiste oder Strg+Alt+P):

1. "Identität bestätigen", wenn die Bestätigung nicht frisch ist (`code.ini` `PublishReauth`, Gruppe `ReauthGroup`).
2. Prüfung: `php -l` für PHP, der Template-Compiler für `.tpl`, eine JSON-Prüfung für `.json`. Fehler verhindern
   die Veröffentlichung und füllen Probleme; Warnungen werden nur angezeigt.
3. Eine Sicherung der vorigen Fassung unter `var/<site>/code/backup/<Zeit>-<Benutzer>/<Pfad>`.
4. Die Datei wird über eine temporäre Datei und ein Umbenennen geschrieben, ihre Rechte bleiben.
5. Ein Git-Commit genau dieser Datei in ihrem eigenen Repository (das nächste `.git` zwischen Datei und Installation
   oder im symbolisch verlinkten Erweiterungs-Klon), nie oberhalb der Installation, nie ein Push. Die Nachricht ist
   ein Präfix (`Updated:`, `Added:`, `Removed:`, `Renamed:`) plus Text; Autor ist der angemeldete Benutzer oder die
   Identität der Installation (`GitAuthor`). Die Auswahl erfordert die Richtlinie `git`.
6. Die betroffenen Caches: Templates leeren Template-, Template-Block- und Inhalts-Cache; INI-Dateien die
   INI-Caches; Stylesheets und Skripte den Packer.
7. Ein Audit-Eintrag (`system.template.change`, mit SHA-256 vorher und nachher, nie der Text).

## Sprachdienste

Der Editor versteht die Dateien, die er öffnet. Die Dienste laufen auf dem Server und antworten über
`visual/codeapi` (Anfrage und Antwort; ein WebSocket-Transport über Velocity ist geplant).

- **Exponential-Templates (`.tpl`)** und Smarty-Templates (`.stpl`) mit derselben Hervorhebung:
  - *Vervollständigung*: Template-Funktionen nach `{` (Block-Funktionen nach `{/`), Operatoren nach `|`,
    Fetch-Module und ihre Funktionen in `fetch( '...', '...' )`, die im Template definierten Variablen (`def`,
    `foreach ... as`, `let`, `set-block`) und die üblichen nach `$`, dazu eine Snippet-Bibliothek (`if`, `ifelse`,
    `foreach`, `def`, `include`, `fetchlist`, `fetchnode`, `cacheblock`, `switch`, `attr`, `nodeline`, `i18n`,
    `washurl`).
  - *Hover*: die Referenzseite des Hilfezentrums zu Funktion, Operator oder Fetch-Funktion (`doc/eng-us/examples`),
    auch in den Details der Vervollständigung.
  - *Gehe zu Definition* (F12, Strg+Klick): ein `include uri='design:...'` öffnet die Datei, die in der
    Design-Kette des aktuellen Siteaccess gewinnt; `node_view_gui view='line'` öffnet das Basis-Template von
    `/node/view/line.tpl`.
  - *Prüfung beim Tippen*: die Template-Prüfung des Kernels (`exp:template:check`, dieselben Regeln wie
    TPL-SYNTAX-001 und andere) und eine strengere Block-Prüfung: jeder Block (`{if}`, `{foreach}`, `{section}`,
    `{cache-block}` ...) durch sein eigenes End-Tag geschlossen, End-Tags in der richtigen Reihenfolge,
    `{else}`/`{elseif}`/`{delimiter}` nur, wo sie hingehören, unbekannte Funktionen als Warnung. "Datei prüfen
    (streng)" ergänzt nicht auflösbare Includes und unbekannte Operatoren. Fehler verhindern das Veröffentlichen,
    Warnungen werden nur angezeigt.
  - *Dokument formatieren* (Umschalt+Alt+F): die Template-Tags werden nach Blocktiefe eingerückt; andere Zeilen
    bleiben.
- **INI-Dateien**: Vervollständigung von Abschnitten (nach `[`) und Einstellungen aus den Vorgaben des Kernels und
  der aktiven Erweiterungen (`settings/<Name>.ini`), Hover mit Kommentar und Vorgabe; eine Einstellung ohne Vorgabe
  ist eine Warnung.
- **Übersetzungsdateien (`.ts`)**: wohlgeformtes XML, gültig gegen `schemas/translation/ts.rng`; eine Übersetzung,
  der ein Platzhalter der Quelle (`%name`) fehlt, ist eine Warnung.
- **PHP**: `php -l` beim Tippen; mit installiertem Phpactor (`./console exp:code:install phpactor --apply`, MIT,
  fest versioniert und geprüft) auch Vervollständigung, Hover und Gehe zu Definition. Jede Frage ist ein kurzes
  Gespräch mit dem Sprachserver von Phpactor über Standardein- und -ausgabe (etwa eine halbe Sekunde, höchstens
  20 Sekunden); zwischen den Fragen läuft kein Prozess. Phpactor liest den Text des Editors und schreibt nichts;
  eine Definition außerhalb der Installation oder des eigenen Bereichs öffnet sich nicht.
- **JSON**: Syntaxprüfung; **Twig**: die Twig-Prüfung des Kernels.
- **Gestaltungsregeln der Administration, live**: in einem Template eines Admin-Designs ein `<style>`-Block oder
  `style=""`, in einem Modul-Stylesheet eine eigene Farbe, ein eigener Radius oder eine eigene Custom Property sind
  Warnungen.
- **Laufzeitfehler**: Template-Fehler der Protokolle zur geöffneten Datei (`var/log/error.log`, `warning.log`)
  erscheinen in Probleme als "runtime".

### Gliederung, Verwendet in, Brotkrumen

- Die Ansicht **Gliederung** (Strg+Alt+O) zeigt die Struktur der Datei: Template-Blöcke verschachtelt, `def`,
  `include` und die `*_gui`-Funktionen; INI-Abschnitte; PHP-Klassen und -Funktionen. Ein Klick springt zur Zeile.
- **Verwendet in** (in der Gliederung, für ein Template): die Templates, die es einbinden (`design:<Pfad>`), die
  Designs nahe der Datei zuerst, und die Override-Regeln, die darauf zeigen.
- Die **Brotkrumen** über dem Editor nennen die Blöcke, in denen der Cursor steht.

### Der Override-Assistent

"Neues Override" (Befehlspalette, Strg+Alt+N oder die Schaltfläche unter einer Quelle in der Ansicht Overrides)
legt Regel und Template in einem Schritt an:

1. Das Quell-Template (`/node/view/full.tpl`), bis zu drei Bedingungen (`class_identifier=article`, `node=2` ...),
   der Regelname, wohin die Regel geschrieben wird (die `override.ini.append.php` eines Siteaccess oder einer
   Erweiterung) und der Siteaccess.
2. **Vorschau** zeigt die neue Datei (für einen Knoten-Ansichtsmodus `<Design>/override/templates/<Ansicht>/<Name>.tpl`,
   eine Kopie der jetzt gewinnenden Datei) und den Diff der `override.ini`; Hindernisse (eine vorhandene Regel oder
   Datei, kein Recht, Einstellungen zu schreiben) werden aufgeführt.
3. **Override anlegen** schreibt Datei und Block über den INI-Editor des Kernels (mit Sicherung), leert die
   Override-, INI-, Template- und Inhalts-Caches, protokolliert im Audit und öffnet das neue Template.

Einstellungen zu schreiben erfordert die Richtlinie publish für die ganze Installation; die Rolle Designer kann die
Vorschau sehen, aber nicht anlegen.

Bekannte Grenze: eine Adresse, die auf `.php` endet (`visual/templateedit/settings/....ini.append.php`), erreicht die
Arbeitsfläche nicht (die Regeln des Webservers lehnen sie ab); solche Dateien mit Gehe zu Datei (Strg+P) oder im
Explorer öffnen.

## Vorschau, Vergleich und Design-Werkzeuge

### Die Entwurfsvorschau

"Vorschau" in der Statusleiste (Strg+K V) öffnet neben dem Editor eine Seite eines beliebigen Siteaccess **mit Ihren
Template-Entwürfen**, während die Website selbst die veröffentlichten Templates behält.

- Knoten (Knoten-ID, URL-Alias oder Adresse), Siteaccess und Sprache wählen; "In neuem Fenster öffnen" zeigt dieselbe
  Vorschau allein.
- Die Adresse trägt ein signiertes Token (HMAC-SHA256 mit dem Schlüssel der Installation in `var/<site>/exp_code`),
  das Sie, den Siteaccess, die Sprache und den Knoten nennt und nach 15 Minuten abläuft. Die Ansicht
  `visual/codepreviewrender/<Token>` (in `PolicyOmitList[]`; das Token ist die Berechtigung) stellt den Knoten wie
  `content/view/full` dar. Was die Seite zeigt, entscheiden die Rechte des Besuchers; das Token bringt nur Ihre
  Entwürfe mit.
- Für diese Anfrage sind Template-Cache und -Kompilierung, der Inhalts-Cache und die Cache-Blöcke aus; Ihre Entwürfe
  liegen in einem eigenen Ordner (`var/<site>/cache/exp_code/preview/<Benutzer>`): nichts aus der Vorschau gelangt in
  die Caches der Website.
- **Breiten**: volle Breite, Desktop (1280), Tablet (768) und Telefon (375, mit Rahmen). **Farbmodus**: wie die
  Website, hell oder dunkel (für Designs, die `data-a4-theme` / `data-theme` folgen).
- **Live neu laden**: jedes Speichern eines Entwurfs lädt die Vorschau neu.
- **Untersuchen**: ein Element der Vorschau anklicken, und das Template, aus dem es stammt, öffnet sich (die Vorschau
  enthält die Kommentare `START: including template` des Template-Systems). Untersuchen braucht den Siteaccess auf dem
  Host der Administration (URI-Zuordnung); auf einem anderen Host funktioniert die Vorschau ohne diese Funktion.

### Mit dem überschriebenen Template vergleichen

Für ein Override-Template öffnet "Mit dem überschriebenen Template vergleichen" das Basis-Template (links) neben der
Datei (rechts), für den Siteaccess der Statusleiste. Hat sich die Basis seit Anlage des Overrides geändert (erster
Commit des Overrides, sonst seine Dateizeit), werden die Commits und der Diff der Basis seitdem aufgeführt.

### Bilder und Schriften

Bilder und Schriften öffnen in einem Anzeige-Tab: Typ, Größe, Abmessungen, das Bild selbst oder eine Schriftprobe,
und die Templates und Stylesheets, die die Datei nennen. Ein SVG öffnet als Text; "SVG als Bild zeigen" zeigt es
(ohne Skripte). Bilder von Inhalten werden mit dem Bildeditor des Bearbeitungsformulars bearbeitet (expimageeditor);
Design-Bilder werden als Dateien ersetzt.

### Die Token-Ansicht

"Tokens" in der Aktivitätsleiste listet die Farb-Tokens eines Design-Stylesheets (Vorgabe
`design/admin4/stylesheets/components.css`) mit hellem und dunklem Wert, einem Farbwähler für jeden festen Wert und
dem Kontrast der Text-Tokens zu `--a4-surface` (AA 4,5:1, AAA 7:1). Eine geänderte Farbe öffnet das Stylesheet,
ändert diese Zeile und behält sie als Entwurf: Vorschau, Vergleich und Veröffentlichung wie bei jeder Änderung.

## Quellcodeverwaltung, Changesets und Historie

### Quellcodeverwaltung

"Quellcodeverwaltung" in der Aktivitätsleiste (Strg+Umschalt+G, Richtlinie `git`) listet die Git-Repositories des
Arbeitsbereichs: die Installation und jede aktive Erweiterung mit eigenem Klon (auch über einen symbolischen Link).
Für ein Repository zeigt sie die Änderungen des Arbeitsverzeichnisses (`git status`); ein Klick öffnet die Datei neben
ihrem letzten Commit; die ausgewählten Dateien werden mit Präfix, Nachricht und Autor (angemeldeter Benutzer oder
Identität der Installation) committet. Es wird nie gepusht.

- **Blame** (Strg+Alt+B): Commit, Autor, Datum und Betreff hinter jeder Zeile, der ganze Text im Hover.
- **Zeitleiste** (in der Gliederung): die Commits der Datei, die Sicherungen vor jeder Veröffentlichung und die
  Veröffentlichungen und Changesets, zu denen sie gehörte. Ein Commit oder eine Sicherung öffnet sich neben der Datei
  ("Vergleichen"), eine Sicherung kann wieder Ihr Entwurf werden ("Wiederherstellen"), eine Veröffentlichung kann
  zurückgenommen werden.

### Benannte Changesets

In der Ansicht Entwürfe kann jeder Entwurf einem benannten Changeset zugeordnet werden (Namen eingeben oder wählen).
"Changeset veröffentlichen" veröffentlicht alle seine Entwürfe **ganz oder gar nicht**: jede Datei wird zuerst geprüft
(Basis, Schreibrecht, maskierte Werte, Prüfung); dann wird jede gesichert und geschrieben, und scheitert ein Schreiben,
werden die bereits geschriebenen Dateien zurückgesetzt. Ein Commit pro Repository, ein Cache-Leeren für alle, ein
Journal-Eintrag (`var/<site>/exp_code/journal`).

"Letzte Veröffentlichungen" listet einzelne Veröffentlichungen und Changesets; **Zurücknehmen** setzt jede Datei auf
ihre Sicherung zurück (eine von der Veröffentlichung angelegte Datei wird wieder entfernt), in einem Schritt mit eigenem
Commit. Eine nach der Veröffentlichung geänderte Datei hält das Zurücknehmen an, bis "Trotzdem zurücknehmen".

**Gelöschte Dateien**: Dateien mit Sicherung, die nicht mehr da sind, können als Entwurf wiederhergestellt werden.

### Suchen und Ersetzen über Dateien

"Suchen" (Strg+Umschalt+F) durchsucht die Designs, Einstellungen und Erweiterungen (oder mit "Die ganze Installation"
alles außer `vendor/`, `var/` und `.git`): Groß-/Kleinschreibung, ganzes Wort, regulärer Ausdruck, ein- und
auszuschließende Dateien (`*.tpl`, `design/**`). Reiner Text wird über GNU grep gefunden und in PHP gelesen, ein
regulärer Ausdruck in PHP gesucht. Geheime Werte erscheinen nie in einem Treffer. **Alle ersetzen (als Entwürfe)**
schreibt nichts: jede Datei mit Treffer erhält einen Entwurf, gesammelt in einem Changeset, zum Vergleichen, Vorschauen
und Veröffentlichen wie jede Änderung. Ein maskiertes Geheimnis wird nie ersetzt.

### Caches und Deployment

Eine Veröffentlichung leert, was die Dateien betrifft, einmal für alle Dateien eines Changesets: Templates den
Template-, Template-Block- und Inhalts-Cache; INI-Dateien die INI-Caches, den Override-Cache und die Templates;
Stylesheets und Skripte den Packer und die Template-Blöcke; Übersetzungen den Übersetzungs-Cache. Eine neue PHP-Datei
in einem `classes`-Ordner erzeugt die Autoloads neu. Mit `code.ini` `DeployAfterPublish=enabled` startet eine
veröffentlichte PHP- oder INI-Datei `DeployCommand` (Vorgabe `exp:velocity deploy --no-fpm --no-velocity`), dessen
PASS/FAIL-Zeilen in der Ausgabe erscheinen. Bei aktivem statischen Cache weist ein veröffentlichtes Template darauf hin,
dass statische Seiten veraltet sein können.

### Sehr große Dateien

Über 2 MB öffnet eine Datei schreibgeschützt ohne Hervorhebung; über 20 MB in Teilen zu einem Megabyte ("Vorheriger
Teil", "Nächster Teil"), schreibgeschützt.

### Zurücknehmen über die Konsole

```
./console exp:code:rollback --list                          die letzten Veröffentlichungen und Changesets
./console exp:code:rollback --entry=<ID> [--force] [--apply]   eine zurücknehmen (Probelauf ohne --apply)
./console exp:code:rollback --file=<Pfad> --backup=<ID> [--apply]   eine Datei aus einer Sicherung
```

## Zusammenarbeit und Terminal

### Weiche Sperren

Wer eine Datei zum Bearbeiten öffnet, nimmt eine weiche Sperre (alle vier Minuten erneuert, nach zehn ohne Erneuerung
weg). Andere sehen "Ebenfalls in Bearbeitung: Anna (10:12)". Eine Sperre blockiert niemanden; es entscheiden die
Basis-Prüfung beim Veröffentlichen und das Zusammenführen.

### Einen veralteten Entwurf zusammenführen

Hat sich die Datei seit Beginn des Entwurfs geändert, bieten das Banner und eine abgelehnte Veröffentlichung
**Zusammenführen** an: der Ausgangstext des Entwurfs (beim Beginn aufbewahrt, Geheimnisse maskiert), der Entwurf und
die aktuelle Datei werden zeilenweise zusammengeführt (git merge-file). Ohne Konflikt ist der Entwurf sofort aktuell;
ein Konflikt bleibt zwischen `<<<<<<< draft`, `||||||| base`, `=======` und `>>>>>>> published` im Text, steht in
Probleme und verhindert das Veröffentlichen, bis er gelöst ist.

### Gemeinsam bearbeiten

Mit einem WebSocket (`code.ini [CodeSettings] WebSocketUrl`, bedient von `./console exp:code:ws` hinter dem Proxy
des Webservers) tritt **Gemeinsam bearbeiten** (Befehlspalette oder die Schaltfläche neben "Ebenfalls in Bearbeitung")
dem Raum der Datei bei: was einer tippt, erscheint bei den anderen (Yjs), mit Cursor und Namen; die Statusleiste
zählt die Bearbeitenden. Jeder hat weiterhin seinen eigenen Entwurf und seine eigene Veröffentlichung. Dateien mit
Geheimnissen werden nie gemeinsam bearbeitet. Ohne WebSocket bleiben die weichen Sperren.

### Das Terminal

Ausgeschaltet. Mit `[ShellSettings] Shell=enabled`, dem WebSocket, der Richtlinie `visual/shell` und der Rolle
Administrator öffnet **Terminal** (Strg+`) nach "Identität bestätigen" eine Shell im unteren Bereich, als Benutzer
der Website (nie root), im Ordner der Installation. Es schließt nach `ShellIdleTimeout` Sekunden ohne Eingabe, nach
`ShellMaxSeconds` und wenn die Web-Sitzung endet. Jede Sitzung wird aufgezeichnet: Start und Ende im Audit, jede
Eingabezeile in `var/<site>/exp_code/shell/<Sitzung>.log` (0600), Passwörter und Tokens geschwärzt. Vor dem
Einschalten [die Sicherheitsprüfung](sicherheitspruefung.md) lesen. Windows-Hosts haben in dieser Version kein
Terminal.

### Der WebSocket-Server

```
runuser -u <Website-Benutzer> -- ./console exp:code:ws --listen=127.0.0.1:18791
```

Als systemd-Dienst des Website-Benutzers hinter dem Webserver (`wss://`-Pfad auf `127.0.0.1:18791`), mit
`WebSocketUrl=wss://admin.example.com/exp-code-ws` in code.ini. Er verweigert den Start als root.

## Forges und code-server

### Pull Requests und Issues

"Pull Requests und Issues" in der Aktivitätsleiste (Richtlinie `git`) arbeitet mit der Forge jedes Repositorys des
Arbeitsbereichs: GitHub, GitLab (Merge Requests) und Gitea oder Forgejo, über eine gemeinsame Schnittstelle. Eine Forge
wird in `code.ini [ForgeSettings] Forges[]` eingerichtet (`ID;Typ;API-Adresse;Web-Host;Name des Geheimnisses`); das
Token ist ein Geheimnis des Kernel-Geheimnisspeichers (Setup > Geheimnisse), nie eine Einstellung, und erscheint in
keiner Meldung. Ein Repository gehört zur Forge, deren Host sein Remote `origin` nennt.

- **Pull Requests**: die offenen; einer öffnet mit Branch, Beschreibung, geänderten Dateien (jede mit Diff) und den
  Kommentaren und Review-Kommentaren; ein Kommentar kann hinzugefügt werden.
- **Reviews**: "Genehmigen", "Änderungen anfordern" und "Kommentieren" an einem offenen Pull Request senden ein
  Review mit dem Text des Kommentarfelds (Reviews auf GitHub und Gitea; auf GitLab ist "Genehmigen" eine
  Freigabe und der Rest eine Notiz).
- **Issues**: die offenen, geöffnet auf der Forge.
- **Vorschlagen**: ein veröffentlichtes Changeset wird ein Pull Request: ein Branch an seinem Commit wird zu
  `PushRemote` gepusht und ein Pull (Merge) Request gegen `BaseBranch` geöffnet. Pushen ist ausgeschaltet
  (`AllowPush=disabled`) und fragt "Identität bestätigen".

### code-server

Für Administratoren, die den vollen Editor des quelloffenen Kerns von Visual Studio Code im Browser wollen:

```
./console exp:code:install code-server --apply      fest 4.145.0, SHA-256 geprüft, nach var/lib/code-server
./console exp:code:install phpactor --apply         fest 2026.10.07.0 (die PHP-Sprachfunktionen der Arbeitsfläche)
runuser -u <Website-Benutzer> -- ./console exp:code:server  code-server auf 127.0.0.1, hinter seinem Single-Sign-on-Proxy
```

Mit `[CodeServerSettings] CodeServer=enabled` und `ProxyUrl` (der Proxy, wie der Browser ihn über den Webserver
erreicht) öffnet "In code-server öffnen" (Befehlspalette) ihn in einem neuen Fenster. code-server hat kein eigenes
Passwort und hört nur auf 127.0.0.1; der Proxy lässt einen Browser nur mit einem Einmal-Ticket der Arbeitsfläche herein
(für einen Administrator mit der Richtlinie shell, nach "Identität bestätigen", an das Sitzungs-Cookie gebunden), danach
mit seinem eigenen Cookie (`exp_code_cs`, HttpOnly, SameSite=Strict, standardmäßig Secure, `SessionSeconds` lang).
code-server hat dieselbe Macht wie das Terminal: er läuft als Benutzer der Website, nie als root.

## Overrides in beide Richtungen

- **Von der Datei zu ihren Regeln**: Für eine Design-Datei zeigt die Ansicht Overrides, wo sie steht: als
  Basis-Template einer Quelle (zum Beispiel `/node/view/full.tpl`) oder als Datei einer Override-Regel, mit der ganzen
  Kette dieser Quelle in der Reihenfolge der Prüfung und ihren Bedingungen.
- **Von der Seite zur Datei**: In "Gehe zum Template einer Seite" (auch Strg+Alt+G) eine Adresse, einen URL-Alias
  oder eine Knoten-ID eingeben; die Schlüssel des Knotens werden gegen die Regeln von `/node/view/full.tpl`
  geprüft, und die gewinnende Datei öffnet sich.
- Die Siteaccess-Auswahl in der Statusleiste bestimmt, wessen Regeln gelesen werden.

## Richtlinien und die Rolle Designer

| Richtlinie | Erlaubt | Einschränkung |
|---|---|---|
| `visual/read` | Arbeitsfläche, Dateien öffnen, Override-Ketten | Scope: Design-Dateien oder ganze Installation |
| `visual/edit` | Entwürfe | Scope |
| `visual/publish` | Veröffentlichen | Scope |
| `visual/git` | Commit-Nachricht und Autor wählen | |
| `visual/secrets` | Geheime Dateien öffnen, geheime Werte anzeigen | |
| `visual/shell` | Das Terminal und code-server, wenn `[ShellSettings] Shell=enabled` | |

Administratoren (`*/*`) haben alles. Die Rolle **Designer** (`./console exp:addcodepolicies --apply`) hat Lesen,
Bearbeiten und Veröffentlichen, beschränkt auf Design-Dateien: Templates, Override-Templates, Stylesheets, Skripte,
Bilder und Schriften der Designs von Kernel und Erweiterungen (`code.ini [DesignScope] Patterns[]`). Redakteure
erhalten nichts. Die klassischen Kernel-Ansichten von `visual` erfordern weiterhin `visual/*`.

## Geheimnisse

Dateien aus `[SecretSettings] SecretFiles[]` (`settings/override`, Siteaccess-Einstellungen, `config.php`, `.env`)
erfordern die Richtlinie `secrets` und eine frische Identitätsbestätigung; jedes Öffnen wird im Audit festgehalten
(`system.code.secret.read`). In jeder INI-, PHP-, YAML- oder Umgebungsdatei erreicht der Wert einer Einstellung, eines
`define()` oder Array-Schlüssels, dessen Name zu `SecretKeyPattern` passt (Passwörter, Tokens, Schlüssel, Salts), den
Browser nur maskiert als `••••••••` - im Editor, in Entwürfen und im Vergleich. Beim Veröffentlichen werden für jeden
noch maskierten Wert die echten Werte wieder eingesetzt; ein über die Maske getippter Wert ersetzt ihn. "Den Wert in
dieser Zeile anzeigen" zeigt jeweils einen Wert (Richtlinie secrets, frische Bestätigung, Audit
`system.code.secret.reveal`).

## Einstellungen und Tastenkürzel

`settings.json` und `keybindings.json` öffnen als Editoren (Zahnrad in der Aktivitätsleiste, Strg+, und
Strg+K Strg+S) und werden beim Speichern mit Strg+S pro Benutzer abgelegt. Kommentare und abschließende Kommas sind
erlaubt. Vorgaben der Installation kommen aus `code.ini`.

| Einstellung | Werte |
|---|---|
| `workbench.colorTheme` | `auto` (folgt hellem oder dunklem Modus der Administration), `light`, `dark`, `hc`, `hc-light` |
| `editor.fontSize`, `editor.tabSize`, `editor.insertSpaces` | Zahlen, true/false |
| `editor.wordWrap` | `on`, `off` |
| `editor.minimap.enabled` | true/false |
| `files.autoSaveDraft` | `afterDelay`, `off` |
| `workbench.editor` | `auto` (CodeMirror 6 auf Touchscreens schmaler als 1100 px, sonst Monaco), `monaco`, `codemirror` |
| `workbench.contrast` | `""` oder `aaa` (der Kontrastmodus, siehe Barrierefreiheit) |

Standardtasten: Strg+Umschalt+P oder F1 Befehlspalette, Strg+P Gehe zu Datei, Strg+S Entwurf speichern,
Strg+Alt+P Veröffentlichen, Strg+W Schließen, Strg+B Seitenleiste, Strg+J Bereich, Strg+K Z Fokusmodus,
Strg+Alt+G Template einer Seite, Strg+Umschalt+E Explorer, Strg+Alt+O Gliederung, Umschalt+Alt+F Formatieren, Strg+Alt+N neues Override, F12 Gehe zu Definition. In `keybindings.json` fügt
`{ "key": "ctrl+alt+s", "command": "code.publish" }` eine Taste hinzu, `{ "key": "ctrl+w", "command": "-workbench.closeEditor" }`
entfernt eine.

## Der KI-Assistent

Eine optionale Ansicht der Seitenleiste, die Exponential Intelligence (die Erweiterung `expai`) zu Code fragt. Sie
ist **aus**, solange nicht `code.ini [AiSettings] Ai=enabled` gesetzt und `expai` aktiv und eingeschaltet ist; dann
erscheint ein Funkeln-Knopf in der Aktivitätsleiste.

- Beim Öffnen der Ansicht wird nichts gesendet. Eine Frage geht erst mit "Fragen" hinaus.
- Die Auswahl oder die geöffnete Datei geht nur mit, wenn ihr Kästchen angekreuzt ist. Gesendet wird, was der Editor
  enthält, mit auf dem Server erneut maskierten Geheimnissen; Geheimnis-Dateien werden nie gesendet (403).
- Die Antwort wird angezeigt; "Einfügen" setzt ihren ersten Codeblock (oder die ganze Antwort) an den Cursor, nur auf
  Wunsch.
- Jede Frage steht im Audit (`system.code.ai.ask`, mit der Größe des Gesendeten, nicht dem Text). Welcher Anbieter
  antwortet und wo er läuft, bestimmt die Einrichtung von `expai`.

## Touchscreens

Auf Telefonen und Tablets (grober Zeiger und Fenster schmaler als 1100 px) oder mit
`"workbench.editor": "codemirror"` ist der Editor CodeMirror 6 statt Monaco: Textauswahl, Bildschirmtastatur und
Zoomen mit zwei Fingern funktionieren wie gewohnt; hervorgehoben werden Templates (als HTML), CSS, JavaScript, PHP,
JSON und XML. Entwürfe, Veröffentlichen, Explorer, Suche und Quellcodeverwaltung sind gleich; die Sprachdienste von
Monaco (Vervollständigung, Hover, Gehe zu Definition) gibt es dort nicht.

## Die Arbeitsfläche erweitern

Andere Erweiterungen fügen über ihre eigene `code.ini` und ein Skript mit `window.ExpCode.register()` Befehle (mit
Tasten), Sprachen, Snippets, Ansichten der Seitenleiste und Datei-Aktionen hinzu; siehe
[erweitern.md](erweitern.md).

## Leistung

Budgets, geprüft vom Browsertest der Version auf der Sandbox (Median aus fünf Messungen): die Arbeitsfläche mit
warmem Cache in **1,5 s** nach dem Aufruf bedienbar, eine Datei (Anfrage bis zum ersten Bild mit der Datei) in
**200 ms** geöffnet. Gemessen am 2026-11-29 auf dem ausgelasteten gemeinsamen Testserver: 941 ms und 176 ms. Die
Override-Regeln einer Datei werden erst geholt, wenn die Ansicht Overrides sie zeigt, und der Editor ordnet sich nur
neu an, wenn sich seine Größe ändert. Die Werte stehen auf jeder Seite der Arbeitsfläche in `window.ExpCodePerf`
(`interactive`, `opens`, `server`).

## Konsole

| Befehl | Wirkung |
|---|---|
| `./console exp:code:status` | Entwurfstabelle, Editor-Bibliotheken, Git, Wurzeln, Rolle Designer |
| `./console exp:addcodepolicies [--apply] [--role=<Name>]` | Die Rolle Designer (Probelauf ohne `--apply`) |
| `./console exp:upgrade --apply` | Legt `exp_code_draft` an (Schritt `6.0.15-exp-code-draft-table`) |
| `./console exp:code:rollback ...` | Listet, nimmt zurück und stellt wieder her (siehe oben) |

## Barrierefreiheit

Die Arbeitsfläche wird mit axe-core (WCAG 2.2 A und AA) im hellen und dunklen Modus bei 1440 px und bei 960 px mit
200 % Zoom geprüft. Alles ist per Tastatur erreichbar; der Explorer ist ein Baum mit Pfeiltasten, Dialoge halten den
Fokus und schließen mit Esc, Statusmeldungen werden über eine Live-Region angesagt. "Hoher Kontrast (AAA)" in der
Befehlspalette (oder `"workbench.contrast": "aaa"`) hebt die Arbeitsfläche auf den Kontrast der WCAG-Stufe AAA und
schaltet Monaco auf sein Kontrast-Design. Die vollständige Erklärung, mit dem, was erfüllt ist und was nicht, steht in
[barrierefreiheit.md](barrierefreiheit.md).

## Software Dritter

Monaco Editor (MIT), codicons (Icons CC-BY-4.0, Code MIT), xterm.js mit seinem Fit-Add-on (MIT), Yjs, y-websocket
und y-monaco (MIT) sowie CodeMirror 6 (MIT), fest versioniert und mit Prüfsummen in `exponential_editor_assets`
(`build/fetch.sh`, `MANIFEST.sha256`, `THIRD_PARTY_LICENSES.txt`). Nur auf Wunsch installiert: Phpactor (MIT) und
code-server (MIT), fest versioniert mit SHA-256-Summen in `expCodeInstaller`.
