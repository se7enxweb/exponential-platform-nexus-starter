# Exponential Code

Exponential Code is the code and template workbench of the Exponential administration. It replaces the plain text
field of the old template editor with a workbench that feels familiar to users of Visual Studio Code: an explorer
over several workspace roots, tabs, the Monaco editor, a command palette, a status bar, drafts per user and a publish
step with a backup and a git commit.

It ships as the extension `exp_code`, with its browser libraries in `exponential_editor_assets`
(package `se7enxweb/exponential-editor-assets`).

## Addresses

| Address | What opens |
|---|---|
| `visual/code` | The workbench |
| `visual/code/<path>` | The workbench with that file open (path relative to the installation) |
| `visual/code/<path>/(line)/<n>` | The file open at line `n` (also `visual/templateedit/<path>/(line)/<n>`) |
| `visual/code/(node)/<id>/(siteaccess)/<name>` | The template that renders the node's full view on that siteaccess |
| `visual/templatelist` | The workbench with the Overrides view |
| `visual/templateedit/<path>` | The workbench with that file open (the old address keeps working) |
| `visual/templateview/<template>` | The classic override page of one template (rule editing; replaced by the override wizard in a later release) |
| `visual/templatecreate/...` | The classic "new override" page (later: the override wizard) |
| `visual/toolbar*`, `visual/menuconfig` | Unchanged kernel pages |

### Entry points elsewhere in the administration

- **The node tab "Templates"** (content structure, `admininterface.ini [AdditionalTab_code]`): one link per related
  siteaccess to the template that renders the node; shown only to users with `visual/read`.
- **The debug output's template list**: "Edit template" opens the file in the workbench (`visual/templateedit`).
- **Logs** (command palette, "Logs"): the newest lines of `var/log/error.log` and `warning.log` that name a file of
  the installation and a line (template errors `@ file.tpl:12`, PHP `in file.php on line 40`); a click opens the
  file at that line. Files outside the installation and under `var/` are left out.

The extension's `visual` module stands in for the kernel's: extension module repositories are searched before the
kernel's, and every kernel view of `visual` still runs unchanged through `kernel_view.php`.

## Installation

1. Install both packages (or clone them into `extension/exp_code` and `extension/exponential_editor_assets`).
2. Activate them: `ActiveExtensions[]=exponential_editor_assets` and `ActiveExtensions[]=exp_code`.
3. Regenerate the autoloads: `php bin/php/ezpgenerateautoloads.php -e`.
4. Create the drafts table: `./console exp:upgrade` (dry run), then `./console exp:upgrade --apply`
   (step `6.0.15-exp-code-draft-table`, every supported engine).
5. Optional: the Designer role, `./console exp:addcodepolicies` (dry run), then `--apply`; assign the role to the
   designers' user group.
6. Clear the caches (`ini`, `template`, `template-override`, `template-block`, the packer) and check with
   `./console exp:code:status`.

The workbench works under the administration's Content Security Policy (`script-src 'self'` with a nonce,
`worker-src 'self'`): every script and worker comes from the site itself. Monaco's inline styles need
`style-src 'unsafe-inline'`, as the administration's policy has it; a report-only policy without it reports them.

## The workbench

- **Activity bar** (left): Explorer, Overrides, Drafts, the command palette and the settings.
- **Explorer**: the workspace roots of `code.ini` (kernel designs, settings, the installation) plus one root per
  active extension with a design folder. Filters: the whole workspace, design files only, files with a draft.
  `vendor/`, `var/`, `.git` and `node_modules` are never shown. Arrow keys move through the tree, Enter opens.
- **Tabs**: one per open file; a dot marks unsaved changes, a "D" a draft. Middle click or Ctrl+W closes.
- **Editor**: Monaco, with Exponential template (`.tpl`) highlighting, PHP, INI, CSS, JavaScript, JSON, HTML, XML,
  Markdown, YAML, Twig. Files above 2 MB open read-only without highlighting; above 20 MB they do not open.
