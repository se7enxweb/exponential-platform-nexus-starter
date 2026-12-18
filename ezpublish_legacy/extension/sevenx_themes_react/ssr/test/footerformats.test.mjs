// The footer's page formats line (dist/render.js, drawn here around a module's page; a layout draws the same Footer): Print, OPML and Outline of the page as it was asked for, under the
// siteaccess prefix, between the footer links and the cookie settings link, as media's pagelayout/footer.tpl draws it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';

const doc = { title: 'T', description: 'D', siteDescription: 'An Exponential multisite installation', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const base = {
  prefix: '/react', href: '/react/fit-healthy/recipes', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 2, contentId: 0, name: 'Recipes', classIdentifier: '', pathArray: [] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [],
  footerLinks: [{ id: 5, name: 'Sitemap', href: '/react/content/view/sitemap/2', active: false }],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
  basketViewName: 'cart', module: { kind: 'forgotpassword', title: 'Forgot password' },
};
const formats = (html) => (/<nav class="footer-formats"[^>]*>[\s\S]*?<\/nav>/.exec(html) ?? [''])[0];

test('the line links the page as asked for, view parameters included, under the siteaccess prefix', () => {
  const html = renderDocument(doc, { ...base, requestPath: 'content/search/(offset)/10' });
  const f = formats(html);
  assert.match(f, /aria-label="This page in other formats"/);
  assert.match(f, /<a href="\/react\/layout\/set\/print\/content\/search\/\(offset\)\/10" aria-label="Print this page" title="Print this page" rel="nofollow">/);
  assert.match(f, /<a href="\/react\/layout\/set\/opml\/content\/search\/\(offset\)\/10" type="text\/x-opml" aria-label="This page as OPML" title="This page as OPML" rel="alternate nofollow">/);
  assert.match(f, /<a href="\/react\/layout\/set\/outline\/content\/search\/\(offset\)\/10" aria-label="Outline of this page" title="Outline of this page" rel="nofollow">/);
  assert.equal((f.match(/<svg class="footer-formats-icon"/g) ?? []).length, 3);
});

test('the line sits below the footer links and above the cookie settings link', () => {
  const html = renderDocument(doc, base);
  const links = html.indexOf('footer-links');
  const line = html.indexOf('class="footer-formats"');
  const cookie = html.indexOf('js-open-ng-cc');
  assert.ok(links > 0 && line > links && cookie > line, `${links} < ${line} < ${cookie}`);
  assert.match(formats(html), /href="\/react\/layout\/set\/print\/fit-healthy\/recipes"/, 'without requestPath: the page address');
});

test('the front page: /react/layout/set/print, no trailing slash (as ezurl writes it)', () => {
  assert.match(formats(renderDocument(doc, { ...base, href: '/react', requestPath: '' })), /href="\/react\/layout\/set\/print" /);
  assert.match(formats(renderDocument(doc, { ...base, prefix: '', href: '/', requestPath: '' })), /href="\/layout\/set\/opml" /);
});
