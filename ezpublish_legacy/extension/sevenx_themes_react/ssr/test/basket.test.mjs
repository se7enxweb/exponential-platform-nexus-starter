// media's basket from commerce.basket.get, and when the session's basket is rendered (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { basketView, formatMoney, isSignedIn, lineHref, moduleEnabled, moduleRoute, wishlistView } from '../dist/lib.js';

const basket = (over = {}) => ({
  currency: 'USD',
  vatKnown: true,
  lines: [
    { id: 7, nodeId: 301, name: 'Yoga mat', count: 2, unitIncVat: 25, vatPercent: 25, discountPercent: 0, totalIncVat: 50, totalExVat: 40, options: [] },
    { id: 8, nodeId: null, name: 'Gone', count: 1, unitIncVat: 10, vatPercent: -1, discountPercent: 12.5, totalIncVat: 8.75, totalExVat: 7, options: [{ name: 'Size', value: 'L', additionalPrice: 1.5 }] },
  ],
  totals: { totalIncVat: 58.75, totalExVat: 47, shippingIncVat: null, shippingExVat: null },
  ...over,
});

test('formatMoney: as the site language writes a currency, empty for none', () => {
  assert.equal(formatMoney(1234.5, 'USD', 'en-US'), '$1,234.50');
  assert.equal(formatMoney(null, 'USD', 'en-US'), '');
  assert.equal(formatMoney(3, '', 'en-US'), '$3.00');
});

test('basketView: the rows and the summary of media basket.tpl', () => {
  const v = basketView(basket(), '/react', 'en-US');
  assert.ok(v);
  assert.equal(v.lines[0].href, '/react/content/view/full/301');
  assert.equal(v.lines[0].vat, '25 %');
  assert.equal(v.lines[0].priceIncVat, '$25.00');
  assert.equal(v.lines[0].discount, '0%');
  assert.equal(v.lines[1].vat, 'Unknown', 'vat_value -1');
  assert.equal(v.lines[1].discount, '12.5%');
  assert.deepEqual(v.lines[1].options, [{ name: 'Size', value: 'L', price: '$1.50' }]);
  assert.equal(v.subtotalExVat, '$47.00');
  assert.equal(v.subtotalIncVat, '$58.75');
});

test('basketView: a shipping line needs its handler link, which the API does not give: PHP', () => {
  assert.equal(basketView(basket({ totals: { totalIncVat: 63.75, totalExVat: 51, shippingIncVat: 5, shippingExVat: 4 } }), '/react', 'en-US'), null);
});

test('isSignedIn and moduleEnabled: who gets the session basket from React', () => {
  assert.equal(isSignedIn('eZSESSID=a; is_logged_in=true'), true);
  assert.equal(isSignedIn('eZSESSID=a'), false);
  assert.equal(isSignedIn('is_logged_in=truex'), false);
  assert.equal(moduleEnabled(undefined, 'shop/basket'), false, 'off by default');
  assert.equal(moduleEnabled([], 'shop/basket'), false);
  assert.equal(moduleEnabled(['shop/basket'], 'shop/basket'), true);
});

test('wishlistView: media wishlist.tpl rows, an option price only when there is one', () => {
  const v = wishlistView({ items: [
    { id: 4, nodeId: 61, name: 'Yoga mat', count: 3, options: [{ name: 'Size', value: 'L', additionalPrice: 1.5 }, { name: 'Color', value: 'Blue', additionalPrice: 0 }] },
    { id: 5, nodeId: null, name: 'Gone', count: 1, options: [] },
  ] }, '/react', 'USD', 'en-US');
  assert.equal(v.items[0].href, '/react/content/view/full/61');
  assert.equal(v.items[0].count, 3);
  assert.deepEqual(v.items[0].options, ['Size: L ($1.50)', 'Color: Blue']);
  assert.deepEqual(v.items[1].options, []);
});

test('moduleRoute: the basket under either view name and the wish list, each only when switched on', () => {
  assert.equal(moduleRoute('shop/cart', []), null, 'off by default');
  assert.deepEqual(moduleRoute('shop/cart', ['shop/cart']), { kind: 'basket', title: 'Cart' });
  assert.deepEqual(moduleRoute('shop/basket', ['shop/basket']), { kind: 'basket', title: 'Cart' });
  assert.deepEqual(moduleRoute('shop/wishlist', ['shop/wishlist']), { kind: 'wishlist', title: 'Wishlist' });
  assert.equal(moduleRoute('shop/cart/x', ['shop/cart/x']), null);
});

test('SESSION_KINDS: the basket and the wish list are read for one session', async () => {
  const { SESSION_KINDS } = await import('../dist/lib.js');
  assert.ok(SESSION_KINDS.includes('basket') && SESSION_KINDS.includes('wishlist'));
});


test('lineHref: a product at its alias as ezurl gives it, else its system address', () => {
  const aliases = new Map([[59941, 'test-product-qa']]);
  assert.equal(lineHref('/react', 59941, aliases), '/react/test-product-qa');
  assert.equal(lineHref('/react', 61, aliases), '/react/content/view/full/61');
  assert.equal(lineHref('/react', null, aliases), '/react/content/view/full/0');
  assert.equal(basketView({ currency: 'USD', vatKnown: true, lines: [{ id: 1, nodeId: 59941, name: 'QA', count: 1, unitIncVat: 1, vatPercent: 0, discountPercent: 0, totalIncVat: 1, totalExVat: 1, options: [] }],
    totals: { totalIncVat: 1, totalExVat: 1, shippingIncVat: null, shippingExVat: null } }, '/react', 'en-US', aliases).lines[0].href, '/react/test-product-qa');
});
