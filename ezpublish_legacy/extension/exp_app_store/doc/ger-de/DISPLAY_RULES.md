# Anzeigeregeln: welche Apps der App Store zeigt

Englisch: [../DISPLAY_RULES.md](../DISPLAY_RULES.md)

Der App Store liest seine Apps aus Quellen: Packagist.org, die Exponential-Registry (packages.exponential.earth), ein
privates Composer-Repository. Eine Quelle kann Pakete jeder Art enthalten. Welche davon ein Besucher sieht,
entscheiden die Anzeigeregeln in `appstore.ini [DisplayRules]`. Sie gelten gleich auf jeder Oberfläche, auf der diese
Erweiterung läuft: appstore.se7enx.com, appstore.exponential.earth und der App Store in der Administration jeder Site.

Die Entscheidungen des Eigentümers hinter den Regeln (03.12.2026):

- eine Liste für alle drei Oberflächen und ein Pakettyp: `exponential-extension`. Ein Paket des ursprünglichen Typs
  `ezpublish-legacy-extension` wird zuerst mit dem neuen Typ neu veröffentlicht, bevor es erscheinen kann;
- nichts, was Exponential 6.0.15 standardmäßig installiert, wird angeboten, auf keiner Oberfläche;
- ein abgekündigtes Paket erscheint nirgends, auch nicht in Bibliothek und Updates einer Site, die es hat;
- ein Paket, das eine Site installiert hat und das nicht auf der Freigabeliste steht, bleibt in Bibliothek und Updates
  dieser Site, ohne Einschränkung;
- Anbieter außerhalb von 7x nur im Einzelfall, über die Freigabeliste;
- nur der Eigentümer gibt Änderungen der Freigabeliste frei. Ein neues Paket kommt über eine Anfrage, eine Prüfung und
  die Freigabe des Eigentümers (siehe „Ein Paket anfragen“ unten).

## Wofür die Regeln gelten

Jede Liste von Apps, die die Site noch nicht hat, läuft durch die Regeln, gleich aus welcher Quelle die Apps kommen:

- Entdecken (Empfohlen, Meistgeladen, die Regale der Kategorien), Kategorien, Downloads;
- die Suche. Solange die Regeln aktiv sind, durchsucht sie den Katalog des Stores nach den Regeln, und der Bereich
  „Ganz Packagist“ wird nicht angeboten;
- die Seite einer App. Eine App, die die Regeln ausblenden, hat keine Seite (404), außer die Site hat sie installiert;
- die kuratierten Einträge einer Store-Site (`[Curated]`). Ein Eintrag erscheint nur, wenn sein Paket die Regeln
  besteht.

Bibliothek und Updates zeigen, was die Site bereits installiert hat, freigegeben oder nicht, mit dem offiziellen
Status jeder App. Die einzige Ausnahme: ein abgekündigtes Paket fehlt auch dort.

Die Packagist-Quelle liest nur Pakete des Typs `exponential-extension` (`[Source_packagist] Types[]`), der Katalog
enthält also keine Bibliotheken, Kernel, Projektvorlagen oder Metapakete mehr.

### Kostenpflichtige Apps, die keine öffentliche Quelle führt

Eine kostenpflichtige App wird mit einem Lizenzschlüssel aus einer Registry geliefert, keine öffentliche Quelle führt
sie. Steht ein solches Paket auf `ApprovedPackages[]` und verkauft es ein Store aus `[Market] Stores`, baut der App Store
seine Karte aus der Antwort des Stores (`market/api/app`): Titel, Zusammenfassung, Preis und der Composer-Typ des Pakets
aus der Registry des Stores. Danach gelten die Regeln wie für jede andere App. So erscheint expmcp unter Entdecken in
beiden öffentlichen Stores und in der Administration.

## Die vier Kennzeichnungen

Jedes Paket gibt seinen offiziellen Status an:

