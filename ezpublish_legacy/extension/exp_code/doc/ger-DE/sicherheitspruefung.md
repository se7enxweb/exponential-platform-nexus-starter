# Exponential Code: Sicherheitsprüfung von gemeinsamem Bearbeiten und Terminal (C5)

Stand 2026-11-29. Die vollständige Prüfung mit Bedrohungsmodell und allen 20 Befunden steht auf Englisch in
[../eng-US/security-review.md](../eng-US/security-review.md). Zusammenfassung:

- Das Terminal ist **ausgeschaltet** (`code.ini [ShellSettings] Shell=disabled`). Eingeschaltet ist es eine Shell als
  Benutzer der Website, nur für Administratoren (Richtlinie `visual/shell` ohne Einschränkung und Rolle
  Administrator), mit "Identität bestätigen" bei jedem neuen Terminal, nie als root.
- **CSRF**: die JSON-Schnittstelle verlangt `X-Requested-With`, `Content-Type: application/json` und das
  Formular-Token und lehnt `Sec-Fetch-Site: cross-site` ab (behoben: ohne ezformtoken war ein einfacher POST möglich).
- **WebSocket**: Einmal-Tickets (60 s, nur ihr Hash gespeichert), gebunden an Origin und Sitzungs-Cookie; ein Terminal
  muss sich alle 10 Minuten mit einem neuen Ticket der noch gültigen Sitzung erneuern, sonst wird es geschlossen
  (behoben: ein offenes Terminal überlebte das Abmelden).
- **Kein Einschleusen**: aus der Anfrage gelangt nichts in eine Befehlszeile; Shell-Pfad aus code.ini geprüft,
  Größe als begrenzte Zahlen, Eingaben nur auf die Standardeingabe.
- **Grenzen**: nicht blockierende Handshakes (behoben: wenige stumme Verbindungen legten den Server lahm),
  Schreibpuffer je Client, Rahmen bis 1 MB, Leerlauf 900 s, Höchstdauer 4 h, Sitzungen je Benutzer 2, insgesamt 8.
- **Audit**: Ticket, Start und Ende im Audit; jede Eingabezeile im Protokoll `var/<site>/exp_code/shell/` (0600),
  Passwörter und Tokens geschwärzt; die Ausgabe wird nicht aufgezeichnet.
- **Vorschau-Token (C3)**: jetzt an den Browser gebunden (User-Agent); nicht an die Sitzung, weil der Siteaccess der
  Website ein anderes Sitzungs-Cookie haben kann (akzeptiert).
- **C7, Antworten von Phpactor (gefunden und behoben)**: Ein Hover über einer Klassenkonstante mit geheimem Namen
  (`const DB_PASSWORD = '...'`) zeigte ihren Wert, und die Maskierung kannte in PHP-Dateien weder Konstanten noch
  `$name = '...'` oder `->name = '...'`. Jetzt maskiert sie alle drei; Hover-Texte und Details der Vervollständigung
  werden wie Dateien maskiert; eine Definition in einer Geheimnis-Datei öffnet sich nur mit der Richtlinie secrets.
- **C7, Phpactor-Prozess**: als Benutzer der Website, nie root; ein Prozess je Frage, höchstens 20 s, kein Indexer;
  schreibt nur seinen Cache unter `var/lib/phpactor/<Version>/home`; Geheimnis-Dateien werden vorher abgewiesen.
- **C7, KI-Ansicht**: standardmäßig aus; nichts wird vor "Fragen" gesendet, Code nur, wenn angekreuzt;
  Geheimnis-Dateien nie (403); Werte auf dem Server erneut maskiert; Audit `system.code.ai.ask` mit der Größe, nicht
  dem Text. Akzeptiert: Gesendetes geht an den in expai eingerichteten Anbieter.
- **C7, Beitrags-Skripte**: nur `.js` im Ordner `design/*/javascript/` einer aktiven Erweiterung. Akzeptiert: ein
  Beitrag läuft mit den Rechten des angemeldeten Benutzers wie jedes Skript einer installierten Erweiterung.
- **C7, Protokolleinträge**: nur Dateien der Installation (nicht `var/`, kein `..`), die der Benutzer lesen darf;
  Meldungen maskiert.
- **C7, Reviews auf der Forge**: Richtlinie git, frisches "Bestätigen Sie, dass Sie es sind", Audit
  `system.code.forge.review`.
- **C8, Content Security Policy (gefunden und behoben)**: unter der durchgesetzten Richtlinie der Administration
  (`worker-src 'self'`) wurden Monacos blob:-Worker abgewiesen. Die Arbeitsfläche startet die Worker-Skripte jetzt
  von ihren Adressen auf der eigenen Website. Akzeptiert: Monacos Inline-Styles erscheinen in den Berichten einer
  report-only-Richtlinie ohne `'unsafe-inline'`.
- Nicht abgedeckt: Windows (ConPTY nicht umgesetzt), Velocitys WebSocket, ein externer Penetrationstest.
