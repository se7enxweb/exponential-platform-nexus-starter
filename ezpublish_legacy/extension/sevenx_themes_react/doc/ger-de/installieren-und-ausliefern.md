# react_media installieren und ausliefern

## Voraussetzungen

- Exponential 6 mit den Erweiterungen `sevenx_themes_media` und `sevenx_themes_react`.
- Node.js 22 oder neuer (24 empfohlen) auf jedem Web-Knoten. Der gebaute Dienst braucht kein `node_modules`.

## Installieren

```bash
composer require se7enxweb/sevenx-themes-react
cd extension/sevenx_themes_react/ssr
npm run deps && npm run build        # oder das vorgebaute Paket des GitHub-Release nach ssr/dist entpacken
```

Das Site-Paket `sevenx_multisite_react` erledigt das bei der Installation und nimmt das vorgebaute Paket des
Release, wenn npm nicht erreichbar ist, geprüft gegen die SHA-256, die in der Erweiterung selbst festgehalten ist
(`ssr/bundle.sha256`, Teil des getaggten Release); ein Paket, das nicht passt, wird abgelehnt. Die `.sha256` am
GitHub-Release ist nur eine Hilfe.

## Der fertige Dienst nach einem Update

Ein Update über Composer oder xne bringt die Quellen der Erweiterung, nicht ihren Build (`ssr/dist`). Der
Upgrade-Schritt `expReactUpgradeStepSsrBundle` (Stufe scripts von `./console exp:upgrade --apply`, die xne
ausführt) legt ihn wieder an:

- Er greift, wenn `ssr/dist/server.js` fehlt oder `ssr/dist` ein älteres Release-Bundle ist.
- Er lädt `sevenx_themes_react-ssr-dist-<Version>.tar.gz` aus dem Release der installierten Version.
- Er nimmt die Datei nur an, wenn ihr SHA-256 gleich `ssr/bundle.sha256` ist, entpackt sie nach `ssr/dist` und
  markiert sie (`ssr/dist/.bundle.sha256`).
- Ein eigener Build (`npm run build`, ohne Markierung) wird nie ersetzt.

Danach den SSR-Dienst neu starten (`vcc node restart <Site>` oder `systemctl restart exp-react-ssr@<Benutzer>`).
Prüfen, ohne etwas zu ändern: `./console exp:upgrade --stages=scripts`.

## Den SSR-Dienst betreiben

Der Dienst lauscht nur auf 127.0.0.1 und läuft als eigener Benutzer der Site. Einstellungen per Umgebung:

| Variable | Vorgabe | Bedeutung |
|---|---|---|
| `EXP_SSR_LISTEN` | `127.0.0.1:7390` | Adresse und Port (nur Loopback) |
| `EXP_SSR_SITE_URL` | (Pflicht) | Ursprung der Site, z. B. `https://www.example.com` |
| `EXP_SSR_API_URL` | die Site | wo die GraphQL-API erreichbar ist |
| `EXP_SSR_SITEACCESS` | `react` | der Siteaccess, in dem gerendert wird (`X-Siteaccess`) |
| `EXP_SSR_PATH_PREFIX` | keiner | URI-Präfix des Siteaccess, z. B. `/react` |
| `EXP_SSR_API_TIMEOUT_MS` | `4000` | so lange darf eine API-Antwort dauern; danach antwortet PHP |
| `EXP_SSR_LOG` | stdout | Logdatei (eine JSON-Zeile je Request, mit Request-ID) |

Drei Betriebsarten:

- **vcc** (Plesk mit Velocity): `vcc node enable <site> --prefix=/react/ --siteaccess=react --port=7390
  --entry=<site>/extension/sevenx_themes_react/ssr/dist/server.js`. vcc schreibt die systemd-Unit, leitet das
  Präfix über Plesks nginx mit PHP-Rückfall und startet den Dienst neu, wenn seine Prüfung fehlschlägt.
- **Velocity** (`vc`): das Modul `node` einschalten (`exp:velocity mod enable node`) und die Option `node` des Hosts
  setzen (upstream, prefix, timeout).
- **systemd**: die Unit-Vorlage `ssr/systemd/exp-react-ssr@.service` mit dem nginx-Beispiel aus
  `ssr/systemd/README.md`.

Zustand: `GET http://127.0.0.1:7390/_ssr/health`.

Der Seiten-Cache, der Cache der API-Antworten (in Valkey mit `EXP_SSR_VALKEY_URL`) und der Webhook des Kernels, der
sie leert (`EXP_SSR_WEBHOOK_SECRET`): [Cache und Leeren](cache-und-leeren.md).

## Wie Requests geleitet werden

`GET`- und `HEAD`-Requests unterhalb des Präfix gehen an Node. Eine gerenderte Seite trägt `X-Exp-Render: react-ssr`;
jede andere Seite lehnt Node mit Status 501, `X-Exp-SSR: pass` und `X-Accel-Redirect: @exp_ssr_php` ab, und PHP
media antwortet. Eine verweigerte Verbindung, eine Zeitüberschreitung, eine 5xx-Antwort, ein `POST` oder ein Request
mit `X-Exp-SSR: off` gehen ebenfalls an PHP. Statische Dateien erreichen Node nie, außer dem Browser-Paket des
Dienstes unter `<präfix>/_ssr/`.

## Einen neuen Build ausliefern

Bauen (`npm run build` in `ssr/`), `ssr/dist` auf jeden Knoten bringen, dann den Dienst neu starten:
`vcc node restart <site>` (oder `systemctl restart exp-react-ssr@<benutzer>`).
