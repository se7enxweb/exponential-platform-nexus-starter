// The webhook receiver (dist/webhook.js): signed requests purge by the event's tags, others are refused.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { signWebhook } from '@exponentialcms/client';
import { makeWebhookHandler } from '../dist/webhook.js';

const SECRET = 'a'.repeat(64);

async function withReceiver(fn, invalidate) {
  const purged = [];
  const handler = makeWebhookHandler({ secret: SECRET, invalidate: invalidate ?? (async (tags) => { purged.push(tags); }) });
  const server = createServer((req, res) => { handler(req, res).catch(() => { res.writeHead(500); res.end(); }); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/_ssr/webhook`;
  try {
    await fn(url, purged);
  } finally {
    server.close();
  }
}

function payload(event, extra = {}) {
  return JSON.stringify({
    data: { contentEvent: { id: '1796376216010281-d9f6e3ce', event, time: '2026-12-04T09:23:36.010Z', objectId: 312, nodeIds: [868], mainNodeId: 868, parentNodeIds: [556], purgeTags: ['c312', 'l868', 'pl556', 'l556', 'p556', 'p2', 'p868', 'dq'], ...extra } },
    extensions: { schema: 'exp-graphql-webhook/1', webhook: 'react', delivery: 'd1', attempt: 1 },
  });
}

async function send(url, body, { secret = SECRET, timestamp = String(Math.floor(Date.now() / 1000)), delivery = 'd1', event = 'publish' } = {}) {
  const signature = await signWebhook(secret, timestamp, body);
  return fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Exponential-Timestamp': timestamp, 'X-Exponential-Signature': signature, 'X-Exponential-Delivery': delivery, 'X-Exponential-Event': event } });
}

test('a signed publish purges the tags of the event; the same delivery again is a duplicate', async () => {
  await withReceiver(async (url, purged) => {
    const r = await send(url, payload('publish'));
    assert.equal(r.status, 204);
    assert.equal(purged.length, 1);
    for (const t of ['c312', 'l868', 'pl556', 'p556', 'dq']) assert.ok(purged[0].includes(t), t);
    const again = await send(url, payload('publish'));
    assert.equal(again.status, 200);
    assert.equal(purged.length, 1);
  });
});

test('clear purges ez-all, ping purges nothing', async () => {
  await withReceiver(async (url, purged) => {
    assert.equal((await send(url, payload('clear'), { delivery: 'd2', event: 'clear' })).status, 204);
    assert.deepEqual(purged[0], ['ez-all']);
    assert.equal((await send(url, payload('ping'), { delivery: 'd3', event: 'ping' })).status, 204);
    assert.equal(purged.length, 1);
  });
});

test('a wrong secret, a stale timestamp, no signature: 401 and nothing purged', async () => {
  await withReceiver(async (url, purged) => {
    assert.equal((await send(url, payload('publish'), { secret: 'b'.repeat(64) })).status, 401);
    assert.equal((await send(url, payload('publish'), { timestamp: String(Math.floor(Date.now() / 1000) - 3600) })).status, 401);
    assert.equal((await fetch(url, { method: 'POST', body: payload('publish') })).status, 401);
    // the body changed after signing
    const ts = String(Math.floor(Date.now() / 1000));
    const sig = await signWebhook(SECRET, ts, payload('publish'));
    const tampered = await fetch(url, { method: 'POST', body: payload('publish', { objectId: 1 }), headers: { 'X-Exponential-Timestamp': ts, 'X-Exponential-Signature': sig } });
    assert.equal(tampered.status, 401);
    assert.equal(purged.length, 0);
  });
});

test('a failed purge answers 500, and the retry of that delivery is processed', async () => {
  let fail = true;
  const done = [];
  await withReceiver(async (url) => {
    assert.equal((await send(url, payload('update'), { delivery: 'd9', event: 'update' })).status, 500);
    fail = false;
    assert.equal((await send(url, payload('update'), { delivery: 'd9', event: 'update' })).status, 204);
    assert.equal(done.length, 1);
  }, async (tags) => {
    if (fail) throw new Error('valkey down');
    done.push(tags);
  });
});

test('a body over 1 MB is refused with 413', async () => {
  await withReceiver(async (url) => {
    const r = await send(url, 'x'.repeat(1_048_577));
    assert.equal(r.status, 413);
  });
});
