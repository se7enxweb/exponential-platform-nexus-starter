# Rezepte

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Kurze, erprobte Antworten auf alltägliche Aufgaben einer react_media-Site. Die Befehle laufen im Wurzelverzeichnis der
Installation als Systembenutzer der Site, sofern nicht anders angegeben; der Dienst läuft auf `127.0.0.1:7390` mit dem
Präfix `/react`.

## 1. Welches Design hat diese Seite gerendert?

```bash
curl -sI https://www.example.com/react/recipes | grep -i '^x-exp-render'
# react-ssr = React, php-fallback = PHP media
```

## 2. Warum hat React eine Seite abgelehnt?

Den Dienst direkt fragen; der Grund steht in einem Header und in seinem Log:

```bash
curl -sI http://127.0.0.1:7390/react/recipes | grep -i '^x-exp-ssr'
# X-Exp-SSR: pass
# X-Exp-SSR-Reason: switched off: ng_video
```

## 3. Die PHP-Seite unter derselben Adresse ansehen

```bash
curl -s -H 'X-Exp-SSR: off' https://www.example.com/react/recipes | head
```

## 4. Eine Seite mit media vergleichen

```bash
./console exp:react:parity --url=https://www.example.com/react/recipes --ssr=http://127.0.0.1:7390
# ... body 98.43% (.../... tokens)  head ...%  PASS|FAIL, dann Zeilen "only in media:"
```

`--json` für einen maschinenlesbaren Bericht, `--min=99` für eine strengere Grenze, `--show=30` für mehr Unterschiede.

## 5. Die Health-Zähler lesen

```bash
curl -s http://127.0.0.1:7390/_ssr/health
```

`rendered`, `passed`, `errors`, `cached` (Seiten) und `apiCache` mit `hits`, `misses`, `bypassed`, `stored`,
`storeErrors`; `webhook: true`, wenn das Webhook-Geheimnis gesetzt ist.

## 6. Ein Inhaltsobjekt überall leeren

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{"tags":["c312"]}'
# {"purged":3,"answers":7}
```

`{}` leert alles. Seiten werden als veraltet markiert und vom Aufwärmen neu gerendert; bis dahin wird die alte Kopie
geliefert.

## 7. Den Webhook des Kernels registrieren

```bash
./console exp:graphql:webhooks --add=react_ssr --url=http://127.0.0.1:7390/_ssr/webhook \
    --events=publish,update,trash,delete,move,hide,reveal,clear,layout.publish --apply
# das angezeigte Geheimnis in EXP_SSR_WEBHOOK_SECRET eintragen, den Dienst neu starten, dann:
./console exp:graphql:webhooks --test=react_ssr --apply    # muss 204 liefern
```

## 8. Einen Seitentyp ohne Neustart abschalten

Die Klasse aus `enabledTypes` in `extension/sevenx_themes_react/ssr/site.config.json` entfernen. Der Dienst liest die
Datei bei jeder Änderung neu. Schon als React gecachte Seiten gehen an PHP, sobald sie neu gerendert werden; mit einer
Leerung geht es schneller:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'
```

## 9. Eine Adresse für PHP zurückhalten

```json
"holdAliases": {
  "video": "its manual collection shows all items until the kernel keeps the stored limit",
  "recipes/old-landing-page": "a banner block differs; see the parity report"
}
```

Der Schlüssel ist der URL-Alias ohne Präfix; der Grund erscheint als `X-Exp-SSR-Reason: held back: <Grund>`.

## 10. Die Sitemap ein- (oder aus-)schalten

```json
"enabledModules": ["content/view/sitemap", "content/view/tagcloud"]
```

Eine nicht aufgeführte Modulseite geht sofort an PHP, auch aus dem Cache. Die Schlagwortwolke braucht das Feld
`tagCloud` des Kernels.

## 11. site.config.json nach einer Menüänderung neu schreiben

```bash
./console exp:react:config --siteaccess=react --dry-run   # ausgeben
./console exp:react:config --siteaccess=react             # schreiben; enabledTypes, enabledModules, holdAliases bleiben
```

Der Dienst liest die neue Datei beim nächsten Render; Menüs in schon gecachten Seiten ändern sich, wenn diese neu
gerendert werden.

## 12. Einen öffentlichen Leseschlüssel für den Dienst anlegen

```bash
./console exp:graphql:public-key --siteaccess=react --apply
# das Token expk_... in EXP_SSR_API_KEY eintragen und den Dienst neu starten
```

Die Wirkung auf den Cache für API-Antworten steht in [Request Shield und Signatur](request-shield-und-signatur.md).

## 13. Neu bauen und neu starten

```bash
cd extension/sevenx_themes_react/ssr
npm run deps && npm run typecheck && npm test && npm run build
vcc node restart <site>                    # oder: systemctl restart exp-react-ssr@<site user>
curl -s http://127.0.0.1:7390/_ssr/health
```

## 14. Den vorgebauten Dienst nach einem Update wiederherstellen

```bash
./console exp:upgrade --stages=scripts     # prüfen
./console exp:upgrade --apply              # legt ssr/dist aus dem Release-Bundle zurück (geprüft gegen ssr/bundle.sha256)
```

## 15. Den Dienst für die Entwicklung von Hand starten

```bash
cd extension/sevenx_themes_react/ssr
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js
curl -sI http://127.0.0.1:7399/react/
```

## 16. Das Log des Dienstes verfolgen

```bash
tail -f /var/log/exp-react-ssr/example.log | grep -v '"status":200'
```

Eine JSON-Zeile je Request (`rid`, `path`, `status`, `ms`, `cache` oder `pass`), dazu die Ereignisse `warm`, `purge`,
`webhook` und `render-failed`.

## 17. Einen Siteaccess zurück auf media schalten

`SiteDesign=media` im Siteaccess setzen, INI- und Template-Caches leeren, das Präfix nicht mehr an Node leiten.
Details: [Umschalten und vergleichen](umschalten-und-vergleichen.md).

## Siehe auch

- [FAQ](faq.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [HTTP-Header und Endpunkte](http-header-und-endpunkte.md)
- [SSR debuggen](ssr-debuggen.md)
- [Cache und Leeren](cache-und-leeren.md)
