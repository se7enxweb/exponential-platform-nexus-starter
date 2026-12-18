/** pagelayout.tpl of media as a React document: rendered on the server, hydrated whole in the browser. */

import type { ReactElement } from 'react';
import { Layout } from './explayouts/Layout.js';
import { aliasHref, jsonForScript, pageWithoutNode } from './lib.js';
import { ErrorPage } from './module/ErrorPage.js';
import { ForgotPassword } from './module/ForgotPassword.js';
import { Search } from './module/Search.js';
import { Sitemap } from './module/Sitemap.js';
import { TagCloud } from './module/TagCloud.js';
import { Wishlist } from './module/Wishlist.js';
import { Basket } from './module/Basket.js';
import { ConfirmOrder, OrderView, UserRegister } from './module/Checkout.js';
import { Login } from './module/Login.js';
import { Profile } from './module/Profile.js';
import { Register } from './module/Register.js';
import { EditForm } from './module/EditForm.js';
import { CookieControl } from './pagelayout/CookieControl.js';
import { Footer } from './pagelayout/Footer.js';
import { Header } from './pagelayout/Header.js';
import type { DocumentData, PageData } from './types.js';

const ICONS = '/extension/sevenx_themes_media/design/media/images/favicon';
const LICENSE = 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html';

/**
 * pagelayout/head/breadcrumb_json_ld.tpl of media: the BreadcrumbList of the page's path from the site root (each
 * entry's address in the main siteaccess, without this siteaccess's prefix; the page itself without one) and the
 * WebPage with the page's address as requested and the content license.
 */
export function breadcrumbJson(doc: DocumentData, page: PageData, pageUrl: string): string {
  // a module's page: no breadcrumb, and the web page without its address (media's pagelayout)
  // (the sitemap and the tag cloud are views of a node: its breadcrumb, as on the node's own page)
  if (page.module && page.module.kind !== 'sitemap' && page.module.kind !== 'tagcloud') {
    return jsonForScript({ '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [] }, { '@type': 'WebPage', license: LICENSE }] });
  }
  const unprefixed = (href: string): string => (href.startsWith(page.prefix) ? href.slice(page.prefix.length) : href).replace(/^\/+/, '');
  // the front page has no breadcrumb of its own: the path is the page alone
  const path = page.breadcrumb.length > 0 ? page.breadcrumb : [{ name: page.node.name, href: '' }];
  const last = path.length - 1;
  return jsonForScript({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: path.map((crumb, i) => ({ '@type': 'ListItem', name: crumb.name, ...(i < last ? { item: `${doc.siteUrl}/${unprefixed(crumb.href)}` } : {}), position: i + 1 })),
      },
      { '@type': 'WebPage', url: pageUrl, license: LICENSE },
    ],
  });
}

/** PHP's html_entity_decode() of the entities rich text output carries (pure). */
function decodeEntities(text: string): string {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return named[e.toLowerCase()] ?? m;
  });
}

/**
 * media's recipe_schema operator (pagelayout/head/recipe_schema.tpl) for an ng_recipe page: the schema.org Recipe with
 * its date, time, nutrition, description, authors, image (i1320), license and publisher; null for any other page.
 */
