// The component blocks (exp_component_*): media's operators and templates as dist/components.js has them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { componentId, contentLookups, downloadLink, enhancedLink, featureLinkRel, linkTemplateHref, otherSiteHref, phpJsonEncode, pictureSources, videoOptionsJson, videoTypeOf, youtubeId } from '../dist/components.js';
import { unportedBlock } from '../dist/lib.js';

const SITES = [
  { siteaccess: 'site', prefix: '', locale: '', homePath: '/1/2/89/', homeAlias: '' },
  { siteaccess: 'bold', prefix: '/bold', locale: '', homePath: '/1/2/73/', homeAlias: 'bold-agency' },
  { siteaccess: 'bold_ger', prefix: '/bold_ger', locale: '', homePath: '/1/2/73/', homeAlias: 'bold-agency' },
];
const node = (o) => ({ name: 'N', classIdentifier: 'ng_landing_page', objectId: 1, locationId: 2, pathString: '/1/2/89/92/', urlAlias: 'fitness', ...o });

test('unportedBlock: every view of the six component blocks is drawn', () => {
  for (const v of ['hero_style_1', 'hero_style_2', 'hero_style_3']) assert.equal(unportedBlock('exp_component_hero', v), null);
  for (const v of [1, 2, 3, 4, 5, 6, 7]) assert.equal(unportedBlock('exp_component_features', `features_style_${v}`), null);
  for (const v of [1, 2, 3, 4, 5]) assert.equal(unportedBlock('exp_component_about', `about_style_${v}`), null);
  assert.equal(unportedBlock('exp_component_quote', 'quote_style_1'), null);
  assert.equal(unportedBlock('exp_component_logos', 'logos_style_2'), null);
  assert.equal(unportedBlock('exp_component_lead', 'lead_style_2'), null);
  assert.equal(unportedBlock('exp_component_hero', 'hero_style_4'), 'block not ported: exp_component_hero/hero_style_4');
  assert.equal(unportedBlock('exp_component_ad', 'ad'), 'block not ported: exp_component_ad');
});

test('componentId and contentLookups: component_content() order', () => {
  assert.equal(componentId('757'), 757);
  for (const v of ['', '0', '-3', 'x', undefined]) assert.equal(componentId(v), null);
  assert.deepEqual(contentLookups(757), [{ remoteId: 'media-o-1533' }, { remoteId: 'media-o-757' }, { id: 1533 }, { id: 757 }]);
});

test('otherSiteHref: the deepest owning site, null for the current one or none', () => {
  assert.equal(otherSiteHref({ pathString: '/1/2/89/192/', urlAlias: 'contact' }, SITES, 'react'), '/contact');
  assert.equal(otherSiteHref({ pathString: '/1/2/89/192/', urlAlias: 'contact' }, SITES, 'site'), null);
  assert.equal(otherSiteHref({ pathString: '/1/2/73/78/', urlAlias: 'bold-agency/careers' }, SITES, 'react'), '/bold/careers');
  assert.equal(otherSiteHref({ pathString: '/1/2/73/', urlAlias: 'bold-agency' }, SITES, 'site'), '/bold/');
  assert.equal(otherSiteHref({ pathString: '/1/43/64/318/', urlAlias: 'media/forms/lead-form' }, SITES, 'react'), null);
  const de = [{ ...SITES[1], locale: 'eng-GB' }, { ...SITES[2], locale: 'ger-DE' }];
  assert.equal(otherSiteHref({ pathString: '/1/2/73/78/', urlAlias: 'bold-agency/careers', languages: ['ger-DE'] }, de, 'react'), '/bold_ger/careers');
});

test('phpJsonEncode and videoOptionsJson: data-video-options as media writes it', () => {
  assert.equal(phpJsonEncode({ a: '/x/', b: 'é', c: null }), '{"a":"\\/x\\/","b":"\\u00e9","c":null}');
  const vimeo = { type: [], identifier: '783454352', fileLink: null, mimeType: null, poster: null, autoplay: false };
  assert.equal(videoOptionsJson(vimeo, 'Test Vimeo video'), '{"videoTitle":"Test Vimeo video","type":"vimeo","fileLink":null,"mimeType":null,"identifier":"783454352","poster":null,"autoplay":false}');
  assert.equal(videoTypeOf({ ...vimeo, identifier: 'x8higzo' }), 'dailymotion');
  const yt = { ...vimeo, identifier: 'McbzYwrR3fY', thumbnail: '/var/site/storage/images/_video-thumbnails/youtube-McbzYwrR3fY-hqdefault.jpg' };
  assert.equal(videoOptionsJson(yt, 'Test Youtube video'), '{"videoTitle":"Test Youtube video","type":"youtube","fileLink":null,"mimeType":null,"identifier":"McbzYwrR3fY","poster":null,"autoplay":false,"thumbnail":"\\/var\\/site\\/storage\\/images\\/_video-thumbnails\\/youtube-McbzYwrR3fY-hqdefault.jpg"}');
  const up = { ...vimeo, identifier: '', fileLink: '/content/download/202/2020', mimeType: 'video/mp4', autoplay: true };
  assert.equal(videoOptionsJson(up, 'Test local video'), '{"videoTitle":"Test local video","type":"upload","fileLink":"\\/content\\/download\\/202\\/2020","mimeType":"video\\/mp4","identifier":"","poster":null,"autoplay":true}');
  assert.equal(videoOptionsJson(null, 'T'), '{"videoTitle":"T","type":"","fileLink":null,"mimeType":null,"identifier":"","poster":null,"autoplay":false}');
  assert.equal(videoTypeOf({ ...vimeo, type: ['youtube'] }), 'youtube');
});

