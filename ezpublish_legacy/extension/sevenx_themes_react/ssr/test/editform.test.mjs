// The edit form of content/edit (dist/editform.js, dist/lib.js, dist/render.js): which addresses and forms React
// draws, and the inside of the form against media's for the same draft (an HTML box: ezstring, eztext, xrowmetadata).
// Fixtures: the API's answer for a throwaway HTML box (form token masked) and media's .form-wrapper of the same draft.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { editFormDecline, editFormWrapperHtml } from '../dist/editform.js';
import { editFormAddress, isEditAddress } from '../dist/lib.js';
import { renderDocument } from '../dist/render.js';

const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
const api = JSON.parse(fixture('edit-form-ng_htmlbox.api.json'));
const ON = ['content/edit'];

test('editFormAddress: the draft address only, and only when content/edit is switched on', () => {
  assert.deepEqual(editFormAddress('content/edit/62039/2/eng-US', ON), { objectId: 62039, version: 2, language: 'eng-US' });
  assert.equal(editFormAddress('content/edit/62039/2/eng-US', []), null);
  assert.equal(editFormAddress('content/edit/62039/2/eng-US', undefined), null);
  // opening the draft (a redirect), a translation, anything else: PHP
  for (const a of ['content/edit', 'content/edit/62039', 'content/edit/62039/2', 'content/edit/62039/2/eng-US/ger-DE', 'content/edit/62039/f/eng-US', 'content/edit/0/2/eng-US', 'content/edit/62039/2/english']) {
    assert.equal(editFormAddress(a, ON), null, a);
    assert.equal(isEditAddress(a), true, a);
  }
});

test('editFormDecline: the HTML box is drawn; another class, datatype, a lock or a missing page is PHP', () => {
  assert.equal(editFormDecline(api), null);
  assert.equal(editFormDecline({ ...api, classIdentifier: 'ng_article' }), 'edit form: ng_article not ported');
  assert.equal(editFormDecline({ ...api, fields: [...api.fields, { ...api.fields[0], datatype: 'ezimage' }] }), 'edit form: ezimage not ported');
  assert.equal(editFormDecline({ ...api, page: { ...api.page, locked: true } }), 'edit form: locked');
  assert.equal(editFormDecline({ ...api, page: null }), 'edit form: no page from the API');
  assert.equal(editFormDecline({ ...api, formToken: null }), 'edit form: no form token');
  assert.equal(editFormDecline({ ...api, fields: api.fields.map((f) => ({ ...f, hidden: f.identifier === 'title' })) }), 'edit form: title hidden');
  assert.equal(editFormDecline({ ...api, fields: api.fields.map((f) => (f.datatype === 'xrowmetadata' ? { ...f, state: null } : f)) }), 'edit form: no metadata state');
  assert.equal(editFormDecline({ ...api, language: 'ger-DE', fields: api.fields.map((f) => ({ ...f, canTranslate: false })) }), 'edit form: not translatable field');
});

/** Tokens as the gate's DOM diff counts them: elements with their kept attributes, and text; script bodies left out. */
function tokens(html) {
  const keep = new Set(['id', 'class', 'href', 'src', 'alt', 'title', 'rel', 'type', 'name', 'for', 'hidden', 'action', 'method', 'placeholder', 'value', 'rows', 'cols', 'size', 'checked', 'selected', 'data-maxlength', 'data-g', 'data-t', 'data-u', 'data-n', 'data-r', 'data-c', 'label', 'maxlength', 'inputmode']);
  const out = [];
  const re = /<script\b[^>]*>[\s\S]*?<\/script>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<script')) {
      const src = /\ssrc="([^"]*)"/.exec(m[0]);
      out.push(`script${src ? ` src=${src[1].replace(/\/var\/site\/cache\/public\/javascript\/[0-9a-f]+_[0-9]+/, 'PACKED')}` : ''}`);
    } else if (m[2]) {
      if (m[1]) { out.push(`/${m[2].toLowerCase()}`); continue; }
      const attrs = [];
      for (const a of m[3].matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:="([^"]*)")?/g)) {
        let [, k, v = ''] = a;
        k = k.toLowerCase();
        if (k === 'selected' || k === 'checked') v = '';
        if (k === 'class') v = v.split(/\s+/).filter(Boolean).sort().join(' ');
        if (keep.has(k)) attrs.push(`${k}=${v}`);
      }
      out.push(`<${m[2].toLowerCase()} ${attrs.sort().join(' ')}`);
      if (/\/$/.test(m[3]) || ['input', 'img', 'br', 'meta', 'link'].includes(m[2].toLowerCase())) out.push(`/${m[2].toLowerCase()}`);
    } else {
      const t = m[4].replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#039;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      if (t) out.push(`"${t}"`);
    }
  }
  return out;
}

