/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component, ensureStarted } from '../component';
import { queryRequired } from '../helpers/dom';

/** A switch on top of one checkbox, or of two radio inputs of which one stands for "on". */
export class ToggleButtonInput extends Component {
    private readonly inputs = [...this.getContainer().querySelectorAll<HTMLInputElement>('.ids-toggle__source input')];
    private readonly widget = queryRequired(this.getContainer(), '.ids-toggle__widget');
    private readonly label = queryRequired(this.getContainer(), '.ids-toggle__label');
    private readonly onInput = this.findOnInput();

    isChecked(): boolean {
        return this.onInput.checked;
    }

    toggle(isChecked = !this.isChecked()): void {
        const input = this.onInput.type === 'radio' && !isChecked ? this.findOffInput() : this.onInput;

        if (input.matches(':disabled') || isChecked === this.isChecked()) {
            return;
        }

        input.checked = input.type === 'radio' || isChecked;
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    protected override start(): void {
        const container = this.getContainer();
        const toggleByClick = (event: Event): void => {
            event.preventDefault();
            this.toggle();
            (this.inputs.find((input) => input.checked) ?? this.onInput).focus();
        };

        this.listen(this.widget, 'click', toggleByClick);
        this.listen(this.label, 'click', toggleByClick);

        this.inputs.forEach((input) => {
            this.listen(input, 'focus', () => container.classList.add('ids-toggle--focused'));
            this.listen(input, 'blur', () => container.classList.remove('ids-toggle--focused'));
            this.listen(input, 'change', () => {
                this.showState();
                container.dispatchEvent(
                    new CustomEvent('ids:toggle-button-input:change', { bubbles: true, detail: this.isChecked() }),
                );
            });
        });

        this.showState();
    }

    private showState(): void {
        const { idsLabelOn = '', idsLabelOff = '' } = this.label.dataset;

        this.getContainer().classList.toggle('ids-toggle--checked', this.isChecked());
        this.label.textContent = this.isChecked() ? idsLabelOn : idsLabelOff;
    }

    private findOnInput(): HTMLInputElement {
        const [first, second] = this.inputs;
        const isCheckbox = this.inputs.length === 1 && first?.type === 'checkbox';
        const isRadioPair = this.inputs.length === 2 && this.inputs.every(({ type }) => type === 'radio') && first?.name === second?.name;

        if (!first || (!isCheckbox && !isRadioPair)) {
            throw new Error('A toggle needs one checkbox, or two radio inputs of the same name.');
        }

        return this.inputs.find(({ type, value }) => type === 'radio' && value === '1') ?? first;
    }

    private findOffInput(): HTMLInputElement {
        return this.inputs.find((input) => input !== this.onInput) ?? this.onInput;
    }
}

export class ToggleButtonField extends Component {
    private readonly toggleButton = ensureStarted(ToggleButtonInput, queryRequired(this.getContainer(), '.ids-toggle'));

    getToggleButton(): ToggleButtonInput {
        return this.toggleButton;
    }

    protected override start(): void {
        // The toggle does the work
    }
}
