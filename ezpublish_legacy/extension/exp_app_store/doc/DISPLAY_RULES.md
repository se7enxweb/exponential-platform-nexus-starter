# Display rules: which apps the App Store shows

German: [ger-de/DISPLAY_RULES.md](ger-de/DISPLAY_RULES.md)

The App Store reads its apps from sources: Packagist.org, the Exponential registry (packages.exponential.earth), a
private Composer repository. A source can hold any kind of package. The display rules in `appstore.ini
[DisplayRules]` decide which of them a visitor sees. They apply in the same way on every surface that runs this
extension: appstore.se7enx.com, appstore.exponential.earth, and the App Store in each site's administration.

The owner's decisions behind the rules (2026-12-03):

- one list for all three surfaces, and one package type: `exponential-extension`. A package of the original type
  `ezpublish-legacy-extension` is re-released with the new type before it can show;
- nothing that Exponential 6.0.15 installs by default is offered, on any surface;
- a deprecated package is shown nowhere, not even in the Library or Updates of a site that has it;
- a package a site installed that is not on the allow list stays in that site's Library and Updates, without limits;
- third-party vendors only case by case, through the allow list;
- only the owner approves a change of the allow list. A new package comes through a listing request, a review, and the
  owner's approval (see "Asking for a package" below).

## What the rules cover

Every list of apps that the site does not already have passes through the rules, whatever source the apps come from:

- Discover (Featured, Most downloaded, and the category shelves), Categories, Downloads;
- Search. While the rules are on, a search covers the store's catalogue after the rules, and the "All of Packagist"
  scope is not offered;
- an app's own page. An app the rules hide has no page (404), unless this site has it installed;
- the curated entries of a store site (`[Curated]`). An entry shows only when its package passes the rules.

Library and Updates list what this site already has installed, approved or not, with each app's official status. The
one exception: a deprecated package is left out there too.

The Packagist source reads only packages of type `exponential-extension` (`[Source_packagist] Types[]`), so the
catalogue itself no longer holds libraries, kernels, skeletons or metapackages.

### Paid apps no public source lists

A paid app is delivered from a registry with a license key, so no public source lists it. When such a package is on
`ApprovedPackages[]` and a store of `[Market] Stores` sells it, the App Store builds its card from the store's answer
(`market/api/app`): title, summary, price, and the package's Composer type from the store's registry. The rules then
apply to it like to any other app. This is how expmcp shows in Discover on both public stores and in the admin.

## The four labels

Every package states its official status:

| Status | Meaning | On the store's lists |
| --- | --- | --- |
| **Supported** | Maintained by 7x or the Exponential Foundation as part of the platform, released for the current release line | shown |
| **Approved** | Reviewed and accepted for the store, maintained by its author | shown |
| **Official Community Project** | Published on Packagist and the registries, maintained by the community | never shown in the stores (`ShowCommunity=enabled` lets it through, for later, case by case); an installed one stays in Library and Updates |
| **Deprecated** | No longer recommended; usually replaced by another package | never shown, not even in Library and Updates |

A package states its status in its metadata. Use all three places, so that the status is readable from the package,
from Packagist and from an installed copy:

- `composer.json`:
  ```json
  "extra": { "exponential": { "status": "supported" } }
  ```
  A deprecated package adds `"replaced-by": "vendor/name"`.
- `ezinfo.php`: `'Official status' => "Supported"` and, for a deprecated one, `'Replaced by' => "vendor/name"`.
  The values are `Supported`, `Approved`, `Community Project` and `Deprecated` (in composer.json: `supported`,
  `approved`, `community`, `deprecated`).
- `extension.xml`: `<status>Supported</status>` inside `<metadata>`.

The App Store takes the first status it finds:

1. `PackageStatus[<vendor/name>]`, the store's own list (it overrides what a package says about itself);
2. the package's metadata as the source serves it (`extra.exponential.status`);
3. the copy this site has installed (`ezinfo.php`, `extension.xml`, `composer.json`);
4. `ApprovedImpliesStatus` (default `approved`) for a package on `ApprovedPackages[]` that states none.

## The rules, in order

The first rule that hides an app is the reason given for it.

