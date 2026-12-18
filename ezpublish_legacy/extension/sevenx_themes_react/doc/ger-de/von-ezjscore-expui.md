# Umstieg von ezjscore und expui

> Stufe: Einsteiger · [Alle Leitfäden](index.md)

Diese Seite richtet sich an alle, die interaktive Exponential-Seiten auf klassische Art gebaut haben:
`ezjscore`-Serverfunktionen, aufgerufen mit `$.ez()`, Skripte und Stylesheets gebündelt vom Packer von ezjscore,
Template-Teile per AJAX nachgeladen und, auf aktuellen Installationen, Exponential UI (`expui`) mit seinen
`Exp.io`-Aufrufen und `data-exp-*`-Modulen. Sie ordnet jede dieser Ideen react_media zu und zeigt einen Umstiegspfad
für ein Design, das darauf aufbaut.

## Die beiden Erweiterungen in je einem Absatz

**ezjscore** (Linie 1.8) ist die JavaScript- und AJAX-Schicht des Kernels. Serverfunktionen sind PHP-Klassen, in
`ezjscore.ini` unter `[ezjscServer_<name>]` registriert und unter `/ezjscore/call/<class>::<function>::<args>`
aufgerufen; sie antworten mit JSON oder, bei Template-Funktionen (`ezjsctemplate`), mit einem gerenderten `.tpl`. Die
Template-Operatoren `ezscript`, `ezcss` und ihre Varianten `_require`/`_load` bündeln Dateien über den Packer, mit der
Zeit der letzten Änderung im Dateinamen. `ezjsc::jquery` lädt jQuery 4.0.0 (jQuery UI 1.14.2 mit `ezjsc::jqueryUI`;
jQuery Migrate 4 wird mitgeliefert, ist aber aus), und `ezjsc::jqueryio` ergänzt `$.ez()` und `$.fn.ez()`. YUI 2 und
YUI 3 wurden in 1.5.0 entfernt.

**expui** (Exponential UI, Linie 1.0) ist die gepflegte JavaScript-API darauf: jQuery 4 als `Exp.$`, Serveraufrufe mit
Promises (`Exp.io.call()`, `.form()`, `.poll()`), Module, die über `data-exp-<name>`-Attribute starten
(`Exp.register()`, `Exp.start()`), und Widgets, die YUI ersetzt haben (collapse, sticky, dialog, upload, datatable,
datepicker, autosave). `exp::compat` hält `$.ez()` auf Basis von `Exp.io` am Leben.

## Die Zuordnung

| ezjscore / expui | react_media |
|---|---|
| Serverfunktion `myclass::list::2` unter `/ezjscore/call/` | eine GraphQL-Abfrage an `/api/graphql` über `@exponentialcms/client` (`ssr/src/data.ts`) |
| `$.ez('ezjscnode::subtree', ...)`, `Exp.io.call(...)` im Browser | die Daten werden vor dem Rendern auf dem Server geladen und als JSON in `#exp-react-data` mitgeliefert; kein Aufruf aus dem Browser |
| `ezjsctemplate::<tpl>`-Teile, `$('#box').ez(...)` | eine React-Komponente, mit der Seite auf dem Server gerendert (SSR) und hydriert |
| `{ezscript_require(array('ezjsc::jquery', 'my.js'))}` | das Client-Bundle von Vite `dist/client/assets/*.js`, ein `type="module"`-Skript je Seite |
| `{ezcss_require(...)}` und der Packer | unverändert: React-Seiten verlinken die gepackten Stylesheets von media, gelesen aus dem Seitenkopf von media (`ssr/src/theme.ts`) |
| Dateinamen mit `AppendLastModifiedTime` | Inhalts-Hashes in den Dateinamen des Bundles, ein Jahr lang `immutable` ausgeliefert |
| `Exp.register('x', fn)` + `data-exp-x` | eine Komponente mit `useEffect` für den Teil, der nur im Browser läuft |
| Fehlerarten von `Exp.io.Error` (`signedout`, `refused` ...) | `ExponentialGraphQLError` und die anderen typisierten Fehler des Clients; auf dem Server gibt ein Fehler die Seite an PHP |
| `Exp.prefs`, `$.ez.setPreference()` | auf React-Seiten nicht verwendet; Einstellungen bleiben bei den PHP-Seiten des Kernels |
| `ezxform_token` aus `#ezxform_token_js` | kein Token in gecachten Seiten; der Editor liest das `csrf-token` der Session aus der PHP-Seite ([Inline-Bearbeitung](inline-bearbeitung-fuer-entwickler.md)) |
| jQuery-Helfer (`$.fn.ez`, `.expCollapse`) | Hooks: `useState`, `useEffect`, `useRef` in den Komponenten; `useQuery` aus `@exponentialcms/react` für eigene Apps |

## Was bleibt

- **Der Packer für CSS.** React-Seiten verwenden die Stylesheets von media genau so, wie der Packer sie bündelt. Der
  react-Siteaccess schaltet den Packer sogar ein (`settings/siteaccess/react/ezjscore.ini.append.php`,
  `Packer=enabled`).
- **Serverfunktionen für PHP-Seiten und die Administration.** Alles, was bei PHP bleibt (Kasse, Bearbeitungsformular, Antworten nach dem Absenden,
  Administration), behält seinen ezjscore- und expui-Code unverändert.
