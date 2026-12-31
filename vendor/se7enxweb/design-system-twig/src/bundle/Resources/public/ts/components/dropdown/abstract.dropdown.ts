/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import type { Instance as Popper } from '@popperjs/core';

import { Component, startOptional } from '../../component';
import { createFromTemplate, queryRequired } from '../../helpers/dom';
import { Expander } from '../expander';
import { InputTextInput } from '../input_text';
import { attachPanel } from './panel.position';

export interface DropdownItem {
    id: string | number;
    label: string;
}

export interface DropdownGroup {
    id?: string | number;
    label: string;
    items: DropdownEntry[];
}

export type DropdownEntry = DropdownItem | DropdownGroup;

const isGroup = (entry: DropdownEntry): entry is DropdownGroup => 'items' in entry;

const flatten = (entries: DropdownEntry[]): DropdownItem[] =>
    entries.flatMap((entry) => (isGroup(entry) ? flatten(entry.items) : [entry]));

/** The select element holds the choice. All other parts only show it. */
export abstract class AbstractDropdown extends Component {
    abstract readonly canSelectOnlyOne: boolean;

    protected readonly select = queryRequired<HTMLSelectElement>(this.getContainer(), '.ids-dropdown__source select');
    protected readonly widget = queryRequired(this.getContainer(), '.ids-dropdown__widget, .ids-dropdown__trigger');
    private readonly panel = queryRequired(this.getContainer(), '.ids-dropdown__items-container');
    private readonly list = queryRequired(this.panel, '.ids-dropdown__items');
    private readonly noResults = queryRequired(this.panel, '.ids-dropdown__no-results');
    private readonly searchElement = this.panel.querySelector<HTMLElement>('.ids-dropdown__search');
    private readonly itemTemplate = this.queryTemplate('item');
    private readonly groupTemplate = this.queryTemplate('group');
    private readonly expander = startOptional(Expander, this.widget, '.ids-expander');
    private readonly searchInput = startOptional(InputTextInput, this.searchElement, '.ids-input-text');
    /** The panel is as wide as the widget, but not smaller than this number of pixels. */
    protected readonly minPanelWidth: number = 0;
    private popper: Popper | null = null;

    /** Fills the list and the select element. A selection that still exists is kept. */
    setItems(entries: DropdownEntry[]): void {
        const selectedIds = this.getSelectedItems().map(({ value }) => value);
        const { groupIdPrefix = '', maxVisibleItems } = this.list.dataset;

        this.select.replaceChildren(...this.createSourceEntries(entries, selectedIds));

        if (!selectedIds.length) {
            this.select.selectedIndex = -1;
        }

        this.list.replaceChildren(...this.createEntries(entries, `${groupIdPrefix}-group`));
        this.toggleSearch(flatten(entries).length > Number(maxVisibleItems));
        this.searchItems('');
        this.showState();
    }

    getSelectedItems(): HTMLOptionElement[] {
        return [...this.select.options].filter(({ selected }) => selected);
    }

    getItemById(id: string | number): DropdownItem | null {
        const element = this.findItem(id);

        return element ? { id: String(id), label: element.dataset['label'] ?? '' } : null;
    }

    getItemsNodes(): HTMLElement[] {
        return [...this.list.querySelectorAll<HTMLElement>('.ids-dropdown__item')];
    }

    getVisibleItemsNodes(): HTMLElement[] {
        return this.getItemsNodes().filter(({ hidden }) => !hidden);
    }

    getGroupsNodes(): HTMLElement[] {
        return [...this.list.querySelectorAll<HTMLElement>('.ids-dropdown__group')];
    }

    isSearchVisible(): boolean {
        return this.searchElement?.hidden === false;
    }

    /** Shows only the items whose label contains the text, and the groups that have such items. */
    searchItems(text: string): void {
        const searchedText = text.trim().toLowerCase();

        this.getItemsNodes().forEach((item) => {
            item.hidden = !(item.dataset['label'] ?? '').toLowerCase().includes(searchedText);
        });
        this.getGroupsNodes().forEach((group) => {
            group.hidden = !group.querySelector('.ids-dropdown__item:not([hidden])');
        });
        this.noResults.hidden = this.getVisibleItemsNodes().length > 0;
        void this.popper?.update();
    }

