# Switch the terminal on safely

The terminal is a shell as the web site's user. It is off by default; switch it on only where administrators should
have a shell anyway.

1. Run the WebSocket server as the site user, never root: `runuser -u <site user> -- ./console exp:code:ws`
   (as a systemd service), and proxy it through the web server as `wss://`.
2. In `settings/override/code.ini.append.php`: `[CodeSettings] WebSocketUrl=wss://<host>/<path>` and
   `[ShellSettings] Shell=enabled`.
3. Only administrators with the policy `visual/shell` get it; each start asks "Verify it's you".
4. Check the limits in `[ShellSettings]` (idle time, maximum duration, sessions per user) and that
   `var/<site>/exp_code/shell/` (the input record, 0600) is in the backups and the audit review.
5. Open it with Ctrl+\`. Sign-out ends it; so does the end of the web session.

Back to [the start page](../index.md).
