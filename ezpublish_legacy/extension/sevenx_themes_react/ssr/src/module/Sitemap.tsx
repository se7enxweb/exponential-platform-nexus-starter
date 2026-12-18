/**
 * node/view/sitemap.tpl of media (content/view/sitemap/<node>): the sections under the node, each with its first
 * pages and a link to its own site map when it has more; the pager to the next sections (its pages, with the view
 * parameter (offset), are the PHP design's); and the empty state when there is nothing under the node.
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData, SitemapData } from '../types.js';

export function Sitemap({ page, map }: { page: PageData; map: SitemapData }): ReactElement {
  const sitemapHref = (nodeId: number, offset?: number) => aliasHref(page.prefix, `content/view/sitemap/${nodeId}${offset === undefined ? '' : `/(offset)/${offset}`}`);
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Site map</h1>
        </div>
      </header>
      <div className="container site-map">
        {map.sections.length > 0 ? (
          <>
            <p className="text-center">{`Everything on ${map.name}, section by section.`}</p>
            <div className="site-map-grid">
              {map.sections.map((section) => (
                <section key={section.nodeId} className="site-map-section">
                  <h2>
                    <a href={section.href}>{section.name}</a>
                  </h2>
                  {section.pages.length > 0 && (
                    <>
                      <ul>
                        {section.pages.map((p) => (
                          <li key={p.href}>
                            <a href={p.href}>{p.name}</a>
                          </li>
                        ))}
                      </ul>
                      {section.pageTotal > map.sectionLimit && (
                        <a className="site-map-more" href={sitemapHref(section.nodeId)}>{`All ${section.pageTotal} pages in ${section.name} →`}</a>
                      )}
                    </>
                  )}
                </section>
              ))}
            </div>
            {map.sectionTotal > map.pageLimit && (
              <nav className="site-map-pager" aria-label="Site map pages">
                {/* the first page of sections: no "Previous sections" (offset 0) */}
                <span></span>
                {map.pageLimit < map.sectionTotal && (
                  <a className="btn btn-secondary" href={sitemapHref(map.nodeId, map.pageLimit)}>{'More sections →'}</a>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="site-map-empty">
            <h2>Nothing here yet</h2>
            <p>{`${map.name} has no pages under it at the moment.`}</p>
            <div className="site-error-buttons">
              <a href={aliasHref(page.prefix, '')} className="btn btn-primary">Go to the home page</a>
              {map.parentNodeId > 1 && (
                <a href={sitemapHref(map.parentNodeId)} className="btn btn-secondary">Up one level</a>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
