// The 404 of an address with no content: the page query carries view.resolve and the chrome, so the error page is
// drawn from that one answer (dist/server.js against a stand-in site and API, one service per test).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HEAD = '<html><head><script src="/g.js"></script><link rel="stylesheet" href="/var/a_all.css"></head><body></body></html>';
const CHROME = {
  siteInfo: { facebook: { url: 'https://www.facebook.com' }, twitter: null, instagram: null, linkedin: null },
  footerLinks: { mainLocation: { children: { edges: [] } } },
  m92: { id: 92, name: 'Fitness', urlAlias: 'fitness' },
};

/** A stand-in for the site (media's head) and its API; `resolves`: whether the page query may ask viewResolve. */
async function fakeSite(resolves) {
  const asked = [];
  const server = createServer((req, res) => {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(HEAD);
    }
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const { query, variables } = JSON.parse(body);
      const op = /^\s*query\s+(\w+)/.exec(query)?.[1] ?? '?';
      asked.push({ op, query, variables });
      const answer = (data, errors) => {
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Exponential-Cache-Tags': op === 'ReactMediaPage' ? 'ez-all exp-routing' : 'ez-all' });
        res.end(JSON.stringify(errors ? { errors, data: null } : { data }));
      };
      if (op === 'ReactMediaPage') {
        if (query.includes('viewResolve') && !resolves) return answer(null, [{ message: 'Cannot query field "viewResolve" on type "Query".' }]);
        return answer({ node: null, ...(query.includes('viewResolve') ? { resolve: { kind: 'notFound', status: 404, kernelError: 20 } } : {}), ...CHROME });
      }
      if (op === 'ReactMediaResolve') return answer({ viewResolve: { kind: 'notFound', status: 404, kernelError: 20 } });
      if (op === 'ReactMediaChrome') return answer(CHROME);
      return answer({});
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, asked, url: `http://127.0.0.1:${server.address().port}` };
}

async function freePort() {
  const s = createServer();
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const port = s.address().port;
  await new Promise((r) => s.close(r));
  return port;
}

async function withService(site, fn, extraEnv = {}) {
  const port = await freePort();
  const dir = mkdtempSync(join(tmpdir(), 'ssr-notfound-'));
  const proc = spawn(process.execPath, [new URL('../dist/server.js', import.meta.url).pathname], {
    env: { ...process.env, EXP_SSR_LISTEN: `127.0.0.1:${port}`, EXP_SSR_SITE_URL: site.url, EXP_SSR_PATH_PREFIX: '/react', EXP_SSR_API_CACHE: 'off', EXP_SSR_WARM: 'off', EXP_SSR_CACHE_DIR: dir, EXP_SSR_LOG: join(dir, 'ssr.log'), ...extraEnv },
    stdio: 'ignore',
  });
  try {
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 100; i++) {
      if (await fetch(`${base}/_ssr/health`).then((r) => r.ok, () => false)) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    await fn(base);
  } finally {
    proc.kill();
    site.server.close();
  }
}

test('an unknown address: one page query brings the 404, the chrome is read once and kept, no view.resolve of its own', async () => {
  const site = await fakeSite(true);
  await withService(site, async (base) => {
    const res = await fetch(`${base}/react/no-such-page-123`);
    const html = await res.text();
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('x-exp-render'), 'react-ssr');
    assert.match(html, /We couldn&#x27;t find that page|We couldn't find that page/);
    assert.match(html, /Fitness/);
    const ops = site.asked.map((a) => a.op);
    assert.equal(ops.filter((o) => o === 'ReactMediaPage').length, 1);
    assert.equal(ops.includes('ReactMediaResolve'), false);
    assert.equal(ops.filter((o) => o === 'ReactMediaChrome').length, 1, 'the chrome next to the page query');
    const page = site.asked.find((a) => a.op === 'ReactMediaPage');
    assert.equal(page.query.includes('footerLinks'), false, 'the chrome is not in the page query');
    assert.equal(page.variables.path, '/no-such-page-123');
    assert.equal(page.variables.alias, 'no-such-page-123');
    // the page's cache tags are those of the page query
    assert.match(res.headers.get('x-exponential-cache-tags') ?? '', /exp-routing/);
    // a second unknown address: the kept chrome, only the page query
    site.asked.length = 0;
    const again = await fetch(`${base}/react/no-such-page-456`);
    await again.text();
    // (the topic pages, asked next to every page query for the main topic's link, are a query of their own)
    assert.equal(again.status, 404);
    assert.deepEqual(site.asked.map((a) => a.op).filter((o) => o.startsWith('ReactMedia') && o !== 'ReactMediaTopics'), ['ReactMediaPage']);
  });
});

test('an API without viewResolve in the page query: asked on its own, the chrome still reused, then never again in the page query', async () => {
  const site = await fakeSite(false);
  await withService(site, async (base) => {
    const first = await fetch(`${base}/react/no-such-page-a`);
    await first.text();
    assert.equal(first.status, 404);
    const ops = site.asked.map((a) => a.op);
    assert.deepEqual(ops.filter((o) => o === 'ReactMediaPage' || o === 'ReactMediaResolve'), ['ReactMediaPage', 'ReactMediaPage', 'ReactMediaResolve']);
    site.asked.length = 0;
    const second = await fetch(`${base}/react/no-such-page-b`);
    await second.text();
    assert.equal(second.status, 404);
    const pages = site.asked.filter((a) => a.op === 'ReactMediaPage');
    assert.equal(pages.length, 1);
    assert.equal(pages[0].query.includes('viewResolve'), false);
    assert.equal(site.asked.some((a) => a.op === 'ReactMediaChrome'), false, 'the kept chrome');
  });
});

test('a kept 404 is never served stale: once out of date it is drawn again before the visitor gets it', async () => {
  const site = await fakeSite(true);
  await withService(site, async (base) => {
    const first = await fetch(`${base}/react/no-such-page-stale`);
    await first.text();
    assert.equal(first.headers.get('x-exp-ssr-cache'), 'MISS');
    const fresh = await fetch(`${base}/react/no-such-page-stale`);
    await fresh.text();
    assert.equal(fresh.headers.get('x-exp-ssr-cache'), 'HIT');
    await new Promise((r) => setTimeout(r, 1300));
    const asked = site.asked.filter((a) => a.op === 'ReactMediaPage').length;
    const later = await fetch(`${base}/react/no-such-page-stale`);
    await later.text();
    assert.equal(later.status, 404);
    assert.equal(later.headers.get('x-exp-ssr-cache'), 'MISS', 'not the stale copy');
    assert.equal(site.asked.filter((a) => a.op === 'ReactMediaPage').length, asked + 1, 'asked again before answering');
  }, { EXP_SSR_CACHE_TTL: '1' });
});
