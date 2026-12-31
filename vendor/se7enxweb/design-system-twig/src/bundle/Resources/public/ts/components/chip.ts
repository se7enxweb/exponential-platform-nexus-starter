/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

export default class Chip extends Component {
    private readonly deleteButton = this.getContainer().querySelector<HTMLButtonElement>('.ids-chip__delete');

    /** Removes the chip, unless a listener of "ids:chip:delete:before" cancels it. */
    delete(): void {
        if (this.send('ids:chip:delete:before', {}, true)) {
            this.getContainer().remove();
        }
    }

    protected override start(): void {
        const { deleteButton } = this;

        if (!deleteButton) {
            return;
        }

        this.listen(deleteButton, 'click', (event) => {
            event.stopPropagation();
            this.delete();
        });
        this.listen<KeyboardEvent>(this.getContainer(), 'keydown', (event) => {
            const isDeleteKey = event.key === 'Delete' || event.key === 'Backspace';

            if (isDeleteKey && event.target === this.getContainer() && !deleteButton.disabled) {
                event.preventDefault();
                this.delete();
            }
        });
    }
}

export { Chip };
