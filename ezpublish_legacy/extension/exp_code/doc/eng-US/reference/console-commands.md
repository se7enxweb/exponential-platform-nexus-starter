# Exponential Code: console commands

*Generated from the sources by `build/reference-docs.py`; do not edit by hand.*

Run from the installation as the web site's user (`runuser -u <site user> -- ./console ...`). Each command
is also reachable as `ext:exp_code:<file name>`. Commands that change something are dry runs without
`--apply`.

## `exp:addcodepolicies`

The Designer role of Exponential Code: visual/read, edit and publish limited to design files (dry run unless --apply)

```
./console exp:addcodepolicies [--apply] [--role=Designer]   (or ext:exp_code:addcodepolicies)
```

| Option | |
|---|---|
| `--apply` | create the role and add the policies |
| `--role` | the role name (default Designer) |

Source: `bin/php/addcodepolicies.php`

## `exp:code:install`

Installs an optional tool of Exponential Code (phpactor, code-server): pinned version, SHA-256 checked, into var/lib/<tool>/<version>; a dry run unless --apply

```
./console exp:code:install                       the tools and what is installed
./console exp:code:install <tool> [--from=<file>] [--apply]
```

| Option | |
|---|---|
| `--from` | a local file of the same release |
| `--apply` | install |

Source: `bin/php/codeinstall.php`

## `exp:code:rollback`

Exponential Code: list the publishes, revert one (a single file or a named changeset), or put a file back from a backup; a dry run unless --apply

```
./console exp:code:rollback --list
./console exp:code:rollback --entry=<id> [--force] [--apply]
./console exp:code:rollback --file=<path> --backup=<backup folder id> [--apply]
```

| Option | |
|---|---|
| `--list` | the recent publishes |
| `--entry` | revert this publish or changeset |
| `--file` | the file to put back |
| `--backup` | the backup folder (an id from --list) to take it from |
| `--force` | revert files changed after the publish too |
| `--apply` | write |

Source: `bin/php/coderollback.php`

## `exp:code:server`

Runs code-server (installed by exp:code:install code-server) and its single sign-on proxy: code-server on 127.0.0.1 without a password of its own, reachable only through the proxy, which lets in only browsers sent by "Open in code-server" in Exponential Code. Never as root.

```
./console exp:code:server [--listen=127.0.0.1:18792] [--upstream=127.0.0.1:18793] [--seconds=N]
```

| Option | |
|---|---|
| `--listen` | the proxy (default 127.0.0.1:18792) |
| `--upstream` | code-server (default 127.0.0.1:18793) |
| `--seconds` | stop after N seconds (tests) |

Source: `bin/php/codeserver.php`

## `exp:code:status`

The state of Exponential Code: the drafts table, the drafts, the editor assets, git, the roots

```
./console exp:code:status   (or ext:exp_code:codestatus)
```

Source: `bin/php/codestatus.php`

## `exp:code:ws`

The WebSocket server of Exponential Code (co-editing and, when enabled, the terminal) where Velocity's is not used Run it as the web site's own user (a systemd service or a scheduled task), never as root: it refuses root. Put it behind the web server's WebSocket proxy (wss) and set code.ini [CodeSettings] WebSocketUrl.

```
./console exp:code:ws [--listen=127.0.0.1:18791] [--seconds=N]
```

| Option | |
|---|---|
| `--listen` | host:port (default 127.0.0.1:18791) |
| `--seconds` | stop after N seconds (tests) |

Source: `bin/php/codews.php`
