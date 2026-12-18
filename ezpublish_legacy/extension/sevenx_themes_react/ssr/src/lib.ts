/** Pure helpers of the SSR service: no network, no React. Exported on their own (dist/lib.js) for the tests. */

import type { ModuleKind, ShopAccountForm, ShopOrderView, ShopStepView } from './types.js';

export type { ModuleKind };

export interface ServiceConfig {
  host: string;
  port: number;
  siteUrl: string;
  apiUrl: string;
  siteaccess: string;
  prefix: string;
  logFile: string | null;
  timeoutMs: number;
  /** A public read key (exp:graphql:keys --create --public): the front end's own rate limit instead of the per-IP one. */
  apiKey: string | null;
}

const LOOPBACK = new Set(['127.0.0.1', '::1', 'localhost']);

/** Reads the service settings from the environment; throws on a setting that would be unsafe or unusable. */
export function readConfig(env: Record<string, string | undefined>): ServiceConfig {
  const listen = env['EXP_SSR_LISTEN'] ?? '127.0.0.1:7390';
  const m = /^(\[[^\]]+\]|[^:]+):(\d{1,5})$/.exec(listen);
  if (!m || !m[1] || !m[2]) throw new Error(`EXP_SSR_LISTEN must be host:port, not "${listen}"`);
  const host = m[1].replace(/^\[|\]$/g, '');
  const port = Number(m[2]);
  if (port < 1 || port > 65535) throw new Error(`EXP_SSR_LISTEN: port ${port} is out of range`);
  if (!LOOPBACK.has(host) && env['EXP_SSR_ALLOW_PUBLIC'] !== '1') {
    throw new Error(`EXP_SSR_LISTEN: ${host} is not a loopback address (the service listens on 127.0.0.1 only)`);
  }
  const siteUrl = (env['EXP_SSR_SITE_URL'] ?? '').replace(/\/+$/, '');
  if (!/^https?:\/\/[^/]+$/.test(siteUrl)) throw new Error('EXP_SSR_SITE_URL must be the origin of the site, e.g. https://www.example.com');
  const apiUrl = (env['EXP_SSR_API_URL'] ?? siteUrl).replace(/\/+$/, '');
  const siteaccess = env['EXP_SSR_SITEACCESS'] ?? 'react';
  if (!/^[A-Za-z0-9_]+$/.test(siteaccess)) throw new Error('EXP_SSR_SITEACCESS must be a siteaccess name');
  const prefix = normalizePrefix(env['EXP_SSR_PATH_PREFIX'] ?? '');
  const timeoutMs = Number(env['EXP_SSR_API_TIMEOUT_MS'] ?? 4000);
  return { host, port, siteUrl, apiUrl, siteaccess, prefix, logFile: env['EXP_SSR_LOG'] || null, timeoutMs: timeoutMs > 0 ? timeoutMs : 4000, apiKey: env['EXP_SSR_API_KEY'] || null };
}

/** `react`, `/react/` and `/react` all become `/react`; empty stays empty. */
export function normalizePrefix(prefix: string): string {
  const p = prefix.trim().replace(/^\/+|\/+$/g, '');
  return p === '' ? '' : `/${p}`;
}

export interface RequestPath {
  /** The URL alias inside the siteaccess, without view parameters: `""` is the front page. */
  alias: string;
  /** `(offset)/10` and the like, as the kernel reads them. */
  viewParameters: Record<string, string>;
}

/**
 * Splits a request path into the URL alias inside the siteaccess and its view parameters. Returns null when the path
 * is not inside the prefix.
 */
/**
 * The other siteaccess a request names, when the service runs without a path prefix (prefix ''): its first path
 * segment is one of the installation's siteaccesses (site.config.json `siteaccesses`, e.g. /admin/..., /editor/...),
 * other than the service's own. Such a request is PHP's: the kernel serves that siteaccess. null otherwise.
 */
export function otherSiteaccess(pathname: string, prefix: string, siteaccesses: readonly string[], own: string): string | null {
  if (prefix !== '') return null;
  const first = pathname.split('/').find((s) => s !== '') ?? '';
  let name = first;
  try {
    name = decodeURIComponent(first);
  } catch {
    /* as it is */
  }
  return name !== '' && name !== own && siteaccesses.includes(name) ? name : null;
}

export function parseRequestPath(pathname: string, prefix: string): RequestPath | null {
  let path = pathname;
  if (prefix !== '') {
    if (path !== prefix && !path.startsWith(`${prefix}/`)) return null;
    path = path.slice(prefix.length);
  }
  const segments = path.split('/').filter((s) => s !== '').map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  const alias: string[] = [];
  const viewParameters: Record<string, string> = {};
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i] ?? '';
    const vp = /^\(([A-Za-z0-9_-]+)\)$/.exec(s);
    if (vp && vp[1]) {
      viewParameters[vp[1]] = segments[i + 1] ?? '';
      i++;
    } else if (Object.keys(viewParameters).length === 0) {
      alias.push(s);
    }
  }
  return { alias: alias.join('/'), viewParameters };
}

/** The address of a URL alias in the siteaccess, as media's `|ezurl` writes it: `/react/fitness`, `/react` for the root. */
/**
 * The basket page's view name (shop.ini [BasketSettings] BasketViewName, written to site.config.json by
 * exp:react:config): the shop is served at /shop/<name>. Anything that is not a simple token is refused, as the
 * kernel's eZBasket::viewName() does, and basket is used.
 */
export function basketViewName(name: string | undefined | null): string {
  const n = (name ?? '').trim();
  return /^[A-Za-z0-9_-]+$/.test(n) ? n : 'basket';
}

export function aliasHref(prefix: string, alias: string): string {
  const a = alias.replace(/^\/+|\/+$/g, '');
  if (a === '') return prefix === '' ? '/' : prefix;
  return `${prefix}/${a}`;
}

/**
 * A link given as a path inside the site (`/content/search`, `/user/login`) in the siteaccess; full URLs and links
 * into another siteaccess (a path whose first segment is not ours but names one, which the caller decides) stay.
 * A path already inside the siteaccess stays as it is: the API read with a signed-in visitor's session answers under
 * the prefix (`/react/content/image/...`, `/react/tags/view/...`), the anonymous one without it.
 */
export function siteHref(prefix: string, path: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//') || path.startsWith('#')) return path;
  if (prefix !== '' && prefix !== '/' && (path === prefix || path.startsWith(`${prefix}/`))) return path;
  return aliasHref(prefix, path);
}

/**
 * Rich text from the API links the main siteaccess with absolute addresses; media in this siteaccess links them inside
 * it (`/react/...`). Static files (/var, /extension, /design, /share) stay outside the prefix, and so does a link into
 * another siteaccess (`siteaccesses`: its first path segment names one, `/admin/...`), as media's rich text leaves it.
 */
