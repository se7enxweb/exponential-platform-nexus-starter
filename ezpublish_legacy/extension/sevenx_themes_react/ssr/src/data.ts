/** Loads the data of a page from the Exponential API contract (GraphQL through @exponentialcms/client). */

import { apiKey, createClient, ExponentialGraphQLError, type ExponentialClient, type FetchLike } from '@exponentialcms/client';
import { fetchLayout, type LayoutBlock } from '@exponentialcms/layouts';
import { getSiteConfig } from './siteconfig.js';
import { PHP_MODULES } from './lib.js';
import { adminHref, aliasHref, firstWithText, metaIntroQueries, fullPageTags, hasText, siteRootUrl, stripTags, tocAnchors, topicPaths, blockLink, blockTotals, linkHref, linkReference, classSlug, formatDate, layoutDeclineReason, optionalField, isSchemaMismatch, blockItemView, itemExtraNeed, type ItemExtraNeed, localizeHtml, siteHref, stripOrigin, videoType, withBlockTotals, type ServiceConfig, type ModuleKind, type ModuleRoute, type NodeViewRoute, basketViewName, basketView, wishlistView, checkoutAnswer, type CheckoutForms, type ApiBasket, type ApiWishlist, type BasketView, type WishlistView, kernelErrorPage, withoutRoutingTags, type SiteError, formTokenHeader, getsEditorSidebar, sidebarMarkup, type EditFormAddress } from './lib.js';
import { FULL_VIEWS } from './content/full.js';
import { resolveVideoThumbs, videoThumb, youtubeId } from './videothumb.js';
import { resolveShowcase, ShowcaseDeclined } from './showcase-data.js';
import { EDIT_FORM_FIELDS, type ApiForm } from './module/editform/api.js';
import { ownRequestSignature } from './selfsign.js';
import { persistedFetch } from './persisted.js';
import { loadTour, TOUR_REMOTE_ID } from './tourdata.js';
import { loadComponents } from './explayouts/component-data.js';
import type { ShopAccountForm, ShopStepView, AccountChrome, BlockData, FullData, ImageData, Item, ItemExtra, LoginForm, MenuItem, PageData, Person, ProfileData, RegisterForm, SitemapData, TagCloudData, ZoneData, ContactFormData, FormInput } from './types.js';

type Raw = Record<string, unknown>;

/** The fields of a collection item that media's item views read (overlay, listitem, standard, line, mini). */
const IMAGE = (alias: string, name: string) =>
  `${name}: url(alias: "${alias}") ${name}W: width(alias: "${alias}") ${name}H: height(alias: "${alias}")`;
const IMAGE_FIELDS = `alt ${IMAGE('i480', 'u480')} ${IMAGE('i400', 'u400')} ${IMAGE('i320', 'u320')} ${IMAGE('i160', 'u160')}`;
export const ITEM_SELECTION = [
  'classIdentifier name urlAlias location { id }',
  `... on ng_article { authors { name urlAlias } image { ${IMAGE_FIELDS} } teaser_image { ${IMAGE_FIELDS} } teaser_intro { html } full_intro { html } }`,
  `... on ng_blog_post { authors { name urlAlias } publish_date image { ${IMAGE_FIELDS} } teaser_image { ${IMAGE_FIELDS} } }`,
  `... on ng_news { authors { name urlAlias } publish_date image { ${IMAGE_FIELDS} } teaser_image { ${IMAGE_FIELDS} } }`,
  `... on ng_recipe { authors { name urlAlias } preparation_time serving_calories teaser_intro { html } full_intro { html } image { ${IMAGE_FIELDS} } teaser_image { ${IMAGE_FIELDS} } }`,
  // views/{overlay,standard}/ng_video.tpl: the poster's i480 when the video is not a YouTube one, the main topic
  '... on ng_video { video_type video_identifier poster { u480: url(alias: "i480") } main_topic { keyword } }',
  // line/ng_gallery.tpl: the intro, and the first image child's i320 as the picture
  '... on ng_gallery { teaser_intro { html } location { children(classes: ["image"], limit: 1) { edges { node { ... on image { image { u320: url(alias: "i320") u480: url(alias: "i480") } } } } } } }',
  `... on ng_banner { link { url } image { ${IMAGE_FIELDS} } }`,
  '... on ng_htmlbox { html_code }',
  // standard/image.tpl: the image's i480
  `... on image { image { ${IMAGE_FIELDS} } }`,
].join(' ');

/** Children per page of a category, as media's ng_query('subtree') pages them. */
export const CATEGORY_PAGE_SIZE = 12;

/** What every page around its content shows: the social links of the site info, the footer links, the menus' nodes. */
function chromeFields(menuIds: number[]): string {
  const menu = menuIds.map((id) => `m${id}: node(id: ${Math.trunc(id)}) { id name urlAlias }`).join(' ');
  return `siteInfo: content(remoteId: $siteInfo) { ... on ng_site_info { facebook { url } twitter { url } instagram { url } linkedin { url } } }
  footerLinks: content(remoteId: $footerLinks) { mainLocation { children(classes: ["ng_menu_item"], limit: 50) { edges { node { name location { id } ... on ng_menu_item { item_url { url } target_blank } } } } } }
  ${menu}`;
}

/** A page of a module (no content node): only what is around it. */
function chromeQuery(menuIds: number[]): string {
  return `query ReactMediaChrome($siteInfo: String!, $footerLinks: String!) {
  ${chromeFields(menuIds)}
}`;
}

/**
 * The page of an address (what is around it comes from loadChrome); `resolve`: also how the site answers the address
 * (view.resolve), so an address with no content already carries its error page and the 404 needs no second question.
 */
export function pageQuery(resolve = true): string {
  return `query ReactMediaPage($alias: String!${resolve ? ', $path: String!' : ''}) {
  ${resolve ? `${RESOLVE_FIELD}: viewResolve(path: $path) { kind status kernelError }
  ` : ''}node(urlAlias: $alias) { id name classIdentifier remoteId published location { id pathString }
    ... on ng_news { title publish_date main_topic { keyword url } tags { keyword url } authors { name urlAlias } image { alt url(alias: "i1320") } teaser_image { alt url(alias: "i1320") } full_intro { html } body { html } }
    ... on ng_gallery { title main_topic { keyword url } tags { keyword url } full_intro: teaser_intro { html } body: description { html } }
    ... on ng_video { body: description { html } video_type video_identifier }
    ... on ng_article { title main_topic { keyword url } tags { keyword url } authors { name urlAlias } image { alt url(alias: "i1320") } full_intro { html } body { html } }
    ... on ng_blog_post { title publish_date main_topic { keyword url } tags { keyword url } authors { name urlAlias } image { alt url(alias: "i1320") } full_intro { html } body { html } }
    ... on ng_category { title full_intro { html } body { html } show_children view_type grid_columns }
    ... on ng_topic { topicIntro: full_intro { html } }
    ... on ng_recipe { title main_topic { keyword url } tags { keyword url } authors { name urlAlias } image { alt url(alias: "i1320") } full_intro { html } body { html } serving_calories serving_fat serving_carbohydrates serving_protein preparation_time } }
}`;
}

/**
 * A rate-limited or failed question is asked again twice, after a short pause (the server's Retry-After when it gives
 * one, up to 3 s): a page with many questions (the showcase asks about thirty) otherwise lost one now and then and went
 * to PHP. A longer wait is not waited for: the question fails and PHP answers that request.
 */
export const API_RETRY = { attempts: 3, baseDelayMs: 300, maxDelayMs: 3000 };

/** The API client; `fetch` puts the cache of API answers (apicache.ts) in front of the API. */
export function makeClient(config: ServiceConfig, fetch?: FetchLike): ExponentialClient {
  return createClient({ url: config.apiUrl, siteaccess: config.siteaccess, timeoutMs: config.timeoutMs, retry: API_RETRY, ...(config.apiKey ? { auth: apiKey(config.apiKey) } : {}), fetch: signedFetch(persistedFetch(fetch ?? ((i, n) => globalThis.fetch(i, n)))) });
}

/**
 * Every server-side call of the service carries the request shield's own-request signature, so the shield's pace
 * limit and browser check, which are for visitors, never stand between the SSR and its own installation's API.
 */
export function signedFetch(inner: FetchLike): FetchLike {
  return (input, init) => {
    const sig = ownRequestSignature(input, init?.method ?? 'GET');
    if (!sig) return inner(input, init);
    const headers = new Headers(init?.headers);
    headers.set('X-Exp-Self', sig);
    return inner(input, { ...init, headers });
  };
}

function str(v: unknown): string | null {
  return typeof v === 'string' && v !== '' ? v : null;
}
function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
function html(v: unknown, config: ServiceConfig): string | null {
  const h = str(v);
  return h === null ? null : localizeHtml(tocAnchors(h), config.siteUrl, config.prefix, getSiteConfig().siteaccesses ?? []);
}

function obj(v: unknown): Raw | null {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null;
}

function image(raw: unknown, origin: string, alias: '480' | '160' | '320', alt: string): ImageData | null {
  const img = obj(raw);
  const src = img ? str(img[`u${alias}`]) : null;
  if (!img || !src) return null;
  const rel = (u: unknown) => (typeof u === 'string' ? stripOrigin(u, origin) : '');
  const parts = (['320', '400', '480'] as const).filter((w) => str(img[`u${w}`])).map((w) => `${rel(img[`u${w}`])} ${w}w`);
  return {
    src: rel(src),
    // media's item views write the content's name (item_image.tpl), not the image's own alternative text
    alt,
    width: num(img[`u${alias}W`]),
    height: num(img[`u${alias}H`]),
    srcset: parts.length === 3 ? parts.join(', ') : '',
  };
}

/** {line,standard}/ng_gallery.tpl: the first image child's i320 (line) or i480 (standard), with an empty alt, no sizes. */
function galleryImage(raw: Raw, origin: string, alias: 'u320' | 'u480' = 'u320'): ImageData | null {
  const edges = obj(obj(raw['location'])?.['children'])?.['edges'];
  const first = Array.isArray(edges) ? obj(obj(obj(edges[0])?.['node'])?.['image']) : null;
  const src = first ? str(first[alias]) : null;
  return src ? { src: stripOrigin(src, origin), alt: '', width: null, height: null, srcset: '' } : null;
}

