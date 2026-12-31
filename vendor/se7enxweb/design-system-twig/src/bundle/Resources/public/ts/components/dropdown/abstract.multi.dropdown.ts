/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { AbstractDropdown } from './abstract.dropdown';

export abstract class AbstractMultiDropdown extends AbstractDropdown {
    readonly canSelectOnlyOne = false;

    /** Switches an item on or off without an event. */
    setValue(id: string | number): void {
        this.setValues([id]);
    }

    /** Switches each of the items on or off without an event. */
    setValues(ids: (string | number)[]): void {
        const selectedIds = this.getSelectedItems().map(({ value }) => value);
        const switchedIds = ids.map(String);

        this.setSelectedIds([
            ...selectedIds.filter((id) => !switchedIds.includes(id)),
            ...switchedIds.filter((id) => !selectedIds.includes(id)),
        ]);
    }

    override clearCurrentSelection(): void {
        this.setSelectedIds([]);
        this.sendChange();
    }

    protected override chooseItem(id: string): void {
        this.setValue(id);
        this.sendChange();
    }
}
