# Apps kaufen: ein Leitfaden für Käufer

Dieser Leitfaden ist für alle, die Apps für eine Exponential-Website finden, kaufen und installieren: im Reiter App
Store der Administration oder auf den Store-Websites appstore.exponential.earth und appstore.se7enx.com. Er erklärt, wo
Sie Apps finden, wie ein Kauf abläuft, was eine Lizenz Ihnen gibt und wo Ihre Käufe danach aufgeführt sind.

Die Oberfläche ist noch überwiegend auf Englisch; Schaltflächen und Seiten stehen hier so, wie die Administration sie
zeigt.

English: [../buyer-guide.md](../buyer-guide.md).

> Bezahlte Verkäufe öffnen, sobald die Verkäufervereinbarung, die Käuferbedingungen und die Ergänzung der
> Datenschutzerklärung der Stores auf Englisch und Deutsch veröffentlicht sind. Bis dahin laufen die Stores im
> Testmodus, und kostenlose Apps lassen sich wie immer installieren.

## 1. Apps in der Administration finden

Der Reiter App Store der Administration (`appstore/view/<Seite>`, Richtlinie `appstore/read`) hat diese Seiten:

| Seite | Adresse | Was sie zeigt |
|---|---|---|
| Discover | `appstore/view/discover` | empfohlene Apps, die Apps der se7enxweb-Anbieter zuerst |
| Search | `appstore/view/search/(q)/<Wörter>` | alle Apps der Quellen, ganz Packagist.org eingeschlossen |
| Categories | `appstore/view/categories` | Apps nach Kategorie |
| Downloads | `appstore/view/downloads` | Apps nach Downloads |
| Library | `appstore/view/library` | was diese Website installiert hat |
| Updates | `appstore/view/updates` | die installierte Version jeder App gegenüber ihrer neuesten Version |
| History | `appstore/view/history` | jede Installation, Aktualisierung, Entfernung und Rücknahme, mit Protokoll |

Die Seite einer App (`appstore/view/app-detail/(vendor)/<Anbieter>/(package)/<Name>`) zeigt ihre Versionen, Downloads,
Lizenz, Voraussetzungen und die Versionshinweise jeder Version. Verkauft ein Store die App, zeigt die Seite auch das
Angebot jedes Stores:

- den Preis und ob es ein einmaliger Kauf oder ein Abonnement ist;
- die Garantiezeit (mindestens 90 Tage Fehlerbehebung);
- den Support-Kanal und die Zeit bis zur ersten Antwort;
- die Garantien (siehe Abschnitt 4);
- die Registry, deren lizenzierte Downloads der Schlüssel öffnet.

„Not for sale on this store right now." heißt, dass der Store die App nicht (oder gerade nicht) verkauft.

## 2. Aus der Administration kaufen

Zum Kaufen braucht es die Richtlinie `appstore/buy`, zum Installieren `appstore/install`. Ein Administrator kann beide
haben.

1. Drücken Sie auf der Seite der App neben dem Angebot des Stores **Buy**. Der Checkout des Stores öffnet sich (auf
   appstore.exponential.earth oder appstore.se7enx.com, den Stores aus `appstore.ini [Market] Stores[]`).
2. Wählen Sie die Stufe und die Zahlungsart, geben Sie Ihr Land an (und als Unternehmen eine USt-IdNr.), akzeptieren
   Sie die Bedingungen und bezahlen Sie auf der Seite des Zahlungsanbieters: Karte über Stripe (mit Apple Pay und
   Google Pay), PayPal oder USDT im TRON-Netz. Weder Karten- noch Wallet-Daten erreichen den Store oder Ihre Website.
3. Nach der Zahlung schickt der Store Sie zu Ihrer Website zurück (`appstore/bought/...`). Ihre Website holt den
   Lizenzschlüssel einmal bei diesem Store ab und legt ihn im Geheimnisspeicher ab (Setup > Secrets), als
   **`appstore_license_<vendor>_<name>`**. Der Schlüssel eines Bundles wird für jedes Paket des Bundles abgelegt.
4. Mit `appstore/install` installiert sich die App danach selbst mit Composer auf jedem Knoten der Website; Sie
   verfolgen den Lauf auf seiner Seite wie jede Installation. Ohne `appstore/install` sagt die Seite, dass ein
   Administrator sie installiert.

Von da an zeigt die Seite der App „Licensed", und jede Installation und Aktualisierung der App mit Composer verwendet
den Schlüssel: Die Registry kommt zu den `repositories` der composer.json, und Composer erhält den Schlüssel nur für
diesen Lauf. Der Schlüssel wird nie in eine Datei oder in das Protokoll des Laufs geschrieben.

### Ohne die Richtlinie appstore/buy

