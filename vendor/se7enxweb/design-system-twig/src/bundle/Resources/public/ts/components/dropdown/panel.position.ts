/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

/// <reference path="../../types/popper.d.ts" />

import { createPopper } from '@popperjs/core';
import type { Instance, Modifier } from '@popperjs/core';

const DISTANCE = 4;
const WINDOW_MARGIN = 16;

/** Opens the panel on the side with enough space. If there is none, its list becomes lower and scrolls. */
const createFitModifier = (list: HTMLElement, minWidth: number): Modifier<'fitWindow', object> => ({
    name: 'fitWindow',
    enabled: true,
    phase: 'beforeRead',
    fn: ({ state }) => {
        const { reference, popper } = state.elements;
        const { top, bottom, left, width } = reference.getBoundingClientRect();
        const { scrollTop } = list;

        popper.style.setProperty('--ids-dropdown-available-width', `${window.innerWidth - left - WINDOW_MARGIN}px`);
        popper.style.minWidth = `${Math.max(width, minWidth)}px`;
        list.style.maxHeight = '';

        const spaceAbove = top - DISTANCE - WINDOW_MARGIN;
        const spaceBelow = window.innerHeight - bottom - DISTANCE - WINDOW_MARGIN;
        const isAbove = popper.offsetHeight > spaceBelow && spaceAbove > spaceBelow;
        const excess = popper.offsetHeight - (isAbove ? spaceAbove : spaceBelow);

        if (excess > 0) {
            list.style.maxHeight = `${Math.max(list.offsetHeight - excess, 0)}px`;
        }

        list.scrollTop = scrollTop;
        state.placement = isAbove ? 'top-start' : 'bottom-start';
        state.rects.popper.width = popper.offsetWidth;
        state.rects.popper.height = popper.offsetHeight;
    },
});

/** Keeps the panel next to the widget until the result is destroyed. */
export const attachPanel = (widget: HTMLElement, panel: HTMLElement, list: HTMLElement, minWidth: number): Instance => {
    // Popper cannot work with margins; the distance is set below
    panel.style.margin = '0';

    return createPopper(widget, panel, {
        placement: 'bottom-start',
        strategy: 'fixed',
        modifiers: [
            { name: 'flip', enabled: false },
            { name: 'offset', options: { offset: [0, DISTANCE] } },
            createFitModifier(list, minWidth),
        ],
    });
};
