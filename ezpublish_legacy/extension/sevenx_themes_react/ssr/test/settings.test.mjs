// The react siteaccess settings the extension ships (settings/siteaccess/react/rest.ini.append.php) switch on every
// API feature set whose operations the service calls, so a fresh installation's pages render with React.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ini = readFileSync(new URL('../../settings/siteaccess/react/rest.ini.append.php', import.meta.url), 'utf8');

function enabledSets(text) {
  let sets = [];
  let section = '';
  for (const raw of text.split('\n')) {
    const l = raw.trim();
    if (l.startsWith('#')) continue;
    const s = /^\[(.+)\]$/.exec(l);
    if (s) { section = s[1]; continue; }
    if (section !== 'ApiOperationSettings') continue;
    if (l === 'EnabledSetList[]') sets = [];
    const m = /^EnabledSetList\[\]=(\S+)$/.exec(l);
    if (m) sets.push(m[1]);
  }
  return sets;
}

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [readFileSync(path, 'utf8')] : [];
  });
}

// the set of each GraphQL root field the service asks for
const FIELDS = { commerceBasketGet: 'commerce', commerceWishlistGet: 'commerce', searchPage: 'search', viewResolve: 'view', editorialDraftsForm: 'editorial' };

test('rest.ini of the react siteaccess switches on view, search, commerce and editorial', () => {
  assert.deepEqual(enabledSets(ini).sort(), ['commerce', 'editorial', 'search', 'view']);
});

test('every set whose root field the service asks for is switched on', () => {
  const code = sources(fileURLToPath(new URL('../src', import.meta.url))).join('\n');
  const sets = enabledSets(ini);
  for (const [field, set] of Object.entries(FIELDS)) {
    assert.match(code, new RegExp(`\\b${field}\\b`), `the service asks for ${field}`);
    assert.ok(sets.includes(set), `${field} needs the set ${set}`);
  }
});
