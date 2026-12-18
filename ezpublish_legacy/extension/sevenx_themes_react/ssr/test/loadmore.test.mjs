// The "Load more" link of a paged collection: the server's markup (media's list.tpl), the address of the next page
// (media's ajax-load-more.js), where a page is appended, and when the navigation hides (dist/lib.js, dist/loadmore.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOAD_MORE_ENDPOINT, loadMoreAppendsInside, loadMoreAskable, loadMoreFragment, loadMoreNext, loadMoreUrl } from '../dist/lib.js';
import { appendPage, loadMoreMarkup } from '../dist/loadmore.js';

test('loadMoreUrl: the ezjscore call media builds, under the page\'s siteaccess', () => {
  assert.equal(
    loadMoreUrl('/react/ezjscore/call/expajaxloadmore::loadMore', '906725', 2, '92'),
    '/react/ezjscore/call/expajaxloadmore::loadMore::906725::2?ContentType=json&node_id=92',
  );
  assert.equal(loadMoreUrl('', 382, 3, 130), `${LOAD_MORE_ENDPOINT}::382::3?ContentType=json&node_id=130`);
  assert.equal(loadMoreUrl(null, 'a b', 2, '1&x'), `${LOAD_MORE_ENDPOINT}::a%20b::2?ContentType=json&node_id=1%26x`);
});

test('loadMoreFragment: the content of the answer, an error_text is an error', () => {
  assert.equal(loadMoreFragment({ error_text: '', content: '<div class="row"></div>' }), '<div class="row"></div>');
  assert.equal(loadMoreFragment({ error_text: '', content: '' }), '');
  assert.equal(loadMoreFragment({}), '');
  assert.equal(loadMoreFragment(null), '');
  assert.equal(loadMoreFragment('<div>'), '');
  assert.throws(() => loadMoreFragment({ error_text: 'Not allowed', content: '' }), /Not allowed/);
});

test('loadMoreNext: the next page, or the end (last page, or nothing came back)', () => {
  assert.deepEqual(loadMoreNext(2, 3, '<div class="list-row"></div>'), { page: 3, done: false });
  assert.deepEqual(loadMoreNext(3, 3, '<div class="list-row"></div>'), { page: 3, done: true });
  assert.deepEqual(loadMoreNext(2, 3, '  \n '), { page: 2, done: true });
  assert.deepEqual(loadMoreNext(2, 2, '<div></div>'), { page: 2, done: true });
});

test('loadMoreAskable: a block, a node and a page in range', () => {
  assert.equal(loadMoreAskable('330', '275', 2, 2), true);
  assert.equal(loadMoreAskable('330', '275', 3, 2), false);
  assert.equal(loadMoreAskable('', '275', 2, 2), false);
  assert.equal(loadMoreAskable('330', '', 2, 2), false);
  assert.equal(loadMoreAskable('330', '275', 0, 2), false);
  assert.equal(loadMoreAskable('330', '275', Number.NaN, 2), false);
});

test('loadMoreAppendsInside: inside a list\'s container, before the navigation of a grid', () => {
  assert.equal(loadMoreAppendsInside('ajax-container'), true);
  assert.equal(loadMoreAppendsInside('ajax-container row'), false);
  assert.equal(loadMoreAppendsInside('row ajax-container'), false);
  assert.equal(loadMoreAppendsInside('ajax-container row-x'), true);
  assert.equal(loadMoreAppendsInside(null), false);
});

test('loadMoreMarkup: media\'s navigation and link, href="#" until the browser takes over', () => {
  const props = { totalPages: 2, type: 'load_more', blockId: '330', nodeId: '275', url: '/react/ezjscore/call/expajaxloadmore::loadMore' };
  assert.equal(
    loadMoreMarkup(props),
    '<nav class="ajax-navigation" data-page="1" data-total-pages="2" data-type="load_more">' +
      '<a href="#" class="ajax-load-more" data-page="2" data-block-id="330" data-node-id="275" data-url="/react/ezjscore/call/expajaxloadmore::loadMore" rel="nofollow noopener noreferrer">Load more</a></nav>',
  );
  // one page: the navigation without a link (media's script then hides it)
  assert.equal(loadMoreMarkup({ ...props, totalPages: 1 }), '<nav class="ajax-navigation" data-page="1" data-total-pages="1" data-type="load_more"></nav>');
});

/** A minimal page around a navigation: what appendPage touches. */
function fakePage(containerClass) {
  const log = [];
  const events = [];
  const collection = {
    querySelector: (sel) => (sel === '.ajax-container' && containerClass !== null ? container : null),
    dispatchEvent: (e) => events.push(e),
  };
  const container = { className: containerClass, appendChild: (f) => log.push(['append', f]) };
  const parent = { insertBefore: (f, ref) => log.push(['before', f, ref]) };
  const nav = { closest: (sel) => (sel === '.ajax-collection' ? collection : null), parentElement: collection, parentNode: parent };
  return { nav, log, events };
}

test('appendPage: a list page goes into its container, a grid page before the navigation, then ajax-paging-added', () => {
  const saved = globalThis.document;
  globalThis.document = { createRange: () => ({ createContextualFragment: (html) => ({ fragment: html }) }) };
  try {
    const list = fakePage('ajax-container');
    appendPage(list.nav, '<div class="list-row"></div>');
    assert.deepEqual(list.log, [['append', { fragment: '<div class="list-row"></div>' }]]);
    assert.equal(list.events.length, 1);
    assert.equal(list.events[0].type, 'ajax-paging-added');
    assert.equal(list.events[0].bubbles, true);

    const grid = fakePage('ajax-container row');
    appendPage(grid.nav, '<div class="row"></div>');
    assert.deepEqual(grid.log, [['before', { fragment: '<div class="row"></div>' }, grid.nav]]);

    const bare = fakePage(null);
    appendPage(bare.nav, '<div class="row"></div>');
    assert.equal(bare.log[0][0], 'before');
  } finally {
    globalThis.document = saved;
  }
});