Wer nicht kaufen darf, sieht **Ask an administrator to buy it**. Eine Notiz („Why this app") ist möglich; die Anfrage
geht per Mail an die Administratoren der Website (`[MailSettings] AdminEmail`), mit der App, dem Preis und dem Link.

## 3. Auf einer Store-Website kaufen

Sie können auch auf den Seiten des Stores selbst kaufen:

- **appstore.exponential.earth** verkauft die Apps der Exponential Partner;
- **appstore.se7enx.com** verkauft die Apps der 7x Partner.

Die beiden Stores haben eigene Kataloge, Konten und Auszahlungen; eine App kann in beiden angeboten werden. Die Seite
einer App (`market/app/<id>`) zeigt Preis, Garantiezeit, Support, Garantien, die Verkäuferbewertung und die
Rezensionen. Nach der Zahlung zeigt die Rückkehrseite Ihren Lizenzschlüssel **einmal**, und die Quittungsmail enthält
ihn einmal, mit den Befehlen zur Installation. Bewahren Sie ihn sicher auf.

Um einen auf einer Store-Website gekauften Schlüssel im App Store Ihrer Website zu verwenden, legen Sie ihn unter
Setup > Secrets als `appstore_license_<vendor>_<name>` an. Installationen und Aktualisierungen laufen dann genau wie
nach einem Kauf aus der Administration. Für eine Installation von Hand siehe die Lizenzseite von exp_app_market
([doc/ger-de/licensing.md](https://github.com/se7enxweb/exp_app_market/blob/main/doc/ger-de/licensing.md)).

## 4. Lizenzen, Updates, Erstattungen

- **Ihre Lizenz ist an Ihr Konto** im Store gebunden und gilt auf jeder Website, die Ihnen gehört: Die Zahl der
  Websites ist nicht begrenzt. Geben Sie den Schlüssel nicht weiter; den GPL-Code dürfen Sie weitergeben, den Dienst
  nicht.
- **Updates.** Ein einmaliger Kauf bringt lebenslang jede Version, es sei denn, der Verkäufer berechnet neue
  Hauptversionen (ein Rabatt für Besitzer der vorigen Hauptversion oder der volle Preis). Die Seite der App nennt die
  Wahl des Verkäufers vor dem Kauf.
- **Abonnements** verlängern sich monatlich oder jährlich von selbst; vor einer Verlängerung kommt eine Erinnerung.
  Sie können jederzeit kündigen, und das Abonnement bleibt bis zum Ende des bezahlten Zeitraums aktiv. Endet ein
  Abonnement, läuft die App in der zuletzt erhaltenen Version weiter; Downloads, Updates und Support ruhen bis zur
  Verlängerung.
- **Der Schlüssel wird nur beim Download geprüft.** Installierte Apps melden sich nie beim Store.
- **14 Tage Geld zurück.** Fordern Sie eine Erstattung innerhalb von 14 Tagen auf Ihrer Kontoseite im Store an. Zuerst
  entscheidet der Verkäufer, er hat 3 Tage Zeit; danach, oder wenn Sie eine Ablehnung eskalieren, entscheidet der Store,
  und seine Entscheidung ist endgültig.
- **Garantien über 14 Tage hinaus:** eine Erstattung oder eine Korrektur, wenn die App nicht tut, was ihre Seite sagt,
  oder nicht mit den Exponential-, PHP- und Datenbankversionen läuft, die der Verkäufer angibt; Sicherheitskorrekturen
  innerhalb von 14 Tagen während der Garantiezeit. Verschwindet ein Verkäufer, übernimmt der Store die
  Sicherheitskorrekturen, übergibt die App einem anderen Partner oder veröffentlicht sie als freien GPL-Community-Fork
  (Treuhand).
- **Garantiezeit:** mindestens 90 Tage Fehlerbehebung; der Verkäufer kann mehr geben. Jede App-Seite nennt ihre Dauer.
- **Nach einer Erstattung** werden die Lizenz und ihr Schlüssel widerrufen: Das nächste Update lehnt die Registry ab.
  Der installierte Code läuft weiter.

## 5. Wo Ihre Käufe erscheinen

| Wo | Was |
|---|---|
| Die Kontoseite des Stores, `market/account` („Your apps") | Käufe, Lizenzen, Rechnungen, Erstattungen, Abonnements; Erstattungsanfragen, Eskalationen, Kündigung eines Abonnements, signierte Download-Links |
| Der Katalyst-Kundenbereich auf my.se7enx.com („Apps & licenses") | Ihre Käufe, Lizenzen und Rechnungen; Ihre Support-Tickets |
| Die Library des App Stores Ihrer Website, `appstore/view/library` | die auf dieser Website installierten Apps, gekaufte eingeschlossen; die Seite einer App zeigt „Licensed", wenn die Website ihren Schlüssel hat |

Ein signierter Download-Link der Kontoseite gilt 24 Stunden und liefert die ZIP-Datei der Version, für eine
Installation ohne Composer.

Support-Tickets gehen an den Helpdesk des Stores, in die Warteschlange des Verkäufers; der Verkäufer antwortet auch per
Mail.

## Siehe auch

- [BUYING.md](../BUYING.md): der technische Ablauf und die Einstellungen des Kaufs aus der Administration (Englisch)
- [INSTALLING_APPS.md](../INSTALLING_APPS.md): wie eine Installation, Aktualisierung und Rücknahme auf jedem Knoten läuft (Englisch)
- Die Lizenzseite: [exp_app_market doc/ger-de/licensing.md](https://github.com/se7enxweb/exp_app_market/blob/main/doc/ger-de/licensing.md)
- Die Registry-Seite: [exp_package_registry doc/ger-de/registry.md](https://github.com/se7enxweb/exp_package_registry/blob/main/doc/ger-de/registry.md)
