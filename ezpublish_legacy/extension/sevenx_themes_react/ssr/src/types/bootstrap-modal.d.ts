/** Bootstrap 5.2's Modal from its ES module source (only the modal is loaded: no other plugin's data API). */
declare module 'bootstrap/js/src/modal.js' {
  export default class Modal {
    constructor(element: Element, config?: Record<string, unknown>);
    show(relatedTarget?: Element): void;
    hide(): void;
    dispose(): void;
  }
}
