// The showcase blocks: product highlight, zigzag and accordion lists, slider, thumb and grid galleries (dist/lib.js
// for what their items read and when the page goes to PHP, dist/render.js for the markup media's templates write).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHOWCASE_ITEMS_PER_QUERY, showcaseQueries, itemViewDecline, itemExtraNeed, blockItemView, stripImagePreloads, hasUserForm, imageSrc, layoutDeclineReason, phpNumber, productPrice, showcaseItemDecline, showcaseQuery, showcaseView, toShowcaseItem, unportedBlock, ShowcaseDeclined } from '../dist/lib.js';
import { renderDocument } from '../dist/render.js';

const config = { siteUrl: 'https://www.example.com', prefix: '/react' };

test('the showcase view types are ported; their neighbours are not', () => {
  for (const [d, v] of [['product_highlight', 'product_highlight'], ['list', 'list_zigzag'], ['list', 'list_accordion'], ['gallery', 'slider'], ['gallery', 'thumb_gallery'], ['gallery', 'grid_gallery'], ['gallery', 'sushi_bar']]) {
    assert.equal(unportedBlock(d, v), null, `${d}/${v}`);
  }
  assert.equal(unportedBlock('gallery', 'default'), 'block not ported: gallery/default');
  assert.equal(layoutDeclineReason([{ blocks: [{ definition: 'product_highlight', viewType: 'product_highlight', collectionType: 'manual', items: [1], total: 1, parameters: {}, children: [] }] }], false), null);
});

test('showcaseView: the blocks whose items showcase-data.ts reads', () => {
  assert.equal(showcaseView({ definition: 'product_highlight', viewType: 'product_highlight' }), 'product_highlight');
  assert.equal(showcaseView({ definition: 'list', viewType: 'list_zigzag' }), 'list_zigzag');
  assert.equal(showcaseView({ definition: 'gallery', viewType: 'grid_gallery' }), 'grid_gallery');
  assert.equal(showcaseView({ definition: 'gallery', viewType: 'sushi_bar' }), null);
  assert.equal(showcaseView({ definition: 'list', viewType: 'grid' }), null);
});

test('showcaseItemDecline: an item class media draws with a template not ported here sends the page to PHP', () => {
  assert.equal(showcaseItemDecline('product_highlight', ['product', 'product']), null);
  assert.equal(showcaseItemDecline('product_highlight', ['product', 'ng_article']), 'block not ported: product_highlight item ng_article');
  assert.equal(showcaseItemDecline('list_zigzag', ['ng_banner']), null);
  assert.equal(showcaseItemDecline('list_zigzag', ['ng_article']), 'block not ported: list_zigzag item ng_article');
  assert.equal(showcaseItemDecline('list_accordion', ['ng_accordion_item']), null);
  assert.equal(showcaseItemDecline('slider', ['image', 'ng_article', 'ng_banner', 'ng_blog_post', 'ng_news', 'ng_video']), null);
  assert.equal(showcaseItemDecline('slider', ['ng_recipe']), 'block not ported: slider item ng_recipe');
  assert.equal(showcaseItemDecline('grid_gallery', ['ng_recipe', 'image']), null);
  assert.equal(showcaseItemDecline('grid_gallery', ['ng_gallery']), 'block not ported: grid_gallery item ng_gallery');
});

test('hasUserForm: a product highlight anywhere in the layout', () => {
  assert.equal(hasUserForm([{ definition: 'column', children: [{ definition: 'product_highlight', children: [] }] }]), true);
  assert.equal(hasUserForm([{ definition: 'gallery', children: [] }]), false);
});