export function recipeJson(doc: DocumentData, page: PageData): string | null {
  const full = page.full;
  if (page.module || !full || full.classIdentifier !== 'ng_recipe' || page.node.classIdentifier !== 'ng_recipe') return null;
  const r = full.recipe;
  const recipe: Record<string, unknown> = { '@context': 'http://schema.org', '@type': 'Recipe', name: page.node.name };
  if (full.date) recipe['datePublished'] = full.date.iso;
  if (r?.preparationTime && r.preparationTime > 0) recipe['totalTime'] = `PT${Math.trunc(r.preparationTime)}M`;
  const nutrition: Record<string, string> = {};
  if (r?.calories !== null && r?.calories !== undefined) nutrition['calories'] = String(Math.trunc(r.calories));
  if (r?.fat !== null && r?.fat !== undefined) nutrition['fatContent'] = String(Math.trunc(r.fat));
  if (r?.carbs !== null && r?.carbs !== undefined) nutrition['carbohydrateContent'] = String(Math.trunc(r.carbs));
  if (r?.protein !== null && r?.protein !== undefined) nutrition['proteinContent'] = String(Math.trunc(r.protein));
  if (Object.keys(nutrition).length > 0) recipe['nutrition'] = { '@type': 'NutritionInformation', ...nutrition };
  const description = full.introHtml ? decodeEntities(full.introHtml.replace(/<[^>]*>/g, '')).trim() : '';
  if (description !== '') recipe['description'] = description;
  const seen = new Set<string>();
  const authors = full.authors.filter((a) => a.name !== '' && !seen.has(`${a.href}|${a.name}`) && seen.add(`${a.href}|${a.name}`)).map((a) => ({ '@type': 'Person', name: a.name }));
  if (authors.length > 0) recipe['author'] = authors.length === 1 ? authors[0] : authors;
  if (full.image?.src) recipe['image'] = /^https?:/.test(full.image.src) ? full.image.src : `${doc.siteUrl}/${full.image.src.replace(/^\/+/, '')}`;
  recipe['license'] = LICENSE;
  recipe['publisher'] = { '@type': 'Organization', name: page.siteName };
  return jsonForScript(recipe);
}

/** The document's data without the head's files and data: the page names those once, in its head and body end. */
export function docWithoutAssets(doc: DocumentData): DocumentData {
  const { headConfigs: _c, tailScripts: _t, ...rest } = doc;
  return { ...rest, stylesheets: [], headScripts: [] };
}

export function Document({ doc, page }: { doc: DocumentData; page: PageData }): ReactElement {
  // xrowmetadata's share_metadata(): a module's page has no node, so the site's name and no address or locale; a
  // node's view (sitemap, tag cloud) names the node and the node's own address
  const nodeless = pageWithoutNode(page.module);
  const share = nodeless
    ? { title: page.siteName, url: '', locale: '' }
    : { title: page.node.name, url: `${doc.siteUrl}${page.nodeHref ?? page.href}`.replace(/\/+$/, ''), locale: page.language.replace('-', '_') };
  const home = aliasHref(page.prefix, '');
  const recipe = recipeJson(doc, page);
  return (
    <html lang={page.language}>
      <head>
        {/* ezformtoken's head marks of a signed-in user's page (csrf-param, csrf-token) */}
        {page.account?.formToken && <meta name="csrf-param" content={page.account.formTokenField} />}
        {page.account?.formToken && <meta name="csrf-token" id={`${page.account.formTokenField}_js`} title={page.account.formToken} content={page.account.formToken} />}
        <meta charSet="utf-8" />
        <title>{doc.title}</title>
        <meta name="generator" content="Exponential powered by 7x" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=2" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="description" content={doc.description} />
        {/* media's page head: the site description for every page, the page's own address as requested */}
        <meta property="og:site_name" content={page.siteName} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={share.title} />
        <meta property="og:description" content={doc.siteDescription} />
        <meta property="og:url" content={share.url} />
        <meta property="og:locale" content={share.locale} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={share.title} />
        <meta name="twitter:description" content={doc.siteDescription} />
        <link rel="license" href={LICENSE} />
        <link rel="schema.dcterms" href="http://purl.org/dc/terms/" />
        <meta name="dcterms.license" content={LICENSE} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson(doc, page, `${doc.siteUrl}${page.requestPath !== undefined ? `${page.prefix}/${page.requestPath}` : page.href}`.replace(/\/+$/, '')) }} />
        {recipe !== null && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: recipe }} />}
        <link rel="canonical" href={doc.canonical} />
        <link rel="home" href={home} title={`${page.siteName} front page`} />
        <link rel="index" href={home} />
        <link rel="search" href={aliasHref(page.prefix, 'content/search')} title={`Search ${page.siteName}`} />
        <link rel="icon" href={`${ICONS}/favicon-32x32.png`} sizes="32x32" />
        <link rel="icon" href={`${ICONS}/favicon-128x128.png`} sizes="128x128" />
        <link rel="icon" href={`${ICONS}/favicon-192x192.png`} sizes="192x192" />
        <link rel="shortcut icon" href={`${ICONS}/favicon-192x192.png`} sizes="192x192" />
        <link rel="apple-touch-icon" href={`${ICONS}/favicon-180x180.png`} sizes="180x180" />
        {doc.headScripts.map((src) => (
          <script key={src} src={src}></script>
        ))}
        {doc.stylesheets.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {/* media's head data blocks (pagelayout/head/script.tpl: exp-yt-config), as media writes them */}
        {(doc.headConfigs ?? []).map((c) => (
          <script key={c.id} type="application/json" id={c.id} dangerouslySetInnerHTML={{ __html: c.json }} />
        ))}
      </head>
      <body>
        <div className="skips">
          <a id="skip-to-main-content" href="#main" data-target-class="main-content-block" title="Skip to main content" tabIndex={0}>
            Skip to main content
          </a>
        </div>
        {page.module ? (
          <ModuleBody page={page} />
        ) : (
          <div id="page" role="main" data-path={JSON.stringify(page.node.pathArray.map(String))}>
            <Layout page={page} />
          </div>
        )}
        <CookieControl policyHref={page.cookiePolicyHref} />
        {/* the end of media's body (pagelayout/script_bottom.tpl): exp-sw-config and the service worker's script, the
            image swap script; right before the data block, where the browser reads them back (themeAssetsFromDom) */}
        {(doc.tailScripts ?? []).map((s) =>
          'src' in s ? <script key={s.src} src={s.src}></script> : <script key={s.id} type="application/json" id={s.id} dangerouslySetInnerHTML={{ __html: s.json }} />,
        )}
        {/* the page's data; the head's files and data and the edit form's inside are not named a second time here
            (client.tsx reads them from the document) */}
        <script type="application/json" id="exp-react-data" dangerouslySetInnerHTML={{ __html: jsonForScript({ doc: docWithoutAssets(doc), page: page.editForm ? { ...page, editForm: { ...page.editForm, wrapperHtml: '' } } : page }) }} />
        {doc.clientScript && <script type="module" src={doc.clientScript}></script>}
      </body>
    </html>
  );
}

