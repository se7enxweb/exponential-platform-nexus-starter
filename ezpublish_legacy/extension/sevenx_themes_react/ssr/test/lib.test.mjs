// Tests of the pure helpers, run against the build (dist/lib.js): node --test test/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliasHref, imageHref, basketViewName, layoutTitle, blockClassName, blockLink, videoPreview, videoType, buttonClass, formatDate, blockTotals, linkHref, linkReference, unportedBlock, jsonForScript, layoutDeclineReason, layoutTypeClass, normalizePrefix, parseRequestPath, readConfig, redirectBody, siteHref, siteRootUrl, topicPaths, totalPages, withBlockTotals, stripTags, embedAnswer, fullPageTags } from '../dist/lib.js';

test('readConfig: loopback only, origin required', () => {
  const c = readConfig({ EXP_SSR_SITE_URL: 'https://www.example.com/', EXP_SSR_PATH_PREFIX: 'react/' });
  assert.equal(c.host, '127.0.0.1');
  assert.equal(c.port, 7390);
  assert.equal(c.siteUrl, 'https://www.example.com');
  assert.equal(c.prefix, '/react');
  assert.equal(c.siteaccess, 'react');
  assert.equal(c.apiKey, null);
  assert.equal(readConfig({ EXP_SSR_SITE_URL: 'https://x.test', EXP_SSR_API_KEY: 'expk_test' }).apiKey, 'expk_test');
  assert.throws(() => readConfig({ EXP_SSR_SITE_URL: 'https://x.test', EXP_SSR_LISTEN: '0.0.0.0:7390' }), /loopback/);
  assert.throws(() => readConfig({ EXP_SSR_SITE_URL: 'https://x.test/path' }), /origin/);
  assert.throws(() => readConfig({ EXP_SSR_SITE_URL: 'https://x.test', EXP_SSR_SITEACCESS: 'a;b' }), /siteaccess/);
  assert.equal(readConfig({ EXP_SSR_SITE_URL: 'https://x.test', EXP_SSR_LISTEN: '[::1]:8000' }).host, '::1');
});

test('normalizePrefix', () => {
  assert.equal(normalizePrefix(''), '');
  assert.equal(normalizePrefix('/react/'), '/react');
  assert.equal(normalizePrefix('react'), '/react');
});

test('parseRequestPath: alias and view parameters inside the prefix', () => {
  assert.deepEqual(parseRequestPath('/react/', '/react'), { alias: '', viewParameters: {} });
  assert.deepEqual(parseRequestPath('/react', '/react'), { alias: '', viewParameters: {} });
  assert.deepEqual(parseRequestPath('/react/fitness/(offset)/10', '/react'), { alias: 'fitness', viewParameters: { offset: '10' } });
  assert.deepEqual(parseRequestPath('/react/a/b/(offset)/2/(limit)/5', '/react'), { alias: 'a/b', viewParameters: { offset: '2', limit: '5' } });
  assert.equal(parseRequestPath('/reactive/x', '/react'), null);
  assert.equal(parseRequestPath('/other', '/react'), null);
  assert.deepEqual(parseRequestPath('/caf%C3%A9', ''), { alias: 'café', viewParameters: {} });
});

test('aliasHref and siteHref write media\'s addresses', () => {
  assert.equal(aliasHref('/react', ''), '/react');
  assert.equal(aliasHref('', ''), '/');
  assert.equal(aliasHref('/react', 'fitness/x'), '/react/fitness/x');
  assert.equal(siteHref('/react', '/user/login'), '/react/user/login');
  assert.equal(siteHref('/react', 'https://exponential.earth'), 'https://exponential.earth');
  // the API read with a signed-in session answers under the prefix already: never /react/react/...
  assert.equal(siteHref('/react', '/react/content/image/abc/x_i1320.jpg'), '/react/content/image/abc/x_i1320.jpg');
  assert.equal(siteHref('/react', '/react/tags/view/Topics/HIIT'), '/react/tags/view/Topics/HIIT');
  assert.equal(siteHref('/react', '/react'), '/react');
  assert.equal(siteHref('/react', '/reactive/x'), '/react/reactive/x');
  assert.equal(siteHref('', '/react/x'), '/react/x');
});

