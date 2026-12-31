<?php

/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

namespace Exponential\Platform\CustomTags;

/**
 * What differs between the Platform generations this branch of the bundle serves.
 *
 * Each branch of the bundle carries one copy of this class with its own values; everything else in src/Library,
 * src/Validation, src/Manifest, src/Parity, src/Draft and src/Translation is the same file on every branch.
 *
 * Branch 6.x: Exponential Platform v6 (DXP v3.0, Platform Legacy 6.0, Nexus 6), Symfony 8, fieldtype-richtext 6.0.
 */
final class Generation
{
    /** The bundle branch */
    const BRANCH = '6.x';

    /** The rich text semantic configuration root */
    const RICHTEXT_CONFIG_ROOT = 'ibexa_fieldtype_richtext';

    /** The siteaccess-aware configuration root */
    const SITEACCESS_CONFIG_ROOT = 'ibexa';

    /** The rich text key under system.<scope>.fieldtypes */
    const SITEACCESS_FIELDTYPE_KEY = 'ibexa_richtext';

    /** The design namespace the templates are registered under */
    const DESIGN_NAMESPACE = '@ibexadesign';

    /** The Online Editor */
    const EDITOR = 'ckeditor5';

    /** Whether enabled_attribute_types exists (custom attribute types may be registered) */
    const OPEN_ATTRIBUTE_TYPES = true;

    /** The translation key prefix the rich text UI mappers use */
    const TRANSLATION_PREFIX = 'ibexa_richtext.custom_tags';

    /** The translation domain of custom tag labels */
    const TRANSLATION_DOMAIN = 'custom_tags';

    /** The container tag of rich text input validators */
    const VALIDATOR_TAG = 'ibexa.field_type.richtext.validator.input.xhtml5';

    /** The scope the editor configuration is written for */
    const EDITOR_SCOPE = 'admin_group';
}