export function toItem(raw: Raw, config: ServiceConfig): Item {
  const origin = config.siteUrl;
  const name = str(raw['name']) ?? '';
  const authors = Array.isArray(raw['authors'])
    ? (raw['authors'] as unknown[]).map(obj).filter((a): a is Raw => a !== null).map((a) => ({ name: str(a['name']) ?? '', href: aliasHref(config.prefix, str(a['urlAlias']) ?? '') }))
    : [];
  const intro = obj(raw['teaser_intro']) ?? obj(raw['full_intro']);
  const link = obj(raw['link']);
  const videoId = str(raw['video_identifier']);
  return {
    contentId: num(raw['id']) ?? 0,
    locationId: num(obj(raw['location'])?.['id']) ?? 0,
    classIdentifier: str(raw['classIdentifier']) ?? '',
    name,
    href: aliasHref(config.prefix, str(raw['urlAlias']) ?? ''),
    authors,
    date: formatDate(str(raw['publish_date'])),
    // content/parts/item_image.tpl: the teaser image when there is one, else the image
    image: image(raw['teaser_image'], origin, '480', name) ?? image(raw['image'], origin, '480', name),
    imageMini: image(raw['teaser_image'], origin, '160', name) ?? image(raw['image'], origin, '160', name),
    imageLine: image(raw['teaser_image'], origin, '320', name) ?? image(raw['image'], origin, '320', name) ?? galleryImage(raw, origin),
    preparationTime: num(raw['preparation_time']),
    servingCalories: num(raw['serving_calories']),
    introHtml: intro ? html(intro['html'], config) : null,
    htmlCode: str(raw['html_code']),
    link: link ? str(link['url']) : null,
    galleryImage: raw['classIdentifier'] === 'ng_gallery' ? galleryImage(raw, origin, 'u480') : null,
    video: videoId ? { type: videoType(raw['video_type']), identifier: videoId, poster: str(obj(raw['poster'])?.['u480']) ? stripOrigin(str(obj(raw['poster'])?.['u480']) ?? '', origin) : null } : null,
    topic: Array.isArray(raw['main_topic']) ? (str(obj(raw['main_topic'][0])?.['keyword']) ?? null) : null,
  };
}

function toBlock(block: LayoutBlock, config: ServiceConfig, totals: Map<number, number>): BlockData {
  const parameters: Record<string, string> = {};
  for (const [k, v] of Object.entries(block.parameters)) parameters[k] = v ?? '';
  return {
    id: block.id,
    definition: block.definition,
    viewType: block.viewType ?? '',
    itemViewType: block.itemViewType ?? '',
    placeholder: block.placeholder,
    collectionType: block.collectionType,
    total: totals.get(block.id) ?? null,
    parameters,
    items: block.items.map((it) => toItem(it as unknown as Raw, config)),
    children: block.children.map((c) => toBlock(c, config, totals)),
  };
}

export class NotMine extends Error {}

/** The answer to the chrome's fields (chromeFields) and its cache tags, as a page query or the chrome query gives them. */
export interface PageChrome {
  data: Raw;
  cacheTags: string[];
}

/** An address media answers with one of its error pages (lib.ts kernelErrorPage), which react_media draws too. */
export class ErrorPage extends Error {
  /** `chrome`: what is around the page, already read for the page that found the error (loadChrome). */
  constructor(readonly error: SiteError, readonly chrome?: PageChrome) {
    super(`error page ${error.code}: ${error.details[0]?.[1] ?? ''}`);
  }
}

const VIEW_RESOLVE = 'query ReactMediaResolve($path: String!) { viewResolve(path: $path) { kind status kernelError } }';

/** The alias of view.resolve in the page query. */
const RESOLVE_FIELD = 'resolve';

/** An address the site answers with content, or not: an error page media draws (ErrorPage), else left to PHP (NotMine). */
function noContent(v: Raw | null, alias: string, chrome?: PageChrome): Error {
  const kind = str(v?.['kind']) ?? '';
  const page = kernelErrorPage(kind, num(v?.['kernelError']), alias, [...PHP_MODULES, ...(getSiteConfig().phpModules ?? [])]);
  return page ? new ErrorPage(page, chrome) : new NotMine(`no content at the address (${kind || 'unresolved'})`);
}

/** false once the API refused view.resolve in the page query (a kernel without it): asked on its own from then on. */
let pageQueryResolves = true;

/** For tests: ask view.resolve in the page query again. */
export function resetPageQueryResolves(): void {
  pageQueryResolves = true;
}

function failsOnResolve(e: unknown): boolean {
  if (!(e instanceof ExponentialGraphQLError)) return false;
  return e.message.includes('viewResolve') || e.errors.some((err) => Array.isArray(err.path) && err.path[0] === RESOLVE_FIELD);
}

/**
 * Why there is no content at the address, as the site answers it (view.resolve): an error page media draws
 * (ErrorPage), or anything else, left to PHP (NotMine): a redirect, a module, a location the reader may not read,
 * or an installation whose API does not tell (the view set off, or a kernel without kernelError).
 */
async function whyNoContent(client: ExponentialClient, alias: string, chrome?: PageChrome): Promise<Error> {
  try {
    const r = await client.execute<Raw>(VIEW_RESOLVE, { path: `/${alias}` });
    return noContent(obj(r.data?.['viewResolve']), alias, chrome);
  } catch {
    return new NotMine('no content at the address (view.resolve unavailable)');
  }
}

/** A page media answers with a redirect; the service sends the same redirect. */
export class Redirect extends Error {
  constructor(public readonly location: string) {
    super(`redirect to ${location}`);
  }
}

/**
 * Classes without a public full view: media redirects them to the home page of the siteaccess
 * (node/view/full/full_ng_person.tpl, redirect_to_site_root()).
 */
export const REDIRECT_TO_ROOT = new Set(['ng_person']);

/** ngsite_topic_path(): the ng_topic pages of the site with their topic keywords (lib.ts topicPaths reads them). */
const TOPICS_QUERY = (home: number) =>
  `query ReactMediaTopics { topics: node(id: ${Math.trunc(home)}) { children(classes: ["ng_topic"], limit: 50) { edges { node { urlAlias location { id } ... on ng_topic { topic { keyword } } } } } } }`;

/** Every block of a layout, containers' children included. */
function allBlocks(blocks: BlockData[]): BlockData[] {
  return blocks.flatMap((b) => [b, ...allBlocks(b.children)]);
}

/**
 * The links of button blocks and of title blocks with use_link as media writes them, into the parameter link:href: a
 * node a link names by reference (exp-remote-location://, ezlocation://) at its URL alias, read in one query.
 */
async function resolveBlockLinks(client: ExponentialClient, config: ServiceConfig, blocks: BlockData[]): Promise<void> {
  const buttons = blocks.filter((b) => b.definition === 'button' || (b.definition === 'title' && b.parameters['use_link'] === '1'));
  const refs = new Map<string, string>();
  for (const b of buttons) {
    const ref = linkReference(blockLink(b.parameters).value);
    if (!ref) continue;
    const key = 'remoteId' in ref ? `remoteId: ${JSON.stringify(ref.remoteId)}` : `id: ${Math.trunc(ref.nodeId)}`;
    if (!refs.has(key)) refs.set(key, `l${refs.size}`);
  }
  const aliases = new Map<string, string | null>();
  if (refs.size > 0) {
    const q = `{ ${[...refs].map(([key, name]) => `${name}: node(${key}) { urlAlias }`).join(' ')} }`;
    const data = (await client.execute<Raw>(q)).data ?? {};
    for (const [key, name] of refs) {
      const n = obj(data[name]);
      aliases.set(key, n && typeof n['urlAlias'] === 'string' ? n['urlAlias'] : null);
    }
  }
  for (const b of buttons) {
    const link = blockLink(b.parameters);
    const ref = linkReference(link.value);
    const key = ref ? ('remoteId' in ref ? `remoteId: ${JSON.stringify(ref.remoteId)}` : `id: ${Math.trunc(ref.nodeId)}`) : '';
    b.parameters['link:href'] = linkHref(link, config.prefix, ref ? (aliases.get(key) ?? null) : undefined);
  }
}

/**
 * Until when the layout query goes without LayoutBlock.totalCount: an API (or one node of a cluster) that refused the
 * field is asked again after TOTALS_RETRY_MS, so a kernel update reaches the pages without a restart.
 */
let totalsRefusedUntil = 0;
const TOTALS_RETRY_MS = 5 * 60_000;

/**
 * The client for fetchLayout, asking the layout query for each block's totalCount (paging) and keeping the totals by
 * block id; an API without the field gets the layout query as it is for a while (TOTALS_RETRY_MS).
 */
function totalsClient(client: ExponentialClient, totals: Map<number, number>): Pick<ExponentialClient, 'execute'> {
  return {
    execute: (async (query: string, variables?: Record<string, unknown>, options?: Record<string, unknown>) => {
      const asked = options?.['operationName'] === 'ExponentialLayout' && Date.now() >= totalsRefusedUntil ? withBlockTotals(query) : query;
      if (asked === query) return client.execute(query, variables, options);
      // twice: while a cluster is updated, the second request may reach a node that has the field
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const result = await client.execute(asked, variables, options);
          blockTotals(result.data, totals);
          return result;
        } catch (e) {
          if (!(e instanceof ExponentialGraphQLError) || !e.message.includes('totalCount')) throw e;
        }
      }
      totalsRefusedUntil = Date.now() + TOTALS_RETRY_MS;
      return client.execute(query, variables, options);
    }) as ExponentialClient['execute'],
  };
}

/**
 * Classes whose page is their layout alone (no full view of their own in the layout). A landing page whose layout the
 * API cannot answer as media shows it is declined by layoutDeclineReason().
 */
export const LAYOUT_PAGES = new Set(['ng_frontpage', 'ng_landing_page', 'ng_topic']);

/** A tag's address in the siteaccess (the API gives the main siteaccess's absolute address). */
function tagHref(url: unknown, config: ServiceConfig): string {
  const u = typeof url === 'string' ? url : '';
  const path = u.replace(/^https?:\/\/[^/]+/, '');
  return siteHref(config.prefix, path);
}

/** full_ng_gallery.tpl: the image children by priority, i1320, with their alternative text (a query of their own). */
const GALLERY_QUERY = `query ReactMediaGallery($alias: String!) { node(urlAlias: $alias) { location {
  children(classes: ["image"], limit: 50, sortField: PRIORITY, sortOrder: ASC) { edges { node { ... on image { image { alt url(alias: "i1320") } } } } } } } }`;