export function localizeHtml(html: string, origin: string, prefix: string, siteaccesses: readonly string[] = []): string {
  const o = origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(`(href|src)="(?:${o})?(/(?!/)[^"]*)"`, 'g'), (_m, attr: string, path: string) => {
    if (/^\/(var|extension|design|share)\//.test(path)) return `${attr}="${path}"`;
    const first = /^\/([^/?#]+)/.exec(path)?.[1] ?? '';
    if (first !== '' && `/${first}` !== prefix && siteaccesses.includes(first)) return `${attr}="${path}"`;
    if (prefix !== '' && (path === prefix || path.startsWith(`${prefix}/`))) return `${attr}="${path}"`;
    return `${attr}="${prefix}${path === '/' && prefix !== '' ? '' : path}"`;
  });
}

/** Makes an absolute address of the site relative (`https://host/var/...` -> `/var/...`). */
export function stripOrigin(url: string, origin: string): string {
  return url.startsWith(`${origin}/`) ? url.slice(origin.length) : url;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `2018-08-22T01:49:00-07:00` -> `{ iso: '2018-08-22', text: '22 Aug 2018' }`, in the site's own time zone (the offset given). */
export function formatDate(value: string | null | undefined): { iso: string; text: string } | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m || !m[1] || !m[2] || !m[3]) return null;
  const month = MONTHS[Number(m[2]) - 1];
  if (!month) return null;
  return { iso: `${m[1]}-${m[2]}-${m[3]}`, text: `${Number(m[3])} ${month} ${m[1]}` };
}

/** Block parameters as media's block.tpl reads them: missing is empty, `null` is empty. */
export function param(parameters: Record<string, string>, name: string): string {
  return parameters[name] ?? '';
}

/** The classes of a block's wrapper div, exactly as media's explayouts/block/block.tpl builds them. */
export function blockClassName(definition: string, viewType: string, parameters: Record<string, string>): string {
  let whitespace = '';
  if (truthy(param(parameters, 'vertical_whitespace:enabled'))) {
    const top = param(parameters, 'vertical_whitespace:top') || 'none';
    const bottom = param(parameters, 'vertical_whitespace:bottom') || 'none';
    whitespace = ` whitespace-top-${top} whitespace-bottom-${bottom}`;
  }
  let extra = '';
  if (viewType === 'section') extra = ' section-title';
  if (viewType === 'section_centered') extra = ' section-title section-title-centered';
  if (viewType === 'title_centered') {
    extra = ' text-center';
    whitespace = '';
  }
  if (viewType === 'list_zigzag') extra = ' list-zigzag';
  if (viewType === 'list_accordion') extra = ' list-accordion';
  if (truthy(param(parameters, 'background_color:enabled')) && param(parameters, 'background_color:color') !== '') {
    extra += ` bg-color-${param(parameters, 'background_color:color')}`;
  }
  if (truthy(param(parameters, 'background_image:enabled')) && param(parameters, 'background_image:image') !== '') extra += ' with-bg-image';
  if (param(parameters, 'css_class') !== '') extra += ` ${param(parameters, 'css_class')}`;
  return `ngl-block ngl-${definition} ngl-vt-${viewType}${whitespace}${extra}`;
}

/** A template's truth: '', '0' and 'false' are false. */
export function truthy(value: string): boolean {
  return value !== '' && value !== '0' && value !== 'false';
}

/** `ng_blog_post` -> `ng-blog-post`, the class of an item view's article. */
export function classSlug(classIdentifier: string): string {
  return classIdentifier.replace(/_/g, '-');
}

/** `layout_2` -> `layout2` (media's `ristring('_','')`). */
export function layoutTypeClass(type: string): string {
  return type.replace(/_/g, '');
}

/** Escapes text for a `<script type="application/json">` body (no `</script>`, no HTML comment openers). */
export { extractThemeAssets, themeAssets, resetThemeCache, ageThemeCache, ThemeUnavailable, themeKey, keptThemeKey } from './theme.js';

export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/** PHP's urlencode(): spaces as +, and !'()*~ encoded as PHP does. */
export function phpUrlencode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`).replace(/%20/g, '+');
}

/** The parts of a layout's blocks that decide whether react_media can render the page as media does. */
export interface DeclineBlock {
  definition: string;
  viewType: string;
  collectionType: 'manual' | 'dynamic' | null;
  /** All items of the collection (LayoutBlock.totalCount); null when the API does not say. */
  total: number | null;
  parameters: Record<string, string>;
  items: readonly unknown[];
  children: readonly DeclineBlock[];
  /** The block's item view (BlockData.itemViewType); '' or absent for the definition's default. */
  itemViewType?: string;
}

/**
 * The item views (content/views.tsx ItemView) and the classes they draw as media's content/views/<view>/<class>.tpl
 * does: the pairs the gated pages show. Any other pair (a class drawn by media's generic <view>.tpl, a *_with_intro
 * view, a class with a template of its own not ported yet) sends the page to PHP (itemViewDecline()).
 */
const ITEM_VIEW_CLASSES = ['file', 'image', 'ng_article', 'ng_audio', 'ng_banner', 'ng_blog_post', 'ng_category', 'ng_contact_form', 'ng_gallery', 'ng_htmlbox', 'ng_landing_page', 'ng_news', 'ng_recipe', 'ng_video'];
// 'product': a class without templates of its own, drawn by media's generic <view>.tpl; it shows no image and no intro
const GENERIC_VIEW_CLASSES = ['product'];
export const PORTED_ITEM_VIEWS: Readonly<Record<string, readonly string[]>> = {
  overlay: ['image', 'ng_article', 'ng_banner', 'ng_blog_post', 'ng_gallery', 'ng_news', 'ng_recipe', 'ng_video'],
  standard: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  standard_with_intro: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  listitem: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  listitem_with_intro: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  line: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  line_with_intro: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
  mini: [...ITEM_VIEW_CLASSES, ...GENERIC_VIEW_CLASSES],
};

/**
 * What an item needs beyond the layout query's item for media's template of its view (content/views/<view>/<class>.tpl):
 * the intro (intro(): teaser_intro, else full_intro; a banner's description), the published date when publish_date is
 * empty (parts/time.tpl), an audio's image (it has no teaser image), a gallery's first image's name.
 */
export interface ItemExtraNeed {
  intro: boolean;
  published: boolean;
  image: boolean;
  childName: boolean;
}

const INTRO_FROM_EXTRA = ['ng_blog_post', 'ng_news', 'ng_category', 'ng_contact_form', 'ng_landing_page', 'ng_audio', 'ng_video', 'ng_banner'];

export function itemExtraNeed(view: string, classIdentifier: string, hasDate: boolean): ItemExtraNeed | null {
  const base = view.replace(/_with_intro$/, '');
  const withIntro = view.endsWith('_with_intro');
  // line templates write the intro always; standard and listitem with *_with_intro only
  const intro = INTRO_FROM_EXTRA.includes(classIdentifier) && (base === 'line' || withIntro) && !(base === 'listitem' && classIdentifier === 'ng_landing_page');
  const published = !hasDate && (classIdentifier === 'ng_blog_post' || classIdentifier === 'ng_news') && base !== 'overlay';
  const image = classIdentifier === 'ng_audio' && (base === 'standard' || base === 'mini');
  const childName = classIdentifier === 'ng_gallery' && (base === 'mini' || base === 'overlay');
  return intro || published || image || childName ? { intro, published, image, childName } : null;
}

/** The item view a block draws its items with (explayouts/Layout.tsx), or null for a block without item views. */
export function blockItemView(definition: string, viewType: string, itemViewType: string): string | null {
  if (definition === 'list') {
    const vt = viewType || 'list';
    if (vt === 'grid' || vt === 'grid_featured') return itemViewType || 'overlay';
    if (vt === 'mini') return 'mini';
    if (vt === 'list') return itemViewType || 'standard';
    return null;
  }
  if (definition === 'gallery' && viewType === 'sushi_bar') return itemViewType || 'overlay';
  return null;
}

/** Why a block's items are not drawn as media draws them (an item view / class pair not ported), or null. */
export function itemViewDecline(b: { definition: string; viewType: string; itemViewType?: string; items: readonly unknown[]; parameters?: Record<string, string> }): string | null {
  const view = blockItemView(b.definition, b.viewType, b.itemViewType ?? '');
  if (view === null) return null;
  const ported = PORTED_ITEM_VIEWS[view] ?? [];
  const classOf = (it: unknown) => (it !== null && typeof it === 'object' ? String((it as { classIdentifier?: unknown }).classIdentifier ?? '') : '');
  // the items Layout.tsx draws: the mini list its first six recipes, a plain list its first `limit` (ListItems)
  let shown = b.items.map(classOf);
  if (view === 'mini') shown = shown.filter((c) => c === 'ng_recipe').slice(0, 6);
  else if (b.definition === 'list' && (b.viewType || 'list') === 'list' && view.replace(/_with_intro$/, '') !== 'listitem') {
    const limit = Number(b.parameters?.['limit'] ?? '');
    if (limit > 0) shown = shown.slice(0, limit);
  }
  const other = shown.find((c) => !ported.includes(c));
  return other === undefined ? null : `item view not ported: ${view}/${other || '?'}`;
}

/**
 * Why a page's layout is left to the PHP design, or null when react_media renders it as media does:
 * - a full_view block on a page whose class has no full view here (a design override of its own, like a tour page);
 * - a dynamic collection with no items: an API without the page context (before Exponential's LayoutBlock.totalCount)
 *   runs a collection that follows the page's location (use current location, exclude current location, content by
 *   topic) without knowing the page, and answers none, while media renders the page's own items. An empty list
 *   rendered by PHP costs a little time; a wrong one costs the page.
 * - a paged dynamic collection without its total: media writes its pages and the "Load more" link from the total.
 */
export function layoutDeclineReason(zones: readonly { blocks: readonly DeclineBlock[] }[], hasFullView: boolean): string | null {
  const walk = (blocks: readonly DeclineBlock[]): string | null => {
    for (const b of blocks) {
      const unported = unportedBlock(b.definition, b.viewType);
      if (unported) return unported;
      const itemView = itemViewDecline(b);
      if (itemView) return itemView;
      if (b.definition === 'full_view' && !hasFullView) return 'full view not ported';
      if (b.collectionType === 'dynamic' && b.total === null && b.items.length === 0) return 'empty dynamic collection';
      if (b.collectionType === 'dynamic' && b.total === null && truthy(param(b.parameters, 'paged_collections:enabled'))) return 'paged collection without total';
      const inner = walk(b.children);
      if (inner) return inner;
    }
    return null;
  };
  for (const z of zones) {
    const r = walk(z.blocks);
    if (r) return r;
  }
  return null;
}

/** The layout query of @exponentialcms/layouts with each block's totalCount (Exponential with LayoutBlock.totalCount). */
export function withBlockTotals(query: string): string {
  return query.replace(/\bcollectionType\b(?! totalCount)/g, 'collectionType totalCount');
}

/** Every block's totalCount in a raw layout answer (zones, blocks, children at any depth), by block id. */
export function blockTotals(data: unknown, into: Map<number, number> = new Map()): Map<number, number> {
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      for (const x of v) walk(x);
      return;
    }
    if (v === null || typeof v !== 'object') return;
    const o = v as Record<string, unknown>;
    if (typeof o['id'] === 'number' && typeof o['totalCount'] === 'number') into.set(o['id'], o['totalCount']);
    for (const k of ['layout', 'zones', 'blocks', 'children']) if (k in o) walk(o[k]);
  };
  walk(data);
  return into;
}

/** list.tpl: the pages of a paged collection, its total over the items of the first page (1 without a total). */
export function totalPages(total: number | null, pageSize: number): number {
  if (total === null || pageSize <= 0 || total <= pageSize) return 1;
  return Math.ceil(total / pageSize);
}

/** media's ajax-load-more.js: the end point when the link names none (data-url, built by the page under its siteaccess). */
export const LOAD_MORE_ENDPOINT = '/ezjscore/call/expajaxloadmore::loadMore';

/**
 * The address of a page of a paged collection, as media's ajax-load-more.js builds it: the ezjscore call of explayouts
 * (expLayoutsAjaxLoadMoreServer::loadMore) with the block, the page and the page's node. The layout API has no paging
 * of a block's items, so the browser asks the same public end point media's script asks, and gets media's markup.
 */
export function loadMoreUrl(endpoint: string | null | undefined, blockId: string | number, page: number, nodeId: string | number): string {
  return `${endpoint || LOAD_MORE_ENDPOINT}::${encodeURIComponent(String(blockId))}::${encodeURIComponent(String(page))}?ContentType=json&node_id=${encodeURIComponent(String(nodeId))}`;
}

/** The HTML of an answer of the load-more end point ('' for none); an answer with an error_text is an error, as in media. */
export function loadMoreFragment(answer: unknown): string {
  if (answer === null || typeof answer !== 'object') return '';
  const a = answer as Record<string, unknown>;
  if (typeof a['error_text'] === 'string' && a['error_text'] !== '') throw new Error(a['error_text']);
  return typeof a['content'] === 'string' ? a['content'] : '';
}

/** Where a paged collection's navigation stands after a page came back (media: the next page, or hidden at the end). */
export function loadMoreNext(page: number, total: number, html: string): { page: number; done: boolean } {
  if (html.trim() === '' || page >= total) return { page, done: true };
  return { page: page + 1, done: false };
}

/** Whether a page may be asked at all (media hides the navigation of a link without block, node or a page in range). */
export function loadMoreAskable(blockId: string, nodeId: string, page: number, total: number): boolean {
  return blockId !== '' && nodeId !== '' && Number.isFinite(page) && page > 0 && page <= total;
}

/**
 * Where media appends a page: inside the list's ajax-container, but before the navigation for a grid (its container
 * is the bootstrap row of the first page; the page comes as a row of its own).
 */
export function loadMoreAppendsInside(containerClassName: string | null | undefined): boolean {
  return containerClassName != null && !/(^|\s)row(\s|$)/.test(containerClassName);
}

/** A block's link parameter (explayouts' expLayoutsLinkParameter): its type, value, suffix, in either stored shape. */
export interface BlockLink {
  type: string;
  value: string;
  suffix: string;
  newWindow: boolean;
}

export function blockLink(parameters: Record<string, string>): BlockLink {
  let value = param(parameters, 'link').trim();
  let type = param(parameters, 'link:link_type');
  let suffix = param(parameters, 'link:link_suffix');
  let newWindow = param(parameters, 'link:new_window') === '1';
  // the shape the reference installation exported: JSON with its own type and suffix
  if (value.startsWith('{')) {
    try {
      const d = JSON.parse(value) as Record<string, unknown>;
      if (d && typeof d === 'object' && 'link' in d) {
        value = typeof d['link'] === 'string' ? d['link'].trim() : '';
        if (type === '' && typeof d['link_type'] === 'string') type = d['link_type'];
        if (suffix === '' && typeof d['link_suffix'] === 'string') suffix = d['link_suffix'];
        if (!newWindow) newWindow = d['new_window'] === true;
      }
    } catch {
      /* a plain value */
    }
  }
  return { type, value, suffix: suffix.trim(), newWindow };
}

/** The node a link value names (exp-remote-location://<remote id>, ezlocation://<node id>), or null. */
export function linkReference(value: string): { remoteId: string } | { nodeId: number } | null {
  const r = /^exp-remote-location:\/\/(\S+)$/i.exec(value.trim());
  if (r && r[1]) return { remoteId: r[1] };
  const n = /^ezlocation:\/\/(\d+)$/i.exec(value.trim());
  if (n && n[1]) return { nodeId: Number(n[1]) };
  return null;
}

/**
 * The href of a link as media writes it (expLayoutsLinkParameter::href(), then |ezurl): a mailto: or tel: address, a
 * URL as given, a path inside the siteaccess, a referenced node at its alias (`resolved`: null when it names none, or
 * undefined for a reference not looked up). An empty string when there is no link or it would run script.
 */
export function linkHref(link: BlockLink, prefix: string, resolved?: string | null): string {
  if (link.value === '') return '';
  let href: string;
  if (link.type === 'email') href = link.value.startsWith('mailto:') ? link.value : `mailto:${link.value}`;
  else if (link.type === 'phone') href = link.value.startsWith('tel:') ? link.value : `tel:${link.value}`;
  else if (linkReference(link.value)) {
    if (resolved === null || resolved === undefined) return '';
    href = aliasHref(prefix, resolved);
  } else href = /^[a-z][a-z0-9+.-]*:/i.test(link.value) || link.value.startsWith('//') ? link.value : siteHref(prefix, link.value);
  href = link.suffix === '' ? href : href + link.suffix;
  return /^\s*(?:javascript|vbscript|data):/i.test(href) ? '' : href;
}

/** explayouts' button block: the CSS class of its style. */
export function buttonClass(style: string): string {
  switch (style || 'default_button') {
    case 'default_button':
      return 'btn btn-default';
    case 'highlighted_button':
    case 'primary':
      return 'btn btn-primary';
    case 'link':
      return 'link';
    default:
      return style.replace(/[^A-Za-z0-9_ -]/g, '').trim();
  }
}

/** The block definitions and view types react_media renders as media does; any other block leaves the page to PHP. */
const RENDERED_BLOCKS: Record<string, readonly string[] | null> = {
  tpl_block: null,
  exp_component_hero: ['hero_style_1', 'hero_style_2', 'hero_style_3'],
  exp_component_lead: ['lead_style_1', 'lead_style_2'],
  exp_component_quote: ['quote_style_1'],
  exp_component_logos: ['logos_style_1', 'logos_style_2'],
  exp_component_features: ['features_style_1', 'features_style_2', 'features_style_3', 'features_style_4', 'features_style_5', 'features_style_6', 'features_style_7'],
  exp_component_about: ['about_style_1', 'about_style_2', 'about_style_3', 'about_style_4', 'about_style_5'],
  title: null,
  rich_text: null,
  column: null,
  two_columns: null,
  full_view: null,
  button: null,
  list: ['', 'list', 'grid', 'grid_featured', 'mini', 'list_zigzag', 'list_accordion'],
  gallery: ['sushi_bar', 'slider', 'thumb_gallery', 'grid_gallery'],
  product_highlight: null,
};

/** Why react_media cannot render a block as media does (its definition or view type is not ported), or null. */
export function unportedBlock(definition: string, viewType: string): string | null {
  if (definition === '') return null;
  if (!(definition in RENDERED_BLOCKS)) return `block not ported: ${definition}`;
  const views = RENDERED_BLOCKS[definition];
  return views && !views.includes(viewType) ? `block not ported: ${definition}/${viewType}` : null;
}

/** A video's type as media's templates read it (the selection's text): a string, or the first selected value. */
export function videoType(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.find((v): v is string => typeof v === 'string') ?? '';
  return '';
}

/**
 * The preview views/{overlay,standard}/ng_video.tpl write: the YouTube thumbnail when the type is YouTube, else the
 * poster, else the YouTube thumbnail of the identifier; null when there is none.
 */
export function videoPreview(video: { type: string; identifier: string; poster: string | null }): 'youtube' | 'poster' | null {
  if (video.type.includes('youtube') && video.identifier !== '') return 'youtube';
  if (video.poster) return 'poster';
  return video.identifier !== '' ? 'youtube' : null;
}

/** layout_title(): a block's heading with the {{ topic_tag }} placeholder of imported layouts set to the page's name. */
export function layoutTitle(title: string, pageName: string): string {
  return title.replace(/\{\{\s*topic_tag\s*\}\}/g, pageName);
}

/**
 * redirect_to_site_root() (media's full view of ng_person): '/' through eZURI::transformURI(), made absolute by
 * eZHTTPTool::redirect(): the siteaccess prefix without a trailing slash, or '/' for a siteaccess without one.
 */
export function siteRootUrl(config: Pick<ServiceConfig, 'siteUrl' | 'prefix'>): string {
  return `${config.siteUrl}${config.prefix === '' ? '/' : config.prefix}`;
}

/** The body eZHTTPTool::redirect() sends with a redirect (the address through htmlspecialchars, ENT_QUOTES). */
export function redirectBody(location: string): string {
  const u = location.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<HTML><HEAD>\n<META HTTP-EQUIV="Refresh" Content="0;URL=${u}">\n<META HTTP-EQUIV="Location" Content="${u}">\n</HEAD><BODY></BODY></HTML>`;
}

