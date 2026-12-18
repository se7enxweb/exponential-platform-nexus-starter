/**
 * The checkout pages of media: shop/userregister.tpl (the account form), shop/confirmorder.tpl (the order to
 * confirm), shop/orderview.tpl (a placed order) and shop/checkout (a redirect to the receipt, or the page the kernel
 * drew). What they show comes from the session end point (accountForms.shop), where the kernel runs the same steps
 * as the PHP views (expShopWebSteps): the basket's prices, the confirm order and checkout operations. Every form posts
 * to the kernel's view, as media's does; amounts and dates come formatted by the kernel, as the templates write them.
 */

import { Fragment, type ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData, ShopAccountForm, ShopOrderView } from '../types.js';

type Step = 'account' | 'confirm';

/** The page header with the three checkout steps (inline: media's whitespace between them is kept). */
function StepsHeader({ title, current }: { title: string; current: Step }): ReactElement {
  return (
    <header className="full-page-header text-center no-breadcrumbs">
      <div className="container">
        <h1 className="full-page-title">{title}</h1>
        <ol className="checkout-steps">
          <li>1. Shopping basket</li>{' '}
          <li className={current === 'account' ? 'selected active' : undefined}>2. Account information</li>{' '}
          <li className={current === 'confirm' ? 'selected active' : undefined}>3. Confirm order</li>
        </ol>
      </div>
    </header>
  );
}

/**
 * design:country/options.tpl inside media's shop/country/edit.tpl select. A stored country is selected once: its first
 * option, never the repeat in "All countries" (a select's defaultValue would mark both, so the option says it).
 */
