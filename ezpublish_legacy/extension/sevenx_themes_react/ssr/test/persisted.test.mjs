// Automatic persisted queries of the service's own reads, against the build (dist/persisted.js): node --test test/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { operationOf, persistedBody, persistedFetch, PERSISTED_OPERATIONS, refusesPersisted } from '../dist/persisted.js';

const API = 'https://www.example.com/api/graphql';
const sha = (q) => createHash('sha256').update(q).digest('hex');
const LAYOUT = 'query ExponentialLayout($urlAlias: String!) { layout(urlAlias: $urlAlias) { id } }';

test('operationOf: the name of the query a document starts with', () => {
  assert.equal(operationOf(LAYOUT), 'ExponentialLayout');
  assert.equal(operationOf('  query ReactMediaPage($alias: String!) { node(urlAlias: $alias) { id } }'), 'ReactMediaPage');
  assert.equal(operationOf('{ a1: node(id: 1) { name } }'), null);
  assert.equal(operationOf('mutation Publish { x }'), null);
});

test('persistedBody: the page-independent operations carry their SHA-256, the rest is left as it is', () => {
  const body = persistedBody(JSON.stringify({ query: LAYOUT, variables: { urlAlias: '' }, operationName: 'ExponentialLayout' }));
  const parsed = JSON.parse(body);
  assert.deepEqual(parsed.extensions, { persistedQuery: { version: 1, sha256Hash: sha(LAYOUT) } });
  assert.equal(parsed.query, LAYOUT);
  assert.deepEqual(parsed.variables, { urlAlias: '' });
  // built for one page (the items of a block, a breadcrumb): never stored
  assert.equal(persistedBody(JSON.stringify({ query: 'query ReactMediaItemExtras { l5: node(id: 5) { name } }' })), null);
  assert.equal(persistedBody(JSON.stringify({ query: '{ a89: node(id: 89) { name urlAlias } }' })), null);
  // a session form, the account: never
  assert.equal(persistedBody(JSON.stringify({ query: 'query ReactMediaAccount { accountForms { profile { id } } }' })), null);
  // already persisted, not JSON, no body
  assert.equal(persistedBody(JSON.stringify({ query: LAYOUT, extensions: { persistedQuery: { version: 1, sha256Hash: 'x' } } })), null);
  assert.equal(persistedBody('not json'), null);
  assert.equal(persistedBody(undefined), null);
  for (const name of ['ExponentialLayout', 'ReactMediaPage', 'ReactMediaChrome', 'ReactMediaTopics']) assert.ok(PERSISTED_OPERATIONS.has(name), name);
  for (const name of ['ReactMediaAccount', 'ReactMediaItemExtras', 'ReactMediaContactForm', 'ReactMediaEditorSidebar']) assert.ok(!PERSISTED_OPERATIONS.has(name), name);
});

function fakeApi(answer) {
  const calls = [];
  const fetchImpl = async (input, init) => {
    calls.push(JSON.parse(init.body));
    return answer(calls.length, JSON.parse(init.body));
  };
  return { calls, fetchImpl };
}
const post = (query) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables: { urlAlias: '' } }) });

test('persistedFetch: one request with the hash; the kernel keeps it (X-GraphQL-Cache)', async () => {
  const api = fakeApi(() => new Response('{"data":{"layout":null}}', { status: 200, headers: { 'X-GraphQL-Cache': 'HIT' } }));
  const f = persistedFetch(api.fetchImpl, {});
  const r = await f(API, post(LAYOUT));
  assert.equal(r.status, 200);
  assert.equal(await r.text(), '{"data":{"layout":null}}');
  assert.equal(api.calls.length, 1);
  assert.equal(api.calls[0].extensions.persistedQuery.sha256Hash, sha(LAYOUT));
});

test('persistedFetch: an installation without persisted queries gets the plain query, and only plain ones for a while', async () => {
  let t = 1000;
  const api = fakeApi((n, body) => body.extensions
    ? new Response('{"errors":[{"message":"PersistedQueryNotSupported","extensions":{"code":"PERSISTED_QUERY_NOT_SUPPORTED"}}]}', { status: 200 })
    : new Response('{"data":{"layout":null}}', { status: 200 }));
  const f = persistedFetch(api.fetchImpl, {}, () => t);
  assert.equal(await (await f(API, post(LAYOUT))).text(), '{"data":{"layout":null}}');
  assert.equal(api.calls.length, 2);
  assert.equal(api.calls[1].extensions, undefined);
  await f(API, post(LAYOUT));
  assert.equal(api.calls.length, 3);
  assert.equal(api.calls[2].extensions, undefined);
  t += 5 * 60_000;
  await f(API, post(LAYOUT));
  assert.ok(api.calls[3].extensions, 'tried again after PERSISTED_RETRY_MS');
});

test('persistedFetch: EXP_SSR_PERSISTED_QUERIES=off sends every query as it is; a GET is left alone', async () => {
  const api = fakeApi(() => new Response('{"data":{}}', { status: 200 }));
  await persistedFetch(api.fetchImpl, { EXP_SSR_PERSISTED_QUERIES: 'off' })(API, post(LAYOUT));
  assert.equal(api.calls[0].extensions, undefined);
  const seen = [];
  await persistedFetch(async (i, init) => { seen.push(init); return new Response('{}'); }, {})(API, { method: 'GET' });
  assert.equal(seen[0].body, undefined);
});

test('refusesPersisted', () => {
  assert.ok(refusesPersisted('{"errors":[{"message":"PersistedQueryNotSupported"}]}'));
  assert.ok(!refusesPersisted('{"data":{}}'));
});
