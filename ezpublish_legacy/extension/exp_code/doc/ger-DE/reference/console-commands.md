# Exponential Code: Konsolenbefehle

*Aus den Quellen erzeugt von `build/reference-docs.py`; nicht von Hand bearbeiten.*

Aus der Installation als Benutzer der Website ausführen (`runuser -u <Website-Benutzer> -- ./console ...`).
Jeder Befehl ist auch als `ext:exp_code:<Dateiname>` erreichbar. Befehle, die etwas ändern, sind ohne
`--apply` Probeläufe. Die Optionen sind die Hilfetexte der Befehle (englisch).

## `exp:addcodepolicies`

Die Rolle Designer von Exponential Code: visual/read, edit und publish, begrenzt auf Design-Dateien (Probelauf ohne --apply).

```
./console exp:addcodepolicies [--apply] [--role=Designer]   (or ext:exp_code:addcodepolicies)
```

| Option | |
|---|---|
| `--apply` | create the role and add the policies |
| `--role` | the role name (default Designer) |

Quelle: `bin/php/addcodepolicies.php`

## `exp:code:install`

Installiert ein optionales Werkzeug (phpactor, code-server): feste Version, SHA-256 geprüft, nach var/lib/<Werkzeug>/<Version>; Probelauf ohne --apply.

```
./console exp:code:install                       the tools and what is installed
./console exp:code:install <tool> [--from=<file>] [--apply]
```

| Option | |
|---|---|
| `--from` | a local file of the same release |
| `--apply` | install |

Quelle: `bin/php/codeinstall.php`

## `exp:code:rollback`

Listet die Veröffentlichungen, nimmt eine zurück (eine Datei oder ein benanntes Changeset) oder holt eine Datei aus einer Sicherung; Probelauf ohne --apply.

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

Quelle: `bin/php/coderollback.php`

## `exp:code:server`

Startet code-server und seinen Single-Sign-on-Proxy: code-server auf 127.0.0.1 ohne eigenes Passwort, nur über den Proxy erreichbar. Nie als root.

```
./console exp:code:server [--listen=127.0.0.1:18792] [--upstream=127.0.0.1:18793] [--seconds=N]
```

| Option | |
|---|---|
| `--listen` | the proxy (default 127.0.0.1:18792) |
| `--upstream` | code-server (default 127.0.0.1:18793) |
| `--seconds` | stop after N seconds (tests) |

Quelle: `bin/php/codeserver.php`

## `exp:code:status`

Der Zustand von Exponential Code: Entwurfstabelle, Entwürfe, Editor-Bibliotheken, git, Wurzeln (nur lesend).

```
./console exp:code:status   (or ext:exp_code:codestatus)
```

Quelle: `bin/php/codestatus.php`

## `exp:code:ws`

Der WebSocket-Server von Exponential Code (gemeinsames Bearbeiten und, wenn eingeschaltet, das Terminal). Als Benutzer der Website, nie als root.

```
./console exp:code:ws [--listen=127.0.0.1:18791] [--seconds=N]
```

| Option | |
|---|---|
| `--listen` | host:port (default 127.0.0.1:18791) |
| `--seconds` | stop after N seconds (tests) |

Quelle: `bin/php/codews.php`
