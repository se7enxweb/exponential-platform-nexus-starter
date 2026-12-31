/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

import { clearInstance, getInstance, hasInstance, setInstance } from './helpers/object.instances';
import type { Instance } from './helpers/object.instances';

/** Base of all components: it belongs to one element and works from init() on. */
export abstract class Component<T extends HTMLElement = HTMLElement> implements Instance {
    private readonly container: T;
    private lifetime = new AbortController();

    constructor(container: T) {
        this.container = container;

        setInstance(container, this);
    }

    getContainer(): T {
        return this.container;
    }

    init(): void {
        this.start();
        this.container.dataset['idsInitialized'] = 'true';
        this.send('ids:component:initialized');
    }

    /** Starts again, for example after the inner elements were changed from outside. */
    reinit(): void {
        this.stop();
        this.init();
    }

    releaseContainer(): void {
        this.stop();
        delete this.container.dataset['idsInitialized'];
    }

    /** Adds the listeners and brings the element into its first state. */
    protected abstract start(): void;

    protected stop(): void {
        this.lifetime.abort();
        this.lifetime = new AbortController();
    }

    protected listen<E extends Event>(target: EventTarget, type: string, listener: (event: E) => void, capture = false): void {
        target.addEventListener(type, listener as EventListener, { capture, signal: this.lifetime.signal });
    }

    protected observeSize(element: Element, callback: () => void): void {
        const observer = new ResizeObserver(callback);

        observer.observe(element);
        this.lifetime.signal.addEventListener('abort', () => observer.disconnect());
    }

    protected observeAttribute(element: Element, name: string, callback: () => void): void {
        const observer = new MutationObserver(callback);

        observer.observe(element, { attributeFilter: [name] });
        this.lifetime.signal.addEventListener('abort', () => observer.disconnect());
    }

    /** Sends an event that does not bubble. Returns false if a listener cancelled it. */
    protected send(name: string, detail: Record<string, unknown> = {}, cancelable = false): boolean {
        return this.container.dispatchEvent(new CustomEvent(name, { cancelable, detail: { component: this, ...detail } }));
    }
}

export type ComponentClass<C extends Component, T extends HTMLElement = HTMLElement> = new (container: T) => C;

/** Returns the instance of the element, or starts one if there is none. */
export const ensureStarted = <C extends Component, T extends HTMLElement>(componentClass: ComponentClass<C, T>, element: T): C => {
    if (hasInstance(element)) {
        return getInstance<C>(element);
    }

    try {
        const component = new componentClass(element);

        component.init();

        return component;
    } catch (error) {
        clearInstance(element);

        throw error;
    }
};

/** Starts a part that not every element has. */
export const startOptional = <C extends Component>(
    componentClass: ComponentClass<C>,
    parent: ParentNode | null,
    selector: string,
): C | null => {
    const element = parent?.querySelector<HTMLElement>(selector);

    return element ? ensureStarted(componentClass, element) : null;
};
