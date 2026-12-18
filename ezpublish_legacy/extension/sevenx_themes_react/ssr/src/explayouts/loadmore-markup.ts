/** The server's markup of a paged collection's navigation, and the browser's appending of a page: for the tests (dist/loadmore.js). */

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LoadMore, type LoadMoreProps } from './LoadMore.js';

export { appendPage } from './LoadMore.js';

export function loadMoreMarkup(props: LoadMoreProps): string {
  return renderToStaticMarkup(createElement(LoadMore, props));
}
