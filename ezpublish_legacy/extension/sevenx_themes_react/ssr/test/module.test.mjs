// The module pages the service renders itself, and the visitors it leaves them to PHP for (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adminHref, hasSession, isSignedIn, moduleRoute, parseRequestPath, SESSION_KINDS } from '../dist/lib.js';

const ON = ['user/forgotpassword', 'user/login', 'user/edit', 'user/register'];

test('moduleRoute: the forgotten password form, the sign-in form and the profile, each when switched on', () => {
  assert.deepEqual(moduleRoute('user/forgotpassword', ON), { kind: 'forgotpassword', title: 'Forgot password' });
  assert.deepEqual(moduleRoute('user/login', ON), { kind: 'login', title: 'Login' });
  assert.deepEqual(moduleRoute('user/edit', ON), { kind: 'profile', title: 'User profile' });
  assert.equal(moduleRoute('user/login', ['user/forgotpassword']), null);
  assert.deepEqual(moduleRoute('user/register', ON), { kind: 'register', title: 'Register' });
  assert.deepEqual(moduleRoute('content/search', ['content/search']), { kind: 'search', title: 'Search' });
  assert.equal(moduleRoute('content/search', ON), null, 'the search page has its own switch');
  assert.deepEqual(SESSION_KINDS, ['login', 'profile', 'register', 'basket', 'wishlist', 'userregister', 'confirmorder', 'checkout', 'orderview']);
  assert.equal(moduleRoute(parseRequestPath('/react/user/forgotpassword/', '/react').alias, ON)?.kind, 'forgotpassword');
  // a session, a challenge, ids the API does not give: PHP
  for (const a of ['user/login/x', 'user/edit/14', 'user/register/2', 'content/search/x', 'shop/basket/x', 'shop/orderview', 'contact', 'user/forgotpassword/x', 'User/ForgotPassword', '', 'constructor', '__proto__', 'toString']) {
    assert.equal(moduleRoute(a, [...ON, a]), null, a);
  }
});

test('moduleRoute: the answers of the form (view parameters) are not this route', () => {
  const p = parseRequestPath('/react/user/forgotpassword/abc123', '/react');
  assert.equal(moduleRoute(p.alias, ON), null);
  const v = parseRequestPath('/react/user/forgotpassword/(x)/1', '/react');
  assert.equal(Object.keys(v.viewParameters).length, 1);
});

test('hasSession: the kernel session cookie or the signed-in marker', () => {
  assert.equal(hasSession(''), false);
  assert.equal(hasSession('exp_cc=1; theme=dark'), false);
  assert.equal(hasSession('eZSESSID=abc'), true);
  assert.equal(hasSession('a=1; eZSESSIDreact=abc'), true);
  assert.equal(hasSession('is_logged_in=true'), true);
  assert.equal(hasSession('xis_logged_in=true'), false);
});

test('isSignedIn: only the kernel marker of a signed-in session', () => {
  assert.equal(isSignedIn(''), false);
  assert.equal(isSignedIn('eZSESSID=abc'), false);
  assert.equal(isSignedIn('is_logged_in=true'), true);
  assert.equal(isSignedIn('a=1; is_logged_in=true; b=2'), true);
  assert.equal(isSignedIn('is_logged_in=false'), false);
  assert.equal(isSignedIn('xis_logged_in=true'), false);
});

test('adminHref: a siteaccess name under URI matching, nothing else', () => {
  assert.equal(adminHref('admin4l'), '/admin4l/');
  assert.equal(adminHref(null), null);
  assert.equal(adminHref(''), null);
  assert.equal(adminHref('//evil.example'), null);
  assert.equal(adminHref('admin/../x'), null);
});

test('pageWithoutNode: module pages have no node, the site map and the tag cloud are views of one', async () => {
  const { pageWithoutNode, htmlAttr } = await import('../dist/lib.js');
  for (const kind of ['search', 'login', 'forgotpassword', 'register', 'profile', 'basket', 'wishlist']) assert.equal(pageWithoutNode({ kind }), true, kind);
  assert.equal(pageWithoutNode({ kind: 'sitemap' }), false);
  assert.equal(pageWithoutNode({ kind: 'tagcloud' }), false);
  assert.equal(pageWithoutNode(null), false, 'content');
  assert.equal(pageWithoutNode(undefined), false);
  assert.equal(htmlAttr(`Fit & "Healthy" <'x'>`), 'Fit &amp; &quot;Healthy&quot; &lt;&#039;x&#039;&gt;');
});

test('isEditAddress: the kernel edit form in every form of its address, and nothing else', async () => {
  const { isEditAddress } = await import('../dist/lib.js');
  for (const a of ['content/edit', 'content/edit/141', 'content/edit/141/2', 'content/edit/141/2/eng-GB', 'content/edit/141/f/eng-GB', 'content/edit/141/2/ger-DE/eng-GB']) assert.equal(isEditAddress(a), true, a);
  for (const a of ['', 'content/editor', 'content/view/full/2', 'content/search', 'recipes/content/edit', 'contentedit/1', 'user/edit']) assert.equal(isEditAddress(a), false, a);
});