- **Panel** (bottom): Output (every step of a publish) and Problems (compiler errors, with markers in the editor).
- **Status bar**: path, draft state, line and column, language, the siteaccess for the override chain, Publish and
  Focus mode.
- **Focus mode** (Ctrl+K Z): the workbench fills the window; Esc or the button leaves it.

## Drafts and publishing

Every change is a draft of the signed-in user (table `exp_code_draft`), saved by Ctrl+S and automatically 1.5 seconds
after typing. Drafts are kept until they are published or discarded. A draft whose file changed since it started is
**outdated**: it opens with a note and a Compare button, and a publish is refused with the file as it is now, shown
side by side with the draft; "Publish over the current file" publishes after that review.

**Publish** (status bar, or Ctrl+Alt+P):

1. "Verify it's you" when the confirmation is not fresh (`code.ini` `PublishReauth`, group `ReauthGroup`).
2. The lint gate: `php -l` for PHP, the template compiler for `.tpl`, a JSON check for `.json`. Errors refuse the
   publish and fill Problems; warnings only show.
3. A backup of the previous version below `var/<site>/code/backup/<time>-<user>/<path>`.
4. The file is written through a temporary file and one rename, keeping its mode.
5. A git commit of that one file in its own repository (the nearest `.git` between the file and the installation,
   or inside a symbolically linked extension clone), never above the installation, never pushed. The message is a
   house prefix (`Updated:`, `Added:`, `Removed:`, `Renamed:`) plus a text; the author is the signed-in user or the
   installation identity (`GitAuthor`). Choosing them needs the `git` policy.
6. The caches the file affects: templates clear the template, template-block and content caches; INI files the INI
   caches; stylesheets and scripts the packer.
7. An audit record (`system.template.change`, with the SHA-256 before and after, never the text).

## Language services

The editor understands the files it opens. The services run on the server and answer over `visual/codeapi` (request
and answer; a WebSocket transport through Velocity is planned).

- **Exponential templates (`.tpl`)**, and Smarty templates (`.stpl`) with the same highlighting:
  - *Completion*: template functions after `{` (block functions after `{/`), operators after `|`, fetch modules and
    their functions inside `fetch( '...', '...' )`, the variables the template defines (`def`, `foreach ... as`,
    `let`, `set-block`) and the common ones after `$`, and a snippet library (`if`, `ifelse`, `foreach`, `def`,
    `include`, `fetchlist`, `fetchnode`, `cacheblock`, `switch`, `attr`, `nodeline`, `i18n`, `washurl`).
  - *Hover*: the help center's reference page of a function, operator or fetch function
    (`doc/eng-us/examples`), also in the completion details.
  - *Go to definition* (F12, Ctrl+click): an `include uri='design:...'` opens the file that wins in the design
    chain of the current siteaccess; `node_view_gui view='line'` opens the base template of `/node/view/line.tpl`.
  - *Diagnostics while typing*: the kernel's template check (`exp:template:check`, the same rules TPL-SYNTAX-001
    and others) plus a stricter block check: every block (`{if}`, `{foreach}`, `{section}`, `{cache-block}` ...)
    closed by its own end tag, end tags in the right order, `{else}`/`{elseif}`/`{delimiter}` only where they
    belong, unknown functions as warnings. "Check the file (strict)" adds includes that do not resolve and unknown
    operators. Errors block a publish; warnings only show.
  - *Format the document* (Shift+Alt+F): the template tags are re-indented by block depth; other lines stay.
- **INI files**: completion of sections (after `[`) and settings from the kernel's and the active extensions'
  defaults (`settings/<name>.ini`), hover with the comment and the default; a setting no defaults file knows is a
  warning.
- **Translation files (`.ts`)**: well-formed XML, valid against `schemas/translation/ts.rng`; a translation that
  drops a placeholder of its source (`%name`) is a warning.
