/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component, ensureStarted, startOptional } from '../component';
import { queryRequired } from '../helpers/dom';
import { HelperText } from './helper_text';
import { Label } from './label';

export class InputTextInput extends Component {
    private readonly input = queryRequired<HTMLInputElement>(this.getContainer(), '.ids-input-text__source input');
    private readonly actions = queryRequired(this.getContainer(), '.ids-input-text__actions');
    private readonly clearButton = this.actions.querySelector<HTMLElement>('.ids-clear-btn');
    private readonly passwordButton = this.actions.querySelector<HTMLElement>('.ids-input-text__password-toggler');

    getInputElement(): HTMLInputElement {
        return this.input;
    }

    getIsRequired(): boolean {
        return this.input.required;
    }

    changeValue(value: string): void {
        if (this.input.value !== value) {
            this.input.value = value;
            this.input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    setError(hasError: boolean): void {
        this.input.classList.toggle('ids-input--error', hasError);
        this.input.setAttribute('aria-invalid', String(hasError));
    }

    protected override start(): void {
        this.listen(this.input, 'input', () => this.showClearButton());
        this.listen(this.input, 'change', () => this.showClearButton());

        if (this.clearButton) {
            this.listen(this.clearButton, 'click', () => this.clear());
        }

        if (this.passwordButton) {
            this.listen(this.passwordButton, 'click', () => this.togglePassword());
        }

        this.observeSize(this.actions, () => this.reserveSpaceForActions());
        this.showClearButton();
        this.reserveSpaceForActions();
    }

    private clear(): void {
        this.changeValue('');
        this.input.focus();

        if (this.clearButton?.matches('[data-send-form-after-clearing]')) {
            this.input.form?.requestSubmit();
        }
    }

    private togglePassword(): void {
        const isVisible = this.input.type === 'password';

        this.input.type = isVisible ? 'text' : 'password';
        this.passwordButton?.setAttribute('aria-pressed', String(isVisible));
        this.passwordButton?.querySelector('.ids-input-text__password-icon--show')?.toggleAttribute('hidden', isVisible);
        this.passwordButton?.querySelector('.ids-input-text__password-icon--hide')?.toggleAttribute('hidden', !isVisible);
    }

    private showClearButton(): void {
        this.clearButton?.closest('.ids-input-text__action')?.classList.toggle('ids-input-text__action--hidden', this.input.value === '');
    }

    private reserveSpaceForActions(): void {
        const { offsetWidth } = this.actions;

        this.input.style.paddingRight = offsetWidth ? `${offsetWidth}px` : '';
    }
}

/** A text input with its label and helper text, which together show whether the value is valid. */
export class InputTextField extends Component {
    private readonly input = ensureStarted(InputTextInput, queryRequired(this.getContainer(), '.ids-input-text'));
    private readonly label = startOptional(Label, this.getContainer(), '.ids-label');
    private readonly helperText = startOptional(HelperText, this.getContainer(), '.ids-helper-text');

    getInput(): InputTextInput {
        return this.input;
    }

    setError({ isValid, messages = [] }: { isValid: boolean; messages?: string[] }): void {
        this.input.setError(!isValid);
        this.label?.setHasError(!isValid);
        this.helperText?.setHasError(!isValid);

        if (isValid || !messages.length) {
            this.helperText?.changeToDefaultMessage();
        } else {
            this.helperText?.setMessage(messages.join(' '));
        }
    }

    protected override start(): void {
        const input = this.input.getInputElement();

        this.listen(input, 'input', () => {
            if (this.input.getIsRequired()) {
                // The browser knows the message in the language of the user
                this.setError({ isValid: input.value !== '', messages: [input.validationMessage] });
            }
        });
    }
}
