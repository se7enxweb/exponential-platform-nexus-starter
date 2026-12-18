# Die App-Store-API (Bereich appstore)

**Worum es geht.** Auf einem Exponential-Kernel mit dem Operationskatalog des API-Vertrags (6.0.15 und später) fügt
exp_app_store den Bereich `appstore` hinzu: den Katalog des App Stores, die Seite einer App, die Käufe und
Lizenzschlüssel des Käufers und die Installationsläufe der Site als typisierte Operationen der Content-REST-API und von
GraphQL, im OpenAPI-Dokument und im SDL, generierte Clients eingeschlossen (`@exponentialcms/api/appstore`).

| Operation | REST (unter `/api/content/v1/appstore`) | GraphQL | Wer | Was |
|---|---|---|---|---|
| `appstore.categories` | `GET /categories` | `appstoreCategories` | alle | die Kategorien mit der Zahl der Apps, die die Anzeigeregeln zeigen |
| `appstore.catalogue` | `GET /apps[?q=&category=&status=&paid=&limit=&offset=]` | `appstoreCatalogue` | alle | der Katalog in der Reihenfolge des Stores (Supported, Approved, dann Downloads); `status` ist der offizielle Status |
| `appstore.app` | `GET /apps/{vendor}/{package}` | `appstoreApp` | alle | eine App: stabile Releases (höchstens 20) mit PHP-Bedingung und ob das PHP dieser Site sie erfüllt, Lizenz, Homepage, die Stores, die sie verkaufen, mit Preis |
| `appstore.purchases` | `GET /purchases` | `appstorePurchases` | angemeldete Benutzer | die Apps, die der Anfragende für diese Site gekauft hat; alle Käufe mit `appstore/install` |
| `appstore.licenses` | `GET /licenses` | `appstoreLicenses` | angemeldete Benutzer | die Lizenzschlüssel dieser Käufe, maskiert (`********` und die letzten vier Zeichen) |
| `appstore.installStatus` | `GET /runs[?package=&run=&limit=]` | `appstoreInstallStatus` | `appstore/install` | Installations-, Update-, Entfernungs- und Rücknahmeläufe, neueste zuerst, mit Zustand und Fortschritt |

Die API liest nur. Kaufen (der Checkout des Stores, `appstore/buy`) und Installieren (`appstore/install`) bleiben in der
Administration; bezahlte Verkäufe bleiben aus, bis die Rechtstexte des Marktes freigegeben sind.

**Standardmäßig aus.** exp_app_store registriert den Anbieter (`settings/rest.ini.append.php`); ein Siteaccess
schaltet den Bereich ein:

```ini
# settings/override/rest.ini.append.php
[ApiOperationSettings]
EnabledSetList[]=appstore
```

## Wer was sieht

- Katalog und App-Seite durchlaufen die Anzeigeregeln (`[DisplayRules]`) genau wie die Seiten des Stores: eine App,
  die die Regeln verbergen, ergibt 404 (für Inhaber von `appstore/read`, solange diese Site sie installiert hat, wird
  sie geliefert, wie in der Bibliothek).
- Was diese Site installiert hat (`installed`, `hasUpdate`, `licensed`), nur für angemeldete Inhaber von
  `appstore/read`; eine öffentliche Anfrage erhält `null` und `false`.
- Ein Kauf gehört dem Benutzer, der vom Checkout des Stores zurückkam (ab 1.1.8 mit der Lizenz gespeichert). Käufe
  vor 1.1.8 haben keinen Käufer und sind nur für Inhaber von `appstore/install` sichtbar.
- Ein Lizenzschlüssel wird nie vollständig geliefert: er ging beim Checkout einmal in den Secret-Store (expSecrets).
- Ein Lauf wird ohne seine Spezifikation (Repository-Adressen, Name eines Schlüssel-Secrets), Knotenergebnisse und
  Protokoll geliefert.

## Fehler

| HTTP | `code` | Wann |
|---|---|---|
| 401 / 403 | `unauthorized` / `forbidden` | Käufe und Lizenzen ohne Anmeldung; Läufe ohne `appstore/install` |
| 404 | `not_found` | keine solche App, eine von den Anzeigeregeln verborgene App, kein solcher Lauf, oder der Bereich ist aus |
