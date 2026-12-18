/** The browser entry: hydrates the document the SSR service rendered, with the data it rendered it from. */

import { hydrateRoot } from 'react-dom/client';
import { Document } from './Document.js';
import { drawnForOtherVisitor } from './lib.js';
import { themeAssetsFromDom } from './theme.js';
import type { DocumentData, PageData } from './types.js';

/**
 * The page in the window was drawn for another kind of visitor than the one now looking at it (a copy from before a
 * sign-in or sign-out, out of the browser's cache or its back-forward cache): it is asked for again, where the service
 * hands a signed-in visitor to PHP, which draws the user's own links. Once per address and half minute, so a cache
 * that keeps answering with the old copy never makes a loop.
 */
function refreshForThisVisitor(page: PageData): boolean {
  if (!drawnForOtherVisitor(page, document.cookie)) return false;
  const key = `exp-react-refresh:${window.location.pathname}`;
  try {
    const last = Number(window.sessionStorage.getItem(key) ?? 0);
    if (Date.now() - last < 30_000) return false;
    window.sessionStorage.setItem(key, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

const el = document.getElementById('exp-react-data');
if (el?.textContent) {
  const { doc: data, page } = JSON.parse(el.textContent) as { doc: DocumentData; page: PageData };
  // the head's files and data as the server wrote them into the page (the data block does not name them twice)
  const doc: DocumentData = { ...data, ...themeAssetsFromDom(document) };
  // the edit form's inside is server-made markup the data leaves out: hydrated as the document has it
  if (page.editForm) page.editForm.wrapperHtml = document.querySelector('#editform > .form-wrapper')?.innerHTML ?? '';
  // a page shown again from the back-forward cache runs no script: look at the visitor again then
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refreshForThisVisitor(page);
  });
  if (!refreshForThisVisitor(page)) {
    hydrateRoot(document, <Document doc={doc} page={page} />, {
      onRecoverableError(error) {
        console.warn('react_media: hydration', error);
      },
    });
    // Signed-in users only (the kernel's is_logged_in cookie): the editor is a chunk of its own.
    if (!page.module && /(?:^|;\s*)is_logged_in=true/.test(document.cookie)) {
      import('./edit/index.js').then((m) => m.startEditing(page)).catch((e: unknown) => console.warn('react_media: editing', e));
    }
  }
}
