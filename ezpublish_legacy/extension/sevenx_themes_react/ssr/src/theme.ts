/**
 * The stylesheets of the media design, as the PHP media design links them (the ezjscore packer's bundle). P0 reads
 * them from media's own page head (the same siteaccess rendered by PHP, `X-Exp-SSR: off`) and reads them again after
 * EXP_SSR_THEME_SECONDS (the old ones serve while it does), so react_media links exactly the files media links,
 * unchanged. P1 replaces this with an API operation.
 */

import { stripOrigin } from './lib.js';

/** A script element of media's page: a packed script (src) or a JSON data block (id, its text as media wrote it). */
export type ThemeScript = { src: string } | { id: string; json: string };

export interface ThemeAssets {
  stylesheets: string[];
  headScripts: string[];
  /** the JSON data blocks of media's head (exp-yt-config: the words and privacy page of the YouTube consent) */
  headConfigs?: { id: string; json: string }[];
  /**
   * the scripts that end media's body (script_bottom.tpl: exp-sw-config and the service worker's script, the image swap
   * script of aliases made on demand), with their pack stamps as media links them now
   */
  tailScripts?: ThemeScript[];
}

/** A short key of the head's files and data: a page drawn with other pack stamps than media's current ones is redrawn. */
export function themeKey(assets: ThemeAssets): string {
  return JSON.stringify([assets.stylesheets, assets.headScripts, assets.headConfigs ?? [], assets.tailScripts ?? []]);
}

let cached: { at: number; assets: ThemeAssets; key: string } | null = null;
let inflight: Promise<ThemeAssets> | null = null;
/** How long media's head is kept (EXP_SSR_THEME_SECONDS, default 60): new pack stamps reach the pages within it. */
const TTL_MS = (() => {
  const env = typeof process !== 'undefined' ? process.env?.['EXP_SSR_THEME_SECONDS'] : undefined;
  const n = Number(env ?? 60);
  return (Number.isFinite(n) && n > 0 ? n : 60) * 1000;
})();
/** How long one fetch of media's head may take by default (EXP_SSR_HEAD_TIMEOUT_MS): a visitor's page waits for it, so it is short. */
export const HEAD_TIMEOUT_MS = 3000;

/** media's head could not be read and no earlier copy is kept: the page goes to PHP at once. */
export class ThemeUnavailable extends Error {}

const JSON_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
function attr(tag: string, name: string): string | null {
  return new RegExp(`\\b${name}=["']?([^"' >]+)`, 'i').exec(tag)?.[1] ?? null;
}

/**
 * The stylesheet links, the first head script (the color mode guard that runs before paint), the head's JSON data
 * blocks and the scripts that end the body of a media page. media's other packed scripts (runtime.js and index.js, the
 * deferred group of index-noncritical.js) are not taken: react_media's own bundle does what they do, and both on one
 * page would set up every swiper, menu and pop-up twice.
 */
