/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';
import { createFromTemplate, queryRequired } from '../helpers/dom';

export type OverflowListItem = Record<string, string | number>;

const RESIZE_DELAY = 200;
const SHRINK_CLASS = 'ids-overflow-list__items--shrink-first';

/** Shows as many items as fit in one line, and the number of the others in a "more" element at the end. */
export class OverflowList extends Component {
    /** Is called with the new elements each time the list was filled by setItems(). */
    onItemsCreated: ((elements: HTMLElement[]) => void) | null = null;

    private readonly itemsElement = queryRequired(this.getContainer(), '.ids-overflow-list__items');
    private readonly itemTemplate = queryRequired<HTMLTemplateElement>(this.getContainer(), 'template[data-id="item"]');
    private readonly moreTemplate = queryRequired<HTMLTemplateElement>(this.getContainer(), 'template[data-id="item_more"]');
    private resizeTimer: number | undefined;

    setItems(items: OverflowListItem[]): void {
        const elements = items.map((item) => createFromTemplate(this.itemTemplate, item));

        this.itemsElement.replaceChildren(...elements, createFromTemplate(this.moreTemplate, { hidden_count: 0 }));
        this.onItemsCreated?.(elements);
        this.rerender();
    }

    /** Fits the items into the present width. */
    rerender(): void {
        this.resetState();

        // Without a width, for example in a closed panel, there is nothing to measure
        if (this.fits() || !this.itemsElement.clientWidth) {
            return;
        }

        const { items } = this.getElements();

        for (let visibleCount = items.length - 1; visibleCount > 0; visibleCount -= 1) {
            items[visibleCount]?.toggleAttribute('hidden', true);
            this.showMore(items.length - visibleCount);

            if (this.fits()) {
                return;
            }
        }

        this.itemsElement.classList.add(SHRINK_CLASS);
    }

    /** Shows all items, without the "more" element. */
    resetState(): void {
        const { items, more } = this.getElements();

        this.itemsElement.classList.remove(SHRINK_CLASS);
        items.forEach((item) => item.toggleAttribute('hidden', false));
        more?.toggleAttribute('hidden', true);
    }

    protected override start(): void {
        this.rerender();
        this.observeSize(this.getContainer(), () => {
            window.clearTimeout(this.resizeTimer);
            this.resizeTimer = window.setTimeout(() => this.rerender(), RESIZE_DELAY);
        });
    }

    protected override stop(): void {
        window.clearTimeout(this.resizeTimer);
        super.stop();
    }

    private showMore(hiddenCount: number): void {
        this.getElements().more?.replaceWith(createFromTemplate(this.moreTemplate, { hidden_count: hiddenCount }));
    }

    private fits(): boolean {
        return this.itemsElement.scrollWidth <= this.itemsElement.clientWidth;
    }

    private getElements(): { items: Element[]; more: Element | undefined } {
        const items = [...this.itemsElement.children];

        return { more: items.pop(), items };
    }
}