test('showcaseQuery: one node per location, the product fields only when asked', () => {
  const q = showcaseQuery([231, 195.7], false);
  assert.match(q, /^query ReactMediaShowcaseItems \{ l231: node\(id: 231\) \{ published classIdentifier /);
  assert.match(q, /l195: node\(id: 195\)/);
  assert.doesNotMatch(q, /on product/);
  assert.match(showcaseQuery([323], true), /\.\.\. on product \{ product_number .* images: image \{ \.\.\. on image/);
  assert.match(showcaseQuery([323], true), /price \{ incVat vatPercent hasDiscount discountPercent discountIncVat \}/);
});

test('showcaseQueries: a page with many items stays under the API\'s query complexity limit (1000)', () => {
  const ids = Array.from({ length: 23 }, (_, i) => 100 + i);
  const qs = showcaseQueries(ids, true);
  assert.equal(qs.length, Math.ceil(23 / SHOWCASE_ITEMS_PER_QUERY));
  // about 135 per item (2160 for 16 on alpha): at most 5 items per query stays near 700
  assert.ok(SHOWCASE_ITEMS_PER_QUERY * 135 <= 800);
  for (const q of qs) assert.ok((q.match(/: node\(id: /g) ?? []).length <= SHOWCASE_ITEMS_PER_QUERY);
  const all = qs.join(' ');
  for (const id of ids) assert.match(all, new RegExp(`l${id}: node\\(id: ${id}\\)`));
  assert.deepEqual(showcaseQueries([], false), []);
});

test('imageSrc: relative, the on-demand alias address inside the siteaccess', () => {
  assert.equal(imageSrc('https://www.example.com/content/image/abc.def/x_i1320.jpg', config.siteUrl, '/react'), '/react/content/image/abc.def/x_i1320.jpg');
  assert.equal(imageSrc('https://www.example.com/var/site/storage/images/x_i320.jpg', config.siteUrl, '/react'), '/var/site/storage/images/x_i320.jpg');
  assert.equal(imageSrc('', config.siteUrl, '/react'), null);
  assert.equal(imageSrc(null, config.siteUrl, '/react'), null);
});

test('productPrice: product_buy_form.tpl\'s price, VAT note and discount', () => {
  assert.deepEqual(productPrice({ incVat: 19.99, vatPercent: 0, hasDiscount: false }, 'en-US'), { now: '$19.99', was: null, save: null, vat: null });
  assert.deepEqual(productPrice({ incVat: 1250, vatPercent: 25, hasDiscount: false }, 'en-US'), { now: '$1,250.00', was: null, save: null, vat: 'Includes 25% VAT' });
  assert.deepEqual(productPrice({ incVat: 25, vatPercent: 25, hasDiscount: true, discountPercent: 12.5, discountIncVat: 21.875 }, 'en-US'), { now: '$21.88', was: '$25.00', save: 'Save 12.5%', vat: 'Includes 25% VAT' });
  assert.equal(productPrice(null, 'en-US'), null);
  assert.equal(phpNumber(25), '25');
  assert.equal(phpNumber(0.1 + 0.2), '0.3');
});

test('toShowcaseItem: images, dates, texts; a product with options or a linked banner goes to PHP', () => {
  const img = { s1320: 'https://www.example.com/content/image/a.b/x_i1320.jpg', s320: 'https://www.example.com/var/x_i320.jpg', so: 'https://www.example.com/var/x.jpg', sw: 5472, sh: 3078, f1320: { x: 30, y: 70 }, f320: null };
  const news = toShowcaseItem({ classIdentifier: 'ng_news', published: '2018-07-22T16:17:21-07:00', image: null, teaser_image: img }, config, 'en-US');
  assert.deepEqual(news.published, { iso: '2018-07-22', text: '22 Jul 2018' });
  assert.deepEqual(news.image, { i1320: '/react/content/image/a.b/x_i1320.jpg', i320: '/var/x_i320.jpg', original: '/var/x.jpg', width: 5472, height: 3078, focal1320: { x: 30, y: 70 }, focal320: null });
  const banner = toShowcaseItem({ classIdentifier: 'ng_banner', image: { ...img, z770: 'https://www.example.com/var/x_i770.jpg' }, eyebrow_title: 'Effective', description: { html: '<p>Hi</p>' }, link: null }, config, 'en-US');
  assert.equal(banner.zigzagImage, '/var/x_i770.jpg');
  assert.equal(banner.eyebrow, 'Effective');
  assert.equal(banner.descriptionHtml, '<p>Hi</p>');
  assert.throws(() => toShowcaseItem({ classIdentifier: 'ng_banner', link: { url: 'https://example.org/' } }, config, 'en-US'), ShowcaseDeclined);
  const product = { classIdentifier: 'product', product_number: 'TEST-001', short_description: { html: '<p>Fixture</p>' }, images: [{ image: null }, { image: { p770: 'https://www.example.com/content/image/c.d/p_i770.jpg', p770w: 770, p770h: 433 } }], price: { incVat: 19.99, vatPercent: 0, hasDiscount: false }, additional_options: [] };
  const p = toShowcaseItem(product, config, 'en-US').product;
  assert.deepEqual(p, { number: 'TEST-001', introHtml: '<p>Fixture</p>', image: { src: '/react/content/image/c.d/p_i770.jpg', width: 770, height: 433 }, price: { now: '$19.99', was: null, save: null, vat: null } });
  assert.throws(() => toShowcaseItem({ ...product, additional_options: [{ __typename: 'OptionGroup' }] }, config, 'en-US'), /product with options/);
  assert.throws(() => toShowcaseItem({ classIdentifier: 'product', additional_options: [] }, config, 'en-US'), /product fields unavailable/);
});

// ---------------------------------------------------------------- markup

const doc = { title: 'T', description: 'D', siteDescription: 'S', canonical: 'https://www.example.com/showcase', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const base = {
  prefix: '/react', href: '/react/showcase', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 199, contentId: 197, name: 'Showcase', classIdentifier: 'ng_landing_page', pathArray: [1, 2, 199] },
  layoutType: 'layout_1', descriptionHtml: null, breadcrumb: [], full: null, mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '', basketViewName: 'cart', module: null,
};
const item = (over) => ({ contentId: 1, locationId: 2, classIdentifier: 'image', name: 'N', href: '/react/n', authors: [], date: null, image: null, imageMini: null, imageLine: null, preparationTime: null, servingCalories: null, introHtml: null, htmlCode: null, link: null, video: null, galleryImage: null, topic: null, showcase: null, ...over });
const block = (definition, viewType, items, parameters = {}) => ({ id: 9, definition, viewType, itemViewType: '', placeholder: null, collectionType: 'manual', total: items.length, parameters, items, children: [] });
const body = (b) => {
  const html = renderDocument(doc, { ...base, zones: [{ identifier: 'main', blocks: [b] }] });
  return html.slice(html.indexOf('<section class="zone zone-main">'), html.indexOf('</main>')).replace(/<!-- -->/g, '');
};
const sc = (over) => ({ published: { iso: '2018-07-22', text: '22 Jul 2018' }, image: null, eyebrow: null, descriptionHtml: null, zigzagImage: null, product: null, ...over });

test('product highlight: the product card with its buy form, as product.tpl and product_buy_form.tpl write it', () => {
  const p = item({ contentId: 321, locationId: 323, classIdentifier: 'product', name: 'Test Product', href: '/react/showcase/test-product', showcase: sc({ product: { number: 'TEST-001', introHtml: '<p>Fixture</p>', image: { src: '/react/content/image/x/p_i770.jpg', width: 770, height: 433 }, price: { now: '$19.99', was: null, save: null, vat: null } } }) });
  const h = body(block('product_highlight', 'product_highlight', [p]));
  assert.match(h, /<div class="product-highlight"><div class="product-highlight-item"><article data-item="true" data-content-id="321" data-location-id="323" class="view-type view-type-product_card product product-card">/);
  assert.match(h, /<a href="\/react\/showcase\/test-product" tabindex="-1" aria-hidden="true"><img src="\/react\/content\/image\/x\/p_i770.jpg" width="770" height="433" alt="Test Product" class="exp_image-field"\/><\/a>/);
  assert.match(h, /<p class="product-card-number">Item TEST-001<\/p><div class="product-card-intro exp_richtext-field"><p>Fixture<\/p><\/div>/);
  assert.match(h, /<form class="product-buy-form" action="\/react\/content\/action" method="post"><div class="product-price"><p class="product-price-now">\$19.99<\/p><\/div>/);
  assert.match(h, /<label for="Quantity-323">Quantity<\/label> <input id="Quantity-323" class="form-control" type="number" min="1" step="1" inputMode="numeric" name="Quantity" value="1"\/>/);
  assert.match(h, /<input type="hidden" name="ContentNodeID" value="323"\/><input type="hidden" name="ContentObjectID" value="321"\/><input type="hidden" name="ViewMode" value="full"\/><\/form>/);
  assert.match(h, /<p class="product-card-more"><a href="\/react\/showcase\/test-product">View product details<\/a><\/p>/);
  const bare = body(block('product_highlight', 'product_highlight', [{ ...p, showcase: sc({ product: { number: null, introHtml: null, image: null, price: { now: '$5.00', was: '$6.00', save: 'Save 10%', vat: 'Includes 25% VAT' } } }) }]));
  assert.match(bare, /<div class="product-gallery-empty"><div class="image-wrapper"><\/div><\/div>/);
  assert.match(bare, /<p class="product-price-was"><s>\$6.00<\/s><\/p><p class="product-price-now">\$5.00<\/p><p class="product-price-save">Save 10%<\/p><p class="product-price-vat">\s+Includes 25% VAT\s+<\/p>/);
});

test('zigzag and accordion lists', () => {
  const z = body(block('list', 'list_zigzag', [item({ classIdentifier: 'ng_banner', locationId: 196, contentId: 194, name: 'Events', showcase: sc({ zigzagImage: '/var/e_i770.jpg', eyebrow: 'Effective', descriptionHtml: '<p>We</p>' }) })]));
  assert.match(z, /class="ngl-block ngl-list ngl-vt-list_zigzag list-zigzag"/);
  assert.match(z, /<div class="list-row"><div class="list-item"><article data-item="true" data-content-id="194" data-location-id="196" class="view-type view-type-zigzag ng-banner vl9"><figure class="image"><span><img src="\/var\/e_i770.jpg" loading="lazy" alt="" class="exp_image-field"\/><\/span><\/figure>/);
  assert.match(z, /<header class="article-header"><span class="eyebrow-title">Effective<\/span><h3 class="title">\s+Events\s+<\/h3><\/header><div class="short"><div class="exp_richtext-field"><p>We<\/p><\/div><\/div>/);
  const a = body(block('list', 'list_accordion', [item({ classIdentifier: 'ng_accordion_item', locationId: 212, contentId: 210, name: 'Q?', showcase: sc({ descriptionHtml: '<p>A</p>' }) })]));
  assert.match(a, /<article data-item="true" data-content-id="210" data-location-id="212" class="view-type view-type-accordion ng-accordion-item vl10"><h3 class="title"><a role="button" href="#collapse-212" class="collapsed" data-bs-toggle="collapse" aria-expanded="false" aria-controls="collapse-212"><span class="exp_string-field">Q\?<\/span><\/a><\/h3><div id="collapse-212" class="collapse" aria-labelledby="heading-212" data-bs-parent=".list-accordion"><div class="short"><div class="exp_richtext-field"><p>A<\/p><\/div><\/div><\/div><\/article>/);
});

const img = (n) => ({ i1320: `/react/content/image/s/${n}_i1320.jpg`, i320: `/var/${n}_i320.jpg`, original: `/var/${n}.jpg`, width: 1920, height: 1080, focal1320: null, focal320: { x: 40, y: 60 } });
const galleryItems = [
  item({ classIdentifier: 'image', locationId: 231, contentId: 229, name: 'Image test', showcase: sc({ image: img('i') }) }),
  item({ classIdentifier: 'ng_blog_post', locationId: 220, contentId: 218, name: 'Blog', href: '/react/b', authors: [{ name: 'Jane Smith', href: '/react/authors/jane-smith' }], showcase: sc({ image: img('b') }) }),
  item({ classIdentifier: 'ng_news', locationId: 282, contentId: 280, name: 'News', href: '/react/n', showcase: sc({ image: img('n') }) }),
  item({ classIdentifier: 'ng_video', locationId: 284, contentId: 282, name: 'Video', href: '/react/v', video: { type: 'youtube', identifier: 'OBN2yydGR1U', poster: null, thumb: '/var/site/storage/images/_video-thumbnails/youtube-OBN2yydGR1U-mqdefault.jpg' }, showcase: sc() }),
  item({ classIdentifier: 'ng_banner', locationId: 219, contentId: 217, name: 'Banner', showcase: sc({ image: img('ba') }) }),
];

test('slider: slider.tpl and slide/_slide.tpl', () => {
  const h = body(block('gallery', 'slider', galleryItems, { transition: 'slide', infinite_loop: '1', show_pagination: '1', next_and_previous: '1' }));
  assert.match(h, /<div class="default-swiper swiper" data-effect="slide" data-loop="true"><div class="swiper-wrapper">/);
  assert.match(h, /class="view-type view-type-slide image vl3"><img src="\/react\/content\/image\/s\/i_i1320.jpg" alt="" class="exp_image-field"\/><\/div>/);
  assert.match(h, /<div class="info"><h3 class="title"><a href="\/react\/b">Blog<\/a><\/h3><div class="date"><a class="author" href="\/react\/authors\/jane-smith">Jane Smith<\/a> <time>22 Jul 2018<\/time><\/div><\/div>/);
  assert.match(h, /<div class="info"><div class="date"><time>22 Jul 2018<\/time><\/div><h3 class="title"><a href="\/react\/n">News<\/a><\/h3><\/div>/);
  assert.match(h, /class="view-type view-type-slide ng-video vl3"><img src="\/var\/site\/storage\/images\/_video-thumbnails\/youtube-OBN2yydGR1U-mqdefault.jpg" alt=""\/>/);
  assert.match(h, /<h3 class="title">\s+Banner\s+<\/h3>/);
  assert.match(h, /<div class="swiper-navigation"><div class="swiper-pagination"><\/div><div class="swiper-button-prev"><\/div><div class="swiper-button-next"><\/div><\/div><\/div>/);
  assert.doesNotMatch(body(block('gallery', 'slider', galleryItems, {})), /swiper-navigation|data-loop/);
});

test('thumb gallery: the top swiper with info, the thumbnails in i320 without', () => {
  const h = body(block('gallery', 'thumb_gallery', galleryItems, {}));
  assert.match(h, /<div class="thumb-swiper"><div class="gallery-top swiper" data-effect="slide" data-length="5"><div class="swiper-wrapper">/);
  assert.match(h, /class="view-type view-type-gallery_thumb image vl3 "><img src="\/react\/content\/image\/s\/i_i1320.jpg" loading="lazy" alt="" class="exp_image-field"\/><\/div>/);
  assert.match(h, /<h2 class="title"><a href="\/react\/b">Blog<\/a><\/h2><div class="date"><a class="author"/);
  assert.match(h, /<\/div><div class="swiper-button-prev"><\/div><div class="swiper-button-next"><\/div><\/div><div class="swiper gallery-thumbs">/);
  assert.match(h, /class="view-type view-type-gallery_thumb image vl3 "><img src="\/var\/i_i320.jpg" alt="" class="exp_image-field" data-focal-x="40" data-focal-y="60"\/><\/div>/);
});

test('grid gallery: the lightbox links, a video as its poster', () => {
  const h = body(block('gallery', 'grid_gallery', galleryItems, {}));
  assert.match(h, /<div class="row flex-row explayouts-flex-row js-lightbox-enabled"><div class="explayouts-as-flex"><div data-item="true" data-content-id="229" data-location-id="231" class="view-type view-type-gallery_grid image vl3"><a href="\/react\/content\/image\/s\/i_i1320.jpg" title="Image test" class="js-lightbox-item" data-pswp-width="1920" data-pswp-height="1080"><img src="\/react\/content\/image\/s\/i_i1320.jpg" loading="lazy" alt="Image test" class="exp_image-field"\/><\/a><\/div><\/div>/);
  assert.match(h, /<a href="#" class="js-lightbox-item js-video-poster" title="Video"><img src="\/var\/site\/storage\/images\/_video-thumbnails\/youtube-OBN2yydGR1U-mqdefault.jpg" alt=""\/><\/a>/);
});

test('itemViewDecline: an item view / class pair media draws with a template not ported here sends the page to PHP', () => {
  const it = (classIdentifier) => ({ classIdentifier });
  const list = (viewType, itemViewType, items, parameters = {}) => ({ definition: 'list', viewType, itemViewType, items, parameters, collectionType: 'manual', total: items.length, children: [] });
  assert.equal(itemViewDecline(list('list', '', [it('ng_article'), it('ng_blog_post')])), null);
  assert.equal(itemViewDecline(list('list', '', [it('product')])), null, 'media\'s generic standard.tpl');
  assert.equal(itemViewDecline(list('list', '', [it('ng_job_position')])), 'item view not ported: standard/ng_job_position');
  assert.equal(itemViewDecline(list('list', 'listitem_with_intro', [it('ng_article')])), null);
  assert.equal(itemViewDecline(list('list', 'zigzag', [it('ng_article')])), 'item view not ported: zigzag/ng_article');
  assert.equal(itemViewDecline(list('grid', '', [it('ng_video'), it('ng_banner')])), null);
  assert.equal(itemViewDecline(list('grid', '', [it('ng_audio')])), 'item view not ported: overlay/ng_audio');
  assert.equal(itemViewDecline(list('mini', '', [it('ng_article'), it('ng_recipe')])), null, 'the mini list shows recipes only');
  assert.equal(itemViewDecline(list('list', '', [it('ng_article'), it('ng_job_position')], { limit: '1' })), null, 'only the first `limit` are drawn');
  assert.equal(itemViewDecline(list('list_zigzag', '', [it('ng_banner')])), null, 'a block of its own');
  assert.equal(itemViewDecline({ definition: 'gallery', viewType: 'sushi_bar', itemViewType: '', items: [it('ng_category')] }), 'item view not ported: overlay/ng_category');
  assert.equal(blockItemView('list', 'grid_featured', 'standard'), 'standard');
  assert.equal(blockItemView('gallery', 'slider', ''), null);
  const nested = [{ blocks: [{ definition: 'column', viewType: 'column', collectionType: null, items: [], total: null, parameters: {}, children: [list('list', 'line', [it('ng_banner')])] }] }];
  assert.equal(layoutDeclineReason(nested, false), null);
  const nested2 = [{ blocks: [{ definition: 'column', viewType: 'column', collectionType: null, items: [], total: null, parameters: {}, children: [list('grid', '', [it('ng_audio')])] }] }];
  assert.equal(layoutDeclineReason(nested2, false), 'item view not ported: overlay/ng_audio');
});

test('stripImagePreloads: React\'s image preloads leave the head, as media\'s head has none', () => {
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"/><link rel="preload" as="image" href="/extension/sevenx_themes_media/design/media/images/site-logo.svg"/><link rel="preload" as="image" href="/var/a.jpg"/><link rel="preload" href="/x.css" as="style"/><link rel="preload" as="image" imageSrcSet="/b 1x" href="/var/b.jpg" fetchPriority="high"/></head><body><link rel="preload" as="image" href="/var/c.jpg"/></body></html>';
  const out = stripImagePreloads(html);
  assert.doesNotMatch(out.slice(0, out.indexOf('</head>')), /site-logo\.svg|rel="preload" as="image"/);
  assert.match(stripImagePreloads(html, ['/var/a.jpg']), /href="\/var\/a\.jpg"/, 'an address to keep stays');
  assert.doesNotMatch(out, /\/var\/a\.jpg|\/var\/b\.jpg/);
  assert.match(out, /href="\/x\.css" as="style"/, 'other preloads stay');
  assert.match(out, /<body><link rel="preload" as="image" href="\/var\/c\.jpg"\/>/, 'only the head is touched');
});

test('itemExtraNeed: what an item view reads beyond the layout query\'s item', () => {
  assert.equal(itemExtraNeed('standard', 'ng_article', false), null, 'the article\'s intro comes with the item');
  assert.deepEqual(itemExtraNeed('line', 'ng_blog_post', true), { intro: true, published: false, image: false, childName: false });
  assert.deepEqual(itemExtraNeed('listitem', 'ng_news', false), { intro: false, published: true, image: false, childName: false }, 'time.tpl without a publish date');
  assert.deepEqual(itemExtraNeed('listitem_with_intro', 'ng_category', true), { intro: true, published: false, image: false, childName: false });
  assert.equal(itemExtraNeed('listitem_with_intro', 'ng_landing_page', true), null, 'listitem/ng_landing_page.tpl writes no intro');
  assert.deepEqual(itemExtraNeed('mini', 'ng_audio', true), { intro: false, published: false, image: true, childName: false });
  assert.deepEqual(itemExtraNeed('overlay', 'ng_gallery', true), { intro: false, published: false, image: false, childName: true });
  assert.deepEqual(itemExtraNeed('standard_with_intro', 'ng_banner', true), { intro: true, published: false, image: false, childName: false });
});

test('the item views of media for the other classes: generic, file, banner, audio, with intro', () => {
  const lst = (itemViewType, items) => ({ id: 9, definition: 'list', viewType: 'list', itemViewType, placeholder: null, collectionType: 'manual', total: items.length, parameters: {}, items, children: [] });
  const product = item({ classIdentifier: 'product', locationId: 323, contentId: 321, name: 'Test Product', href: '/react/p' });
  const std = body(lst('standard', [product]));
  assert.match(std, /<article data-item="true" data-content-id="321" data-location-id="323" class="view-type view-type-standard  vl1"><header class="article-header"><h2 class="title"><a href="\/react\/p">Test Product<\/a><\/h2><\/header><\/article>/);
  assert.match(body(lst('line', [product])), /class="view-type view-type-line  vl4"><div class="article-content"><header class="article-header"><h2 class="title"><a href="\/react\/p">Test Product<\/a><\/h2><\/header><div class="short"><\/div><\/div><\/article>/);
  const banner = item({ classIdentifier: 'ng_banner', name: 'Banner test', image: { src: '/var/b_i480.jpg', alt: 'Banner test', width: 480, height: 319, srcset: '' }, extra: { introHtml: '<p>D</p>', published: null, image: null, imageLine: null, imageMini: null, childName: null } });
  assert.match(body(lst('standard_with_intro', [banner])), /class="view-type view-type-standard_with_intro ng-banner vl1"><figure class="image"><span><img src="\/var\/b_i480.jpg" loading="lazy" alt="" class="exp_image-field"\/><\/span><\/figure><header class="article-header"><h3 class="title">Banner test<\/h3><\/header><div class="short"><div class="exp_richtext-field"><p>D<\/p><\/div><\/div><\/article>/);
  const audio = item({ classIdentifier: 'ng_audio', name: 'Audio test', href: '/react/a', extra: { introHtml: '<p>L</p>', published: null, image: null, imageLine: null, imageMini: null, childName: null } });
  assert.match(body(lst('listitem_with_intro', [audio])), /<article data-item="true" data-content-id="1" data-location-id="2" class="view-type view-type-listitem_with_intro ng-audio vl6 t1"><h3 class="title"><a href="\/react\/a"><i class="icon-volume-up article-icon" aria-hidden="true"><\/i>Audio test<\/a><\/h3><div class="short">/);
  const file = item({ classIdentifier: 'file', name: 'File test', href: '/react/f' });
  assert.match(body(lst('mini', [file])), /class="view-type view-type-mini file vl5"><header class="article-header"><h3 class="title"><a href="\/react\/f"><span class="exp_string-field">File test<\/span><\/a><\/h3><\/header><\/article>/);
  const news = item({ classIdentifier: 'ng_news', name: 'News', href: '/react/n', extra: { introHtml: null, published: { iso: '2018-07-22', text: '22 Jul 2018' }, image: null, imageLine: null, imageMini: null, childName: null } });
  assert.match(body(lst('listitem', [news])), /<h3 class="title"><a href="\/react\/n">News<\/a><\/h3><div class="info"><time dateTime="2018-07-22">22 Jul 2018<\/time><\/div>/);
});
