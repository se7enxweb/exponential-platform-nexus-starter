# Testen

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

react_media wird in drei Schichten getestet: Unit-Tests der reinen Hilfsfunktionen mit dem eingebauten Testrunner von
Node, PHP-Tests für das Paritätswerkzeug und den Upgrade-Schritt, und der Paritätsnachweis, der eine ganze Site
installiert und jede Seite mit dem PHP-Design media vergleicht. Diese Seite zeigt, wie man jede Schicht ausführt und
wie sich Vitest oder Playwright in einem Fork ergänzen lassen.

## Unit-Tests: `node --test`

```bash
cd ssr
npm run deps
npm run typecheck
npm test            # npm run build, dann node --test test/*.test.mjs
```

Die Tests importieren den **Build** (`dist/lib.js`, `dist/apicache.js`, `dist/webhook.js`, `dist/selfsign.js`), nicht
die Quellen; getestet wird also, was ausgeliefert wird. Deshalb baut `npm test` zuerst. Die Dateien in `ssr/test/`:

| Datei | Prüft |
|---|---|
| `lib.test.mjs` | `readConfig` (nur Loopback, Origin Pflicht), `parseRequestPath`, `aliasHref`, Blockklassen, Links, `layoutDeclineReason` |
| `module.test.mjs` | welche Modulseiten React zeichnet (`moduleRoute`), `hasSession` |
| `nodeview.test.mjs` | die Routen von Sitemap und Tag-Cloud und ihre Schalter |
| `apicache.test.mjs` | den Cache der API-Antworten: was gehalten wird, Tags, Purges |
| `webhook.test.mjs` | signierte Webhooks leeren, unsignierte werden abgewiesen (mit `signWebhook` aus `@exponentialcms/client`) |
| `selfsign.test.mjs` | die Signatur `X-Exp-Self` |
| `theme.test.mjs` | das Lesen der Stylesheets aus dem Seitenkopf von media |

Ein neuer Test folgt demselben Muster:

```js
// ssr/test/prefix.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliasHref, normalizePrefix } from '../dist/lib.js';

test('a prefix without slashes still links inside the siteaccess', () => {
  assert.equal(aliasHref(normalizePrefix('react/'), 'recipes'), '/react/recipes');
});
```

Aus `lib.ts` werden nur reine Funktionen exportiert. Neue Logik gehört dorthin (kein Netz, kein React), dann lässt sie
sich so testen.

## PHP-Tests

```bash
php tests/parity-dom-test.php          # die normalisierten DOM-Tokens von exp:react:parity
php tests/ssr-bundle-unpack-test.php   # der Upgrade-Schritt, der das vorgebaute Paket entpackt
```

Die CI der Erweiterung führt sie auf jeder PHP-Version aus, die `composer.json` zulässt.

## Parität: der wichtigste Test

```bash
./console exp:react:parity --url=https://www.example.com/react/ --url=https://www.example.com/react/recipes \
    --ssr=http://127.0.0.1:7390 --min=99
```

Jede Seite wird als PHP-media (`X-Exp-SSR: off`) und als React abgerufen, beide werden auf Tokens reduziert (Elemente,
maßgebliche Attribute, Text), und die Ähnlichkeit des Body muss `--min` Prozent erreichen (Standard 100). Eine Seite
fällt auch durch, wenn die beiden Statuscodes abweichen. `--json` liefert einen Bericht, `--show=20` listet mehr Tokens
„only in media“.

Screenshots: `--screens=<dir>` ruft je Seite `ssr/scripts/screens.mjs` auf, bei 1440 px und bei 960 px mit Faktor 2,
hell und dunkel, mit blockierten Service Workern und weggeklicktem Cookie-Banner. Dafür braucht es Playwright in `ssr/`:

```bash
cd ssr && npm i -D playwright && npx playwright install chromium
```

Der Workflow `.github/workflows/parity.yml` macht all das auf einer frischen Installation mit sieben Datenbanken
([CI-Rezepte](ci-rezepte.md)).

## Vitest und Playwright im Fork

Eine Vitest-Konfiguration und eine Playwright-Testsuite liegen nicht im Repository. Wer sie bevorzugt, kann sie
ergänzen:

- **Vitest** für Komponenten: mit `renderToString` aus `react-dom/server` rendern und das HTML prüfen, also genau das,
  was der Dienst tut. Beispiel für einen Fork (nicht im Lieferumfang):

  ```tsx
  import { renderToString } from 'react-dom/server';
  import { expect, test } from 'vitest';
  import { RecipeInfo } from '../src/content/full';
  import { base } from './fixtures'; // ein eigenes FullData

  test('a recipe without calories shows no calorie line', () => {
    const html = renderToString(<RecipeInfo full={{ ...base, recipe: { calories: null, fat: 3, carbs: null, protein: null, preparationTime: 20 } }} />);
    expect(html).not.toContain('recipe-calories');
  });
  ```

- **Playwright** für Interaktionen, die der Paritätsvergleich nicht sieht: Das Hauptmenü öffnet sich auf dem Telefon,
  der Farbmodus ändert `data-exp-theme`, das Cookie-Banner hält den Fokus. Auf den React-Siteaccess zeigen lassen und
  Service Worker blockieren wie `screens.mjs` (`serviceWorkers: 'block'`).

## Siehe auch

- [CI-Rezepte](ci-rezepte.md)
- [Storybook](storybook.md)
- [SSR debuggen](ssr-debuggen.md)
- [Umschalten und vergleichen](umschalten-und-vergleichen.md)
- [Einen Seitentyp portieren](seitentyp-portieren.md)
