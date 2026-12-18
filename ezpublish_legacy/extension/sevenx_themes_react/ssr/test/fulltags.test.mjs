// The tag list under a full view (content/parts/tags.tpl): the tags field's tags, with media's whitespace around them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';

const doc = { title: 'T', description: 'D', siteDescription: 'An Exponential multisite installation', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const tag = (name) => ({ name, href: `/react/tags/view/Topics/${name}` });
const full = (cls, tags) => ({
  classIdentifier: cls, classSlug: cls.replace('_', '-'), title: 'Pad Thai', mainTopic: { name: 'Health', href: '/react/tags/view/Topics/Health' }, authors: [], date: null,
  image: null, introHtml: null, bodyHtml: '<p>Body.</p>', tags, shareUrl: 'https://www.example.com/react/recipes/x',
  recipe: cls === 'ng_recipe' ? { calories: null, fat: null, carbs: null, protein: null, preparationTime: null } : null, gallery: [], video: null, privacyHref: '/privacy-policy',
  children: [], childrenTotal: 0, pageSize: 12, childView: '', columns: '',
});
const block = { id: 1, definition: 'full_view', viewType: 'full_view', itemViewType: '', placeholder: null, collectionType: null, total: null, parameters: {}, items: [], children: [] };
const page = (f) => ({
  prefix: '/react', href: '/react/recipes/x', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 143, contentId: 143, name: 'Pad Thai', classIdentifier: f.classIdentifier, pathArray: [1, 2, 144, 143] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: f, zones: [{ identifier: 'main', blocks: [block] }], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '', basketViewName: 'cart', module: null,
});

for (const cls of ['ng_recipe', 'ng_article']) {
  test(`${cls}: the tags field's tags in order, whitespace before each and after the last, no main topic`, () => {
    const html = renderDocument(doc, page(full(cls, [tag('Eating'), tag('Asian')])));
    const m = /<div class="full-page-tags" role="list" aria-label="Related tags">(.*?)<\/div>/.exec(html);
    assert.ok(m, 'tag list rendered');
    const inner = m[1].replace(/<!-- -->/g, '');
    assert.equal(inner, ' <a href="/react/tags/view/Topics/Eating" aria-label="Tag Eating" role="listitem">Eating</a> <a href="/react/tags/view/Topics/Asian" aria-label="Tag Asian" role="listitem">Asian</a> ');
  });
}

test('no tags: no tag list', () => {
  assert.doesNotMatch(renderDocument(doc, page(full('ng_recipe', []))), /full-page-tags/);
});