| Status | Bedeutung | In den Listen des Stores |
| --- | --- | --- |
| **Supported** (unterstützt) | von 7x oder der Exponential Foundation als Teil der Plattform gepflegt, für die aktuelle Release-Linie veröffentlicht | sichtbar |
| **Approved** (zugelassen) | geprüft und für den Store angenommen, gepflegt von seinem Autor | sichtbar |
| **Official Community Project** (Community-Projekt) | auf Packagist und in den Registries veröffentlicht, von der Community gepflegt | in den Stores nie sichtbar (`ShowCommunity=enabled` lässt es durch, für später, im Einzelfall); ein installiertes bleibt in Bibliothek und Updates |
| **Deprecated** (abgekündigt) | nicht mehr empfohlen; meist durch ein anderes Paket ersetzt | nie sichtbar, auch nicht in Bibliothek und Updates |

Ein Paket gibt seinen Status in seinen Metadaten an. Nutzen Sie alle drei Stellen, damit der Status aus dem Paket,
aus Packagist und aus einer installierten Kopie lesbar ist:

- `composer.json`:
  ```json
  "extra": { "exponential": { "status": "supported" } }
  ```
  Ein abgekündigtes Paket ergänzt `"replaced-by": "vendor/name"`.
- `ezinfo.php`: `'Official status' => "Supported"` und für ein abgekündigtes Paket `'Replaced by' => "vendor/name"`.
  Die Werte sind `Supported`, `Approved`, `Community Project` und `Deprecated` (in der composer.json: `supported`,
  `approved`, `community`, `deprecated`).
- `extension.xml`: `<status>Supported</status>` in `<metadata>`.

Der App Store nimmt den ersten Status, den er findet:

1. `PackageStatus[<vendor/name>]`, die eigene Liste des Stores (sie geht vor, was ein Paket über sich selbst sagt);
2. die Metadaten des Pakets, wie die Quelle sie liefert (`extra.exponential.status`);
3. die auf dieser Site installierte Kopie (`ezinfo.php`, `extension.xml`, `composer.json`);
4. `ApprovedImpliesStatus` (Standard `approved`) für ein Paket auf `ApprovedPackages[]`, das keinen Status angibt.

## Die Regeln in ihrer Reihenfolge

Die erste Regel, die eine App ausblendet, wird als Grund genannt.

