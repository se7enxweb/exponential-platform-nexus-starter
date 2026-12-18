/**
 * The SSR service of react_media: renders the pages it has components for, and declines every other page
 * (`X-Exp-SSR: pass`), so the front serves it with the PHP media design. Listens on 127.0.0.1 only.
 *
 * Environment: EXP_SSR_LISTEN (127.0.0.1:7390), EXP_SSR_SITE_URL (origin of the site), EXP_SSR_API_URL (default the
 * site), EXP_SSR_SITEACCESS (react), EXP_SSR_PATH_PREFIX (/react), EXP_SSR_LOG (file; default stdout).
 * The cache of API answers: EXP_SSR_API_CACHE (on/off), EXP_SSR_VALKEY_URL (none: in this process), EXP_SSR_VALKEY_PREFIX,
 * EXP_SSR_API_CACHE_TTL. Purges: EXP_SSR_WEBHOOK_SECRET switches on the kernel's webhooks at POST /_ssr/webhook.
 */

import { getSiteConfig } from './siteconfig.js';
import { ownRequestSignature } from './selfsign.js';
import { createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, writeFile, type WriteStream } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes } from 'node:crypto';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { cachingFetch, makeStore, newStats, purgesAll, readApiCacheConfig } from './apicache.js';
import { sessionReader, loadEditorSidebar, loadEditorSidebarMarkup, loadEditForm, loadModulePage, loadNodeViewPage, loadPage, loadSessionForms, makeClient, NotMine, Redirect, ErrorPage, forgetChrome, type PageChrome } from './data.js';
import { editFormDecline } from './module/editform/api.js';
import { editFormWrapperHtml } from './module/editform/markup.js';
import { Document } from './Document.js';
import { ExpiringMap, SIDEBAR_TTL_MS, sidebarWaitMs, editFormAddress, hasSession, isEditAddress, isServiceAddress, isSignedIn, sessionCookieKey, sessionDataKeyMaterial, metaDescription, moduleRoute, moduleSwitchedOff, nodeViewRoute, parseRequestPath, otherSiteaccess, readConfig, redirectBody, searchViewPath, SESSION_KINDS, CHECKOUT_KINDS, takesViewParameters, type ModuleRoute, hasUserForm, stripImagePreloads, formTokenMetasFirst, withSidebar } from './lib.js';
import { loadSearch, SearchDeclined } from './module/search.js';
import { keptThemeKey, themeAssets, themeKey, ThemeUnavailable } from './theme.js';
import type { AccountChrome, DocumentData, PageData } from './types.js';
import type { ExponentialClient } from '@exponentialcms/client';
import { makeWebhookHandler } from './webhook.js';

/** The extension's version (ezinfo.php), put in at build time by vite.server.config.ts. */
declare const __EXP_REACT_VERSION__: string;
const VERSION = __EXP_REACT_VERSION__;
const here = dirname(fileURLToPath(import.meta.url));
const config = readConfig(process.env);
const apiCache = readApiCacheConfig(process.env, config.siteaccess);
const apiStore = apiCache.enabled ? makeStore(apiCache) : null;
const apiStats = newStats();
const client = makeClient(config, apiStore ? cachingFetch({ store: apiStore, ttlSeconds: apiCache.ttlSeconds, stats: apiStats }) : undefined);
const webhookSecret = process.env['EXP_SSR_WEBHOOK_SECRET'] ?? '';
const log: WriteStream | NodeJS.WriteStream = config.logFile ? createWriteStream(config.logFile, { flags: 'a' }) : process.stdout;
const stats = { started: new Date().toISOString(), rendered: 0, passed: 0, errors: 0 };

function line(fields: Record<string, unknown>): void {
  log.write(`${JSON.stringify({ time: new Date().toISOString(), ...fields })}\n`);
}

/** The browser bundle's entry, from Vite's manifest. */
function clientEntry(): string | null {
  const file = join(here, 'client', '.vite', 'manifest.json');
  if (!existsSync(file)) return null;
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as Record<string, { file: string; isEntry?: boolean }>;
  const entry = Object.values(manifest).find((e) => e.isEntry);
  return entry ? entry.file : null;
}
const CLIENT = clientEntry();
const ASSET_ROOT = join(here, 'client');
const ASSET_PREFIX = `${config.prefix}/_ssr/`;

/** These pages are the PHP design's: forms, modules, anything with a query string or a session. */
function declineReason(req: IncomingMessage, url: URL): string | null {
  if (req.method !== 'GET' && req.method !== 'HEAD') return 'method';
  if ((req.headers['x-exp-ssr'] ?? '') === 'off') return 'off';
  // a query string is media's own business, except on the search page, which never reads one (an old
  // ?SearchText= link opens the empty search page there)
  if (url.search !== '' && !isSearchPath(url.pathname)) return 'query';
  return null;
}

function isSearchPath(pathname: string): boolean {
  const p = parseRequestPath(pathname, config.prefix);
  return p !== null && takesViewParameters(p.alias);
}

/** The sidebar answer of each signed-in session for ten minutes (keyed by a hash of its session cookie, never the cookie). */
const sidebarAnswers = new ExpiringMap<boolean>(SIDEBAR_TTL_MS, 5000);
/** The checks under way, by the same key: a request that comes while one runs waits for it instead of asking again. */
const sidebarChecks = new Map<string, Promise<boolean | null>>();
const SIDEBAR_WAIT = sidebarWaitMs(process.env);

/**
 * Whether the signed-in visitor gets the editor sidebar: true, false, null when the API could not tell, or 'pending'
 * when no answer is kept yet (SIDEBAR_WAIT 0, the default: at once; the check goes on, and its answer serves the
 * session's next requests).
 */