- **PHP**: `php -l` while typing; with Phpactor installed (`./console exp:code:install phpactor --apply`, MIT,
  pinned and checksummed) also completion, hover and go to definition. Each question is one short conversation
  with Phpactor's language server over its standard input and output (about half a second on a warm host, at most
  20 seconds); no process stays running between questions. The editor's text is what Phpactor reads, nothing is
  written; a definition outside the installation or outside the user's scope is not opened.
- **JSON**: a syntax check; **Twig**: the kernel's Twig check.
- **Admin styling rules, live**: in a template of an admin design a `<style>` block or `style=""`, in a module
  stylesheet a colour, radius or custom property of its own, is a warning.
- **Runtime errors**: template errors the logs hold for the open file (`var/log/error.log`, `warning.log`) show in
  Problems as "runtime".

### Outline, Where used, breadcrumbs

- The **Outline** view (Ctrl+Alt+O) lists the file's structure: template blocks nested as they are, `def`,
  `include` and the `*_gui` functions; INI sections; PHP classes and functions. A click goes to the line.
- **Where used** (in Outline, for a template): the templates that include it (`design:<path>`), the designs nearest
  the file first, and the override rules that point at it.
- The **breadcrumbs** above the editor add the blocks the cursor stands in.

### The override wizard

"New override" (command palette, Ctrl+Alt+N, or the button under a source in the Overrides view) creates a rule and
its template in one step:

1. The source template (`/node/view/full.tpl`), up to three conditions (`class_identifier=article`, `node=2` ...),
   the rule name, where the rule is written (a siteaccess's `override.ini.append.php` or an extension's) and the
   siteaccess.
2. **Preview** shows the new file (for a node view mode `<design>/override/templates/<view>/<name>.tpl`, a copy of
   the file that wins now) and the diff of `override.ini`; problems (an existing rule or file, no right to write the
   settings) are listed.
3. **Create the override** writes the file and the block through the kernel's INI editor (with its backup), clears
   the override, INI, template and content caches, records it to the audit and opens the new template.

Writing settings needs the publish policy for the whole installation; the Designer role can preview, not create.

