/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

const HTML_ENTITIES: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
};

export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character] ?? character);

export const queryRequired = <T extends HTMLElement = HTMLElement>(parent: ParentNode, selector: string): T => {
    const element = parent.querySelector<T>(selector);

    if (!element) {
        throw new Error(`There is no element "${selector}".`);
    }

    return element;
};

/** Creates the element of a pattern. Every "{{ name }}" becomes the escaped value of that name. */
export const createFromTemplate = <T extends Element = HTMLElement>(template: HTMLTemplateElement, values: Record<string, string | number>): T => {
    const holder = document.createElement('template');

    holder.innerHTML = template.innerHTML.replace(/\{\{ (\w+) \}\}/g, (pattern, name: string) => {
        const value = values[name];

        return value === undefined ? pattern : escapeHtml(String(value));
    });

    const element = holder.content.firstElementChild;

    if (!element) {
        throw new Error('The template has no element.');
    }

    return document.importNode(element, true) as T;
};