    /** Opens or closes the list; without a value it does the opposite of the present state. */
    toggleItemsContainer(isOpen = !this.isOpen()): void {
        if (isOpen === this.isOpen() || (isOpen && this.isDisabled())) {
            return;
        }

        this.panel.hidden = !isOpen;
        this.widget.setAttribute('aria-expanded', String(isOpen));
        this.getContainer().classList.toggle('ids-dropdown--open', isOpen);
        this.expander?.toggleIsExpanded(isOpen);

        if (isOpen) {
            this.popper = attachPanel(this.widget, this.panel, this.list, this.minPanelWidth);
            this.focusFirst();
        } else {
            this.popper?.destroy();
            this.popper = null;
            this.searchInput?.changeValue('');
        }
    }

    abstract clearCurrentSelection(): void;

    /** The user chose an item of the list. */
    protected abstract chooseItem(id: string): void;

    /** Shows the selected items in the widget. */
    protected abstract showSelection(items: DropdownItem[]): void;

    protected override start(): void {
        this.listen(this.select, 'change', () => this.showState());
        this.observeAttribute(this.select, 'disabled', () => this.showIsDisabled());

        this.listen(this.widget, 'click', (event) => this.handleWidgetClick(event));
        this.listen<KeyboardEvent>(this.widget, 'keydown', (event) => this.handleWidgetKey(event));

        if (this.searchInput) {
            const input = this.searchInput.getInputElement();

            this.listen(input, 'input', () => this.searchItems(input.value));
        }

        this.listen<MouseEvent>(this.list, 'click', (event) => this.handleItemClick(event));
        this.listen<KeyboardEvent>(this.panel, 'keydown', (event) => this.handlePanelKey(event));
        // The search field and the checkboxes of the items are no fields of the form around
        this.listen(this.panel, 'input', (event) => event.stopPropagation());
        this.listen(this.panel, 'change', (event) => event.stopPropagation());

        this.listen(document, 'click', (event) => this.closeIfOutside(event.target), true);
        this.listen<FocusEvent>(this.getContainer(), 'focusout', ({ relatedTarget }) => this.closeIfOutside(relatedTarget));
        this.listen(window, 'blur', () => this.toggleItemsContainer(false));

        this.showState();
    }

    protected override stop(): void {
        this.toggleItemsContainer(false);
        super.stop();
    }

    /** Is called with new items; the search helps only if not all of them are visible at once. */
    protected toggleSearch(isUseful: boolean): void {
        this.searchElement?.toggleAttribute('hidden', !isUseful);
    }

    protected isDisabled(): boolean {
        return this.select.matches(':disabled') || this.getContainer().classList.contains('ids-dropdown--disabled');
    }

    protected findItem(id: string | number): HTMLElement | undefined {
        return this.getItemsNodes().find(({ dataset }) => dataset['id'] === String(id));
    }

    /** Changes the select element without an event. Unknown ids are ignored. */
    protected setSelectedIds(ids: string[]): void {
        [...this.select.options].forEach((option) => {
            option.selected = ids.includes(option.value);
        });
        this.showState();
    }

