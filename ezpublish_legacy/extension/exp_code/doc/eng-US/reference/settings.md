# Exponential Code: settings (code.ini)

*Generated from the sources by `build/reference-docs.py`; do not edit by hand.*

The settings of `extension/exp_code/settings/code.ini.append.php` with their defaults. Change them in
`settings/override/code.ini.append.php` (or a siteaccess), never in the extension. Lists marked "list"
add to the defaults; start them with an empty `Name[]` line to replace them.

## [CodeSettings]

| Setting | Default | What it does |
|---|---|---|
| `Roots` (list) | `design;Kernel designs;design`<br>`settings;Settings;settings`<br>`installation;Installation;.` | The folders the explorer shows as workspace roots: id;label;path (relative to the installation). A root whose path is missing is left out. Extensions with a design folder are added as roots of their own: ExtensionRoots=active (the active extensions), all (every extension folder) or disabled. |
| `ExtensionRoots` | `active` | See above. |
| `ExcludedPaths` (list) | `vendor`<br>`var`<br>`node_modules` | Never shown, opened or written, under any root (first path segment or any segment, see the guide) |
| `ExcludedSegments` (list) | `.git`<br>`.svn` | See above. |
| `LargeFileSize` | `2097152` | Files above this size (bytes) open read-only without highlighting; above HugeFileSize they do not open |
| `HugeFileSize` | `20971520` | See above. |
| `BackupDirectory` | `code/backup` | Where publish keeps the previous version of a file, below var/<site>/ (one folder per publish) |
| `GitCommit` | `enabled` | A git commit in the file's own repository after a publish: enabled \| disabled |
| `GitAuthor` | `user` | The author when the user does not choose one: user (the signed-in user) \| installation (GitAuthorName/Email) |
| `GitAuthorName` | `Exponential Code` | See above. |
| `GitAuthorEmail` | `code@localhost` | See above. |
| `CommitPrefixes` (list) | `Updated:`<br>`Added:`<br>`Removed:`<br>`Renamed:` | The first word of a commit message (the house prefixes) |
| `DeployAfterPublish` | `disabled` | After a published PHP or INI file: run DeployCommand (no shell; "php" is this installation's PHP command line), its PASS/FAIL lines shown in Output: enabled \| disabled. A new PHP file in a classes folder always regenerates the autoloads. |
| `DeployCommand` (list) | `php`<br>`bin/php/console`<br>`exp:velocity`<br>`deploy`<br>`--no-fpm`<br>`--no-velocity` | See above. |
| `PublishReauth` | `enabled` | A publish asks "Verify it's you" first (the reauth group named here): enabled \| disabled |
| `ReauthGroup` | `system` | See above. |
| `DefaultTheme` | `auto` | The installation defaults of the per-user settings.json (the user's own values win) |
| `DefaultFontSize` | `13` | See above. |
| `DefaultTabSize` | `4` | See above. |
| `DefaultWordWrap` | `off` | See above. |
| `DefaultMinimap` | `enabled` | See above. |
| `WebSocketUrl` | `` | The WebSocket of co-editing and the terminal: the address the browser connects to (ws:// or wss://), served by Velocity or by ./console exp:code:ws behind the web server's proxy. Empty: no co-editing (soft locks only). |

## [ShellSettings]

| Setting | Default | What it does |
|---|---|---|
| `Shell` | `disabled` | The terminal of the workbench (a full shell as the web site's user, never root): enabled \| disabled. It needs the WebSocket above, the policy visual/shell, the Administrator role and "Verify it's you"; every session is recorded (var/<site>/exp_code/shell, 0600) and its start and end are audited. Read the security review first: extension/exp_code/doc/eng-US/security-review.md |
| `ShellCommand` | `/bin/bash` | See above. |
| `ShellIdleTimeout` | `900` | Seconds without input before a terminal is closed, and its longest life |
| `ShellMaxSeconds` | `14400` | See above. |
| `ShellSessionsPerUser` | `2` | See above. |
| `ShellSessionsTotal` | `8` | See above. |

## [ForgeSettings]

| Setting | Default | What it does |
|---|---|---|
| `Forges` (list) | (empty list) | The forges of the repositories: id;type (github\|gitlab\|gitea);API address;web host of the remotes;the name of the secret (Setup > Secrets) that holds the access token. A repository belongs to the forge whose host its remote names. |
| `AllowPush` | `disabled` | Forges[]=github;github;https://api.github.com;github.com;code.forge.github Forges[]=gitlab;gitlab;https://gitlab.com/api/v4;gitlab.com;code.forge.gitlab Forges[]=gitea;gitea;https://gitea.example.com/api/v1;gitea.example.com;code.forge.gitea Proposing a published changeset pushes a branch to PushRemote and opens a pull request against BaseBranch: enabled \| disabled |
| `PushRemote` | `origin` | See above. |
| `BaseBranch` | `main` | See above. |

## [CodeServerSettings]

| Setting | Default | What it does |
|---|---|---|
| `CodeServer` | `disabled` | code-server (./console exp:code:install code-server, ./console exp:code:server) behind the single sign-on proxy: enabled \| disabled. ProxyUrl: the proxy's address as the browser reaches it. SessionSeconds: a sign-in's life. |
| `ProxyUrl` | `` | See above. |
| `SessionSeconds` | `28800` | See above. |
| `SecureCookie` | `enabled` | See above. |

## [InstallSettings]

| Setting | Default | What it does |
|---|---|---|
| `PhpactorPath` | `` | Written by ./console exp:code:install |
| `CodeServerPath` | `` | See above. |

## [ContributionSettings]

| Setting | Default | What it does |
|---|---|---|

## [AiSettings]

| Setting | Default | What it does |
|---|---|---|
| `Ai` | `disabled` | The AI panel through expai (Exponential Intelligence): enabled \| disabled. Nothing is sent unless the user asks; the selection or file only when ticked; files with secrets never. |

## [SecretSettings]

| Setting | Default | What it does |
|---|---|---|
| `SecretFiles` (list) | `#^settings/override/#`<br>`#^settings/siteaccess/[^/]+/[^/]+\.ini\.append\.php$#`<br>`#^config(\.cluster)?\.php$#`<br>`#^\.env(\..+)?$#`<br>`#^extension/[^/]+/settings/override/#` | Files whose secret values are masked: open read-only and masked without the secrets policy; with it, after "Verify it's you", unmasked. Regular expressions on the path relative to the installation. |
| `SecretKeyPattern` | `(pass(word\|wd)?\|secret\|token\|api_?key\|private_?key\|client_?secret\|salt\|dsn\|credential)` | A setting, define() or environment variable whose name matches this pattern holds a secret (case-insensitive) |

## [DesignScope]

| Setting | Default | What it does |
|---|---|---|
| `Patterns` (list) | `#^design/[^/]+/(templates\|override/templates\|stylesheets\|javascript\|images\|fonts)/#`<br>`#^extension/[^/]+/design/[^/]+/(templates\|override/templates\|stylesheets\|javascript\|images\|fonts)/#` | What the limitation Scope=design of the policies allows: paths matching one of these patterns (regular expressions on the path relative to the installation) |
