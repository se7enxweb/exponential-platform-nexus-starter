/**
 * navigator/google.tpl of media: Previous, the first page and "...", two pages on either side of the current one,
 * "..." and the last page, Next. The offset is written first, then the other view parameters, then the suffix.
 */

import type { ReactElement } from 'react';

interface Props {
  /** The page's address in the siteaccess, without view parameters (`/react/content/search`). */
  pageUri: string;
  /** Written after the offset (`/(text)/easter`). */
  suffix: string;
  itemCount: number;
  itemLimit: number;
  offset: number;
}

const LEFT_MAX = 2;
const RIGHT_MAX = 2;

export function Navigator({ pageUri, suffix, itemCount, itemLimit, offset }: Props): ReactElement | null {
  const pageCount = Math.ceil(itemCount / itemLimit);
  if (pageCount <= 1) return null;
  const current = Math.min(pageCount, Math.ceil(offset / itemLimit));
  const previous = current * itemLimit - itemLimit;
  const next = current * itemLimit + itemLimit;
  const leftLength = Math.min(current, LEFT_MAX);
  const rightLength = Math.max(Math.min(pageCount - current - 1, RIGHT_MAX), 0);
  const at = (pageOffset: number): string => `${pageUri}${pageOffset > 0 ? `/(offset)/${pageOffset}` : ''}${suffix}`;
  const page = (index: number): ReactElement => (
    <li key={`p${index}`} className="page-item d-none d-sm-block">
      <a href={at(index * itemLimit)} className="page-link" aria-label={`Go to page ${index + 1}`}>
        {index + 1}
      </a>
    </li>
  );
  const items: ReactElement[] = [];
  if (previous >= 0) {
    items.push(
      <li key="prev" className="page-item">
        <a href={at(previous)} className="page-link" rel="prev" aria-label="Go to previous page">
          Previous
        </a>
      </li>,
    );
  }
  if (current > LEFT_MAX) {
    items.push(page(0));
    if (current - leftLength > 1) {
      items.push(
        <li key="sep-left" className="page-item disabled d-none d-sm-block">
          <span className="page-link page-link-separate">...</span>
        </li>,
      );
    }
  }
  for (let i = 0; i < leftLength; i++) items.push(page(current - leftLength + i));
  items.push(
    <li key="current" className="page-item current">
      <span className="page-link">
        {current + 1}
        <span className="d-inline d-sm-none">{` of ${pageCount}`}</span>
      </span>
    </li>,
  );
  for (let i = 0; i < rightLength; i++) items.push(page(current + 1 + i));
  if (pageCount > current + RIGHT_MAX + 1) {
    if (current + RIGHT_MAX + 2 < pageCount) {
      items.push(
        <li key="sep-right" className="page-item disabled d-none d-sm-block">
          <span className="page-link page-link-separate">...</span>
        </li>,
      );
    }
    items.push(page(pageCount - 1));
  }
  if (next < itemCount) {
    items.push(
      <li key="next" className="page-item">
        <a href={at(next)} className="page-link" rel="next" aria-label="Go to next page">
          Next
        </a>
      </li>,
    );
  }
  return (
    <nav className="page-navigation" role="navigation" aria-label="Pagination navigation">
      <ul>{items}</ul>
    </nav>
  );
}
