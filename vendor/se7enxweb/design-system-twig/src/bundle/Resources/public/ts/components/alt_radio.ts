/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component, ensureStarted } from '../component';
import { queryRequired } from '../helpers/dom';

export interface AltRadioOptions {
    /** Is called instead of checking the input when the tile is clicked. */
    onTileClick?: (event: Event, altRadio: AltRadioInput) => void;
}

/** A radio input that is covered by a tile. */
export class AltRadioInput extends Component {
    private readonly input = queryRequired<HTMLInputElement>(this.getContainer(), '.ids-alt-radio__source input');
    private readonly tile = queryRequired(this.getContainer(), '.ids-alt-radio__tile');
    private readonly options: AltRadioOptions;

    constructor(container: HTMLElement, options: AltRadioOptions = {}) {
        super(container);

        this.options = options;
    }

    getInputElement(): HTMLInputElement {
        return this.input;
    }

    setFocus(isFocused: boolean): void {
        if (isFocused) {
            this.input.focus();
        } else {
            this.input.blur();
        }
    }

    setError(hasError: boolean): void {
        this.input.classList.toggle('ids-input--error', hasError);
        this.tile.classList.toggle('ids-alt-radio__tile--error', hasError);
    }

    toggleChecked(isChecked = !this.input.checked): void {
        if (isChecked !== this.input.checked && !this.input.matches(':disabled')) {
            this.input.checked = isChecked;
            this.input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }

    protected override start(): void {
        this.listen(this.tile, 'click', (event) => {
            if (this.options.onTileClick) {
                this.options.onTileClick(event, this);
            } else {
                this.toggleChecked(true);
                this.setFocus(true);
            }
        });
        this.listen(this.input, 'focus', () => this.tile.classList.add('ids-alt-radio__tile--focused'));
        this.listen(this.input, 'blur', () => this.tile.classList.remove('ids-alt-radio__tile--focused'));
        // The browser unchecks the other inputs of the same name without an event of their own
        this.listen(document, 'change', () => this.showState());
        this.showState();
    }

    private showState(): void {
        this.tile.classList.toggle('ids-alt-radio__tile--checked', this.input.checked);
    }
}

/** Sends the id of the input that was chosen. */
export class AltRadiosListField extends Component {
    protected override start(): void {
        this.getContainer()
            .querySelectorAll<HTMLElement>('.ids-alt-radio')
            .forEach((element) => {
                const input = ensureStarted(AltRadioInput, element).getInputElement();

                this.listen(input, 'change', () => {
                    if (input.checked) {
                        this.getContainer().dispatchEvent(
                            new CustomEvent('ids:alt-radio-list-field:change', { bubbles: true, detail: input.id }),
                        );
                    }
                });
            });
    }
}
