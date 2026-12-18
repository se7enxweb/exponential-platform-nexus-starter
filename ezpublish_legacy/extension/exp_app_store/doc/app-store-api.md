# The App Store API (feature set appstore)

**What this is.** On an Exponential kernel with the API contract's operation catalogue (6.0.15 and later), exp_app_store
adds the feature set `appstore`: the App Store's catalogue, an app's page, the buyer's purchases and license keys and
the site's install runs as typed operations of the content REST API and of GraphQL, in the OpenAPI document and the
SDL, generated clients included (`@exponentialcms/api/appstore`).

| Operation | REST (below `/api/content/v1/appstore`) | GraphQL | Who | What |
|---|---|---|---|---|
| `appstore.categories` | `GET /categories` | `appstoreCategories` | everybody | the categories with the number of apps the display rules show |
| `appstore.catalogue` | `GET /apps[?q=&category=&status=&paid=&limit=&offset=]` | `appstoreCatalogue` | everybody | the catalogue in the store's order (Supported, Approved, then downloads); `status` is the official status (supported, approved, community) |
| `appstore.app` | `GET /apps/{vendor}/{package}` | `appstoreApp` | everybody | one app: stable releases (at most 20) with their PHP constraint and whether this site's PHP meets it, license, homepage, the stores that sell it with their price |
| `appstore.purchases` | `GET /purchases` | `appstorePurchases` | signed-in users | the apps the requester bought for this site; every purchase with `appstore/install` |
| `appstore.licenses` | `GET /licenses` | `appstoreLicenses` | signed-in users | the license keys of those purchases, masked (`********` and the last four characters) |
| `appstore.installStatus` | `GET /runs[?package=&run=&limit=]` | `appstoreInstallStatus` | `appstore/install` | install, update, remove and rollback runs, newest first, with state and progress |

The API only reads. Buying (the store's checkout, `appstore/buy`) and installing (`appstore/install`) stay in the
administration; paid sales stay off until the market's legal texts are approved.

**Off by default.** exp_app_store registers the provider (`settings/rest.ini.append.php`); a siteaccess switches the set
on:

```ini
# settings/override/rest.ini.append.php
[ApiOperationSettings]
EnabledSetList[]=appstore
```

## Examples

```bash
curl -s 'https://www.example.com/api/content/v1/appstore/apps?q=newsletter&status=supported&limit=5'
curl -s https://www.example.com/api/content/v1/appstore/apps/se7enxweb/ticketsystem
curl -s -H 'Authorization: Bearer expk_...' https://www.example.com/api/content/v1/appstore/licenses
```

```graphql
{ appstoreApp(vendor: "se7enxweb", package: "ticketsystem") { title latest status versions { version php phpCompatible } offers { store priceText } } }
```

## Who sees what

- The catalogue and an app's page pass the display rules (`[DisplayRules]`, [DISPLAY_RULES.md](DISPLAY_RULES.md))
  exactly like the store's own pages: an app the rules hide answers 404 (to a holder of `appstore/read` it is answered
  while this site has it installed, as on the Library page).
- What this site has installed (`installed`, `hasUpdate`, `licensed`) is answered only to signed-in holders of
  `appstore/read`; a public request gets `null` and `false`.
- A purchase belongs to the user who came back from the store's checkout (recorded with the license from 1.1.8 on).
  Purchases claimed before 1.1.8 have no buyer and are seen by holders of `appstore/install` only.
- A license key is never answered in full: it went into the secret store (expSecrets) once, at the checkout.
- A run is answered without its specification (repository addresses, the name of a key secret), its node results
  and its log.

The catalogue comes from the sources' cached answers, as the store's pages do (`[Cache] RequestFetch`); a source that
is not cached yet is asked once. The answers carry the cache tag `exp-appstore`.

## Errors

| HTTP | `code` | When |
|---|---|---|
| 401 / 403 | `unauthorized` / `forbidden` | purchases and licenses without signing in; runs without `appstore/install` |
| 404 | `not_found` | no such app, an app the display rules hide, no such run, or the set is off |

## Tests

`tests/unit/ApiOperationsTest.php` (phpunit, without the kernel): descriptors, catalogue filters, installed versions
only with `appstore/read`, purchases of their buyer, masked keys, a run without its specification.
