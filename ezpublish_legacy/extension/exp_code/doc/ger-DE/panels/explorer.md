# Explorer

![Die Ansicht Explorer mit den Wurzeln des Arbeitsbereichs und einem geöffneten Template](../../images/view-explorer-light.webp)

![Die Ansicht Explorer mit den Wurzeln des Arbeitsbereichs und einem geöffneten Template, im dunklen Modus](../../images/view-explorer-dark.webp)

Öffnet mit dem Datei-Symbol der Aktivitätsleiste, Strg+Umschalt+E. Braucht `visual/read`.

- Die **Wurzeln** aus `code.ini [CodeSettings] Roots[]` (Kernel-Designs, Einstellungen, die Installation) und je
  aktiver Erweiterung mit Design-Ordner eine eigene Wurzel.
- Der **Filter** über dem Baum: der ganze Arbeitsbereich, nur Design-Dateien oder Dateien mit Entwurf.
- `vendor/`, `var/`, `.git` und `node_modules` erscheinen nie, ebenso wenig Pfade außerhalb des eigenen Bereichs (ein
  Designer sieht nur Design-Dateien).
- **Tastatur**: Pfeiltasten bewegen und öffnen Ordner, Pos1 und Ende springen, Eingabe öffnet eine Datei.
- **Geöffnete Editoren** über dem Baum listet die Reiter; ein Punkt markiert ungespeicherte Änderungen, "D" einen
  Entwurf.
- Strg+P (Gehe zu Datei) findet eine Datei von überall nach ihrem Namen.

Zurück zum [Handbuch](../exponential-code.md) oder zur [Startseite](../index.md).
