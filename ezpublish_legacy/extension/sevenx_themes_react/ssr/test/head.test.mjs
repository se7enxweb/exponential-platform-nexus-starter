// The head of a module's page against a content page's (dist/render.js): media's share_metadata() without a node,
// and no image preload, on module pages only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';

const doc = { title: 'T', description: 'D', siteDescription: 'An Exponential multisite installation', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const base = {
  prefix: '/react', href: '/react/shop/cart', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 2, contentId: 0, name: 'Cart', classIdentifier: '', pathArray: [] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
  basketViewName: 'cart',
};
const head = (html) => html.slice(0, html.indexOf('</head>'));
const meta = (h, key) => (new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(h) ?? [])[1];

test('a module page: the site name as og:title and twitter:title, no og:url or og:locale, no preload', () => {
  const h = head(renderDocument(doc, { ...base, module: { kind: 'forgotpassword', title: 'Forgot password' } }));
  assert.equal(meta(h, 'og:title'), 'Fit &amp; Healthy');
  assert.equal(meta(h, 'twitter:title'), 'Fit &amp; Healthy');
  assert.equal(meta(h, 'og:url'), '');
  assert.equal(meta(h, 'og:locale'), '');
  assert.doesNotMatch(h, /rel="preload"/);
  assert.ok(h.indexOf('name="viewport"') < h.indexOf('<title>'), 'the viewport meta stays where media writes it');
});

test('a content page keeps its own title, address and locale', () => {
  const h = head(renderDocument(doc, { ...base, href: '/react/recipes', node: { ...base.node, name: 'Recipes' }, module: null }));
  assert.equal(meta(h, 'og:title'), 'Recipes');
  assert.equal(meta(h, 'og:url'), 'https://www.example.com/react/recipes');
  assert.equal(meta(h, 'og:locale'), 'en_US');
});

test('the site map is a view of a node: its own title and address', () => {
  const h = head(renderDocument(doc, { ...base, href: '/react/content/view/sitemap/89', node: { ...base.node, name: 'Home' }, module: { kind: 'sitemap', title: 'Site map', sitemap: { nodeId: 89, name: 'Home', parentNodeId: 1, sections: [], sectionTotal: 0, pageLimit: 10, sectionLimit: 10 } } }));
  assert.equal(meta(h, 'og:title'), 'Home');
});

test('the tag cloud keeps a space before every tag, as tagcloud.tpl writes it (the inline tags stay apart)', () => {
  const tags = [{ keyword: 'Asian', href: '/react/tags/view/Topics/Asian', count: 5, fontSize: 106 }, { keyword: 'Cooking', href: '/react/tags/view/Topics/Cooking', count: 18, fontSize: 132.5 }];
  const html = renderDocument(doc, { ...base, href: '/react/content/view/tagcloud/89', node: { ...base.node, name: 'Fit & Healthy' }, module: { kind: 'tagcloud', title: 'Fit & Healthy', tagCloud: { nodeId: 89, name: 'Fit & Healthy', tags } } });
  assert.match(html, /<div class="site-tag-cloud-tags"> <a href="\/react\/tags\/view\/Topics\/Asian"[^>]*>Asian<\/a> <a href="\/react\/tags\/view\/Topics\/Cooking"[^>]*>Cooking<\/a><\/div>/);
});

test('a node view (site map, tag cloud): the node\'s own address as og:url, and no logo preload, as media writes them', () => {
  for (const module of [{ kind: 'tagcloud', title: 'Fit & Healthy', tagCloud: { nodeId: 89, name: 'Fit & Healthy', tags: [] } }, { kind: 'sitemap', title: 'Fit & Healthy', sitemap: { nodeId: 89, name: 'Fit & Healthy', parentNodeId: 1, sections: [], sectionTotal: 0, pageLimit: 10, sectionLimit: 10 } }]) {
    const h = head(renderDocument(doc, { ...base, href: `/react/content/view/${module.kind}/89`, nodeHref: '/react', node: { ...base.node, name: 'Fit & Healthy' }, module }));
    assert.equal(meta(h, 'og:url'), 'https://www.example.com/react');
    assert.doesNotMatch(h, /rel="preload"/);
  }
});
