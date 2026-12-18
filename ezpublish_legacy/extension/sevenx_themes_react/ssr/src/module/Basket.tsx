/**
 * shop/basket.tpl of media. The kernel keeps a basket per session: a visitor without a session has none and gets the
 * empty basket; with the module shop/basket switched on (site.config.json enabledModules) a visitor with a session gets
 * the session's basket, read through the site's session end point. Every form posts to the kernel as media's does.
 */

import type { ReactElement } from 'react';
import { aliasHref, type BasketView } from '../lib.js';
import type { PageData } from '../types.js';

function Header({ view }: { view: string }): ReactElement {
  return (
    <header className="full-page-header text-center no-breadcrumbs">
      <div className="container">
        <h1 className="full-page-title">{view === 'cart' ? 'Cart' : 'Basket'}</h1>
        <ol className="checkout-steps">
          {/* the whitespace between the steps, as media's template writes it: they are inline */}
          <li className="selected active">1. Shopping basket</li>{' '}
          <li>2. Account information</li>{' '}
          <li>3. Confirm order</li>
        </ol>
      </div>
    </header>
  );
}

function Lines({ basket, view }: { basket: BasketView; view: string }): ReactElement {
  return (
    <>
      <div className="shop-table-wrap">
        <table className="shop-table">
          <tbody>
            <tr>
              <th>Product</th>
              <th>Count</th>
              <th>VAT</th>
              <th>Price inc. VAT</th>
              <th>Discount</th>
              <th>Total price ex. VAT</th>
              <th>Total price inc. VAT</th>
              <th>Remove</th>
            </tr>
            {basket.lines.map((l, i) => [
              <tr key={l.id} className={i % 2 === 0 ? 'bgdark' : 'bglight'}>
                <td>
                  <input type="hidden" name="ProductItemIDList[]" value={l.id} />
                  <a href={l.href}>{l.name}</a>
                </td>
                <td>
                  <input className="form-control shop-qty" type="text" name="ProductItemCountList[]" defaultValue={l.count} size={5} />
                </td>
                <td>{l.vat}</td>
                <td>{l.priceIncVat}</td>
                <td>{l.discount}</td>
                <td>{l.totalExVat}</td>
                <td>{l.totalIncVat}</td>
                <td>
                  <input type="checkbox" name="RemoveProductItemDeleteList[]" value={l.id} />
                </td>
              </tr>,
              l.options.length > 0 ? (
                <tr key={`${l.id}-options`}>
                  <td colSpan={8}>
                    <table className="shop-options-table w-100">
                      <tbody>
                        <tr>
                          <td colSpan={3}>Selected options</td>
                        </tr>
                        {l.options.map((o, j) => (
                          <tr key={j}>
                            <td>{o.name}</td>
                            <td>{o.value}</td>
                            <td>{o.price}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              ) : null,
            ])}
          </tbody>
        </table>
      </div>
      <div className="basket-actions buttonblock clearfix shop-actions">
        <input className="btn btn-secondary" type="submit" name="StoreChangesButton" value="Update" />{' '}
        <input className="btn btn-secondary" type="submit" name="RemoveProductItemButton" value="Remove" />
      </div>
      {/* the site's translation names the summary after the basket's view, as its heading */}
      <h2 className="form-section-title">{view === 'cart' ? 'Cart summary' : 'Basket summary'}</h2>
      <div className="shop-table-wrap">
        <table className="shop-table">
          <tbody>
            <tr>
              <th>Summary</th>
              <th>Total price ex. VAT</th>
              <th>Total price inc. VAT</th>
            </tr>
            <tr className="bglight">
              <td>Subtotal of items:</td>
              <td>{basket.subtotalExVat}</td>
              <td>{basket.subtotalIncVat}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="buttonblock clearfix">
        <input className="btn btn-primary" type="submit" id="CheckoutButton" name="CheckoutButton" value="Checkout" />{' '}
        <input className="btn btn-secondary" type="submit" name="ContinueShoppingButton" value="Continue shopping" />
      </div>
    </>
  );
}

export function Basket({ page }: { page: PageData }): ReactElement {
  const basket = page.module?.basket ?? null;
  const view = page.basketViewName;
  return (
    <>
      <Header view={view} />
      <div className="full-form-content shop-checkout">
        <div className="container">
          {basket && !basket.vatKnown && (
            <div className="alert alert-warning">
              <h2>VAT is unknown</h2>
              <p>
                VAT percentage is not yet known for some of the items being purchased. This probably means that some information about you is not yet available and will be obtained during checkout.
              </p>
            </div>
          )}
          <form method="post" name="Basket" className="embed-form" action={aliasHref(page.prefix, `shop/${view}`)}>
            {page.account?.formToken && <input type="hidden" name={page.account.formTokenField} value={page.account.formToken} />}
            {basket ? (
              <Lines basket={basket} view={view} />
            ) : (
              <>
                <div className="alert alert-info">
                  <h2>You have no products in your basket.</h2>
                </div>
                <div className="buttonblock clearfix">
                  <input className="btn btn-secondary" type="submit" name="ContinueShoppingButton" value="Continue shopping" />
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