- **Das Rechtemodell.** Eine Serverfunktion prüft Richtlinien (`RequirePolicy`, `FunctionList`); die GraphQL-API tut
  dasselbe für jedes Feld. Nichts in React umgeht den Kernel.
- **Etwas Markup, das auf ezjscore zeigt.** Ein seitenweiser Listenblock schreibt den Link „Load more“ von media mit
  `data-url=".../ezjscore/call/expajaxloadmore::loadMore"` (`Paged` in `ssr/src/explayouts/Layout.tsx`), und das
  Suchfeld im Kopf behält das Vorschlags-Markup von media und lädt `/design/standard/javascript/page/search_suggest.js`.

## Was nicht bleibt

- **Kein jQuery, kein `$.ez()`, kein expui auf React-Seiten.** Das `Document` verlinkt nur die Stylesheets von media
  und dessen Farbmodus-Schutz; die gepackten Skripte von media (auch `ajax-load-more.js` und die expui-Module) werden
  nicht geladen. In diesem Build trägt der Link „Load more“ auf React-Seiten daher seine Daten, hat aber keinen
  Handler; die erste Seite der Liste ist auch ohne ihn vollständig.
- **Keine HTML-Teile per AJAX.** Eine Komponente rendert mit dem Rest der Seite auf dem Server. Interaktiver Zustand
  lebt nach der Hydration in React.
- **Kein `ezjscore/call` aus Node.** Der SSR-Dienst liest nur die GraphQL-API; Serverfunktionen gehören nicht zum
  API-Vertrag, auf den er sich stützt.

## Umstiegspfad für ein Design mit ezjscore und expui

1. **Bestandsaufnahme.** Jedes `ezscript_require`, `$.ez()`, `Exp.io.call()`, jeden `ezjsctemplate`-Teil und jedes
   `data-exp-*`-Modul des Designs auflisten, dazu die Serverfunktionen, die sie aufrufen (`[ezjscServer_*]` in der
   eigenen `ezjscore.ini`).
2. **Sortieren.** Lesen von Inhalten (Listen, Teilbäume, Suchvorschläge) wandert zu GraphQL. Schreiben (Einstellungen,
   Uploads, Publishing Queue) und alles, was an der Session hängt, bleibt vorerst auf PHP-Seiten.
3. **Lesezugriffe durch die API ersetzen.** Für jede lesende Serverfunktion das passende Abfrage-Fragment in
   `ssr/src/data.ts` schreiben (siehe [GraphQL-Abfragen](graphql-abfragen.md)). Die Felder mit `curl` gegen
   `/api/graphql` prüfen.
4. **Teile durch Komponenten ersetzen.** Jeder `ezjsctemplate`-Teil wird eine Komponente mit Props; ihr erster Render
   darf nicht vom Browser abhängen ([Hydration-Fehler](hydration-fehler.md)).
5. **`data-exp-*`-Module durch Effects ersetzen.** Das `init($el, options)` aus `Exp.register()` wird ein `useEffect`
   in der Komponente; die Optionen werden Props.
6. **Den PHP-Rückfall ehrlich halten.** Die Klasse bleibt aus `enabledTypes` heraus, bis die React-Seite
   `exp:react:parity` besteht; bis dahin bekommen Besucher die PHP-Seite mit ihrem ezjscore-Code.

## Stolperfallen

- **`$.ez()` mit einem Formular-Token in gecachtem HTML.** Eine React-Seite wird zwischen Besuchern geteilt; nie ein
  `ezxform_token` oder einen Session-Wert hineinschreiben.
- **Serverfunktionen antworten mit HTML oder JSON, wie es ihnen passt.** GraphQL-Antworten sind typisiert und tragen
  Cache-Tags (`X-Exponential-Cache-Tags`); das Leerungsmodell hängt davon ab, also keine Daten aus `ezjscore/call`
  beimischen.
- **jQuery Migrate.** In ezjscore 1.8 ist es aus; alte Plugins, die es brauchen, scheitern auch auf PHP-Seiten, nicht
  nur in React.
- **Zwei jQuery-Kopien.** Lädt ein Fork für ein Plugin jQuery in React-Seiten, dann einmal, nach der Hydration, und
  fern von Elementen, die React rendert.

## Checkliste für die erste Stunde

- [ ] Eine Seite mit `X-Exp-SSR: off` öffnen und ihre `ezscript`-Bundles im Quelltext auflisten.
- [ ] Die `[ezjscServer_*]`-Blöcke finden, die das eigene Design verwendet.
- [ ] Einen der eigenen Lesezugriffe als GraphQL-Abfrage mit `curl` gegen `/api/graphql` ausführen.
- [ ] `Paged` in `Layout.tsx` und `SearchBox` in `Header.tsx` lesen: die beiden Stellen, an denen React noch Markup aus
  der ezjscore-Zeit schreibt.
- [ ] [Einen Seitentyp portieren](seitentyp-portieren.md) lesen.

## Siehe auch

- [Umstieg von jQuery](von-jquery.md)
- [Von Server-Templates kommend](von-server-templates.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
- [Hooks und API-Daten](hooks-und-api-daten.md)
- [Theming und CSS](theming-und-css.md)
