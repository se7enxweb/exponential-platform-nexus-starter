# Exponential Code: Richtlinien

*Aus den Quellen erzeugt von `build/reference-docs.py`; nicht von Hand bearbeiten.*

Die Richtlinien-Funktionen des Moduls `visual`, die Exponential Code hinzufügt (Rollen und Richtlinien,
Modul "visual"). Die klassischen Kernel-Ansichten von `visual` (Werkzeugleisten, Menüs, Override-Seiten)
brauchen weiter `visual/*`. Administratoren (`*/*`) haben alles; `./console exp:addcodepolicies --apply`
legt die Rolle Designer an (read, edit und publish mit der Begrenzung "Design files").

| Funktion | Erlaubt | Begrenzung |
|---|---|---|
| `visual/read` | Dateien und ihre Override-Regeln sehen | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/edit` | Entwürfe von Dateien führen | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/publish` | Entwürfe in die Dateien veröffentlichen (mit Sicherung und git-Commit) | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/git` | Commit-Nachricht und Autor wählen, die Ansicht Quellcodeverwaltung, die Forge-Ansicht (Pull Requests, Reviews, Vorschläge) |  |
| `visual/shell` | Das Terminal und code-server (nur mit code.ini [ShellSettings] Shell=enabled; nur Administratoren) |  |
| `visual/secrets` | Geheimnis-Dateien öffnen und geheime Werte zeigen |  |

## Ansichten

| Ansicht | Braucht |
|---|---|
| `visual/code` | `visual/read` |
| `visual/templatelist` | `visual/read` |
| `visual/templateedit` | `visual/read` |
| `visual/codeapi` | `visual/read` |
| `visual/codereauth` | `visual/read` |
| `visual/codepreviewrender` | ein signiertes, kurzlebiges Token (keine Richtlinie) |