/**
 * ngsite_topic_path(): a main topic links the ng_topic page that carries its keyword (the lowest node id first),
 * else the tag's own page. `data` is the answer of the topics query: topics.children.edges[].node with urlAlias,
 * location.id and topic[].keyword. Returns keyword -> address in the siteaccess.
 */
export function topicPaths(data: unknown, prefix: string): Map<string, string> {
  const o = (v: unknown): Record<string, unknown> | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
  const found: { keyword: string; id: number; href: string }[] = [];
  const edges = o(o(o(data)?.['topics'])?.['children'])?.['edges'];
  for (const e of Array.isArray(edges) ? (edges as unknown[]) : []) {
    const n = o(o(e)?.['node']);
    const alias = n && typeof n['urlAlias'] === 'string' ? n['urlAlias'] : '';
    if (!n || alias === '') continue;
    const rawId = o(n['location'])?.['id'];
    const id = typeof rawId === 'number' ? rawId : Number.MAX_SAFE_INTEGER;
    for (const t of Array.isArray(n['topic']) ? (n['topic'] as unknown[]) : []) {
      const k = o(t)?.['keyword'];
      const keyword = typeof k === 'string' ? k.trim() : '';
      if (keyword !== '') found.push({ keyword, id, href: aliasHref(prefix, alias) });
    }
  }
  const map = new Map<string, string>();
  for (const f of found.sort((a, b) => a.id - b.id)) if (!map.has(f.keyword)) map.set(f.keyword, f.href);
  return map;
}

/**
 * The header anchors of rich text as media writes them: the API names them after the field (eztoc794_1), media's
 * attribute_view_gui without it (eztoc1, eztoc1_2; ezxmltags/header.tpl). The API's anchors always carry the field id.
 */
/**
 * pagelayout/head/meta.tpl's description from an intro's HTML: tags replaced by spaces, whitespace collapsed
 * (simplify), then eZ's shorten(160): a longer text is cut to 157 characters, trimmed, and ends with "...".
 */
/** Whether rich text holds any text (an empty field's markup does not count, as the kernel's has_content). */
export function hasText(h: string | null | undefined): boolean {
  return !!h && h.replace(/<[^>]+>/g, ' ').trim() !== '';
}

