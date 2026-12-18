/**
 * The navigation of a paged collection (block/list/list.tpl, grid.tpl) and its "Load more" link, with the behaviour of
 * media's ajax-load-more.js once the page is hydrated: a click asks the next page from the public load-more end point
 * of explayouts (the link's data-url, under the page's siteaccess), appends the markup it answers exactly as media
 * does, moves data-page on, and hides the link and the navigation after the last page. Before hydration (or without
 * JavaScript) the link is media's own: href="#".
 */

import { useEffect, useRef, useState, type MouseEvent, type ReactElement } from 'react';
import { loadMoreAppendsInside, loadMoreAskable, loadMoreFragment, loadMoreNext, loadMoreUrl } from '../lib.js';

export interface LoadMoreProps {
  totalPages: number;
  type: string;
  blockId: string;
  nodeId: string;
  url: string;
}

/** Appends a page's markup where media's script does, and tells the page as media does (ajax-paging-added). */
export function appendPage(nav: HTMLElement, html: string): void {
  const collection = nav.closest('.ajax-collection') ?? nav.parentElement;
  if (!collection) return;
  const fragment = document.createRange().createContextualFragment(html);
  const container = collection.querySelector('.ajax-container');
  if (container && loadMoreAppendsInside(container.className)) container.appendChild(fragment);
  else nav.parentNode?.insertBefore(fragment, nav);
  collection.dispatchEvent(new CustomEvent('ajax-paging-added', { bubbles: true }));
}

export function LoadMore({ totalPages, type, blockId, nodeId, url }: LoadMoreProps): ReactElement {
  const nav = useRef<HTMLElement>(null);
  const busy = useRef(false);
  const [page, setPage] = useState(2);
  const [navPage, setNavPage] = useState(1);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  // media's script hides the navigation of a collection with one page (no link) as soon as it runs
  useEffect(() => {
    if (totalPages <= 1) setDone(true);
  }, [totalPages]);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (!loadMoreAskable(blockId, nodeId, page, totalPages)) {
      setDone(true);
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    fetch(loadMoreUrl(url, blockId, page, nodeId), { headers: { Accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json() as Promise<unknown>;
      })
      .then((answer) => {
        const html = loadMoreFragment(answer);
        if (html.trim() !== '' && nav.current) appendPage(nav.current, html);
        const next = loadMoreNext(page, totalPages, html);
        if (next.done) setDone(true);
        else {
          setPage(next.page);
          setNavPage(next.page);
        }
      })
      .catch((error: unknown) => {
        console.error('Load more failed', error);
      })
      .finally(() => {
        busy.current = false;
        setLoading(false);
      });
  };

  const hidden = done ? { style: { display: 'none' } } : {};
  return (
    <nav ref={nav} className="ajax-navigation" data-page={String(navPage)} data-total-pages={String(totalPages)} data-type={type} {...hidden}>
      {totalPages > 1 ? (
        <a
          href="#"
          className={loading ? 'ajax-load-more ajax-loading' : 'ajax-load-more'}
          data-page={String(page)}
          data-block-id={blockId}
          data-node-id={nodeId}
          data-url={url}
          rel="nofollow noopener noreferrer"
          onClick={onClick}
          {...(loading ? { 'aria-busy': 'true' } : {})}
          {...hidden}
        >
          Load more
        </a>
      ) : null}
    </nav>
  );
}
