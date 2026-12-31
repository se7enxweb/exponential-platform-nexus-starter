/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Accordion } from './components/accordion';
import { Alert } from './components/alert';
import { AltRadioInput, AltRadiosListField } from './components/alt_radio';
import { CheckboxesListField, CheckboxInput } from './components/checkbox';
import { ChipDropdown, DropdownMultiInput, DropdownSingleInput, FilterDropdown } from './components/dropdown';
import { InputTextField, InputTextInput } from './components/input_text';
import { OverflowList } from './components/overflow_list';
import { RadioButtonInput, RadioButtonsListField } from './components/radio_button';
import { Tabs } from './components/tabs';
import { ToggleButtonField, ToggleButtonInput } from './components/toggle_button';
import { startComponents, startPage } from './helpers/page';
import type { PageComponent } from './helpers/page';

// A component comes before those it starts itself
const COMPONENTS: PageComponent[] = [
    { selector: '.ids-accordion', componentClass: Accordion },
    { selector: '.ids-alert', componentClass: Alert },
    { selector: '.ids-dropdown--single', componentClass: DropdownSingleInput },
    { selector: '.ids-dropdown--multi', componentClass: DropdownMultiInput },
    { selector: '.ids-dropdown--chip', componentClass: ChipDropdown },
    { selector: '.ids-dropdown--filter', componentClass: FilterDropdown },
    { selector: '.ids-overflow-list', componentClass: OverflowList },
    { selector: '.ids-tabs', componentClass: Tabs },
    { selector: '.ids-toggle-field', componentClass: ToggleButtonField },
    { selector: '.ids-toggle', componentClass: ToggleButtonInput },
    { selector: '.ids-input-text-field', componentClass: InputTextField },
    { selector: '.ids-input-text', componentClass: InputTextInput },
    { selector: '.ids-checkboxes-list-field', componentClass: CheckboxesListField },
    { selector: '.ids-radio-buttons-list-field', componentClass: RadioButtonsListField },
    { selector: '.ids-alt-radio-list-field', componentClass: AltRadiosListField },
    { selector: '.ids-alt-radio', componentClass: AltRadioInput },
    { selector: '.ids-input--checkbox:not(.ids-toggle__source *)', componentClass: CheckboxInput },
    { selector: '.ids-input--radio:not(.ids-toggle__source *)', componentClass: RadioButtonInput },
];

document.addEventListener('ids:components:added', (event) => {
    const container: unknown = (event as CustomEvent<{ container?: unknown } | null>).detail?.container ?? event.target;

    startComponents(COMPONENTS, container instanceof Element ? container : document, '[data-ids-twig]');
});

startPage(COMPONENTS);