export function metaDescription(html: string | null, fallback: string): string {
  if (!html) return fallback;
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (text.trim() === '') return fallback;
  return text.length > 160 ? `${text.slice(0, 157).trim()}...` : text;
}

export function tocAnchors(h: string): string {
  return h.replace(/(\b(?:name|id)="|href="#)eztoc\d+_(?=\d)/g, '$1eztoc');
}

/**
 * PHP's strip_tags() on a field's stored text (`$attribute.data_text|strip_tags`, as media prints rich text in a form):
 * the tags, processing instructions and comments go, the text stays as it is stored (entities included: it is HTML).
 */
export function stripTags(stored: string): string {
  return stored.replace(/<\?[\s\S]*?\?>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '');
}

/** The answer of the embed form's fetch(): what the script does with it (media's utilities/form/submit.js). */
export type EmbedAnswer = 'challenge' | 'page' | 'fragment' | 'failed';

/**
 * The request shield's browser check (429 with X-RS: challenge ...) is passed by a normal form post; a whole page (the
 * result page content/collectedinfo the kernel redirects to) is opened; a fragment (the form with its messages) takes
 * the form's place.
 */
export function embedAnswer(status: number, shieldHeader: string | null, ok: boolean, text: string | null): EmbedAnswer {
  if (status === 429 && /challenge/i.test(shieldHeader ?? '')) return 'challenge';
  if (!ok) return 'failed';
  return /^\s*(<!doctype|<html)/i.test(text ?? '') ? 'page' : 'fragment';
}


/** A page of a module that react_media draws itself: the kind of page and the last element of media's path (the title). */
export interface ModuleRoute {
  kind: ModuleKind;
  title: string;
  /** kind orderview: the order of shop/orderview/<id> */
  orderId?: number;
  /** kind error: what media's error/parts/page.tpl shows */
  error?: SiteError;
}

/** media's error/parts/page.tpl: the one look every error page shares, with what error/kernel/<n>.tpl passes in. */
export interface SiteError {
  /** the HTTP status of the page */
  status: number;
  code: string;
  title: string;
  message: string;
  search: boolean;
  actions: Array<'home' | 'sitemap' | 'back'>;
  /** the "Technical details" box, label and value */
  details: Array<[string, string]>;
}

/**
 * The error page media shows for an address the kernel answers with this kernel error (view.resolve's kernelError),
 * or null for those react_media leaves to PHP: kernel 1 (the sign-in form carries a passkey challenge of the
 * visitor's session; signed in, the page names the account), and anything not stated.
 *   20 error/kernel/20.tpl: nothing at the address; the details name its first part, as the kernel reads it (the module)
 *    3 error/kernel/3.tpl: a location that is not there
 */
/**
 * The cache tags a page that has content keeps from its page query: without those of the view.resolve asked with it
 * (exp-routing, exp-content-<id>), which only an address without content needs. Every content event purges
 * exp-routing, and a page tagged with it would be drawn again after every publish anywhere on the site.
 */
export function withoutRoutingTags(tags: readonly string[]): string[] {
  return tags.filter((t) => t !== 'exp-routing' && !/^exp-content-\d+$/.test(t));
}

/**
 * Modules media's PHP serves that the API's view.resolve does not know (its request does not load the siteaccess's
 * access extensions, so it answers "module not found", kernel 20): info-collection of sevenx_themes_media (the lead
 * form's pop-up and its submit). exp:react:config adds every module PHP finds for the siteaccess (phpModules).
 */
export const PHP_MODULES: readonly string[] = ['info-collection'];

/** Whether the first part of an address names one of the modules (case as written in module.ini). */
export function isPhpModulePath(alias: string, modules: readonly string[]): boolean {
  const first = alias.replace(/^\/+/, '').split('/')[0] ?? '';
  return first !== '' && modules.includes(first);
}

export function kernelErrorPage(kind: string, kernelError: number | null, alias: string, phpModules: readonly string[] = PHP_MODULES): SiteError | null {
  if (kind !== 'notFound') return null;
  // a module of the site's PHP that the API does not see is not a 404: PHP answers it
  if (kernelError === 20 && isPhpModulePath(alias, phpModules)) return null;
  if (kernelError === 20) {
    const part = alias.split('/')[0] ?? '';
    return {
      status: 404,
      code: '404',
      title: "We couldn't find that page",
      message: "The address doesn't match any page on this site. It may have a typo, or the link that brought you here may be out of date.",
      search: true,
      actions: ['home', 'sitemap', 'back'],
      details: [['Error', 'kernel 20 (module not found)'], ...(part !== '' ? [['Address part', part] as [string, string]] : [])],
    };
  }
  if (kernelError === 3) {
    return {
      status: 404,
      code: '404',
      title: "This page isn't available",
      message: 'It may have been unpublished, removed or moved. Try a search, or have a look at what else is on the site.',
      search: true,
      actions: ['home', 'sitemap', 'back'],
      details: [['Error', 'kernel 3 (not available)']],
    };
  }
  return null;
}

/**
 * The pages of modules the service renders, by their address in the siteaccess (no view parameters, no query string).
 * user/login, user/edit and user/register are drawn for one session (SESSION_KINDS): what they show comes from the
 * session end point (accountForms) with the visitor's own cookie (the passkey challenge, the form token, the draft
 * account of the session), and is never cached. content/search carries its search as view parameters
 * (takesViewParameters(), searchViewPath()); its page comes from the API's search.page (module/search.ts).
 */
const MODULE_PAGES: Record<string, ModuleRoute> = {
  'user/forgotpassword': { kind: 'forgotpassword', title: 'Forgot password' },
  'user/login': { kind: 'login', title: 'Login' },
  'user/edit': { kind: 'profile', title: 'User profile' },
  'user/register': { kind: 'register', title: 'Register' },
  // the basket, under the view name shop.ini BasketViewName gives (shop/basket or shop/cart): media's empty basket for a
  // visitor without a session (the kernel keeps a basket per session), the session's basket for anyone with one
  'shop/basket': { kind: 'basket', title: 'Cart' },
  'shop/cart': { kind: 'basket', title: 'Cart' },
  // a signed-in user's wish list; everyone else gets the PHP page
  'shop/wishlist': { kind: 'wishlist', title: 'Wishlist' },
  // the checkout (accountForms.shop: the kernel runs the same steps as these PHP views, the forms post to them):
  // the account form, the order to confirm, the checkout itself (a redirect to the receipt, or the kernel's page)
  'shop/userregister': { kind: 'userregister', title: 'Enter account information' },
  'shop/confirmorder': { kind: 'confirmorder', title: 'Confirm order' },
  'shop/checkout': { kind: 'checkout', title: '' },
  // content/search.tpl of media: the search as view parameters (searchViewPath()), from the API's search.page
  'content/search': { kind: 'search', title: 'Search' },
};

/** The page modules switched on in site.config.json (enabledModules), e.g. shop/basket for the session's basket. */
export function moduleEnabled(enabled: readonly string[] | undefined, module: string): boolean {
  return Array.isArray(enabled) && enabled.includes(module);
}

/** The module page at this address, when it is switched on (site.config.json enabledModules); else PHP draws it. */
export function moduleRoute(alias: string, enabled: readonly string[] | undefined): ModuleRoute | null {
  // shop/orderview/<order id>: an order, when the session may see it (switched on as shop/orderview)
  const order = ORDER_VIEW.exec(alias);
  if (order) return moduleEnabled(enabled, 'shop/orderview') ? { kind: 'orderview', title: 'Order', orderId: Number(order[1]) } : null;
  if (!Object.prototype.hasOwnProperty.call(MODULE_PAGES, alias) || !moduleEnabled(enabled, alias)) return null;
  return MODULE_PAGES[alias] ?? null;
}

/** shop/orderview/<order id> */
const ORDER_VIEW = /^shop\/orderview\/([1-9][0-9]{0,9})$/;

/** A visitor with a session (signed in, or a session the kernel started): its forms need the kernel's form token. */
export function hasSession(cookie: string): boolean {
  return /(?:^|;\s*)(eZSESSID[^=]*|is_logged_in)=/.test(cookie);
}

/** The views of a node that react_media draws without a layout: node/view/sitemap.tpl and node/view/tagcloud.tpl. */
export type NodeView = 'sitemap' | 'tagcloud';

export interface NodeViewRoute {
  view: NodeView;
  nodeId: number;
}

/**
 * `content/view/sitemap/<node id>` and `content/view/tagcloud/<node id>` (the user menu's Sitemap and Tag cloud),
 * each when switched on (enabledModules "content/view/sitemap", "content/view/tagcloud"); with view parameters (the sitemap's `(offset)` pages) the server leaves them to PHP before this is asked.
 */
export function nodeViewRoute(alias: string, enabled: readonly string[] | undefined): NodeViewRoute | null {
  const m = /^content\/view\/(sitemap|tagcloud)\/([1-9][0-9]{0,9})$/.exec(alias);
  if (!m || !m[1] || !m[2] || !moduleEnabled(enabled, `content/view/${m[1]}`)) return null;
  return { view: m[1] as NodeView, nodeId: Number(m[2]) };
}

/**
 * The size class of a tag of the tag cloud, as eztags' tagcloud.tpl writes it: the font size (100 to 200 percent)
 * in steps of 10 percent, eztags-cloud-size-0 to eztags-cloud-size-10.
 */
export function tagCloudSizeClass(fontSize: number): string {
  // eZ template round(): half away from zero, as PHP's round()
  const step = Math.min(10, Math.max(0, Math.sign((fontSize - 100) / 10) * Math.round(Math.abs((fontSize - 100) / 10))));
  return `eztags-cloud-size-${step}`;
}

/**
 * The font size eztags writes into data-font-size: PHP prints the float of normalizeTagCounts() with up to 14
 * significant digits (precision=14), so 106.66666666667 and 150, never 150.0.
 */
export function phpFloat(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toPrecision(14)));
}

