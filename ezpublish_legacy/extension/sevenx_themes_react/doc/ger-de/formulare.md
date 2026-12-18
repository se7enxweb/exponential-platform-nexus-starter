# Formulare und Validierung

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

In einer React-App ist ein Formular meist kontrollierter Zustand, eine Validierungsbibliothek und ein `fetch` beim
Absenden. In react_media sind Formulare einfaches HTML, das an den Kernel von Exponential sendet, genau wie die
Formulare von media. Diese Seite erklärt warum, welche Formulare React zeichnet und wie ein Fork eines hinzufügt.

## Die Regel: Jeden POST bearbeitet der Kernel

Der SSR-Dienst beantwortet nur `GET` und `HEAD`. Ein `POST` geht an PHP (`X-Exp-SSR-Reason: method`); dort prüft der
Kernel das Formular, lässt seine Workflows laufen und antwortet mit der PHP-Seite von media. React sieht die
gesendeten Daten nie.

Damit gibt es ohne Mehraufwand: die Validierung und Fehlermeldungen des Kernels, seine Formular-Tokens, seine
Rechteprüfung und Formulare, die ohne JavaScript funktionieren.

## Formulare, die React heute zeichnet

| Formular | Wo | Sendet an |
|---|---|---|
| Passwort vergessen (leeres Formular) | `ssr/src/module/ForgotPassword.tsx`, eingeschaltet über `enabledModules` `user/forgotpassword` | `<prefix>/user/forgotpassword` |
| Suchfeld im Kopf | `SearchBox` in `ssr/src/pagelayout/Header.tsx` | `<prefix>/content/search` |
| Die Suchseite (Suchfeld, Filterleiste, Seitenzahlen) | `ssr/src/module/Search.tsx`, eingeschaltet über `enabledModules` `content/search` | `<prefix>/content/search` |
| Kontaktformular (`ng_contact_form`) | `ssr/src/content/ContactForm.tsx`, eingeschaltet über `enabledTypes` `ng_contact_form` | `<prefix>/content/action` |
| Warenkorb (`shop/cart`, `shop/basket`) | `ssr/src/module/Basket.tsx`, eingeschaltet über `enabledModules` unter dem Ansichtsnamen des Warenkorbs | `<prefix>/shop/<Ansichtsname>` |
| Merkliste eines angemeldeten Benutzers | `ssr/src/module/Wishlist.tsx`, eingeschaltet über `enabledModules` `shop/wishlist` | `<prefix>/shop/wishlist` |
| Anmeldung, Profil, Registrierung | `ssr/src/module/Login.tsx`, `Profile.tsx`, `Register.tsx`, eingeschaltet über `user/login`, `user/register`, `user/edit` | `<prefix>/user/login`, `user/edit/<id>`, `user/register` |

Die Eingaben des Kontaktformulars heißen nach Attribut-IDs des Inhalts (`ContentObjectAttribute_ezstring_data_text_<id>`);
der Dienst liest sie aus `Content.formFields` der API und braucht also einen Kernel, der es hat (sonst geht die Seite an
PHP, `contact form: ...`). Es sendet sich wie das Formular-Skript von media: per `fetch()`, als normales Absenden, wenn
der Request Shield seine Browserprüfung verlangt, und ohne JavaScript als einfaches Absenden. Die Suchseite trägt ihre
Suche als View-Parameter (`/content/search/(text)/ostern/(offset)/10`) und kommt aus `search.page` der API; siehe
[Architektur](architektur.md).

Warenkorb, Merkliste und die Benutzerseiten werden für eine Sitzung gezeichnet: Der Dienst liest sie mit dem eigenen
Cookie des Besuchers vom Sitzungs-Endpunkt, schreibt das Formular-Token der Sitzung in jedes POST-Formular, wie
ezformtoken es tut, und cacht sie nie. Ein Besucher ohne das Sitzungs-Cookie des Kernels bekommt den leeren Warenkorb
von media (gecacht wie jede Seite).

Das Formular „Passwort vergessen“, wie React es schreibt:

```tsx
<form method="post" name="forgotpassword" action={aliasHref(page.prefix, 'user/forgotpassword')} className="embed-form">
  <label htmlFor="forgotpassword-email" className="form-label required">Email address</label>
  <input id="forgotpassword-email" className="form-control" type="email" name="UserEmail" autoComplete="email" required />
  <input className="btn btn-primary" type="submit" name="GenerateButton" value="Send me a link" />
</form>
```

