# Exponential Code: security review of collaboration and the terminal (C5)

Review date: 2026-11-29. Scope: everything Exponential Code lets a browser do beyond reading and drafting files,
reviewed before the terminal was allowed to land: the JSON interface (`visual/codeapi`), the draft preview
(`visual/codepreviewrender`), the WebSocket server (`./console exp:code:ws`), co-editing, the terminal, the soft
locks and the 3-way merge. Every finding below was fixed in the same package unless it says "accepted"; each fix is
covered by a unit test or a browser check named in the last column.

The terminal ships **off** (`code.ini [ShellSettings] Shell=disabled`). Switching it on gives administrators a shell
as the web site's user: anything that user can read or change, they can. That is the feature, not a flaw, and it is
why it is off by default, limited to administrators and recorded.

## Threat model

| Actor | Wants | Path |
|---|---|---|
| A page of another site the administrator visits | Act as the administrator (CSRF) | Cross-site requests to `visual/codeapi` or a WebSocket to `exp:code:ws` |
| A signed-in user without the right policy (an editor, a designer) | Files, secrets or a shell beyond their role | The JSON interface, tickets, co-editing rooms |
| Someone holding a leaked address (logs, referrer, shoulder) | Drafts, a terminal | A preview address, a WebSocket address with its ticket |
| A stolen or forgotten session | A lasting shell | An open terminal after sign-out |
| A client on the network | Exhaust the server | Slow or endless handshakes, huge frames, a terminal that never ends |
| Anyone reading the logs later | Secrets typed in a terminal | Transcripts, the audit, the server log |

## Findings