/**
 * A module page or node view that is not switched on (enabledModules): PHP draws it at once, even when the page cache
 * still holds a copy from before it was switched off.
 */
export function moduleSwitchedOff(alias: string, enabled: readonly string[] | undefined): boolean {
  const view = /^content\/view\/(sitemap|tagcloud)\/[1-9][0-9]{0,9}$/.exec(alias);
  if (view) return !moduleEnabled(enabled, `content/view/${view[1]}`);
  if (alias === 'shop/orderview' || alias.startsWith('shop/orderview/')) return !moduleEnabled(enabled, 'shop/orderview');
  return Object.prototype.hasOwnProperty.call(MODULE_PAGES, alias) && !moduleEnabled(enabled, alias);
}

/**
 * The kernel's edit form (content/edit/<object id>[/<version>[/<language>[/<from language>]]], and content/edit on its
 * own): a form of one session, bound to its draft and form token. It stays the PHP design's, as media's content/edit/edit.tpl,
 * and is handed to PHP before any API lookup, so an edit address never costs a render, a cache entry or a warm-up.
 */
export function isEditAddress(alias: string): boolean {
  return /^content\/edit(?:\/|$)/.test(alias);
}

/** The draft an edit form address names: content/edit/<object id>/<version>/<language>, nothing more. */
export interface EditFormAddress {
  objectId: number;
  version: number;
  language: string;
}

/**
 * The edit form React may draw (enabledModules "content/edit"): the address the kernel redirects to once it has opened
 * the draft, content/edit/<object id>/<version>/<language>. content/edit/<id> (opening the draft, a redirect), a
 * translation (a from language), view parameters and anything else stay PHP's.
 */
export function editFormAddress(alias: string, enabled: readonly string[] | undefined): EditFormAddress | null {
  if (!moduleEnabled(enabled, 'content/edit')) return null;
  const m = /^content\/edit\/([1-9][0-9]{0,9})\/([1-9][0-9]{0,9})\/([a-z]{3}-[A-Z]{2})$/.exec(alias);
  return m ? { objectId: Number(m[1]), version: Number(m[2]), language: m[3] as string } : null;
}

/** The classes whose edit form React draws (every datatype of the class drawn as media's template draws it). */
export const EDIT_FORM_CLASSES: readonly string[] = ['ng_htmlbox'];

/** The datatypes the edit form draws: a class with any other field keeps PHP's form. */
export const EDIT_FORM_DATATYPES: readonly string[] = ['ezstring', 'eztext', 'xrowmetadata'];

/** The module pages drawn for one session: never cached, read with the visitor's cookie, Set-Cookie passed on. */
export const SESSION_KINDS: readonly ModuleKind[] = ['login', 'profile', 'register', 'basket', 'wishlist', 'userregister', 'confirmorder', 'checkout', 'orderview'];

/** The checkout pages: the kernel runs their views' steps when they are read, so a HEAD request is left to PHP. */
export const CHECKOUT_KINDS: readonly ModuleKind[] = ['userregister', 'confirmorder', 'checkout', 'orderview'];

/** The kernel's is_logged_in cookie: a signed-in visitor. */
export function isSignedIn(cookie: string): boolean {
  return /(?:^|;\s*)is_logged_in=true(?:;|$)/.test(cookie);
}

/**
 * An address of the kernel's end points under the siteaccess prefix, never a page (pure): the API (graphql/token,
 * graphql/query, api/...), the editor sidebar's API (expwt/...), ezjscore and the layout editor's API. PHP answers them
 * at once, before any session check: the service's own session calls go through this prefix, and a check that waited
 * for itself held such a call until the front's timeout.
 */
export function isServiceAddress(alias: string): boolean {
  return /^(graphql|api|expwt|ezjscore|explayouts_ui_api)(\/|$)/.test(alias);
}

/**
 * Whether a page in the browser was drawn for another kind of visitor than the one looking at it now (pure). A page of
 * the shared cache (no account) is drawn for visitors who are not signed in; a signed-in visitor's page (one drawn for
 * the session, with the account) is never kept. So: signed in now and no account on the page (a copy from before the
 * sign-in, from the browser's cache or its back-forward cache), or signed out now and an account on it.
 */
export function drawnForOtherVisitor(page: { account?: unknown }, cookie: string): boolean {
  const hasAccount = page.account !== null && page.account !== undefined;
  return isSignedIn(cookie) !== hasAccount;
}

/**
 * The address the header's "Administration" opens for a siteaccess (siteaccess_href() of media under URI matching:
 * the siteaccess's name as the first element, from the installation's root).
 */
export function adminHref(siteaccess: string | null): string | null {
  return siteaccess && /^[A-Za-z0-9_-]+$/.test(siteaccess) ? `/${siteaccess}/` : null;
}

/**
 * An image address of the API as media writes it: without the host, and a signed variation (content/image/...) inside
 * the siteaccess as ezroot puts it (`/react/content/image/...`); a storage path (/var/...) stays outside it.
 */
export function imageHref(url: string, origin: string, prefix: string): string {
  if (url === '') return '';
  const path = stripOrigin(url, origin);
  return path.startsWith('/content/image/') ? `${prefix}${path}` : path;
}

/** An amount as media's `|l10n( 'currency' )` writes it for the site's language ("$1,234.50"); empty for none. */
export function formatMoney(amount: number | null | undefined, currency: string, language: string): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return '';
  try {
    return new Intl.NumberFormat(language, { style: 'currency', currency: currency || 'USD' }).format(amount);
  } catch {
    return amount.toFixed(2);
  }
}

/** A basket line of commerce.basket.get (CommerceLine), as far as media's basket shows it. */
export interface ApiBasketLine {
  id: number;
  nodeId: number | null;
  name: string;
  count: number;
  unitIncVat: number | null;
  vatPercent: number | null;
  discountPercent: number | null;
  totalIncVat: number | null;
  totalExVat: number | null;
  options: { name: string; value: string; additionalPrice: number | null }[];
}

/** commerce.basket.get (CommerceBasket), as far as media's basket shows it. */
export interface ApiBasket {
  currency: string;
  vatKnown: boolean;
  lines: ApiBasketLine[];
  totals: { totalIncVat: number | null; totalExVat: number | null; shippingIncVat: number | null; shippingExVat: number | null };
}

/** media's basket (shop/basket.tpl) as text: every amount formatted, the VAT as the template writes it. */
export interface BasketView {
  vatKnown: boolean;
  lines: {
    id: number;
    href: string;
    name: string;
    count: number;
    vat: string;
    priceIncVat: string;
    discount: string;
    totalExVat: string;
    totalIncVat: string;
    options: { name: string; value: string; price: string }[];
  }[];
  subtotalExVat: string;
  subtotalIncVat: string;
}

function percent(n: number | null): string {
  return n === null ? '0' : String(Math.round(n * 100) / 100);
}

/** The view of a basket, or null when the page needs what the API does not give (a shipping line: its handler's link). */
export function basketView(basket: ApiBasket, prefix: string, language: string, aliases: ReadonlyMap<number, string> = new Map()): BasketView | null {
  if (basket.totals.shippingIncVat !== null) return null;
  const money = (n: number | null) => formatMoney(n, basket.currency, language);
  return {
    vatKnown: basket.vatKnown,
    lines: basket.lines.map((l) => ({
      id: l.id,
      href: lineHref(prefix, l.nodeId, aliases),
      name: l.name,
      count: l.count,
      // ne( vat_value, -1 ): the VAT of a line is unknown until the buyer's country is
      vat: l.vatPercent === null || l.vatPercent === -1 ? 'Unknown' : `${percent(l.vatPercent)} %`,
      priceIncVat: money(l.unitIncVat),
      discount: `${percent(l.discountPercent)}%`,
      totalExVat: money(l.totalExVat),
      totalIncVat: money(l.totalIncVat),
      options: l.options.map((o) => ({ name: o.name, value: o.value, price: money(o.additionalPrice) })),
    })),
    subtotalExVat: money(basket.totals.totalExVat),
    subtotalIncVat: money(basket.totals.totalIncVat),
  };
}

/** commerce.wishlist.get (CommerceWishlist), as far as media's wish list shows it. */
export interface ApiWishlist {
  items: { id: number; nodeId: number | null; name: string; count: number; options: { name: string; value: string; additionalPrice: number | null }[] }[];
}

/** media's wish list (shop/wishlist.tpl) as text. */
export interface WishlistView {
  items: { id: number; href: string; name: string; count: number; options: string[] }[];
}

/** The view of a wish list; an option shows its price only when it has one ({if $option.price|ne( 0 )}). */
export function wishlistView(list: ApiWishlist, prefix: string, currency: string, language: string, aliases: ReadonlyMap<number, string> = new Map()): WishlistView {
  return {
    items: list.items.map((it) => ({
      id: it.id,
      href: lineHref(prefix, it.nodeId, aliases),
      name: it.name,
      count: it.count,
      options: it.options.map((o) => `${o.name}: ${o.value}${o.additionalPrice ? ` (${formatMoney(o.additionalPrice, currency, language)})` : ''}`),
    })),
  };
}

/**
 * A product's address as media writes it ({concat( '/content/view/full/', node_id, '/' )|ezurl}: the URL translator
 * gives the node's alias): the alias when the API gave one, else the system address.
 */
export function lineHref(prefix: string, nodeId: number | null, aliases: ReadonlyMap<number, string>): string {
  const alias = nodeId !== null ? aliases.get(nodeId) : undefined;
  return aliasHref(prefix, alias !== undefined && alias !== '' ? alias : `content/view/full/${nodeId ?? 0}`);
}