| # | Rule | Settings | Hides |
| --- | --- | --- | --- |
| 1 | exclude-package | `ExcludePackages[]` | these exact names |
| 2 | default-installed | `DefaultInstalledPackages[]`, `HideKernelRequirements`, `KernelPackages[]`, `ExclusionMode`, `ComponentPatterns[]` | packages every installation already has |
| 3 | exclude-pattern | `ExcludePatterns[]` | names that match a glob or a regular expression |
| 4 | exclude-type | `ExcludeTypes[]` | these Composer types |
| 5 | platform-bundle | `ShowPlatformBundles`, `PlatformBundleTypes[]`, `PlatformBundlePatterns[]` | eZ Platform, Ibexa and Exponential Platform bundles (types symfony-bundle, ezplatform-bundle, ibexa-bundle; names such as se7enxweb/exponential-platform*, */*-bundle, ezsystems/*, ibexa/*, netgen/*-bundle): not offered at this time |
| 6 | type | `AllowLegacyType`, `AllowClientApps` | every type except `exponential-extension` (and `ezpublish-legacy-extension` when `AllowLegacyType=enabled`, `exponential-client-app` while `AllowClientApps=enabled`) |
| 7 | status | `AllowedStatuses[]`, `PackageStatus[]`, `ReplacedBy[]`, `ApprovedImpliesStatus` | a status other than Supported or Approved, or no status at all. Deprecated always |
| 8 | approval | `RequireApproval`, `ApprovedPackages[]` | with `RequireApproval=enabled`, everything not on the allow list |

`Enabled=disabled` switches every rule off. The store then shows every app of its sources, as it did before 1.1.1.

### The allow list

`RequireApproval=enabled` is the default. Only the packages on `ApprovedPackages[]` are shown. The list is reviewed by
the owner. A package on the list still has to pass rules 1 to 7: being approved does not show a library, a
deprecated package, or a package that every site already has.

### Packages installed by default

These packages already come with every installation, so the store does not offer them:

- `DefaultInstalledPackages[]`: maintained per release line. For Exponential 6.0.15 these are the kernel's own
  se7enxweb requirements (the `require` of `se7enxweb/exponential`'s composer.json on main, 49 packages, exp_app_store
  and ezupdate among them) and every se7enxweb package of the four php-floor lines (42 more, git_manager among them);
- with `HideKernelRequirements=enabled` (the default), also everything that this installation's `composer.json` and
  `composer.lock` list as a requirement of one of the `KernelPackages[]` (`se7enxweb/exponential` and
  `se7enxweb/exponential-php-floor`), and those packages themselves. This picks up the packages of the PHP floor that
  the installation actually uses.

`ExclusionMode` decides how this list combines with the allow list:

- `separate` (the default): a rule of its own, checked before the allow list. A default-installed package is hidden
  even when `ApprovedPackages[]` names it, and also when `RequireApproval=disabled`.
- `combined`: the list only acts through the allow list, so the effective allow list is `ApprovedPackages[]` minus
  the default-installed packages. With `RequireApproval=disabled`, it hides nothing.

The php-floor packages per PHP floor (php-floor 1.3.16, 2026-12-03):

| php-floor line | PHP | se7enxweb packages it adds |
| --- | --- | --- |
| 1.0 | 7.4 | 8 (bccie, cjw_newsletter, expwt, ezodf, eztags, git_manager, syndication, twig) |
| 1.1 | 8.0 | 43 |
| 1.2 | 8.1 to 8.3 | 42 |
| 1.3 | 8.4 and later | 42 |

The kernel documentation lists them by name (`doc/eng-us/supported-extensions.md` in the kernel). To regenerate the
lists, read the kernel's composer.json together with the newest release of each php-floor line on Packagist.

### Component packages (Zeta Components and expcomponents)

`ComponentPatterns[]` names the component libraries: `zetacomponents/*`, `se7enxweb/ezc*` and
`se7enxweb/expcomponents*`. A component package that is installed by default is always hidden, in both exclusion
modes. One that is not installed by default is treated like any other package. It can only show if it passes the
type, status and approval gates, so a plain library (type `library`) never shows.

### Mass exclusions

- `ExcludePatterns[]`: a glob (`*`, `?`, `[..]`) such as `zetacomponents/*`, or a regular expression between two
  equal delimiters (`/../`, `#..#`, `~..~`, flags allowed) such as `#^se7enxweb/(ezc|expcomponents)#`. The match is
  made on `vendor/name`. A regular expression that does not compile never matches, and the Display rules panel lists
  it.
- `ExcludeTypes[]`: Composer types, for example `metapackage`.
- `ExcludePackages[]`: exact names. Checked first, so it wins over everything else, the allow list included.

## Seeing the rules in the administration

App Store > Information > **Display rules** (read only) shows:

- how many apps the sources hold, how many are shown and how many are hidden;
- each rule with its settings, the value in force, and how many apps it hides (an app hidden by several rules counts
  for the first one);
- a lookup, "Why is a package shown or hidden?". Enter `vendor/name` to get the decision, the official status and
  where it came from, and the result of every rule in order. The address of the answer is
  `appstore/view/information/(vendor)/<vendor>/(package)/<name>`.

## Asking for a package

The way into the store (owner, 2026-12-03):

1. **Request.** Anyone signed in on a store site asks for a package at `market/listing` (appstore.exponential.earth or
   appstore.se7enx.com): `vendor/name` and why. One open request per package. The store's staff get a ticket
   (`[Support] StaffQueue` of exp_app_market).
2. **Review.** The staff, or an AI reviewer, check the type (`exponential-extension`), the official status stated in
   the package, the code, and the tests, and record the result as "reviewed" with their findings, or "refused". The
   Requests tab of the market's administration (`market/admin/requests`) lists every request with what the App Store
   says of the package right now (shown or hidden, and by which rule).
3. **Owner approval.** Only the owner approves. The package goes onto `ApprovedPackages[]` (in this file for every
   site, or in a site's override), and the request is marked "approved".
4. **Shown.** After the caches are cleared, the package shows on every surface that has the new list.

The requests are kept in the market's event record (`expmkt_event`, types `listing_request` and `listing_step`), with no
table of their own.

## The list in force with 1.1.6

`RequireApproval=enabled`, and on `ApprovedPackages[]`, the App Store list of the Exponential official status list,
approved by the owner on 2026-12-03: 198 packages (196 approved with the list, then ezcurlgateway and
exp_static_html_imports the same day). Eight are Officially Supported (sevenx_valkey_cache, sevenx_valkey,
ticketsystem, ezpm, ezfind, cjw-bootstrap5, exp_static_html_imports and the paid app expmcp, sold by both stores);
the others are Officially Approved. `PackageStatus[]` names the status of each one, so an older release that states
none still sorts and shows its badge right.

Every entry is of type exponential-extension and none is installed by default in Exponential 6.0.15: the list is
checked against `DefaultInstalledPackages[]` when it is written, and the unit tests check it again. Component libraries
(Zeta Components and expcomponents) and platform bundles are never on it. A package of the list that is not on
Packagist yet shows once its first release is there. A package that an installation requires through its own
composer.json is also hidden there by `HideKernelRequirements`.

The list and the categories (`[Categories]`, below in CONFIGURATION.md) are written from the official status list's
data (`approved_packages.txt`, `statuses.json`, section 13 of the list) by one script, so a change of the list is one
run and one release.

## A long allow list

The list holds about 200 packages and is meant to grow to about 250. The pages stay fast with that many:

- the catalogue is built from the sources once and kept in `<var>/appstore/catalogue.json` until the next refresh; the
  rules filter it in memory once per request;
- the approved apps no source's catalogue holds (another vendor, a paid app) are kept in
  `<var>/appstore/approved-extras.json`: a page uses it as it is and builds it only when the list of such names
  changes, and the refresh timer renews it (`bin/php/appstore.php refresh`);
- a page never waits for a source when an answer is cached (`[Cache] RequestFetch=missing`);
- Discover shows at most twelve apps per shelf, Categories, Downloads and Search are paged (`[AppStore] PerPage`,
  `DownloadsPerPage`).

## Settings reference

All of them are in `appstore.ini [DisplayRules]`. The shipped file explains each one in place.

| Setting | Default | |
| --- | --- | --- |
| `Enabled` | enabled | the rules at all |
| `RequireApproval` | enabled | only `ApprovedPackages[]` |
| `ApprovedPackages[]` | the eleven above | the allow list (only the owner changes it) |
| `AllowLegacyType` | disabled | let `ezpublish-legacy-extension` through the type gate (owner: never; re-release instead) |
| `AllowClientApps` | enabled | let apps for phones, desktops and the browser (`exponential-client-app`, source type `apps`) through the type gate. They are listed with their downloads and never installed. |
| `AllowedStatuses[]` | supported, approved | deprecated can never be allowed |
| `ShowCommunity` | disabled | let Official Community Projects through the status gate |
| `PackageStatus[<name>]` | the labels of the ten, exp_app_store and exp_app_market | the store's own status list |
| `ReplacedBy[<name>]` | - | what replaces a deprecated package |
| `ApprovedImpliesStatus` | approved | the status of an approved package that states none; empty: it must state one |
| `ExclusionMode` | separate | separate or combined |
| `DefaultInstalledPackages[]` | 6.0.15: the kernel's 49 se7enxweb requirements and the 42 php-floor packages | per release line |
| `HideKernelRequirements` | enabled | also read composer.json and composer.lock |
| `KernelPackages[]` | se7enxweb/exponential, se7enxweb/exponential-php-floor | whose requirements count |
| `ComponentPatterns[]` | zetacomponents/\*, se7enxweb/ezc\*, se7enxweb/expcomponents\* | component libraries |
| `ExcludePatterns[]` | - | glob or regular expression |
| `ExcludeTypes[]` | - | Composer types |
| `ExcludePackages[]` | - | exact names |
| `ShowPlatformBundles` | disabled | offer eZ Platform, Ibexa and Exponential Platform bundles (later) |
| `PlatformBundleTypes[]`, `PlatformBundlePatterns[]` | symfony-bundle, ezplatform-bundle, ibexa-bundle; eight name patterns | what counts as a platform bundle |

To change a setting for one store site only, override it in that siteaccess's `appstore.ini.append.php`. Then clear the INI and
template caches.
