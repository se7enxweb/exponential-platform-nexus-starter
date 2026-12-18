// The page head and body end as media's pagelayout writes them (dist/render.js, dist/lib.js): media's head data blocks
// and the scripts that end media's body, written by the server; the theme's files named once in the page; a new pack
// stamp gives a new head key; a signed-in session's kept data never outlives a sign-in or sign-out.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';
import { extractThemeAssets, themeKey, sessionDataKeyMaterial } from '../dist/lib.js';

const MEDIA = `<!DOCTYPE html><html><head><meta charset="utf-8">
<script src="/var/site/cache/public/javascript/guard_100.js"></script>
<link rel="stylesheet" href="/var/site/cache/public/stylesheets/a_100_all.css">
<script src="/var/site/cache/public/javascript/index_100.js"></script>
<script type="application/ld+json">{"@context":"https://schema.org"}</script>
<script type="application/json" id="exp-yt-config">{"notice":"Playing \\u003cb\\u003e","privacyUrl":"\\/privacy-policy"}</script><script defer type="text/javascript" src="/var/site/cache/public/javascript/noncritical_100.js"></script>
</head><body><div id="page"></div>
<script type="application/json" id="exp-cc-config">{"a":1}</script>
<section class="exp-cc"></section>
<script>console.log('inline')</script>
<script type="application/json" id="exp-sw-config">{"sessionCookie":"eZSESSID"}</script>
<script src="https://site.test/var/site/cache/public/javascript/sw_100.js"></script>
<script src="/var/site/cache/public/javascript/swap_99.js"></script>
</body></html>`;

test('extractThemeAssets: the head data blocks and the run of scripts that ends the body; media\'s behaviour bundles left out', () => {
  const a = extractThemeAssets(MEDIA, 'https://site.test');
  assert.deepEqual(a.stylesheets, ['/var/site/cache/public/stylesheets/a_100_all.css']);
  assert.deepEqual(a.headScripts, ['/var/site/cache/public/javascript/guard_100.js']);
  assert.deepEqual(a.headConfigs, [{ id: 'exp-yt-config', json: '{"notice":"Playing \\u003cb\\u003e","privacyUrl":"\\/privacy-policy"}' }]);
  assert.deepEqual(a.tailScripts, [
    { id: 'exp-sw-config', json: '{"sessionCookie":"eZSESSID"}' },
    { src: '/var/site/cache/public/javascript/sw_100.js' },
    { src: '/var/site/cache/public/javascript/swap_99.js' },
  ]);
  const all = JSON.stringify(a);
  assert.doesNotMatch(all, /index_100|noncritical_100|console\.log|exp-cc-config|ld\+json/);
});

test('extractThemeAssets: a body that does not end in scripts has no tail scripts', () => {
  const a = extractThemeAssets('<html><head><link rel="stylesheet" href="/a.css"></head><body><p>x</p><script src="/early.js"></script><div></div></body></html>', 'https://s.test');
  assert.deepEqual(a.tailScripts, []);
  assert.deepEqual(a.headConfigs, []);
});

test('themeKey: another pack stamp in any of the files is another key', () => {
  const a = extractThemeAssets(MEDIA, 'https://site.test');
  const b = extractThemeAssets(MEDIA.replace('swap_99', 'swap_101'), 'https://site.test');
  const c = extractThemeAssets(MEDIA.replace('a_100_all', 'a_101_all'), 'https://site.test');
  assert.notEqual(themeKey(a), themeKey(b));
  assert.notEqual(themeKey(a), themeKey(c));
  assert.equal(themeKey(a), themeKey(extractThemeAssets(MEDIA, 'https://site.test')));
});

const base = {
  prefix: '/react', href: '/react/', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 2, contentId: 1, name: 'Home', classIdentifier: 'ng_landing_page', pathArray: [1, 2] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
  basketViewName: 'cart',
};