/**
 * A module's page drawn without a node (search, sign-in, basket ...): media's pagelayout then has no $node, which
 * shapes its head (share_metadata() without a node; no image preload). The site map and the tag cloud are views of a
 * node and are not.
 */
export function pageWithoutNode(module: { kind: string } | null | undefined): boolean {
  return !!module && module.kind !== 'sitemap' && module.kind !== 'tagcloud';
}

/** A value as an HTML attribute value, as |wash writes it. */
export function htmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#039;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The module page whose address may carry view parameters (the search: /content/search/(text)/easter/(offset)/10). */
export function takesViewParameters(alias: string): boolean {
  return alias === 'content/search';
}

/**
 * The view parameters of a search address as the kernel hands them to content/search, in the order of the address:
 * "/(text)/easter/(offset)/10". The values keep the kernel's own escapes ("~20"); a "/" inside one (an address with
 * %2F) is written as "~2F", as expViewParameters::escape() writes it, so the value stays one parameter.
 */
export function searchViewPath(viewParameters: Record<string, string>): string {
  return Object.entries(viewParameters)
    .map(([name, value]) => `/(${name})/${value.replace(/\//g, '~2F')}`)
    .join('');
}

/** PHP's trim() with its default characters. */
export function phpTrim(value: string): string {
  return value.replace(/^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g, '');
}

/** The template operator shorten( length ) (right, "..."): counted in characters, as mb_strlen and mb_substr count. */
export function shorten(value: string, length: number, append = '...'): string {
  const chars = Array.from(value);
  if (chars.length <= length) return value;
  const chop = length - Array.from(append).length;
  const kept = phpTrim(chars.slice(0, chop).join(''));
  return chars.length > chop ? kept + append : kept;
}

/** The template operator view_parameter (expViewParameters::encode()): a value as one segment of an address. */
export function viewParameter(value: string): string {
  let escaped: string;
  if (value === '.' || value === '..') escaped = '~2E'.repeat(value.length);
  else escaped = value.replace(/[~/()%+\\?#\x00-\x1F\x7F]/g, (c) => `~${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`);
  const raw = encodeURIComponent(escaped).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return raw.replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%40/g, '@').replace(/%3D/g, '=').replace(/%21/g, '!').replace(/%2A/g, '*');
}

/** What a checkout page draws (accountForms.shop), or where it redirects. */
export interface CheckoutForms {
  shopAccount?: ShopAccountForm;
  shopStep?: ShopStepView;
  redirect?: string;
  title?: string;
}

type ShopRaw = Record<string, unknown>;
const shopObj = (v: unknown): ShopRaw | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as ShopRaw) : null);
const shopStr = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const shopNum = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The kinds of accountForms.shop and the field each reads. */
const SHOP_STEP_FIELD: Partial<Record<ModuleKind, string>> = { confirmorder: 'confirmOrder', checkout: 'checkout', orderview: 'orderView' };

/**
 * What a checkout page draws, from accountForms.shop (pure). The kernel has run the view's own steps by then (the
 * basket's prices, the confirm order or checkout operation), so every answer the PHP view can draw is drawn here
 * too: the order, a redirect, the kernel's page ('' for an empty one). Left to PHP: a page the user may not
 * open (null), an order view the session may not see (the kernel's error page), an order of another account handler
 * than ez (its own template draws the customer): { pass: reason }. PHP then runs the steps once more, as a reload of
 * the page would.
 */
export function checkoutAnswer(kind: ModuleKind, shop: ShopRaw | null, prefix: string): CheckoutForms | { pass: string } {
  if (kind === 'userregister') {
    const a = shopObj(shop?.['account']);
    if (!a) return { pass: 'checkout: the account form is not open to this user' };
    const text = (k: string): string => shopStr(a[k]) ?? '';
    return {
      shopAccount: {
        firstName: text('firstName'), lastName: text('lastName'), email: text('email'), street1: text('street1'), street2: text('street2'), zip: text('zip'),
        city: text('city'), state: text('state'), phone: text('phone'), country: text('country'), comment: text('comment'),
        countryGroups: (Array.isArray(a['countryGroups']) ? (a['countryGroups'] as unknown[]) : []).flatMap((g) => {
          const o = shopObj(g);
          if (!o) return [];
          const countries = (Array.isArray(o['countries']) ? (o['countries'] as unknown[]) : []).flatMap((c) => {
            const co = shopObj(c);
            return co ? [{ alpha2: shopStr(co['alpha2']) ?? '', name: shopStr(co['name']) ?? '', repeated: co['repeated'] === true }] : [];
          });
          return [{ label: shopStr(o['label']) ?? '', countries }];
        }),
      },
    };
  }
  const field = SHOP_STEP_FIELD[kind];
  if (!field) return {};
  const step = shopObj(shop?.[field]);
  if (!step) return { pass: `checkout: ${kind} is not open to this user` };
  const path = (Array.isArray(step['path']) ? (step['path'] as unknown[]) : []).filter((t): t is string => typeof t === 'string');
  const title = path.length > 0 ? (path[path.length - 1] ?? '') : '';
  const stepKind = shopStr(step['kind']);
  if (stepKind === 'redirect') {
    const to = shopStr(step['redirect']);
    if (!to) return { pass: `checkout: ${kind} redirects nowhere` };
    return { redirect: to, title };
  }
  if (stepKind === 'empty') return { shopStep: { order: null, html: '' }, title };
  if (stepKind === 'content') return { shopStep: { order: null, html: shopStr(step['html']) ?? '' }, title };
  if (stepKind === 'order') {
    const order = shopOrder(shopObj(step['order']), prefix);
    if (!order) return { pass: `checkout: ${kind} of an order of another account handler` };
    return { shopStep: { order, html: null }, title };
  }
  return { pass: `checkout: ${kind} answers ${stepKind ?? 'nothing'} (the kernel's page)` };
}

/** accountForms.shop's order (pure); null without the ez account handler's customer. */
export function shopOrder(o: ShopRaw | null, prefix: string): ShopOrderView | null {
  const account = shopObj(o?.['account']);
  if (!o || !account) return null;
  const text = (r: ShopRaw, k: string): string => shopStr(r[k]) ?? '';
  const list = (k: string): ShopRaw[] => (Array.isArray(o[k]) ? (o[k] as unknown[]) : []).flatMap((x) => (shopObj(x) ? [shopObj(x) as ShopRaw] : []));
  return {
    id: shopNum(o['id']) ?? 0,
    orderNr: shopNum(o['orderNr']) ?? 0,
    statusName: text(o, 'statusName'),
    account: {
      firstName: text(account, 'firstName'), lastName: text(account, 'lastName'), email: text(account, 'email'), phone: text(account, 'phone'),
      street1: text(account, 'street1'), street2: text(account, 'street2'), zip: text(account, 'zip'), city: text(account, 'city'),
      state: text(account, 'state'), country: text(account, 'country'), comment: text(account, 'comment'),
    },
    productItems: list('productItems').map((i) => {
      const alias = shopStr(i['urlAlias']);
      return {
        id: shopNum(i['id']) ?? 0,
        name: text(i, 'name'),
        href: alias === null ? null : aliasHref(prefix, alias),
        count: text(i, 'count'), vat: text(i, 'vat'), discount: text(i, 'discount'),
        priceIncVat: text(i, 'priceIncVat'), totalPriceExVat: text(i, 'totalPriceExVat'), totalPriceIncVat: text(i, 'totalPriceIncVat'),
        options: (Array.isArray(i['options']) ? (i['options'] as unknown[]) : []).flatMap((x) => {
          const op = shopObj(x);
          return op ? [{ name: text(op, 'name'), value: text(op, 'value'), price: text(op, 'price') }] : [];
        }),
      };
    }),
    orderItems: list('orderItems').map((i) => ({ description: text(i, 'description'), priceExVat: text(i, 'priceExVat'), priceIncVat: text(i, 'priceIncVat') })),
    productTotalExVat: text(o, 'productTotalExVat'),
    productTotalIncVat: text(o, 'productTotalIncVat'),
    totalExVat: text(o, 'totalExVat'),
    totalIncVat: text(o, 'totalIncVat'),
    history: list('history').map((h) => ({ modified: text(h, 'modified'), statusName: text(h, 'statusName') })),
  };
}

/* The showcase blocks (product highlight, zigzag and accordion lists, slider, thumb and grid galleries): what their
   items read beyond the layout query's item, and when media draws them with what is not ported here. showcase-data.ts
   asks the API; explayouts/showcase.tsx draws them. */

/** A page media draws with what is not ported here (the page goes to PHP). */
export class ShowcaseDeclined extends Error {}

export interface FocalPoint {
  x: number;
  y: number;
}

/** An image field in the aliases the gallery templates read: i1320 and i320 (else the original), the original's size. */
export interface ShowcaseImage {
  i1320: string | null;
  i320: string | null;
  original: string | null;
  width: number | null;
  height: number | null;
  focal1320: FocalPoint | null;
  focal320: FocalPoint | null;
}

/** content/parts/product_buy_form.tpl's price, as `|l10n( 'currency' )` and the ngsite texts write it. */
export interface ShowcasePrice {
  now: string;
  /** the price before the reader's discount (has_discount), else null */
  was: string | null;
  /** "Save 10%" with a discount, else null */
  save: string | null;
  /** "Includes 25% VAT" when VAT applies, else null */
  vat: string | null;
}

export interface ShowcaseProduct {
  number: string | null;
  introHtml: string | null;
  /** the first related image's i770 */
  image: { src: string; width: number | null; height: number | null } | null;
  price: ShowcasePrice | null;
}

