# Exponential Code erweitern

Jede aktive Erweiterung kann der Arbeitsfläche etwas hinzufügen: Befehle (mit Tastenkürzeln), Sprachen, Snippets,
Ansichten der Seitenleiste und Datei-Aktionen. Dazu dienen zwei Einstellungen in ihrer eigenen
`settings/code.ini.append.php` und, außer für Snippets, ein Skript.

```ini
<?php /* #?ini charset="utf-8"?

[ContributionSettings]
Scripts[]=extension/meineerw/design/standard/javascript/meineerw/code.js
SnippetFiles[]=extension/meineerw/settings/code-snippets.json

*/ ?>
```

Schreiben Sie in der Datei einer Erweiterung kein `Scripts[]=` oder `SnippetFiles[]=` ohne Wert: ein leerer Eintrag
leert die Liste und damit die Beiträge aller vorher gelesenen Erweiterungen.

## Was geladen wird

- **Skripte** müssen im Ordner `design/<Design>/javascript/` einer Erweiterung liegen und auf `.js` enden; alles
  andere wird abgewiesen und im Bereich Ausgabe genannt ("contribution: script refused: ..."). Skripte inaktiver
  Erweiterungen werden übersprungen. Sie laden, wenn die Arbeitsfläche bereit ist, in der Reihenfolge der
  Einstellungen.
- **Snippet-Dateien** sind JSON-Dateien in der Erweiterung: eine Liste von
  `{ "language": "exptpl", "label": "card", "body": "<div class=\"a4-card\">$0</div>", "detail": "optional" }`.
  `body` folgt der Snippet-Syntax von Monaco (`$1`, `${1:vorgabe}`, `$0`). Einträge ohne `body` werden übersprungen.

Ein Beitrags-Skript läuft in der Seite der Administration mit den Rechten des angemeldeten Benutzers, wie jedes
andere Skript einer aktiven Erweiterung. Eine Erweiterung mit Beiträgen zu installieren wiegt so viel wie jede andere
Installation einer Erweiterung.

## window.ExpCode.register(spec)

Einmal oder mehrmals aufrufen; Aufrufe, bevor die Arbeitsfläche bereit ist, werden gemerkt und dann angewendet.

```js
window.ExpCode.register({
    commands: [{ id: 'meineerw.hallo', label: 'Meine Erweiterung: Hallo', keys: 'ctrl+alt+h',
                 run: function (ctx) { ctx.log('Hallo'); } }],
    languages: [{ id: 'meinconf', extensions: ['.meinconf'], aliases: ['Meine Konfiguration'],
                  monarch: { tokenizer: { root: [[/#.*/, 'comment'], [/\w+/, 'keyword']] } } }],
    snippets: [{ language: 'css', label: 'focus', body: ':focus-visible {\n  outline: 2px solid var(--a4-accent);\n}' }],
    panels: [{ id: 'meineerw', label: 'Meine Ansicht', icon: 'beaker',
               render: function (host, ctx) { host.appendChild(document.createTextNode('Hallo')); } }],
    fileActions: [{ id: 'meineerw.zeilen', label: 'Meine Erweiterung: Zeilen zählen',
                    when: function (path) { return /\.tpl$/.test(path); },
                    run: function (path, ctx) { ctx.log(path + ': ' + ctx.getText().split('\n').length + ' Zeilen'); } }]
});
```

| Feld | Inhalt |
|---|---|
| `commands[]` | `id` (eindeutig), `label` (in der Befehlspalette), `keys` (optional, wie in `keybindings.json`), `run(ctx)` |
| `languages[]` | `id`, `extensions`, `aliases`, `monarch` (eine Monarch-Grammatik von Monaco, optional) |
| `snippets[]` | `language`, `label`, `body`, `detail` |
| `panels[]` | `id`, `label`, `icon` (Name eines codicons), `render(host, ctx)`: zeichnet bei jedem Öffnen in die Seitenleiste |
| `fileActions[]` | `id`, `label`, `when(path)` (optional), `run(path, ctx)`: ein Befehl für die geöffnete Datei, wenn `when` zustimmt |

Benutzer können die Tasten eines beigetragenen Befehls in `keybindings.json` wie bei jedem Befehl ändern.

### Der Kontext `ctx`

| Mitglied | Wirkung |
|---|---|
| `openFile(path, line)` | Öffnet eine Datei des Arbeitsbereichs (Pfad relativ zur Installation), wahlweise in einer Zeile; ein Promise |
| `activePath()` | Der Pfad der aktiven Datei oder `null` |
| `getText()` | Der Text des aktiven Editors, mit ungespeicherten Änderungen |
| `getSelection()` | Der ausgewählte Text |
| `insertText(text)` | Ersetzt die Auswahl durch `text` (eine normale, rückgängig machbare Änderung) |
| `log(line)` | Schreibt eine Zeile in den Bereich Ausgabe |
| `monaco()` | Die Monaco-API oder `null` im Touch-Modus |

Alles, was ein Beitrag ändert, geht durch dieselben Entwürfe, Richtlinien und dasselbe Veröffentlichen wie Tippen:
ein Skript kann von sich aus keine Dateien auf dem Server schreiben.

## Gestaltung

Ansichten zeichnen mit den gemeinsamen Klassen der Administration (`a4-card`, `a4-btn`, `a4-tag`, `a4-code-note`,
`a4-code-list` ...) und Tokens; kein `<style>`-Element und kein `style`-Attribut (siehe die Gestaltungsregeln der
Administration).

## Ein vollständiges Beispiel

Die Test-Sandbox hat eines: eine Erweiterung `expcodedemo` mit dem Befehl "Demo: say hello" (Strg+Alt+H), der Ansicht
"Demo panel", der Datei-Aktion "Demo: count the lines" für Templates und dem Snippet `demosnip`.
