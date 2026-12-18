<?php /* #?ini charset="utf-8"?

# Exponential Code: the code and template workbench at visual/code, visual/templatelist and visual/templateedit.
# Guide: extension/exp_code/doc/eng-US/exponential-code.md

[CodeSettings]
# The folders the explorer shows as workspace roots: id;label;path (relative to the installation). A root whose path
# is missing is left out. Extensions with a design folder are added as roots of their own:
# ExtensionRoots=active (the active extensions), all (every extension folder) or disabled.
Roots[]
Roots[]=design;Kernel designs;design
Roots[]=settings;Settings;settings
Roots[]=installation;Installation;.
ExtensionRoots=active

# Never shown, opened or written, under any root (first path segment or any segment, see the guide)
ExcludedPaths[]
ExcludedPaths[]=vendor
ExcludedPaths[]=var
ExcludedPaths[]=node_modules
ExcludedSegments[]
ExcludedSegments[]=.git
ExcludedSegments[]=.svn

# Files above this size (bytes) open read-only without highlighting; above HugeFileSize they do not open
LargeFileSize=2097152
HugeFileSize=20971520

# Where publish keeps the previous version of a file, below var/<site>/ (one folder per publish)
BackupDirectory=code/backup

# A git commit in the file's own repository after a publish: enabled | disabled
GitCommit=enabled
# The author when the user does not choose one: user (the signed-in user) | installation (GitAuthorName/Email)
GitAuthor=user
GitAuthorName=Exponential Code
GitAuthorEmail=code@localhost
# The first word of a commit message (the house prefixes)
CommitPrefixes[]
CommitPrefixes[]=Updated:
CommitPrefixes[]=Added:
CommitPrefixes[]=Removed:
CommitPrefixes[]=Renamed:

# After a published PHP or INI file: run DeployCommand (no shell; "php" is this installation's PHP command line),
# its PASS/FAIL lines shown in Output: enabled | disabled. A new PHP file in a classes folder always regenerates
# the autoloads.
DeployAfterPublish=disabled
DeployCommand[]
DeployCommand[]=php
DeployCommand[]=bin/php/console
DeployCommand[]=exp:velocity
DeployCommand[]=deploy
DeployCommand[]=--no-fpm
DeployCommand[]=--no-velocity

# A publish asks "Verify it's you" first (the reauth group named here): enabled | disabled
PublishReauth=enabled
ReauthGroup=system

# The installation defaults of the per-user settings.json (the user's own values win)
DefaultTheme=auto
DefaultFontSize=13
DefaultTabSize=4
DefaultWordWrap=off
DefaultMinimap=enabled

# enabled: Exponential Code only reads. Files are shown and searched, never saved, published, committed, reverted or
# restored; secret files stay closed; the terminal and code-server are off, whatever the policies and [ShellSettings]
# say. The kernel's demo mode (EXP_DEMO_MODE) makes it read-only as well, without this setting.
ReadOnly=disabled

# The WebSocket of co-editing and the terminal: the address the browser connects to (ws:// or wss://), served by
# Velocity or by ./console exp:code:ws behind the web server's proxy. Empty: no co-editing (soft locks only).
WebSocketUrl=

[ShellSettings]
# The terminal of the workbench (a full shell as the web site's user, never root): enabled | disabled. It needs the
# WebSocket above, the policy visual/shell, the Administrator role and "Verify it's you"; every session is recorded
# (var/<site>/exp_code/shell, 0600) and its start and end are audited. Read the security review first:
# extension/exp_code/doc/eng-US/security-review.md
Shell=disabled
ShellCommand=/bin/bash
# Seconds without input before a terminal is closed, and its longest life
ShellIdleTimeout=900
ShellMaxSeconds=14400
ShellSessionsPerUser=2
ShellSessionsTotal=8

[ForgeSettings]
# The forges of the repositories: id;type (github|gitlab|gitea);API address;web host of the remotes;the name of the
# secret (Setup > Secrets) that holds the access token. A repository belongs to the forge whose host its remote names.
Forges[]
#Forges[]=github;github;https://api.github.com;github.com;code.forge.github
#Forges[]=gitlab;gitlab;https://gitlab.com/api/v4;gitlab.com;code.forge.gitlab
#Forges[]=gitea;gitea;https://gitea.example.com/api/v1;gitea.example.com;code.forge.gitea
# Proposing a published changeset pushes a branch to PushRemote and opens a pull request against BaseBranch:
# enabled | disabled
AllowPush=disabled
PushRemote=origin
BaseBranch=main

[CodeServerSettings]
# code-server (./console exp:code:install code-server, ./console exp:code:server) behind the single sign-on proxy:
# enabled | disabled. ProxyUrl: the proxy's address as the browser reaches it. SessionSeconds: a sign-in's life.
CodeServer=disabled
ProxyUrl=
SessionSeconds=28800
SecureCookie=enabled

[InstallSettings]
# Written by ./console exp:code:install
PhpactorPath=
CodeServerPath=

[ContributionSettings]
# Contributions of other extensions (their own code.ini.append.php): scripts that call window.ExpCode.register()
# (commands, languages, snippets, panels, file actions) and JSON snippet files. See doc/eng-US/extending.md.
# The lists are not emptied here, so the order in which extensions load does not matter:
#Scripts[]=extension/<ext>/design/standard/javascript/<ext>/code.js
#SnippetFiles[]=extension/<ext>/settings/code-snippets.json

[AiSettings]
# The AI panel through expai (Exponential Intelligence): enabled | disabled. Nothing is sent unless the user asks;
# the selection or file only when ticked; files with secrets never.
Ai=disabled

[SecretSettings]
# Files whose secret values are masked: open read-only and masked without the secrets policy; with it, after
# "Verify it's you", unmasked. Regular expressions on the path relative to the installation.
SecretFiles[]
SecretFiles[]=#^settings/override/#
SecretFiles[]=#^settings/siteaccess/[^/]+/[^/]+\.ini\.append\.php$#
SecretFiles[]=#^config(\.cluster)?\.php$#
SecretFiles[]=#^\.env(\..+)?$#
SecretFiles[]=#^extension/[^/]+/settings/override/#
# A setting, define() or environment variable whose name matches this pattern holds a secret (case-insensitive)
SecretKeyPattern=(pass(word|wd)?|secret|token|api_?key|private_?key|client_?secret|salt|dsn|credential)

[DesignScope]
# What the limitation Scope=design of the policies allows: paths matching one of these patterns
# (regular expressions on the path relative to the installation)
Patterns[]
Patterns[]=#^design/[^/]+/(templates|override/templates|stylesheets|javascript|images|fonts)/#
Patterns[]=#^extension/[^/]+/design/[^/]+/(templates|override/templates|stylesheets|javascript|images|fonts)/#

*/ ?>