/** What one item of those blocks shows beyond the layout query's item. */
export interface ShowcaseItem {
  /** the object's published date, as `|datetime( 'custom', '%j %M %Y' )` writes it */
  published: { iso: string; text: string } | null;
  /** the image field, else the teaser image (_slide.tpl, _thumb_slide.tpl, grid_gallery.tpl) */
  image: ShowcaseImage | null;
  /** zigzag/ng_banner.tpl: the eyebrow title, the description, the image's i770 */
  eyebrow: string | null;
  descriptionHtml: string | null;
  zigzagImage: string | null;
  product: ShowcaseProduct | null;
}

/** Media's templates for one item of these blocks: the item views it has by class (any other class goes to PHP). */
const VIEW_CLASSES: Record<string, readonly string[] | null> = {
  // content/views/product_card/product.tpl (anything else would be the card view: not drawn here)
  product_highlight: ['product'],
  list_zigzag: ['ng_banner'],
  list_accordion: ['ng_accordion_item'],
  // content/views/slide/<class>.tpl, all through slide/_slide.tpl
  slider: ['image', 'ng_article', 'ng_banner', 'ng_blog_post', 'ng_news', 'ng_video'],
  // _thumb_slide.tpl and grid_gallery.tpl read the image (or teaser image) of any class: the classes whose image
  // fields this query asks for
  thumb_gallery: ['image', 'ng_article', 'ng_banner', 'ng_blog_post', 'ng_news', 'ng_video', 'ng_recipe'],
  grid_gallery: ['image', 'ng_article', 'ng_banner', 'ng_blog_post', 'ng_news', 'ng_video', 'ng_recipe'],
};

/** The showcase view of a block (its key in VIEW_CLASSES), or null for any other block. */
export function showcaseView(block: { definition: string; viewType: string }): string | null {
  if (block.definition === 'product_highlight') return 'product_highlight';
  if (block.definition === 'list' && (block.viewType === 'list_zigzag' || block.viewType === 'list_accordion')) return block.viewType;
  if (block.definition === 'gallery' && ['slider', 'thumb_gallery', 'grid_gallery'].includes(block.viewType)) return block.viewType;
  return null;
}

/** Why a block's items cannot be drawn as media draws them (an item class media has another template for), or null. */
export function showcaseItemDecline(view: string, classes: readonly string[]): string | null {
  const allowed = VIEW_CLASSES[view];
  if (!allowed) return null;
  const other = classes.find((c) => !allowed.includes(c));
  return other === undefined ? null : `block not ported: ${view} item ${other}`;
}

/** Whether a page shows a form media writes for each user (product highlight: the buy form; signed in, the form token). */
export function hasUserForm(blocks: readonly { definition: string; children: readonly unknown[] }[]): boolean {
  return blocks.some((b) => b.definition === 'product_highlight' || hasUserForm(b.children as { definition: string; children: readonly unknown[] }[]));
}

const IMG = 's1320: url(alias: "i1320") s320: url(alias: "i320") so: url(alias: "original") sw: width(alias: "original") sh: height(alias: "original") f1320: focalPoint(alias: "i1320") { x y } f320: focalPoint(alias: "i320") { x y }';
const GALLERY_FIELDS = [
  'published classIdentifier',
  `... on image { image { ${IMG} } }`,
  ...['ng_article', 'ng_blog_post', 'ng_news', 'ng_recipe'].map((c) => `... on ${c} { image { ${IMG} } teaser_image { ${IMG} } }`),
  `... on ng_banner { image { ${IMG} z770: url(alias: "i770") } eyebrow_title description { html } link { url } }`,
  '... on ng_accordion_item { description { html } }',
].join(' ');
// the product's images are an object relation list ("image"), named apart from the image fields above
const PRODUCT_FIELDS =
  '... on product { product_number short_description { html } images: image { ... on image { image { p770: url(alias: "i770") p770w: width(alias: "i770") p770h: height(alias: "i770") } } } price { incVat vatPercent hasDiscount discountPercent discountIncVat } additional_options { __typename } }';

/**
 * Items per query. One item costs about 135 of the API's query complexity (its image fields in several aliases; 2160
 * for 16 items), and the API refuses more than 1000: five stay near 700.
 */
export const SHOWCASE_ITEMS_PER_QUERY = 5;

/** The queries of the items, SHOWCASE_ITEMS_PER_QUERY locations each. */
export function showcaseQueries(locationIds: readonly number[], products: boolean): string[] {
  const out: string[] = [];
  for (let i = 0; i < locationIds.length; i += SHOWCASE_ITEMS_PER_QUERY) out.push(showcaseQuery(locationIds.slice(i, i + SHOWCASE_ITEMS_PER_QUERY), products));
  return out;
}

/** The query of the items, by location id (only the product part when the page has a product highlight). */
export function showcaseQuery(locationIds: readonly number[], products: boolean): string {
  const fields = products ? `${GALLERY_FIELDS} ${PRODUCT_FIELDS}` : GALLERY_FIELDS;
  return `query ReactMediaShowcaseItems { ${locationIds.map((id) => `l${Math.trunc(id)}: node(id: ${Math.trunc(id)}) { ${fields} }`).join(' ')} }`;
}

type ShowcaseRaw = Record<string, unknown>;
function scObj(v: unknown): ShowcaseRaw | null {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as ShowcaseRaw) : null;
}
function scStr(v: unknown): string | null {
  return typeof v === 'string' && v !== '' ? v : null;
}
function scNum(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** An image address as media writes it: relative; the on-demand alias address inside the siteaccess (ezroot). */
export function imageSrc(url: unknown, origin: string, prefix: string): string | null {
  const u = scStr(url);
  if (u === null) return null;
  const rel = stripOrigin(u, origin);
  return rel.startsWith('/content/image/') ? `${prefix}${rel}` : rel;
}

function showcaseFocal(v: unknown): FocalPoint | null {
  const f = scObj(v);
  const x = f ? scNum(f['x']) : null;
  const y = f ? scNum(f['y']) : null;
  return x === null || y === null ? null : { x, y };
}

function showcaseImage(raw: unknown, origin: string, prefix: string): ShowcaseImage | null {
  const i = scObj(raw);
  // has_content: an image field without a file answers no original
  if (!i || scStr(i['so']) === null) return null;
  return {
    i1320: imageSrc(i['s1320'], origin, prefix),
    i320: imageSrc(i['s320'], origin, prefix),
    original: imageSrc(i['so'], origin, prefix),
    width: scNum(i['sw']),
    height: scNum(i['sh']),
    focal1320: showcaseFocal(i['f1320']),
    focal320: showcaseFocal(i['f320']),
  };
}

/** PHP's way of writing a float into a text ("25", "12.5"). */
export function phpNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Number(n.toPrecision(14)));
}

/** product_buy_form.tpl's price block. */
export function productPrice(raw: unknown, language: string, currency = 'USD'): ShowcasePrice | null {
  const p = scObj(raw);
  const incVat = p ? scNum(p['incVat']) : null;
  if (!p || incVat === null) return null;
  const money = (n: number | null) => formatMoney(n, currency, language);
  const vatPercent = scNum(p['vatPercent']) ?? 0;
  const vat = vatPercent > 0 ? `Includes ${phpNumber(vatPercent)}% VAT` : null;
  if (p['hasDiscount'] === true) {
    return { now: money(scNum(p['discountIncVat'])), was: money(incVat), save: `Save ${phpNumber(scNum(p['discountPercent']) ?? 0)}%`, vat };
  }
  return { now: money(incVat), was: null, save: null, vat };
}

function showcaseRichText(v: unknown, config: ServiceConfig, siteaccesses: readonly string[]): string | null {
  const h = scStr(scObj(v)?.['html']);
  return h === null ? null : localizeHtml(tocAnchors(h), config.siteUrl, config.prefix, siteaccesses);
}

/** Reads one item's answer; throws (the page goes to PHP) where media's markup depends on what is not ported. */
export function toShowcaseItem(raw: ShowcaseRaw, config: ServiceConfig, language: string, siteaccesses: readonly string[] = []): ShowcaseItem {
  const origin = config.siteUrl;
  const cls = scStr(raw['classIdentifier']) ?? '';
  let product: ShowcaseProduct | null = null;
  if (cls === 'product') {
    // the options are drawn by attribute_view_gui of the multi-option field inside the form: not ported
    if (Array.isArray(raw['additional_options']) && raw['additional_options'].length > 0) throw new ShowcaseDeclined('product with options');
    if (!('price' in raw)) throw new ShowcaseDeclined('product fields unavailable');
    const first = (Array.isArray(raw['images']) ? raw['images'] : []).map((r) => scObj(scObj(r)?.['image'])).find((i) => i && scStr(i['p770']) !== null);
    product = {
      number: scStr(raw['product_number']),
      introHtml: showcaseRichText(raw['short_description'], config, siteaccesses),
      image: first ? { src: imageSrc(first['p770'], origin, config.prefix) ?? '', width: scNum(first['p770w']), height: scNum(first['p770h']) } : null,
      price: productPrice(raw['price'], language),
    };
  }
  // zigzag/ng_banner.tpl links the title with enhanced_link() of the link field: not ported
  if (cls === 'ng_banner' && scStr(scObj(raw['link'])?.['url']) !== null) throw new ShowcaseDeclined('banner with link');
  const banner = cls === 'ng_banner' ? scObj(raw['image']) : null;
  return {
    published: formatDate(scStr(raw['published'])),
    image: cls === 'product' ? null : (showcaseImage(raw['image'], origin, config.prefix) ?? showcaseImage(raw['teaser_image'], origin, config.prefix)),
    eyebrow: scStr(raw['eyebrow_title']),
    descriptionHtml: showcaseRichText(raw['description'], config, siteaccesses),
    zigzagImage: banner ? imageSrc(banner['z770'], origin, config.prefix) : null,
    product,
  };
}

/**
 * React 19 puts a <link rel="preload" as="image"> into the head for every eager <img> of the page (the site logo
 * included); media's head has none. They go: they make the head differ from media's, and a page full of item images
 * would preload all of them before its own stylesheets. `keep`: addresses whose preload stays.
 */
