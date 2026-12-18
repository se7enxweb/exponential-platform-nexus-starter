# Umstieg von Angular

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Angular ist ein vollständiges Framework: Module oder Standalone-Komponenten, Dependency Injection, Services, RxJS, ein
Router und Angular Universal beziehungsweise das eingebaute SSR. react_media liegt am anderen Ende der Skala: ein paar
einfache Funktionen und Komponenten. Für die meisten Angular-Konzepte gibt es hier ein kleines, ausdrückliches
Gegenstück.

## Die Zuordnung

| Angular | react_media |
|---|---|
| Komponentenklasse mit Template | eine Funktionskomponente, die JSX zurückgibt |
| `@Input()` | Props |
| `@Output()` / `EventEmitter` | Callback-Props (`onToggle`, `setOpen`) |
| Services mit Dependency Injection | einfache Module: `data.ts` (Laden), `lib.ts` (reine Helfer), `apicache.ts`, `webhook.ts` |
| `HttpClient` | `@exponentialcms/client` (`createClient`, `execute`) auf dem Server |
| RxJS-Streams | Promises (`async`/`await`), `Promise.all` für parallele Abfragen |
| Resolver | die Loader in `ssr/src/data.ts` |
| Router mit Lazy-Modulen | kein Router: URL-Aliase; der Editor ist das einzige nachgeladene Chunk |
| Signals / `ngOnChanges` | `useState`, beim Rendern berechnete Werte |
| `ngOnInit` / `ngAfterViewInit` | `useEffect` |
| `*ngIf`, `*ngFor` | `&&`, ternärer Operator, `.map()` |
| `DomSanitizer` | React escapt Text; vertrauenswürdiges HTML aus der API nur über `dangerouslySetInnerHTML` |
| SSR mit Hydration (`provideClientHydration`) | `renderToString` und `hydrateRoot` |
| Angular CLI, `ng build` | `npm run build` (Vite) |
| Environments (`environment.ts`) | `EXP_SSR_*`-Variablen und `ssr/site.config.json` |

## Was bleibt

- **TypeScript-Disziplin.** Der Dienst ist striktes TypeScript (`strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`). Geprüft wird mit `npm run typecheck`.
- **Trennung der Zuständigkeiten.** Laden (`data.ts`), reine Logik (`lib.ts`) und Ansichten (`.tsx`) liegen in
  getrennten Dateien, und die reinen Helfer haben eigene Tests.
- **SSR plus Hydration.** Dasselbe Modell, dieselbe Pflicht zu identischem Markup auf beiden Seiten.

## Was nicht bleibt

- **Kein DI-Container.** Module importieren, was sie brauchen. Der API-Client entsteht einmal in `server.ts`
  (`makeClient()`).
- **Keine Observables.** Alles ist ein Promise; im Rendercode gibt es keine Subscriptions, die aufzuräumen wären.
- **Keine framework-weiten Konventionen.** Die Dateien lesen; es sind weniger als dreißig.

## Checkliste für die erste Stunde

1. `ssr/tsconfig.json` lesen und `npm run typecheck` ausführen.
2. `makeClient()` und `signedFetch()` in `ssr/src/data.ts` lesen: der „HTTP-Interceptor“.
3. `readConfig()` in `ssr/src/lib.ts` lesen: das „Environment“.
4. `npm test` ausführen und einen Test in `ssr/test/lib.test.mjs` lesen.
5. [TypeScript](typescript.md) und [Testen](testen.md) lesen.

## Siehe auch

- [TypeScript](typescript.md)
- [Testen](testen.md)
- [Konfigurationsreferenz](konfigurationsreferenz.md)
- [Konzepte für Einsteiger](konzepte-einsteiger.md)
