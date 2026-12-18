# Auslieferung: Rezepte

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Der SSR-Dienst ist eine Node.js-Datei (`ssr/dist/server.js`) plus das Browser-Bundle (`ssr/dist/client/`). Er braucht
Node.js 22 oder neuer und keine `node_modules`: `vite.server.config.ts` bündelt React und das SDK in den Build
(`ssr.noExternal: true`). Diese Seite sammelt fertige Rezepte für die Betriebsarten; die Referenz ist
[Installieren und ausliefern](installieren-und-ausliefern.md).

## Einmal bauen, überall kopieren

```bash
cd extension/sevenx_themes_react/ssr
npm run deps && npm run typecheck && npm test && npm run build
ls dist/server.js dist/client/.vite/manifest.json
```

Oder der Upgrade-Schritt holt das vorgebaute Bundle des installierten Release (geprüft gegen `ssr/bundle.sha256`):
`./console exp:upgrade --apply` (xne führt es aus). Einen eigenen Build ersetzt er nie.

Nach einer Menüänderung oder einer neuen Installation die Site-Einstellungen schreiben, die der Dienst liest:

```bash
./console exp:react:config --siteaccess=react --dry-run   # erst ansehen
./console exp:react:config --siteaccess=react
```

`site.config.json` wird bei jeder Änderung neu gelesen; ein neues `dist/` braucht einen Neustart.

## Rezept 1: vcc (Plesk mit Velocity)

```bash
vcc node enable <site> --prefix=/react/ --siteaccess=react --port=7390 \
    --entry=<site>/extension/sevenx_themes_react/ssr/dist/server.js
vcc node restart <site>        # nach jedem neuen Build
```

vcc schreibt die systemd-Unit, leitet das Präfix über den nginx von Plesk mit dem PHP-Rückfall und startet den Dienst
neu, wenn sein Health-Check fehlschlägt.

## Rezept 2: das node-Modul von Velocity

```bash
./console exp:velocity mod enable node
```

Dann die Option `node` des Hosts (Upstream `127.0.0.1:7390`, Präfix, Timeout) in seiner Site-Datei setzen. Velocity
schickt `GET` und `HEAD` des Präfixes an Node und liefert PHP bei einem Pass, einem Fehler oder einer abgewiesenen
Verbindung.

## Rezept 3: systemd und nginx

```bash
cp ssr/systemd/exp-react-ssr@.service /etc/systemd/system/
mkdir -p /etc/exp-react-ssr /var/log/exp-react-ssr
cp ssr/systemd/example.env /etc/exp-react-ssr/<site user>.env    # anpassen: EXP_SSR_ENTRY, EXP_SSR_SITE_URL, ...
chown <site user> /var/log/exp-react-ssr
systemctl daemon-reload
systemctl enable --now exp-react-ssr@<site user>
curl -s http://127.0.0.1:7390/_ssr/health
```

Die nginx-`location` mit dem Rückfall `@php` steht in `ssr/systemd/README.md`. Einen neuen Build mit
`systemctl restart exp-react-ssr@<site user>` ausliefern.

## Rezept 4: ein Container (Beispiel, nicht mitgeliefert)

Die Erweiterung liefert kein Dockerfile. Weil der Build keine `node_modules` braucht, bleibt ein Container klein.
Beispiel für eine eigene Umgebung:

```dockerfile
FROM node:24-alpine
WORKDIR /srv/ssr
COPY ssr/dist/ ./dist/
COPY ssr/site.config.json ./site.config.json
ENV EXP_SSR_LISTEN=0.0.0.0:7390 EXP_SSR_ALLOW_PUBLIC=1 \
    EXP_SSR_SITE_CONFIG=/srv/ssr/site.config.json EXP_SSR_CACHE_DIR=/var/cache/react-ssr
USER node
EXPOSE 7390
CMD ["node", "dist/server.js"]
```

Hinweise für Container:

- Im Container muss der Dienst auf der Schnittstelle des Containers lauschen, daher ist `EXP_SSR_ALLOW_PUBLIC=1`
  nötig. Den Port nur auf dem Loopback des Hosts oder in einem privaten Netz veröffentlichen
  (`-p 127.0.0.1:7390:7390`), nie öffentlich.
- `EXP_SSR_SITE_URL` setzen und, wenn die API anders erreicht wird, `EXP_SSR_API_URL`.
- `EXP_SSR_CACHE_DIR` zeigt standardmäßig in die Installation; auf ein beschreibbares Volume setzen.
- Ohne die Schlüsseldatei des Request Shield sendet der Dienst keinen Header `X-Exp-Self`; nutzt die Installation den
  Shield, den Schlüssel nur lesbar einhängen und `EXP_SSR_SELF_KEY_FILE` setzen.

## Mehrere Web-Knoten

Jeder Knoten betreibt seinen eigenen Dienst mit eigenem Seitencache. Die API-Antworten über Valkey teilen
(`EXP_SSR_VALKEY_URL`, ein `EXP_SSR_VALKEY_PREFIX` je Site) und je Knoten einen Webhook-Endpunkt registrieren oder die
anderen vom ersten aus leeren ([Cache und Leeren](cache-und-leeren.md)).

## Nach jeder Auslieferung

```bash
curl -s http://127.0.0.1:7390/_ssr/health            # Version, client: true, Zähler
curl -sI https://www.example.com/react/ | grep -i '^x-exp'
./console exp:react:parity --url=https://www.example.com/react/ --min=96
```

## Siehe auch

- [Installieren und ausliefern](installieren-und-ausliefern.md)
- [CI-Rezepte](ci-rezepte.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Sicherheit](sicherheit.md)
- [SSR debuggen](ssr-debuggen.md)
