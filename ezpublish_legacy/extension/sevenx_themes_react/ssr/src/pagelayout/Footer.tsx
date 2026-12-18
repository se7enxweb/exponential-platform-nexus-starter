/** pagelayout/footer.tpl of media: logo, footer menu, social links, the footer links folder, the page formats line, the site notice. */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { MenuItem, PageData } from '../types.js';
import { SiteLogo } from './Header.js';

function MenuLine({ items, kind }: { items: MenuItem[]; kind: 'additional_menu' | 'footer_links' }): ReactElement {
  const last = items.length - 1;
  return (
    <ul className="nav navbar-nav">
      {items.map((item, i) => (
        <li key={item.id} id={`menu-item-${kind}-location-id-${item.id}`} className={i === 0 ? 'firstli' : i === last ? 'lastli' : undefined} data-location-id={item.id}>
          <a href={item.href}>{item.name}</a>
        </li>
      ))}
    </ul>
  );
}

const SOCIAL = [
  ['facebook', 'Facebook'],
  ['twitter', 'Twitter'],
  ['instagram', 'Instagram'],
  ['linkedin', 'LinkedIn'],
] as const;

/**
 * media's page formats line: this page in the kernel's layouts print, opml and outline (/layout/set/<layout>/<the
 * address as asked for>), with the siteaccess prefix in front as ezurl puts it (/react/layout/set/...). Icons: Bootstrap
 * Icons printer and list-nested (MIT); the OPML icon in one color, adapted from Ken Rossi's OPML icon (CC BY-SA 3.0;
 * sevenx_themes_media design/media/images/icons/README-opml-icon.txt). Same markup as media's.
 */
function PageFormats({ page }: { page: PageData }): ReactElement {
  const here = page.requestPath ?? page.href.slice(page.prefix.length).replace(/^\/+|\/+$/g, '');
  const href = (layout: string): string => aliasHref(page.prefix, `layout/set/${layout}/${here}`);
  return (
    <nav className="footer-formats" aria-label="This page in other formats">
      <ul>
        <li>
          <a href={href('print')} aria-label="Print this page" title="Print this page" rel="nofollow">
            <svg className="footer-formats-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1" />
              <path d="M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1" />
            </svg>
          </a>
        </li>
        <li>
          <a href={href('opml')} type="text/x-opml" aria-label="This page as OPML" title="This page as OPML" rel="alternate nofollow">
            <svg className="footer-formats-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path fillRule="evenodd" d="M3.4375 0h9.125A3.4375 3.4375 0 0 1 16 3.4375v9.125A3.4375 3.4375 0 0 1 12.5625 16h-9.125A3.4375 3.4375 0 0 1 0 12.5625v-9.125A3.4375 3.4375 0 0 1 3.4375 0ZM3.5 1h9A2.5 2.5 0 0 1 15 3.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 12.5v-9A2.5 2.5 0 0 1 3.5 1ZM8 2.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11ZM8 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8ZM8 6.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z" />
            </svg>
          </a>
        </li>
        <li>
          <a href={href('outline')} aria-label="Outline of this page" title="Outline of this page" rel="nofollow">
            <svg className="footer-formats-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path fillRule="evenodd" d="M4.5 11.5A.5.5 0 0 1 5 11h10a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5m-2-4A.5.5 0 0 1 3 7h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m-2-4A.5.5 0 0 1 1 3h10a.5.5 0 0 1 0 1H1a.5.5 0 0 1-.5-.5" />
            </svg>
          </a>
        </li>
      </ul>
    </nav>
  );
}

export function Footer({ page }: { page: PageData }): ReactElement {
  return (
    <footer className="site-footer">
      <div className="container">
        <SiteLogo page={page} />
        <div className="footer-menu">{page.footerMenu.length > 0 && <MenuLine items={page.footerMenu} kind="additional_menu" />}</div>
        <nav className="footer-social" role="navigation">
          <ul>
            {SOCIAL.map(([key, label]) => {
              const href = page.social[key];
              if (!href) return null;
              return (
                <li key={key}>
                  {/* media writes the attributes noreferrer and noopener (not rel); kept for the same DOM */}
                  <a href={href} aria-label={`Visit us on ${label}`} target="_blank" {...{ noreferrer: '', noopener: '' }}>
                    <i className={`icon-${key}`}></i>
                    <span className="tt">{label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        {page.footerLinks.length > 0 && (
          <div className="footer-menu footer-links">
            <MenuLine items={page.footerLinks} kind="footer_links" />
          </div>
        )}
        <PageFormats page={page} />
        <div className="footer-info">
          <a href={page.cookiePolicyHref} className="js-open-ng-cc d-block my-2">Cookie settings</a>
          <div>
            <div className="exp_richtext-field">
              <p>{page.footerNotice}</p>
            </div>
          </div>
          <address>
            Powered by <a href="https://se7enx.com">7x</a> &amp; <a href="https://exponential.earth">Exponential</a>
          </address>
        </div>
      </div>
    </footer>
  );
}