    protected sendChange(): void {
        this.select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    protected focusWidget(): void {
        this.widget.focus();
    }

    private isOpen(): boolean {
        return !this.panel.hidden;
    }

    private queryTemplate(id: string): HTMLTemplateElement {
        return queryRequired(this.getContainer(), `:scope > .ids-dropdown__template[data-id="${id}"]`);
    }

    private showState(): void {
        const selectedIds = this.getSelectedItems().map(({ value }) => value);
        const selectedItems: DropdownItem[] = [];

        this.getItemsNodes().forEach((element) => {
            const { id = '', label = '' } = element.dataset;
            const isSelected = selectedIds.includes(id);
            const checkbox = element.querySelector<HTMLInputElement>('.ids-input--checkbox');

            if (isSelected) {
                selectedItems.push({ id, label });
            }

            if (checkbox) {
                checkbox.checked = isSelected;
            }

            element.classList.toggle('ids-dropdown__item--selected', isSelected);
            element.setAttribute('aria-pressed', String(isSelected));
            element.querySelector('.ids-dropdown__item-check')?.toggleAttribute('hidden', !isSelected);
        });

        this.showSelection(selectedItems);
    }

    private showIsDisabled(): void {
        const isDisabled = this.select.matches(':disabled');

        this.getContainer().classList.toggle('ids-dropdown--disabled', isDisabled);
        this.widget.classList.toggle('ids-input--disabled', isDisabled);
        this.widget.setAttribute('aria-disabled', String(isDisabled));
    }

    private closeIfOutside(target: EventTarget | null): void {
        if (target instanceof Node && !this.getContainer().contains(target)) {
            this.toggleItemsContainer(false);
        }
    }

    private getFocusTargets(): HTMLElement[] {
        const items = this.getVisibleItemsNodes();

        return this.searchInput && this.isSearchVisible() ? [this.searchInput.getInputElement(), ...items] : items;
    }

    protected focusFirst(): void {
        this.getFocusTargets()[0]?.focus({ preventScroll: true });
    }

    private moveFocus(step: number): void {
        const targets = this.getFocusTargets();
        const index = targets.findIndex((target) => target === document.activeElement);

        targets[index + step]?.focus();
    }

    private handleWidgetClick({ target }: Event): void {
        if (!(target instanceof Element && target.closest('.ids-chip__delete'))) {
            this.toggleItemsContainer();
        }
    }

    private handleItemClick({ target }: MouseEvent): void {
        const item = target instanceof Element ? target.closest<HTMLElement>('.ids-dropdown__item') : null;

        if (item) {
            this.chooseItem(item.dataset['id'] ?? '');
        }
    }

    private handleWidgetKey(event: KeyboardEvent): void {
        // The chips inside have keys of their own
        if (event.target !== this.widget) {
            return;
        }

        if (['Enter', ' ', 'ArrowDown'].includes(event.key)) {
            // Without this a button would also be clicked, and the page would scroll
            event.preventDefault();
            this.toggleItemsContainer(event.key === 'ArrowDown' ? true : undefined);
        } else if (event.key === 'Escape') {
            this.closeByKey(event);
        }
    }

    private handlePanelKey(event: KeyboardEvent): void {
        const { key, target } = event;
        const item = target instanceof HTMLElement && target.matches('.ids-dropdown__item') ? target : null;

        if (key === 'Escape') {
            this.closeByKey(event);
        } else if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            this.moveFocus(key === 'ArrowDown' ? 1 : -1);
        } else if (item && (key === 'Enter' || key === ' ')) {
            event.preventDefault();
            this.chooseItem(item.dataset['id'] ?? '');
        } else if (key === 'Enter' && target === this.searchInput?.getInputElement()) {
            // Enter in a text field would submit the form
            event.preventDefault();
        }
    }

    private closeByKey(event: KeyboardEvent): void {
        if (this.isOpen()) {
            // A dialog around the dropdown stays open
            event.stopPropagation();
            this.toggleItemsContainer(false);
            this.focusWidget();
        }
    }

    /** An optgroup cannot hold another one, so the items of inner groups go into the outer group. */
    private createSourceEntries(entries: DropdownEntry[], selectedIds: string[]): HTMLElement[] {
        const createOption = ({ id, label }: DropdownItem): HTMLOptionElement => {
            const isSelected = selectedIds.includes(String(id));

            return new Option(label, String(id), isSelected, isSelected);
        };

        return entries.map((entry) => {
            if (!isGroup(entry)) {
                return createOption(entry);
            }

            const group = document.createElement('optgroup');

            group.label = entry.label;
            group.append(...flatten(entry.items).map(createOption));

            return group;
        });
    }

    private createEntries(entries: DropdownEntry[], labelIdPrefix: string): HTMLElement[] {
        return entries.map((entry, index) => {
            if (!isGroup(entry)) {
                return createFromTemplate(this.itemTemplate, { id: entry.id, label: entry.label });
            }

            const group = createFromTemplate(this.groupTemplate, {});
            const label = queryRequired(group, '.ids-dropdown__group-label');

            label.id = `${labelIdPrefix}-${index}`;
            label.textContent = entry.label;
            group.dataset['groupId'] = String(entry.id ?? '');
            group.setAttribute('aria-labelledby', label.id);
            queryRequired(group, '.ids-dropdown__group-items').append(...this.createEntries(entry.items, label.id));

            return group;
        });
    }
}
