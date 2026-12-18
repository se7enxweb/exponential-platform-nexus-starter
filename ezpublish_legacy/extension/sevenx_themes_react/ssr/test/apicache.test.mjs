// The cache of API answers and its Valkey client, against the build (dist/apicache.js): node --test test/
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { cacheKey, cacheable, cachingFetch, MemoryStore, newStats, readApiCacheConfig, ValkeyStore } from '../dist/apicache.js';

const API = 'https://www.example.com/api/graphql';
const post = (query, variables = {}, headers = {}) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Siteaccess': 'react', ...headers }, body: JSON.stringify({ query, variables }) });

/** A fake API: counts calls, answers `{data}` with the tags given per query. */
function fakeApi(tagsFor = () => 'ez-all c1 l2', status = 200, body = null) {
  const calls = [];
  const fetchImpl = async (input, init) => {
    calls.push({ input, init });
    await new Promise((r) => setTimeout(r, 5));
    const q = JSON.parse(init.body).query;
    return new Response(body ?? JSON.stringify({ data: { q } }), { status, headers: { 'Content-Type': 'application/json', 'X-Exponential-Cache-Tags': tagsFor(q) } });
  };
  return { calls, fetchImpl };
}

test('cacheKey: anonymous reads only; siteaccess and variables are part of the key', () => {
  const a = cacheKey(API, post('{ a }', { x: 1 }));
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(cacheKey(API, post('{ a }', { x: 1 })), a);
  assert.notEqual(cacheKey(API, post('{ a }', { x: 2 })), a);
  assert.notEqual(cacheKey(API, post('{ a }', { x: 1 }, { 'X-Siteaccess': 'site' })), a);
  assert.equal(cacheKey(API, post('mutation { b }')), null);
  assert.equal(cacheKey(API, post('{ a }', {}, { Authorization: 'Bearer x' })), null);
  assert.equal(cacheKey(API, post('{ a }', {}, { Cookie: 'eZSESSID=1' })), null);
  assert.equal(cacheKey(API, { method: 'POST', body: new FormData() }), null);
});

test('cacheable: 200 with data and without errors', () => {
  assert.equal(cacheable(200, '{"data":{"a":1}}'), true);
  assert.equal(cacheable(200, '{"data":{"a":1},"errors":[{"message":"x"}]}'), false);
  assert.equal(cacheable(200, '{"data":null}'), false);
  assert.equal(cacheable(500, '{"data":{"a":1}}'), false);
  assert.equal(cacheable(200, 'not json'), false);
});

test('cachingFetch: the second request is a hit, concurrent ones share one call, a purge by tag drops it', async () => {
  const api = fakeApi((q) => (q.includes('menu') ? 'ez-all c7' : 'ez-all c1 l2'));
  const store = new MemoryStore();
  const stats = newStats();
  const f = cachingFetch({ store, ttlSeconds: 60, fetch: api.fetchImpl, stats });
  const [r1, r2] = await Promise.all([f(API, post('{ page }')), f(API, post('{ page }'))]);
  assert.equal(api.calls.length, 1);
  assert.deepEqual(await r1.json(), { data: { q: '{ page }' } });
  assert.equal(r2.headers.get('X-Exponential-Cache-Tags'), 'ez-all c1 l2');
  const r3 = await f(API, post('{ page }'));
  assert.equal(r3.headers.get('X-Exp-SSR-API-Cache'), 'HIT');
  assert.equal(r3.headers.get('X-Exponential-Cache-Tags'), 'ez-all c1 l2');
  assert.equal(api.calls.length, 1);
  await f(API, post('{ menu }'));
  assert.equal(await store.size(), 2);
  assert.equal(await store.purge(['c1']), 1);
  assert.equal(await store.size(), 1);
  await f(API, post('{ page }'));
  assert.equal(api.calls.length, 3);
  assert.equal(await store.purge(['ez-all']), 2);
  assert.equal(await store.size(), 0);
  assert.equal(stats.hits, 1);
});

