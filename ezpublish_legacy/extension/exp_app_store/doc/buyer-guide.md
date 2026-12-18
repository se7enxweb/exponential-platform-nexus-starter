# Buying apps: a guide for buyers

This guide is for the people who find, buy and install apps for an Exponential site: in the App Store tab of the
administration, or on the store sites appstore.exponential.earth and appstore.se7enx.com. It explains where to find
apps, how a purchase works, what a license gives you, and where your purchases are listed afterwards.

German: [ger-de/buyer-guide.md](ger-de/buyer-guide.md).

> Paid sales open when the stores' seller agreement, buyer terms and privacy update are published in English and
> German. Until then the stores run in test mode, and free apps install as always.

## 1. Finding apps in the admin

The App Store tab of the administration (`appstore/view/<page>`, policy `appstore/read`) has these pages:

| Page | Address | What it shows |
|---|---|---|
| Discover | `appstore/view/discover` | featured apps and the apps of the se7enxweb vendors first |
| Search | `appstore/view/search/(q)/<words>` | every app of the sources, all of Packagist.org included |
| Categories | `appstore/view/categories` | apps by category |
| Downloads | `appstore/view/downloads` | apps by downloads |
| Library | `appstore/view/library` | what this site has installed |
| Updates | `appstore/view/updates` | the installed version of each app against its newest release |
| History | `appstore/view/history` | every install, update, removal and rollback, with its log |

An app's page (`appstore/view/app-detail/(vendor)/<vendor>/(package)/<name>`) shows its versions, downloads, license,
requirements and the release notes of each release. When a store sells the app, the page also shows each store's
offer:

- the price, and whether it is a one-time purchase or a subscription;
- the warranty (at least 90 days of fixes);
- the support channel and the time to a first answer;
- the guarantees (see section 4);
- the registry whose licensed downloads the key opens.

"Not for sale on this store right now." means that the store does not sell the app (or not at the moment).

## 2. Buying from the admin

Buying needs the policy `appstore/buy`. Installing needs `appstore/install`. An administrator can have both.

1. On the app's page, press **Buy** next to the store's offer. The store's checkout opens (on
   appstore.exponential.earth or appstore.se7enx.com, the stores listed in `appstore.ini [Market] Stores[]`).
2. Choose the tier and the payment method, give your country (and a VAT id for a business), accept the terms and pay
   on the payment provider's page: card through Stripe (with Apple Pay and Google Pay), PayPal, or USDT on the TRON
   network. No card or wallet data reaches the store or your site.
3. After the payment the store sends you back to your site (`appstore/bought/...`). Your site collects the license key
   from that store, once, and keeps it in the secret store (Setup > Secrets) as
   **`appstore_license_<vendor>_<name>`**. A bundle's key is kept under each package of the bundle.
4. With `appstore/install` the app then installs itself with Composer on every node of the site; you follow the run on
   its page, as with any install. Without `appstore/install` the page says that an administrator installs it.

From then on the app's page says "Licensed", and every install and update of the app with Composer uses the key: the
registry is added to composer.json's repositories, and Composer gets the key for that run only. The key is never
written to a file or to the run's log.

### Without the policy appstore/buy

Users who may not buy see **Ask an administrator to buy it**. They can add a note ("Why this app"), and the request
goes by mail to the site's administrators (`[MailSettings] AdminEmail`), with the app, the price and the link.

## 3. Buying on a store site

You can also buy on the store's own pages:

- **appstore.exponential.earth** sells the apps of Exponential Partners;
- **appstore.se7enx.com** sells the apps of 7x Partners.

The two stores have their own catalogs, accounts and payouts; an app can be listed in both. An app's page
(`market/app/<id>`) shows the price, the warranty, the support, the guarantees, the seller score and the reviews.
After the payment the return page shows your license key **once**, and the receipt mail carries it once with the
install commands. Keep it safe.

To use a key bought on a store site in your site's App Store, add it under Setup > Secrets as
`appstore_license_<vendor>_<name>`. Installs and updates then work exactly as after a purchase from the admin. To
install by hand, see the licensing page of exp_app_market
([doc/licensing.md](https://github.com/se7enxweb/exp_app_market/blob/main/doc/licensing.md)).

## 4. Licenses, updates, refunds

- **Your license is bound to your account** on the store, and works on every site you own: there is no limit on
  sites. Do not share the key; the GPL code can be shared, the service cannot.
- **Updates.** A one-time purchase brings every version for life, unless the seller prices major upgrades (a discount
  for owners of the previous major version, or full price). The app's page states the seller's choice before you buy.
- **Subscriptions** renew monthly or yearly by themselves; you get a reminder before a renewal and can cancel at any
  time, and the subscription stays active to the end of the paid period. When a subscription ends, the app keeps
  working at the last version you received; downloads, updates and support stop until you renew.
- **The key is checked only on download.** Installed apps never phone home.
- **14-day money back.** Ask for a refund from your account page on the store within 14 days. The seller decides
  first and has 3 days; after that, or when you escalate a refusal, the store decides, and its decision is final.
- **Guarantees beyond 14 days:** a refund or a fix if the app does not do what its page says, or does not work with
  the Exponential, PHP and database versions the seller states; security fixes within 14 days during the warranty.
  If a seller disappears, the store takes over the security fixes, hands the app to another partner, or releases it as
  a free GPL community fork (escrow).
- **Warranty:** at least 90 days of defect fixes; the seller may give more. Each app page states its term.
- **After a refund** the license and its key are revoked: the next update is refused by the registry. The code you
  installed keeps running.

## 5. Where your purchases show

| Where | What |
|---|---|
| The store's account page, `market/account` ("Your apps") | purchases, licenses, invoices, refunds, subscriptions; refund requests, escalations, cancelling a subscription, signed download links |
| The Katalyst client area on my.se7enx.com ("Apps & licenses") | your purchases, licenses and invoices; your support tickets |
| The Library of your site's App Store, `appstore/view/library` | the apps installed on this site, bought ones included; an app's page says "Licensed" when the site holds its key |

A signed download link from the account page is valid for 24 hours and gives you the release's zip file, for an
installation without Composer.

Support tickets go to the store's help desk, in the seller's queue; the seller also answers by mail.

## See also

- [BUYING.md](BUYING.md): the technical flow and the settings of buying from the admin
- [INSTALLING_APPS.md](INSTALLING_APPS.md): how an install, update and rollback run on every node
- The licensing page: [exp_app_market doc/licensing.md](https://github.com/se7enxweb/exp_app_market/blob/main/doc/licensing.md)
- The registry page: [exp_package_registry doc/registry.md](https://github.com/se7enxweb/exp_package_registry/blob/main/doc/registry.md)
