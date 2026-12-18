# Extending Exponential Code

Any active extension can add to the workbench: commands (with keyboard shortcuts), languages, snippets, side bar
panels and file actions. It does so with two settings in its own `settings/code.ini.append.php` and, for everything
except snippets, one script.

```ini
<?php /* #?ini charset="utf-8"?

[ContributionSettings]
Scripts[]=extension/myext/design/standard/javascript/myext/code.js
SnippetFiles[]=extension/myext/settings/code-snippets.json

*/ ?>
```

Do not write `Scripts[]=` or `SnippetFiles[]=` without a value in an extension's file: an empty entry clears the
list, and with it the contributions of every extension read before yours.

## What is loaded

- **Scripts** must lie in an extension's `design/<design>/javascript/` folder and end in `.js`; anything else is
  refused and named in the Output panel ("contribution: script refused: ..."). Scripts of inactive extensions are
  skipped. They load after the workbench is ready, in the order of the settings.
- **Snippet files** are JSON files inside the extension: a list of
  `{ "language": "exptpl", "label": "card", "body": "<div class=\"a4-card\">$0</div>", "detail": "optional" }`.
  `body` uses Monaco's snippet syntax (`$1`, `${1:default}`, `$0`). Entries without a body are skipped.

A contribution script runs in the administration page with the signed-in user's rights, like any other script of an
active extension. Installing an extension that contributes is a decision of the same weight as installing any other
extension.

## window.ExpCode.register(spec)

Call it once or several times; calls made before the workbench is ready are kept and applied when it is.

```js
window.ExpCode.register({
    commands: [{ id: 'myext.hello', label: 'My extension: say hello', keys: 'ctrl+alt+h',
                 run: function (ctx) { ctx.log('hello'); } }],
    languages: [{ id: 'myconf', extensions: ['.myconf'], aliases: ['My configuration'],
                  monarch: { tokenizer: { root: [[/#.*/, 'comment'], [/\w+/, 'keyword']] } } }],
    snippets: [{ language: 'css', label: 'focus', body: ':focus-visible {\n  outline: 2px solid var(--a4-accent);\n}' }],
    panels: [{ id: 'myext', label: 'My panel', icon: 'beaker',
               render: function (host, ctx) { host.appendChild(document.createTextNode('Hello')); } }],
    fileActions: [{ id: 'myext.count', label: 'My extension: count the lines',
                    when: function (path) { return /\.tpl$/.test(path); },
                    run: function (path, ctx) { ctx.log(path + ': ' + ctx.getText().split('\n').length + ' lines'); } }]
});
```

| Field | Members |
|---|---|
| `commands[]` | `id` (unique), `label` (shown in the command palette), `keys` (optional, as in `keybindings.json`), `run(ctx)` |
| `languages[]` | `id`, `extensions`, `aliases`, `monarch` (a Monaco Monarch grammar, optional) |
| `snippets[]` | `language`, `label`, `body`, `detail` |
| `panels[]` | `id`, `label`, `icon` (a codicon name), `render(host, ctx)`: draws into the side bar each time the panel opens |
| `fileActions[]` | `id`, `label`, `when(path)` (optional), `run(path, ctx)`: a command for the open file when `when` agrees |

Users can rebind a contributed command's keys in `keybindings.json` like any other command.

### The context `ctx`

| Member | Does |
|---|---|
| `openFile(path, line)` | Opens a file of the workspace (path relative to the installation), optionally at a line; a Promise |
| `activePath()` | The path of the active file, or `null` |
| `getText()` | The text of the active editor, including unsaved changes |
| `getSelection()` | The selected text |
| `insertText(text)` | Replaces the selection with `text` (a normal, undoable edit) |
| `log(line)` | Writes a line to the Output panel |
| `monaco()` | The Monaco API, or `null` in touch mode |

Everything a contribution changes goes through the same drafts, policies and publish step as typing: a script
cannot write files on the server by itself.

## Styling

Panels draw with the administration's shared classes (`a4-card`, `a4-btn`, `a4-tag`, `a4-code-note`,
`a4-code-list` ...) and tokens; no `<style>` element and no `style` attribute (see the admin design rules).

## A complete example

The test sandbox has one: an extension `expcodedemo` with the command "Demo: say hello" (Ctrl+Alt+H), the panel
"Demo panel", the file action "Demo: count the lines" for templates and the snippet `demosnip`.
