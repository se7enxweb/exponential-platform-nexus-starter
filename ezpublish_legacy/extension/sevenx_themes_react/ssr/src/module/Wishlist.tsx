/**
 * shop/wishlist.tpl of media, for a signed-in visitor (enabledModules shop/wishlist): the wish list of the session's
 * user, read through the site's session end point. The form posts to the kernel as media's does, with the session's
 * form token as the kernel writes it into every POST form.
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData } from '../types.js';

export function Wishlist({ page }: { page: PageData }): ReactElement {
  const list = page.module?.wishlist ?? null;
  const items = list?.items ?? [];
  const basketHref = aliasHref(page.prefix, `shop/${page.basketViewName}`);
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Wish list</h1>
        </div>
      </header>
      <div className="full-form-content shop-checkout acc-content">
        <div className="container acc shop-wishlist">
          <form method="post" action={aliasHref(page.prefix, 'shop/wishlist')}>
            {page.account?.formToken && <input type="hidden" name={page.account.formTokenField} value={page.account.formToken} />}
            {items.length > 0 ? (
              <>
                <div className="shop-table-wrap">
                  <table className="shop-table">
                    <tbody>
                      <tr>
                        <th>Product</th>
                        <th>Count</th>
                        <th>
                          <span className="mp-sr">Remove items</span>
                        </th>
                      </tr>
                      {items.map((it, i) => (
                        <tr key={it.id} className={i % 2 === 0 ? 'bglight' : 'bgdark'}>
                          <td>
                            <input type="hidden" name="ProductItemIDList[]" value={it.id} />
                            <a href={it.href}>{it.name}</a>
                            {it.options.length > 0 && (
                              <ul className="shop-wishlist-options" aria-label="Selected options">
                                {it.options.map((o, j) => (
                                  <li key={j}>{o}</li>
                                ))}
                              </ul>
                            )}
                          </td>
                          <td>
                            <input className="form-control shop-qty" type="text" name="ProductItemCountList[]" defaultValue={it.count} size={5} aria-label="Count" />
                          </td>
                          <td>
                            <input type="checkbox" name="RemoveProductItemDeleteList[]" value={it.id} aria-label={`Remove items: ${it.name}`} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="buttonblock acc-actions">
                  <input className="btn btn-primary" type="submit" name="StoreChangesButton" value="Store" />{' '}
                  <input className="btn btn-secondary" type="submit" name="RemoveProductItemButton" value="Remove items" />{' '}
                  <a className="btn btn-outline" href={basketHref}>
                    Shopping basket
                  </a>
                </div>
              </>
            ) : (
              <>
                <div className="full-form-response">
                  <h2>Empty wish list</h2>
                </div>
                <div className="acc-actions">
                  <a className="btn btn-secondary" href={basketHref}>
                    Shopping basket
                  </a>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
