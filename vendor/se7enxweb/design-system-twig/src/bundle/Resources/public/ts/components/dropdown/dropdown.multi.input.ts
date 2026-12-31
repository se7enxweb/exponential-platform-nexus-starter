/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { ensureStarted } from '../../component';
import { queryRequired } from '../../helpers/dom';
import Chip from '../chip';
import { OverflowList } from '../overflow_list';
import type { DropdownItem } from './abstract.dropdown';
import { AbstractMultiDropdown } from './abstract.multi.dropdown';

export class DropdownMultiInput extends AbstractMultiDropdown {
    private readonly selection = queryRequired(this.widget, '.ids-dropdown__selection-info-items');
    private readonly placeholder = queryRequired(this.widget, '.ids-dropdown__placeholder');
    private readonly chips = ensureStarted(OverflowList, queryRequired(this.selection, '.ids-overflow-list'));

    protected override start(): void {
        this.chips.onItemsCreated = (elements) => elements.forEach((element) => new Chip(element).init());
        // The event does not bubble, so it is only seen on its way down to the chip
        this.listen(this.selection, 'ids:chip:delete:before', (event) => this.handleChipDelete(event), true);

        super.start();
    }

    protected override showSelection(items: DropdownItem[]): void {
        this.selection.hidden = !items.length;
        this.placeholder.hidden = items.length > 0;
        this.chips.setItems(items.map(({ id, label }) => ({ id, label })));
    }

    private handleChipDelete(event: Event): void {
        // The chip vanishes when the new selection is shown
        event.preventDefault();

        if (event.target instanceof HTMLElement && !this.isDisabled()) {
            this.chooseItem(event.target.dataset['id'] ?? '');
            this.focusWidget();
        }
    }
}
