# Coming from Angular

> Level: Beginner · [All guides](index.md)

Angular is a full framework: modules or standalone components, dependency injection, services, RxJS, a router and
Angular Universal or the built-in SSR. react_media is the opposite end of the scale: a few plain functions and
components. Most Angular concepts have a small, explicit counterpart here.

## The map

| Angular | react_media |
|---|---|
| Component class with a template | a function component returning JSX |
| `@Input()` | props |
| `@Output()` / `EventEmitter` | callback props (`onToggle`, `setOpen`) |
| Services with dependency injection | plain modules: `data.ts` (loading), `lib.ts` (pure helpers), `apicache.ts`, `webhook.ts` |
| `HttpClient` | `@exponentialcms/client` (`createClient`, `execute`) on the server |
| RxJS streams | promises (`async`/`await`), `Promise.all` for parallel queries |
| Resolvers | the loaders in `ssr/src/data.ts` |
| Router with lazy modules | no router: URL aliases; the editor is the only lazy chunk |
| Signals / `ngOnChanges` | `useState`, values computed during render |
| `ngOnInit` / `ngAfterViewInit` | `useEffect` |
| `*ngIf`, `*ngFor` | `&&`, ternaries, `.map()` |
| `DomSanitizer` | React escapes text; trusted HTML from the API goes through `dangerouslySetInnerHTML` only |
| SSR with hydration (`provideClientHydration`) | `renderToString` and `hydrateRoot` |
| Angular CLI, `ng build` | `npm run build` (Vite) |
| Environments (`environment.ts`) | `EXP_SSR_*` variables and `ssr/site.config.json` |

## What carries over

- **TypeScript discipline.** The service is strict TypeScript (`strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`). Run `npm run typecheck`.
- **Separation of concerns.** Loading (`data.ts`), pure logic (`lib.ts`) and views (`.tsx`) are separate files,
  and the pure helpers have their own tests.
- **SSR plus hydration.** Same model, same need for identical markup on both sides.

## What does not

- **No DI container.** Modules import what they need. The API client is made once in `server.ts` (`makeClient()`).
- **No observables.** Everything is a promise; there are no subscriptions to tear down in render code.
- **No framework-wide conventions.** Read the files; there are fewer than thirty.

## First hour checklist

1. Read `ssr/tsconfig.json` and run `npm run typecheck`.
2. Read `makeClient()` and `signedFetch()` in `ssr/src/data.ts`: the "HTTP interceptor".
3. Read `readConfig()` in `ssr/src/lib.ts`: the "environment".
4. Run `npm test` and read one test in `ssr/test/lib.test.mjs`.
5. Read [TypeScript](typescript.md) and [Testing](testing.md).

## See also

- [TypeScript](typescript.md)
- [Testing](testing.md)
- [Configuration reference](configuration-reference.md)
- [Concepts: beginner's guide](concepts-beginners-guide.md)
