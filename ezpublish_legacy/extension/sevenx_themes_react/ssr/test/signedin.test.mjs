// A page drawn for one visitor is never served to another: the shared page cache is for visitors who are not signed
// in; a signed-in visitor's page is drawn by React on every request with the visitor's session on the API reads (the
// user's own links) and never kept, and the service's own session calls (graphql/token under the prefix) are never
// held by a session check (dist/server.js against a stand-in
// site and API, one service per test).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { drawnForOtherVisitor, isServiceAddress } from '../dist/lib.js';

const HEAD = '<html><head><link rel="stylesheet" href="/var/a_all.css"></head><body></body></html>';
const CHROME = {
  siteInfo: { facebook: null, twitter: null, instagram: null, linkedin: null },
  footerLinks: { mainLocation: { children: { edges: [] } } },
  m92: { id: 92, name: 'Fitness', urlAlias: 'fitness' },
};

/** The site and its API: every address is unknown (media's 404 page, drawn and kept like any page); `sidebarMs`: how
 * long the session end point takes for the editor sidebar check; `admin`: the admin sign-in it reports. */
async function fakeSite({ sidebarMs = 0, admin = 'admin' } = {}) {
  const asked = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const json = (data, headers = {}) => {
        res.writeHead(200, { 'Content-Type': 'application/json', ...headers });
        res.end(JSON.stringify(data));
      };
      if (req.method === 'GET' && req.url === '/react/graphql/token') {
        asked.push({ op: 'token', cookie: req.headers.cookie ?? '' });
        return json({ token: '0123456789abcdef0123456789abcdef01234567', field: 'ezxform_token' });
      }
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(HEAD);
      }
      const { query } = JSON.parse(body);
      const op = /^\s*query\s+(\w+)/.exec(query)?.[1] ?? '?';
      asked.push({ op, cookie: req.headers.cookie ?? '', url: req.url, csrf: req.headers['x-csrf-token'] ?? null });
      if (op === 'ReactMediaAccount') {
        const who = /eZSESSID=(\w+)/.exec(req.headers.cookie ?? '')?.[1] ?? '';
        if (req.url !== '/react/graphql/query' || !who) return json({ data: { accountForms: { profile: null } } });
        return json({ data: { accountForms: { profile: { id: 14, name: `User ${who}`, formToken: `tok-${who}`, formTokenField: 'ezxform_token', menu: { profile: true, edit: true, password: true, basket: false, adminSiteAccess: who.startsWith('editor') ? 'admin' : null } } } } });
      }
      if (op === 'ReactMediaEditorSidebar') return setTimeout(() => json({ data: { accountForms: { profile: { id: 14, menu: { adminSiteAccess: admin } } } } }), sidebarMs);
      if (op === 'ReactMediaPage') return json({ data: { node: null, resolve: { kind: 'notFound', status: 404, kernelError: 20 }, ...CHROME } }, { 'X-Exponential-Cache-Tags': 'ez-all' });
      if (op === 'ReactMediaChrome') return json({ data: CHROME });
      return json({ data: {} });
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
  const dir = mkdtempSync(join(tmpdir(), 'ssr-signedin-'));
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

async function get(base, path, cookie = '') {
  const t0 = Date.now();
  const res = await fetch(`${base}${path}`, { headers: cookie ? { Cookie: cookie } : {}, redirect: 'manual' });
  const html = await res.text();
  return { res, html, ms: Date.now() - t0, reason: res.headers.get('x-exp-ssr-reason'), cache: res.headers.get('x-exp-ssr-cache') };
}

const MEMBER = 'eZSESSID=member1; is_logged_in=true';
const EDITOR = 'eZSESSID=editor1; is_logged_in=true';

test('isServiceAddress: the API, graphql/token and the editor API are never pages', () => {
  for (const a of ['graphql/token', 'graphql/query', 'graphql', 'api/graphql', 'expwt/api/boot/(input)/x', 'ezjscore/call/x', 'explayouts_ui_api/app']) assert.equal(isServiceAddress(a), true, a);
  for (const a of ['', 'fitness', 'graphql-tips', 'apis/x', 'user/edit', 'content/search']) assert.equal(isServiceAddress(a), false, a);
});

test('drawnForOtherVisitor: a shared page (no account) for a signed-in visitor, a session page after sign-out', () => {
  assert.equal(drawnForOtherVisitor({ account: null }, ''), false);
  assert.equal(drawnForOtherVisitor({}, 'eZSESSID=x'), false, 'an anonymous session is not signed in');
  assert.equal(drawnForOtherVisitor({ account: null }, 'eZSESSID=x; is_logged_in=true'), true);
  assert.equal(drawnForOtherVisitor({ account: { name: 'M' } }, 'eZSESSID=x; is_logged_in=true'), false);
  assert.equal(drawnForOtherVisitor({ account: { name: 'M' } }, 'eZSESSID=x'), true);
});

