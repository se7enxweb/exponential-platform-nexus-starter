# Änderungen gesammelt veröffentlichen und zurücknehmen

1. Dateien bearbeiten; Strg+S hält jede Änderung als Ihren Entwurf (niemand sonst sieht ihn, die Website bleibt
   unverändert).
2. In der Ansicht Entwürfe die Entwürfe in ein Changeset legen (einen Namen eingeben, etwa "Neue Fußzeile").
3. Jeden Entwurf mit der veröffentlichten Datei vergleichen (Befehl "Mit der veröffentlichten Datei vergleichen") und
   Probleme prüfen: ein Fehler verhindert das Veröffentlichen.
4. "Changeset veröffentlichen": erst wird jede Datei geprüft, dann gesichert und geschrieben, mit einem Commit und
   einem Leeren der Caches. Scheitert ein Schreiben, werden die schon geschriebenen Dateien zurückgesetzt.
5. Rückgängig: Letzte Veröffentlichungen > "Zurücknehmen". Eine Datei, die nach Ihrer Veröffentlichung jemand
   geändert hat, hält das Zurücknehmen an, bis Sie "Trotzdem zurücknehmen" wählen.
6. In der Konsole: `./console exp:code:rollback --list`, dann `--entry=<ID> --apply`.

Zurück zur [Startseite](../index.md).
