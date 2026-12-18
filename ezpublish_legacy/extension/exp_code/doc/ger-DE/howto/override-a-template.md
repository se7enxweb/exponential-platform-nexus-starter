# Ein Template für eine Inhaltsklasse überschreiben

Eine Regel anzulegen schreibt Einstellungen und braucht deshalb `visual/publish` für die ganze Installation; die
Rolle Designer kann sie in der Vorschau sehen, nicht anlegen.

1. Die Arbeitsfläche öffnen (`visual/code` oder die Template-Liste im Reiter Design) und in der Statusleiste den
   Siteaccess wählen.
2. Strg+Alt+G drücken und Adresse oder Knoten-ID einer Seite dieser Klasse eingeben: das Template, das sie darstellt,
   öffnet sich.
3. Strg+Alt+N drücken (Neues Override) und Quelle (`/node/view/full.tpl`), bis zu drei Bedingungen
   (`class_identifier=article` ...), den Namen der Regel, den Ort der Regel (die `override.ini.append.php` des
   Siteaccess oder die einer Erweiterung) und den Siteaccess angeben.
4. **Vorschau** zeigt die neue Datei (eine Kopie des Templates, das jetzt gewinnt) und die Änderung an
   `override.ini`; Probleme wie eine schon vorhandene Regel oder Datei werden aufgeführt.
5. **Override anlegen** schreibt Datei und Regel über den INI-Editor des Kernels (mit dessen Sicherung), leert die
   Override-, INI-, Template- und Inhalts-Caches, schreibt ins Audit und öffnet das neue Template.
6. Das neue Template wie gewohnt bearbeiten: Strg+S hält einen Entwurf, Strg+K V zeigt die Seite mit dem Entwurf,
   Strg+Alt+P veröffentlicht.
7. Um die Regel wieder zu entfernen, die klassische Override-Seite der Quelle nutzen (`visual/templateview/<Quelle>`).

Zurück zur [Startseite](../index.md).
