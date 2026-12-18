# Running the SSR service with systemd

For a server without vcc or Velocity: the shipped unit template runs the service as the site's own user, on
127.0.0.1 only, and restarts it when it stops.

```bash
cp ssr/systemd/exp-react-ssr@.service /etc/systemd/system/
mkdir -p /etc/exp-react-ssr /var/log/exp-react-ssr
cp ssr/systemd/example.env /etc/exp-react-ssr/<site user>.env     # then edit it
chown <site user> /var/log/exp-react-ssr
systemctl daemon-reload
systemctl enable --now exp-react-ssr@<site user>
curl -s http://127.0.0.1:7390/_ssr/health
```

Build the service first, in the extension: `cd ssr && npm run deps && npm run build` (Node.js 22 or later).
The built `dist/` holds everything; the running service needs no `node_modules`.

## The web server in front

Send the siteaccess's pages to the service and keep PHP as the fallback. Only `GET` and `HEAD` go to Node; the
service answers `X-Exp-SSR: pass` (status 501) for a page it does not render, and the front then serves the PHP
media design. nginx:

```nginx
location ^~ /react/ {
    if ($request_method !~ ^(GET|HEAD)$) { return 418; }   # straight to PHP
    if ($http_x_exp_ssr = "off") { return 418; }
    proxy_pass http://127.0.0.1:7390;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_connect_timeout 1s;
    proxy_read_timeout 5s;
    proxy_intercept_errors on;
    error_page 418 500 501 502 503 504 = @php;
}
location @php { ... the site's normal PHP handling ... }
```

When the service is down, nginx gets a refused connection (502) and serves PHP: the site never shows an error
because of Node. With vcc or Velocity, use their node engine or node module instead of this snippet.
