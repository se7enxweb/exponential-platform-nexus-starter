// The error pages react_media draws as media does, from view.resolve's kernelError (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kernelErrorPage, parseRequestPath } from '../dist/lib.js';

test('kernel 20: nothing at the address, 404, the first part of the address in the details', () => {
  const p = kernelErrorPage('notFound', 20, parseRequestPath('/react/recipes/does-not-exist', '/react').alias);
  assert.equal(p?.status, 404);
  assert.equal(p?.code, '404');
  assert.equal(p?.title, "We couldn't find that page");
  assert.equal(p?.search, true);
  assert.deepEqual(p?.actions, ['home', 'sitemap', 'back']);
  assert.deepEqual(p?.details, [['Error', 'kernel 20 (module not found)'], ['Address part', 'recipes']]);
  // decoded, as the kernel reads the module name
  assert.deepEqual(kernelErrorPage('notFound', 20, parseRequestPath('/react/r%C3%A9cipe', '/react').alias)?.details[1], ['Address part', 'récipe']);
  // no address part: no line for it
  assert.deepEqual(kernelErrorPage('notFound', 20, '')?.details, [['Error', 'kernel 20 (module not found)']]);
});

test('kernel 3: a location that is not there', () => {
  const p = kernelErrorPage('notFound', 3, 'content/view/full/999999');
  assert.equal(p?.status, 404);
  assert.equal(p?.title, "This page isn't available");
  assert.deepEqual(p?.details, [['Error', 'kernel 3 (not available)']]);
});

test('everything else is left to PHP', () => {
  // the sign-in page (a passkey challenge of the session) and the signed-in 403 (names the account)
  assert.equal(kernelErrorPage('forbidden', 1, 'users'), null);
  // a hidden location, a class the contract does not show, a kernel without kernelError
  assert.equal(kernelErrorPage('notFound', null, 'secret'), null);
  assert.equal(kernelErrorPage('module', null, 'setup'), null);
  assert.equal(kernelErrorPage('redirect', null, 'old'), null);
  assert.equal(kernelErrorPage('content', null, 'recipes'), null);
  assert.equal(kernelErrorPage('notFound', 1, 'x'), null);
});
