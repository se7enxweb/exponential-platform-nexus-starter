# bin/php/appstore.php

Run from the installation root, as the site's user (add `--allow-root-user` as root).

| Command | Does |
|---|---|
| `refresh [--quiet]` | asks every source again: catalogue, the newest release of every installed app, the featured and installed apps' pages and release notes (the timer runs it) |
| `search <words>` | a search in the first source |
| `show <vendor/name>` | one app |
| `library [--json]` | what the site has installed |
| `updates [--json]` | installed versions against the newest releases |
| `nodes` | the nodes an install runs on |
| `install <vendor/name> [<version>] [--method=composer\|git] [--repository=] [--extension=] [--key=<secret>] [--local-changes=refuse\|stash]` | installs on every node (the newest release when no version is given) |
| `update <vendor/name> [<version>] [same options]` | updates on every node |
| `remove <vendor/name\|extension:<dir>>` | removes an app on every node (refused when something needs it) |
| `rollback <run>` | rolls a run back on every node |
| `runs [--json]`, `log <run>` | the history |
| `run <run>` | runs a queued run by hand |
| `snapshot` | the cache into `share/snapshot/`, the offline data of static mode |
| `apply <spec>` | the step of a run on one node; started by the run, not typed |

Related: `extension/ezupdate/bin/php/ezupdate.php snapshot|snapshots|rollback|local-changes` and
`extension/git_manager/bin/php/workingcopy.php status|tags|clone|update|rollback|stash|records`.
