// The node views the service renders itself (content/view/sitemap/<node>, content/view/tagcloud/<node>) and the
// tag cloud's sizes as eztags writes them (dist/lib.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstWithText, metaDescription, metaIntroQueries, moduleEnabled, moduleRoute, moduleSwitchedOff, nodeViewRoute, parseRequestPath, phpFloat, tagCloudSizeClass } from '../dist/lib.js';

const BOTH = ['content/view/sitemap', 'content/view/tagcloud'];

test('nodeViewRoute: the sitemap and the tag cloud of a node', () => {
  assert.deepEqual(nodeViewRoute('content/view/sitemap/89', BOTH), { view: 'sitemap', nodeId: 89 });
  assert.deepEqual(nodeViewRoute(parseRequestPath('/react/content/view/tagcloud/89/', '/react').alias, BOTH), { view: 'tagcloud', nodeId: 89 });
  for (const a of ['content/view/full/89', 'content/view/sitemap', 'content/view/sitemap/0', 'content/view/sitemap/89/x', 'content/view/sitemap/-1', 'Content/View/Sitemap/89', 'content/view/sitemap/89a', '']) {
    assert.equal(nodeViewRoute(a, BOTH), null, a);
  }
  // the next sections of a site map are view parameters: the PHP page
  const p = parseRequestPath('/react/content/view/sitemap/89/(offset)/12', '/react');
  assert.equal(p.alias, 'content/view/sitemap/89');
  assert.deepEqual(p.viewParameters, { offset: '12' });
});

test('tagCloudSizeClass: steps of 10 percent from 100 to 200, rounded as PHP', () => {
  assert.equal(tagCloudSizeClass(100), 'eztags-cloud-size-0');
  assert.equal(tagCloudSizeClass(104), 'eztags-cloud-size-0');
  assert.equal(tagCloudSizeClass(105), 'eztags-cloud-size-1');
  assert.equal(tagCloudSizeClass(132), 'eztags-cloud-size-3');
  assert.equal(tagCloudSizeClass(168), 'eztags-cloud-size-7');
  assert.equal(tagCloudSizeClass(200), 'eztags-cloud-size-10');
  assert.equal(tagCloudSizeClass(250), 'eztags-cloud-size-10');
});

test('phpFloat: the font size as PHP prints it', () => {
  assert.equal(phpFloat(150), '150');
  assert.equal(phpFloat(100 + 100 / 3), '133.33333333333');
  assert.equal(phpFloat(106.5), '106.5');
});

test('enabledModules: each module page and node view is switched on by name, off by default', () => {
  assert.equal(moduleEnabled(undefined, 'content/view/sitemap'), false);
  assert.equal(moduleEnabled(['content/view/sitemap'], 'content/view/sitemap'), true);
  // the site's switch as it ships: the site map only
  const shipped = ['content/view/sitemap'];
  assert.deepEqual(nodeViewRoute('content/view/sitemap/89', shipped), { view: 'sitemap', nodeId: 89 });
  assert.equal(nodeViewRoute('content/view/tagcloud/89', shipped), null);
  assert.equal(moduleRoute('user/forgotpassword', shipped), null);
  assert.equal(nodeViewRoute('content/view/sitemap/89', undefined), null);
  assert.equal(nodeViewRoute('content/view/sitemap/89', []), null);
  // switched off: PHP at once, before any cached copy
  assert.equal(moduleSwitchedOff('content/view/sitemap/89', shipped), false);
  assert.equal(moduleSwitchedOff('content/view/tagcloud/89', shipped), true);
  assert.equal(moduleSwitchedOff('user/forgotpassword', shipped), true);
  assert.equal(moduleSwitchedOff('user/forgotpassword', ['user/forgotpassword']), false);
  assert.equal(moduleSwitchedOff('fitness', shipped), false);
  assert.equal(moduleSwitchedOff('', undefined), false);
});

test('site.config.json switches on the site map, the tag cloud, the forgotten password page, the basket, the wish list, the search and the sign-in, registration and profile pages, the checkout pages and the edit form', async () => {
  const { readFile } = await import('node:fs/promises');
  const config = JSON.parse(await readFile(new URL('../site.config.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.enabledModules, ['content/view/sitemap', 'content/view/tagcloud', 'user/forgotpassword', 'shop/cart', 'shop/basket', 'shop/wishlist', 'content/search', 'user/login', 'user/register', 'user/edit', 'shop/userregister', 'shop/confirmorder', 'shop/checkout', 'shop/orderview', 'content/edit']);
});

test('a node view has the meta description of the node\'s own page (meta.tpl: teaser_intro, intro, description, else the site\'s)', () => {
  const q = metaIntroQueries('ng_landing_page');
  assert.equal(q.length, 3);
  assert.match(q[0], /\.\.\. on ng_landing_page \{ field: teaser_intro \{ html \} \}/);
  assert.match(q[1], /field: intro \{/);
  assert.match(q[2], /field: description \{/);
  assert.deepEqual(metaIntroQueries('ng landing'), []);
  assert.deepEqual(metaIntroQueries(''), []);
  // sitemap/26210 (the tour, ng_landing_page): its teaser_intro, with the spaces of its paragraph as PHP prints them
  const tour = firstWithText(['<p>A guided tour of Exponential 6.</p>', null, null]);
  assert.equal(metaDescription(tour, 'Site'), ' A guided tour of Exponential 6. ');
  // sitemap/89 (frontpage, empty teaser_intro) and sitemap/40269 (folder, empty description): the site's description
  assert.equal(metaDescription(firstWithText(['<p></p>', null, null]), 'Site'), 'Site');
  assert.equal(metaDescription(firstWithText([null, null, '<section></section>']), 'Site'), 'Site');
  // the first field with text wins, an empty one before it is skipped
  assert.equal(firstWithText(['<p> </p>', '<p>Intro</p>', '<p>Description</p>']), '<p>Intro</p>');
});