| # | Regel | Einstellungen | Blendet aus |
| --- | --- | --- | --- |
| 1 | exclude-package | `ExcludePackages[]` | genau diese Namen |
| 2 | default-installed | `DefaultInstalledPackages[]`, `HideKernelRequirements`, `KernelPackages[]`, `ExclusionMode`, `ComponentPatterns[]` | Pakete, die jede Installation schon hat |
| 3 | exclude-pattern | `ExcludePatterns[]` | Namen, die auf ein Glob-Muster oder einen regulären Ausdruck passen |
| 4 | exclude-type | `ExcludeTypes[]` | diese Composer-Typen |
| 5 | platform-bundle | `ShowPlatformBundles`, `PlatformBundleTypes[]`, `PlatformBundlePatterns[]` | Bundles von eZ Platform, Ibexa und Exponential Platform (Typen symfony-bundle, ezplatform-bundle, ibexa-bundle; Namen wie se7enxweb/exponential-platform*, */*-bundle, ezsystems/*, ibexa/*, netgen/*-bundle): derzeit nicht angeboten |
| 6 | type | `AllowLegacyType`, `AllowClientApps` | jeden Typ außer `exponential-extension` (und `ezpublish-legacy-extension`, wenn `AllowLegacyType=enabled`, und `exponential-client-app`, solange `AllowClientApps=enabled`) |
| 7 | status | `AllowedStatuses[]`, `PackageStatus[]`, `ReplacedBy[]`, `ApprovedImpliesStatus` | einen anderen Status als Supported oder Approved, oder gar keinen. Deprecated immer |
| 8 | approval | `RequireApproval`, `ApprovedPackages[]` | mit `RequireApproval=enabled` alles, was nicht auf der Freigabeliste steht |

`Enabled=disabled` schaltet alle Regeln ab. Der Store zeigt dann jede App seiner Quellen, wie vor 1.1.1.

### Die Freigabeliste

`RequireApproval=enabled` ist der Standard. Nur die Pakete auf `ApprovedPackages[]` werden gezeigt. Die Liste wird
vom Eigentümer geprüft. Ein Paket auf der Liste muss trotzdem die Regeln 1 bis 7 bestehen: Eine Freigabe macht eine
Bibliothek, ein abgekündigtes Paket oder ein Paket, das jede Site schon hat, nicht sichtbar.

### Standardmäßig installierte Pakete

Diese Pakete kommen mit jeder Installation, deshalb bietet der Store sie nicht an:

- `DefaultInstalledPackages[]`: wird pro Release-Linie gepflegt. Für Exponential 6.0.15 sind das die eigenen
  se7enxweb-Abhängigkeiten des Kernels (`require` der composer.json von `se7enxweb/exponential` auf main, 49 Pakete,
  darunter exp_app_store und ezupdate) und jedes se7enxweb-Paket der vier php-floor-Linien (42 weitere, darunter
  git_manager);
- mit `HideKernelRequirements=enabled` (Standard) zusätzlich alles, was `composer.json` und `composer.lock` dieser
  Installation als Abhängigkeit eines der `KernelPackages[]` (`se7enxweb/exponential` und
  `se7enxweb/exponential-php-floor`) führen, und diese Pakete selbst. So werden die Pakete der PHP-Untergrenze
  erfasst, die die Installation tatsächlich nutzt.

`ExclusionMode` bestimmt, wie diese Liste mit der Freigabeliste zusammenwirkt:

- `separate` (Standard): eine eigene Regel vor der Freigabeliste. Ein standardmäßig installiertes Paket bleibt
  ausgeblendet, auch wenn `ApprovedPackages[]` es nennt, und auch bei `RequireApproval=disabled`.
- `combined`: die Liste wirkt nur über die Freigabeliste. Die wirksame Freigabeliste ist dann `ApprovedPackages[]`
  ohne die standardmäßig installierten Pakete. Bei `RequireApproval=disabled` blendet sie nichts aus.

Die php-floor-Pakete je PHP-Untergrenze (php-floor 1.3.16, 03.12.2026):

| php-floor-Linie | PHP | ergänzte se7enxweb-Pakete |
| --- | --- | --- |
| 1.0 | 7.4 | 8 (bccie, cjw_newsletter, expwt, ezodf, eztags, git_manager, syndication, twig) |
| 1.1 | 8.0 | 43 |
| 1.2 | 8.1 bis 8.3 | 42 |
| 1.3 | ab 8.4 | 42 |

Die Kernel-Dokumentation führt sie namentlich auf (`doc/ger-de/supported-extensions.md` im Kernel). Um die Listen
neu zu erzeugen, lesen Sie die composer.json des Kernels zusammen mit dem neuesten Release jeder php-floor-Linie auf
Packagist.

### Komponentenpakete (Zeta Components und expcomponents)

`ComponentPatterns[]` nennt die Komponentenbibliotheken: `zetacomponents/*`, `se7enxweb/ezc*` und
`se7enxweb/expcomponents*`. Ein standardmäßig installiertes Komponentenpaket ist in beiden Modi immer ausgeblendet.
Ein nicht standardmäßig installiertes wird wie jedes andere Paket behandelt. Es erscheint nur, wenn es Typ-, Status-
und Freigabeprüfung besteht, also nie als reine Bibliothek (Typ `library`).

### Ausschluss in großen Mengen

- `ExcludePatterns[]`: ein Glob-Muster (`*`, `?`, `[..]`) wie `zetacomponents/*`, oder ein regulärer Ausdruck zwischen
  zwei gleichen Begrenzern (`/../`, `#..#`, `~..~`, mit Flags) wie `#^se7enxweb/(ezc|expcomponents)#`. Geprüft wird
  `vendor/name`. Ein regulärer Ausdruck, der nicht kompiliert, passt nie, und das Panel „Anzeigeregeln“ führt ihn auf.
- `ExcludeTypes[]`: Composer-Typen, etwa `metapackage`.
- `ExcludePackages[]`: genaue Namen. Wird zuerst geprüft und geht damit allem vor, auch der Freigabeliste.

## Die Regeln in der Administration

App Store > Information > **Anzeigeregeln** (nur lesend) zeigt:

- wie viele Apps die Quellen enthalten, wie viele sichtbar und wie viele ausgeblendet sind;
- jede Regel mit ihren Einstellungen, dem geltenden Wert und der Zahl der Apps, die sie ausblendet (eine App, die
  mehrere Regeln ausblenden, zählt bei der ersten);
- eine Abfrage „Warum wird ein Paket gezeigt oder ausgeblendet?“. Mit `vendor/name` erhalten Sie die Entscheidung, den
  offiziellen Status und seine Herkunft und das Ergebnis jeder Regel in ihrer Reihenfolge. Die Adresse der Antwort ist
  `appstore/view/information/(vendor)/<vendor>/(package)/<name>`.

## Ein Paket anfragen

Der Weg in den Store (Eigentümer, 03.12.2026):

1. **Anfrage.** Wer auf einer Store-Site angemeldet ist, fragt unter `market/listing` (appstore.exponential.earth oder
   appstore.se7enx.com) nach einem Paket: `vendor/name` und warum. Pro Paket eine offene Anfrage. Das Team des Stores
   erhält ein Ticket (`[Support] StaffQueue` von exp_app_market).
2. **Prüfung.** Das Team oder ein KI-Prüfer prüft den Typ (`exponential-extension`), den im Paket angegebenen
   offiziellen Status, den Code und die Tests und hält das Ergebnis als „reviewed“ mit den Befunden fest, oder als
   „refused“. Der Reiter Requests der Market-Administration (`market/admin/requests`) zeigt jede Anfrage mit dem, was
   der App Store gerade über das Paket sagt (sichtbar oder ausgeblendet, und durch welche Regel).
3. **Freigabe durch den Eigentümer.** Nur der Eigentümer gibt frei. Das Paket kommt auf `ApprovedPackages[]` (in dieser
   Datei für alle Sites oder in der Überschreibung einer Site), und die Anfrage wird als „approved“ markiert.
4. **Sichtbar.** Nach dem Leeren der Caches erscheint das Paket auf jeder Oberfläche mit der neuen Liste.

Die Anfragen stehen im Ereignisprotokoll des Market (`expmkt_event`, Typen `listing_request` und `listing_step`), ohne
eigene Tabelle.

## Die geltende Liste mit 1.1.1

`RequireApproval=enabled`, und auf `ApprovedPackages[]`, wie der Eigentümer sie am 03.12.2026 für heute festgelegt hat,
bis er die fertige offizielle Statusliste (etwa 50 Pakete) freigibt:

| Paket | Kennzeichnung |
| --- | --- |
| se7enxweb/sevenx_payment_stripe | Supported |
| se7enxweb/sevenx_paypal | Supported |
| se7enxweb/ezauthorize | Approved |
| se7enxweb/sevenx_valkey_cache | Supported |
| se7enxweb/sevenx_valkey | Supported |
| se7enxweb/ticketsystem | Supported |
| se7enxweb/ezpm | Supported |
| se7enxweb/adminaid | Approved |
| se7enxweb/bcurlaliaswithdash | Approved |
| se7enxweb/cjw-bootstrap5 | Supported |
| se7enxweb/expmcp | kostenpflichtige App, in beiden Stores verkauft |

Alle elf sind vom Typ exponential-extension, keines wird von Exponential 6.0.15 standardmäßig installiert, und keines
steht auf einer Ausschlussliste. Bis jedes Paket seinen Status selbst angibt, trägt `PackageStatus[]` die
Kennzeichnung. exp_app_store, ezupdate und git_manager werden standardmäßig installiert und stehen deshalb nicht auf der
Liste. Ein Paket, das eine Installation über ihre eigene composer.json verlangt, blendet `HideKernelRequirements` dort
zusätzlich aus (auf einer Site, die sevenx_payment_stripe selbst verlangt, erscheint es in deren Administration nicht).

## Eine lange Freigabeliste

Die Liste soll auf etwa 250 Pakete wachsen. Die Seiten bleiben auch dann schnell:

- der Katalog wird einmal aus den Quellen gebaut und bis zur nächsten Aktualisierung in
  `<var>/appstore/catalogue.json` gehalten; die Regeln filtern ihn einmal pro Anfrage im Speicher;
- die freigegebenen Apps, die kein Quellkatalog enthält (anderer Anbieter, kostenpflichtige App), stehen in
  `<var>/appstore/approved-extras.json`: eine Seite nimmt die Datei, wie sie ist, und baut sie nur neu, wenn sich die
  Liste solcher Namen ändert; der Aktualisierungs-Timer erneuert sie (`bin/php/appstore.php refresh`);
- eine Seite wartet nie auf eine Quelle, wenn eine Antwort im Cache liegt (`[Cache] RequestFetch=missing`);
- Entdecken zeigt höchstens zwölf Apps pro Regal, Kategorien, Downloads und Suche sind seitenweise
  (`[AppStore] PerPage`, `DownloadsPerPage`).

## Einstellungen

Alle stehen in `appstore.ini [DisplayRules]`. Die ausgelieferte Datei erklärt jede Einstellung an Ort und Stelle.

| Einstellung | Standard | |
| --- | --- | --- |
| `Enabled` | enabled | die Regeln überhaupt |
| `RequireApproval` | enabled | nur `ApprovedPackages[]` |
| `ApprovedPackages[]` | die elf oben | die Freigabeliste (nur der Eigentümer ändert sie) |
| `AllowLegacyType` | disabled | `ezpublish-legacy-extension` durch die Typprüfung lassen (Eigentümer: nie; neu veröffentlichen) |
| `AllowClientApps` | enabled | Apps für Smartphone, Desktop und Browser (`exponential-client-app`, Quelltyp `apps`) durch die Typprüfung lassen. Sie werden mit ihren Downloads gelistet und nie installiert. |
| `AllowedStatuses[]` | supported, approved | deprecated ist nie erlaubt |
| `ShowCommunity` | disabled | Official Community Projects durch die Statusprüfung lassen |
| `PackageStatus[<name>]` | die Kennzeichnungen der zehn, exp_app_store und exp_app_market | die eigene Statusliste des Stores |
| `ReplacedBy[<name>]` | - | was ein abgekündigtes Paket ersetzt |
| `ApprovedImpliesStatus` | approved | Status eines freigegebenen Pakets ohne eigene Angabe; leer: es muss einen angeben |
| `ExclusionMode` | separate | separate oder combined |
| `DefaultInstalledPackages[]` | 6.0.15: die 49 se7enxweb-Abhängigkeiten des Kernels und die 42 php-floor-Pakete | pro Release-Linie |
| `HideKernelRequirements` | enabled | zusätzlich composer.json und composer.lock lesen |
| `KernelPackages[]` | se7enxweb/exponential, se7enxweb/exponential-php-floor | deren Abhängigkeiten zählen |
| `ComponentPatterns[]` | zetacomponents/\*, se7enxweb/ezc\*, se7enxweb/expcomponents\* | Komponentenbibliotheken |
| `ExcludePatterns[]` | - | Glob-Muster oder regulärer Ausdruck |
| `ExcludeTypes[]` | - | Composer-Typen |
| `ExcludePackages[]` | - | genaue Namen |
| `ShowPlatformBundles` | disabled | Bundles von eZ Platform, Ibexa und Exponential Platform anbieten (später) |
| `PlatformBundleTypes[]`, `PlatformBundlePatterns[]` | symfony-bundle, ezplatform-bundle, ibexa-bundle; acht Namensmuster | was als Plattform-Bundle gilt |

Um eine Einstellung nur für eine Store-Site zu ändern, überschreiben Sie sie in der `appstore.ini.append.php` dieses
Siteaccess. Leeren Sie danach den INI- und den Template-Cache.
