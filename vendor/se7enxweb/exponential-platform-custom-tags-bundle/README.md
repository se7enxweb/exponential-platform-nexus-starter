# Exponential Platform custom tags bundle

Ready-made rich text custom tags for Exponential Platform (DXP, Legacy and Nexus): typed attributes, nesting
rules, aliases, translated labels, an accessible Twig template per tag and the Online Editor configuration, all
generated from one library. The library is kept in step with the custom tag library of the Exponential 6 kernel
by tooling (a manifest, a draft generator and a parity check in CI on both sides); nothing reads the other side's
configuration at runtime.

| Branch | Platform generation | Lines | Symfony | Rich text | Editor | PHP |
| --- | --- | --- | --- | --- | --- | --- |
| 6.x | v6 | DXP v3.0, Platform Legacy 6.0, Nexus 6 | 8 | fieldtype-richtext 6.0 | CKEditor 5 | 8.4+ |
| 5.x | v5 | DXP 5.x, Platform Legacy 5.0, Nexus 1.3 | 7.4 | fieldtype-richtext 5.0 | CKEditor 5 | 8.3+ |
| 4.x | v4 | DXP 4.6, Platform Legacy 4.6, Nexus 1.2 | 5.4 | fieldtype-richtext 4.6 | CKEditor 5 | 7.4+ |
| 3.x | v3 | DXP 3.3, Platform Legacy 3.3, Nexus 1.1, Exponential Platform 3.2 | 5.4 | ezplatform-richtext 2.3 | AlloyEditor | 7.3+ |
| 2.x | v2 | DXP 2.5, Platform Legacy 2.5, Nexus 1.0 | 3.4 | ezplatform-richtext 1.1 | AlloyEditor | 7.4+ |

## Install

```bash
composer require se7enxweb/exponential-platform-custom-tags-bundle:^6.0
```

Register the bundle (Symfony Flex does it for you):

```php
// config/bundles.php
Exponential\Platform\CustomTags\ExponentialPlatformCustomTagsBundle::class => ['all' => true],
```

Install the public assets (`bin/console assets:install`) and clear the cache. The curated default set of tags now
appears in the rich text toolbar of the administration. Nothing else is needed: no per-tag rich text yaml.

## Configure

```yaml
# config/packages/exponential_platform_custom_tags.yaml
exponential_platform_custom_tags:
    tag_set: default          # default (the curated set), all or none
    enabled: [video_player]   # offered in addition
    disabled: [callout]       # not offered; content that has it still renders
    scopes: [admin_group]     # siteaccess scopes whose editor offers the tags
    library_paths: ['%kernel.project_dir%/config/custom_tags']   # your own tags
    validation: true          # check typed values and nesting on save
```

## Documentation

- [Installing and configuring](doc/eng-us/index.md) ([Deutsch](doc/ger-de/index.md))
- [The library: tags, attributes, templates, your own tags](doc/eng-us/library.md) ([Deutsch](doc/ger-de/bibliothek.md))
- [Keeping the Platform and kernel libraries in step](doc/eng-us/tooling.md) ([Deutsch](doc/ger-de/werkzeuge.md))

## Tests

```bash
composer install
php tests/run.php
php bin/exponential-custom-tags exponential:custom-tags:parity --manifest=tests/fixtures/kernel-manifest.json
```

## License

GNU General Public License v2.0 or any later version. Copyright (C) 1998 - 2026 Exponential Foundation and 7x.

## Copyright

Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