function galleryImages(node: Raw, config: ServiceConfig): FullData['gallery'] {
  const edges = obj(node['galleryImages'])?.['edges'];
  return (Array.isArray(edges) ? (edges as unknown[]) : []).flatMap((e) => {
    const img = obj(obj(obj(e)?.['node'])?.['image']);
    const url = img ? str(img['url']) : null;
    return img && url ? [{ src: siteHref(config.prefix, stripOrigin(url, config.siteUrl)), alt: str(img['alt']) ?? '' }] : [];
  });
}

function toFull(node: Raw, config: ServiceConfig, alias: string, topics: Map<string, string> = new Map(), privacyHref: string | null = null): FullData | null {
  const cls = str(node['classIdentifier']) ?? '';
  if (!FULL_VIEWS[cls]) return null;
  const tags = (v: unknown) => (Array.isArray(v) ? (v as unknown[]) : []).map(obj).filter((t): t is Raw => t !== null).map((t) => ({ name: str(t['keyword']) ?? '', href: tagHref(t['url'], config) }));
  const authors: Person[] = (Array.isArray(node['authors']) ? (node['authors'] as unknown[]) : []).map(obj).filter((a): a is Raw => a !== null).map((a) => ({ name: str(a['name']) ?? '', href: aliasHref(config.prefix, str(a['urlAlias']) ?? '') }));
  // full_ng_news.tpl falls back to the teaser image
  const img = [obj(node['image']), obj(node['teaser_image'])].find((i) => i !== null && str(i['url']) !== null) ?? null;
  const imgUrl = img ? str(img['url']) : null;
  return {
    classIdentifier: cls,
    classSlug: classSlug(cls),
    title: str(node['title']) ?? str(node['name']) ?? '',
    mainTopic: ((t) => (t ? { name: t.name, href: topics.get(t.name.trim()) ?? t.href } : null))(tags(node['main_topic'])[0]),
    authors,
    date: formatDate(str(node['publish_date']) ?? str(node['published'])),
    // media links the full image without the host but inside the siteaccess (ezurl on the signed address)
    image: imgUrl ? { src: siteHref(config.prefix, stripOrigin(imgUrl, config.siteUrl)), alt: str(img?.['alt']) ?? '' } : null,
    introHtml: html(obj(node['full_intro'])?.['html'], config),
    bodyHtml: html(obj(node['body'])?.['html'], config),
    // content/parts/tags.tpl: content_tags($content, '-main_topic'), the tags field alone in its editor order
    tags: fullPageTags(tags(node['tags'])),
    shareUrl: `${config.siteUrl}${aliasHref(config.prefix, alias)}`,
    recipe: cls === 'ng_recipe'
      ? { calories: num(node['serving_calories']), fat: num(node['serving_fat']), carbs: num(node['serving_carbohydrates']), protein: num(node['serving_protein']), preparationTime: num(node['preparation_time']) }
      : null,
    gallery: cls === 'ng_gallery' ? galleryImages(node, config) : [],
    video: cls === 'ng_video' ? fullVideo(node) : null,
    privacyHref,
    ...categoryChildren(node, config),
  };
}

/** full_ng_video.tpl: a YouTube id gets media's consent player (an id that is not one gets an empty player). */
function fullVideo(node: Raw): FullData['video'] {
  const types = Array.isArray(node['video_type']) ? (node['video_type'] as unknown[]).map((t) => String(t).toLowerCase()) : [];
  if (types.some((t) => t.includes('vimeo') || t.includes('dailymotion') || t.includes('upload'))) return null;
  const id = youtubeId(str(node['video_identifier']) ?? '');
  // the thumbnail is filled in by loadPage (videoThumb, hqdefault)
  return id ? { id, thumb: '' } : null;
}

/** The fields a category's children show (standard and listitem views), lean for the API's complexity limit. */
const LEAN_IMAGE = `alt ${IMAGE('i480', 'u480')} u400: url(alias: "i400") u320: url(alias: "i320")`;
const CHILD_SELECTION = [
  'classIdentifier name urlAlias location { id }',
  `... on ng_article { authors { name urlAlias } teaser_image { ${LEAN_IMAGE} } image { ${LEAN_IMAGE} } teaser_intro { html } }`,
  `... on ng_blog_post { authors { name urlAlias } publish_date teaser_image { ${LEAN_IMAGE} } image { ${LEAN_IMAGE} } }`,
  // content/parts/item_image.tpl: the teaser image first, else the image
  `... on ng_recipe { authors { name urlAlias } preparation_time serving_calories teaser_intro { html } teaser_image { ${LEAN_IMAGE} } image { ${LEAN_IMAGE} } }`,
].join(' ');
// media's full_ng_category.tpl lists them newest first (sort_by published, descending), whatever the category's own sorting
const CHILDREN_QUERY = `query ReactMediaChildren($alias: String!) { node(urlAlias: $alias) {
  children(limit: ${CATEGORY_PAGE_SIZE}, sortField: PUBLISHED, sortOrder: DESC) { totalCount edges { node { id ${CHILD_SELECTION} } } } } }`;

function categoryChildren(node: Raw, config: ServiceConfig): Pick<FullData, 'children' | 'childrenTotal' | 'pageSize' | 'childView' | 'columns'> {
  const conn = node['show_children'] === true ? obj(node['children']) : null;
  const edges = conn && Array.isArray(conn['edges']) ? (conn['edges'] as unknown[]) : [];
  const first = (v: unknown, d: string) => (Array.isArray(v) && typeof v[0] === 'string' && v[0] !== '' ? (v[0] as string) : d);
  return {
    children: edges.map((e) => obj(obj(e)?.['node'])).filter((n): n is Raw => n !== null).map((n) => toItem(n, config)),
    childrenTotal: num(conn?.['totalCount']) ?? 0,
    pageSize: CATEGORY_PAGE_SIZE,
    childView: first(node['view_type'], 'standard_with_intro'),
    columns: first(node['grid_columns'], '3'),
  };
}

/** ng_contact_form: what its full view and payload form print (the fields' ids come from Content.formFields). */
const CONTACT_FORM_QUERY = `query ReactMediaContactForm($alias: String!) { node(urlAlias: $alias) { id location { id }
  ... on ng_contact_form { title full_intro { xml } body { xml } honeypot_field_name honeypot_field_label gdpr_consent_label { xml } newsletter_1_label { xml } }
  formFields(all: true) { identifier attributeId name datatype required collector rows value checked } } }`;

const SENDERS = ['sender_first_name', 'sender_last_name', 'sender_email', 'sender_message'];