test('formatDate: the date as media prints it', () => {
  assert.deepEqual(formatDate('2018-08-22T01:49:00-07:00'), { iso: '2018-08-22', text: '22 Aug 2018' });
  assert.deepEqual(formatDate('2020-01-05'), { iso: '2020-01-05', text: '5 Jan 2020' });
  assert.equal(formatDate(null), null);
  assert.equal(formatDate('nonsense'), null);
});

test('blockClassName: the classes of media\'s block.tpl', () => {
  assert.equal(blockClassName('title', 'section', { 'vertical_whitespace:enabled': '1', 'vertical_whitespace:top': 'medium', 'vertical_whitespace:bottom': 'small' }),
    'ngl-block ngl-title ngl-vt-section whitespace-top-medium whitespace-bottom-small section-title');
  assert.equal(blockClassName('column', 'column', { 'background_color:enabled': '1', 'background_color:color': 'primary', 'vertical_whitespace:enabled': '0' }),
    'ngl-block ngl-column ngl-vt-column bg-color-primary');
  assert.equal(blockClassName('title', 'title_centered', { 'vertical_whitespace:enabled': '1' }), 'ngl-block ngl-title ngl-vt-title_centered text-center');
  assert.equal(blockClassName('list', 'grid', { css_class: 'x y' }), 'ngl-block ngl-list ngl-vt-grid x y');
});

test('layoutTypeClass and jsonForScript', () => {
  assert.equal(layoutTypeClass('layout_2'), 'layout2');
  assert.equal(jsonForScript({ a: '</script><!--' }), '{"a":"\\u003c/script\\u003e\\u003c!--"}');
});

import { localizeHtml } from '../dist/lib.js';
test('localizeHtml: rich text links move into the siteaccess, static files stay', () => {
  const o = 'https://site.test';
  assert.equal(localizeHtml('<a href="https://site.test/fitness">x</a>', o, '/react'), '<a href="/react/fitness">x</a>');
  assert.equal(localizeHtml('<img src="https://site.test/content/image/abc/x.jpg">', o, '/react'), '<img src="/react/content/image/abc/x.jpg">');
  assert.equal(localizeHtml('<img src="https://site.test/var/site/storage/x.jpg">', o, '/react'), '<img src="/var/site/storage/x.jpg">');
  assert.equal(localizeHtml('<a href="https://other.test/x">x</a>', o, '/react'), '<a href="https://other.test/x">x</a>');
});

test('localizeHtml: relative addresses of the main siteaccess too, never twice', () => {
  assert.equal(localizeHtml('<img src="/content/image/a/x.jpg">', 'https://site.test', '/react'), '<img src="/react/content/image/a/x.jpg">');
  assert.equal(localizeHtml('<a href="/react/fitness">x</a>', 'https://site.test', '/react'), '<a href="/react/fitness">x</a>');
  assert.equal(localizeHtml('<a href="//cdn.test/x">x</a>', 'https://site.test', '/react'), '<a href="//cdn.test/x">x</a>');
});

