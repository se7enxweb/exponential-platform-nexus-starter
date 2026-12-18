// The lead form's pop-up and the uploaded video's pop-up as media 1.5.101 sends and draws them, and the addresses of
// modules PHP serves that the API cannot resolve: left to PHP, not drawn as a 404 (dist/components.js, dist/lib.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { FORM_MODAL_REQUEST, uploadVideoTemplate } from '../dist/components.js';
import { isPhpModulePath, kernelErrorPage, PHP_MODULES, parseRequestPath } from '../dist/lib.js';

const VIDEO = { id: 'video-js-upload', class: 'vjs-fill', controls: 'controls', preload: 'auto', width: '100%' };
const SOURCE = '<source src="/content/download/202/2020" type="video/mp4" />';

test('FormModal asks the front for the PHP answer (X-Exp-SSR: off)', () => {
  assert.deepEqual(FORM_MODAL_REQUEST, { headers: { 'X-Exp-SSR': 'off' } });
});

test('uploadVideoTemplate: no poster attribute without a poster image', () => {
  for (const poster of [null, undefined, '', 'null', 'undefined']) {
    const html = uploadVideoTemplate({ ...VIDEO, poster }, SOURCE, 'autoplay');
    assert.doesNotMatch(html, /poster=/, String(poster));
  }
  assert.equal(
    uploadVideoTemplate({ ...VIDEO, poster: null }, SOURCE, 'autoplay'),
    `<video\n    id="video-js-upload"\n    data-setup='{}'\n    class="video-js vjs-fill"\n    controls\n    preload="auto"\n    width="100%"\n    autoplay>\n    ${SOURCE}\n  </video>`,
  );
});

test('uploadVideoTemplate: the poster when the video has one, as media writes it', () => {
  const html = uploadVideoTemplate({ ...VIDEO, poster: 'var/site/storage/images/poster.jpg' }, SOURCE, '');
  assert.equal(
    html,
    `<video\n    id="video-js-upload"\n    data-setup='{}'\n    class="video-js vjs-fill"\n    controls\n    preload="auto"\n    width="100%"\n    poster="var/site/storage/images/poster.jpg"\n    >\n    ${SOURCE}\n  </video>`,
  );
});

test('kernelErrorPage: a module PHP serves that the API cannot resolve is PHP\'s, not a 404', () => {
  const alias = parseRequestPath('/react/info-collection/view-modal/316/318', '/react').alias;
  assert.ok(PHP_MODULES.includes('info-collection'));
  assert.equal(isPhpModulePath(alias, PHP_MODULES), true);
  assert.equal(kernelErrorPage('notFound', 20, alias), null);
  assert.equal(kernelErrorPage('notFound', 20, 'info-collection/submit/316'), null);
  // the installation's own list (exp:react:config phpModules)
  assert.equal(kernelErrorPage('notFound', 20, 'notifications/settings', ['notifications']), null);
  // an address in no module stays media's 404
  assert.equal(kernelErrorPage('notFound', 20, 'recipes/does-not-exist')?.status, 404);
  assert.equal(kernelErrorPage('notFound', 20, 'info-collectionx/1')?.status, 404);
  assert.equal(isPhpModulePath('', PHP_MODULES), false);
});

test('site.config.json names info-collection among the modules PHP serves', () => {
  const config = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(config.phpModules) && config.phpModules.includes('info-collection'));
});