function similarity(a, b) {
  // longest common subsequence over tokens (the forms are a few thousand tokens)
  const n = a.length, m = b.length;
  let prev = new Uint32Array(m + 1);
  for (let i = 1; i <= n; i++) {
    const cur = new Uint32Array(m + 1);
    for (let j = 1; j <= m; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return { same: prev[m], ratio: (2 * prev[m]) / (n + m) };
}

test("the inside of the form matches media's for the same draft (DOM tokens, scripts' bodies left out)", () => {
  const mine = tokens(editFormWrapperHtml(api));
  const media = tokens(fixture('edit-form-ng_htmlbox.media-wrapper.html'));
  const { ratio } = similarity(mine, media);
  assert.ok(ratio >= 0.997, `similarity ${(ratio * 100).toFixed(2)}% (${mine.length} vs ${media.length} tokens)`);
  // the names the kernel's content/edit reads, each once per field, in media's order
  const names = (t) => t.flatMap((x) => [...x.matchAll(/\bname=(\S+)/g)].map((n) => n[1]));
  assert.deepEqual(names(mine), names(media));
});

test('the page: the form posts to content/edit with the form token first, and its inside is not repeated in the data', () => {
  const doc = { title: 'T - Fit & Healthy', description: 'D', siteDescription: 'S', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
  const page = {
    prefix: '/react', href: '/react/content/edit/62039/2/eng-US', siteName: 'Fit & Healthy', language: 'en-US',
    node: { locationId: 89, contentId: 0, name: api.objectName, classIdentifier: '', pathArray: [] },
    layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
    social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '', basketViewName: 'cart',
    module: { kind: 'edit', title: api.objectName },
    editForm: { objectName: api.objectName, className: api.className, classDescription: api.classDescription, language: 'eng-US', languageName: api.languageName, action: '/react/content/edit/62039/2/eng-US', formToken: 'TOKEN', formTokenField: 'ezxform_token', wrapperHtml: '<p id="inside">x</p>' },
  };
  const html = renderDocument(doc, page);
  assert.match(html, /<h1 class="full-page-title">Edit &lt;React porter edit form check \(throwaway\)&gt; \(HTML box\)<\/h1>/);
  const formTag = /<form [^>]*name="editform"[^>]*>/.exec(html)[0];
  for (const a of ['name="editform"', 'id="editform"', 'class="embed-form content-edit-form"', 'method="post"', 'action="/react/content/edit/62039/2/eng-US"']) assert.ok(formTag.includes(a), a);
  assert.match(formTag, /enctype="multipart\/form-data"/i);
  assert.ok(html.includes(`${formTag}<input type="hidden" name="ezxform_token" value="TOKEN"/>`), 'the form token first');
  assert.match(html, /Content in English \(United States\)&nbsp;<img src="\/share\/icons\/flags\/eng-US.gif" alt="eng-US" \/>/);
  assert.doesNotMatch(html.slice(0, html.indexOf('</head>')), /rel="preload"/, 'no image preload in the head');
  assert.match(html, /<div class="form-wrapper"><p id="inside">x<\/p><\/div>/);
  const data = JSON.parse(/<script type="application\/json" id="exp-react-data">([\s\S]*?)<\/script>/.exec(html)[1]);
  assert.equal(data.page.editForm.wrapperHtml, '');
});

// a signed-in editor's POST to graphql/query is refused by ezformtoken without the session's form token: the service
// reads it from graphql/token with the editor's cookie and sends it in X-CSRF-Token; without one the form stays PHP's
// (dist/server.js against a stand-in site and API)
const SIDEBAR = '<exp-wt data-config="{&quot;anonymous&quot;:false,&quot;node&quot;:0}"></exp-wt><script src="/var/site/cache/public/javascript/expwt.js" defer></script>';

async function editSite(tokenStatus, sidebar = '') {
  const { createServer } = await import('node:http');
  const form = JSON.parse(fixture('edit-form-ng_htmlbox.api.json'));
  const seen = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      seen.push({ method: req.method, url: req.url, cookie: req.headers['cookie'] ?? null, csrf: req.headers['x-csrf-token'] ?? null, body });
      const json = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); };
      if (req.method === 'GET' && req.url === '/react/graphql/token') return tokenStatus === 200 ? json(200, { token: '0123456789abcdef0123456789abcdef01234567', field: 'ezxform_token' }) : json(tokenStatus, {});
      if (req.method === 'GET' && req.url.startsWith('/react/content/edit/')) { res.writeHead(sidebar === null ? 500 : 200, { 'Content-Type': 'text/html' }); return res.end(`<html><head></head><body><form id="editform"></form>${sidebar ?? ''}</body></html>`); }
      if (req.method === 'GET') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<html><head><link rel="stylesheet" href="/var/a_all.css"></head><body></body></html>'); }
      if (body.includes('ReactMediaEditForm')) return json(200, { data: { editorialDraftsForm: form, accountForms: { profile: null } } });
      return json(200, { data: {} });
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, seen, url: `http://127.0.0.1:${server.address().port}` };
}