test('the document: media\'s head data block in the head, its body-end scripts right before the data block, each file named once', () => {
  const theme = extractThemeAssets(MEDIA, 'https://site.test');
  const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://site.test/', siteUrl: 'https://site.test', ...theme, clientScript: '/react/_ssr/assets/client.js' };
  const html = renderDocument(doc, base);
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /<script type="application\/json" id="exp-yt-config">\{"notice":"Playing \\u003cb\\u003e","privacyUrl":"\\\/privacy-policy"\}<\/script>/);
  assert.ok(head.indexOf('a_100_all.css') < head.indexOf('exp-yt-config'), 'the data block follows the stylesheets, as in media');
  const tail = html.slice(html.lastIndexOf('</section>'));
  assert.match(tail, /<script type="application\/json" id="exp-sw-config">\{"sessionCookie":"eZSESSID"\}<\/script><script src="\/var\/site\/cache\/public\/javascript\/sw_100.js"><\/script><script src="\/var\/site\/cache\/public\/javascript\/swap_99.js"><\/script><script type="application\/json" id="exp-react-data">/);
  for (const name of ['a_100_all.css', 'guard_100.js', 'sw_100.js', 'swap_99.js', 'exp-yt-config', 'exp-sw-config']) {
    assert.equal(html.split(name).length - 1, 1, `${name} named once in the page`);
  }
  const data = JSON.parse(/id="exp-react-data">([^<]*)</.exec(html)[1]);
  assert.deepEqual(data.doc.stylesheets, []);
  assert.deepEqual(data.doc.headScripts, []);
  assert.equal(data.doc.headConfigs, undefined);
  assert.equal(data.doc.tailScripts, undefined);
});

test('the document without media\'s data blocks or body-end scripts (an older head): nothing extra written', () => {
  const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://site.test/', siteUrl: 'https://site.test', stylesheets: [], headScripts: [], clientScript: null };
  const html = renderDocument(doc, base);
  assert.doesNotMatch(html, /exp-yt-config|exp-sw-config/);
});

test('sessionDataKeyMaterial: a sign-in (new session id, is_logged_in) or a sign-out never reuses the kept form token', () => {
  const anon = 'eZSESSID=abc';
  const signedInSameId = 'eZSESSID=abc; is_logged_in=true';
  const signedInNewId = 'eZSESSID=def; is_logged_in=true';
  assert.equal(sessionDataKeyMaterial('foo=1'), null);
  assert.equal(sessionDataKeyMaterial('eZSESSID='), null);
  const keys = [anon, signedInSameId, signedInNewId].map(sessionDataKeyMaterial);
  assert.equal(new Set(keys).size, 3);
  assert.equal(sessionDataKeyMaterial('is_logged_in=true; eZSESSIDsite=def'), 'eZSESSIDsite=def|1');
  assert.equal(sessionDataKeyMaterial('eZSESSID=abc; was_is_logged_in=true'), 'eZSESSID=abc|0', 'only the kernel\'s own cookie counts');
  assert.equal(sessionDataKeyMaterial('eZSESSID=abc; is_logged_in=trueish'), 'eZSESSID=abc|0');
});

const ldBlocks = (html) => [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));
const plainDoc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://site.test/x', siteUrl: 'https://site.test', stylesheets: [], headScripts: [], clientScript: null };

