# The panel: Problems, Output, Logs, Terminal

![The panel below the editor with the Problems tab](../../images/panel-light.webp)

![The panel below the editor with the Problems tab, in the dark mode](../../images/panel-dark.webp)

Ctrl+J shows or hides it.

- **Problems**: errors and warnings of the open file (template checks, `php -l`, INI, JSON, translation files, the
  admin design rules, runtime errors from the logs), with markers in the editor; errors stop a publish.
- **Output**: every step of a publish, a deploy, a search, a contribution; newest last.
- **Logs** (command "Logs"): the newest log lines that name a file and a line; a click opens the file there.
- **Terminal** (Ctrl+\`): a shell as the web site's user, only when `[ShellSettings] Shell=enabled`, for
  administrators with `visual/shell`, after "Verify it's you". Every input line is recorded, passwords redacted.

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
