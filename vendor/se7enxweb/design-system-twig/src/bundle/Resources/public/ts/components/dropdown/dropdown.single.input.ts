/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { queryRequired } from '../../helpers/dom';
import { AbstractDropdown } from './abstract.dropdown';
import type { DropdownItem } from './abstract.dropdown';

export class DropdownSingleInput extends AbstractDropdown {
    readonly canSelectOnlyOne = true;

    private readonly selection = queryRequired(this.widget, '.ids-dropdown__selection-info-items');
    private readonly placeholder = queryRequired(this.widget, '.ids-dropdown__placeholder');

    /** Selects an item without an event. */
    setValue(id: string | number): void {
        if (this.findItem(id)) {
            this.setSelectedIds([String(id)]);
        }
    }

    selectOption(id: string | number): void {
        if (this.findItem(id)) {
            this.setValue(id);
            this.sendChange();
        }
    }

    selectFirstOption(): void {
        this.selectOption(this.getItemsNodes()[0]?.dataset['id'] ?? '');
    }

    override clearCurrentSelection(): void {
        this.selectFirstOption();
    }

    protected override start(): void {
        const isAnyItemSelected = this.getItemsNodes().some((item) => item.matches('.ids-dropdown__item--selected'));

        // A browser selects the first option by itself, but the dropdown shows its placeholder
        if (!isAnyItemSelected && !this.select.querySelector('option[selected]')) {
            this.select.selectedIndex = -1;
        }

        super.start();
    }

    protected override chooseItem(id: string): void {
        const isNew = this.select.selectedIndex === -1 || this.select.value !== id;

        this.toggleItemsContainer(false);
        this.focusWidget();

        if (isNew) {
            this.selectOption(id);
        }
    }

    protected override showSelection([item]: DropdownItem[]): void {
        this.selection.textContent = item?.label ?? '';
        this.selection.hidden = !item;
        this.placeholder.hidden = !!item;
    }
}
