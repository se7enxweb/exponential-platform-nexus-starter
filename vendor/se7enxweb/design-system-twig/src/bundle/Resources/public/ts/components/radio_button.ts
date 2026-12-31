/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

export class RadioButtonInput extends Component<HTMLInputElement> {
    protected override start(): void {
        // The browser does everything that is needed
    }
}

export class RadioButtonsListField extends Component {
    protected override start(): void {
        // The radio inputs of one name work together by themselves
    }
}
