# Explorer

![The Explorer view with the workspace roots and an open template](../../images/view-explorer-light.webp)

![The Explorer view with the workspace roots and an open template, in the dark mode](../../images/view-explorer-dark.webp)

Opens with the files icon of the activity bar, Ctrl+Shift+E. Needs `visual/read`.

- The **workspace roots** of `code.ini [CodeSettings] Roots[]` (kernel designs, settings, the installation) and one
  root per active extension with a design folder.
- The **filter** above the tree: the whole workspace, design files only, or files with a draft.
- `vendor/`, `var/`, `.git` and `node_modules` never appear; nor do paths outside the user's scope (a Designer sees
  design files only).
- **Keyboard**: arrow keys move and open folders, Home and End jump, Enter opens a file.
- **Open editors** above the tree lists the tabs; a dot marks unsaved changes, "D" a draft.
- Ctrl+P (Go to file) finds a file by name from anywhere.

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
