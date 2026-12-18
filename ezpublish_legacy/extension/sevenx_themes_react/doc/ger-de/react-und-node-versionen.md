# Unterstützte React- und Node.js-Versionen und wie man aktualisiert

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Auf welchen React- und Node.js-Versionen react_media läuft und wie man auf neuere umsteigt: mit einem Release von 7x
oder im eigenen Fork, ohne darauf zu warten.

## Was heute unterstützt wird

Aus `ssr/package.json` der Version 0.0.1.7:

| Komponente | Version | Hinweise |
|---|---|---|
| React, React DOM | `^19.2.0` | React 19; `renderToString` auf dem Server, `hydrateRoot` im Browser |
| `@types/react`, `@types/react-dom` | `^19.2.0` | |
| TypeScript | `^5.9.0` | strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| Vite | `^7.2.0` | zwei Builds: Browser-Paket und Server |
| Node.js | `>=22` (`engines`) | CI baut und testet auf 22 und 24; 24 empfohlen |
| SDK-Pakete | `@exponentialcms/*` `^1.0.2` | von npm |
| Bootstrap | `5.2.3` (exakt) | nur sein Modal, im Browser: die Video- und Formular-Modals der Komponenten-Blöcke, wie das Skript von media es nutzt |
| Swiper | `11.2.10` (exakt) | im Browser, geladen beim ersten Slider, der ersten Thumb-Galerie oder dem ersten Zitat-Swiper, der es braucht; die Version von media |
| PhotoSwipe | `5.4.4` (exakt) | im Browser, die Lightbox der Grid-Galerie; die Version von media |

Die React-Anbindung des SDK akzeptiert React 18 und neuer, diese Erweiterung ist aber nur für React 19 geschrieben,
gebaut und getestet. React 18 wird hier nicht unterstützt.

Der gebaute Dienst (`ssr/dist`) enthält React und das SDK (`noExternal` in `vite.server.config.ts`). Auf dem Server
braucht er zur Laufzeit nur Node.js, nichts aus `node_modules`.

## Aktualisieren mit Releases von 7x

Der übliche Weg. Ein neues Release der Erweiterung bringt neue Quellen und die festgeschriebene Prüfsumme seines
vorgebauten Dienstes:

1. Erweiterung aktualisieren: `composer update se7enxweb/sevenx-themes-react`, auf Servern von 7x über xne.
2. Upgrade ausführen: `./console exp:upgrade --apply`. Der Schritt `expReactUpgradeStepSsrBundle` lädt
   `sevenx_themes_react-ssr-dist-<version>.tar.gz` des installierten Release, akzeptiert es nur, wenn seine SHA-256
   mit `ssr/bundle.sha256` übereinstimmt, und entpackt es nach `ssr/dist`. Ein eigener Build (ohne die Markierung
   `ssr/dist/.bundle.sha256`) wird nie ersetzt. Vorher prüfen: `./console exp:upgrade --stages=scripts`.
3. Dienst neu starten: `vcc node restart <site>` oder `systemctl restart exp-react-ssr@<user>`.
4. `GET /_ssr/health` ansehen (Feld `version`) und die Parität für einige Seiten prüfen.

Ein React-Update in einem Release hat die CI-Matrix (Node 22 und 24) und den Paritäts-Workflow bereits durchlaufen.

## Aktualisieren ohne Release von 7x (eigener Fork)

React lässt sich auch selbst anheben, etwa um einen Patch früher zu übernehmen.

```bash
cd ssr
npm i react@^19 react-dom@^19            # oder eine exakte Version
npm i -D @types/react@^19 @types/react-dom@^19
npm run typecheck
npm test                                  # baut, dann node --test test/*.test.mjs
npm run build
```

Danach mit media vergleichen, auf einer Seitenauswahl, die jeden eingeschalteten Seitentyp abdeckt:

```bash
EXP_SSR_LISTEN=127.0.0.1:7399 EXP_SSR_SITE_URL=https://www.example.com EXP_SSR_PATH_PREFIX=/react node dist/server.js &
./console exp:react:parity --ssr=http://127.0.0.1:7399 \
  --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes --min=96
```

Worauf zu achten ist:

- **Typecheck**: Die Typen von React ändern sich öfter als die Laufzeit. Fehler beheben, `tsconfig.json` nicht
  lockern.
- **Parität**: dieselbe Ähnlichkeit wie vor dem Update. Ein Rückgang heißt meist, dass React ein Attribut oder ein
  selbstschließendes Tag anders schreibt.
- **Screenshots**: `--screens=<Verzeichnis>` (braucht Playwright in `ssr/`:
  `npm i -D playwright && npx playwright install chromium`).
- **Hydration**: einige Seiten im Browser öffnen und die Konsole auf Warnungen `react_media: hydration` prüfen.
- **Editor**: anmelden und prüfen, ob die Bearbeitungsleiste noch erscheint.

Eine neue Hauptversion (20 und später) ist ein größerer Schritt: Upgrade-Anleitung von React lesen, in einem Branch
aktualisieren und den Paritäts-Workflow auf allen sieben Datenbanken laufen lassen, bevor ausgeliefert wird.
`package-lock.json` gehört in denselben Commit, und wer ein vorgebautes Paket ausliefert, aktualisiert
`ssr/bundle.sha256` im Commit des Release.

## Node.js

- Mindestens 22 (`engines` und `target: 'node22'` im Server-Build), 24 empfohlen.
- Node 20 wird nicht unterstützt: Der Build zielt auf Node 22.
- Eine neuere Node-Version mit denselben Schritten ausprobieren; die CI-Matrix in `.github/workflows/ci.yml` ist der
  Ort, sie aufzunehmen.
- Mit systemd steht das Programm in `EXP_SSR_NODE` in `/etc/exp-react-ssr/<user>.env`; mehrere Sites können also
  verschiedene Node-Versionen nutzen.

## Der Paritäts-Workflow in der CI

`.github/workflows/parity.yml` läuft bei jedem Push auf `main`, der `ssr/`, `design/`, `classes/`, `bin/`,
`settings/` oder `tests/ci/` berührt, bei Pull Requests, jede Nacht um 03:17 UTC (der `main`-Zweig des Kernels ändert
sich unabhängig) und von Hand mit wählbarer Untergrenze (`min`). Ein Fork behält ihn lauffähig, solange das
Site-Paket existiert, das er installiert; siehe [Forken Sie uns!](forken.md) und [CI-Rezepte](ci-rezepte.md).

## Siehe auch

- [Installieren und ausliefern](installieren-und-ausliefern.md)
- [Testen](testen.md)
- [Hydration-Fehler](hydration-fehler.md)
- [Forken Sie uns!](forken.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
