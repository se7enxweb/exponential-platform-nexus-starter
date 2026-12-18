// The video pages (ng_video full view, content/parts/youtube_player.tpl) and their helpers: dist/render.js,
// dist/videothumb.js, dist/lib.js.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';
import { youtubeId, youtubeThumbPath } from '../dist/videothumb.js';
import { hasText } from '../dist/lib.js';

const doc = { title: 'T', description: 'D', siteDescription: 'An Exponential multisite installation', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const full = {
  classIdentifier: 'ng_video', classSlug: 'ng-video', title: 'Jump & Rope', mainTopic: null, authors: [], date: { iso: '2018-08-22T10:00:00+00:00', text: '22 Aug 2018' },
  image: null, introHtml: null, bodyHtml: '<p>Body.</p>', tags: [], shareUrl: 'https://www.example.com/react/video/x',
  recipe: null, gallery: [], video: { id: '_UtiYcwzUC4', thumb: youtubeThumbPath('_UtiYcwzUC4', 'hqdefault') }, privacyHref: '/privacy-policy',
  children: [], childrenTotal: 0, pageSize: 12, childView: '', columns: '',
};
const block = { id: 1, definition: 'full_view', viewType: 'full_view', itemViewType: '', placeholder: null, collectionType: null, total: null, parameters: {}, items: [], children: [] };
const page = (f) => ({
  prefix: '/react', href: '/react/video/x', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 184, contentId: 182, name: 'Jump & Rope', classIdentifier: 'ng_video', pathArray: [1, 2, 164, 184] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: f, zones: [{ identifier: 'main', blocks: [block] }], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '', basketViewName: 'cart', module: null,
});

test('youtubeId: a stored id or a YouTube address, else empty (sevenxThemesMediaYouTube::id)', () => {
  assert.equal(youtubeId(' _UtiYcwzUC4 '), '_UtiYcwzUC4');
  assert.equal(youtubeId('https://www.youtube.com/watch?v=_UtiYcwzUC4&t=3'), '_UtiYcwzUC4');
  assert.equal(youtubeId('https://youtu.be/_UtiYcwzUC4'), '_UtiYcwzUC4');
  assert.equal(youtubeId('https://www.youtube-nocookie.com/embed/_UtiYcwzUC4'), '_UtiYcwzUC4');
  assert.equal(youtubeId('https://vimeo.com/123456'), '');
  assert.equal(youtubeId('123456'), '');
});

test('youtubeThumbPath: the stored copy, mqdefault for items and hqdefault for the player', () => {
  assert.equal(youtubeThumbPath('abcdefghijk'), '/var/site/storage/images/_video-thumbnails/youtube-abcdefghijk-mqdefault.jpg');
  assert.equal(youtubeThumbPath('abcdefghijk', 'hqdefault'), '/var/site/storage/images/_video-thumbnails/youtube-abcdefghijk-hqdefault.jpg');
});

test('hasText: rich text with text only (meta.tpl firstNonEmptyField)', () => {
  assert.equal(hasText(null), false);
  assert.equal(hasText('<p> </p>'), false);
  assert.equal(hasText('<p>A</p>'), true);
});

test('the full view: media\'s player before the hydration, header, date and description', () => {
  const html = renderDocument(doc, page(full));
  assert.match(html, /<div class="view-type view-type-full ng-video vf3">/);
  assert.match(html, /<div class="exp-yt js-exp-yt" data-exp-yt-id="_UtiYcwzUC4" data-exp-yt-title="Jump &amp; Rope">/);
  assert.match(html, /<a class="exp-yt-poster js-exp-yt-play" href="https:\/\/www.youtube.com\/watch\?v=_UtiYcwzUC4" aria-label="Play video: Jump &amp; Rope" data-exp-yt-label="Play video: Jump &amp; Rope">/);
  assert.match(html, /<img src="\/var\/site\/storage\/images\/_video-thumbnails\/youtube-_UtiYcwzUC4-hqdefault.jpg" alt="" width="480" height="360" decoding="async"\/>/);
  assert.match(html, /See our <a href="\/privacy-policy">Privacy policy<\/a>\./);
  // the space media leaves between the checkbox and its label text
  assert.match(html, /class="js-exp-yt-always"\/> (?:<!-- -->)?Always allow YouTube videos on this site<\/label>/);
  assert.match(html, /<h1 class="title"><span class="exp_string-field">Jump &amp; Rope<\/span><\/h1><time>22 Aug 2018<\/time>/);
  assert.match(html, /<div class="body"><div class="exp_richtext-field"><p>Body.<\/p><\/div><\/div>/);
});

test('an identifier that is not a YouTube one leaves the player empty, as media does', () => {
  const html = renderDocument(doc, page({ ...full, video: null }));
  assert.match(html, /<div class="full-video-player"><\/div>/);
  assert.doesNotMatch(html, /js-exp-yt/);
});
