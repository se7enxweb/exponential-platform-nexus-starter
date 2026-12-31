/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */

/*
 * The part of Popper that this package uses. The code comes with the assets of the administration interface, where
 * webpack finds it through an alias. With this file a project needs no path for it in its TypeScript settings.
 */
declare module '@popperjs/core' {
    export type Placement = 'bottom-start' | 'top-start';

    export interface State {
        elements: { reference: Element; popper: HTMLElement };
        placement: Placement;
        rects: { popper: { width: number; height: number } };
    }

    export interface Modifier<Name extends string, Options extends object> {
        name: Name;
        enabled: boolean;
        phase: 'beforeRead';
        fn: (data: { state: State; options: Partial<Options> }) => void;
    }

    export interface Instance {
        update: () => Promise<Partial<State>>;
        destroy: () => void;
    }

    export const createPopper: (
        reference: Element,
        popper: HTMLElement,
        options: {
            placement: Placement;
            strategy: 'fixed';
            modifiers: (Modifier<string, object> | { name: string; enabled?: boolean; options?: object })[];
        },
    ) => Instance;
}