test('layoutDeclineReason: full views, and dynamic collections an API without totals cannot answer, go to PHP', () => {
  const b = (definition, collectionType = null, items = [], children = [], total = null, parameters = {}, viewType = '') => ({ definition, viewType, collectionType, items, children, total, parameters });
  const paged = { 'paged_collections:enabled': '1' };
  const a = { classIdentifier: 'ng_article' };
  const zones = (...blocks) => [{ blocks }];
  assert.equal(layoutDeclineReason(zones(b('title'), b('list', 'manual', [a]), b('list', 'dynamic', [a, a])), false), null);
  assert.equal(layoutDeclineReason(zones(b('list', 'manual', [])), false), null);
  assert.equal(layoutDeclineReason(zones(b('full_view')), false), 'full view not ported');
  assert.equal(layoutDeclineReason(zones(b('full_view')), true), null);
  assert.equal(layoutDeclineReason(zones(b('two_columns', null, [], [b('list', 'manual', [a]), b('list', 'dynamic', [])])), false), 'empty dynamic collection');
  assert.equal(layoutDeclineReason([{ blocks: [] }, { blocks: [b('list', 'dynamic', [])] }], true), 'empty dynamic collection');
  // with totals (the API runs the collection for the page) an empty list is really empty
  assert.equal(layoutDeclineReason(zones(b('list', 'dynamic', [], [], 0)), false), null);
  assert.equal(layoutDeclineReason(zones(b('list', 'dynamic', [a], [], null, paged)), false), 'paged collection without total');
  assert.equal(layoutDeclineReason(zones(b('list', 'dynamic', [a], [], 9, paged)), false), null);
  assert.equal(layoutDeclineReason(zones(b('list', 'manual', [a], [], null, paged)), false), null);
});

test('withBlockTotals: every block of the layout query asks for its total, once', () => {
  const q = 'query X($a: String!) { layout(urlAlias: $a) { zones { blocks { id collectionType items { id } children { id collectionType items { id } } } } } }';
  const t = withBlockTotals(q);
  assert.equal(t.match(/collectionType totalCount/g)?.length, 2);
  assert.equal(withBlockTotals(t), t);
  assert.equal(withBlockTotals('{ node(id: 2) { name } }'), '{ node(id: 2) { name } }');
});

test('blockTotals: the totals of blocks at any depth, by id', () => {
  const data = { layout: { zones: [{ blocks: [{ id: 1, totalCount: 13, children: [{ id: 2, totalCount: null, children: [{ id: 3, totalCount: 4 }] }] }] }, { blocks: [] }] } };
  assert.deepEqual([...blockTotals(data)].sort(), [[1, 13], [3, 4]]);
  assert.equal(blockTotals(null).size, 0);
});

test('totalPages: as media\'s list.tpl counts them', () => {
  assert.equal(totalPages(null, 6), 1);
  assert.equal(totalPages(6, 6), 1);
  assert.equal(totalPages(7, 6), 2);
  assert.equal(totalPages(19, 6), 4);
  assert.equal(totalPages(5, 0), 1);
});

test('unportedBlock: definitions and view types react_media renders as media does', () => {
  assert.equal(unportedBlock('list', 'grid'), null);
  assert.equal(unportedBlock('list', ''), null);
  assert.equal(unportedBlock('title', 'section_centered'), null);
  assert.equal(unportedBlock('', ''), null);
  assert.equal(unportedBlock('list', 'list_numbered'), 'block not ported: list/list_numbered');
  assert.equal(unportedBlock('gallery', 'masonry'), 'block not ported: gallery/masonry');
  assert.equal(unportedBlock('exp_component_ad', 'ad'), 'block not ported: exp_component_ad');
  assert.equal(layoutDeclineReason([{ blocks: [{ definition: 'column', viewType: 'column', collectionType: null, items: [], total: null, parameters: {}, children: [{ definition: 'gallery', viewType: 'masonry', collectionType: 'manual', items: [1], total: 1, parameters: {}, children: [] }] }] }], false), 'block not ported: gallery/masonry');
});

