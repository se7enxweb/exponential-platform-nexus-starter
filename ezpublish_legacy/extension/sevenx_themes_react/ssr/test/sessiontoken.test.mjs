// A signed-in session's page: the session's form token from the kernel's graphql/token, sent to graphql/query as
// X-CSRF-Token (ezformtoken refuses a signed-in POST without it) (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formTokenHeader, isSignedIn } from '../dist/lib.js';

test('formTokenHeader: the token of graphql/token as X-CSRF-Token', () => {
  assert.deepEqual(formTokenHeader({ token: '0123456789abcdef0123456789abcdef01234567', field: 'ezxform_token' }), { 'X-CSRF-Token': '0123456789abcdef0123456789abcdef01234567' });
});

test('formTokenHeader: no header for no token, a broken answer or a value that is not a token', () => {
  for (const answer of [null, undefined, [], 'abc', { token: null, field: 'ezxform_token' }, { token: '' }, { token: 12345678 }, { token: 'abc' }, { token: 'abc def ghi jkl' }, { token: 'x\r\nSet-Cookie: a=b' }, { error: 'The GraphQL API is switched off in this siteaccess.' }]) {
    assert.equal(formTokenHeader(answer), null, JSON.stringify(answer));
  }
});

test('only a signed-in session reads the token first', () => {
  assert.equal(isSignedIn('eZSESSID=abc'), false);
  assert.equal(isSignedIn('eZSESSID=abc; is_logged_in=true'), true);
});

test('the profile links the basket under the shop.ini BasketViewName, as media does (shop/cart on the demo)', async () => {
  const { renderDocument } = await import('../dist/render.js');
  const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
  const links = { apiKeysCanCreate: false, apiKeysTotal: 0, apiKeysActive: 0, twoFactorSetup: false, twoFactorPresent: false, twoFactorActive: false, twoFactorMethod: null, passkeys: false, sessions: false, security: false, bookmarks: false, drafts: false, orders: false, pendingList: false, notifications: false, shop: true, basketCount: 1 };
  const page = {
    prefix: '/react', href: '/react/user/edit', siteName: 'Fit & Healthy', language: 'en-US',
    node: { locationId: 2, contentId: 0, name: 'User profile', classIdentifier: '', pathArray: [] },
    layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
    social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
    basketViewName: 'cart', module: { kind: 'profile', title: 'User profile' },
    profile: { id: 62033, login: 'jane', email: 'jane@example.invalid', name: 'Jane', redirectIfDiscarded: null, links },
  };
  const html = renderDocument(doc, page);
  assert.match(html, /<a href="\/react\/shop\/cart">Shopping basket<\/a>/);
  assert.doesNotMatch(html, /href="\/react\/shop\/basket"/);
});

test('the wish list links the basket under the shop.ini BasketViewName, as media does', async () => {
  const { renderDocument } = await import('../dist/render.js');
  const { wishlistView } = await import('../dist/lib.js');
  const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
  const wishlist = wishlistView({ items: [{ id: 7, nodeId: 301, name: 'Yoga mat', count: 2, options: [] }] }, '/react', 'USD', 'en-US');
  const page = {
    prefix: '/react', href: '/react/shop/wishlist', siteName: 'Fit & Healthy', language: 'en-US',
    node: { locationId: 2, contentId: 0, name: 'Wishlist', classIdentifier: '', pathArray: [] },
    layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
    social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
    basketViewName: 'cart', module: { kind: 'wishlist', title: 'Wishlist', wishlist },
  };
  const html = renderDocument(doc, page);
  assert.match(html, /href="\/react\/shop\/cart"/);
  assert.doesNotMatch(html, /href="\/react\/shop\/basket"/);
});
