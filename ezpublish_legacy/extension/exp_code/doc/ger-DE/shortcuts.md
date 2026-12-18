# Exponential Code: Befehle und Tastenkürzel

*Aus den Quellen erzeugt von `build/reference-docs.py`; nicht von Hand bearbeiten.*

Jeder Befehl der Befehlspalette (Strg+Umschalt+P oder F1) mit seinen Standardtasten. Tasten werden in
`keybindings.json` geändert (Strg+K Strg+S): `{ "key": "ctrl+alt+s", "command": "code.publish" }` fügt eine
hinzu, `{ "key": "ctrl+w", "command": "-workbench.closeEditor" }` entfernt eine. Auf dem Mac gilt Strg auch als
Cmd. Befehle, die Erweiterungen beitragen, stehen ebenfalls in der Palette (siehe erweitern.md).

| Befehl | Id | Standardtasten |
|---|---|---|
| Befehlspalette | `workbench.commandPalette` | Strg+Umschalt+P, F1 |
| Gehe zu Datei | `workbench.quickOpen` | Strg+P |
| Gehe zum Template einer Seite (URL oder Knoten-ID) | `code.goToUrl` | Strg+Alt+G |
| Entwurf speichern | `code.saveDraft` | Strg+S |
| Entwurf verwerfen | `code.discardDraft` |  |
| Veröffentlichen | `code.publish` | Strg+Alt+P |
| Mit der veröffentlichten Datei vergleichen | `code.compare` |  |
| Den Wert in dieser Zeile anzeigen | `code.reveal` |  |
| Datei prüfen (streng) | `code.checkFile` |  |
| Neues Override | `code.newOverride` | Strg+Alt+N |
| Dokument formatieren | `editor.formatDocument` | Umschalt+Alt+F |
| Gehe zu Definition | `editor.goToDefinition` |  |
| Gliederung | `workbench.view.outline` | Strg+Alt+O |
| Vorschau | `code.preview` | Strg+K V |
| Mit dem überschriebenen Template vergleichen | `code.compareOverridden` |  |
| Quellcodeverwaltung | `workbench.view.scm` | Strg+Umschalt+G |
| Suchen | `workbench.view.search` | Strg+Umschalt+F |
| Blame ein- oder ausblenden | `code.blame` | Strg+Alt+B |
| Zusammenführen | `code.merge` |  |
| Gemeinsam bearbeiten | `code.coedit` |  |
| Terminal | `code.terminal` | Strg+` |
| Pull Requests und Issues | `workbench.view.forge` |  |
| KI-Assistent | `workbench.view.ai` |  |
| Protokolle | `code.logs` |  |
| Hoher Kontrast (AAA) | `workbench.contrastAAA` |  |
| In code-server öffnen | `code.openCodeServer` |  |
| Mit dem letzten Commit vergleichen | `code.compareHead` |  |
| Zeitleiste | `code.timeline` |  |
| Tokens | `workbench.view.tokens` |  |
| SVG als Bild zeigen | `code.showImage` |  |
| Editor schließen | `workbench.closeEditor` | Strg+W |
| Seitenleiste ein- oder ausblenden | `workbench.toggleSidebar` | Strg+B |
| Bereich ein- oder ausblenden | `workbench.togglePanel` | Strg+J |
| Fokusmodus | `workbench.focusMode` | Strg+K Z |
| Einstellungen öffnen (JSON) | `workbench.openSettings` | Strg+, |
| Tastenkürzel öffnen (JSON) | `workbench.openKeybindings` | Strg+K Strg+S |
| Explorer | `workbench.view.explorer` | Strg+Umschalt+E |
| Overrides | `workbench.view.overrides` |  |
| Entwürfe | `workbench.view.drafts` |  |
| Wie die Administration (hell oder dunkel) | `workbench.theme.auto` |  |
| Hell+ | `workbench.theme.light` |  |
| Dunkel+ | `workbench.theme.dark` |  |
| Hoher Kontrast | `workbench.theme.hc` |  |
| Hoher Kontrast hell | `workbench.theme.hcLight` |  |

Im Editor gelten außerdem die Tasten von Monaco (F12 Gehe zu Definition, Strg+F Suchen, Strg+H Ersetzen,
Alt+F1 Hilfe zur Barrierefreiheit, Strg+/ Kommentar umschalten).