test('blockLink, linkReference, linkHref: links of blocks as media writes them', () => {
  const legacy = blockLink({ link: '{"link_type": "internal", "link": "exp-remote-location://media-n-744", "link_suffix": null, "new_window": false}' });
  assert.deepEqual(legacy, { type: 'internal', value: 'exp-remote-location://media-n-744', suffix: '', newWindow: false });
  assert.deepEqual(linkReference(legacy.value), { remoteId: 'media-n-744' });
  assert.deepEqual(linkReference('ezlocation://42'), { nodeId: 42 });
  assert.equal(linkReference('/recipes'), null);
  assert.equal(linkHref(legacy, '/react', 'recipes'), '/react/recipes');
  assert.equal(linkHref(legacy, '/react', null), '', 'a reference to no node is no link');
  assert.equal(linkHref({ type: 'url', value: '/about', suffix: '#team', newWindow: false }, '/react'), '/react/about#team');
  assert.equal(linkHref({ type: 'url', value: 'https://example.com/x', suffix: '', newWindow: true }, '/react'), 'https://example.com/x');
  assert.equal(linkHref({ type: 'email', value: 'a@example.com', suffix: '', newWindow: false }, '/react'), 'mailto:a@example.com');
  assert.equal(linkHref({ type: 'phone', value: '+4930', suffix: '', newWindow: false }, '/react'), 'tel:+4930');
  assert.equal(linkHref({ type: 'url', value: 'javascript:alert(1)', suffix: '', newWindow: false }, '/react'), '');
  assert.equal(linkHref({ type: 'url', value: '', suffix: '', newWindow: false }, '/react'), '');
  assert.equal(blockLink({ link: '/x', 'link:link_type': 'url', 'link:link_suffix': ' ?a=1 ' }).suffix, '?a=1');
});

test('buttonClass: the class of each button style', () => {
  assert.equal(buttonClass(''), 'btn btn-default');
  assert.equal(buttonClass('default_button'), 'btn btn-default');
  assert.equal(buttonClass('highlighted_button'), 'btn btn-primary');
  assert.equal(buttonClass('link'), 'link');
  assert.equal(buttonClass('my-btn "x"'), 'my-btn x');
});

test('videoType and videoPreview: the preview media\'s video views write', () => {
  assert.equal(videoType([]), '');
  assert.equal(videoType(['youtube']), 'youtube');
  assert.equal(videoType('youtube'), 'youtube');
  assert.equal(videoType(null), '');
  assert.equal(videoPreview({ type: 'youtube', identifier: 'abc', poster: '/p.jpg' }), 'youtube');
  assert.equal(videoPreview({ type: '', identifier: 'abc', poster: '/p.jpg' }), 'poster');
  assert.equal(videoPreview({ type: '', identifier: 'abc', poster: null }), 'youtube');
  assert.equal(videoPreview({ type: 'vimeo', identifier: '', poster: null }), null);
});

test('layoutTitle: the topic_tag placeholder of imported titles', () => {
  assert.equal(layoutTitle('Latest articles in {{ topic_tag }}', 'Workout'), 'Latest articles in Workout');
  assert.equal(layoutTitle('Latest {{topic_tag}} and {{ topic_tag }}', 'Run'), 'Latest Run and Run');
  assert.equal(layoutTitle('Plain', 'X'), 'Plain');
});

test('siteRootUrl: as redirect_to_site_root() writes it, the prefix without a slash or /', () => {
  assert.equal(siteRootUrl({ siteUrl: 'https://alpha.se7enx.com', prefix: '/react' }), 'https://alpha.se7enx.com/react');
  assert.equal(siteRootUrl({ siteUrl: 'https://www.example.com', prefix: '' }), 'https://www.example.com/');
});

