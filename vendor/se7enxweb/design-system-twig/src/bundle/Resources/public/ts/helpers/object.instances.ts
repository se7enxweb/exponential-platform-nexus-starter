/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

/** The object that controls an element. "releaseContainer" is called when the element gives it up. */
export interface Instance {
    releaseContainer?(): void;
}

interface InstanceHolder {
    idsInstance?: Instance;
    ibexaInstance?: Instance;
}

const findInstance = (element: Element): Instance | undefined => {
    const { idsInstance, ibexaInstance } = element as InstanceHolder;

    return idsInstance ?? ibexaInstance;
};

export const hasInstance = (element: Element): boolean => findInstance(element) !== undefined;

export const getInstance = <T extends Instance = Instance>(element: Element): T => {
    const instance = findInstance(element);

    if (!instance) {
        throw new Error('The element has no instance.');
    }

    return instance as T;
};

export const setInstance = (element: Element, instance: Instance): void => {
    if (hasInstance(element)) {
        throw new Error('The element already has an instance.');
    }

    Object.assign(element, { idsInstance: instance, ibexaInstance: instance });
};

export const clearInstance = (element: Element): void => {
    const holder = element as InstanceHolder;

    findInstance(element)?.releaseContainer?.();

    delete holder.idsInstance;
    delete holder.ibexaInstance;
};
