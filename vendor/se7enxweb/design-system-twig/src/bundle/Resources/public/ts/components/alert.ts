/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

export class Alert extends Component {
    /** Removes the alert, unless a listener of "ids:alert:dismiss:before" cancels it. */
    dismiss(): void {
        if (!this.send('ids:alert:dismiss:before', {}, true)) {
            return;
        }

        this.getContainer().remove();
        this.send('ids:alert:dismiss:after');
    }

    protected override start(): void {
        const closeButton = this.getContainer().querySelector('.ids-alert__close-btn');

        if (closeButton) {
            this.listen(closeButton, 'click', (event) => {
                event.stopPropagation();
                this.dismiss();
            });
        }
    }
}
