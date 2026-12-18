// The built service reports the extension's version (ezinfo.php 'Version') on /_ssr/health and in its
// "listening" log line, as vite.server.config.ts puts it in at build time.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { test } from 'node:test';

const ezinfo = readFileSync(new URL('../../ezinfo.php', import.meta.url), 'utf8');
const expected = /['"]Version['"]\s*=>\s*['"]([^'"]+)['"]/.exec(ezinfo)?.[1];

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}

test('dist/server.js reports the version of ezinfo.php', async () => {
  assert.ok(expected, 'ezinfo.php states a Version');
  assert.doesNotMatch(readFileSync(new URL('../dist/server.js', import.meta.url), 'utf8'), /__EXP_REACT_VERSION__/);
  const port = await freePort();
  const proc = spawn(process.execPath, [new URL('../dist/server.js', import.meta.url).pathname], {
    env: { ...process.env, EXP_SSR_LISTEN: `127.0.0.1:${port}`, EXP_SSR_SITE_URL: 'http://127.0.0.1:9', EXP_SSR_WARM: 'off', EXP_SSR_API_CACHE: 'off', EXP_SSR_CACHE_DIR: new URL('../dist/.test-cache-version', import.meta.url).pathname, EXP_SSR_LOG: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    const listening = await new Promise((resolve, reject) => {
      let out = '';
      const timer = setTimeout(() => reject(new Error(`no "listening" line in 15 s: ${out}`)), 15_000);
      proc.stdout.on('data', (chunk) => {
        out += chunk;
        for (const l of out.split('\n')) {
          try { const j = JSON.parse(l); if (j.event === 'listening') { clearTimeout(timer); resolve(j); return; } } catch { /* a partial line */ }
        }
      });
      proc.once('exit', (code) => { clearTimeout(timer); reject(new Error(`exited with ${code}: ${out}`)); });
    });
    assert.equal(listening.version, expected);
    const health = await (await fetch(`http://127.0.0.1:${port}/_ssr/health`)).json();
    assert.equal(health.status, 'ok');
    assert.equal(health.version, expected);
  } finally {
    proc.kill('SIGTERM');
  }
});
