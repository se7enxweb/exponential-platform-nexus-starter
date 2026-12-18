// The sign-in and registration forms as React writes them (dist/render.js): the text between inline elements stays
// as media's templates write it, and a mail category's description is one text node, as in media's DOM.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderDocument } from '../dist/render.js';

const doc = { title: 'T', description: 'D', siteDescription: 'An Exponential multisite installation', canonical: 'https://www.example.com/', siteUrl: 'https://www.example.com', stylesheets: [], headScripts: [], clientScript: null };
const base = {
  prefix: '/react', href: '/react/user/login', siteName: 'Fit & Healthy', language: 'en-US',
  node: { locationId: 2, contentId: 0, name: 'Login', classIdentifier: '', pathArray: [] },
  layoutType: '', descriptionHtml: null, breadcrumb: [], full: null, zones: [], mainMenu: [], footerMenu: [], footerLinks: [],
  social: { facebook: null, twitter: null, instagram: null, linkedin: null }, cookiePolicyHref: '/cookie-policy', footerNotice: '',
  basketViewName: 'cart',
};

test('sign-in form: a space between the remember-me box and its label, as user/login.tpl writes it', () => {
  const html = renderDocument(doc, { ...base, module: { kind: 'login', title: 'Login' }, login: { passkeyOptions: null, rememberMe: true, canRegister: true, socialLogin: false } });
  assert.match(html, /name="Cookie" checked=""\/> <label for="id3" class="d-inline">Remember me<\/label>/);
});

test('registration form: a mail category is its name and one text " – description", without a comment between', () => {
  const register = {
    attributes: [{ id: 7, classAttributeId: 9, identifier: 'first_name', name: 'First name', dataType: 'ezstring', classIdentifier: 'user' }],
    errorMessage: null,
    mailCategories: [{ identifier: 'news', name: 'Newsletters', description: 'The newsletters you subscribe to.', doubleOptIn: false }],
    requireConfirmEmail: false,
    socialLogin: false,
  };
  const html = renderDocument(doc, { ...base, href: '/react/user/register', module: { kind: 'register', title: 'Register' }, register });
  assert.match(html, /<b>Newsletters<\/b> – The newsletters you subscribe to\.<\/label>/);
});
