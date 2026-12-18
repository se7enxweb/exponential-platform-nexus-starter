# Exponential Code: Erklärung zur Barrierefreiheit

Stand: 2026-11-29. Gilt für die Arbeitsfläche von `exp_code` 0.0.0.1 (`visual/code`, `visual/templatelist`,
`visual/templateedit`) in jedem Admin-Design.

## Ziel

- **WCAG 2.2 Stufe AA** überall, im hellen und im dunklen Modus.
- **Kontrast der WCAG 2.2 Stufe AAA** (1.4.6 Kontrast (erhöht), 7:1 für Text) im Kontrastmodus: "Hoher Kontrast
  (AAA)" in der Befehlspalette oder `"workbench.contrast": "aaa"` in `settings.json`. Der Modus setzt Nebentexte auf
  die Hauptfarbe, verstärkt Rahmen, verbreitert den Fokusrahmen auf 3 px und schaltet den Editor auf das
  Kontrast-Design von Monaco (dunkel oder hell, wie die Administration).

## Wie geprüft wird

Jedes Paket der Erweiterung endet mit Browserprüfungen (Playwright mit axe-core 4.10.3) auf einer Wegwerf-Installation:

- axe mit den Regeln `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`:
  - die Arbeitsfläche in jedem Admin-Design (admin, admin3, admin4, admin4l, adminui), hell und dunkel, bei 1440 px
    und bei 960 px mit 200 % Zoom;
  - in admin4l (dem Standard-Design der Administration): jede Ansicht der Seitenleiste, die Bereiche, die Dialoge
    (Befehlspalette, Veröffentlichen, Override-Assistent, Zusammenführen), das Terminal, die Forge-Ansicht, die
    KI-Ansicht, der Touch-Modus und der Knoten-Reiter "Templates".
  Ergebnis am 2026-11-29: 0 Verstöße.
- axe mit den Regeln `wcag2aaa` im Kontrastmodus: 0 Verstöße.
- Verstöße in Monacos eigener Darstellung der Codezeilen werden gemeldet, aber nicht gezählt: sie betreffen die Farben
  der Syntaxhervorhebung in den normalen Designs; der Kontrastmodus hat keine.

## Was funktioniert

- Alles ist per Tastatur erreichbar und bedienbar; die Tastenkürzel stehen im Handbuch und lassen sich in
  `keybindings.json` ändern. Der Explorer ist ein Baum (Pfeiltasten, Pos1, Ende, Eingabe); Reiter wechseln mit den
  Pfeiltasten.
- Dialoge halten den Fokus, schließen mit Esc und geben ihn dorthin zurück, wo er war.
- Ergebnisse, Fehler und Fortschritt werden über eine Live-Region angesagt; der Bereich Probleme listet jeden Fehler
  als Text.
- Der Editor läuft mit der Screenreader-Unterstützung von Monaco (`accessibilitySupport: auto`); Alt+F1 zeigt ihre
  Hilfe.
- Touchscreens bekommen CodeMirror 6, das die Textauswahl und das Screenreader-Verhalten der Plattform nutzt.
- Text wächst mit dem Zoom des Browsers; bei 960 px mit 200 % Zoom bricht die Arbeitsfläche ohne waagerechtes
  Scrollen der Seite um.

## Bekannte Grenzen

- In den normalen Designs erreichen die Farben der Syntaxhervorhebung AA, nicht AAA; dafür gibt es den Kontrastmodus.
- Die Minimap von Monaco ist eine Sehhilfe ohne Textentsprechung; sie lässt sich ausschalten
  (`editor.minimap.enabled`).
- Das Terminal zeigt, was die Shell ausgibt; Programme mit Vollbild-Oberflächen sind nur so zugänglich wie sie selbst.
- code-server, aus der Arbeitsfläche zu öffnen, ist ein eigenes Programm und nicht Teil dieser Erklärung.
- Eine Prüfung durch Menschen mit Behinderungen hat noch nicht stattgefunden.

## Rückmeldung

Melden Sie Barrieren im Issue-Tracker des Repositorys der Erweiterung; sie werden als Fehler behandelt.
