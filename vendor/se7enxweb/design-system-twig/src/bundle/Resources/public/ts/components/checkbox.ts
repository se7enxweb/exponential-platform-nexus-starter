/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component, ensureStarted } from '../component';

const INDETERMINATE_CLASS = 'ids-input--indeterminate';

export class CheckboxInput extends Component<HTMLInputElement> {
    setIndeterminate(isIndeterminate: boolean): void {
        const input = this.getContainer();

        if (input.indeterminate === isIndeterminate) {
            return;
        }

        this.showIndeterminate(isIndeterminate);

        if (isIndeterminate) {
            input.checked = false;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }

    protected override start(): void {
        const input = this.getContainer();

        // There is no HTML attribute for this state
        this.showIndeterminate(input.classList.contains(INDETERMINATE_CLASS));
        this.listen(input, 'change', () => this.showIndeterminate(input.indeterminate));
    }

    private showIndeterminate(isIndeterminate: boolean): void {
        this.getContainer().indeterminate = isIndeterminate;
        this.getContainer().classList.toggle(INDETERMINATE_CLASS, isIndeterminate);
    }
}

/** Sends the values of the checked items each time one of them changes. */
export class CheckboxesListField extends Component {
    getItemsCheckboxes(): HTMLInputElement[] {
        return [...this.getContainer().querySelectorAll<HTMLInputElement>('.ids-choice-inputs-list__items .ids-input--checkbox')];
    }

    getValue(): string[] {
        return this.getItemsCheckboxes()
            .filter(({ checked }) => checked)
            .map(({ value }) => value);
    }

    protected override start(): void {
        this.getItemsCheckboxes().forEach((checkbox) => {
            ensureStarted(CheckboxInput, checkbox);
            this.listen(checkbox, 'change', () => {
                const detail = [this.getValue(), checkbox.value, checkbox.checked ? 'check' : 'uncheck'];

                this.getContainer().dispatchEvent(new CustomEvent('ids:checkboxes-list-field:change', { bubbles: true, detail }));
            });
        });
    }
}
