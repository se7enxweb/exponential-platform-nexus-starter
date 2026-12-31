# Design system for Twig

The controls of the Exponential Platform administration interface as
[Twig components](https://symfony.com/bundles/ux-twig-component/current/index.html): buttons, fields, dropdowns, tabs,
alerts and more, with the browser scripts that belong to them.

This package has no style sheet and no icons. Both come with the assets of the administration interface, and so does
[Popper](https://popper.js.org/), which places the lists of the dropdowns. Composer installs these assets as a requirement
of this package; `package.json` and the TypeScript settings of the project need no entry for them.

## Installation

    composer require se7enxweb/design-system-twig

Add the bundle to `config/bundles.php` if Symfony has not done so:

```php
Ibexa\Bundle\DesignSystemTwig\IbexaDesignSystemTwigBundle::class => ['all' => true],
```

It needs `TwigBundle`, `TwigComponentBundle`, `WebpackEncoreBundle` and the design engine of the platform.

## Use

```twig
<twig:ibexa:button type="secondary" icon="save">Save</twig:ibexa:button>

<twig:ibexa:dropdown_single:input
    name="language"
    value="eng-US"
    :items="[{id: 'eng-US', label: 'English'}, {id: 'ger-DE', label: 'German'}]"
/>
```

- Properties are checked. A value of the wrong type or an unknown choice is an error; write `:disabled="true"`, not
  `disabled="1"`.
- Everything that is not a property becomes an HTML attribute of the main element. Your `class` is added to the classes
  of the component; other attributes win over those of the component.
- Texts are escaped.

### Components

| Component | Properties (required ones in bold) | Blocks |
|---|---|---|
| `ibexa:button` | `type`, `size`, `label`, `disabled`, `icon`, `icon_url`, `icon_size`, `icon_position`, `htmlType` | `content` |
| `ibexa:link` | **`href`**, `variant`, those of the button | `content` |
| `ibexa:icon` | **`name`** or **`path`**, `size` | |
| `ibexa:label` | `required`, `error` | `content` |
| `ibexa:choice_input_label` | **`for`**, `content` | `content` |
| `ibexa:helper_text` | `type` | `content` |
| `ibexa:tag` | `type`, `size`, `icon`, `isDark`, `customTextColor`, `customBackgroundColor`, `customBorderColor` | `content` |
| `ibexa:badge` | **`value`**, `variant`, `size`, `maxValue` | |
| `ibexa:chip` | `error`, `disabled`, `isDeletable` | `content` |
| `ibexa:alert` | **`type`**, `variant`, `title`, `icon`, `iconPath`, `isDismissible`, `role` | `content`, `actions` |
| `ibexa:expander` | **`type`**, `isExpanded`, `expandLabel`, `collapseLabel`, `hasIcon`, `hasLabel` | |
| `ibexa:accordion` | `initiallyExpanded`, `expanderType`, `expanderHasIcon`, `expanderHasLabel`, `expanderExpandLabel`, `expanderCollapseLabel` | `header`, `content` |
| `ibexa:tabs` | `listClass` | `content`, `after_list`, `panels` |
| `ibexa:tabs:tab` | `label`, `href`, `panelId`, `itemClass`, `isSelected`, `hasError`, `isDisabled` | `content` |
| `ibexa:tabs:panel` | **`id`**, `labelledBy`, `isSelected` | `content` |
| `ibexa:checkbox:input` | `name`, `value`, `checked`, `disabled`, `error`, `required`, `size`, `inputClass`, `indeterminate` | |
| `ibexa:radio_button:input` | the same without `indeterminate` | |
| `ibexa:alt_radio:input` | the same, **`label`**, `tileClass` | |
| `ibexa:toggle_button:input` | the same, `id`, `onLabel`, `offLabel` | `input` |
| `ibexa:input_text:input` | `type`, `size`, `disabled`, `error`, `required`, `root_class`, `has_search_action`, `search_button_type`, `send_form_after_clearing`, `actions_after` | |
| `ibexa:ui:clear_button` | `disabled`, `send_form_after_clearing` | |
| `ibexa:checkbox:field`, `ibexa:radio_button:field` | those of the input, **`id`**, `inputWrapperClassName`, `labelClassName`, `inputAttributes`, `labelAttributes` | `content` |
| `ibexa:input_text:field`, `ibexa:toggle_button:field` | **`name`**, **`id`** (toggle: optional), `value`, `required`, `input`, `labelExtra`, `helperTextExtra` | `label`, `helper_text` |
| `ibexa:checkbox:list_field`, `ibexa:radio_button:list_field`, `ibexa:alt_radio:list_field` | **`name`**, `items`, `value`, `direction`, `required`, `labelExtra`, `helperTextExtra` | `label`, `helper_text` |
| `ibexa:dropdown_single:input`, `ibexa:dropdown_multi:input` | **`name`**, `items`, `value`, `size`, `placeholder`, `maxVisibleItems`, `disabled`, `error`, `source`, `sourceAttributes` | |
| `ibexa:chip_dropdown` | those of the single dropdown, `label`, `icon` | |
| `ibexa:filter_dropdown` | those of the multi dropdown, **`label`**, `type`, `hasSearch` | |
| `ibexa:overflow_list` | `items`, `itemTemplateProps` | `item`, `more_item`, `more_item_current`, `more_item_template` |

A dropdown item is `{id, label}`; a group is `{label, items}` and may contain other groups. HTML in `source` and
`actions_after` is printed as it is, so never put text of a user into them.

### Changing a template

The templates belong to the theme `standard`. Put a file of the same name into a theme of your design, for example
`templates/themes/my_theme/design_system/components/tag.html.twig`. To extend the original, use its fixed name:

```twig
{% extends ids_get('tag') %}
```

## Configuration

```yaml
ibexa_design_system_twig:
    # Public address of the SVG file that contains all icons
    icon_sprite: /bundles/ibexaadminuiassets/vendors/ids-assets/dist/img/all-icons.svg
```

## Browser scripts

The Encore build `ibexa` of the platform compiles the TypeScript sources. `init_components` starts all components on the
page. Elements with the attribute `data-ids-custom-init` are left to you:

```js
import { DropdownSingleInput } from '@ibexa-design-system/src/bundle/Resources/public/ts/components/dropdown';

const dropdown = new DropdownSingleInput(document.querySelector('.my-dropdown'));

dropdown.init();
dropdown.setItems([{ id: 1, label: 'One' }]);
```

After adding HTML to the page, start its components with an event:

```js
document.dispatchEvent(new CustomEvent('ids:components:added', { detail: { container } }));
```

`getInstance(element)` of `helpers/object.instances` gives the object that controls an element.

| Event | Sent on | Can be cancelled |
|---|---|---|
| `ids:component:initialized` | every started element | no |
| `ids:alert:dismiss:before`, `ids:alert:dismiss:after` | alert | the first |
| `ids:chip:delete:before` | chip | yes |
| `ids:tabs:change:before`, `ids:tabs:change:after` | tabs | the first |
| `ids:toggle-button-input:change` | toggle, bubbles | no |
| `ids:checkboxes-list-field:change`, `ids:alt-radio-list-field:change` | list, bubbles | no |

Dropdowns send the usual `change` event of their `<select>` element. Methods named `setValue` and `setItems` send none.

## Tests

    composer update
    composer check-cs
    composer phpstan
    composer test

    npm ci
    npx playwright install chromium
    npm run check-types
    npm test

## License

Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.

GNU General Public License v2.0 (or any later version). See [LICENSE](LICENSE).
