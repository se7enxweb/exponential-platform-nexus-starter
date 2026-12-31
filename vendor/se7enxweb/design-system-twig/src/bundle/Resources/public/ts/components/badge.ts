/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

type BadgeSize = 'medium' | 'small';

const STRETCHED_FROM_NUMBER: Record<BadgeSize, number> = { medium: 100, small: 10 };
const STRETCHED_FROM_LENGTH: Record<BadgeSize, number> = { medium: 3, small: 2 };

/** A small mark. The page starts it itself where the value changes. */
export default class Badge extends Component {
    private value = (this.getContainer().textContent ?? '').trim();
    private maxValue = Number(this.getContainer().dataset['idsMaxBadgeValue'] ?? 99);

    getSize(): BadgeSize {
        return this.getContainer().classList.contains('ids-badge--small') ? 'small' : 'medium';
    }

    getValue(): string {
        return this.value;
    }

    setValue(value: number | string): void {
        this.value = String(value);
        this.renderContent();
    }

    getMaxValue(): number {
        return this.maxValue;
    }

    setMaxValue(maxValue: number): void {
        this.maxValue = maxValue;
        this.renderContent();
    }

    getFormattedValue(): string {
        return this.isNumber() && parseInt(this.value, 10) > this.maxValue ? `${this.maxValue}+` : this.value;
    }

    renderContent(): void {
        const size = this.getSize();
        const isStretched = this.isNumber()
            ? parseInt(this.value, 10) >= STRETCHED_FROM_NUMBER[size]
            : [...this.value].length >= STRETCHED_FROM_LENGTH[size];

        this.getContainer().textContent = this.getFormattedValue();
        this.getContainer().classList.toggle('ids-badge--stretched', isStretched);
    }

    protected override start(): void {
        // It only changes when it is told to
    }

    private isNumber(): boolean {
        return this.getContainer().dataset['idsVariant'] === 'number';
    }
}

export { Badge };