test('cachingFetch: mutations, errors and failures go to the API every time', async () => {
  const api = fakeApi(() => 'c1');
  const f = cachingFetch({ store: new MemoryStore(), ttlSeconds: 60, fetch: api.fetchImpl });
  await f(API, post('mutation { m }'));
  await f(API, post('mutation { m }'));
  assert.equal(api.calls.length, 2);
  const failing = fakeApi(() => 'c1', 200, '{"data":null,"errors":[{"message":"no"}]}');
  const g = cachingFetch({ store: new MemoryStore(), ttlSeconds: 60, fetch: failing.fetchImpl });
  const r = await g(API, post('{ a }'));
  assert.equal((await r.json()).errors[0].message, 'no');
  await g(API, post('{ a }'));
  assert.equal(failing.calls.length, 2);
});

test('cachingFetch: a store that fails is a miss, never a failed page', async () => {
  const api = fakeApi();
  const broken = { kind: 'valkey', get: async () => { throw new Error('down'); }, set: async () => { throw new Error('down'); }, purge: async () => 0, size: async () => 0 };
  const stats = newStats();
  const f = cachingFetch({ store: broken, ttlSeconds: 60, fetch: api.fetchImpl, stats });
  const r = await f(API, post('{ a }'));
  assert.equal(r.status, 200);
  assert.equal(stats.storeErrors, 2);
});

test('MemoryStore: answers expire', async () => {
  let now = 1000;
  const s = new MemoryStore(10, () => now);
  await s.set('k', { status: 200, body: '{}', headers: {} }, ['c1'], 5);
  assert.ok(await s.get('k'));
  now += 5001;
  assert.equal(await s.get('k'), null);
});

test('readApiCacheConfig: defaults, webhook ttl, off, bad Valkey URL', () => {
  assert.deepEqual(readApiCacheConfig({}, 'react'), { enabled: true, valkeyUrl: null, prefix: 'expssr:react:', ttlSeconds: 60 });
  assert.equal(readApiCacheConfig({ EXP_SSR_WEBHOOK_SECRET: 's' }, 'react').ttlSeconds, 3600);
  assert.equal(readApiCacheConfig({ EXP_SSR_API_CACHE_TTL: '120' }, 'react').ttlSeconds, 120);
  assert.equal(readApiCacheConfig({ EXP_SSR_API_CACHE: 'off' }, 'react').enabled, false);
  assert.equal(readApiCacheConfig({ EXP_SSR_VALKEY_URL: 'redis://:pw@127.0.0.1:6380/2' }, 'react').valkeyUrl, 'redis://:pw@127.0.0.1:6380/2');
  assert.throws(() => readApiCacheConfig({ EXP_SSR_VALKEY_URL: 'http://x' }, 'react'), /scheme/);
});

