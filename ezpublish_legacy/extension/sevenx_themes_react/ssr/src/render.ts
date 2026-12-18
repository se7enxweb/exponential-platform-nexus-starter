/** The whole document of a page as the service renders it, for tests (built as dist/render.js with React inside). */

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Document } from './Document.js';
import { formTokenMetasFirst, stripImagePreloads } from './lib.js';
import type { DocumentData, PageData } from './types.js';

export function renderDocument(doc: DocumentData, page: PageData): string {
  return formTokenMetasFirst(stripImagePreloads(`<!DOCTYPE html>${renderToString(createElement(Document, { doc, page }))}`));
}