| # | Area | Finding | Resolution | Covered by |
|---|---|---|---|---|
| 1 | CSRF (JSON interface) | With ezformtoken off, `tokenMatches()` let every POST pass; a page of another site could send a "simple" `text/plain` POST whose body is JSON, without a preflight. | Fixed: the view requires `X-Requested-With: XMLHttpRequest` and `Content-Type: application/json` (both force a CORS preflight, which is never answered) and refuses `Sec-Fetch-Site: cross-site`, in addition to the form token. | collab check: "a request without the workbench headers is refused" |
| 2 | WebSocket authentication | The WebSocket server is a separate process without the web session. | By design: a one-time ticket (32 random bytes, only its SHA-256 stored, 0600, 60 seconds) issued by the JSON interface to a signed-in user with the right policy; consumed on first use. | unit `testTickets`; collab check "a ticket works once" |
| 3 | WebSocket origin (CSWSH) | Browsers send WebSockets cross-site with cookies. | The ticket records the origin of the administration page; the `Origin` header must match exactly. | unit `testTickets`; collab check "another origin is refused" |
| 4 | WebSocket session binding | A ticket leaked from a URL could be used from another browser. | The ticket records the SHA-256 of the session cookie; the connection must carry that cookie. | collab check "without its session cookie is refused" |
| 5 | Terminal after sign-out | An open terminal outlived the web session (sign-out, expiry, a revoked role). | Fixed: a terminal must renew every 10 minutes with a fresh `renew` ticket, which the JSON interface issues only to a session that still has the shell policy and the Administrator role; without it the server closes the terminal ("the web session was not confirmed"). | code review; renewal sent by the workbench every 4 minutes |
| 6 | Re-authentication | A shell is the most sensitive action. | A new terminal always asks "Verify it's you" (also when the reauth group of publishing is off); publishing, secret files and revealing a secret ask it as before. A sign-in counts as a fresh confirmation (kernel rule). | collab check (fresh admin) |
| 7 | Who gets a terminal | The shell policy alone could be granted by mistake. | Needs all of: `Shell=enabled`, the WebSocket configured, `visual/shell` without a limitation, and the role named Administrator. Designers and editors get 403. | collab check "the designer gets no terminal ticket" |
| 8 | Privilege of the shell | A terminal started by a server running as root would be a root shell. | `exp:code:ws` refuses to start as root (also with `--allow-root-user`), and the terminal checks the effective user again before starting a shell. The shell runs as the user the server runs as (the web site's user), in the installation folder, with a clean environment (PATH, HOME, TERM, LANG, size): no variables of the server leak in. | collab check "runs as the site user (alpha), not root", "refuses to run as root" |
| 9 | Injection in the PTY bridge | Text from the browser reaching a command line. | Nothing from the request reaches a command: the shell path comes from code.ini and must be an absolute path without `..` or shell characters; the terminal size is two clamped integers set by the server; browser input is written to the shell's standard input only, from JSON messages of type `input` (64 KB at most); any other message is ignored. No resize text is ever written to the shell. | unit `testShellCommandTakesNothingFromTheRequest` |
| 10 | Slow handshakes (DoS) | The first version read the handshake blocking (5 s per connection), so a few silent connections stalled the server. | Fixed: handshakes are read without blocking, at most 64 at a time, dropped after 5 seconds. | probe `exp_code_probe_ws_slow_handshake.py` (answer in 0.00 s with 10 silent connections; all 10 dropped) |
| 11 | Slow readers and big frames | A client that does not read made writes fail silently or block. | Fixed: per-client write buffers flushed when the socket is writable; more than 4 MB waiting closes the client; frames over 1 MB and unmasked client frames close the connection. | unit `testFramesAndHandshake` |
| 12 | Resource limits | Endless terminals. | Idle timeout (`ShellIdleTimeout`, default 900 s), longest life (`ShellMaxSeconds`, 4 h), sessions per user (2) and in all (8); the shell's process is terminated on close. | code review; settings in code.ini |
| 13 | Audit completeness | Who opened a shell and what was typed. | Audit events `access.code.shell.ticket`, `access.code.shell.start`, `access.code.shell.end` (user, session, reason, seconds) and `system.code.coedit.ticket`; the transcript `var/<site>/exp_code/shell/<session>.log` (0600) has the start (user, system user, shell), every line of input and the end (reason, duration, bytes). The output is not recorded: it would copy whatever secrets a command prints. | collab check "the transcript records the input", "is 0600" |
| 14 | Secrets in the transcript | Passwords typed on a command line. | Redacted before writing: `-pXXX`, `--password=`/`--token`/`--api-key` values, `NAME_PASSWORD=`/`SECRET`/`TOKEN`/`KEY`/`DSN`/`SALT` assignments, credentials in URLs; control characters shown as `^X`. Accepted: text typed into a program (an editor, a password prompt with echo off still sends its keys) cannot be told apart and is recorded as typed. | unit `testTranscriptRedaction`; collab check "redacts the password" |
| 15 | Server log | The server's own log. | It names users, files and reasons, never input, tickets or cookies. | code review |
| 16 | Preview token binding (C3) | A preview address worked in any browser for 15 minutes. | Fixed: the token's HMAC includes the SHA-256 of the User-Agent; it works only in the browser it was made for. Accepted: it is not bound to the session, because the site's siteaccess may use another session cookie; the token only brings the drafts of templates, the page is rendered with the visitor's own permissions. | unit `testPreviewToken` |
| 17 | Co-editing scope | Joining a room is joining a file. | The ticket names the file (not the browser); it is issued only with the edit policy for that file; files with secrets are never co-edited. A peer can only change the shared text: each user's draft is still theirs, and publishing still checks their own policy, the base and the lint gate. | collab check |
| 18 | Preview in the administration's origin | The preview iframe runs the site's scripts in the administration's origin (needed for inspect). | Accepted, as for the kernel's own site preview: the drafts shown are the previewer's own. Use a separate host for the site when that is not wanted; inspect then stops working and the preview remains. | documented |
| 19 | Transport | `ws://` in the sandbox. | Production uses `wss://` through the web server's proxy (`WebSocketUrl`); the ticket in the query string is single use and expires in 60 s, so a proxy log cannot replay it. | documented |
| 20 | Merge bases | Bases of drafts kept on disk. | Kept masked (secret values never written), 0600, named by their hash. | code review |

## Addendum: forges and code-server (C6)

| # | Area | Finding or design | Resolution |
|---|---|---|---|
| 21 | Forge tokens | Tokens in settings or messages. | Tokens live only in the secret store (by name in code.ini); every forge error is scrubbed of the token; requests verify TLS, follow no redirect, allow only HTTP(S), time out after 20 s. |
| 22 | Pushing | A push from the workbench reaches a public forge. | Off by default (`AllowPush=disabled`); needs the git policy, the publish policy for every file of the changeset and "Verify it's you"; pushes only the new branch (never main, never force) to the configured remote. |
| 23 | Forge panel access | Reading pull requests and commenting. | The git policy; designers and editors get 403. Comments are audited (`system.code.forge.comment`), proposals too (`system.code.forge.propose`). |
| 24 | code-server access | code-server is a full editor and terminal as the site user. | Off by default; the same requirements as the terminal (Administrator, shell policy, "Verify it's you"); listens on 127.0.0.1 without a password of its own; reachable only through the proxy. |
| 25 | Proxy sign-in | Session fixation, a leaked sign-in address. | The one-time ticket (60 s) is bound to the administration's session cookie; the proxy then sets its own random cookie (only its hash stored, 0600), HttpOnly, SameSite=Strict, Secure unless switched off for plain HTTP; the ticket is removed from the address by a redirect; the proxy's cookie is stripped before requests reach code-server. |
| 26 | Proxy limits | Many or slow connections. | At most 512 connections; 10 s for the first request; 32 KB for its head. Accepted: unlike the terminal, a code-server sign-in is not renewed with the web session; it lasts `SessionSeconds` (8 h by default). |
| 27 | Installed tools | A tampered download. | Pinned versions with SHA-256 sums checked against the digests the forge publishes; a mismatch installs nothing; HTTPS only, also for redirects. |

## Addendum: contributions, AI, Phpactor, logs (C7)

| # | Area | Risk | Measure |
|---|---|---|---|
| 28 | Phpactor answers | **Found and fixed:** a hover on a class constant named like a secret (`const DB_PASSWORD = '...'`) showed its value, and the masking of files did not know PHP constants, `$name = '...'` or `->name = '...'`, so such a value in a PHP file also reached the browser when the file was opened. | The masking covers constants (also typed), variables and properties; hover text and completion details are masked like files; a definition in a secret file opens only with the secrets policy. Unit test `expCodeSecretsTest::testMasksPhpConstantsVariablesAndProperties`, probe of a real hover. |
| 29 | Phpactor process | A language server reading the installation. | Runs as the web site's user, never root; one process per question with a 20 s limit, no indexer, no process left running; writes only its cache below `var/lib/phpactor/<version>/home`; it reads the editor's text, writes no file; secret files are refused before it starts. |
| 30 | AI panel | Code or secrets leaving the installation. | Off by default (`[AiSettings] Ai=disabled`, and expai must be on); nothing is sent before "Ask"; code only when ticked; secret files refused (403); values masked again on the server; audit `system.code.ai.ask` with the size, not the text. Accepted: what is sent goes to the provider expai is configured for. |
| 31 | Contribution scripts | A script added through settings runs in the administration. | Only `.js` files in an active extension's `design/*/javascript/` folder; anything else refused and reported. Accepted: a contribution runs with the signed-in user's rights, as every script of an installed extension does; installing an extension is the trust decision. Contributed edits go through drafts, policies and publish. |
| 32 | Log entries | Log lines quoting settings, or naming files the user may not read. | Entries only for files inside the installation, never under `var/` or with `..`, and only those the user may read; messages masked like files; leading time and address fields stripped. |
| 34 | Content Security Policy | **Found and fixed (C8):** under the administration's enforced policy (`worker-src 'self'`), Monaco's blob: workers were refused; the language workers failed with console errors. | The workbench starts Monaco's worker scripts from their same-origin addresses (passed by the server), also for the blob: bootstraps Monaco creates itself; nothing is loaded from another origin. Checked under the policy of the administration: no blocked action, no console error. Accepted: Monaco sets inline styles, which a report-only `style-src` without `'unsafe-inline'` reports (the enforced policy allows them). |
| 33 | Forge reviews | Approving a pull request in someone's name. | The git policy, a fresh "Verify it's you", audit `system.code.forge.review`; unknown review events refused before any request. |

## Not covered here

- Windows: the terminal needs ConPTY, which this release does not implement; on Windows `exp:code:ws` serves
  co-editing only and refuses terminals ("no terminal on this platform").
- Velocity: the WebSocket route of Velocity is not used yet; `exp:code:ws` serves both features.
- A penetration test by a third party has not been done.