Die Feldnamen (`UserEmail`, `GenerateButton`) und die Action sind die von media. Die Validierung im Browser ist die
native (`type="email"`, `required`); der Kernel prüft noch einmal. Jede Antwort nach dem Absenden (Link verschickt,
Adresse unbekannt) ist die PHP-Seite.

## Formulare, die bei PHP bleiben

| Seite | Warum |
|---|---|
| jede Antwort nach dem Absenden | der Kernel beantwortet den POST mit seiner eigenen PHP-Seite (gesendet, gespeichert, eine Fehlermeldung) |
| das Bearbeitungsformular (`content/edit/...`) | an einen Entwurf und das Formular-Token der Session gebunden; geht vor jeder API-Anfrage an PHP (`edit form`) |
| ein zweiter Anmeldeschritt (Zwei-Faktor) | er lebt in der Session des Kernels |
| ein Warenkorb mit Versandzeile | der Link des Versand-Handlers ist nicht in der API (`session basket: a shipping line ...`) |
| die Merkliste ohne angemeldete Session | sie ist die Seite eines angemeldeten Benutzers |
| `user/register` beim ersten Besuch ohne Sitzungs-Cookie | die Cookie-Prüfung von PHP (die Weiterleitung nach `user/register/2`) |
| ein Kontaktformular auf einem Kernel ohne `Content.formFields` | die IDs seiner Eingaben sind unbekannt (`contact form: ...`) |
| eine Suche mit einem Vimeo- oder Dailymotion-Treffer oder einem Treffer einer Klasse, die die Inhalts-API nicht liefert | media zeichnet sie mit Daten, die die API nicht liefert |

Wer schon eine Session hat (Cookie `eZSESSID...` oder `is_logged_in`), bekommt das Formular „Passwort vergessen“ und
die Suchseite von PHP (`X-Exp-SSR-Reason: session form`): Das Formular muss das Formular-Token der Session tragen, und
die Treffer folgen den Leserechten des Besuchers. Die für eine Sitzung gezeichneten Seiten (Warenkorb, Merkliste,
Anmeldung, Profil, Registrierung) tragen dieses Token selbst.

## Ein Formular im eigenen Fork hinzufügen

1. Ein Formular wählen, das nichts aus der Session braucht: kein Formular-Token, kein Entwurfsobjekt, keine IDs, die
   nur PHP kennt. (Ein Formular, das sie braucht, wird für eine Sitzung gezeichnet, wie es `SESSION_KINDS` in
   `ssr/src/lib.ts` und `renderSession()` in `ssr/src/server.ts` tun: mit dem Cookie des Besuchers vom
   Sitzungs-Endpunkt gelesen, nie gecacht.)
2. Das Markup des media-Templates in eine Komponente übernehmen: dieselbe `action`, `method`, dieselben Feld- und
   Buttonnamen.
3. Es in `MODULE_PAGES` in `ssr/src/lib.ts` eintragen und in `ModuleBody` in `ssr/src/Document.tsx` rendern.
4. In `site.config.json` unter `enabledModules` einschalten, mit `exp:react:parity` vergleichen und die Session-Regel
   beibehalten.

Validierungsbibliotheken im Client (React Hook Form, Zod) können ein solches Formular nach der Hydration verbessern,
dürfen das native Absenden aber nicht ersetzen: Ohne JavaScript muss das Formular weiterhin senden.

## Stolperfallen

- **Nie ein Formular-Token in eine gecachte Seite schreiben.** Seiten werden zwischen Besuchern geteilt.
- **Nicht mit `fetch` an die Modul-Views des Kernels senden**; sie antworten mit HTML-Seiten, nicht mit JSON. Für
  Schreibzugriffe aus JavaScript die GraphQL-Mutationen über `@exponentialcms/write` verwenden, wie der Inline-Editor. (Das `fetch()` des Kontaktformulars ist die eine Ausnahme: Es bildet das Formular-Skript von media nach, das die HTML-Antwort des Kernels liest.)
- Die Feldnamen von media gehören zum Vertrag mit dem Kernel; ein umbenanntes Feld wird stillschweigend ignoriert.

## Siehe auch

- [Anmeldung und Sessions](anmeldung-und-sessions.md)
- [Sicherheit](sicherheit.md)
- [Annahmen und Grenzen](annahmen-und-grenzen.md)
- [Inline-Bearbeitung für Entwickler](inline-bearbeitung-fuer-entwickler.md)
