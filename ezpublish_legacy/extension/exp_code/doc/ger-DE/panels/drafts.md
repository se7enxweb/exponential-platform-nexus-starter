# Entwürfe und Changesets

![Die Ansicht Entwürfe mit einem benannten Changeset aus zwei Entwürfen](../../images/view-drafts-light.webp)

![Die Ansicht Entwürfe mit einem benannten Changeset aus zwei Entwürfen, im dunklen Modus](../../images/view-drafts-dark.webp)

Jede gespeicherte Änderung (Strg+S) ist ein **Entwurf** des angemeldeten Benutzers in `exp_code_draft`; die Datei
selbst ändert sich erst beim Veröffentlichen (Strg+Alt+P, `visual/publish`). Veröffentlichen prüft die Datei
(Template-Compiler, `php -l`, INI- und JSON-Prüfung, Konfliktmarken), legt eine Sicherung an, schreibt sie, macht
einen git-Commit und leert die Caches.

- Entwürfe lassen sich in ein **benanntes Changeset** legen; "Changeset veröffentlichen" veröffentlicht alle seine
  Entwürfe ganz oder gar nicht, mit einem Commit und einem Leeren der Caches.
- **Letzte Veröffentlichungen**: jede lässt sich in einem Schritt zurücknehmen, mit eigenem Commit.
- Ein Entwurf, dessen Datei sich inzwischen geändert hat, ist als veraltet markiert: vergleichen oder (3-Wege)
  zusammenführen, dann veröffentlichen.

Zurück zum [Handbuch](../exponential-code.md) oder zur [Startseite](../index.md).
