# Pull Requests und Issues

![Die Forge-Ansicht: offene Pull Requests eines Repositorys](../../images/view-forge-light.webp)

![Die Forge-Ansicht: offene Pull Requests eines Repositorys, im dunklen Modus](../../images/view-forge-dark.webp)

Braucht `visual/git` und eine Forge in `code.ini [ForgeSettings] Forges[]` (GitHub, GitLab oder Gitea/Forgejo; das
Token im Geheimnisspeicher). Für das Repository der geöffneten Datei:

- **Pull Requests**: geöffnet zeigen sie Branch, Beschreibung, geänderte Dateien (jede mit Diff) und Kommentare;
  kommentieren oder ein Review senden: **Genehmigen**, **Änderungen anfordern** oder **Kommentieren** (nach
  "Bestätigen Sie, dass Sie es sind").
- **Issues**: die offenen, verlinkt zur Forge.
- **Vorschlagen**: ein veröffentlichtes Changeset wird ein Pull Request (Pushen ist aus, solange nicht
  `AllowPush=enabled`).

Zurück zum [Handbuch](../exponential-code.md) oder zur [Startseite](../index.md).