test('youtubeId and downloadLink', () => {
  assert.equal(youtubeId('McbzYwrR3fY'), 'McbzYwrR3fY');
  assert.equal(youtubeId('https://www.youtube.com/watch?v=McbzYwrR3fY&t=3'), 'McbzYwrR3fY');
  assert.equal(youtubeId('https://youtu.be/McbzYwrR3fY'), 'McbzYwrR3fY');
  assert.equal(youtubeId('nope'), '');
  assert.equal(downloadLink('https://h.example/content/download/202/2020/file/a.mp4', 'https://h.example'), '/content/download/202/2020');
  assert.equal(downloadLink('', 'https://h.example'), null);
});

test('enhancedLink: external, internal, other site, unresolved, video, forms', () => {
  const ctx = (n) => ({ node: n, sites: SITES, siteaccess: 'react' });
  const ext = { type: 'external', url: 'https://se7enx.com', label: null, target: '_blank', suffix: '', rel: null, reference: 'https://se7enx.com' };
  assert.deepEqual(
    { ...enhancedLink(ext, ctx(null)) },
    { rel: '', video: false, videoOptions: '', formEmbed: false, formModal: false, formObjectId: 0, formNodeId: 0, href: 'https://se7enx.com', absolute: false, text: 'https://se7enx.com', target: '_blank' },
  );
  const int = { type: 'internal', url: null, label: 'Contact Us', target: '_blank', suffix: '', rel: null, reference: '235' };
  const contact = enhancedLink(int, ctx(node({ name: 'Contact', pathString: '/1/2/89/192/', urlAlias: 'contact' })));
  assert.equal(contact.href, '/contact');
  assert.equal(contact.absolute, true);
  assert.equal(contact.text, 'Contact');
  assert.equal(linkTemplateHref(contact, '/react'), '/contact');
  const media = enhancedLink({ ...int, target: 'link' }, ctx(node({ pathString: '/1/43/64/', urlAlias: 'media/x' })));
  assert.equal(media.absolute, false);
  assert.equal(linkTemplateHref(media, '/react'), '/react/media/x');
  const none = enhancedLink({ ...int, label: '#', target: 'link', reference: '0' }, ctx(null));
  assert.equal(none.href, '#');
  assert.equal(none.text, '#');
  assert.equal(linkTemplateHref(none, '/react'), '#');
  const video = enhancedLink({ ...int, label: null, target: 'modal' }, ctx(node({ name: 'Test Vimeo video', classIdentifier: 'ng_video', video: { type: [], identifier: '783454352', fileLink: null, mimeType: null, poster: null, autoplay: false } })));
  assert.equal(video.video, true);
  assert.equal(video.text, 'Test Vimeo video');
  assert.match(video.videoOptions, /"type":"vimeo"/);
  const lead = enhancedLink({ ...int, label: 'Lead form', target: 'modal' }, ctx(node({ name: 'Lead form', classIdentifier: 'ng_lead_form', objectId: 316, locationId: 318 })));
  assert.equal(lead.formModal, true);
  assert.equal(lead.formObjectId, 316);
  assert.equal(lead.formNodeId, 318);
  assert.equal(lead.text, 'Lead form');
  assert.equal(enhancedLink({ ...int, target: 'embed' }, ctx(node({ classIdentifier: 'ng_lead_form' }))).formEmbed, true);
  assert.equal(enhancedLink(null, ctx(null)), null);
  assert.equal(featureLinkRel({ ...ext, href: 'https://se7enx.com/', target: '_blank' }), 'nofollow noopener noreferrer');
  assert.equal(featureLinkRel({ ...contact }), '');
  assert.equal(enhancedLink({ ...int, suffix: '#top', target: 'link' }, ctx(node({}))).href, '/fitness#top');
});

test('pictureSources: _picture.tpl alias order', () => {
  const img = { alt: '', urls: { original: '/o.jpg', large: '/l.jpg', i1920: '/react/content/image/t/i.jpg' }, focal: null };
  assert.deepEqual(pictureSources(img), { srcset: '/o.jpg', src: '/react/content/image/t/i.jpg' });
  assert.deepEqual(pictureSources(img, 'i1920'), { srcset: '/react/content/image/t/i.jpg', src: '/react/content/image/t/i.jpg' });
  assert.deepEqual(pictureSources({ ...img, urls: { large: '/l.jpg' } }), { srcset: '/l.jpg', src: '/l.jpg' });
  assert.equal(pictureSources(null), null);
});