/** media's pagelayout around a module's page (no layout): the header, the page, the footer inside #page. */
function ModuleBody({ page }: { page: PageData }): ReactElement {
  const kernelHtml = page.module?.shopStep && page.module.shopStep.order === null ? (page.module.shopStep.html ?? '') : null;
  return (
    <>
      <Header page={page} />
      <div id="page" role="main">
        {kernelHtml !== null ? (
          // a checkout page the kernel drew itself (a workflow's page, check out again, a cancelled checkout; '' for
          // an empty one): its content as the PHP view puts it into the page
          <div id="main" className="main-content-block" dangerouslySetInnerHTML={{ __html: kernelHtml }} />
        ) : (
        <div id="main" className="main-content-block">
          {page.module?.kind === 'userregister' && page.module.shopAccount && <UserRegister page={page} form={page.module.shopAccount} />}
          {page.module?.kind === 'confirmorder' && page.module.shopStep?.order && <ConfirmOrder page={page} order={page.module.shopStep.order} />}
          {page.module?.kind === 'orderview' && page.module.shopStep?.order && <OrderView order={page.module.shopStep.order} />}
          {page.module?.kind === 'forgotpassword' && <ForgotPassword page={page} />}
          {page.module?.kind === 'error' && page.module.error && <ErrorPage page={page} error={page.module.error} />}
          {page.module?.kind === 'basket' && <Basket page={page} />}
          {page.module?.kind === 'wishlist' && <Wishlist page={page} />}
          {page.module?.sitemap && <Sitemap page={page} map={page.module.sitemap} />}
          {page.module?.tagCloud && <TagCloud cloud={page.module.tagCloud} />}
          {page.module?.kind === 'login' && page.login && <Login page={page} form={page.login} />}
          {page.module?.kind === 'profile' && page.profile && <Profile page={page} profile={page.profile} />}
          {page.module?.kind === 'register' && page.register && <Register page={page} form={page.register} />}
          {page.module?.kind === 'search' && <Search page={page} />}
          {page.module?.kind === 'edit' && page.editForm && <EditForm form={page.editForm} />}
        </div>
        )}
        <Footer page={page} />
      </div>
    </>
  );
}
