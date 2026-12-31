/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { Component, ensureStarted } from '../component';
import { queryRequired } from '../helpers/dom';
import { Expander } from './expander';

const ANIMATING_CLASS = 'ids-accordion--is-animating';
const EXPANDED_CLASS = 'ids-accordion--is-expanded';

export class Accordion extends Component {
    private readonly content = queryRequired(this.getContainer(), '.ids-accordion__content');
    private readonly expanderElement = queryRequired(this.getContainer(), '.ids-accordion__header .ids-expander');
    private expander: Expander | null = null;
    private changeCount = 0;

    isExpanded(): boolean {
        return this.getContainer().classList.contains(EXPANDED_CLASS);
    }

    toggleIsExpanded(isExpanded: boolean): void {
        if (isExpanded === this.isExpanded()) {
            return;
        }

        const { classList } = this.getContainer();
        const { style } = this.content;
        const currentHeight = this.content.offsetHeight;

        classList.add(ANIMATING_CLASS);
        classList.toggle(EXPANDED_CLASS, isExpanded);
        this.expander?.toggleIsExpanded(isExpanded);

        style.height = `${currentHeight}px`;
        // Reading the size also makes the browser use the height above as the start of the transition
        const { scrollHeight } = this.content;
        style.height = isExpanded ? `${scrollHeight}px` : '0px';

        void this.finishAfterTransition();
    }

    protected override start(): void {
        this.expander = ensureStarted(Expander, this.expanderElement);
        this.expander.expandHandler = (isExpanded) => this.toggleIsExpanded(isExpanded);
    }

    /** There may be no transition at all: reduced motion, a hidden element, or a style sheet without one. */
    private async finishAfterTransition(): Promise<void> {
        this.changeCount += 1;

        const change = this.changeCount;
        const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const transitions = isMotionReduced ? [] : this.content.getAnimations();

        try {
            await Promise.all(transitions.map(({ finished }) => finished));
        } catch {
            // A cancelled transition is over, too
        }

        if (change === this.changeCount) {
            this.getContainer().classList.remove(ANIMATING_CLASS);
            this.content.style.height = '';
        }
    }
}
