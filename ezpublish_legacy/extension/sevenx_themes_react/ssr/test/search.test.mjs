// The search page's address and the template operators it ports (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRequestPath, phpTrim, searchViewPath, shorten, stripTags, takesViewParameters, viewParameter } from '../dist/lib.js';

test('takesViewParameters: only the search page', () => {
  assert.equal(takesViewParameters('content/search'), true);
  for (const a of ['', 'content', 'content/search/x', 'user/forgotpassword', 'recipes']) assert.equal(takesViewParameters(a), false, a);
});

test('searchViewPath: the view parameters in the order of the address, the kernel escapes kept', () => {
  const p = parseRequestPath('/react/content/search/(text)/easter~20eggs/(offset)/10', '/react');
  assert.equal(p.alias, 'content/search');
  assert.equal(searchViewPath(p.viewParameters), '/(text)/easter~20eggs/(offset)/10');
  assert.equal(searchViewPath(parseRequestPath('/react/content/search/(text)/a%20b', '/react').viewParameters), '/(text)/a b');
  assert.equal(searchViewPath({ text: 'a/b' }), '/(text)/a~2Fb', 'a slash stays inside its value');
  assert.equal(searchViewPath({}), '');
});

test('viewParameter: expViewParameters::encode()', () => {
  assert.equal(viewParameter('recipe'), 'recipe');
  assert.equal(viewParameter('easter eggs'), 'easter%20eggs');
  assert.equal(viewParameter('a/b (c)'), 'a~2Fb%20~28c~29');
  assert.equal(viewParameter('50% + x?'), '50~25%20~2B%20x~3F');
  assert.equal(viewParameter("it's, a:b@c=d!*"), 'it%27s,%20a:b@c=d!*');
  assert.equal(viewParameter('..'), '~2E~2E');
  assert.equal(viewParameter('Müsli'), 'M%C3%BCsli');
});

test('stripTags, phpTrim, shorten: xml|strip_tags|trim|shorten(210)', () => {
  const xml = '<?xml version="1.0" encoding="utf-8"?>\n<section xmlns:image="http://ez.no/namespaces/ezpublish3/image/"><paragraph>Fish &amp; chips<!-- x --></paragraph></section>\n';
  assert.equal(phpTrim(stripTags(xml)), 'Fish &amp; chips');
  assert.equal(shorten('abc', 210), 'abc');
  const long = 'x'.repeat(211);
  assert.equal(shorten(long, 210), `${'x'.repeat(207)}...`);
  assert.equal(shorten(`${'y'.repeat(206)}  ${'z'.repeat(10)}`, 210), `${'y'.repeat(206)}...`, 'trimmed before the dots');
  assert.equal(shorten('ü'.repeat(210), 210), 'ü'.repeat(210), 'counted in characters');
});