test('redirectBody: byte for byte the body of eZHTTPTool::redirect()', () => {
  const body = redirectBody('https://alpha.se7enx.com/react');
  assert.equal(body, '<HTML><HEAD>\n<META HTTP-EQUIV="Refresh" Content="0;URL=https://alpha.se7enx.com/react">\n<META HTTP-EQUIV="Location" Content="https://alpha.se7enx.com/react">\n</HEAD><BODY></BODY></HTML>');
  assert.equal(Buffer.byteLength(body), 185);
  assert.match(redirectBody('https://x.test/a?b=1&c="2"'), /URL=https:\/\/x\.test\/a\?b=1&amp;c=&quot;2&quot;"/);
});

test('topicPaths: keyword to the topic page, lowest node id first, prefix applied', () => {
  const data = { topics: { children: { edges: [
    { node: { urlAlias: 'workout-2', location: { id: 300 }, topic: [{ keyword: 'Workout' }] } },
    { node: { urlAlias: 'running', location: { id: 200 }, topic: [{ keyword: 'Running' }] } },
    { node: { urlAlias: 'workout', location: { id: 100 }, topic: [{ keyword: ' Workout ' }] } },
    { node: { urlAlias: '', location: { id: 1 }, topic: [{ keyword: 'Health' }] } },
    { node: { urlAlias: 'no-topic', location: { id: 2 }, topic: [] } },
  ] } } };
  const m = topicPaths(data, '/react');
  assert.equal(m.get('Workout'), '/react/workout');
  assert.equal(m.get('Running'), '/react/running');
  assert.equal(m.has('Health'), false);
  assert.equal(topicPaths(null, '').size, 0);
});

test('tocAnchors: header anchors without the field id, as media writes them', async () => {
  const { tocAnchors } = await import('../dist/lib.js');
  assert.equal(tocAnchors('<a name="eztoc794_1" id="eztoc794_1"></a><a href="#eztoc794_2_1">x</a>'), '<a name="eztoc1" id="eztoc1"></a><a href="#eztoc2_1">x</a>');
  assert.equal(tocAnchors('<a id="other_1">'), '<a id="other_1">');
});

test('stripTags: a field\'s stored text as media prints it in a form (strip_tags, entities kept)', () => {
  assert.equal(stripTags('<?xml version="1.0" encoding="utf-8"?>\n<section><paragraph>I have read <link node_id="90">Privacy Policy</link> and agree.</paragraph></section>'), '\nI have read Privacy Policy and agree.');
  assert.equal(stripTags('<section><paragraph>Fit&amp;Healthy</paragraph><!-- x --></section>'), 'Fit&amp;Healthy');
});

test('embedAnswer: the shield\'s check is passed by a normal post, a whole page is opened, a fragment replaces the form', () => {
  assert.equal(embedAnswer(429, 'challenge always; rule=EXP-FORMS', false, null), 'challenge');
  assert.equal(embedAnswer(429, null, false, null), 'failed');
  assert.equal(embedAnswer(404, 'reject blocked path; rule=EXP-SYSVIEW', false, null), 'failed');
  assert.equal(embedAnswer(200, 'allow', true, '<!DOCTYPE html><html><body></body></html>'), 'page');
  assert.equal(embedAnswer(200, null, true, '  <div class="message-warning">...</div><form name="contactform"></form>'), 'fragment');
});

test('metaDescription: media meta.tpl (tags to spaces, simplify, shorten(160))', async () => {
  const { metaDescription } = await import('../dist/lib.js');
  assert.equal(metaDescription(null, 'Site'), 'Site');
  assert.equal(metaDescription('<p> </p>', 'Site'), 'Site');
  assert.equal(metaDescription('<p>Short text.</p>', 'Site'), ' Short text. ');
  const long = '<p>' + 'word '.repeat(60) + '</p>';
  const d = metaDescription(long, 'Site');
  assert.ok(d.endsWith('...'));
  assert.equal(d, (' ' + 'word '.repeat(60)).replace(/\s+/g, ' ').slice(0, 157).trim() + '...');
});

test('basketViewName: the configured token, else basket', () => {
  assert.equal(basketViewName('cart'), 'cart');
  assert.equal(basketViewName(' buyer '), 'buyer');
  assert.equal(basketViewName('my_cart-2'), 'my_cart-2');
  assert.equal(basketViewName(undefined), 'basket');
  assert.equal(basketViewName(''), 'basket');
  assert.equal(basketViewName('../admin'), 'basket');
  assert.equal(basketViewName('cart/x'), 'basket');
  assert.equal(aliasHref('/react', `shop/${basketViewName('cart')}`), '/react/shop/cart');
});

test('imageHref: image addresses as media writes them', () => {
  const o = 'https://www.example.com';
  assert.equal(imageHref('https://www.example.com/content/image/eyJ/x_i770.png', o, '/react'), '/react/content/image/eyJ/x_i770.png');
  assert.equal(imageHref('https://www.example.com/var/site/storage/images/x.png', o, '/react'), '/var/site/storage/images/x.png');
  assert.equal(imageHref('', o, '/react'), '');
});

test('localizeHtml: a link into another siteaccess stays as it is', async () => {
  const { localizeHtml } = await import('../dist/lib.js');
  const h = '<a href="/admin/content/dashboard">a</a> <a href="/mailpreferences/request">b</a> <a href="https://www.example.com/react/x">c</a>';
  assert.equal(localizeHtml(h, 'https://www.example.com', '/react', ['react', 'admin', 'site']),
    '<a href="/admin/content/dashboard">a</a> <a href="/react/mailpreferences/request">b</a> <a href="/react/x">c</a>');
  assert.equal(localizeHtml('<a href="/admin/x">a</a>', 'https://www.example.com', '/react'), '<a href="/react/admin/x">a</a>', 'without the list: inside the prefix');
});

test('otherSiteaccess: at the site root, a path into another siteaccess is PHP\'s', async () => {
  const { otherSiteaccess } = await import('../dist/lib.js');
  const list = ['site', 'react', 'admin', 'editor', 'adminui', 'bold', 'bold_ger'];
  assert.equal(otherSiteaccess('/admin/content/dashboard', '', list, 'react'), 'admin');
  assert.equal(otherSiteaccess('/editor', '', list, 'react'), 'editor');
  assert.equal(otherSiteaccess('/bold_ger/', '', list, 'react'), 'bold_ger');
  assert.equal(otherSiteaccess('/react/fitness', '', list, 'react'), null, 'the service\'s own siteaccess');
  assert.equal(otherSiteaccess('/fitness/why-track-your-workouts', '', list, 'react'), null, 'a content address');
  assert.equal(otherSiteaccess('/', '', list, 'react'), null);
  assert.equal(otherSiteaccess('/admin/x', '', [], 'react'), null, 'no list: nothing is another siteaccess');
  assert.equal(otherSiteaccess('/react/admin', '/react', list, 'react'), null, 'under a prefix the front sends only its own paths');
});

test('withoutRoutingTags: a page with content drops the tags of the view.resolve asked with its page query', async () => {
  const { withoutRoutingTags } = await import('../dist/lib.js');
  assert.deepEqual(withoutRoutingTags(['ez-all', 'c90', 'l92', 'exp-routing', 'exp-content-90', 'p89']), ['ez-all', 'c90', 'l92', 'p89']);
  assert.deepEqual(withoutRoutingTags([]), []);
});

test('fullPageTags: the tags field alone, in its order, each keyword once (tags.tpl, content_tags without main_topic)', () => {
  const t = (name) => ({ name, href: `/react/tags/view/${name}` });
  // object 106 (HIIT article): main topic HIIT, tags HIIT, Workout: the field's order, no main topic in front
  assert.deepEqual(fullPageTags([t('HIIT'), t('Workout')]).map((x) => x.name), ['HIIT', 'Workout']);
  // object 143 (pad thai): main topic Health is not in the tags field and is not added
  assert.deepEqual(fullPageTags([t('Eating'), t('Gluten-free'), t('Cooking'), t('Asian')]).map((x) => x.name), ['Eating', 'Gluten-free', 'Cooking', 'Asian']);
  // the same keyword twice (two trees of the import) and an empty keyword
  assert.deepEqual(fullPageTags([t('Health'), t(' health '), t(''), t('Eating')]).map((x) => x.name), ['Health', 'Eating']);
  assert.deepEqual(fullPageTags([]), []);
});
