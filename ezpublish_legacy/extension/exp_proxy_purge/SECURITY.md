# Security policy

## Reporting a vulnerability

Please report security problems **privately**, not in a public issue:

- GitHub: <https://github.com/se7enxweb/exp_proxy_purge/security/advisories/new> (private vulnerability report), or
- email: info@se7enx.com, subject starting with `[exp_proxy_purge security]`.

Include the version, a description, steps to reproduce and the impact you see. You do not need a full exploit.

## What happens next

| Step | Target time |
|---|---|
| Acknowledgement of your report | 3 working days |
| First assessment (confirmed or not, severity) | 10 working days |
| Fix released for a confirmed high or critical issue | 30 days |
| Fix released for a confirmed low or medium issue | next regular release, at most 90 days |

We keep you informed, agree on a disclosure date with you, and credit you in the release notes unless you prefer
otherwise. A fix is published as a new version (never by changing an existing tag) together with a GitHub security
advisory.

## Supported versions

| Version | Security fixes |
|---|---|
| 1.x (latest minor) | Yes |
| Older minors of 1.x | Upgrade to the latest 1.x |
| A previous major | For 12 months after the next major is released |

## Scope

In scope: the PHP code, the module view, the template, the console commands, the cron part and the shipped settings.
Out of scope: the proxies and CDNs themselves and site-specific configuration.

How the extension handles secrets and requests:

- Tokens and auth header values are never read from INI files. A driver reads them from a file named in the INI
  (`TokenFile`, `AuthHeaderValueFile`) and refuses the file unless only its owner can read it (mode 0600 or 0400).
- Tokens never reach the log, the status page or the console output: every header named like a token, key, secret,
  password or Authorization is shown as `***`.
- The status page answers GET and HEAD only and changes nothing; it needs the `exp_proxy_purge/status` policy.
- The nginx `command` mode runs a command from the INI with every placeholder value shell-quoted, and never inside a
  web request (the cron part and the console run it).
- Purge requests go only to the addresses configured in the INI; no URL from a request is ever followed.
