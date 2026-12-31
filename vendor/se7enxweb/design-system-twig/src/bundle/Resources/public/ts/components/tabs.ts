/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component } from '../component';

const TAB_SELECTOR = '.ids-tabs__tab';
const SELECTED_CLASS = 'ids-tabs__tab--selected';

const isDisabled = (tab: HTMLElement): boolean => tab.matches(':disabled, [aria-disabled="true"], .ids-tabs__tab--disabled');

/** Links to another page work as usual; only links to a part of this page act as tabs. */
const leadsToOtherPage = (tab: HTMLElement): boolean => tab.matches('a[href]:not([href^="#"])');

export class Tabs extends Component {
    /** Gives the tabs of this element, without those of other tabs inside its panels. */
    getTabs(): HTMLElement[] {
        return [...this.getContainer().querySelectorAll<HTMLElement>(TAB_SELECTOR)].filter((tab) => this.isOwn(tab));
    }

    getSelectedTab(): HTMLElement | null {
        return this.getTabs().find((tab) => tab.getAttribute('aria-selected') === 'true') ?? null;
    }

    /** Returns true if the selection changed. */
    selectTab(tab: HTMLElement): boolean {
        const previousTab = this.getSelectedTab();

        if (tab === previousTab || isDisabled(tab) || !this.getTabs().includes(tab)) {
            return false;
        }

        if (!this.send('ids:tabs:change:before', { previousTab, tab }, true)) {
            return false;
        }

        this.getTabs().forEach((other) => this.showState(other, other === tab));
        this.send('ids:tabs:change:after', { previousTab, tab });

        return true;
    }

    protected override start(): void {
        this.listen<MouseEvent>(this.getContainer(), 'click', (event) => this.handleClick(event));
        this.listen<KeyboardEvent>(this.getContainer(), 'keydown', (event) => this.handleKey(event));
    }

    private handleClick(event: MouseEvent): void {
        const tab = this.findTab(event);

        if (!tab) {
            return;
        }

        if (isDisabled(tab) || tab.matches('a[href^="#"]')) {
            event.preventDefault();
        }

        if (!leadsToOtherPage(tab)) {
            this.selectTab(tab);
        }
    }

    private handleKey(event: KeyboardEvent): void {
        const tab = this.findTab(event);
        const tabs = this.getTabs().filter((other) => !isDisabled(other) && other.getClientRects().length > 0);

        if (!tab || !tabs.length) {
            return;
        }

        const index = tabs.indexOf(tab);
        const targets: Record<string, number> = {
            ArrowLeft: (index - 1 + tabs.length) % tabs.length,
            ArrowRight: (index + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        };
        const target = tabs[targets[event.key] ?? -1];

        if (!target) {
            return;
        }

        event.preventDefault();
        target.focus();

        // A click reaches other scripts that show the panels, too
        if (!leadsToOtherPage(target)) {
            target.click();
        }
    }

    private showState(tab: HTMLElement, isSelected: boolean): void {
        tab.classList.toggle(SELECTED_CLASS, isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;

        const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');

        // Bootstrap shows and hides the panels of its own tabs
        if (panel && !tab.matches('[data-bs-toggle]')) {
            panel.hidden = !isSelected;
            panel.classList.toggle('ids-tabs__panel--selected', isSelected);
        }
    }

    private findTab({ target }: Event): HTMLElement | null {
        const tab = target instanceof Element ? target.closest<HTMLElement>(TAB_SELECTOR) : null;

        return tab && this.isOwn(tab) ? tab : null;
    }

    private isOwn(tab: HTMLElement): boolean {
        return tab.closest('.ids-tabs') === this.getContainer();
    }
}
