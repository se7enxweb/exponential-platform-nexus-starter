/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { queryRequired } from '../../helpers/dom';
import type { DropdownItem } from './abstract.dropdown';
import { AbstractMultiDropdown } from './abstract.multi.dropdown';

export class FilterDropdown extends AbstractMultiDropdown {
    protected override readonly minPanelWidth = 200;

    private readonly label = this.widget.querySelector('.ids-dropdown__trigger-label');
    private readonly value = queryRequired(this.widget, '.ids-dropdown__value');
    private readonly counter = queryRequired(this.widget, '.ids-dropdown__counter');
    private readonly clearButton = queryRequired<HTMLButtonElement>(this.getContainer(), '.ids-dropdown__clear-btn');

    protected override start(): void {
        this.listen(this.clearButton, 'click', () => {
            this.clearCurrentSelection();
            this.focusFirst();
        });

        super.start();
    }

    /** The property "hasSearch" alone decides whether there is a search field. */
    protected override toggleSearch(): void {
        // Nothing to do
    }

    protected override showSelection(items: DropdownItem[]): void {
        const { classList } = this.getContainer();
        const [firstItem] = items;
        const isLabelShown = items.length === 1 && classList.contains('ids-dropdown--filter-dashboard');
        const { label = '' } = this.widget.dataset;

        classList.toggle('ids-dropdown--selected', items.length > 0);

        if (this.label) {
            this.label.textContent = isLabelShown ? `${label}:` : label;
        }

        this.value.textContent = isLabelShown ? String(firstItem?.label) : '';
        this.value.hidden = !isLabelShown;
        this.counter.textContent = String(items.length);
        this.counter.hidden = isLabelShown || !items.length;
        this.clearButton.disabled = !items.length;
    }
}