export function extractThemeAssets(html: string, origin: string): ThemeAssets {
  const bodyAt = html.search(/<body\b/i);
  const head = bodyAt > 0 ? html.slice(0, bodyAt) : html;
  const stylesheets: string[] = [];
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\brel=["']?stylesheet/i.test(tag)) continue;
    const href = /\bhref=["']?([^"' >]+)/i.exec(tag)?.[1];
    if (href && !/media=["']?print/i.test(tag)) stylesheets.push(stripOrigin(href, origin));
  }
  const headScripts: string[] = [];
  const first = /<script\b[^>]*\bsrc=["']?([^"' >]+)[^>]*><\/script>/i.exec(head);
  if (first?.[1]) headScripts.push(stripOrigin(first[1], origin));
  const headConfigs: { id: string; json: string }[] = [];
  for (const m of head.matchAll(JSON_SCRIPT)) {
    const tag = m[1] ?? '';
    const id = attr(tag, 'id');
    if (id && /\btype=["']?application\/json["' >]/i.test(`${tag} `)) headConfigs.push({ id, json: m[2] ?? '' });
  }
  // the run of script elements right before </body> (script_bottom.tpl): packed scripts and JSON data blocks only,
  // never another inline script
  const tailScripts: ThemeScript[] = [];
  const end = html.search(/<\/body>/i);
  if (bodyAt > 0 && end > bodyAt) {
    // from </body> backwards, one script element at a time (no regular expression over the whole body)
    let rest = html.slice(bodyAt, end).trimEnd();
    while (/<\/script>$/i.test(rest)) {
      const open = rest.toLowerCase().lastIndexOf('<script', rest.length - 9);
      if (open < 0) break;
      const m = /^<script\b([^>]*)>([\s\S]*)<\/script>$/i.exec(rest.slice(open));
      if (!m) break;
      const tag = m[1] ?? '';
      const src = attr(tag, 'src');
      const id = attr(tag, 'id');
      if (src) tailScripts.unshift({ src: stripOrigin(src, origin) });
      else if (id && /\btype=["']?application\/json["' >]/i.test(`${tag} `)) tailScripts.unshift({ id, json: m[2] ?? '' });
      rest = rest.slice(0, open).trimEnd();
    }
  }
  return { stylesheets, headScripts, headConfigs, tailScripts };
}

/** The current head's key (themeKey) without waiting: null until media's head was read once; an old copy starts a read. */
export function keptThemeKey(refresh?: () => void): string | null {
  if ((!cached || Date.now() - cached.at >= TTL_MS) && !inflight && refresh) refresh();
  return cached ? cached.key : null;
}

/**
 * In the browser, before hydration: the head's files and data as the server wrote them into the page, so the page's
 * data block does not name them a second time. The server writes them in a fixed place: after the apple-touch-icon
 * link (head scripts, stylesheets, JSON data blocks) and right before the page's data block (the body's last scripts).
 */
export function themeAssetsFromDom(d: Document): ThemeAssets {
  const assets: ThemeAssets = { stylesheets: [], headScripts: [], headConfigs: [], tailScripts: [] };
  let el = d.head?.querySelector('link[rel="apple-touch-icon"]')?.nextElementSibling ?? null;
  for (; el; el = el.nextElementSibling) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'script' && el.getAttribute('src')) assets.headScripts.push(el.getAttribute('src') ?? '');
    else if (tag === 'link' && el.getAttribute('rel') === 'stylesheet') assets.stylesheets.push(el.getAttribute('href') ?? '');
    else if (tag === 'script' && el.getAttribute('type') === 'application/json' && el.id) assets.headConfigs?.push({ id: el.id, json: el.textContent ?? '' });
  }
  const tail: ThemeScript[] = [];
  for (let t = d.getElementById('exp-react-data')?.previousElementSibling ?? null; t && t.tagName.toLowerCase() === 'script'; t = t.previousElementSibling) {
    const src = t.getAttribute('src');
    if (src) tail.unshift({ src });
    else if (t.getAttribute('type') === 'application/json' && t.id) tail.unshift({ id: t.id, json: t.textContent ?? '' });
  }
  assets.tailScripts = tail;
  return assets;
}

export async function themeAssets(siteUrl: string, prefix: string, siteaccessHost: string | null, fetchImpl: typeof fetch = fetch, sign?: (url: string, method: string) => string | null, timeoutMs: number = HEAD_TIMEOUT_MS): Promise<ThemeAssets> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.assets;
  // one fetch at a time: every page that needs the head while it is read waits for the same answer
  if (!inflight) {
    inflight = fetchThemeAssets(siteUrl, prefix, siteaccessHost, fetchImpl, sign, timeoutMs)
      .then((assets) => { cached = { at: Date.now(), assets, key: themeKey(assets) }; return assets; })
      .finally(() => { inflight = null; });
    inflight.catch(() => undefined);
  }
  // an older head is used at once while the new one is read (it is media's PHP page: 1-3 s, which no page waits for
  // once a head is known); a failed read keeps the old one and is tried again by the next page
  if (cached) return cached.assets;
  try {
    return await inflight;
  } catch (e) {
    // no head was ever read (a kept one is returned above, also while a read fails)
    throw new ThemeUnavailable(e instanceof Error ? e.message : String(e));
  }
}

async function fetchThemeAssets(siteUrl: string, prefix: string, siteaccessHost: string | null, fetchImpl: typeof fetch, sign: ((url: string, method: string) => string | null) | undefined, timeoutMs: number): Promise<ThemeAssets> {
  const headers: Record<string, string> = { 'X-Exp-SSR': 'off', 'User-Agent': 'exp-react-ssr' };
  if (siteaccessHost) headers['Host'] = siteaccessHost;
  // the service's own request: signed (server.ts hands in the signer; this module also runs in the browser bundle,
  // so it imports nothing of Node), so the request shield's checks for visitors leave it alone
  const sig = sign ? sign(`${siteUrl}${prefix}/`, 'GET') : null;
  if (sig) headers['X-Exp-Self'] = sig;
  const res = await fetchImpl(`${siteUrl}${prefix}/`, { headers, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`media page head answered ${res.status}`);
  const assets = extractThemeAssets(await res.text(), siteUrl);
  if (assets.stylesheets.length === 0) throw new Error('media page head has no stylesheet');
  return assets;
}

/** For tests: forget the kept head. */
export function resetThemeCache(): void {
  cached = null;
  inflight = null;
}

/** For tests: make the kept head older by `ms`. */
export function ageThemeCache(ms: number): void {
  if (cached) cached = { ...cached, at: cached.at - ms };
}