/** A small RESP2 server with the commands the store uses, replies split across writes to test the parser. */
function fakeValkey(password = null) {
  const kv = new Map();
  const sets = new Map();
  const seen = [];
  const sockets = new Set();
  const bulk = (s) => (s === null || s === undefined ? '$-1\r\n' : `$${Buffer.byteLength(s)}\r\n${s}\r\n`);
  const arr = (a) => `*${a.length}\r\n${a.map(bulk).join('')}`;
  const server = createServer((sock) => {
    sockets.add(sock);
    sock.on('error', () => undefined);
    sock.on('close', () => sockets.delete(sock));
    let buf = Buffer.alloc(0);
    let chain = Promise.resolve();
    let authed = password === null;
    sock.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      for (;;) {
        // parse *n\r\n($len\r\nbytes\r\n)*
        if (buf.length === 0 || buf[0] !== 42) return;
        let p = buf.indexOf('\r\n');
        if (p < 0) return;
        const n = Number(buf.toString('utf8', 1, p));
        p += 2;
        const args = [];
        for (let i = 0; i < n; i++) {
          const e = buf.indexOf('\r\n', p);
          if (e < 0) return;
          const len = Number(buf.toString('utf8', p + 1, e));
          if (buf.length < e + 2 + len + 2) return;
          args.push(buf.toString('utf8', e + 2, e + 2 + len));
          p = e + 2 + len + 2;
        }
        buf = buf.subarray(p);
        const [cmd, ...a] = args;
        seen.push(cmd.toUpperCase());
        let out;
        if (!authed && cmd !== 'AUTH') out = '-NOAUTH Authentication required.\r\n';
        else
          switch (cmd.toUpperCase()) {
            case 'AUTH': authed = a[a.length - 1] === password; out = authed ? '+OK\r\n' : '-WRONGPASS invalid\r\n'; break;
            case 'SELECT': out = '+OK\r\n'; break;
            case 'GET': out = bulk(kv.get(a[0]) ?? null); break;
            case 'SET': kv.set(a[0], a[1]); out = '+OK\r\n'; break;
            case 'SADD': { const s = sets.get(a[0]) ?? new Set(); sets.set(a[0], s); s.add(a[1]); out = ':1\r\n'; break; }
            case 'EXPIRE': out = ':1\r\n'; break;
            case 'SMEMBERS': out = arr([...(sets.get(a[0]) ?? [])]); break;
            case 'DEL': { let n = 0; for (const k of a) { if (kv.delete(k)) n++; if (sets.delete(k)) n++; } out = `:${n}\r\n`; break; }
            case 'SCAN': {
              const re = new RegExp(`^${a[2].replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
              const keys = [...kv.keys(), ...sets.keys()].filter((k) => re.test(k));
              out = `*2\r\n${bulk('0')}${arr(keys)}`;
              break;
            }
            default: out = `-ERR unknown command ${cmd}\r\n`;
          }
        // in two writes, in order: the client must put partial replies together
        const half = Math.floor(out.length / 2);
        const reply = out;
        chain = chain.then(async () => {
          sock.write(reply.slice(0, half));
          await new Promise((r) => setImmediate(r));
          sock.write(reply.slice(half));
        });
      }
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, kv, sets, seen, close: () => { for (const x of sockets) x.destroy(); server.close(); } })));
}

async function exerciseStore(store) {
  const api = fakeApi((q) => (q.includes('menu') ? 'ez-all c7' : 'ez-all c1 l2'));
  const f = cachingFetch({ store, ttlSeconds: 60, fetch: api.fetchImpl });
  await f(API, post('{ page }'));
  await f(API, post('{ menu }'));
  const hit = await f(API, post('{ page }'));
  assert.equal(hit.headers.get('X-Exp-SSR-API-Cache'), 'HIT');
  assert.equal(api.calls.length, 2);
  assert.equal(await store.size(), 2);
  assert.equal(await store.purge(['l2']), 1);
  assert.equal(await store.size(), 1);
  await f(API, post('{ page }'));
  assert.equal(api.calls.length, 3);
  assert.equal(await store.purge([]), 2);
  assert.equal(await store.size(), 0);
}

test('ValkeyStore over RESP: set, hit, purge by tag, purge all, AUTH and SELECT first', async () => {
  const v = await fakeValkey('s3cret');
  const store = ValkeyStore.fromUrl(`redis://:s3cret@127.0.0.1:${v.port}/3`, 'expssr:test:');
  try {
    await exerciseStore(store);
    assert.deepEqual(v.seen.slice(0, 2), ['AUTH', 'SELECT']);
    assert.ok([...v.kv.keys()].every((k) => k.startsWith('expssr:test:')));
  } finally {
    v.close();
  }
});

test('ValkeyStore: an unreachable server fails fast and the page goes to the API', async () => {
  const store = ValkeyStore.fromUrl('redis://127.0.0.1:1', 'expssr:test:');
  const api = fakeApi();
  const stats = newStats();
  const f = cachingFetch({ store, ttlSeconds: 60, fetch: api.fetchImpl, stats });
  const t0 = Date.now();
  const r = await f(API, post('{ a }'));
  assert.equal(r.status, 200);
  assert.ok(Date.now() - t0 < 2000);
  assert.ok(stats.storeErrors >= 1);
});

const valkeyServer = spawnSync('sh', ['-c', 'command -v valkey-server || command -v redis-server'], { encoding: 'utf8' }).stdout.trim();
test('ValkeyStore against a real valkey-server', { skip: valkeyServer === '' ? 'no valkey-server or redis-server' : false }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'expssr-valkey-'));
  const sock = join(dir, 'v.sock');
  const proc = spawn(valkeyServer, ['--port', '0', '--unixsocket', sock, '--save', '', '--appendonly', 'no', '--dir', dir], { stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      await new Promise((r) => setTimeout(r, 100));
      try {
        const probe = ValkeyStore.fromUrl(`unix://${sock}`, 'expssr:probe:');
        await probe.size();
        break;
      } catch { /* not up yet */ }
    }
    await exerciseStore(ValkeyStore.fromUrl(`unix://${sock}?db=1`, 'expssr:test:'));
  } finally {
    proc.kill();
  }
});
