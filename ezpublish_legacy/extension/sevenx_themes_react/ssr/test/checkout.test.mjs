// The checkout pages (shop/userregister, confirmorder, checkout, orderview) from accountForms.shop (dist/lib.js), and
// the pages media draws for them (dist/render.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkoutAnswer, moduleRoute, moduleSwitchedOff, SESSION_KINDS, shopOrder } from '../dist/lib.js';
import { renderDocument } from '../dist/render.js';

const ALL = ['shop/userregister', 'shop/confirmorder', 'shop/checkout', 'shop/orderview'];

const order = (over = {}) => ({
  id: 7, orderNr: 12, statusName: 'Pending',
  account: { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.invalid', phone: '', street1: 'Main street 1', street2: '', zip: '1234', city: 'Springfield', state: '', country: 'Norway', comment: 'Leave at\nthe door' },
  productItems: [{ id: 70, name: 'Test product', urlAlias: 'test-product-qa', count: '2', vat: '25', discount: '0', priceIncVat: '$10.00', totalPriceExVat: '$16.00', totalPriceIncVat: '$20.00', options: [{ name: 'Size', value: 'L', price: '$1.00' }] }],
  orderItems: [{ description: 'Shipping', priceExVat: '$4.00', priceIncVat: '$5.00' }],
  productTotalExVat: '$16.00', productTotalIncVat: '$20.00', totalExVat: '$20.00', totalIncVat: '$25.00',
  history: [{ modified: '12/08/2026 10:00 am', statusName: 'Pending' }],
  ...over,
});

test('the checkout pages: switched on by name, shop/orderview/<id> with its order, drawn for one session', () => {
  assert.deepEqual(moduleRoute('shop/userregister', ALL), { kind: 'userregister', title: 'Enter account information' });
  assert.deepEqual(moduleRoute('shop/confirmorder', ALL), { kind: 'confirmorder', title: 'Confirm order' });
  assert.deepEqual(moduleRoute('shop/checkout', ALL), { kind: 'checkout', title: '' });
  assert.deepEqual(moduleRoute('shop/orderview/12', ALL), { kind: 'orderview', title: 'Order', orderId: 12 });
  assert.equal(moduleRoute('shop/orderview', ALL), null, 'no order: the kernel answers');
  assert.equal(moduleRoute('shop/orderview/0', ALL), null);
  assert.equal(moduleRoute('shop/orderview/12/x', ALL), null);
  assert.equal(moduleRoute('shop/orderview/12', []), null, 'off by default');
  assert.equal(moduleRoute('shop/confirmorder', []), null);
  assert.equal(moduleSwitchedOff('shop/orderview/12', []), true);
  assert.equal(moduleSwitchedOff('shop/orderview/12', ALL), false);
  assert.equal(moduleSwitchedOff('shop/confirmorder', []), true);
  for (const k of ['userregister', 'confirmorder', 'checkout', 'orderview']) assert.ok(SESSION_KINDS.includes(k), k);
});

test('checkoutAnswer: the account form with its values and country groups', () => {
  const a = checkoutAnswer('userregister', { account: { firstName: 'Jane', lastName: '', email: null, street1: 'Main', street2: '', zip: '', city: 'X', state: '', phone: '', country: 'Norway', comment: '',
    countryGroups: [{ label: 'Most used countries', countries: [{ alpha2: 'NO', name: 'Norway', repeated: false }] }, { label: 'All countries', countries: [{ alpha2: 'NO', name: 'Norway', repeated: true }] }] } }, '/react');
  assert.equal(a.shopAccount.firstName, 'Jane');
  assert.equal(a.shopAccount.email, '');
  assert.equal(a.shopAccount.countryGroups[1].countries[0].repeated, true);
  assert.deepEqual(checkoutAnswer('userregister', { account: null }, '/react'), { pass: 'checkout: the account form is not open to this user' });
});

test('checkoutAnswer: the steps the kernel ran, as the page draws them', () => {
  assert.deepEqual(checkoutAnswer('confirmorder', { confirmOrder: { kind: 'redirect', redirect: '/react/shop/cart', html: null, path: [], order: null } }, '/react'), { redirect: '/react/shop/cart', title: '' });
  assert.deepEqual(checkoutAnswer('checkout', { checkout: { kind: 'empty', redirect: null, html: null, path: [], order: null } }, '/react'), { shopStep: { order: null, html: '' }, title: '' });
  assert.deepEqual(checkoutAnswer('checkout', { checkout: { kind: 'content', redirect: null, html: '<p>Again</p>', path: ['Checkout'], order: null } }, '/react'), { shopStep: { order: null, html: '<p>Again</p>' }, title: 'Checkout' });
  const c = checkoutAnswer('confirmorder', { confirmOrder: { kind: 'order', redirect: null, html: null, path: ['Confirm order'], order: order() } }, '/react');
  assert.equal(c.title, 'Confirm order');
  assert.equal(c.shopStep.order.productItems[0].href, '/react/test-product-qa');
  assert.equal(c.shopStep.order.account.city, 'Springfield');
  const v = checkoutAnswer('orderview', { orderView: { kind: 'order', redirect: null, html: null, path: ['Order list', 'Order #12'], order: order() } }, '/react');
  assert.equal(v.title, 'Order #12');
  // left to PHP: the kernel's error page, a page the user may not open, another account handler's customer
  assert.ok('pass' in checkoutAnswer('orderview', { orderView: { kind: 'error', redirect: null, html: 'denied', path: [], order: null } }, '/react'));
  assert.ok('pass' in checkoutAnswer('checkout', { checkout: null }, '/react'));
  assert.ok('pass' in checkoutAnswer('confirmorder', { confirmOrder: { kind: 'order', redirect: null, html: null, path: [], order: order({ account: null }) } }, '/react'));
  assert.ok('pass' in checkoutAnswer('confirmorder', { confirmOrder: { kind: 'redirect', redirect: null, html: null, path: [], order: null } }, '/react'));
  assert.equal(shopOrder(order({ productItems: [{ ...order().productItems[0], urlAlias: null }] }), '/react').productItems[0].href, null, 'no main node: no link');
});

const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const base = {
  prefix: '/react', href: '/react/shop/confirmorder', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 2, contentId: 0, name: 'Confirm order', classIdentifier: '', pathArray: [] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
  basketViewName: 'cart',
};
const main = (html) => html.slice(html.indexOf('<div id="main"'), html.indexOf('<footer'));

test('confirmorder: media shop/confirmorder.tpl, posting Confirm and Cancel to the kernel', () => {
  const m = main(renderDocument(doc, { ...base, module: { kind: 'confirmorder', title: 'Confirm order', shopStep: { order: shopOrder(order(), '/react'), html: null } } }));
  assert.match(m, /<form(?=[^>]* method="post")(?=[^>]* action="\/react\/shop\/confirmorder")(?=[^>]* name="ConfirmOrder")/);
  assert.doesNotMatch(m, /<!-- -->/, 'one text node per run, as media\'s');
  assert.match(m, /<li class="selected active">3\. Confirm order<\/li>/);
  assert.match(m, /<li>1\. Shopping basket<\/li> <li>2\. Account information<\/li> <li class="selected active">/, 'media\'s whitespace between the steps');
  assert.match(m, /<input type="hidden" name="ProductItemIDList\[\]" value="70"\/><a href="\/react\/test-product-qa">Test product<\/a>/);
  assert.match(m, /<td>25 %<\/td>/);
  assert.match(m, /<td>0%<\/td>/);
  assert.match(m, /<td colSpan="3">|<td colspan="3">/i);
  assert.match(m, /<tr class="bgdark"><td>Shipping:<\/td><td>\$4\.00<\/td><td>\$5\.00<\/td><\/tr>/, 'the first order item is bgdark, as the template\'s sequence');
  assert.match(m, /<strong>Order total:<\/strong>/);
  assert.match(m, /value="Confirm"\/> <input class="btn btn-secondary"/);
  assert.match(m, /Leave at<br\/>\nthe door/, 'the comment with |nl2br');
  assert.doesNotMatch(m, /Phone:/, 'no phone: no line');
});

test('orderview: media shop/orderview.tpl, no form', () => {
  const m = main(renderDocument(doc, { ...base, href: '/react/shop/orderview/7', module: { kind: 'orderview', title: 'Order #12', shopStep: { order: shopOrder(order(), '/react'), html: null } } }));
  assert.match(m, /<h1 class="full-page-title">Order 12<\/h1>/);
  assert.doesNotMatch(m, /<!-- -->/, 'one text node per run, as media\'s');
  assert.match(m, /<p class="order-status">Pending<\/p>/);
  assert.doesNotMatch(m, /<form/);
  assert.match(m, /<tr class="bglight"><td>Shipping:<\/td>/, 'the first order item is bglight here');
  assert.match(m, /<strong>Order total<\/strong>/);
  assert.match(m, /<td class="date">12\/08\/2026 10:00 am<\/td>/);
});

test('userregister: media shop/userregister.tpl with the values and the country select', () => {
  const form = { firstName: 'Jane', lastName: '', email: '', street1: '', street2: '', zip: '', city: '', state: '', phone: '', country: '', comment: '',
    countryGroups: [{ label: 'Most used countries', countries: [{ alpha2: 'NO', name: 'Norway', repeated: false }] }, { label: 'All countries', countries: [{ alpha2: 'AF', name: 'Afghanistan', repeated: false }, { alpha2: 'NO', name: 'Norway', repeated: true }] }] };
  const m = main(renderDocument(doc, { ...base, href: '/react/shop/userregister', module: { kind: 'userregister', title: 'Enter account information', shopAccount: form } }));
  assert.match(m, /<form(?=[^>]* method="post")(?=[^>]* action="\/react\/shop\/userregister")(?=[^>]* name="ShopUserRegister")/);
  assert.doesNotMatch(m, /<!-- -->/, 'one text node per run, as media\'s');
  assert.match(m, /<option value="" selected="">Choose a country<\/option>/);
  assert.match(m, /<optgroup label="All countries"><option value="Afghanistan">Afghanistan<\/option><option value="Norway">Norway<\/option><\/optgroup>/);
  assert.match(m, /<label for="FirstName" class="form-label">First name:\*<\/label>/);
  assert.match(m, /<input(?=[^>]* id="FirstName")(?=[^>]* name="FirstName")(?=[^>]* autocomplete="given-name")(?=[^>]* value="Jane")/i);
  assert.match(m, /<label for="Street2" class="form-label">Address line 2:<\/label>/);
  // a stored country is selected once: the ranked option, never its repeat
  const chosen = main(renderDocument(doc, { ...base, href: '/react/shop/userregister', module: { kind: 'userregister', title: 'x', shopAccount: { ...form, country: 'NO' } } }));
  assert.equal((chosen.match(/selected=""/g) ?? []).length, 1);
  assert.match(chosen, /<option value="Norway" selected="">Norway<\/option><\/optgroup><optgroup label="All countries">/);
  assert.doesNotMatch(chosen, /Choose a country/);
});

test('checkout: the kernel\'s page as it drew it, nothing for an empty one; the site name as the title', () => {
  const html = renderDocument({ ...doc, title: 'Fit & Healthy' }, { ...base, href: '/react/shop/checkout', node: { ...base.node, name: '' }, module: { kind: 'checkout', title: '', shopStep: { order: null, html: '' } } });
  assert.match(html, /<div id="main" class="main-content-block"><\/div>/);
  const again = renderDocument(doc, { ...base, module: { kind: 'checkout', title: 'Checkout', shopStep: { order: null, html: '<div class="checkout-again">Try again</div>' } } });
  assert.match(again, /<div id="main" class="main-content-block"><div class="checkout-again">Try again<\/div><\/div>/);
});

test('CHECKOUT_KINDS: the checkout pages, whose HEAD requests go to PHP, are all session pages', async () => {
  const { CHECKOUT_KINDS, SESSION_KINDS } = await import('../dist/lib.js');
  assert.deepEqual([...CHECKOUT_KINDS], ['userregister', 'confirmorder', 'checkout', 'orderview']);
  for (const k of CHECKOUT_KINDS) assert.ok(SESSION_KINDS.includes(k), k);
});
