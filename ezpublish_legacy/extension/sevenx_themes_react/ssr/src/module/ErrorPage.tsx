/**
 * error/parts/page.tpl of media: the one look every error page shares, filled as error/kernel/<n>.tpl fills it
 * (lib.ts kernelErrorPage), with the behavior of media's exp-page-actions.js ("Go back") and exp-search-focus.js
 * (the cursor goes into the search field when the page opens, unless something has the focus already, such as the
 * cookie banner on a first visit; then once the banner is answered).
 */

import { useEffect, useRef, type MouseEvent, type ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { SiteError } from '../lib.js';
import type { PageData } from '../types.js';

export function ErrorPage({ page, error }: { page: PageData; error: SiteError }): ReactElement {
  // the site map starts at content.ini RootNode, the node the user menu's site map link uses too
  const rootNode = page.node.locationId;
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusField = () => {
      const active = document.activeElement;
      if (!field.current || (active && active !== document.body && active !== document.documentElement)) return;
      try {
        field.current.focus({ preventScroll: true });
      } catch {
        field.current.focus();
      }
    };
    focusField();
    // the cookie banner answered (hidden again): the field gets the focus then, as media's script does
    const banner = document.getElementById('exp-cc');
    if (!banner) return;
    const watch = new MutationObserver(() => {
      if (banner.hidden) window.setTimeout(focusField, 0);
    });
    watch.observe(banner, { attributes: true, attributeFilter: ['hidden'] });
    return () => watch.disconnect();
  }, []);
  const back = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    history.back();
  };
  return (
    <div className="container container-narrow site-error-page">
      <div className="site-error text-center">
        {error.code !== '' && (
          <p className="site-error-code" aria-hidden="true">
            {error.code}
          </p>
        )}
        <h1 className="site-error-title site-error-generic-title">{error.title}</h1>
        <p className="site-error-message">{error.message}</p>
      </div>
      {error.search && (
        <form className="site-error-search" action={aliasHref(page.prefix, 'content/search')} method="post" role="search">
          <label className="visually-hidden" htmlFor="site-error-search-text">
            Search this site
          </label>
          <input ref={field} id="site-error-search-text" type="search" name="SearchText" data-exp-autofocus="" placeholder="Search this site" />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>
      )}
      <div className="site-error-buttons text-center">
        {error.actions.map((action) => {
          switch (action) {
            case 'home':
              return <a key={action} href={aliasHref(page.prefix, '')} className="btn btn-primary">Go to the home page</a>;
            case 'sitemap':
              return <a key={action} href={aliasHref(page.prefix, `content/view/sitemap/${rootNode}`)} className="btn btn-secondary">Browse the site map</a>;
            case 'back':
              return <a key={action} href="#" className="btn btn-secondary" data-exp-history-back="" onClick={back}>Go back</a>;
            default:
              return null;
          }
        })}
      </div>
      {error.details.length > 0 && (
        <details className="site-error-details">
          <summary>Technical details</summary>
          <dl>
            {error.details.map(([label, value]) => [<dt key={`t-${label}`}>{label}</dt>, <dd key={`d-${label}`}>{value}</dd>])}
          </dl>
        </details>
      )}
    </div>
  );
}