/** The stored text of a rich text field without its tags, as media prints it; null when the field is empty. */
function richText(v: unknown): string | null {
  const xml = str(obj(v)?.['xml']);
  return xml === null ? null : stripTags(xml);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export function toContactForm(node: Raw | null, config: ServiceConfig, alias: string): ContactFormData | null {
  if (!node) return null;
  const fields = new Map<string, FormInput & { collector: boolean }>();
  for (const raw of Array.isArray(node['formFields']) ? (node['formFields'] as unknown[]) : []) {
    const f = obj(raw);
    const identifier = f ? str(f['identifier']) : null;
    if (!f || !identifier) continue;
    fields.set(identifier, {
      identifier,
      attributeId: num(f['attributeId']) ?? 0,
      name: typeof f['name'] === 'string' ? f['name'] : '',
      datatype: str(f['datatype']) ?? '',
      required: f['required'] === true,
      collector: f['collector'] === true,
      rows: num(f['rows']),
      value: typeof f['value'] === 'string' ? f['value'] : '',
      checked: f['checked'] === true,
    });
  }
  if (fields.size === 0) return null;
  // the payload template: a consent box when its field collects; its label text, else the field's name
  const consent = (identifier: string, labelField: string, link: boolean) => {
    const input = fields.get(identifier);
    if (!input?.collector) return null;
    const text = richText(node[labelField]);
    let labelHtml = text !== null && text.trim() !== '' ? text : escapeHtml(input.name);
    if (link && text !== null && text.trim() !== '') labelHtml = labelHtml.replace(/Privacy Policy/gi, '<a href="/Privacy-Policy">Privacy Policy</a>');
    return { input, labelHtml };
  };
  const honeypotName = str(node['honeypot_field_name']);
  const honeypotField = fields.get('honeypot_field_name');
  const referer = fields.get('referer');
  const loc = obj(node['location']);
  return {
    title: str(node['title']),
    action: aliasHref(config.prefix, 'content/action'),
    nodeId: num(loc?.['id']) ?? 0,
    objectId: num(node['id']) ?? 0,
    introText: richText(node['full_intro']),
    bodyText: richText(node['body']),
    senders: SENDERS.map((id) => fields.get(id)).filter((f): f is FormInput & { collector: boolean } => f !== undefined),
    honeypot: honeypotName && honeypotField && typeof node['honeypot_field_label'] === 'string'
      ? { name: honeypotName, label: node['honeypot_field_label'], attributeId: honeypotField.attributeId }
      : null,
    gdpr: consent('gdpr_consent', 'gdpr_consent_label', true),
    newsletter: consent('newsletter_1_consent', 'newsletter_1_label', false),
    // `{$node.url|ezurl}` keeps its quotes, and |wash leaves them in the value
    referer: referer?.collector ? { attributeId: referer.attributeId, value: `"${aliasHref(config.prefix, alias)}"` } : null,
  };
}

/** The breadcrumb from the site root (home) to the page: one small query for the ancestors' names and aliases. */
async function loadBreadcrumb(client: ExponentialClient, config: ServiceConfig, pathArray: number[], node: Raw): Promise<Person[]> {
  const siteConfig = getSiteConfig();
  const root = pathArray.indexOf(siteConfig.homeNodeId);
  if (root < 0 || root >= pathArray.length - 1) return [];
  const ids = pathArray.slice(root, -1);
  const q = `{ ${ids.map((id) => `a${Math.trunc(id)}: node(id: ${Math.trunc(id)}) { name urlAlias }`).join(' ')} }`;
  const data = (await client.execute<Raw>(q)).data ?? {};
  const crumbs: Person[] = ids.map((id, i) => {
    const n = obj(data[`a${id}`]) ?? {};
    return { name: str(n['name']) ?? '', href: i === 0 ? aliasHref(config.prefix, '') : aliasHref(config.prefix, str(n['urlAlias']) ?? '') };
  });
  crumbs.push({ name: str(node['name']) ?? '', href: '' });
  return crumbs;
}

type Chrome = Pick<PageData, 'mainMenu' | 'footerMenu' | 'footerLinks' | 'social' | 'cookiePolicyHref' | 'footerNotice' | 'basketViewName'>;

/** The menus, the footer links and the social links from the answer of chromeFields(). */
function buildChrome(data: Raw, config: ServiceConfig, menuIds: number[], pathArray: number[], contentId: number): Chrome {
  const siteConfig = getSiteConfig();
  const menuNodes = new Map<number, Raw>();
  for (const id of menuIds) {
    const o = obj(data[`m${id}`]);
    if (o) menuNodes.set(id, o);
  }
  const menu = (entries: { nodeId: number; displayId: number }[]): MenuItem[] =>
    entries.flatMap((e) => {
      const n = menuNodes.get(e.nodeId);
      if (!n) return [];
      return [{ id: e.displayId, name: str(n['name']) ?? '', href: aliasHref(config.prefix, str(n['urlAlias']) ?? ''), active: pathArray.includes(e.nodeId) }];
    });
  const siteInfo = obj(data['siteInfo']) ?? {};
  const edges = obj(obj(obj(data['footerLinks'])?.['mainLocation'])?.['children'])?.['edges'];
  const homeId = siteConfig.homeNodeId;
  const footerLinks: MenuItem[] = (Array.isArray(edges) ? (edges as unknown[]) : []).flatMap((e) => {
    const n = obj(obj(e)?.['node']);
    if (!n) return [];
    let url = (str(obj(n['item_url'])?.['url']) ?? '').trim();
    if (url === '') return [];
    if (url === '/content/edit') url = contentId ? `/content/edit/${contentId}` : '/user/login';
    else if (url === '/content/view/sitemap' || url === '/content/view/tagcloud') url = `${url}/${homeId}`;
    return [{ id: num(obj(n['location'])?.['id']) ?? 0, name: str(n['name']) ?? '', href: url.startsWith('http') ? url : siteHref(config.prefix, url), active: false }];
  });
  return {
    mainMenu: menu(siteConfig.mainMenu),
    footerMenu: menu(siteConfig.footerMenu),
    footerLinks,
    social: { facebook: str(obj(siteInfo['facebook'])?.['url']), twitter: str(obj(siteInfo['twitter'])?.['url']), instagram: str(obj(siteInfo['instagram'])?.['url']), linkedin: str(obj(siteInfo['linkedin'])?.['url']) },
    // media links the cookie policy with ezroot (no siteaccess prefix)
    cookiePolicyHref: '/cookie-policy#cookie-settings',
    footerNotice: siteConfig.footerNotice ?? 'This demo site is built on Exponential 6.0.15+ and Exponential Layouts.',
    basketViewName: basketViewName(siteConfig.basketViewName),
  };
}

/** A page of a module that react_media draws itself (MODULE_PAGES): the page around it, from the API; the form is static. */
export async function loadModulePage(client: ExponentialClient, config: ServiceConfig, alias: string, route: ModuleRoute, chrome?: PageChrome): Promise<{ page: PageData; cacheTags: string[] }> {
  const siteConfig = getSiteConfig();
  const menuIds = [...siteConfig.mainMenu, ...siteConfig.footerMenu].map((m) => m.nodeId);
  // an error page found by the page query: the chrome already read for it; else the kept chrome (loadChrome)
  const base = chrome ?? (await loadChrome(client, menuIds, siteConfig.siteInfoRemoteId, siteConfig.footerLinksRemoteId));
  const data = base.data ?? {};
  return {
    page: {
      prefix: config.prefix,
      href: aliasHref(config.prefix, alias),
      siteName: siteConfig.siteName,
      language: siteConfig.language,
      // no node: the user menu's sitemap and tag cloud start at the site root, as media's pagelayout does
      node: { locationId: siteConfig.homeNodeId, contentId: 0, name: route.title, classIdentifier: '', pathArray: [] },
      layoutType: '',
      breadcrumb: [],
      descriptionHtml: null,
      full: null,
      zones: [],
      ...buildChrome(data, config, menuIds, [], 0),
      module: { kind: route.kind, title: route.title, ...(route.error ? { error: route.error } : {}) },
    },
    cacheTags: [...new Set(base.cacheTags)],
  };
}

/** node/view/sitemap.tpl: page_limit sections, section_limit pages of each (media's fetches, in each node's own sorting). */
const SITEMAP_PAGE_LIMIT = 12;
const SITEMAP_SECTION_LIMIT = 8;
/** node/view/tagcloud.tpl: eztagscloud( hash( 'parent_node_id', ..., 'sort_by', array( 'keyword', true() ), 'limit', 200 ) ) */
const TAG_CLOUD_LIMIT = 200;

function nodeViewQuery(menuIds: number[]): string {
  return `query ReactMediaNodeView($id: Int!, $siteInfo: String!, $footerLinks: String!) {
  view: node(id: $id) { id name classIdentifier urlAlias location { id parentId pathString } }
  ${chromeFields(menuIds)}
}`;
}

/**
 * The meta description's source of a node's own page, as meta.tpl picks it: the first of teaser_intro, intro and
 * description that the node's class has and that holds text. Each field is asked on its own, because a question naming
 * a field the class lacks (or one that is not rich text) fails whole; such a field counts as empty.
 */
async function metaIntro(client: ExponentialClient, config: ServiceConfig, id: number, cls: string): Promise<string | null> {
  const queries = metaIntroQueries(cls);
  // a field the class lacks counts as empty; any other failure (rate limited, a node down) is no answer: thrown
  const answers = await Promise.all(queries.map((query) =>
    optionalField(client.execute<Raw>(query, { id }).then((r) => html(obj(obj(r.data?.['node'])?.['field'])?.['html'], config)), null)));
  return firstWithText(answers);
}

/** The sections and their first pages: a query of its own (with the page around it, over the API's complexity limit). */
const SITEMAP_QUERY = `query ReactMediaSitemap($id: Int!) { view: node(id: $id) {
  children(limit: ${SITEMAP_PAGE_LIMIT}) { totalCount edges { node { name urlAlias location { id } children(limit: ${SITEMAP_SECTION_LIMIT}) { totalCount edges { node { name urlAlias } } } } } } } }`;

const TAG_CLOUD_QUERY = `query ReactMediaTagCloud($id: Int!) { cloud: tagCloud(locationId: $id, sortBy: KEYWORD, limit: ${TAG_CLOUD_LIMIT}) { count fontSize tag { keyword url } } }`;

function edgeNodes(conn: unknown): Raw[] {
  const edges = obj(conn)?.['edges'];
  return (Array.isArray(edges) ? (edges as unknown[]) : []).map((e) => obj(obj(e)?.['node'])).filter((n): n is Raw => n !== null);
}

function toSitemap(node: Raw, config: ServiceConfig, nodeId: number, parentNodeId: number): SitemapData {
  return {
    nodeId,
    name: str(node['name']) ?? '',
    parentNodeId,
    sections: edgeNodes(node['children']).map((s) => ({
      nodeId: num(obj(s['location'])?.['id']) ?? 0,
      name: str(s['name']) ?? '',
      href: aliasHref(config.prefix, str(s['urlAlias']) ?? ''),
      pages: edgeNodes(s['children']).map((p) => ({ name: str(p['name']) ?? '', href: aliasHref(config.prefix, str(p['urlAlias']) ?? '') })),
      pageTotal: num(obj(s['children'])?.['totalCount']) ?? 0,
    })),
    sectionTotal: num(obj(node['children'])?.['totalCount']) ?? 0,
    pageLimit: SITEMAP_PAGE_LIMIT,
    sectionLimit: SITEMAP_SECTION_LIMIT,
  };
}

/** The tag cloud from the API (tagCloud of the eztags schema extension); an API without it leaves the page to PHP. */
async function loadTagCloud(client: ExponentialClient, config: ServiceConfig, nodeId: number, name: string): Promise<{ cloud: TagCloudData; cacheTags: string[] }> {
  let answer;
  try {
    answer = await client.execute<Raw>(TAG_CLOUD_QUERY, { id: nodeId });
  } catch (e) {
    if (e instanceof ExponentialGraphQLError && e.message.includes('tagCloud')) throw new NotMine('the API has no tagCloud');
    throw e;
  }
  const items = Array.isArray(answer.data?.['cloud']) ? (answer.data['cloud'] as unknown[]) : [];
  const tags = items.map(obj).filter((t): t is Raw => t !== null).map((t) => {
    const tag = obj(t['tag']) ?? {};
    return { keyword: str(tag['keyword']) ?? '', href: tagHref(tag['url'], config), count: num(t['count']) ?? 0, fontSize: num(t['fontSize']) ?? 100 };
  });
  // media then tries the keywords of ezkeyword fields (eztagcloud()), which the API does not list: PHP draws that page
  if (tags.length === 0) throw new NotMine('no tags under the node');
  return { cloud: { nodeId, name, tags }, cacheTags: answer.cacheTags };
}

/**
 * content/view/sitemap/<node> and content/view/tagcloud/<node>: media's node views without a layout, inside the
 * pagelayout of that node (its menus, its edit link, its title and canonical address).
 */
export async function loadNodeViewPage(client: ExponentialClient, config: ServiceConfig, alias: string, route: NodeViewRoute): Promise<{ page: PageData; cacheTags: string[]; nodeAlias: string }> {
  const siteConfig = getSiteConfig();
  const held = siteConfig.holdAliases?.[alias];
  if (held !== undefined) throw new NotMine(`held back: ${held}`);
  const menuIds = [...new Set([...siteConfig.mainMenu, ...siteConfig.footerMenu].map((m) => m.nodeId))];
  const sitemapPromise = route.view === 'sitemap' ? client.execute<Raw>(SITEMAP_QUERY, { id: route.nodeId }) : null;
  sitemapPromise?.catch(() => undefined);
  const base = await client.execute<Raw>(nodeViewQuery(menuIds), { id: route.nodeId, siteInfo: siteConfig.siteInfoRemoteId, footerLinks: siteConfig.footerLinksRemoteId });
  const data = base.data ?? {};
  const node = obj(data['view']);
  if (!node) throw new NotMine('no content at the node');
  const loc = obj(node['location']);
  const pathArray = (str(loc?.['pathString']) ?? '').split('/').filter((s) => s !== '').map(Number);
  const contentId = num(node['id']) ?? 0;
  const name = str(node['name']) ?? '';
  const nodeAlias = str(node['urlAlias']) ?? '';
  // the head of the node's own page: its meta description (meta.tpl), not the site's
  const metaIntroPromise = metaIntro(client, config, route.nodeId, str(node['classIdentifier']) ?? '');
  const cacheTags = [...base.cacheTags];
  let module: NonNullable<PageData['module']>;
  if (sitemapPromise) {
    const sections = await sitemapPromise;
    cacheTags.push(...sections.cacheTags);
    const listed = { ...node, children: obj(sections.data?.['view'])?.['children'] };
    module = { kind: 'sitemap', title: name, sitemap: toSitemap(listed, config, route.nodeId, num(loc?.['parentId']) ?? 0) };
  } else {
    const { cloud, cacheTags: cloudTags } = await loadTagCloud(client, config, route.nodeId, name);
    cacheTags.push(...cloudTags);
    module = { kind: 'tagcloud', title: name, tagCloud: cloud };
  }
  return {
    page: {
      prefix: config.prefix,
      href: aliasHref(config.prefix, alias),
      nodeHref: aliasHref(config.prefix, nodeAlias),
      siteName: siteConfig.siteName,
      language: siteConfig.language,
      node: { locationId: route.nodeId, contentId, name, classIdentifier: '', pathArray },
      layoutType: '',
      breadcrumb: [],
      descriptionHtml: null,
      metaIntroHtml: await metaIntroPromise,
      full: null,
      zones: [],
      ...buildChrome(data, config, menuIds, pathArray, contentId),
      module,
    },
    cacheTags: [...new Set(cacheTags)],
    nodeAlias,
  };
}

/** The whole page: the node, its layout (header and footer come from the shared layout's linked zones), menus. */
/**
 * layout.tpl's hidden description: the page's teaser_intro, asked on its own for the page's class, because not every
 * installation's class has that field (a query naming a missing field fails whole); a class without it has none.
 */
const PAGE_EXTRAS_FIELDS = ['teaser_intro { html } sponsored_content_disclosure', 'teaser_intro { html }'];
/** Which of PAGE_EXTRAS_FIELDS each class answered, kept ten minutes (a class that gains a field is asked again). */
const extrasFieldsOf = new Map<string, { fields: string; at: number }>();
const EXTRAS_FIELDS_MS = 10 * 60_000;

async function pageExtras(client: ExponentialClient, config: ServiceConfig, alias: string, cls: string): Promise<{ intro: string | null; sponsored: string | null }> {
  const none = { intro: null, sponsored: null };
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(cls)) return none;
  // content/parts/main_topic.tpl: a sponsored article shows its disclosure instead of the main topic; not every class
  // has that field (nor teaser_intro), so the fuller question falls back to the smaller one
  // the question a class answered last time is asked first (a class without the disclosure: one question, not two)
  const kept = extrasFieldsOf.get(cls);
  const known = kept && Date.now() - kept.at < EXTRAS_FIELDS_MS ? kept.fields : undefined;
  for (const fields of known !== undefined ? [known, ...PAGE_EXTRAS_FIELDS.filter((f) => f !== known)] : PAGE_EXTRAS_FIELDS) {
    // a class without these fields: the next, smaller question; any other failure is thrown (no page without its parts)
    const r = await optionalField(client.execute<Raw>(`query ReactMediaPageExtras($alias: String!) { node(urlAlias: $alias) { ... on ${cls} { ${fields} } } }`, { alias }), null);
    // the class changed since (a field removed): the other questions follow
    if (r === null) continue;
    if (fields !== known) extrasFieldsOf.set(cls, { fields, at: Date.now() });
    const n = obj(r.data?.['node']);
    const sponsored = (str(n?.['sponsored_content_disclosure']) ?? '').trim();
    return { intro: html(obj(n?.['teaser_intro'])?.['html'], config), sponsored: sponsored === '' ? null : sponsored };
  }
  return none;
}

