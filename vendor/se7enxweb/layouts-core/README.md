# Exponential Platform Layouts

This repository is the core/kernel of Exponential Platform Layouts. It is not to be installed
as a standalone package. Instead, read the [installation instructions](https://docs.netgen.io/projects/layouts/en/latest/getting_started/install_existing_project.html)
on how to install the complete Exponential Platform Layouts to your Symfony based app.

## Layouts made in Exponential

On a site which shares its database with Exponential, the layouts, blocks, collections and mappings made
in Exponential Layouts are read directly from its own tables (`explayouts_*`). Nothing is copied, so a change
made in Exponential is there on the next request which is not served from a cache.

The tables are selected with the `storage` option:

```yaml
netgen_layouts:
    storage: auto
```

* `auto` (default): `nglayouts_*` tables are used if they hold a layout. If they do not, or if they do not
  exist, `explayouts_*` tables are used if they hold a layout made for the site.
* `exponential`: always use `explayouts_*` tables.
* `platform`: always use `nglayouts_*` tables.

With `auto`, the database is asked for this once in a request, before layouts are used for the first time: one short query on
a site with layouts in `nglayouts_*` tables. If the database does not answer, `nglayouts_*` tables are used, and the error is
written to the log. A site which does not share its database with Exponential can avoid the question with `storage: platform`.

A change made in Exponential does not purge the HTTP cache in front of the platform by default. The pages whose layout is read
from `explayouts_*` tables are therefore kept in shared caches for at most a minute. The limit is in seconds, and
`null` turns it off:

```yaml
netgen_layouts:
    http_cache:
        exponential_max_age: 60
```

Exponential can purge these pages at once with its extension `exp_proxy_purge` (`[PlatformSettings] LayoutTags` in
`exp_proxy_purge.ini`). The limit can then be raised or turned off. Exponential purges the same tags as a change made
here (`ngl-layout-<uuid>` and `ngl-origin-layout-<uuid>`), and `ngl-rules` when its mappings change: every page whose
layout is selected with the mappings made in Exponential has this tag, also if no layout was found for it.

These layouts can be edited here in part. What works on `explayouts_*` tables:

* creating and copying layouts, and deleting layouts which were never published,
* creating a draft of a published layout, publishing it, and discarding it,
* changing the name and, when the database has a column for it, the description of the draft,
* linking its zones to zones of shared layouts, and removing the link,
* adding, copying, moving, reverting and deleting blocks, also in containers,
* changing the name, the view types and the parameters of blocks,
* translating texts of blocks to any language of the site,
* filling lists: picking, moving and removing items, queries with their parameters, offset and limit,
* creating, copying, changing, ordering, enabling, disabling and deleting mappings,
* looking at an old version of a layout and making it the draft again, when the database has a table for them.

Each change is one database transaction, and the result is what Exponential stores for the same change. Everything
else (e.g. deleting published layouts) has to be done in Exponential. Such a change is refused with
`Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException` before anything is saved, and the administration
interface shows the reason.

New layouts can have the layout types `layout_1` to `layout_6`, and a layout type of the project if one of the layouts
made in Exponential has it. Their main language has to be a language of the site. The copy of a layout is a draft, as in
Exponential. Discarding the draft of a layout which was never published deletes the layout. The zones of layouts which
are shown here with another layout type can be linked if they are not shown together with other zones.

New blocks are stored under the name which Exponential uses, e.g. `html_snippet` as `html`. A block definition of the
project can be added when Exponential has it too, which is known as soon as one of its layouts uses it. Exponential
shows a translation only for the texts of its block definitions, and the main language for texts which are not
translated.

Items of lists are locations. Of the queries, Exponential runs the content search and the content by topic for lists,
so other ones cannot be chosen. The content by topic always searches for main locations in the whole tree below the
selected location, and does not know sections and states. Without a selected topic it uses the one of the page, and
without a selected location it searches everywhere, as in Exponential. Picked items are put
between the results of a query only if the list starts with the first result. Lists whose content is set in the
parameters of the block cannot be changed here until another type of list is chosen for them.

Mappings can have the targets and conditions which Exponential knows: a location, a subtree, a path and the start of a
path, and the siteaccess, the content type, a query or route parameter and the time. Exponential has no groups of
mappings and no descriptions. A mapping which has other conditions keeps them and is not used here.

Exponential has no drafts of mappings. A draft is therefore kept in the table `ezsite_data`, in an entry of its own
(`explayouts_rule_draft_<id>`), until it is published or discarded. If the mapping was changed or deleted in Exponential
in the meantime, the draft is not published. Drafts which nobody changed for 30 days are deleted when another one is
saved. A mapping which waits for a layout is enabled by Exponential when that layout is published, and only its targets
and conditions can be changed before.

The administration shows what is not available: such buttons are hidden or gray, and explain why.

### Old versions of a layout

With the extension `explayouts` 1.6 and its database update, Exponential keeps the version of a layout which a publish
replaces, in the table `explayouts_layout_version`. A publish here does the same, in the same format, so both sides list
and restore the versions of each other. *Old versions* in the menu of a layout lists them, shows each one and makes one
the draft again; the site changes when that draft is published.

How many versions are kept is set in Exponential (`explayouts.ini`, `[HistorySettings] KeepVersions`). Exponential
writes the number to the database (row `explayouts_shared_settings` of `ezsite_data`), and the oldest versions are
removed after a publish. Without that row nothing is removed here; the next publish in Exponential does it.

### Visibility, page cache and languages of blocks

The settings which 1.6 of the extension has for blocks and items are used on the page: hidden, shown between two times,
the page not cached or cached for a limited time, and hidden in languages without a translation. The page is cached at
most until the next scheduled change. The item view type is used when the block has it here as well.

The editor here does not have fields for visibility and the page cache, unless the application registers such a
configuration for its blocks: they are set in Exponential. Settings which are not changed here are left exactly as they
are, including those this application does not know. While
servers with an older version of the extension use the same database (`[ExtraFieldSettings] OlderServers`), a change
is also written to the copy which they pass on.

Without the update of the database everything works as before: no versions are kept or listed, the description is
empty and cannot be changed, and no settings are read.

Exponential shows a layout which is published here within about two seconds, on each of its servers. One of them also
activates the mappings which wait for the layout and starts the publish events. This needs a version of the extension
`explayouts` which looks for such changes (`[ServerSyncSettings]` in `explayouts.ini`). With an older version, a layout
for which a mapping is waiting can be published only in Exponential, and pages which Exponential has in its cache
change when that cache expires or is cleared.

Servers of Exponential look for changes when a page is requested from them. If they have few visitors, they can be
called right after a layout is published. List one address for each server:

```yaml
netgen_layouts:
    exponential_change_check_urls:
        - 'https://www.example.com/explayouts/check_changes'
```

The address does not need a login, and the layout is published even if a server does not answer: this is written to the
log. The documentation of the extension describes the settings of both sides in
[English](https://github.com/se7enxweb/explayouts/blob/main/doc/several-servers.md) and
[German](https://github.com/se7enxweb/explayouts/blob/main/doc/several-servers.de.md).

An item picked by hand for a list with a query keeps its position between the results. If the list ends before that
position, the item follows the last result, as in Exponential. It is not repeated if the query finds it too. Layouts
stored in `nglayouts_*` tables leave such an item out, as before.

Blocks, query types and layout types which the application does not define do not break the page: such a block
is left out, such a query finds nothing, and such a layout is shown with the `layout_2` layout type.

A block which is left out is written to the log as an error (channel `nglayouts`), and in debug mode a note is shown in
its place. This is also done for a list whose items need a package which is not installed, and for a template block if
the template of the page has no Twig block with its name. If such a template block is not needed, e.g. because the
header is a part of the page layout, add an empty one: `{% block header %}{% endblock %}`.

Simple blocks which come with Exponential do not need a definition: image, card, alert, badge, progress bar, accordion,
tabs, quote, spacer, divider, single content, hero, about, lead and features are shown with plain templates. To change
one, add `block/exponential/<name>.html.twig` to the design, or define a block with the identifier which Exponential
uses (e.g. `card`). An image chosen as content is shown with the `standard` view of the item. Grids, carousels and
logos are shown as a list or a gallery. The components with their content in the CMS (`exp_component_hero` etc.) need
their definitions and templates in the application, as they need them in Exponential.

### Notes for the upgrade

These changes also concern sites which do not share their database with Exponential:

* The services `netgen_layouts.persistence.layout.handler`, `block.handler`, `collection.handler` and `layout_resolver.handler`
  are objects which select the storage. Code of the application should expect the interfaces, e.g.
  `Netgen\Layouts\Persistence\Handler\LayoutHandlerInterface`, and not the classes of the Doctrine storage. With
  `storage: platform`, the services are the objects of the Doctrine storage, as before.
* A block which cannot be shown is written to the log as an error, and in debug mode a note is shown in its place.
* The definitions of the simple blocks which come with Exponential (`exponential_*`) are registered on every site. The editor
  does not offer them.

## For developers

If you intend to develop Exponential Platform Layouts, fix a bug, send a pull request and so
on, please read the following sections on how to run various test suites.

Running tests requires that you have complete vendors installed, so run
`composer install` before running the tests.

### Unit tests

Run the unit tests by calling `composer test` from the repo root:

```bash
$ composer test
```

This will use an in memory SQLite database.

You can also run unit tests on a real database. Create an empty MySQL database
and run the tests with:

```bash
$ DATABASE=mysql://root@localhost/nglayouts composer test
```

where `mysql://root@localhost/nglayouts` is a DSN to your MySQL database.

You can also use PostgreSQL:

```bash
$ DATABASE=pgsql://user:pass@localhost/nglayouts composer test
```

### Layout editing app REST API tests

Run the REST API tests for layout editing app by calling `composer test-api`
from the repo root:

```bash
$ composer test-api
```

Just as with unit tests, this will use a temporary SQLite database.

You can also use the `DATABASE` environment variable to run the tests
with a MySQL or PostgreSQL database:

```bash
$ DATABASE=mysql://root@localhost/nglayouts composer test-api
```

### Behat tests

Some parts of the administration interface are covered with Behat tests. These
tests use Chrome WebDriver to run. Before running tests, you need to install
the Chrome WebDriver and run it, together with the Symfony CLI used for testing.
There is a convenient shell script `tests/prepare_behat.sh`, which will download
the latest Chrome WebDriver and Symfony CLI and start the test web server.

To run the tests, just execute the following:

```bash
$ composer behat
```

This will run the tests with the Chrome UI visible.

To run the tests without the Chrome UI and save some seconds, you can use:

```bash
$ composer behat-headless
```

### Static analysis

All code is statically analysed with PHPStan. Make sure that it gives the OK for
the entire codebase after your changes. Run the following commands to run PHPStan
for the library/bundle code and for tests code, respectively:

```bash
$ composer phpstan
```

```bash
$ composer phpstan-tests
```

### Coding standards

This repo uses PHP CS Fixer and rules defined in `.php-cs-fixer.php` file to enforce coding
standards. Please check the code for any CS violations before submitting patches:

```bash
$ php-cs-fixer fix
```
