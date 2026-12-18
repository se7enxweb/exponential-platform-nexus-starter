import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ownRequestSignature } from '../dist/selfsign.js';

test('ownRequestSignature: the shield\'s HMAC over time, method, host and target', () => {
  const dir = mkdtempSync(join(tmpdir(), 'selfsign-'));
  const file = join(dir, 'self.key');
  const key = 'a'.repeat(64);
  writeFileSync(file, key + '\n');
  const sig = ownRequestSignature('https://Example.COM/react/graphql/query?x=1', 'post', 1700000000, file);
  const want = createHmac('sha256', key).update('1700000000\nPOST\nexample.com\n/react/graphql/query?x=1').digest('hex');
  assert.equal(sig, `1700000000.${want}`);
});

test('ownRequestSignature: no key, no signature', () => {
  assert.equal(ownRequestSignature('https://example.com/', 'GET', 1700000000, '/nonexistent/self.key'), null);
  const dir = mkdtempSync(join(tmpdir(), 'selfsign-'));
  const file = join(dir, 'self.key');
  writeFileSync(file, 'not a key');
  assert.equal(ownRequestSignature('https://example.com/', 'GET', 1700000000, file), null);
});
