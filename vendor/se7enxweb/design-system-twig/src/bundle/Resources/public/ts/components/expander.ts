/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

/** A button that asks to open or close something. It shows the state, but leaves the decision to "expandHandler". */
export class Expander extends Component {
    expandHandler: ((isExpanded: boolean) => void) | null = null;

    isExpanded(): boolean {
        return this.getContainer().classList.contains('ids-expander--is-expanded');
    }

    toggleIsExpanded(isExpanded: boolean): void {
        const container = this.getContainer();
        const labelElement = container.querySelector('.ids-btn__label');
        const { collapseLabel = '', expandLabel = '' } = container.dataset;
        const label = isExpanded ? collapseLabel : expandLabel;

        container.classList.toggle('ids-expander--is-expanded', isExpanded);
        container.setAttribute('aria-expanded', String(isExpanded));

        if (labelElement) {
            labelElement.textContent = label;
        } else if (label) {
            container.setAttribute('aria-label', label);
        }
    }

    protected override start(): void {
        this.listen(this.getContainer(), 'click', () => this.expandHandler?.(!this.isExpanded()));
    }
}
