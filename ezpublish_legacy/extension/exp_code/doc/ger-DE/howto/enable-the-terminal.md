# Das Terminal sicher einschalten

Das Terminal ist eine Shell als Benutzer der Website. Es ist standardmäßig aus; schalten Sie es nur ein, wo
Administratoren ohnehin eine Shell haben sollen.

1. Den WebSocket-Server als Benutzer der Website starten, nie als root: `runuser -u <Website-Benutzer> -- ./console
   exp:code:ws` (als systemd-Dienst), und über den Webserver als `wss://` weiterleiten.
2. In `settings/override/code.ini.append.php`: `[CodeSettings] WebSocketUrl=wss://<Host>/<Pfad>` und
   `[ShellSettings] Shell=enabled`.
3. Nur Administratoren mit der Richtlinie `visual/shell` bekommen es; jeder Start fragt "Bestätigen Sie, dass Sie es
   sind".
4. Die Grenzen in `[ShellSettings]` prüfen (Leerlauf, Höchstdauer, Sitzungen je Benutzer) und dass
   `var/<Site>/exp_code/shell/` (die Eingabeaufzeichnung, 0600) in Sicherung und Audit-Prüfung ist.
5. Öffnen mit Strg+\`. Abmelden beendet es, ebenso das Ende der Websitzung.

Zurück zur [Startseite](../index.md).