function CountrySelect({ form }: { form: ShopAccountForm }): ReactElement {
  const current = form.country;
  const all = form.countryGroups.flatMap((g) => g.countries);
  const chosen = current === '' ? null : all.find((c) => !c.repeated && (c.alpha2 === current || c.name === current)) ?? null;
  return (
    <select name="Country" id="Country" size={1} className="form-control" autoComplete="country-name">
      {current === '' && (
        <option value="" selected>
          Choose a country
        </option>
      )}
      {form.countryGroups.map((g) => (
        <optgroup key={g.label} label={g.label}>
          {g.countries.map((c, i) => (
            <option key={`${c.alpha2}-${i}`} value={c.name} selected={c === chosen ? true : undefined}>
              {c.name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

function Field({ id, label, required, type = 'text', autoComplete, value }: { id: string; label: string; required: boolean; type?: string; autoComplete: string; value: string }): ReactElement {
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {`${label}:${required ? '*' : ''}`}
      </label>
      <input className="form-control" type={type} id={id} name={id} autoComplete={autoComplete} defaultValue={value} />
    </div>
  );
}

/** A form token of a signed-in user's session, as ezformtoken writes it into every POST form of the page. */
function Token({ page }: { page: PageData }): ReactElement | null {
  return page.account?.formToken ? <input type="hidden" name={page.account.formTokenField} value={page.account.formToken} /> : null;
}

/** shop/userregister.tpl of media, before anything is posted (a post goes to the kernel, which answers itself). */
export function UserRegister({ page, form }: { page: PageData; form: ShopAccountForm }): ReactElement {
  return (
    <>
      <StepsHeader title="Your account information" current="account" />
      <div className="full-form-content">
        <div className="container">
          <form method="post" action={aliasHref(page.prefix, 'shop/userregister')} name="ShopUserRegister" className="embed-form" data-exp-disable-on-submit="StoreButton CancelButton">
            <Token page={page} />
            <div className="form-wrapper">
              <Field id="FirstName" label="First name" required autoComplete="given-name" value={form.firstName} />
              <Field id="LastName" label="Last name" required autoComplete="family-name" value={form.lastName} />
              <Field id="EMail" label="E-mail" required type="email" autoComplete="email" value={form.email} />
              <Field id="Street1" label="Address line 1" required autoComplete="address-line1" value={form.street1} />
              <Field id="Street2" label="Address line 2" required={false} autoComplete="address-line2" value={form.street2} />
              <Field id="Zip" label="Zip" required autoComplete="postal-code" value={form.zip} />
              <Field id="City" label="City" required autoComplete="address-level2" value={form.city} />
              <Field id="State" label="State" required={false} autoComplete="address-level1" value={form.state} />
              <Field id="Phone" label="Phone" required type="tel" autoComplete="tel" value={form.phone} />
              <div className="form-group">
                <label htmlFor="Country" className="form-label">
                  Country:*
                </label>
                <CountrySelect form={form} />
              </div>
              <div className="form-group">
                <label htmlFor="Comment" className="form-label">
                  Comment:
                </label>
                <textarea className="form-control" id="Comment" name="Comment" rows={5} defaultValue={form.comment} />
              </div>
              <div className="buttonblock clearfix">
                <input className="btn btn-primary" type="submit" id="StoreButton" name="StoreButton" value="Continue" />{' '}
                <input className="btn btn-secondary" type="submit" id="CancelButton" name="CancelButton" value="Cancel" />
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

/** shop/accounthandlers/html/ez.tpl of media: the customer and the address. */
function Account({ order }: { order: ShopOrderView }): ReactElement {
  const a = order.account;
  return (
    <>
      <div className="order-account row">
        <div className="order-account-customer">
          <p>
            <strong>Customer</strong>
          </p>
          <p>
            {`Name: ${a.firstName} ${a.lastName}`}
            <br />
            {`Email: ${a.email}`}
            <br />
            {a.phone !== '' && (
              <>
                {`Phone: ${a.phone}`}
                <br />
              </>
            )}
          </p>
        </div>
        <div className="order-account-address">
          <p>
            <strong>Address</strong>
          </p>
          <p>
            {a.street1 !== '' && (
              <>
                {`Address line 1: ${a.street1}`}
                <br />
              </>
            )}
            {a.street2 !== '' && (
              <>
                {`Address line 2: ${a.street2}`}
                <br />
              </>
            )}
            {`Zip: ${a.zip}`}
            <br />
            {`City: ${a.city}`}
            <br />
            {a.state !== '' && (
              <>
                {`State: ${a.state}`}
                <br />
              </>
            )}
            {`Country/region: ${a.country}`}
            <br />
          </p>
        </div>
      </div>
      {a.comment !== '' && (
        <>
          <p>
            <strong>Comment</strong>
          </p>
          <p>
            {/* |nl2br: a <br /> before every line break, the break itself kept */}
            {a.comment.split('\n').map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {i > 0 ? `\n${line}` : line}
              </Fragment>
            ))}
          </p>
        </>
      )}
    </>
  );
}

function ProductName({ item }: { item: ShopOrderView['productItems'][number] }): ReactElement {
  return item.href !== null ? <a href={item.href}>{item.name}</a> : <>{item.name}</>;
}

/** The order summary table both pages share (subtotal, the order items, the total). */
function Summary({ order, totalLabel, exLabel, incLabel, colon, firstRowClass }: { order: ShopOrderView; totalLabel: string; exLabel: string; incLabel: string; colon: boolean; firstRowClass: 'bglight' | 'bgdark' }): ReactElement {
  const other = firstRowClass === 'bglight' ? 'bgdark' : 'bglight';
  return (
    <div className="shop-table-wrap">
      <table className="shop-table">
        <tbody>
          <tr>
            <th>Summary</th>
            <th>{exLabel}</th>
            <th>{incLabel}</th>
          </tr>
          <tr className="bglight">
            <td>Subtotal of items:</td>
            <td>{order.productTotalExVat}</td>
            <td>{order.productTotalIncVat}</td>
          </tr>
          {order.orderItems.map((oi, i) => (
            <tr key={i} className={i % 2 === 0 ? firstRowClass : other}>
              <td>{`${oi.description}:`}</td>
              <td>{oi.priceExVat}</td>
              <td>{oi.priceIncVat}</td>
            </tr>
          ))}
          <tr className="bgdark">
            <td>
              <strong>
                {`${totalLabel}${colon ? ':' : ''}`}
              </strong>
            </td>
            <td>
              <strong>{order.totalExVat}</strong>
            </td>
            <td>
              <strong>{order.totalIncVat}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** shop/confirmorder.tpl of media: the temporary order, Confirm and Cancel posting to the kernel's view. */
export function ConfirmOrder({ page, order }: { page: PageData; order: ShopOrderView }): ReactElement {
  return (
    <>
      <StepsHeader title="Confirm order" current="confirm" />
      <div className="full-form-content shop-checkout">
        <div className="container">
          <form method="post" action={aliasHref(page.prefix, 'shop/confirmorder')} name="ConfirmOrder" className="embed-form" data-exp-disable-on-submit="ConfirmOrderButton CancelButton">
            <Token page={page} />
            <div className="form-group">
              <Account order={order} />
            </div>
            <h2 className="form-section-title">Product items</h2>
            <div className="shop-table-wrap">
              <table className="shop-table">
                <tbody>
                  <tr>
                    <th>Count</th>
                    <th>VAT</th>
                    <th>Price inc. VAT</th>
                    <th>Discount</th>
                    <th>Total price ex. VAT</th>
                    <th>Total price inc. VAT</th>
                  </tr>
                  {order.productItems.map((item) => [
                    <tr key={`n${item.id}`} className="bglight">
                      <td colSpan={6}>
                        <input type="hidden" name="ProductItemIDList[]" value={item.id} />
                        <ProductName item={item} />
                      </td>
                    </tr>,
                    <tr key={`v${item.id}`} className="bgdark">
                      <td>{item.count}</td>
                      <td>{`${item.vat} %`}</td>
                      <td>{item.priceIncVat}</td>
                      <td>{`${item.discount}%`}</td>
                      <td>{item.totalPriceExVat}</td>
                      <td>{item.totalPriceIncVat}</td>
                    </tr>,
                    item.options.length > 0 ? (
                      <tr key={`o${item.id}`}>
                        <td colSpan={6} className="p-0">
                          <table className="shop-options-table w-100">
                            <tbody>
                              <tr>
                                <td colSpan={3}>Selected options</td>
                              </tr>
                              {item.options.map((o, i) => (
                                <tr key={i}>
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
            <h2 className="form-section-title">Order summary</h2>
            <Summary order={order} totalLabel="Order total" exLabel="Total ex. VAT" incLabel="Total inc. VAT" colon firstRowClass="bgdark" />
            <div className="buttonblock clearfix">
              <input className="btn btn-primary" type="submit" id="ConfirmOrderButton" name="ConfirmOrderButton" value="Confirm" />{' '}
              <input className="btn btn-secondary" type="submit" id="CancelButton" name="CancelButton" value="Cancel" />
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

/** shop/orderview.tpl of media: a placed order (no form). */
export function OrderView({ order }: { order: ShopOrderView }): ReactElement {
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">{`Order ${order.orderNr}`}</h1>
          <p className="order-status">{order.statusName}</p>
        </div>
      </header>
      <div className="full-form-content shop-checkout">
        <div className="container">
          <div className="form-group">
            <Account order={order} />
          </div>
          <h2 className="form-section-title">Product items</h2>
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
                </tr>
                {order.productItems.map((item, i) => (
                  <tr key={item.id} className={i % 2 === 0 ? 'bglight' : 'bgdark'}>
                    <td>
                      <ProductName item={item} />
                    </td>
                    <td>{item.count}</td>
                    <td>{`${item.vat} %`}</td>
                    <td>{item.priceIncVat}</td>
                    <td>{`${item.discount}%`}</td>
                    <td>{item.totalPriceExVat}</td>
                    <td>{item.totalPriceIncVat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 className="form-section-title">Order summary</h2>
          <Summary order={order} totalLabel="Order total" exLabel="Total price ex. VAT" incLabel="Total price inc. VAT" colon={false} firstRowClass="bglight" />
          <h2 className="form-section-title">Order history</h2>
          <div className="shop-table-wrap">
            <table className="shop-table">
              <tbody>
                <tr>
                  <th>Date</th>
                  <th>Order status</th>
                </tr>
                {order.history.map((h, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bglight' : 'bgdark'}>
                    <td className="date">{h.modified}</td>
                    <td>{h.statusName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
