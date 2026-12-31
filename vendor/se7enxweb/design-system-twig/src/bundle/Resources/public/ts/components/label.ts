/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

const ERROR_CLASS = 'ids-label--error';

export class Label extends Component {
    getHasError(): boolean {
        return this.getContainer().classList.contains(ERROR_CLASS);
    }

    setHasError(hasError: boolean): void {
        this.getContainer().classList.toggle(ERROR_CLASS, hasError);
    }

    protected override start(): void {
        // It only changes when it is told to
    }
}