export function stripImagePreloads(html: string, keep: readonly string[] = []): string {
  const head = html.indexOf('</head>');
  if (head < 0) return html;
  const top = html.slice(0, head).replace(/<link rel="preload"(?=[^>]*\bas="image")[^>]*\/?>/g, (tag) => {
    const href = /\bhref="([^"]*)"/.exec(tag)?.[1] ?? '';
    return keep.includes(href) ? tag : '';
  });
  return top + html.slice(head);
}

/**
 * ezformtoken's head marks of a signed-in user's page (csrf-param, csrf-token): the kernel's output filter writes
 * them right after <head>, before the character set; React writes every <meta> after <meta charset> and the viewport.
 * They are moved to where the kernel puts them (React hydrates head metas by their attributes, not by position).
 */
export function formTokenMetasFirst(html: string): string {
  const open = html.indexOf('<head>');
  const close = html.indexOf('</head>');
  if (open < 0 || close < open) return html;
  const metas: string[] = [];
  const head = html.slice(open + 6, close).replace(/<meta name="csrf-(?:param|token)"[^>]*\/?>/g, (tag) => {
    metas.push(tag);
    return '';
  });
  if (metas.length === 0) return html;
  return `${html.slice(0, open + 6)}${metas.join('')}${head}${html.slice(close)}`;
}


/**
 * The tag list under a full view (content/parts/tags.tpl): content_tags($content, '-main_topic') lists the tags of the
 * content's eztags fields without main_topic, in the editor's order, each keyword once (compared trimmed and without
 * case), an empty keyword left out. The main topic is never added in front: it has a line of its own above the title.
 */
export function fullPageTags<T extends { name: string }>(tags: readonly T[]): T[] {
  const seen = new Set<string>();
  return tags.filter((t) => {
    const key = t.name.trim().toLowerCase();
    if (key === '' || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** firstNonEmptyField() over rich text: the first value that holds text (hasText), else null. */
export function firstWithText(values: readonly (string | null | undefined)[]): string | null {
  return values.find((v): v is string => hasText(v)) ?? null;
}

/** pagelayout/head/meta.tpl's fields for the description, in its order: firstNonEmptyField(teaser_intro, intro, description). */
export const META_INTRO_FIELDS = ['teaser_intro', 'intro', 'description'] as const;

/**
 * One question per field of META_INTRO_FIELDS for a node of class `cls` (answer in node.field.html), in meta.tpl's
 * order; none for a class name that is not an identifier.
 */
export function metaIntroQueries(cls: string): string[] {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(cls)) return [];
  return META_INTRO_FIELDS.map((f) => `query ReactMediaMetaIntro($id: Int!) { node(id: $id) { ... on ${cls} { field: ${f} { html } } } }`);
}

/**
 * The answer of the kernel's graphql/token (the session's form token) as the header the session end point needs
 * (pure): a signed-in session's POST is refused by ezformtoken without it. Null when the answer has no token.
 */
export function formTokenHeader(answer: unknown): Record<string, string> | null {
  if (answer === null || typeof answer !== 'object' || Array.isArray(answer)) return null;
  const token = (answer as Record<string, unknown>)['token'];
  return typeof token === 'string' && /^[A-Za-z0-9]{8,128}$/.test(token) ? { 'X-CSRF-Token': token } : null;
}

/**
 * Whether an API error only says the question named a field or type this installation does not have (GraphQL
 * VALIDATION): the field counts as absent. Any other failure (rate limited, a node down, a timeout, a server error)
 * is not an answer: the page must not be drawn without that part (the caller rethrows, and PHP answers this request).
 */
export function isSchemaMismatch(e: unknown): boolean {
  const codes = e !== null && typeof e === 'object' ? (e as { codes?: unknown }).codes : undefined;
  return Array.isArray(codes) && codes.length > 0 && codes.every((c) => c === 'VALIDATION');
}

/** The answer of a question about an optional field: `absent` when the installation lacks it; any other error thrown. */
export async function optionalField<T>(question: Promise<T>, absent: T): Promise<T> {
  try {
    return await question;
  } catch (e) {
    if (isSchemaMismatch(e)) return absent;
    throw e;
  }
}

/**
 * What a HEAD request for a stored file says: found (an image), missing (the site answers that it has none: 404,
 * 410, or something that is not an image), or no answer (429, a server error, a redirect elsewhere: try again later).
 */
export function fileAnswer(status: number, contentType: string): 'found' | 'missing' | 'unknown' {
  if (status >= 200 && status < 300) return contentType.startsWith('image/') ? 'found' : 'missing';
  if (status === 404 || status === 410) return 'missing';
  return 'unknown';
}


/**
 * The key of a signed-in visitor's session for the sidebar check (pure): the eZSESSID cookie's name and value, or
 * null without one. The value is hashed by the caller before it is kept.
 */
export function sessionCookieKey(cookie: string): string | null {
  const m = /(?:^|;\s*)(eZSESSID[^=;]*)=([^;]*)/.exec(cookie);
  return m && m[2] !== '' ? `${m[1]}=${m[2]}` : null;
}

/**
 * What a signed-in session's kept reader and page data are keyed by (pure; hashed by the caller): the session cookie and
 * whether the kernel's is_logged_in cookie is set, or null without a session. A sign-in gets a new session id (the
 * kernel regenerates the session) and sets is_logged_in, so a form token kept from before a sign-in, a sign-out or
 * another account's sign-in is never used for the new state: each has a key of its own.
 */
export function sessionDataKeyMaterial(cookie: string): string | null {
  const raw = sessionCookieKey(cookie);
  return raw === null ? null : `${raw}|${/(?:^|;\s*)is_logged_in=true(?:;|$)/.test(cookie) ? 1 : 0}`;
}

/**
 * Whether the signed-in user gets the editor sidebar (extension expwt, policy expwt/use) on media's PHP pages, from the
 * session end point's account answer (pure). React does not draw the sidebar yet, so such a visitor's pages are PHP's.
 * Until the kernel names the policy itself, the header's "Administration" entry (menu.adminSiteAccess: the user may
 * sign in to an admin siteaccess) stands for it: on the demo every user with expwt/use may sign in to admin and no
 * other user may. A missing answer counts as "gets it", so the page stays PHP's.
 */
export function getsEditorSidebar(profile: unknown): boolean {
  if (profile === null || typeof profile !== 'object' || Array.isArray(profile)) return true;
  const p = profile as Record<string, unknown>;
  if (typeof p['sidebar'] === 'boolean') return p['sidebar'];
  const menu = p['menu'];
  if (menu === null || typeof menu !== 'object' || Array.isArray(menu)) return true;
  const admin = (menu as Record<string, unknown>)['adminSiteAccess'];
  return admin !== null && admin !== undefined;
}

/** How long a session's sidebar answer is kept: a role change shows within this time. */
export const SIDEBAR_TTL_MS = 600_000;

/**
 * How long a request waits for the sidebar answer: not at all. Without a kept answer the page is PHP's at once
 * ("editor sidebar: pending") while the check runs on; its answer serves the session's next requests.
 */
export const SIDEBAR_WAIT_MS = 0;

/** The wait of the sidebar check from the environment (EXP_SSR_SIDEBAR_WAIT_MS, 0..10000), else SIDEBAR_WAIT_MS (pure). */
export function sidebarWaitMs(env: Record<string, string | undefined>): number {
  const v = Number(env['EXP_SSR_SIDEBAR_WAIT_MS']);
  return Number.isInteger(v) && v >= 0 && v <= 10_000 && env['EXP_SSR_SIDEBAR_WAIT_MS'] !== '' && env['EXP_SSR_SIDEBAR_WAIT_MS'] !== undefined ? v : SIDEBAR_WAIT_MS;
}

/** A small map whose entries expire (the sidebar answer of a session, for ten minutes): the oldest go first when full. */
export class ExpiringMap<V> {
  private readonly items = new Map<string, { value: V; until: number }>();
  constructor(private readonly ttlMs: number, private readonly max: number) {}
  get(key: string, now = Date.now()): V | undefined {
    const e = this.items.get(key);
    if (!e) return undefined;
    if (e.until <= now) {
      this.items.delete(key);
      return undefined;
    }
    return e.value;
  }
  set(key: string, value: V, now = Date.now()): void {
    this.items.delete(key);
    while (this.items.size >= this.max) {
      const oldest = this.items.keys().next().value;
      if (oldest === undefined) break;
      this.items.delete(oldest);
    }
    this.items.set(key, { value, until: now + this.ttlMs });
  }
  delete(key: string): void {
    this.items.delete(key);
  }
  get size(): number {
    return this.items.size;
  }
}

/**
 * The editor sidebar (extension expwt) of a page the kernel drew for a signed-in user, as expwtHook::markup() writes
 * it before </body>: the <exp-wt data-config="..."></exp-wt> element and its packed script, byte for byte (pure).
 * The data-render attribute expwtPerformance adds for a user with expwt/performance describes the kernel's render of
 * its own copy, not this page, so it is left out. '' when the page has none (a user without expwt/use, or a
 * siteaccess where the sidebar is off).
 */
export function sidebarMarkup(html: string): string {
  const m = /<exp-wt(?:\s+data-render="[^"]*")?(\s+data-config="[^"]*"\s*><\/exp-wt><script\s+src="[^"<>]+"\s+defer><\/script>)/.exec(html);
  return m ? `<exp-wt${m[1]}` : '';
}

/** The page with the sidebar's markup before its last </body>, as expwtHook::inject() puts it (pure). */
export function withSidebar(html: string, markup: string): string {
  if (markup === '' || html.includes('<exp-wt')) return html;
  const at = html.toLowerCase().lastIndexOf('</body>');
  return at < 0 ? html : html.slice(0, at) + markup + html.slice(at);
}
