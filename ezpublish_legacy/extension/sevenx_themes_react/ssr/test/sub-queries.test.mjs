// A sub-query of a page (meta intro, page extras, topics, item extras, showcase items, video thumbnails) that fails
// for any reason but a schema without the field must not let the page be drawn without that part (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileAnswer, isSchemaMismatch, optionalField } from '../dist/lib.js';

const gqlError = (...codes) => Object.assign(new Error(codes.join('; ')), { name: 'ExponentialGraphQLError', codes });

test('isSchemaMismatch: only GraphQL VALIDATION errors say a field is absent', () => {
  assert.equal(isSchemaMismatch(gqlError('VALIDATION')), true);
  assert.equal(isSchemaMismatch(gqlError('VALIDATION', 'VALIDATION')), true);
  assert.equal(isSchemaMismatch(gqlError('RATE_LIMITED')), false);
  assert.equal(isSchemaMismatch(gqlError('VALIDATION', 'INTERNAL')), false);
  assert.equal(isSchemaMismatch(gqlError()), false);
  assert.equal(isSchemaMismatch(Object.assign(new Error('Rate limited'), { name: 'ExponentialRateLimitError', status: 429 })), false);
  assert.equal(isSchemaMismatch(new Error('fetch failed')), false);
  assert.equal(isSchemaMismatch(null), false);
});

test('optionalField: the absent value for a missing field, the error for anything else', async () => {
  assert.equal(await optionalField(Promise.resolve('x'), null), 'x');
  assert.equal(await optionalField(Promise.reject(gqlError('VALIDATION')), null), null);
  await assert.rejects(optionalField(Promise.reject(gqlError('RATE_LIMITED')), null), /RATE_LIMITED/);
  await assert.rejects(optionalField(Promise.reject(Object.assign(new Error('Rate limited'), { status: 429 })), null), /Rate limited/);
  await assert.rejects(optionalField(Promise.reject(new Error('timeout')), 'none'), /timeout/);
});

test('fileAnswer: a missing file only when the site says so', () => {
  assert.equal(fileAnswer(200, 'image/jpeg'), 'found');
  assert.equal(fileAnswer(200, 'text/html'), 'missing');
  assert.equal(fileAnswer(404, 'text/html'), 'missing');
  assert.equal(fileAnswer(410, ''), 'missing');
  assert.equal(fileAnswer(429, 'text/plain'), 'unknown');
  assert.equal(fileAnswer(503, ''), 'unknown');
  assert.equal(fileAnswer(500, 'text/html'), 'unknown');
});