test('the breadcrumb JSON-LD: the path from the site root, each entry at its address without the prefix, the page itself without one', () => {
  const page = { ...base, href: '/react/recipes/pad-thai', requestPath: 'recipes/pad-thai', node: { ...base.node, name: 'Pad Thai', classIdentifier: 'ng_article' },
    breadcrumb: [{ name: 'Fit & Healthy', href: '/react' }, { name: 'Recipes', href: '/react/recipes' }, { name: 'Pad Thai', href: '' }] };
  const [ld] = ldBlocks(renderDocument(plainDoc, page));
  const [list, webPage] = ld['@graph'];
  assert.deepEqual(list.itemListElement, [
    { '@type': 'ListItem', name: 'Fit & Healthy', item: 'https://site.test/', position: 1 },
    { '@type': 'ListItem', name: 'Recipes', item: 'https://site.test/recipes', position: 2 },
    { '@type': 'ListItem', name: 'Pad Thai', position: 3 },
  ]);
  assert.deepEqual(webPage, { '@type': 'WebPage', url: 'https://site.test/react/recipes/pad-thai', license: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html' });
});

test('the breadcrumb JSON-LD of the front page: the page alone, the address without a closing slash', () => {
  const [ld] = ldBlocks(renderDocument(plainDoc, { ...base, requestPath: '', breadcrumb: [] }));
  assert.deepEqual(ld['@graph'][0].itemListElement, [{ '@type': 'ListItem', name: 'Home', position: 1 }]);
  assert.equal(ld['@graph'][1].url, 'https://site.test/react');
});

test('the recipe JSON-LD of an ng_recipe page, as media\'s recipe_schema operator writes it; none on other pages', () => {
  const full = { classIdentifier: 'ng_recipe', classSlug: 'recipe', title: 'Pad Thai', mainTopic: null, date: { iso: '2018-08-08', text: '8 Aug 2018' },
    authors: [{ name: 'John Doe', href: '/react/john' }, { name: 'John Doe', href: '/react/john' }], image: { src: '/react/content/image/abc/pad_i1320.jpg', alt: '' },
    introHtml: '<p>This authentic pad thai &amp; more&#8217;s here.</p>', bodyHtml: null, tags: [], shareUrl: '', recipe: { calories: 430, fat: 22, carbs: 57, protein: 20, preparationTime: 20 },
    gallery: [], video: null, privacyHref: null };
  const page = { ...base, node: { ...base.node, name: 'Pad Thai', classIdentifier: 'ng_recipe' }, full, breadcrumb: [{ name: 'Fit & Healthy', href: '/react' }, { name: 'Pad Thai', href: '' }] };
  const blocks = ldBlocks(renderDocument(plainDoc, page));
  assert.equal(blocks.length, 2);
  assert.deepEqual(blocks[1], {
    '@context': 'http://schema.org', '@type': 'Recipe', name: 'Pad Thai', datePublished: '2018-08-08', totalTime: 'PT20M',
    nutrition: { '@type': 'NutritionInformation', calories: '430', fatContent: '22', carbohydrateContent: '57', proteinContent: '20' },
    description: 'This authentic pad thai & more’s here.', author: { '@type': 'Person', name: 'John Doe' },
    image: 'https://site.test/react/content/image/abc/pad_i1320.jpg', license: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
    publisher: { '@type': 'Organization', name: 'Fit & Healthy' },
  });
  assert.equal(ldBlocks(renderDocument(plainDoc, { ...page, node: { ...page.node, classIdentifier: 'ng_article' }, full: { ...full, classIdentifier: 'ng_article' } })).length, 1);
});

test('a signed-in page: ezformtoken\'s csrf metas right after <head>, before the character set, as the kernel writes them', () => {
  const account = { name: 'A', contentId: 9, formToken: 'tok123', formTokenField: 'ezxform_token', menu: { profile: true, edit: false, password: true, basket: true, adminHref: null } };
  const html = renderDocument(plainDoc, { ...base, requestPath: '', account });
  assert.match(html, /^<!DOCTYPE html><html lang="en-US"><head><meta name="csrf-param" content="ezxform_token"\/><meta name="csrf-token" id="ezxform_token_js" title="tok123" content="tok123"\/><meta charSet="utf-8"\/><meta name="viewport"/);
  assert.equal(html.split('name="csrf-token"').length - 1, 1);
  assert.doesNotMatch(renderDocument(plainDoc, { ...base, requestPath: '' }), /csrf-/);
});