async function withEditService(site, fn) {
  const { spawn } = await import('node:child_process');
  const { createServer } = await import('node:http');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const probe = createServer();
  await new Promise((r) => probe.listen(0, '127.0.0.1', r));
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));
  const dir = mkdtempSync(join(tmpdir(), 'ssr-editform-'));
  const proc = spawn(process.execPath, [new URL('../dist/server.js', import.meta.url).pathname], {
    env: { ...process.env, EXP_SSR_LISTEN: `127.0.0.1:${port}`, EXP_SSR_SITE_URL: site.url, EXP_SSR_PATH_PREFIX: '/react', EXP_SSR_API_CACHE: 'off', EXP_SSR_WARM: 'off', EXP_SSR_CACHE_DIR: dir, EXP_SSR_LOG: join(dir, 'ssr.log') },
    stdio: 'ignore',
  });
  try {
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 100; i++) {
      if (await fetch(`${base}/_ssr/health`).then((r) => r.ok, () => false)) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    await fn(base);
  } finally {
    proc.kill();
    site.server.close();
  }
}

test('the edit form query of a signed-in editor carries the session form token of graphql/token', async () => {
  const site = await editSite(200);
  const cookie = 'eZSESSID=abc; is_logged_in=true';
  await withEditService(site, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: cookie }, redirect: 'manual' });
    await res.text();
    const token = site.seen.findIndex((s) => s.method === 'GET' && s.url === '/react/graphql/token');
    const query = site.seen.findIndex((s) => s.method === 'POST' && s.url === '/react/graphql/query' && s.body.includes('ReactMediaEditForm'));
    assert.ok(token >= 0, 'graphql/token is read');
    assert.equal(site.seen[token].cookie, cookie, 'with the editor\'s cookie');
    assert.ok(query > token, 'the form query comes after the token');
    assert.equal(site.seen[query].csrf, '0123456789abcdef0123456789abcdef01234567');
    assert.equal(site.seen[query].cookie, cookie);
  });
});