async function editorSidebar(cookie: string): Promise<boolean | null | 'pending'> {
  const key = sessionCookieKey(cookie);
  if (key === null) return null;
  const hashed = createHash('sha256').update(key).digest('hex');
  const known = sidebarAnswers.get(hashed);
  if (known !== undefined) return known;
  let check = sidebarChecks.get(hashed);
  if (!check) {
    check = loadEditorSidebar(config, cookie, fetch).then(
      (value) => {
        sidebarAnswers.set(hashed, value);
        return value;
      },
      () => null,
    ).finally(() => sidebarChecks.delete(hashed));
    sidebarChecks.set(hashed, check);
  }
  if (SIDEBAR_WAIT <= 0) return 'pending';
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<'pending'>((resolve) => {
    timer = setTimeout(() => resolve('pending'), SIDEBAR_WAIT);
  });
  try {
    return await Promise.race([check, late]);
  } finally {
    clearTimeout(timer);
  }
}

function pass(res: ServerResponse, rid: string, reason: string, path: string): void {
  stats.passed++;
  res.writeHead(501, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php', 'X-Exp-SSR-Reason': reason, 'X-Request-Id': rid, 'Cache-Control': 'no-store' });
  res.end(`pass: ${reason}\n`);
  line({ rid, path, status: 501, pass: reason });
}

const TYPES: Record<string, string> = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.map': 'application/json' };

function serveAsset(res: ServerResponse, pathname: string): void {
  const rel = normalize(pathname.slice(ASSET_PREFIX.length)).replace(/^(\.\.[/\\])+/, '');
  const file = join(ASSET_ROOT, rel);
  if (!file.startsWith(`${ASSET_ROOT}/`) || !rel.startsWith('assets/') || !existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found\n');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable' });
  createReadStream(file).pipe(res);
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const rid = (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) || randomBytes(8).toString('hex');
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/_ssr/health' || url.pathname === `${config.prefix}/_ssr/health`) {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    const apiCached = apiStore ? await apiStore.size().catch(() => null) : null;
    res.end(JSON.stringify({ status: 'ok', version: VERSION, siteaccess: config.siteaccess, prefix: config.prefix, client: CLIENT !== null, cached: pageCache.size, apiCache: apiStore ? { store: apiStore.kind, ttl: apiCache.ttlSeconds, entries: apiCached, ...apiStats } : null, webhook: webhookSecret !== '', ...stats }));
    return;
  }
  if (url.pathname === '/_ssr/purge' && req.method === 'POST') {
    let body = '';
    for await (const chunk of req) body += String(chunk);
    let tags: string[] = [];
    try {
      const parsedBody = JSON.parse(body || '{}') as { tags?: unknown };
      tags = Array.isArray(parsedBody.tags) ? parsedBody.tags.filter((t): t is string => typeof t === 'string') : [];
    } catch {
      /* no body: everything */
    }
    const n = await purgeEverywhere(tags);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(n));
    return;
  }
  if ((url.pathname === '/_ssr/webhook' || url.pathname === `${config.prefix}/_ssr/webhook`) && req.method === 'POST') {
    if (!webhook) {
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end('no webhook secret (EXP_SSR_WEBHOOK_SECRET)\n');
      return;
    }
    await webhook(req, res);
    return;
  }
  if (url.pathname.startsWith(ASSET_PREFIX)) {
    serveAsset(res, url.pathname);
    return;
  }
  const reason = declineReason(req, url);
  if (reason) return pass(res, rid, reason, url.pathname);
  // another siteaccess (/admin/..., /editor/...) when the service runs at the site root: the kernel serves it
  const other = otherSiteaccess(url.pathname, config.prefix, getSiteConfig().siteaccesses ?? [], config.siteaccess);
  if (other !== null) return pass(res, rid, `siteaccess ${other}`, url.pathname);
  const parsed = parseRequestPath(url.pathname, config.prefix);
  if (!parsed) return pass(res, rid, 'outside prefix', url.pathname);
  // the edit form is PHP's for everyone (a signed-in editor's draft and form token; the sign-in or 403 page otherwise)
  // (enabledModules "content/edit": the form of a signed-in editor's own draft, for the classes React draws, is React's)
  if (isEditAddress(parsed.alias)) {
    const address = editFormAddress(parsed.alias, getSiteConfig().enabledModules);
    if (!address || Object.keys(parsed.viewParameters).length > 0) return pass(res, rid, 'edit form', url.pathname);
    return renderEditForm(req, res, rid, url.pathname, parsed.alias, address);
  }
  // the kernel's end points (graphql/token, the API, expwt): never a page, PHP at once, before any session check
  if (isServiceAddress(parsed.alias)) return pass(res, rid, 'not a page', url.pathname);
  const cookie = req.headers.cookie ?? '';
  // the search page carries its search as view parameters (/content/search/(text)/easter/(offset)/10)
  const viewPath = takesViewParameters(parsed.alias) ? searchViewPath(parsed.viewParameters) : '';
  if (Object.keys(parsed.viewParameters).length > 0 && !takesViewParameters(parsed.alias)) return pass(res, rid, 'view parameters', url.pathname);
  // The front page and the classes of FULL_VIEWS; loadPage declines every other page (NotMine). The module pages of
  // lib.ts moduleRoute(); a visitor with a session gets those from PHP, whose forms carry the session's form token.
  const t0 = performance.now();
  const signedIn = hasSession(req.headers.cookie ?? '');
  if (moduleSwitchedOff(parsed.alias, getSiteConfig().enabledModules)) return pass(res, rid, 'module switched off', url.pathname);
  const route = moduleRoute(parsed.alias, getSiteConfig().enabledModules);
  // the basket without the kernel's session cookie: there is no basket, so media's empty basket, cached like any page
  const noBasket = route?.kind === 'basket' && !/(?:^|;\s*)eZSESSID[^=]*=/.test(req.headers.cookie ?? '');
  if (route && SESSION_KINDS.includes(route.kind) && !noBasket) {
    // a signed-in user with the editor sidebar (expwt/use) gets media's PHP pages: React does not draw the sidebar yet.
    // The answer is kept per session; until it is in, PHP answers at once (never held: "editor sidebar: pending").
    if (isSignedIn(cookie)) {
      const sidebar = await editorSidebar(cookie);
      if (sidebar !== false) return pass(res, rid, sidebar === true ? 'editor sidebar' : sidebar === 'pending' ? 'editor sidebar: pending' : 'editor sidebar: unknown', url.pathname);
    }
    return renderSession(req, res, rid, url.pathname, parsed.alias, route);
  }
  if (signedIn && route) return pass(res, rid, 'session form', url.pathname);
  // The pages below come from one cache shared by every visitor, drawn from the API read anonymously: they are served
  // to visitors who are not signed in only. A signed-in visitor's page is drawn for that visitor on every request, with
  // the visitor's cookie on the API reads (the user's header and what the user may read), and never kept.
  if (isSignedIn(cookie)) return renderSignedIn(req, res, rid, url.pathname, parsed.alias, cookie);
  try {
    const entry = takesViewParameters(parsed.alias) ? await cachedSearch(parsed.alias, viewPath) : await cached(parsed.alias);
    if (entry.pass !== undefined) return pass(res, rid, entry.pass, url.pathname);
    // a buy form (product highlight): media writes the signed-in user's form token and wish list button into it
    if (entry.userForm && isSignedIn(cookie)) return pass(res, rid, 'session form', url.pathname);
    if (entry.redirect !== undefined) {
      // as media's redirect_to_site_root() answers: eZHTTPTool::redirect()'s 302 and its body
      const body = redirectBody(entry.redirect);
      res.writeHead(302, {
        'Content-Type': 'text/html; charset=utf-8',
        Location: entry.redirect,
        'X-Exp-Render': 'react-ssr',
        'X-Exp-SSR-Cache': entry.state ?? 'MISS',
        'X-Request-Id': rid,
        'X-Exponential-Cache-Tags': (entry.tags ?? []).join(' '),
        'Cache-Control': signedIn ? 'private, no-store' : 'public, max-age=300',
        // a browser must not reuse a copy for the same address once its cookies changed (a sign-in)
        Vary: 'Cookie',
        'Content-Language': entry.language ?? 'en-US',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      line({ rid, path: url.pathname, status: 302, ms: Math.round(performance.now() - t0), cache: entry.state ?? 'MISS' });
      return;
    }
    stats.rendered++;
    const status = entry.status ?? 200;
    res.writeHead(status, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Exp-Render': 'react-ssr',
      'X-Exp-SSR-Cache': entry.state ?? 'MISS',
      'X-Request-Id': rid,
      'X-Exponential-Cache-Tags': (entry.tags ?? []).join(' '),
      // an error page as media sends it: never kept by a browser or a shared cache
      'Cache-Control': status !== 200 ? 'no-cache, must-revalidate' : signedIn ? 'private, no-store' : 'public, max-age=60',
      // a browser must not reuse a copy for the same address once its cookies changed (a sign-in)
      Vary: 'Cookie',
      ...(status !== 200 ? { Expires: 'Mon, 26 Jul 1997 05:00:00 GMT', Pragma: 'no-cache' } : {}),
      'Content-Language': entry.language ?? 'en-US',
    });
    res.end(req.method === 'HEAD' ? undefined : entry.html);
    line({ rid, path: url.pathname, status, ms: Math.round(performance.now() - t0), cache: entry.state ?? 'MISS' });
  } catch (e) {
    // media's head can't be read: PHP answers at once (not kept, so the next request tries again)
    if (e instanceof ThemeUnavailable) return pass(res, rid, `media head unavailable: ${e.message}`, url.pathname);
    stats.errors++;
    line({ rid, path: url.pathname, status: 503, error: e instanceof Error ? e.message : String(e) });
    // Any failure: the front serves media's PHP page instead.
    res.writeHead(503, { 'Content-Type': 'text/plain', 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php', 'X-Exp-SSR-Reason': 'error', 'X-Request-Id': rid, 'Cache-Control': 'no-store' });
    res.end('error\n');
  }
}

/** A rendered page, or the decision to leave it to PHP, with the cache tags of what it showed. */
interface Entry {
  at: number;
  html?: string;
  tags?: string[];
  language?: string;
  pass?: string;
  /** the Location of a page media redirects (ng_person) */
  redirect?: string;
  /** an error page's HTTP status (404); 200 when not set */
  status?: number;
  /** the page has a form media writes for each signed-in user (lib.ts hasUserForm) */
  userForm?: boolean;
  /** themeKey() of the head the page was drawn with (media's files with their pack stamps) */
  theme?: string;
  state?: 'HIT' | 'STALE' | 'MISS';
  pending?: Promise<void>;
}

/** Fresh for EXP_SSR_CACHE_TTL seconds (60), then served stale while one render refreshes it, for up to 10 minutes. */
const FRESH_MS = Number(process.env['EXP_SSR_CACHE_TTL'] ?? 60) * 1000;
const STALE_MS = Number(process.env['EXP_SSR_CACHE_STALE'] ?? 600) * 1000;
const MAX_ENTRIES = 2000;
const pageCache = new Map<string, Entry>();
const inflight = new Map<string, Promise<Entry>>();

/** A page drawn for one signed-in visitor: the API read with the visitor's session, the user's header. */
interface SessionRender {
  client: ExponentialClient;
  account: Promise<AccountChrome>;
  /** the session's key (a hash of its cookie) for its own page data, or null: nothing kept */
  key: string | null;
}

/**
 * A signed-in session's reader and its pages' data (never HTML, never shared): kept SESSION_DATA_MS (45 s, env
 * EXP_SSR_SESSION_DATA_SECONDS) by a hash of the session cookie, so the session's next pages skip the form token, the
 * account and the reads of a page it saw just now. Each request still draws its own HTML.
 */
const SESSION_DATA_MS = Number(process.env['EXP_SSR_SESSION_DATA_SECONDS'] ?? 45) * 1000;
const sessionReaders = new ExpiringMap<Promise<SessionRender>>(SESSION_DATA_MS, 2000);
const sessionPages = new ExpiringMap<Promise<Awaited<ReturnType<typeof loadPage>>>>(SESSION_DATA_MS, 5000);
/** How long a signed-in visitor's page may take before PHP answers (EXP_SSR_SIGNED_IN_WAIT_MS, default 8000). */
const SIGNED_IN_WAIT_MS = Number(process.env['EXP_SSR_SIGNED_IN_WAIT_MS'] ?? 8000);

function sessionRender(cookie: string): Promise<SessionRender> {
  const raw = sessionDataKeyMaterial(cookie);
  const key = raw === null ? null : createHash('sha256').update(raw).digest('hex');
  const kept = key === null ? undefined : sessionReaders.get(key);
  if (kept) return kept;
  const p = sessionReader(config, cookie, fetch).then((r) => ({ ...r, key }));
  if (key !== null) {
    sessionReaders.set(key, p);
    // a failed reader or account is not kept: the next request asks again
    p.then((r) => r.account).catch(() => sessionReaders.delete(key));
  }
  return p;
}

async function produce(alias: string, viewPath = '', session?: SessionRender): Promise<Entry> {
  try {
    return await renderPage(alias, null, viewPath, undefined, session);
  } catch (e) {
    // an address media answers with one of its error pages: the same page, with its status
    // (with the chrome the page's own question already brought, so the error page asks nothing more)
    if (e instanceof ErrorPage) return renderPage(alias, { kind: 'error', title: e.error.title, error: e.error }, viewPath, e.chrome, session);
    throw e;
  }
}

/** The page of the address; `error`: media's error page for it instead (ErrorPage), with its status. */
async function renderPage(alias: string, error: ModuleRoute | null, viewPath = '', chrome?: PageChrome, session?: SessionRender): Promise<Entry> {
  try {
    const enabledModules = getSiteConfig().enabledModules;
    const route = error ?? moduleRoute(alias, enabledModules);
    const nodeView = route ? null : nodeViewRoute(alias, enabledModules);
    // the head is read while the page loads, but a page that is not ours goes to PHP without waiting for it
    const themePromise = themeAssets(config.siteUrl, config.prefix, null, fetch, ownRequestSignature, HEAD_TIMEOUT);
    themePromise.catch(() => undefined);
    const searchPromise = route?.kind === 'search' ? loadSearch(client, config, viewPath) : Promise.resolve(null);
    searchPromise.catch(() => undefined);
    const reader = session?.client ?? client;
    const loadSessionPage = (s: SessionRender): ReturnType<typeof loadPage> => {
      const k = s.key === null ? null : `${s.key}|${alias}`;
      const kept = k === null ? undefined : sessionPages.get(k);
      if (kept) return kept;
      const p = loadPage(s.client, config, alias, client);
      if (k !== null) {
        sessionPages.set(k, p);
        p.catch(() => sessionPages.delete(k));
      }
      return p;
    };
    const loaded = await (route ? loadModulePage(client, config, alias, route, chrome) : nodeView ? loadNodeViewPage(reader, config, alias, nodeView) : session ? loadSessionPage(session) : loadPage(reader, config, alias, client));
    const found = await searchPromise;
    const theme = await themePromise;
    const { page, cacheTags } = loaded;
    // the footer's Print, OPML and Outline links: the address as asked for (the search page keeps its view parameters)
    page.requestPath = `${alias}${viewPath}`.replace(/^\/+|\/+$/g, '');
    // the signed-in visitor's header (name, sign-out, account links); hydration reads the same data
    if (session) page.account = await session.account;
    if (found && page.module) {
      page.module.search = found.search;
      cacheTags.push(...found.cacheTags.filter((t) => !cacheTags.includes(t)));
    }
    // a node's view (sitemap, tag cloud) has the head of the node's own page: its title and canonical address
    const pageAlias = 'nodeAlias' in loaded ? loaded.nodeAlias : alias;
    const doc: DocumentData = {
      title: pageAlias === '' ? page.node.name : `${page.node.name} - ${page.siteName}`,
      description: metaDescription(page.metaIntroHtml ?? null, getSiteConfig().siteDescription || 'An Exponential multisite installation'),
      siteDescription: getSiteConfig().siteDescription || 'An Exponential multisite installation',
      // media's canonical address: the page in the main siteaccess, without this siteaccess's prefix (a module's page:
      // the site's front page, as media's pagelayout writes it)
      canonical: route ? `${config.siteUrl}/` : `${config.siteUrl}/${pageAlias}`,
      siteUrl: config.siteUrl,
      stylesheets: theme.stylesheets,
      headScripts: theme.headScripts,
      headConfigs: theme.headConfigs ?? [],
      tailScripts: theme.tailScripts ?? [],
      clientScript: CLIENT ? `${ASSET_PREFIX}${CLIENT}` : null,
    };
    const html = formTokenMetasFirst(stripImagePreloads(`<!DOCTYPE html>${renderToString(createElement(Document, { doc, page }))}`));
    return { at: Date.now(), html, tags: cacheTags, language: page.language, theme: themeKey(theme), ...(error?.error ? { status: error.error.status } : {}), ...(hasUserForm(page.zones.flatMap((z) => z.blocks)) ? { userForm: true } : {}) };
  } catch (e) {
    if (e instanceof NotMine || e instanceof SearchDeclined) return { at: Date.now(), pass: e.message };
    if (e instanceof Redirect) return { at: Date.now(), redirect: e.location };
    throw e;
  }
}

type Theme = Awaited<ReturnType<typeof themeAssets>>;

/** A module's page drawn for one session, with the head produce() gives a module's page. */
function renderDocument(alias: string, page: PageData, isModule: boolean, theme: Theme): string {
  const siteDescription = getSiteConfig().siteDescription || 'An Exponential multisite installation';
  const doc: DocumentData = {
    // a module page without a path (shop/checkout with nothing to show): the site's name alone, as media's title
    title: alias === '' ? page.node.name : page.node.name === '' ? page.siteName : `${page.node.name} - ${page.siteName}`,
    description: metaDescription(page.descriptionHtml, siteDescription),
    siteDescription,
    // media's canonical address: the page in the main siteaccess, without this siteaccess's prefix (a module's page:
    // the site's front page, as media's pagelayout writes it)
    canonical: isModule ? `${config.siteUrl}/` : `${config.siteUrl}/${alias}`,
    siteUrl: config.siteUrl,
    stylesheets: theme.stylesheets,
    headScripts: theme.headScripts,
    headConfigs: theme.headConfigs ?? [],
    tailScripts: theme.tailScripts ?? [],
    clientScript: CLIENT ? `${ASSET_PREFIX}${CLIENT}` : null,
  };
  return formTokenMetasFirst(stripImagePreloads(`<!DOCTYPE html>${renderToString(createElement(Document, { doc, page }))}`));
}

/**
 * A content page for a signed-in visitor: drawn on every request with the visitor's own session on the API reads
 * (sessionReader: the user's header, what the user may read; the shared chrome stays anonymous), never kept in the page
 * cache (private, no-store, X-Exp-SSR-Cache: BYPASS); the session's page data is kept a short while (sessionRender).
 * At most SIGNED_IN_WAIT_MS, then PHP answers this request.
 */
async function renderSignedIn(req: IncomingMessage, res: ServerResponse, rid: string, path: string, alias: string, cookie: string): Promise<void> {
  const t0 = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const work = sessionRender(cookie).then((session) => produce(alias, '', session));
    work.catch(() => undefined);
    const late = new Promise<Entry>((resolve) => {
      timer = setTimeout(() => resolve({ at: Date.now(), pass: `render takes longer than ${SIGNED_IN_WAIT_MS} ms` }), SIGNED_IN_WAIT_MS);
    });
    const entry = await Promise.race([work, late]);
    if (entry.pass !== undefined) return pass(res, rid, entry.pass, path);
    const headers = { 'X-Exp-Render': 'react-ssr', 'X-Exp-SSR-Cache': 'BYPASS', 'X-Request-Id': rid, 'X-Exponential-Cache-Tags': (entry.tags ?? []).join(' '), 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'Content-Language': entry.language ?? 'en-US' };
    if (entry.redirect !== undefined) {
      res.writeHead(302, { ...headers, 'Content-Type': 'text/html; charset=utf-8', Location: entry.redirect });
      res.end(req.method === 'HEAD' ? undefined : redirectBody(entry.redirect));
      line({ rid, path, status: 302, ms: Math.round(performance.now() - t0), cache: 'BYPASS' });
      return;
    }
    stats.rendered++;
    const status = entry.status ?? 200;
    res.writeHead(status, { ...headers, 'Content-Type': 'text/html; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : entry.html);
    line({ rid, path, status, ms: Math.round(performance.now() - t0), cache: 'BYPASS' });
  } catch (e) {
    if (e instanceof NotMine) return pass(res, rid, e.message, path);
    if (e instanceof ThemeUnavailable) return pass(res, rid, `media head unavailable: ${e.message}`, path);
    stats.errors++;
    line({ rid, path, status: 503, error: e instanceof Error ? e.message : String(e) });
    res.writeHead(503, { 'Content-Type': 'text/plain', 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php', 'X-Exp-SSR-Reason': 'error', 'X-Request-Id': rid, 'Cache-Control': 'no-store' });
    res.end('error\n');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A page drawn for one session (lib.ts SESSION_KINDS: user/login, user/edit): what it shows comes from the session
 * end point with the visitor's own cookie (a passkey challenge issued into the visitor's session, the session's form
 * token, the account), so it is drawn on every request, never kept, and the kernel's Set-Cookie goes to the browser.
 * The sign-in form of a signed-in visitor and the profile of a visitor who is not signed in stay with PHP (its form
 * carries the token; it sends to the sign-in page). The forms post to the kernel; a second sign-in step stays there.
 */
async function renderSession(req: IncomingMessage, res: ServerResponse, rid: string, path: string, alias: string, route: ModuleRoute): Promise<void> {
  const cookie = req.headers.cookie ?? '';
  const signedIn = isSignedIn(cookie);
  if (route.kind === 'login' && signedIn) return pass(res, rid, 'signed in', path);
  if (route.kind === 'profile' && !signedIn) return pass(res, rid, 'not signed in', path);
  // user/register checks first that the browser keeps cookies (a redirect to user/register/2): a visitor without the
  // kernel's session cookie gets that from PHP, and the form from React once the session is there
  if (route.kind === 'register' && signedIn) return pass(res, rid, 'signed in', path);
  if (route.kind === 'register' && !/(?:^|;\s*)eZSESSID[^=]*=/.test(cookie)) return pass(res, rid, 'no session yet', path);
  if (route.kind === 'wishlist' && !signedIn) return pass(res, rid, 'not signed in', path);
  // the checkout pages run the kernel's steps (prices, the confirm order and checkout operations): a HEAD request (a
  // link checker's probe) goes to PHP, which runs the view once, as it does for any HEAD
  if (req.method === 'HEAD' && CHECKOUT_KINDS.includes(route.kind)) return pass(res, rid, 'checkout HEAD', path);
  const t0 = performance.now();
  try {
    // the checkout pages' steps run in the kernel first (the confirm order and checkout operations): a redirect of
    // theirs is answered before the page's chrome is read
    const forms = await loadSessionForms(config, route.kind, cookie, fetch, signedIn, route.orderId ?? 0);
    if (forms.redirect !== undefined) {
      // as the PHP view's $module->redirectTo() ends: eZHTTPTool::redirect()'s 302 to the completed address
      const location = /^https?:\/\//.test(forms.redirect) ? forms.redirect : `${config.siteUrl}${forms.redirect.startsWith('/') ? '' : '/'}${forms.redirect}`;
      stats.rendered++;
      res.writeHead(302, {
        'Content-Type': 'text/html; charset=utf-8',
        Location: location,
        'X-Exp-Render': 'react-ssr',
        'X-Exp-SSR-Cache': 'BYPASS',
        'X-Request-Id': rid,
        'Cache-Control': 'private, no-store',
        ...(forms.setCookies.length > 0 ? { 'Set-Cookie': forms.setCookies } : {}),
      });
      res.end(req.method === 'HEAD' ? undefined : redirectBody(location));
      line({ rid, path, status: 302, ms: Math.round(performance.now() - t0), cache: 'BYPASS' });
      return;
    }
    const [{ page }, theme] = await Promise.all([loadModulePage(client, config, alias, forms.title !== undefined ? { ...route, title: forms.title } : route), themeAssets(config.siteUrl, config.prefix, null, fetch, ownRequestSignature, HEAD_TIMEOUT)]);
    if (route.kind === 'login' && !forms.login) return pass(res, rid, 'no sign-in form', path);
    if (route.kind === 'profile' && !forms.profile) return pass(res, rid, 'no profile', path);
    if (route.kind === 'register' && !forms.register) return pass(res, rid, 'no registration form', path);
    // a signed-in user's page needs the user's account (the header, the form token)
    if ((route.kind === 'wishlist' || (route.kind !== 'login' && route.kind !== 'register' && route.kind !== 'profile' && signedIn)) && !forms.account) return pass(res, rid, 'no account', path);
    const module = page.module
      ? {
          ...page.module,
          ...(forms.basket !== undefined ? { basket: forms.basket } : {}),
          ...(forms.wishlist !== undefined ? { wishlist: forms.wishlist } : {}),
          ...(forms.shopAccount !== undefined ? { shopAccount: forms.shopAccount } : {}),
          ...(forms.shopStep !== undefined ? { shopStep: forms.shopStep } : {}),
        }
      : null;
    const html = renderDocument(alias, { ...page, requestPath: alias.replace(/^\/+|\/+$/g, ''), module, login: forms.login, profile: forms.profile, register: forms.register, account: forms.account }, true, theme);
    stats.rendered++;
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Exp-Render': 'react-ssr',
      'X-Exp-SSR-Cache': 'BYPASS',
      'X-Request-Id': rid,
      'Cache-Control': 'private, no-store',
      'Content-Language': page.language,
      ...(forms.setCookies.length > 0 ? { 'Set-Cookie': forms.setCookies } : {}),
    });
    res.end(req.method === 'HEAD' ? undefined : html);
    line({ rid, path, status: 200, ms: Math.round(performance.now() - t0), cache: 'BYPASS' });
  } catch (e) {
    if (e instanceof NotMine) return pass(res, rid, e.message, path);
    if (e instanceof ThemeUnavailable) return pass(res, rid, `media head unavailable: ${e.message}`, path);
    stats.errors++;
    line({ rid, path, status: 503, error: e instanceof Error ? e.message : String(e) });
    res.writeHead(503, { 'Content-Type': 'text/plain', 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php', 'X-Exp-SSR-Reason': 'error', 'X-Request-Id': rid, 'Cache-Control': 'no-store' });
    res.end('error\n');
  }
}

/**
 * The edit form of a draft of the signed-in editor (content/edit/<id>/<version>/<language>, media's content/edit/edit.tpl),
 * read from the session end point with the visitor's cookie on every request and never kept. Anything React does not
 * draw (another class or datatype, a lock held by another user, no session, a refusal) is PHP's, with the reason.
 */
async function renderEditForm(req: IncomingMessage, res: ServerResponse, rid: string, path: string, alias: string, address: NonNullable<ReturnType<typeof editFormAddress>>): Promise<void> {
  const cookie = req.headers.cookie ?? '';
  if (req.method !== 'GET' && req.method !== 'HEAD') return pass(res, rid, 'edit form', path);
  if (!isSignedIn(cookie)) return pass(res, rid, 'edit form: not signed in', path);
  const t0 = performance.now();
  try {
    const answer = await loadEditForm(config, address, cookie, fetch);
    const decline = editFormDecline(answer.form);
    if (decline) return pass(res, rid, decline, path);
    const form = answer.form;
    // the editor sidebar (expwt) as the kernel puts it into its own copy of this form for this user, next to the page
    const [{ page }, theme, sidebar] = await Promise.all([loadModulePage(client, config, alias, { kind: 'edit', title: form.objectName }), themeAssets(config.siteUrl, config.prefix, null, fetch, ownRequestSignature, HEAD_TIMEOUT), loadEditorSidebarMarkup(config, path, cookie, fetch)]);
    const editForm = {
      objectName: form.objectName,
      className: form.className,
      classDescription: form.classDescription,
      language: form.language,
      languageName: form.languageName,
      action: `${config.prefix}/content/edit/${form.objectId}/${form.version}/${form.language}`,
      formToken: form.formToken,
      formTokenField: answer.account?.formTokenField ?? 'ezxform_token',
      wrapperHtml: editFormWrapperHtml(form),
    };
    // the stylesheets and scripts the additional templates require, after the theme's own (media packs them into its bundles)
    const pageTheme = { ...theme, stylesheets: [...theme.stylesheets, ...(form.page?.stylesheets ?? [])], headScripts: [...theme.headScripts, ...(form.page?.scripts ?? [])] };
    const html = withSidebar(renderDocument(alias, { ...page, account: answer.account, editForm }, true, pageTheme), sidebar);
    stats.rendered++;
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Exp-Render': 'react-ssr',
      'X-Exp-SSR-Cache': 'BYPASS',
      'X-Request-Id': rid,
      'Cache-Control': 'private, no-store',
      'Content-Language': page.language,
      ...(answer.setCookies.length > 0 ? { 'Set-Cookie': answer.setCookies } : {}),
    });
    res.end(req.method === 'HEAD' ? undefined : html);
    line({ rid, path, status: 200, ms: Math.round(performance.now() - t0), cache: 'BYPASS' });
  } catch (e) {
    if (e instanceof NotMine) return pass(res, rid, e.message, path);
    if (e instanceof ThemeUnavailable) return pass(res, rid, `media head unavailable: ${e.message}`, path);
    stats.errors++;
    line({ rid, path, status: 503, error: e instanceof Error ? e.message : String(e) });
    res.writeHead(503, { 'Content-Type': 'text/plain', 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php', 'X-Exp-SSR-Reason': 'error', 'X-Request-Id': rid, 'Cache-Control': 'no-store' });
    res.end('error\n');
  }
}

/**
 * The page cache survives a restart: every good render is written to EXP_SSR_CACHE_DIR (default: the installation's
 * var/react-ssr-cache) and read back at start, so a restarted service answers from its last copies at once.
 */
const CACHE_DIR = process.env['EXP_SSR_CACHE_DIR'] || join(here, '..', '..', '..', '..', 'var', 'react-ssr-cache');
function cacheFile(alias: string): string {
  return join(CACHE_DIR, `${createHash('sha1').update(`${config.siteaccess}|${alias}`).digest('hex')}.json`);
}
function persist(alias: string, entry: Entry): void {
  // error pages stay in memory only: any address can ask for one, and the folder must not grow with them
  if (entry.status !== undefined && entry.status !== 200) return;
  const { pending: _p, state: _s, ...data } = entry;
  writeFile(cacheFile(alias), JSON.stringify({ alias, ...data }), () => undefined);
}
function restoreCache(): number {
  let n = 0;
  try {
    mkdirSync(CACHE_DIR, { recursive: true });
    for (const f of readdirSync(CACHE_DIR)) {
      if (!f.endsWith('.json')) continue;
      try {
        const d = JSON.parse(readFileSync(join(CACHE_DIR, f), 'utf8')) as Entry & { alias: string };
        if (typeof d.alias === 'string' && (d.html || d.pass !== undefined || d.redirect !== undefined)) {
          const { alias, ...entry } = d;
          pageCache.set(alias, entry);
          n++;
        }
      } catch {
        /* a broken file: rendered again on demand */
      }
    }
  } catch {
    /* no cache folder: a cold start */
  }
  return n;
}

/** One render per address at a time; concurrent requests wait for it. */
function render(alias: string): Promise<Entry> {
  let p = inflight.get(alias);
  if (!p) {
    p = produce(alias).then((entry) => {
      pageCache.delete(alias);
      pageCache.set(alias, entry);
      if (pageCache.size > MAX_ENTRIES) pageCache.delete(pageCache.keys().next().value as string);
      persist(alias, entry);
      return entry;
    }).catch((e: unknown) => {
      // a failed render would otherwise only show as a slow answer; say why
      log.write(`${JSON.stringify({ time: new Date().toISOString(), event: 'render-failed', path: alias, error: e instanceof Error ? e.message.slice(0, 500) : String(e) })}\n`);
      throw e;
    }).finally(() => inflight.delete(alias));
    inflight.set(alias, p);
  }
  return p;
}

/** How long a request waits for a fresh render before it is answered from an old copy (or by PHP). */
const WAIT_MS = Number(process.env['EXP_SSR_RENDER_WAIT_MS'] ?? 3500);
/** How long the media head may take to read (EXP_SSR_HEAD_TIMEOUT_MS, default 3000). */
const HEAD_TIMEOUT = Number(process.env['EXP_SSR_HEAD_TIMEOUT_MS'] ?? 3000);

/**
 * Search pages: one per search, so a cache of their own, in memory only (never written to disk, never warmed, never
 * rendered again by a purge, which empties it): fresh for EXP_SSR_CACHE_TTL like the others, then rendered again
 * while the visitor waits, as media's search page is never cached either.
 */
const SEARCH_MAX = 200;
const searchCache = new Map<string, Entry>();
const searchInflight = new Map<string, Promise<Entry>>();

async function cachedSearch(alias: string, viewPath: string): Promise<Entry> {
  const key = `${alias}${viewPath}`;
  const entry = searchCache.get(key);
  if (entry && Date.now() - entry.at < FRESH_MS && !drawnWithOldTheme(entry)) return { ...entry, state: 'HIT' };
  let p = searchInflight.get(key);
  if (!p) {
    p = produce(alias, viewPath)
      .then((e) => {
        searchCache.delete(key);
        searchCache.set(key, e);
        if (searchCache.size > SEARCH_MAX) searchCache.delete(searchCache.keys().next().value as string);
        return e;
      })
      .finally(() => searchInflight.delete(key));
    searchInflight.set(key, p);
  }
  return { ...(await p), state: 'MISS' };
}

function refreshTheme(): void {
  themeAssets(config.siteUrl, config.prefix, null, fetch, ownRequestSignature, HEAD_TIMEOUT).catch(() => undefined);
}

/**
 * A kept page drawn with another head than media's current one (other pack stamps after a deploy, or drawn before
 * this check existed): never served, since the files it links may be gone; it is drawn again like a page with no copy.
 */
function drawnWithOldTheme(entry: Entry): boolean {
  if (!entry.html) return false;
  const current = keptThemeKey(refreshTheme);
  return current !== null && entry.theme !== current;
}

async function cached(alias: string): Promise<Entry> {
  const kept = pageCache.get(alias);
  const entry = kept && !drawnWithOldTheme(kept) ? kept : undefined;
  const age = entry ? Date.now() - entry.at : Infinity;
  if (entry && age < FRESH_MS) return { ...entry, state: 'HIT' };
  // an error page is not served stale: the address may have a page by now (a publish, a move), and a visitor must
  // not get the old 404 at any age; it is drawn again as a page with no copy
  if (entry && (entry.status ?? 200) === 200) {
    // The last good copy is served at any age (stale-while-revalidate and stale-if-error without an upper bound);
    // one render refreshes it in the background. A visitor never waits for the API when a copy exists.
    render(alias).catch(() => undefined);
    return { ...entry, state: 'STALE' };
  }
  // no copy yet: wait for the render at most WAIT_MS, then PHP answers this visitor while the render goes on and is
  // kept for the next one (no visitor waits for a slow API)
  const p = render(alias);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<Entry>((resolve) => {
    timer = setTimeout(() => resolve({ at: Date.now(), pass: `render takes longer than ${WAIT_MS} ms` }), WAIT_MS);
  });
  p.catch(() => undefined);
  try {
    return { ...(await Promise.race([p, late])), state: 'MISS' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Marks the pages that showed any of these cache tags (all pages without tags, or with ez-all) as out of date and
 * renders them again: until the new render is there, the old copy is still served.
 */
function purge(tags: string[]): number {
  let n = searchCache.size;
  searchCache.clear();
  const all = purgesAll(tags);
  for (const [alias, entry] of pageCache) {
    if (all || (entry.tags ?? []).some((t) => tags.includes(t))) {
      // only marked: the bounded refresh (warmUp, two at a time) renders them again; never all at once
      entry.at = 0;
      n++;
    }
  }
  return n;
}

/**
 * The API answers first, then the pages: a page rendered again must not find the old answers. A failure of the shared
 * store (Valkey) is thrown after the pages are marked, so a webhook is retried.
 */
async function purgeEverywhere(tags: string[]): Promise<{ purged: number; answers: number }> {
  let failure: unknown = null;
  const answers = apiStore ? await apiStore.purge(tags).catch((e: unknown) => ((failure = e), 0)) : 0;
  forgetChrome(tags);
  const purged = purge(tags);
  warmUp().catch(() => undefined);
  line({ event: 'purge', tags: tags.slice(0, 50), pages: purged, answers, ...(failure ? { error: String(failure) } : {}) });
  if (failure) throw failure;
  return { purged, answers };
}

const webhook = webhookSecret === ''
  ? null
  : makeWebhookHandler({
      secret: webhookSecret,
      invalidate: async (tags) => {
        await purgeEverywhere(tags);
      },
      onOutcome: (o, info) => line({ event: 'webhook', status: o.status, kind: info.event, delivery: info.delivery, ...('reason' in o ? { reason: o.reason } : {}), ...('tags' in o ? { tags: o.tags.length } : {}) }),
    });

/** Every address of this siteaccess a page links to (front page, menus, lists), without view parameters. */
function linkedAliases(html: string): string[] {
  const out = new Set<string>();
  const re = new RegExp(`href="(${config.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:/[^"#?]*)?)"`, 'g');
  for (const m of html.matchAll(re)) {
    const p = parseRequestPath(m[1] ?? '', config.prefix);
    if (p && Object.keys(p.viewParameters).length === 0 && !takesViewParameters(p.alias) && !p.alias.startsWith('_ssr') && !/\.[a-z0-9]{2,4}$/i.test(p.alias)) out.add(p.alias);
  }
  return [...out];
}

/**
 * Keeps the cache warm: the front page, then every address it links to (menus, lists, footer), two at a time; and
 * again every EXP_SSR_REWARM_SECONDS (1800) for the addresses known by then, so visitors rarely wait for a render.
 * Only pages without a copy or with an old one are rendered (a restart restores its copies and renders none of the
 * fresh ones), and addresses of modules and system views (content/, user/, shop/ ...), which the service mostly hands
 * to PHP, are not crawled: every render costs the API several requests.
 */
const REWARM_MS = Number(process.env['EXP_SSR_REWARM_SECONDS'] ?? 1800) * 1000;
const NOT_CRAWLED = /^(content|tags|user|shop|notification|ezinfo|layout|search|explayouts_ui_api|graphql|api)(\/|$)/;
/** The warm-up renders a page that has no copy, was purged (at 0), or is older than one re-warm period. */
function needsRender(alias: string): boolean {
  const e = pageCache.get(alias);
  return !e || e.at === 0 || Date.now() - e.at >= REWARM_MS;
}
let warming = false;
async function warmUp(): Promise<void> {
  // EXP_SSR_WARM=off: no warm-up (a test instance that renders only the pages it is asked for)
  if (warming || process.env['EXP_SSR_WARM'] === 'off') return;
  warming = true;
  const t0 = performance.now();
  try {
    const front = needsRender('') ? await render('').catch(() => null) : (pageCache.get('') ?? null);
    const crawl = (a: string) => !NOT_CRAWLED.test(a);
    // error pages are not kept warm: any address can ask for one, and the next visit renders it again anyway
    const known = [...pageCache].filter(([, e]) => e.status === undefined || e.status === 200).map(([k]) => k);
    const aliases = new Set<string>([...known, ...(front?.html ? linkedAliases(front.html) : [])].filter(crawl));
    aliases.delete('');
    const queue = [...aliases];
    let rendered = 0;
    const worker = async (): Promise<void> => {
      for (let a = queue.shift(); a !== undefined; a = queue.shift()) {
        const e = needsRender(a) ? (rendered++, await render(a).catch(() => null)) : (pageCache.get(a) ?? null);
        if (e?.html) for (const more of linkedAliases(e.html)) if (crawl(more) && !aliases.has(more) && aliases.size < MAX_ENTRIES) { aliases.add(more); queue.push(more); }
      }
    };
    await Promise.all([worker(), worker()]);
    line({ event: 'warm', pages: aliases.size + 1, rendered, cached: pageCache.size, ms: Math.round(performance.now() - t0) });
  } finally {
    warming = false;
    // a purge while this round ran: one more round for the pages it marked
    if ([...pageCache.values()].some((e) => e.at === 0)) setTimeout(() => warmUp().catch(() => undefined), 5000).unref();
  }
}
setInterval(() => warmUp().catch(() => undefined), REWARM_MS).unref();
// the front page of the siteaccess every 60 seconds (EXP_SSR_FRONT_SECONDS), whatever else happens
if (process.env['EXP_SSR_WARM'] !== 'off') setInterval(() => render('').catch(() => undefined), Number(process.env['EXP_SSR_FRONT_SECONDS'] ?? 60) * 1000).unref();

const server = createServer((req, res) => {
  handle(req, res).catch((e: unknown) => {
    stats.errors++;
    line({ status: 500, error: String(e) });
    if (!res.headersSent) res.writeHead(503, { 'X-Exp-SSR': 'pass', 'X-Accel-Redirect': '@exp_ssr_php' });
    res.end();
  });
});
server.keepAliveTimeout = 65_000;
server.listen(config.port, config.host, () => {
  const restored = restoreCache();
  warmUp().catch(() => undefined);
  line({ event: 'listening', restored, version: VERSION, host: config.host, port: config.port, siteaccess: config.siteaccess, prefix: config.prefix, site: config.siteUrl, client: CLIENT, apiCache: apiStore ? `${apiStore.kind} ${apiCache.ttlSeconds}s` : 'off', webhook: webhookSecret !== '' });
});
for (const sig of ['SIGTERM', 'SIGINT'] as const) {
  process.on(sig, () => {
    line({ event: 'stopping', signal: sig });
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
