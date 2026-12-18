# Eine Änderung als Pull Request vorschlagen

Voraussetzungen: eine Forge in `code.ini [ForgeSettings]` mit Token in Setup > Geheimnisse, `AllowPush=enabled`,
die Richtlinien `visual/git` und `visual/publish` und ein Repository, dessen Remote `origin` auf dieser Forge liegt.

1. Die Änderung als benanntes Changeset machen und veröffentlichen (siehe "Änderungen gesammelt veröffentlichen").
2. In "Pull Requests und Issues" das Repository wählen, **Vorschlagen** drücken und das Changeset wählen.
3. Titel und Beschreibung eingeben; "Bestätigen Sie, dass Sie es sind". Ein Branch am Commit des Changesets wird zu
   `PushRemote` gepusht und der Pull (Merge) Request gegen `BaseBranch` geöffnet. Der Hauptzweig wird nie gepusht.
4. Der Pull Request erscheint in der Liste; Prüfende kommentieren, Sie antworten aus der Ansicht.

Zurück zur [Startseite](../index.md).
