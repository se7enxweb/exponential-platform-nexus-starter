# Exponential Code: policies

*Generated from the sources by `build/reference-docs.py`; do not edit by hand.*

The policy functions of the module `visual` that Exponential Code adds (Roles and policies, module
"visual"). The classic kernel views of `visual` (toolbars, menus, the override pages) keep needing
`visual/*`. Administrators (`*/*`) have everything; `./console exp:addcodepolicies --apply` creates the
Designer role (read, edit and publish with the limitation "Design files").

| Function | Allows | Limitation |
|---|---|---|
| `visual/read` | See files and their override rules | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/edit` | Keep drafts of files | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/publish` | Publish drafts to the files (with a backup and a git commit) | Scope: Design files (`design`), Whole installation (`all`) |
| `visual/git` | Choose the commit message and author, the Source Control view, the forge panel (pull requests, reviews, proposals) |  |
| `visual/shell` | The terminal and code-server (only with code.ini [ShellSettings] Shell=enabled; administrators only) |  |
| `visual/secrets` | Open secret files and reveal secret values |  |

## Views

| View | Needs |
|---|---|
| `visual/code` | `visual/read` |
| `visual/templatelist` | `visual/read` |
| `visual/templateedit` | `visual/read` |
| `visual/codeapi` | `visual/read` |
| `visual/codereauth` | `visual/read` |
| `visual/codepreviewrender` | a signed, short-lived token (no policy) |
