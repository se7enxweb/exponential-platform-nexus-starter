import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractThemeAssets, themeAssets, resetThemeCache, ageThemeCache, ThemeUnavailable } from '../dist/lib.js';

test('extractThemeAssets: media\'s stylesheets and its first head script, print sheets left out', () => {
  const html = `<html><head><script src="/var/x/guard.js"></script><link rel="stylesheet" href="https://site.test/var/a_all.css">
    <link rel="stylesheet" type="text/css" href="/p.css" media="print"><script src="/var/x/big.js"></script></head><body><link rel="stylesheet" href="/body.css"></body></html>`;
  assert.deepEqual(extractThemeAssets(html, 'https://site.test'), { stylesheets: ['/var/a_all.css'], headScripts: ['/var/x/guard.js'], headConfigs: [], tailScripts: [] });
});

const HEAD = '<html><head><script src="/g.js"></script><link rel="stylesheet" href="/var/a_all.css"></head><body></body></html>';
const answer = (body, status = 200) => async () => new Response(body, { status });

test('themeAssets: one fetch for concurrent pages, then the kept copy', async () => {
  resetThemeCache();
  let calls = 0;
  const f = async () => { calls++; await new Promise((r) => setTimeout(r, 20)); return new Response(HEAD); };
  const [a, b] = await Promise.all([themeAssets('https://s.test', '/react', null, f), themeAssets('https://s.test', '/react', null, f)]);
  assert.deepEqual(a, b);
  assert.deepEqual(a.stylesheets, ['/var/a_all.css']);
  await themeAssets('https://s.test', '/react', null, f);
  assert.equal(calls, 1);
});

test('themeAssets: without any copy, a failing head is ThemeUnavailable (the page goes to PHP)', async () => {
  resetThemeCache();
  await assert.rejects(themeAssets('https://s.test', '/react', null, answer('busy', 429)), ThemeUnavailable);
  resetThemeCache();
  await assert.rejects(themeAssets('https://s.test', '/react', null, answer('<html><head></head></html>')), ThemeUnavailable);
});

test('themeAssets: a slow head stops at the timeout', async () => {
  resetThemeCache();
  const slow = (_u, init) => new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(new Response(HEAD)), 5000);
    init.signal.addEventListener('abort', () => { clearTimeout(t); reject(init.signal.reason); });
  });
  const t0 = Date.now();
  await assert.rejects(themeAssets('https://s.test', '/react', null, slow, undefined, 50), ThemeUnavailable);
  assert.ok(Date.now() - t0 < 1000);
});

test('themeAssets: an old head is used at once while the new one is read; a failed read keeps it', async () => {
  resetThemeCache();
  let calls = 0;
  await themeAssets('https://s.test', '/react', null, async () => { calls++; return new Response(HEAD); });
  ageThemeCache(6 * 60 * 1000);
  let release;
  const slow = () => { calls++; return new Promise((resolve) => { release = () => resolve(new Response(HEAD.replace('a_all.css', 'b_all.css'))); }); };
  const t0 = Date.now();
  const old = await themeAssets('https://s.test', '/react', null, slow);
  assert.ok(Date.now() - t0 < 100, 'no page waits for the new head');
  assert.deepEqual(old.stylesheets, ['/var/a_all.css']);
  assert.equal(calls, 2);
  release();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual((await themeAssets('https://s.test', '/react', null, slow)).stylesheets, ['/var/b_all.css']);
  ageThemeCache(6 * 60 * 1000);
  const kept = await themeAssets('https://s.test', '/react', null, async () => { throw new Error('down'); });
  assert.deepEqual(kept.stylesheets, ['/var/b_all.css']);
});
