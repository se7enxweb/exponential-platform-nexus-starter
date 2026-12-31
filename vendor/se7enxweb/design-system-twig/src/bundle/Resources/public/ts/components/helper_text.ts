/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';
import { createFromTemplate, queryRequired } from '../helpers/dom';

/** A hint below a field, which can give way to an error message. */
export class HelperText extends Component {
    private readonly content = queryRequired(this.getContainer(), '.ids-helper-text__content-wrapper');
    private defaultContent: (Node | string)[] = [...this.content.childNodes];

    setHasError(hasError: boolean): void {
        const container = this.getContainer();
        const type = hasError ? 'error' : 'default';
        const template = container.querySelector<HTMLTemplateElement>(`template[data-ids-type="${type}"]`);
        const icon = container.querySelector('.ids-helper-text__icon');

        container.classList.toggle('ids-helper-text--error', hasError);
        container.classList.toggle('ids-helper-text--default', !hasError);

        if (template && icon) {
            icon.replaceWith(createFromTemplate<SVGElement>(template, {}));
        }
    }

    setMessage(message: string): void {
        this.content.textContent = message;
    }

    /** Changes the text for the time without an error. */
    setDefaultMessage(message: string): void {
        this.defaultContent = [message];
    }

    changeToDefaultMessage(): void {
        this.content.replaceChildren(...this.defaultContent);
    }

    protected override start(): void {
        // It only changes when it is told to
    }
}