/** How long the chrome of the pages (menus, site info, footer links) is used as it is before it is asked again. */
const CHROME_FRESH_MS = 60_000;
const chromeKept = new Map<string, { at: number; answer: PageChrome; tags: string[] }>();
const chromeAsked = new Map<string, Promise<PageChrome>>();

/**
 * The chrome every page shows around its content, asked on its own and kept in this process: fresh for a minute, then
 * still used while one question refreshes it, so no page waits for the chrome once it has been read (the API answers
 * it in 0.3-2.5 s, a large part of a page's first render). A purge of one of its tags drops it (forgetChrome).
 */
export async function loadChrome(client: ExponentialClient, menuIds: number[], siteInfo: string, footerLinks: string): Promise<PageChrome> {
  const ids = [...new Set(menuIds)];
  const key = JSON.stringify([ids, siteInfo, footerLinks]);
  const ask = (): Promise<PageChrome> => {
    let p = chromeAsked.get(key);
    if (!p) {
      p = client.execute<Raw>(chromeQuery(ids), { siteInfo, footerLinks }).then((r) => {
        const answer = { data: r.data ?? {}, cacheTags: [...r.cacheTags] };
        chromeKept.set(key, { at: Date.now(), answer, tags: answer.cacheTags });
        return answer;
      }).finally(() => chromeAsked.delete(key));
      chromeAsked.set(key, p);
    }
    return p;
  };
  const kept = chromeKept.get(key);
  if (!kept) return ask();
  if (Date.now() - kept.at >= CHROME_FRESH_MS) ask().catch(() => undefined);
  return kept.answer;
}

/** Drops the kept chrome when a purge names one of its tags (or purges everything). */
export function forgetChrome(tags: readonly string[]): void {
  for (const [key, kept] of chromeKept) {
    if (tags.length === 0 || tags.includes('ez-all') || kept.tags.some((t) => tags.includes(t))) chromeKept.delete(key);
  }
}

/** The page query, with view.resolve in it while the API answers it there; without it once the API has refused it. */
async function askPage(client: ExponentialClient, alias: string): Promise<{ data?: Raw | null; cacheTags: string[] }> {
  if (pageQueryResolves) {
    try {
      return await client.execute<Raw>(pageQuery(), { alias, path: `/${alias}` });
    } catch (e) {
      if (!failsOnResolve(e)) throw e;
      pageQueryResolves = false;
    }
  }
  return client.execute<Raw>(pageQuery(false), { alias });
}