Known limit: an address that ends in `.php` (`visual/templateedit/settings/....ini.append.php`) does not reach the
workbench (the web server's rules refuse it); open such files with Go to file (Ctrl+P) or the explorer.

## Preview, compare and design tools

### The draft preview

"Preview" in the status bar (Ctrl+K V) opens a pane beside the editor that shows a page of any siteaccess **with your
template drafts**, while the site itself keeps the published templates.

- Choose the node (a node id, a URL alias or an address), the siteaccess and the language; "Open in a new window"
  opens the same preview on its own.
- The preview address carries a signed token (HMAC-SHA256 with the installation's key in `var/<site>/exp_code`) that
  names you, the siteaccess, the language and the node and expires after 15 minutes. The view
  `visual/codepreviewrender/<token>` (listed in `PolicyOmitList[]`; the token is the permission) renders the node as
  `content/view/full` does. What the page shows is decided by the visitor's own permissions; the token only brings
  your drafts.
- For that request template caching and compiling, the content view cache and the cache blocks are off, and your
  drafts are written to a folder of their own (`var/<site>/cache/exp_code/preview/<user>`): nothing of the preview can
  reach the site's caches.
- **Widths**: full, desktop (1280), tablet (768) and phone (375, in a frame). **Color mode**: as the site, light or
  dark (for designs that follow `data-a4-theme` / `data-theme`).
- **Live reload**: every draft save reloads the preview.
- **Inspect**: click an element of the preview and the template it comes from opens (the preview carries the
  template system's `START: including template` comments). Inspect needs the siteaccess on the host of the
  administration (URI matching); on another host the preview still works without it.

### Compare with the overridden template

For an override template, "Compare with the overridden template" opens the base template (left) beside it (right)
for the siteaccess of the status bar. When the base changed since the override was made (the override's first commit,
else its file time), the commits and the diff of the base since then are listed.

### Images and fonts

Images and fonts open in a viewer tab: type, size, dimensions, the image itself or a font sample, and the templates
and stylesheets that name the file. An SVG opens as text; "Show the SVG as an image" shows it (scripts removed).
Images of content are edited with the image editor of the content edit form (expimageeditor); design images are
replaced as files.

### The token panel

"Tokens" in the activity bar lists the colour tokens of a design stylesheet (default
`design/admin4/stylesheets/components.css`) with their light and dark values, a colour picker for each literal value,
and the contrast of the text tokens with `--a4-surface` (AA 4.5:1, AAA 7:1). A changed colour opens the stylesheet,
changes that line and keeps it as a draft, so it can be previewed, compared and published like any other change.

## Source control, changesets and history

### Source Control

"Source Control" in the activity bar (Ctrl+Shift+G, the `git` policy) lists the git repositories of the workspace:
the installation and every active extension that is a clone of its own (also through a symbolic link). For a
repository it shows the changes of the working tree (`git status`); a click opens the file beside its last commit;
the selected files are committed with a house prefix, a message and an author (the signed-in user or the
installation identity). Nothing is ever pushed.

- **Blame** (Ctrl+Alt+B): the commit, author, date and subject after every line, with the full text on hover.
- **Timeline** (in the Outline view): the commits of the file, the backups made before each publish and the
  publishes and changesets it was part of. A commit or backup opens beside the file ("Compare"), a backup can become
  your draft again ("Restore"), a publish can be reverted.

### Named changesets

In the Drafts view every draft can be put into a named changeset (type a name or pick one). "Publish the changeset"
publishes all its drafts **all or nothing**: every file is checked first (its base, write access, masked values, the
lint gate); then each is backed up and written, and if one write fails the files already written are put back. One
commit per repository, one cache clear for all, one journal entry (`var/<site>/exp_code/journal`).

"Recent publishes" lists single publishes and changesets; **Revert** puts every file back to its backup (a file the
publish created is removed again) in one step, with its own commit. A file changed after the publish stops the revert
until "Revert anyway".

**Deleted files**: files that have a backup but are gone now can be restored as a draft.

### Search and replace across files

"Search" (Ctrl+Shift+F) searches the designs, settings and extensions (or, with "The whole installation", everything
except `vendor/`, `var/` and `.git`): case, whole word, regular expression, files to include and exclude (`*.tpl`,
`design/**`). Plain text is found through GNU grep and read in PHP; a regular expression is searched in PHP. Secret
values never appear in a result. **Replace all (as drafts)** writes nothing: each file with a match gets a draft,
grouped in a changeset, to be compared, previewed and published like any change. A masked secret is never replaced.

### Caches and deployment

A publish clears what the files affect, once for all files of a changeset: templates the template, template-block and
content caches; INI files the INI caches, the override cache and the templates; stylesheets and scripts the packer and
the template blocks; translations the translation cache. A new PHP file in a `classes` folder regenerates the
autoloads. With `code.ini` `DeployAfterPublish=enabled`, a published PHP or INI file runs `DeployCommand` (by default
`exp:velocity deploy --no-fpm --no-velocity`) and its PASS/FAIL lines show in Output. On an installation with the
static cache a published template notes that static pages may be stale.

### Very large files

Above 2 MB a file opens read-only without highlighting; above 20 MB it opens in parts of one megabyte ("Previous
part", "Next part"), read-only.

### Rolling back from the console

```
./console exp:code:rollback --list                          the recent publishes and changesets
./console exp:code:rollback --entry=<id> [--force] [--apply]   revert one (a dry run without --apply)
./console exp:code:rollback --file=<path> --backup=<id> [--apply]   a file back from a backup
```

## Working together and the terminal

### Soft locks

Opening a file for editing takes a soft lock (renewed every four minutes, gone after ten without renewal). Others
opening the file see "Also editing: Anna (10:12)". A lock never blocks anybody: the publish's base check and the
merge decide.

### Merging an outdated draft

When the file changed since your draft was started, the banner and a refused publish offer **Merge**: the text your
draft started from (kept, with secrets masked, when the draft was started), your draft and the file as it is now
are merged line by line (git merge-file). Without conflict the draft is up to date at once; a conflict stays in the
text between `<<<<<<< draft`, `||||||| base`, `=======` and `>>>>>>> published`, is listed in Problems, and blocks a
publish until it is resolved.

### Co-editing

With a WebSocket (`code.ini [CodeSettings] WebSocketUrl`, served by `./console exp:code:ws` behind the web server's
proxy), **Co-edit** (command palette, or the button beside "Also editing") joins the file's room: what one types
appears for the others (Yjs), with their cursors and names; the status bar counts who is editing. Each user's
changes still become their own draft and their own publish. Files with secrets are never co-edited. Without the
WebSocket the soft locks remain.

### The terminal

Off by default. With `[ShellSettings] Shell=enabled`, the WebSocket, the `visual/shell` policy and the
Administrator role, **Terminal** (Ctrl+`) opens a shell in the bottom panel as the web site's user (never root) in
the installation folder, after "Verify it's you". It closes after `ShellIdleTimeout` seconds without input, after
`ShellMaxSeconds`, and when the web session ends. Every session is recorded: the audit has its start and end, and
`var/<site>/exp_code/shell/<session>.log` (0600) every line typed, with passwords and tokens redacted. Read
[the security review](security-review.md) before switching it on. Windows hosts have no terminal in this release.

### The WebSocket server

```
runuser -u <site user> -- ./console exp:code:ws --listen=127.0.0.1:18791
```

As a systemd service of the site's user, behind the web server (`wss://` path to `127.0.0.1:18791`), with
`WebSocketUrl=wss://admin.example.com/exp-code-ws` in code.ini. It refuses to run as root.

## Forges and code-server

### Pull requests and issues

"Pull requests and issues" in the activity bar (the `git` policy) works with the forge of each repository of the
workspace: GitHub, GitLab (merge requests) and Gitea or Forgejo, behind one interface. A forge is configured in
`code.ini [ForgeSettings] Forges[]` (`id;type;API address;web host;secret name`); the token is a secret of the
kernel's secret store (Setup > Secrets), never a setting, and never appears in a message. A repository belongs to
the forge whose host its remote `origin` names.

- **Pull requests**: the open ones; one opens with its branch, description, the files changed (each with its diff)
  and the comments and review comments; a comment can be added.
- **Reviews**: "Approve", "Request changes" and "Comment" on an open pull request submit a review with the text of
  the comment field (GitHub and Gitea reviews; on GitLab "Approve" is an approval and the others a note).
- **Issues**: the open ones, opened on the forge.
- **Propose**: a published changeset becomes a pull request: a branch at the changeset's commit is pushed to
  `PushRemote` and a pull (merge) request opened against `BaseBranch`. Pushing is off by default
  (`AllowPush=disabled`) and asks "Verify it's you".

### code-server

For administrators who want the full editor of Visual Studio Code's open-source core in the browser:

```
./console exp:code:install code-server --apply      pinned 4.145.0, SHA-256 checked, into var/lib/code-server
./console exp:code:install phpactor --apply         pinned 2026.10.07.0 (the PHP language features of the workbench)
runuser -u <site user> -- ./console exp:code:server  code-server on 127.0.0.1, behind its single sign-on proxy
```

With `[CodeServerSettings] CodeServer=enabled` and `ProxyUrl` (the proxy as the browser reaches it, through the web
server), "Open in code-server" (command palette) opens it in a new window. code-server itself has no password and
listens on 127.0.0.1 only; the proxy lets a browser in only with a one-time ticket the workbench issues (to an
administrator with the shell policy, after "Verify it's you", bound to the session cookie), then with its own cookie
(`exp_code_cs`, HttpOnly, SameSite=Strict, Secure by default, `SessionSeconds` long). code-server has the same power
as the terminal: it runs as the web site's user, never root.

## Overrides both ways

- **From a file to its rules**: for a design file the Overrides view lists where it stands: the base template of a
  source (for example `/node/view/full.tpl`) or the file of an override rule, with the whole chain of that source in
  the order the rules are tried, and their conditions.
- **From a page to its file**: type an address, a URL alias or a node id in "Go to the template of a page" (also
  Ctrl+Alt+G); the node's keys are matched against the rules of `/node/view/full.tpl` and the winning file opens.
- The siteaccess chooser in the status bar sets which siteaccess's rules are read.

## Policies and the Designer role

| Policy | Allows | Limitation |
|---|---|---|
| `visual/read` | The workbench, opening files, the override chains | Scope: design files or the whole installation |
| `visual/edit` | Drafts | Scope |
| `visual/publish` | Publishing | Scope |
| `visual/git` | Choosing the commit message and author | |
| `visual/secrets` | Opening secret files and revealing secret values | |
| `visual/shell` | The terminal and code-server, when `[ShellSettings] Shell=enabled` | |

Administrators (`*/*`) have everything. The **Designer** role (`./console exp:addcodepolicies --apply`) has read,
edit and publish limited to design files: templates, override templates, stylesheets, scripts, images and fonts of
the designs of the kernel and of extensions (`code.ini [DesignScope] Patterns[]`). Editors get nothing.
The classic kernel views of `visual` (toolbars, menus, override pages) still need `visual/*`.

## Secrets

Files listed in `[SecretSettings] SecretFiles[]` (`settings/override`, siteaccess settings, `config.php`, `.env`)
need the `secrets` policy and a fresh "Verify it's you", and every opening is recorded to the audit
(`system.code.secret.read`). In any INI, PHP, YAML or environment file the value of a setting, `define()` or array key
whose name matches `SecretKeyPattern` (passwords, tokens, keys, salts) reaches the browser masked as `••••••••` -
in the editor, the drafts and the compare. A publish puts the real values back for every value still masked, so a
masked file can be edited safely; a value typed over the mask replaces it. "Reveal the value on this line" shows one
value at a time (secrets policy, fresh confirmation, audit `system.code.secret.reveal`).

## Settings and keyboard shortcuts

`settings.json` and `keybindings.json` open as editors (gear in the activity bar, Ctrl+, and Ctrl+K Ctrl+S) and are
stored per user when saved with Ctrl+S. Comments and trailing commas are allowed. Installation defaults come from
`code.ini` (`DefaultTheme`, `DefaultFontSize`, `DefaultTabSize`, `DefaultWordWrap`, `DefaultMinimap`).

| Setting | Values |
|---|---|
| `workbench.colorTheme` | `auto` (follows the admin's light or dark mode), `light`, `dark`, `hc`, `hc-light` |
| `editor.fontSize`, `editor.tabSize`, `editor.insertSpaces` | numbers, true/false |
| `editor.wordWrap` | `on`, `off` |
| `editor.minimap.enabled` | true/false |
| `files.autoSaveDraft` | `afterDelay`, `off` |
| `workbench.editor` | `auto` (CodeMirror 6 on touch screens narrower than 1100 px, else Monaco), `monaco`, `codemirror` |
| `workbench.contrast` | `""` or `aaa` (the high-contrast mode, see Accessibility) |

Default keys: Ctrl+Shift+P or F1 command palette, Ctrl+P go to file, Ctrl+S save draft, Ctrl+Alt+P publish,
Ctrl+W close, Ctrl+B side bar, Ctrl+J panel, Ctrl+K Z focus mode, Ctrl+Alt+G go to the template of a page,
Ctrl+Shift+E explorer, Ctrl+Alt+O outline, Shift+Alt+F format, Ctrl+Alt+N new override, F12 go to definition. In `keybindings.json`, `{ "key": "ctrl+alt+s", "command": "code.publish" }` adds a key and
`{ "key": "ctrl+w", "command": "-workbench.closeEditor" }` removes one.

## The AI assistant

An optional side bar view that asks Exponential Intelligence (the extension `expai`) about code. It is **off**
unless `code.ini [AiSettings] Ai=enabled` and `expai` is active and switched on; then a sparkle button appears in the
activity bar.

- Nothing is sent when the view opens. A question is sent only on "Ask".
- The selection or the open file goes with it only when its box is ticked. What is sent is what the editor holds,
  with secret values masked again on the server; files listed as secret files are never sent (403).
- The answer is shown; "Insert" puts its first code block (or the whole answer) at the cursor, only on request.
- Every question is recorded to the audit (`system.code.ai.ask`, with the size of what was sent, not its text).
  Which provider answers, and where it runs, is `expai`'s configuration.

## Touch screens

On phones and tablets (a coarse pointer and a window narrower than 1100 px), or with
`"workbench.editor": "codemirror"`, the editor is CodeMirror 6 instead of Monaco: native text selection, the
on-screen keyboard and pinch zoom work, highlighting covers templates (as HTML), CSS, JavaScript, PHP, JSON and XML.
Drafts, publishing, the explorer, search and source control are the same; the language services of Monaco
(completion, hover, go to definition) are not available there.

## Extending the workbench

Other extensions add commands (with keys), languages, snippets, side bar panels and file actions through their own
`code.ini` and a script that calls `window.ExpCode.register()`; see [extending.md](extending.md).

## Performance

Budgets, checked by the browser test of the release on the sandbox (median of five): the workbench interactive
within **1.5 s** of navigation with a warm cache, a file open (request to the first frame drawn with the file)
within **200 ms**. Measured 2026-11-29 on the shared test host under load: 941 ms and 176 ms. A file's override rules
are fetched only when the Overrides view shows them, and the editor lays itself out only when its size changes.
The figures are in `window.ExpCodePerf` (`interactive`, `opens`, `server`) of every workbench page.

## Console

| Command | What it does |
|---|---|
| `./console exp:code:status` | The drafts table, the editor assets, git, the roots, the Designer role |
| `./console exp:addcodepolicies [--apply] [--role=<name>]` | The Designer role (dry run unless `--apply`) |
| `./console exp:upgrade --apply` | Creates `exp_code_draft` (step `6.0.15-exp-code-draft-table`) |
| `./console exp:code:rollback ...` | Lists, reverts and restores publishes (see above) |

## Accessibility

The workbench is checked with axe-core (WCAG 2.2 A and AA) in light and dark mode at 1440 px and at 960 px with 200 %
zoom. Everything is reachable by keyboard; the explorer is a tree with arrow keys, dialogs keep the focus and close
with Esc, status messages are announced through a live region. "High contrast (AAA)" in the command palette (or
`"workbench.contrast": "aaa"`) raises the workbench to the contrast of WCAG level AAA and switches Monaco to its
high-contrast theme. The full statement, with what is and is not met, is [accessibility.md](accessibility.md).

## Third-party software

Monaco Editor (MIT), codicons (CC-BY-4.0 icons, MIT code), xterm.js and its fit add-on (MIT), Yjs, y-websocket and
y-monaco (MIT) and CodeMirror 6 (MIT), pinned and checksummed in `exponential_editor_assets` (`build/fetch.sh`,
`MANIFEST.sha256`, `THIRD_PARTY_LICENSES.txt`). Installed on request only: Phpactor (MIT) and code-server (MIT), pinned
with SHA-256 sums in `expCodeInstaller`.
