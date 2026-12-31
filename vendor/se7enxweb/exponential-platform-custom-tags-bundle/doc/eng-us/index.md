# Exponential Platform custom tags: installing and configuring

The bundle adds a library of ready-made rich text custom tags to an Exponential Platform installation: DXP,
Platform Legacy and Nexus, from the v2 generation (2.5) to v6. Each tag has typed attributes, nesting rules,
translated labels and an accessible Twig template, and the bundle writes the rich text and Online Editor
configuration for all of them.

## Which branch

Pick the branch of your platform generation; Composer does it for you when the line's metapackage requires the
bundle.

| Your line | Bundle |
| --- | --- |
| DXP v3.0, Platform Legacy 6.0, Nexus 6 | 6.x |
| DXP 5.x, Platform Legacy 5.0, Nexus 1.3 | 5.x |
| DXP 4.6, Platform Legacy 4.6, Nexus 1.2 | 4.x |
| DXP 3.3, Platform Legacy 3.3, Nexus 1.1, Exponential Platform 3.2 | 3.x |
| DXP 2.5, Platform Legacy 2.5, Nexus 1.0 | 2.x |

## Install

1. `composer require se7enxweb/exponential-platform-custom-tags-bundle:^6.0`
2. Register `Exponential\Platform\CustomTags\ExponentialPlatformCustomTagsBundle` in `config/bundles.php` (2.x:
   `app/AppKernel.php`), if Symfony Flex did not.
3. `bin/console assets:install` and `bin/console cache:clear`.

Open a content item with a rich text field in the administration: the curated tags are in the custom tag group
of the toolbar (CKEditor 5) or in the add menu (AlloyEditor on 2.x and 3.x).

## Settings

All settings are optional.

| Setting | Default | What it does |
| --- | --- | --- |
| `tag_set` | `default` | `default` offers the curated set, `all` every tag, `none` no tag. |
| `enabled` | `[]` | Tags offered in addition to the set (ids or aliases). |
| `disabled` | `[]` | Tags taken out of the editor. Content that already has them renders as before. |
| `scopes` | `[admin_group]` | The siteaccess scopes whose editor offers the tags. |
| `library_paths` | `[]` | More library files or directories: your own tags (see [the library](library.md)). |
| `color_tokens` | the six design tokens | The values of `color` attributes. |
| `validation` | `true` | Check typed values and nesting when content is saved. |
| `assets` | `true` | Templates add the style sheets and scripts of the tags on a page, each once. `false` adds none: the design brings its own. |
| `stylesheets` | `true` | `false` keeps the scripts but leaves out the bundle's style sheets (the shared `customtags.css` and the family style sheets), for a design that styles the tags itself. |

Example:

```yaml
exponential_platform_custom_tags:
    tag_set: default
    enabled: [video_player]
    scopes: [admin_group]
    library_paths: ['%kernel.project_dir%/config/custom_tags']
```

## What stays the same

- Stored content is never rewritten. A tag you disable or remove from the editor still renders.
- Tags that are not in the library, and attributes a library tag does not declare, are left to the platform's own
  rich text rules; the bundle does not refuse them.
- Tags stored under an old name (an alias such as `Ausklappbarer_Textabschnitt`) render with the tag's template and
  can be edited.

## Platform Legacy and Nexus: the Exponential 6 kernel library

Platform Legacy and Nexus run the Exponential 6 kernel next to the platform. Its own custom tag library (content.ini,
the legacy Online Editor and the admin4 editor) arrives with kernel 6.0.15; your line's kernel constraint already
allows it, so a `composer update` brings it in when it is released. The two libraries share tag ids, attribute names
and markup, so content converted from the legacy rich text renders the same on both sides.
