/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { ensureStarted } from '../component';
import type { Component, ComponentClass } from '../component';
import { hasInstance } from './object.instances';

export interface PageComponent {
    selector: string;
    // Each class names the type of its element; the selector makes sure that it gets the right one
    componentClass: ComponentClass<Component, any>;
}

const findElements = (parent: Document | Element, selector: string): HTMLElement[] => {
    const elements = [...parent.querySelectorAll<HTMLElement>(selector)];

    return parent instanceof HTMLElement && parent.matches(selector) ? [parent, ...elements] : elements;
};

/** Starts the components of all elements that have none. A broken element is logged and does not stop the others. */
export const startComponents = (components: PageComponent[], parent: Document | Element = document, filter = '*'): void => {
    components.forEach(({ selector, componentClass }) => {
        findElements(parent, selector).forEach((element) => {
            if (!element.matches(filter) || element.matches('[data-ids-custom-init]') || hasInstance(element)) {
                return;
            }

            try {
                ensureStarted(componentClass, element);
            } catch (error) {
                console.error('A component could not be started.', element, error);
            }
        });
    });
};

/** Starts the components at once, and those further down as soon as the page is complete. */
export const startPage = (components: PageComponent[]): void => {
    startComponents(components);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => startComponents(components), { once: true });
    }
};