test('no session form token: no form query, the edit form is PHP\'s with the reason', async () => {
  const site = await editSite(403);
  await withEditService(site, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: 'eZSESSID=abc; is_logged_in=true' }, redirect: 'manual' });
    await res.text();
    assert.equal(res.headers.get('x-exp-ssr'), 'pass');
    assert.equal(res.headers.get('x-exp-ssr-reason'), 'form token 403');
    assert.equal(site.seen.some((s) => s.method === 'POST' && s.body.includes('ReactMediaEditForm')), false);
  });
});

test('an editor with the editor sidebar gets it on the React form, byte for byte as the kernel puts it before </body>', async () => {
  const site = await editSite(200, SIDEBAR);
  const cookie = 'eZSESSID=abc; is_logged_in=true';
  await withEditService(site, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: cookie }, redirect: 'manual' });
    const html = await res.text();
    assert.equal(res.headers.get('x-exp-render'), 'react-ssr');
    assert.ok(html.includes(`${SIDEBAR}</body>`), 'the sidebar right before </body>');
    assert.equal(html.split('<exp-wt').length, 2, 'once');
    const copy = site.seen.find((s) => s.method === 'GET' && s.url === '/react/content/edit/62039/2/eng-US');
    assert.equal(copy?.cookie, cookie, "the kernel's copy is read with the editor's cookie");
  });
});

test('an editor without the sidebar gets none; a kernel copy that cannot be read leaves the form to PHP', async () => {
  const none = await editSite(200, '');
  await withEditService(none, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: 'eZSESSID=abc; is_logged_in=true' }, redirect: 'manual' });
    const html = await res.text();
    assert.equal(res.headers.get('x-exp-render'), 'react-ssr');
    assert.equal(html.includes('<exp-wt'), false);
  });
  const broken = await editSite(200, null);
  await withEditService(broken, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: 'eZSESSID=abc; is_logged_in=true' }, redirect: 'manual' });
    await res.text();
    assert.equal(res.headers.get('x-exp-ssr'), 'pass');
    assert.equal(res.headers.get('x-exp-ssr-reason'), 'editor sidebar: kernel page 500');
  });
});

test('sidebarMarkup and withSidebar: the element and script as expwt writes them, put in once before </body>', async () => {
  const { sidebarMarkup, withSidebar } = await import('../dist/lib.js');
  assert.equal(sidebarMarkup(`<html><body><p>x</p>${SIDEBAR}</body></html>`), SIDEBAR);
  assert.equal(sidebarMarkup('<html><body><p>x</p></body></html>'), '');
  assert.equal(withSidebar('<html><body><p>x</p></body></html>', SIDEBAR), `<html><body><p>x</p>${SIDEBAR}</body></html>`);
  assert.equal(withSidebar(`<html><body>${SIDEBAR}</body></html>`, SIDEBAR), `<html><body>${SIDEBAR}</body></html>`);
  assert.equal(withSidebar('<html><body></body></html>', ''), '<html><body></body></html>');
});

test("sidebarMarkup: the kernel's data-render (its own render's timings) is left out; an unknown shape is no sidebar", async () => {
  const { sidebarMarkup } = await import('../dist/lib.js');
  const withRender = SIDEBAR.replace('<exp-wt ', '<exp-wt data-render="{&quot;total_ms&quot;:1076.1}" ');
  assert.equal(sidebarMarkup(`<body>${withRender}</body>`), SIDEBAR);
  assert.equal(sidebarMarkup('<body><exp-wt data-other="1"></exp-wt></body>'), '');
});

test('a sidebar the service cannot read leaves the form to PHP', async () => {
  const site = await editSite(200, '<exp-wt data-other="1"></exp-wt>');
  await withEditService(site, async (base) => {
    const res = await fetch(`${base}/react/content/edit/62039/2/eng-US`, { headers: { Cookie: 'eZSESSID=abc; is_logged_in=true' }, redirect: 'manual' });
    await res.text();
    assert.equal(res.headers.get('x-exp-ssr-reason'), 'editor sidebar: unknown markup');
  });
});