test('anonymous visitors: drawn by React and kept (MISS, then HIT), public with Vary: Cookie', async () => {
  const site = await fakeSite();
  await withService(site, async (base) => {
    const first = await get(base, '/react/anon-page');
    assert.equal(first.res.headers.get('x-exp-render'), 'react-ssr');
    assert.equal(first.cache, 'MISS');
    assert.match(first.html, /user\/login/, 'the anonymous page has the sign-in link');
    const second = await get(base, '/react/anon-page');
    assert.equal(second.cache, 'HIT');
    assert.equal(second.res.headers.get('vary'), 'Cookie');
    // an anonymous session (the basket's cookie, no sign-in) is anonymous too
    const session = await get(base, '/react/anon-page', 'eZSESSID=anon1');
    assert.equal(session.cache, 'HIT');
    assert.doesNotMatch(session.res.headers.get('cache-control') ?? '', /public/, 'never public for a visitor with a session');
    assert.equal(site.asked.some((a) => a.op === 'token' || a.op === 'ReactMediaEditorSidebar'), false, 'no session check for anonymous visitors');
  });
});

test('a signed-in member: drawn by React for the member on every request, with the session on the reads, never kept', async () => {
  const site = await fakeSite({ admin: null });
  await withService(site, async (base) => {
    await get(base, '/react/kept-page');
    assert.equal((await get(base, '/react/kept-page')).cache, 'HIT');
    site.asked.length = 0;
    const member = await get(base, '/react/kept-page', MEMBER);
    assert.equal(member.res.headers.get('x-exp-render'), 'react-ssr');
    assert.equal(member.cache, 'BYPASS');
    assert.equal(member.res.headers.get('cache-control'), 'private, no-store');
    assert.equal(member.res.headers.get('vary'), 'Cookie');
    assert.match(member.html, /User member1/);
    assert.match(member.html, /user\/logout/);
    assert.doesNotMatch(member.html, /data-exp-um="login"/);
    // hydration reads the same account as the server drew
    assert.match(member.html, /"account":\{[^}]*"name":"User member1"/);
    const page = site.asked.find((a) => a.op === 'ReactMediaPage');
    assert.equal(page.url, '/react/graphql/query', 'the page is read through the session end point');
    assert.match(page.cookie, /eZSESSID=member1/);
    assert.equal(page.csrf, '0123456789abcdef0123456789abcdef01234567');
    assert.equal(site.asked.filter((a) => a.op === 'ReactMediaChrome' && a.url === '/react/graphql/query').length, 0, 'the shared chrome stays anonymous');
    // again: drawn again, never from a cache; the anonymous copy is still the kept one
    assert.equal((await get(base, '/react/kept-page', MEMBER)).cache, 'BYPASS');
    const anon = await get(base, '/react/kept-page');
    assert.equal(anon.cache, 'HIT');
    assert.doesNotMatch(anon.html, /User member1/);
  });
});

test('a session\'s page data is kept a short while for that session only: the next view asks nothing, HTML is still drawn per request', async () => {
  const site = await fakeSite({ admin: null });
  await withService(site, async (base) => {
    const first = await get(base, '/react/kept-for-session', MEMBER);
    assert.match(first.html, /User member1/);
    // (the stand-in's pages are error pages, which are not kept: the session's token and account are)
    const ops = () => site.asked.filter((a) => ['token', 'ReactMediaAccount'].includes(a.op)).length;
    const before = ops();
    const again = await get(base, '/react/kept-for-session', MEMBER);
    assert.equal(again.cache, 'BYPASS');
    assert.equal(again.res.headers.get('cache-control'), 'private, no-store');
    assert.match(again.html, /User member1/);
    assert.equal(ops(), before, 'no token or account question for the second view');
    const other = await get(base, '/react/kept-for-session', 'eZSESSID=member2; is_logged_in=true');
    assert.match(other.html, /User member2/); assert.doesNotMatch(other.html, /User member1/);
    assert.ok(ops() > before, 'another session asks for itself');
  });
});

test('two members never see each other\'s page', async () => {
  const site = await fakeSite({ admin: null });
  await withService(site, async (base) => {
    const a = await get(base, '/react/shared-page', 'eZSESSID=alice; is_logged_in=true');
    const b = await get(base, '/react/shared-page', 'eZSESSID=bob; is_logged_in=true');
    assert.match(a.html, /User alice/); assert.doesNotMatch(a.html, /User bob/);
    assert.match(b.html, /User bob/); assert.doesNotMatch(b.html, /User alice/);
    assert.doesNotMatch(b.html, /tok-alice/);
  });
});

test('an editor: content pages drawn by React at once (the inline editor loads in the browser), session pages to PHP at once', async () => {
  const site = await fakeSite({ sidebarMs: 3000 });
  await withService(site, async (base) => {
    const page = await get(base, '/react/', EDITOR);
    assert.equal(page.res.headers.get('x-exp-render'), 'react-ssr');
    assert.match(page.html, /User editor1/);
    assert.ok(page.ms < 2000, `front page answered in ${page.ms} ms`);
    const profile = await get(base, '/react/user/edit', EDITOR);
    assert.equal(profile.reason, 'editor sidebar: pending');
    assert.ok(profile.ms < 500, `user/edit answered in ${profile.ms} ms, the check takes 3 s`);
  });
});

test('graphql/token under the prefix goes to PHP at once, with or without a session (the check never waits for itself)', async () => {
  const site = await fakeSite({ sidebarMs: 3000 });
  await withService(site, async (base) => {
    for (const cookie of ['', MEMBER, EDITOR]) {
      const r = await get(base, '/react/graphql/token', cookie);
      assert.equal(r.reason, 'not a page', cookie);
      assert.ok(r.ms < 500, `${cookie}: ${r.ms} ms`);
    }
    assert.equal((await get(base, '/react/expwt/api/boot/(input)/x', EDITOR)).reason, 'not a page');
    assert.deepEqual(site.asked, [], 'nothing asked');
  });
});
