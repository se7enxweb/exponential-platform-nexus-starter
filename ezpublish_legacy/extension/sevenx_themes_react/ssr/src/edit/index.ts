/**
 * Inline editing for signed-in editors, loaded only for them (a chunk of its own: visitors never load it).
 * Edits are written as drafts with the editor's own session (the site's session end point and its form token, never
 * a stored key) through @exponentialcms/write, and published only with the overlay's Publish button, so the
 * content's workflows run as for any publish.
 */

import { createClient } from '@exponentialcms/client';
import { createEditSession, createLocalChannel, defineLiveEditElement, type LiveEditElement } from '@exponentialcms/layouts/edit';
import { createWriter } from '@exponentialcms/write';
import type { PageData } from '../types.js';

/** The session's form token, as the PHP design writes it into its head for a signed-in user. */
async function formToken(): Promise<string | null> {
  const res = await fetch(window.location.pathname, { headers: { 'X-Exp-SSR': 'off' }, credentials: 'include' });
  const html = await res.text();
  return /<meta name="csrf-token"[^>]*content="([^"]+)"/.exec(html)?.[1] ?? null;
}

function mark(el: Element | null, contentId: number, field: string, format: 'raw' | 'text'): void {
  if (!el) return;
  el.setAttribute('data-exp-content', String(contentId));
  el.setAttribute('data-exp-field', field);
  el.setAttribute('data-exp-inline', 'text');
  el.setAttribute('data-exp-format', format);
  if (format === 'text') el.setAttribute('data-exp-multiline', 'true');
}

export async function startEditing(page: PageData): Promise<void> {
  const token = await formToken();
  if (!token) return;
  const endpoint = `${window.location.origin}${page.prefix}/graphql/query`;
  const client = createClient({
    url: window.location.origin,
    retry: false,
    fetch: (_input, init) =>
      fetch(endpoint, { ...init, credentials: 'include', headers: { ...(init?.headers as Record<string, string>), 'X-CSRF-Token': token } }),
  });
  const me = await client.request<{ currentUser: { anonymous: boolean } }>('{ currentUser { anonymous } }');
  if (me.currentUser.anonymous) return;

  // What an editor may change in place: the page's own title and intro.
  const id = page.node.contentId;
  mark(document.querySelector('.full-page-title .exp_string-field'), id, 'title', 'raw');
  mark(document.querySelector('.full-page-intro .exp_richtext-field, .full-page-header-text .exp_richtext-field'), id, 'full_intro', 'text');
  const session = createEditSession({ writer: createWriter(client), reader: client });
  defineLiveEditElement(window);
  const overlay = document.createElement('exp-live-edit') as LiveEditElement;
  overlay.channel = createLocalChannel({ session });
  document.body.append(overlay);
  document.documentElement.classList.add('exp-react-editing');
}