export async function loadPage(client: ExponentialClient, config: ServiceConfig, alias: string, chromeClient: ExponentialClient = client): Promise<{ page: PageData; cacheTags: string[] }> {
  const siteConfig = getSiteConfig();
  const menuIds = [...siteConfig.mainMenu, ...siteConfig.footerMenu].map((m) => m.nodeId);
  if (siteConfig.privacyPolicyNodeId) menuIds.push(siteConfig.privacyPolicyNodeId);
  // Both queries start together; a page react_media does not render is declined as soon as the node is known,
  // without waiting for its layout (the PHP page then answers with no extra delay).
  const totals = new Map<number, number>();
  const layoutPromise = fetchLayout(totalsClient(client, totals), { urlAlias: alias }, { items: ITEM_SELECTION, depth: 3 });
  layoutPromise.catch(() => undefined);
  // the topic pages, for the main topic's link (ngsite_topic_path)
  const topicsPromise = alias === '' ? Promise.resolve(null) : client.execute<Raw>(TOPICS_QUERY(siteConfig.homeNodeId));
  topicsPromise.catch(() => undefined);
  // the chrome, kept in this process (loadChrome), next to the page's own question
  // (a signed-in visitor's page reads the chrome anonymously: it is kept in this process and shared by everyone)
  const chromePromise = loadChrome(chromeClient, menuIds, siteConfig.siteInfoRemoteId, siteConfig.footerLinksRemoteId);
  chromePromise.catch(() => undefined);
  const base = await askPage(client, alias);
  const data = base.data ?? {};
  const node = obj(data['node']);
  if (!node) {
    // the error page carries the page query's tags too (exp-routing: a content event that gives the address a page)
    const around = await chromePromise;
    const chrome = { data: around.data, cacheTags: [...new Set([...base.cacheTags, ...around.cacheTags])] };
    throw RESOLVE_FIELD in data ? noContent(obj(data[RESOLVE_FIELD]), alias, chrome) : await whyNoContent(client, alias, chrome);
  }
  const held = siteConfig.holdAliases?.[alias];
  if (held !== undefined) throw new NotMine(`held back: ${held}`);
  const cls = str(node['classIdentifier']) ?? '';
  const enabled = siteConfig.enabledTypes;
  if (enabled && !enabled.includes(cls)) throw new NotMine(`switched off: ${cls || '?'}`);
  if (alias !== '' && REDIRECT_TO_ROOT.has(cls)) throw new Redirect(siteRootUrl(config));
  if (alias !== '' && !FULL_VIEWS[str(node['classIdentifier']) ?? ''] && !LAYOUT_PAGES.has(str(node['classIdentifier']) ?? '')) throw new NotMine(`not ported: ${str(node['classIdentifier']) ?? '?'}`);
  // What depends on the node alone starts now, next to the layout's question (each was a step of its own after it):
  // the page's intro, its breadcrumb and the showcase tour.
  const loc = obj(node['location']);
  const pathArray = (str(loc?.['pathString']) ?? '').split('/').filter((s) => s !== '').map(Number);
  const extrasPromise = pageExtras(client, config, alias, cls);
  extrasPromise.catch(() => undefined);
  const breadcrumbPromise = alias === '' ? Promise.resolve([]) : loadBreadcrumb(client, config, pathArray, node);
  breadcrumbPromise.catch(() => undefined);
  const tourPromise = str(node['remoteId']) === TOUR_REMOTE_ID ? loadTour(client, config, alias, siteConfig.exponentialVersion ?? '') : Promise.resolve(null);
  tourPromise.catch(() => undefined);
  // A category's children: a query of their own (the API's complexity limit), only when the category shows them.
  if (node['classIdentifier'] === 'ng_category' && node['show_children'] === true) {
    const kids = await client.execute<Raw>(CHILDREN_QUERY, { alias });
    node['children'] = obj(obj(kids.data?.['node'])?.['children']);
  }
  const extraTags: string[] = [];
  if (node['classIdentifier'] === 'ng_gallery') {
    const g = await client.execute<Raw>(GALLERY_QUERY, { alias });
    extraTags.push(...g.cacheTags);
    node['galleryImages'] = obj(obj(obj(g.data?.['node'])?.['location'])?.['children']);
  }
  // A contact form's fields: a query of its own, so a kernel without Content.formFields declines only this page.
  let form: ContactFormData | null = null;
  if (cls === 'ng_contact_form') {
    try {
      const answer = await client.execute<Raw>(CONTACT_FORM_QUERY, { alias });
      extraTags.push(...answer.cacheTags);
      form = toContactForm(obj(answer.data?.['node']), config, alias);
    } catch (e) {
      throw new NotMine(`contact form: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (!form) throw new NotMine('contact form: no fields');
  }
  const layout = await layoutPromise;
  if (!layout.layout) throw new NotMine('no layout for the page');
  // the topic paths of the tags: a failed question is no answer (thrown), only a schema without topics counts as none
  const topics = await optionalField(topicsPromise, null);
  if (topics) extraTags.push(...topics.cacheTags);
  const extras = await extrasPromise;
  // youtube_player.tpl links the privacy policy with site_url: the main siteaccess's address, no prefix
  const around = await chromePromise;
  const privacy = siteConfig.privacyPolicyNodeId ? obj(around.data[`m${siteConfig.privacyPolicyNodeId}`]) : null;
  const privacyHref = privacy ? `/${(str(privacy['urlAlias']) ?? '').replace(/^\/+/, '')}` : null;
  const full = toFull(node, config, alias, topicPaths(topics?.data ?? {}, config.prefix), privacyHref);
  if (full && form) {
    full.form = form;
    full.title = str(node['title']) ?? form.title ?? full.title;
  }
  if (full) full.sponsored = extras.sponsored;
  const zones: ZoneData[] = layout.layout.zones.map((z) => ({ identifier: z.identifier, blocks: z.blocks.map((b) => toBlock(b, config, totals)) }));
  // the showcase tour: a landing page with a full view of its own (content/tour.tsx)
  const tour = await tourPromise;
  const declined = layoutDeclineReason(zones, full !== null || tour !== null);
  if (declined) throw new NotMine(declined);
  const blocks = zones.flatMap((z) => z.blocks);
  // The parts of the blocks, all at once (each sets its own fields): the product highlight, zigzag, accordion, slider,
  // thumb and grid gallery blocks (showcase-data.ts); what media's item views read beyond the layout query's items
  // (intros, dates, an audio's image); the video thumbnails; the button and title links; the components.
  await Promise.all([
    full?.video ? videoThumb(full.video.id, config.siteUrl, Date.now(), ownRequestSignature, 'hqdefault').then((t) => { if (full.video) full.video.thumb = t; }) : null,
    resolveShowcase(client, config, blocks, ownRequestSignature).catch((e: unknown) => { throw e instanceof ShowcaseDeclined ? new NotMine(e.message) : e; }),
    resolveItemExtras(client, config, blocks),
    resolveVideoThumbs(blocks, config.siteUrl, ownRequestSignature),
    resolveBlockLinks(client, config, allBlocks(blocks)),
    loadComponents(client, config, blocks, ownRequestSignature),
  ]);
  const contentId = num(node['id']) ?? 0;
  const chrome = buildChrome(around.data, config, menuIds, pathArray, contentId);
  const breadcrumb = await breadcrumbPromise;
  return {
    page: {
      prefix: config.prefix,
      href: aliasHref(config.prefix, alias),
      siteName: siteConfig.siteName,
      language: siteConfig.language,
      node: { locationId: num(loc?.['id']) ?? 0, contentId, name: str(node['name']) ?? '', classIdentifier: str(node['classIdentifier']) ?? '', pathArray, introHtml: html(obj(node['topicIntro'])?.['html'], config) },
      layoutType: layout.layout.type ?? '',
      // layout.tpl: description first (a gallery's, from the body: the API numbers header anchors on in a second copy)
      // (ng_video: its description, as body, the same way)
      descriptionHtml: (node['classIdentifier'] === 'ng_gallery' || node['classIdentifier'] === 'ng_video') && obj(node['body']) ? html(obj(node['body'])?.['html'], config) : extras.intro,
      // meta.tpl: firstNonEmptyField(teaser_intro, intro, description); a video has only its description
      metaIntroHtml: hasText(extras.intro) || node['classIdentifier'] !== 'ng_video' ? extras.intro : html(obj(node['body'])?.['html'], config),
      breadcrumb,
      full,
      tour,
      zones,
      ...chrome,
      module: null,
    },
    cacheTags: [...new Set([...withoutRoutingTags(base.cacheTags), ...around.cacheTags, ...layout.cacheTags, ...extraTags])],
  };
}

/** What a page drawn for one session reads from the session end point (accountForms), and the cookies it set. */
export interface SessionForms {
  login: LoginForm | null;
  register: RegisterForm | null;
  profile: ProfileData | null;
  account: AccountChrome | null;
  /** The Set-Cookie headers of the kernel's answer (a session it started for the passkey challenge), for the browser. */
  setCookies: string[];
  /** shop/basket: the session's basket as media shows it (null: empty); undefined when the page needs what the API does not give */
  basket?: BasketView | null;
  /** shop/wishlist: the signed-in user's wish list */
  wishlist?: WishlistView | null;
  /** shop/userregister: the account form */
  shopAccount?: ShopAccountForm;
  /** shop/confirmorder, checkout, orderview: what the page draws */
  shopStep?: ShopStepView;
  /** a checkout page whose view redirects: the address (as the kernel completes it) */
  redirect?: string;
  /** a checkout page's title (the last text of the view's path; '' for none) */
  title?: string;
}

/** The fields of commerce.basket.get and commerce.wishlist.get that media's pages show. */
const BASKET_FIELDS = `currency vatKnown
  lines { id nodeId name count unitIncVat vatPercent discountPercent totalIncVat totalExVat options { name value additionalPrice } }
  totals { totalIncVat totalExVat shippingIncVat shippingExVat }`;
const WISHLIST_FIELDS = 'items { id nodeId name count options { name value additionalPrice } }';

/** accountForms.shop: what the checkout pages draw (the kernel runs the same steps as their PHP views). */
const SHOP_ORDER_FIELDS = `id orderNr statusName account { firstName lastName email phone street1 street2 zip city state country comment }
  productItems { id name urlAlias count vat discount priceIncVat totalPriceExVat totalPriceIncVat options { name value price } }
  orderItems { description priceExVat priceIncVat } productTotalExVat productTotalIncVat totalExVat totalIncVat history { modified statusName }`;
const SHOP_STEP_FIELDS = `kind redirect html path order { ${SHOP_ORDER_FIELDS} }`;
const SHOP_ACCOUNT_FIELDS = 'firstName lastName email street1 street2 zip city state phone country comment countryGroups { label countries { alpha2 name repeated } }';

const ACCOUNT_CHROME = 'id name formToken formTokenField menu { profile edit password basket adminSiteAccess }';
const PROFILE_FIELDS = `login email redirectIfDiscarded ${ACCOUNT_CHROME} links { apiKeysCanCreate apiKeysTotal apiKeysActive twoFactorSetup twoFactorPresent twoFactorActive twoFactorMethod passkeys sessions security bookmarks drafts orders pendingList notifications shop basketCount }`;

/** The accountForms query of a page kind. */
/** signedIn: the visitor is signed in (the basket then also reads the user's header and form token). */
export function sessionFormsQuery(kind: ModuleKind, signedIn = true, orderId = 0): string {
  // the checkout pages: the header and form token of a signed-in user too (profile is null for anyone else)
  const chrome = `profile { ${ACCOUNT_CHROME} }`;
  if (kind === 'userregister') return `query ReactMediaShopAccount { accountForms { shop { account { ${SHOP_ACCOUNT_FIELDS} } } ${chrome} } }`;
  if (kind === 'confirmorder') return `query ReactMediaShopConfirmOrder { accountForms { shop { confirmOrder { ${SHOP_STEP_FIELDS} } } ${chrome} } }`;
  if (kind === 'checkout') return `query ReactMediaShopCheckout { accountForms { shop { checkout { ${SHOP_STEP_FIELDS} } } ${chrome} } }`;
  if (kind === 'orderview') return `query ReactMediaShopOrderView { accountForms { shop { orderView(orderId: ${Math.trunc(orderId)}) { ${SHOP_STEP_FIELDS} } } ${chrome} } }`;
  if (kind === 'register') return 'query ReactMediaRegisterForm { accountForms { register { attributes { id classAttributeId identifier name dataType classIdentifier } errorMessage mailCategories { identifier name description doubleOptIn } requireConfirmEmail socialLogin } } }';
  if (kind === 'login') return 'query ReactMediaLoginForm { accountForms { login { passkeyOptions rememberMe canRegister socialLogin } } }';
  // the session's basket (the web session's own, through the session end point) and the header of a signed-in user
  if (kind === 'basket') return `query ReactMediaSessionBasket { commerceBasketGet { ${BASKET_FIELDS} }${signedIn ? ` accountForms { profile { ${ACCOUNT_CHROME} } }` : ''} }`;
  if (kind === 'wishlist') return `query ReactMediaSessionWishlist { commerceWishlistGet { ${WISHLIST_FIELDS} } accountForms { profile { ${ACCOUNT_CHROME} } } }`;
  return `query ReactMediaProfile { accountForms { profile { ${PROFILE_FIELDS} } } }`;
}

/**
 * Reads accountForms from the session end point (<prefix>/graphql/query) as the visitor: with the visitor's own
 * cookie, so the kernel session stays the only truth (the challenge is issued into it, the token is its own). Never
 * cached. A refusal or an answer without accountForms throws NotMine: the page is left to PHP.
 */
export async function loadSessionForms(config: ServiceConfig, kind: ModuleKind, cookie: string, fetchImpl: typeof fetch = fetch, signedIn = true, orderId = 0): Promise<SessionForms> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (cookie !== '') headers['Cookie'] = cookie;
  const endpoint = `${config.siteUrl}${config.prefix}/graphql/query`;
  // the request shield lets the installation's own signed calls through; the kernel's rules still apply in full
  const self = ownRequestSignature(endpoint, 'POST');
  if (self) headers['X-Exp-Self'] = self;
  // a signed-in session's POST needs the session's form token (ezformtoken): read it first, as a page of the site
  // carries it, from graphql/token with the same cookie, and send it in X-CSRF-Token
  if (signedIn) Object.assign(headers, await sessionFormToken(config, cookie, fetchImpl));
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: sessionFormsQuery(kind, signedIn, orderId) }),
    redirect: 'manual',
    signal: AbortSignal.timeout(config.timeoutMs),
  });
  if (res.status !== 200) throw new NotMine(`session end point ${res.status}`);
  const body = (await res.json()) as { data?: Raw; errors?: unknown[] };
  // an anonymous visitor's basket needs no account: the answer has no accountForms then
  const forms = obj(body.data?.['accountForms']) ?? (kind === 'basket' && !signedIn ? {} : null);
  // the reason names the first error's code and path (never its message, which may quote the visitor's data)
  if (!forms || (body.errors && body.errors.length > 0)) throw new NotMine(`no accountForms${graphQLErrorNote(body.errors)}`);
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  const login = obj(forms['login']);
  const profile = obj(forms['profile']);
  const account: AccountChrome | null = profile
    ? {
        name: str(profile['name']) ?? '',
        contentId: num(profile['id']) ?? 0,
        formToken: str(profile['formToken']),
        formTokenField: str(profile['formTokenField']) ?? 'ezxform_token',
        menu: {
          profile: obj(profile['menu'])?.['profile'] === true,
          edit: obj(profile['menu'])?.['edit'] === true,
          password: obj(profile['menu'])?.['password'] === true,
          basket: obj(profile['menu'])?.['basket'] === true,
          adminHref: adminHref(str(obj(profile['menu'])?.['adminSiteAccess'])),
        },
      }
    : null;
  const reg = obj(forms['register']);
  const register: RegisterForm | null = reg
    ? {
        attributes: (Array.isArray(reg['attributes']) ? (reg['attributes'] as unknown[]) : []).flatMap((a) => {
          const o = obj(a);
          return o ? [{ id: num(o['id']) ?? 0, classAttributeId: num(o['classAttributeId']) ?? 0, identifier: str(o['identifier']) ?? '', name: typeof o['name'] === 'string' ? o['name'] : '', dataType: str(o['dataType']) ?? '', classIdentifier: str(o['classIdentifier']) ?? '' }] : [];
        }),
        errorMessage: str(reg['errorMessage']),
        mailCategories: (Array.isArray(reg['mailCategories']) ? (reg['mailCategories'] as unknown[]) : []).flatMap((c) => {
          const o = obj(c);
          return o ? [{ identifier: str(o['identifier']) ?? '', name: str(o['name']) ?? '', description: typeof o['description'] === 'string' ? o['description'] : '', doubleOptIn: o['doubleOptIn'] === true }] : [];
        }),
        requireConfirmEmail: reg['requireConfirmEmail'] === true,
        socialLogin: reg['socialLogin'] === true,
      }
    : null;
  return {
    register,
    login: login
      ? { passkeyOptions: str(login['passkeyOptions']), rememberMe: login['rememberMe'] === true, canRegister: login['canRegister'] === true, socialLogin: login['socialLogin'] === true }
      : null,
    profile: profile
      ? {
          id: num(profile['id']) ?? 0,
          login: str(profile['login']) ?? '',
          email: str(profile['email']) ?? '',
          name: str(profile['name']) ?? '',
          redirectIfDiscarded: str(profile['redirectIfDiscarded']),
          links: profileLinks(obj(profile['links']) ?? {}),
        }
      : null,
    account,
    setCookies,
    ...(await shopForms(kind, body.data ?? {}, config, fetchImpl)),
    ...checkoutForms(kind, obj(forms['shop']), config.prefix),
  };
}

/** accountForms.shop as the checkout page draws it (lib.ts checkoutAnswer); what PHP must draw instead: NotMine. */
function checkoutForms(kind: ModuleKind, shop: Raw | null, prefix: string): CheckoutForms {
  const answer = checkoutAnswer(kind, shop, prefix);
  if ('pass' in answer) throw new NotMine(answer.pass);
  return answer;
}

/**
 * Whether the signed-in visitor gets the editor sidebar on media's PHP pages (lib.ts getsEditorSidebar), read from the
 * session end point with the visitor's cookie and the session's form token. Not signed in (no profile in the answer):
 * false. A refusal or an error throws: the caller leaves the page to PHP.
 */
export async function loadEditorSidebar(config: ServiceConfig, cookie: string, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json', Cookie: cookie };
  const endpoint = `${config.siteUrl}${config.prefix}/graphql/query`;
  const self = ownRequestSignature(endpoint, 'POST');
  if (self) headers['X-Exp-Self'] = self;
  Object.assign(headers, await sessionFormToken(config, cookie, fetchImpl));
  const res = await fetchImpl(endpoint, { method: 'POST', headers, body: JSON.stringify({ query: 'query ReactMediaEditorSidebar { accountForms { profile { id menu { adminSiteAccess } } } }' }), redirect: 'manual', signal: AbortSignal.timeout(config.timeoutMs) });
  if (res.status !== 200) throw new NotMine(`editor sidebar: session end point ${res.status}`);
  const body = (await res.json()) as { data?: Raw; errors?: unknown[] };
  const forms = obj(body.data?.['accountForms']);
  if (!forms || (body.errors && body.errors.length > 0)) throw new NotMine(`editor sidebar: no accountForms${graphQLErrorNote(body.errors)}`);
  const profile = forms['profile'];
  return profile === null || profile === undefined ? false : getsEditorSidebar(profile);
}

/**
 * The API as one signed-in visitor (pure of any cache): every query goes to the session end point
 * (<prefix>/graphql/query) with the visitor's own cookie and the session's form token, so a page shows what the user
 * may read; and the user's header (accountForms.profile: name, form token, menu). Never cached; NotMine when the
 * session has no form token or no account (the page is then left to PHP).
 */
export async function sessionReader(config: ServiceConfig, cookie: string, fetchImpl: typeof fetch = fetch): Promise<{ client: ExponentialClient; account: Promise<AccountChrome> }> {
  const token = await sessionFormToken(config, cookie, fetchImpl);
  const endpoint = `${config.siteUrl}${config.prefix}/graphql/query`;
  const sessionFetch: FetchLike = (input, init) => {
    const headers = new Headers(init?.headers);
    headers.delete('Authorization');
    headers.set('Cookie', cookie);
    for (const [k, v] of Object.entries(token)) headers.set(k, v);
    const self = ownRequestSignature(endpoint, 'POST');
    if (self) headers.set('X-Exp-Self', self);
    // a query the client would send in the address (GET) goes to the session end point as a POST body
    let body: BodyInit | null = init?.body ?? null;
    if ((init?.method ?? 'GET').toUpperCase() === 'GET') {
      const q = new URL(String(input)).searchParams;
      const variables = q.get('variables');
      body = JSON.stringify({ query: q.get('query') ?? '', ...(variables ? { variables: JSON.parse(variables) as unknown } : {}), ...(q.get('operationName') ? { operationName: q.get('operationName') } : {}) });
      headers.set('Content-Type', 'application/json');
    }
    return fetchImpl(endpoint, { ...init, method: 'POST', body, headers, redirect: 'manual' });
  };
  // the page's questions are persisted queries here too: the kernel keeps their answers for the visitor's roles
  const client = createClient({ url: config.apiUrl, siteaccess: config.siteaccess, timeoutMs: config.timeoutMs, retry: API_RETRY, fetch: persistedFetch(sessionFetch) });
  // the account is asked next to the page's own questions (the caller awaits it when it draws the header)
  const account = client.execute<Raw>(`query ReactMediaAccount { accountForms { profile { ${ACCOUNT_CHROME} } } }`).then((answer) => accountChrome(obj(obj(answer.data?.['accountForms'])?.['profile'])));
  account.catch(() => undefined);
  return { client, account };
}

/** accountForms.profile as the header's account (pure); NotMine without one. */
function accountChrome(profile: Raw | null): AccountChrome {
  if (!profile) throw new NotMine('no account');
  const menu = obj(profile['menu']);
  const account: AccountChrome = {
    name: str(profile['name']) ?? '',
    contentId: num(profile['id']) ?? 0,
    formToken: str(profile['formToken']),
    formTokenField: str(profile['formTokenField']) ?? 'ezxform_token',
    menu: { profile: menu?.['profile'] === true, edit: menu?.['edit'] === true, password: menu?.['password'] === true, basket: menu?.['basket'] === true, adminHref: adminHref(str(menu?.['adminSiteAccess'])) },
  };
  return account;
}

/**
 * The form token of the visitor's session from the kernel's graphql/token (GET, the visitor's cookie, never cached),
 * as the header graphql/query needs. Without one the page is left to PHP (NotMine): the POST would be refused.
 */
async function sessionFormToken(config: ServiceConfig, cookie: string, fetchImpl: typeof fetch): Promise<Record<string, string>> {
  const url = `${config.siteUrl}${config.prefix}/graphql/token`;
  const headers: Record<string, string> = { Accept: 'application/json', Cookie: cookie };
  const self = ownRequestSignature(url, 'GET');
  if (self) headers['X-Exp-Self'] = self;
  const res = await fetchImpl(url, { method: 'GET', headers, redirect: 'manual', signal: AbortSignal.timeout(config.timeoutMs) });
  if (res.status !== 200) throw new NotMine(`form token ${res.status}`);
  const header = formTokenHeader(await res.json().catch(() => null));
  if (!header) throw new NotMine('no form token for the signed-in session');
  return header;
}

/** The first GraphQL error's code and path, for the pass reason (pure): ' (FORBIDDEN at commerceWishlistGet)'. */
export function graphQLErrorNote(errors: unknown): string {
  const first = Array.isArray(errors) ? obj(errors[0]) : null;
  if (!first) return '';
  const code = str(obj(first['extensions'])?.['code']) ?? 'error';
  const path = Array.isArray(first['path']) ? (first['path'] as unknown[]).filter((p) => typeof p === 'string' || typeof p === 'number').join('.') : '';
  return ` (${code.replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40)}${path !== '' ? ` at ${path.replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80)}` : ''})`;
}

/** The URL aliases of the products' nodes (media links each product at its alias), from the API, read anonymously. */
async function productAliases(config: ServiceConfig, nodeIds: (number | null)[], fetchImpl: typeof fetch): Promise<Map<number, string>> {
  const ids = [...new Set(nodeIds.filter((n): n is number => typeof n === 'number' && n > 0))].slice(0, 50);
  const map = new Map<number, string>();
  if (ids.length === 0) return map;
  const query = `{ ${ids.map((id) => `n${Math.trunc(id)}: node(id: ${Math.trunc(id)}) { urlAlias }`).join(' ')} }`;
  const client = makeClient(config, (input, init) => fetchImpl(input, init));
  const data = (await client.execute<Raw>(query)).data ?? {};
  for (const id of ids) {
    const alias = str(obj(data[`n${id}`])?.['urlAlias']);
    if (alias !== null) map.set(id, alias);
  }
  return map;
}

/** The basket or the wish list of a session answer, as media's pages show them. */
async function shopForms(kind: ModuleKind, data: Raw, config: ServiceConfig, fetchImpl: typeof fetch): Promise<Pick<SessionForms, 'basket' | 'wishlist'>> {
  const language = getSiteConfig().language;
  if (kind === 'basket') {
    const basket = obj(data['commerceBasketGet']) as ApiBasket | null;
    if (!basket || !Array.isArray(basket.lines)) throw new NotMine('session basket: no answer');
    if (basket.lines.length === 0) return { basket: null };
    const view = basketView(basket, config.prefix, language, await productAliases(config, basket.lines.map((l) => l.nodeId), fetchImpl));
    if (!view) throw new NotMine('session basket: a shipping line (its link is not in the API)');
    return { basket: view };
  }
  if (kind === 'wishlist') {
    const list = obj(data['commerceWishlistGet']) as ApiWishlist | null;
    if (!list || !Array.isArray(list.items)) throw new NotMine('session wish list: no answer');
    return { wishlist: wishlistView(list, config.prefix, 'USD', language, await productAliases(config, list.items.map((i) => i.nodeId), fetchImpl)) };
  }
  return {};
}

function profileLinks(l: Raw): ProfileData['links'] {
  const b = (k: string): boolean => l[k] === true;
  return {
    apiKeysCanCreate: b('apiKeysCanCreate'),
    apiKeysTotal: num(l['apiKeysTotal']) ?? 0,
    apiKeysActive: num(l['apiKeysActive']) ?? 0,
    twoFactorSetup: b('twoFactorSetup'),
    twoFactorPresent: b('twoFactorPresent'),
    twoFactorActive: b('twoFactorActive'),
    twoFactorMethod: str(l['twoFactorMethod']),
    passkeys: b('passkeys'),
    sessions: b('sessions'),
    security: b('security'),
    bookmarks: b('bookmarks'),
    drafts: b('drafts'),
    orders: b('orders'),
    pendingList: b('pendingList'),
    notifications: b('notifications'),
    shop: b('shop'),
    basketCount: num(l['basketCount']) ?? 0,
  };
}

/** The draft's edit form (editorial.drafts.form) and the signed-in user's header, read as the visitor. */
export interface EditFormAnswer {
  form: ApiForm;
  account: AccountChrome | null;
  setCookies: string[];
}

/** The session query of an edit form address. */
export function editFormQuery(address: EditFormAddress): string {
  return `query ReactMediaEditForm { editorialDraftsForm(objectId: ${Math.trunc(address.objectId)}, version: ${Math.trunc(address.version)}, language: ${JSON.stringify(address.language)}) { ${EDIT_FORM_FIELDS} } accountForms { profile { ${ACCOUNT_CHROME} } } }`;
}

/**
 * Reads the edit form of the visitor's own draft from the session end point with the visitor's cookie: the kernel
 * checks the session, content/edit, that the draft is the visitor's, and takes the edit lock as opening the PHP page
 * does. Never cached. A refusal, an error or an answer without the form throws NotMine: the page is left to PHP.
 */
/**
 * The editor sidebar (expwt) the kernel puts into the same page for this user: the kernel's own copy of the address
 * (X-Exp-SSR: off, the user's cookie), from which only the sidebar's element and script are taken (lib.ts
 * sidebarMarkup()); '' for a user without it. The sidebar's settings, packed script and the user's access stay the
 * kernel's. NotMine when the kernel's copy cannot be read, so the page is never drawn without a sidebar it should have.
 */
export async function loadEditorSidebarMarkup(config: ServiceConfig, path: string, cookie: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  const url = `${config.siteUrl}${path}`;
  const headers: Record<string, string> = { 'X-Exp-SSR': 'off', 'User-Agent': 'exp-react-ssr', Accept: 'text/html', Cookie: cookie };
  const self = ownRequestSignature(url, 'GET');
  if (self) headers['X-Exp-Self'] = self;
  const res = await fetchImpl(url, { method: 'GET', headers, redirect: 'manual', signal: AbortSignal.timeout(config.timeoutMs) });
  if (res.status !== 200) throw new NotMine(`editor sidebar: kernel page ${res.status}`);
  const html = await res.text();
  const markup = sidebarMarkup(html);
  // a sidebar in a shape this service does not know: the kernel draws the form, never one without its sidebar
  if (markup === '' && html.includes('<exp-wt')) throw new NotMine('editor sidebar: unknown markup');
  return markup;
}

export async function loadEditForm(config: ServiceConfig, address: EditFormAddress, cookie: string, fetchImpl: typeof fetch = fetch): Promise<EditFormAnswer> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json', Cookie: cookie };
  const endpoint = `${config.siteUrl}${config.prefix}/graphql/query`;
  const self = ownRequestSignature(endpoint, 'POST');
  if (self) headers['X-Exp-Self'] = self;
  // the editor's session is signed in: its POST needs the session's form token (ezformtoken), as every session page's
  Object.assign(headers, await sessionFormToken(config, cookie, fetchImpl));
  const res = await fetchImpl(endpoint, { method: 'POST', headers, body: JSON.stringify({ query: editFormQuery(address) }), redirect: 'manual', signal: AbortSignal.timeout(config.timeoutMs) });
  if (res.status !== 200) throw new NotMine(`edit form: session end point ${res.status}`);
  const body = (await res.json()) as { data?: Raw; errors?: unknown[] };
  const form = obj(body.data?.['editorialDraftsForm']);
  if (!form || (body.errors && body.errors.length > 0)) throw new NotMine('edit form: no form from the API');
  const profile = obj(obj(body.data?.['accountForms'])?.['profile']);
  const account: AccountChrome | null = profile
    ? {
        name: str(profile['name']) ?? '',
        contentId: num(profile['id']) ?? 0,
        formToken: str(profile['formToken']),
        formTokenField: str(profile['formTokenField']) ?? 'ezxform_token',
        menu: {
          profile: obj(profile['menu'])?.['profile'] === true,
          edit: obj(profile['menu'])?.['edit'] === true,
          password: obj(profile['menu'])?.['password'] === true,
          basket: obj(profile['menu'])?.['basket'] === true,
          adminHref: adminHref(str(obj(profile['menu'])?.['adminSiteAccess'])),
        },
      }
    : null;
  return { form: form as unknown as ApiForm, account, setCookies: typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [] };
}

/** The fields an item needs for media's item views (lib.ts itemExtraNeed()), by class. */
function itemExtraFields(classIdentifier: string, need: ItemExtraNeed): string {
  const f: string[] = ['classIdentifier'];
  if (need.published) f.push('published');
  const intro = classIdentifier === 'ng_banner' ? 'description { html }' : ['ng_audio', 'ng_video'].includes(classIdentifier) ? 'teaser_intro { html }' : 'teaser_intro { html } full_intro { html }';
  const on: string[] = [];
  if (need.intro) on.push(intro);
  if (need.image) on.push(`image { ${IMAGE_FIELDS} }`);
  if (need.childName) on.push('location { children(classes: ["image"], limit: 1) { edges { node { name } } } }');
  if (on.length > 0 && /^[a-z0-9_]+$/.test(classIdentifier)) f.push(`... on ${classIdentifier} { ${on.join(' ')} }`);
  return f.join(' ');
}

/**
 * Sets item.extra on the items of the list, grid, mini and sushi bar blocks whose item view needs what the layout
 * query does not carry (lib.ts itemExtraNeed()): one query per five items, four at a time; nothing for a page without
 * such items. A failed answer sends the page to PHP.
 */
export async function resolveItemExtras(client: ExponentialClient, config: ServiceConfig, blocks: readonly BlockData[]): Promise<void> {
  const needs = new Map<number, { cls: string; need: ItemExtraNeed; items: Item[] }>();
  const walk = (bs: readonly BlockData[]) => {
    for (const b of bs) {
      const view = blockItemView(b.definition, b.viewType, b.itemViewType);
      if (view !== null) {
        for (const it of b.items) {
          const need = itemExtraNeed(view, it.classIdentifier, it.date !== null);
          if (!need) continue;
          const prev = needs.get(it.locationId);
          if (prev) {
            prev.need = { intro: prev.need.intro || need.intro, published: prev.need.published || need.published, image: prev.need.image || need.image, childName: prev.need.childName || need.childName };
            prev.items.push(it);
          } else needs.set(it.locationId, { cls: it.classIdentifier, need, items: [it] });
        }
      }
      walk(b.children);
    }
  };
  walk(blocks);
  if (needs.size === 0) return;
  const ids = [...needs.keys()];
  const queries: string[] = [];
  for (let i = 0; i < ids.length; i += 5) {
    const part = ids.slice(i, i + 5).map((id) => { const n = needs.get(id)!; return `l${Math.trunc(id)}: node(id: ${Math.trunc(id)}) { ${itemExtraFields(n.cls, n.need)} }`; });
    queries.push(`query ReactMediaItemExtras { ${part.join(' ')} }`);
  }
  const data: Raw = {};
  try {
    for (let i = 0; i < queries.length; i += 4) {
      const answers = await Promise.all(queries.slice(i, i + 4).map((q) => client.execute<Raw>(q)));
      for (const r of answers) Object.assign(data, obj(r.data) ?? {});
    }
  } catch (e) {
    // a schema without one of the fields: media draws what is not ported here; anything else (rate limited, a node
    // down) is thrown, so this request goes to PHP and no page without its parts is kept
    if (isSchemaMismatch(e)) throw new NotMine(`item extras: ${e instanceof Error ? e.message : String(e)}`);
    throw e;
  }
  const origin = config.siteUrl;
  for (const [id, n] of needs) {
    const raw = obj(data[`l${id}`]);
    if (!raw) throw new NotMine(`item extras ${id}: not readable`);
    const introRaw = n.cls === 'ng_banner' ? obj(raw['description']) : (obj(raw['teaser_intro']) ?? obj(raw['full_intro']));
    const name = n.items[0]?.name ?? '';
    const edges = obj(obj(raw['location'])?.['children'])?.['edges'];
    const extra: ItemExtra = {
      introHtml: introRaw ? html(introRaw['html'], config) : null,
      published: formatDate(str(raw['published'])),
      image: image(raw['image'], origin, '480', name),
      imageLine: image(raw['image'], origin, '320', name),
      imageMini: image(raw['image'], origin, '160', name),
      childName: Array.isArray(edges) ? str(obj(obj(edges[0])?.['node'])?.['name']) : null,
    };
    for (const it of n.items) it.extra = extra;
  }
}

