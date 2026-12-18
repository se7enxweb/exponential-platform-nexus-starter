/**
 * The cache of API answers: a GraphQL query with its variables in a siteaccess -> the answer with its cache tags.
 * It sits in front of the API as the `fetch` of @exponentialcms/client, so every query of every page render goes
 * through it, and the same answer (the menus, the site info, the footer links, a shared layout) is fetched once for
 * all pages. Entries are dropped by the API's own cache tags (X-Exponential-Cache-Tags), as the pages are, and by age.
 *
 * Stores: Valkey/Redis when EXP_SSR_VALKEY_URL is set (shared by every service and node using it), else this process.
 * Only anonymous, successful, read-only answers are kept: a mutation, an answer with errors, a request that signs in
 * (Authorization, Cookie) or one with files goes straight to the API.
 */

import { createHash } from 'node:crypto';
import { isMutationDocument, type FetchLike } from '@exponentialcms/client';
import { RespClient, parseRespUrl, type RespValue } from './resp.js';

/** What is kept of an answer: enough to give the client the same Response again. */
export interface StoredAnswer {
  status: number;
  body: string;
  /** The headers the client reads: Content-Type, X-Exponential-Cache-Tags, X-GraphQL-Schema, X-Request-Id. */
  headers: Record<string, string>;
}

export interface AnswerStore {
  readonly kind: 'memory' | 'valkey';
  get(key: string): Promise<StoredAnswer | null>;
  set(key: string, answer: StoredAnswer, tags: readonly string[], ttlSeconds: number): Promise<void>;
  /** Drops the answers that carry one of the tags; none, or `ez-all` among them: every answer. The number dropped. */
  purge(tags: readonly string[]): Promise<number>;
  size(): Promise<number>;
}

export const ALL_TAG = 'ez-all';
const TAG_HEADER = 'X-Exponential-Cache-Tags';
const KEPT_HEADERS = ['Content-Type', TAG_HEADER, 'X-GraphQL-Schema', 'X-Request-Id'];

export function purgesAll(tags: readonly string[]): boolean {
  return tags.length === 0 || tags.includes(ALL_TAG);
}

/** In this process: a map with a tag index, oldest dropped beyond `maxEntries`. */
export class MemoryStore implements AnswerStore {
  readonly kind = 'memory' as const;
  private readonly entries = new Map<string, { answer: StoredAnswer; tags: readonly string[]; expires: number }>();
  private readonly byTag = new Map<string, Set<string>>();

  constructor(private readonly maxEntries = 5000, private readonly now: () => number = Date.now) {}

  async get(key: string): Promise<StoredAnswer | null> {
    const e = this.entries.get(key);
    if (!e) return null;
    if (e.expires <= this.now()) {
      this.drop(key);
      return null;
    }
    return e.answer;
  }

  async set(key: string, answer: StoredAnswer, tags: readonly string[], ttlSeconds: number): Promise<void> {
    this.drop(key);
    this.entries.set(key, { answer, tags, expires: this.now() + ttlSeconds * 1000 });
    for (const t of tags) {
      let s = this.byTag.get(t);
      if (!s) this.byTag.set(t, (s = new Set()));
      s.add(key);
    }
    while (this.entries.size > this.maxEntries) this.drop(this.entries.keys().next().value as string);
  }

  async purge(tags: readonly string[]): Promise<number> {
    if (purgesAll(tags)) {
      const n = this.entries.size;
      this.entries.clear();
      this.byTag.clear();
      return n;
    }
    let n = 0;
    for (const t of tags) {
      for (const key of [...(this.byTag.get(t) ?? [])]) {
        if (this.drop(key)) n++;
      }
    }
    return n;
  }

  async size(): Promise<number> {
    return this.entries.size;
  }

  private drop(key: string): boolean {
    const e = this.entries.get(key);
    if (!e) return false;
    this.entries.delete(key);
    for (const t of e.tags) {
      const s = this.byTag.get(t);
      s?.delete(key);
      if (s && s.size === 0) this.byTag.delete(t);
    }
    return true;
  }
}

/**
 * In Valkey/Redis: `<prefix>a:<key>` holds the answer (with an expiry), `<prefix>t:<tag>` the set of keys that carry
 * the tag (expiring with the longest of them). A purge reads the sets of its tags and deletes their keys.
 */
export class ValkeyStore implements AnswerStore {
  readonly kind = 'valkey' as const;

  constructor(private readonly client: RespClient, private readonly prefix: string) {}

  static fromUrl(url: string, prefix: string, timeoutMs?: number): ValkeyStore {
    return new ValkeyStore(new RespClient(parseRespUrl(url), timeoutMs === undefined ? {} : { timeoutMs }), prefix);
  }

  async get(key: string): Promise<StoredAnswer | null> {
    const v = await this.client.command(['GET', `${this.prefix}a:${key}`]);
    if (typeof v !== 'string') return null;
    try {
      const parsed = JSON.parse(v) as StoredAnswer;
      return typeof parsed.body === 'string' && typeof parsed.status === 'number' ? parsed : null;
    } catch {
      return null;
    }
  }

  async set(key: string, answer: StoredAnswer, tags: readonly string[], ttlSeconds: number): Promise<void> {
    const ttl = Math.max(1, Math.round(ttlSeconds));
    const commands: (string | number)[][] = [['SET', `${this.prefix}a:${key}`, JSON.stringify(answer), 'EX', ttl]];
    for (const t of tags) {
      // every answer lives the same ttl, so the newest one listed in a set is the one that lives longest
      commands.push(['SADD', `${this.prefix}t:${t}`, key], ['EXPIRE', `${this.prefix}t:${t}`, ttl]);
    }
    await Promise.allSettled(commands.map((c) => this.client.command(c)));
  }

  async purge(tags: readonly string[]): Promise<number> {
    if (purgesAll(tags)) return this.purgeAll();
    const sets = await this.client.pipeline(tags.map((t) => ['SMEMBERS', `${this.prefix}t:${t}`]));
    const keys = new Set<string>();
    for (const s of sets) if (Array.isArray(s)) for (const k of s) if (typeof k === 'string') keys.add(`${this.prefix}a:${k}`);
    const tagKeys = tags.map((t) => `${this.prefix}t:${t}`);
    const deleted = keys.size > 0 ? await this.client.command(['DEL', ...keys]) : 0;
    await this.client.command(['DEL', ...tagKeys]);
    return typeof deleted === 'number' ? deleted : 0;
  }

  async size(): Promise<number> {
    return (await this.scan(`${this.prefix}a:*`)).length;
  }

  private async purgeAll(): Promise<number> {
    const answers = await this.scan(`${this.prefix}a:*`);
    const all = [...answers, ...(await this.scan(`${this.prefix}t:*`))];
    for (let i = 0; i < all.length; i += 500) await this.client.command(['DEL', ...all.slice(i, i + 500)]);
    return answers.length;
  }

  private async scan(match: string): Promise<string[]> {
    const out: string[] = [];
    let cursor = '0';
    do {
      const r: RespValue = await this.client.command(['SCAN', cursor, 'MATCH', match, 'COUNT', 1000]);
      if (!Array.isArray(r) || typeof r[0] !== 'string' || !Array.isArray(r[1])) break;
      cursor = r[0];
      for (const k of r[1]) if (typeof k === 'string') out.push(k);
    } while (cursor !== '0');
    return out;
  }
}

export interface CacheStats {
  hits: number;
  misses: number;
  bypassed: number;
  stored: number;
  storeErrors: number;
}

export interface CachingFetchOptions {
  store: AnswerStore;
  /** Seconds an answer is kept (a purge by tag drops it sooner). */
  ttlSeconds: number;
  /** The fetch that reaches the API (default globalThis.fetch). */
  fetch?: FetchLike;
  stats?: CacheStats;
}

export function newStats(): CacheStats {
  return { hits: 0, misses: 0, bypassed: 0, stored: 0, storeErrors: 0 };
}

function headerOf(headers: HeadersInit | undefined, name: string): string | undefined {
  if (!headers) return undefined;
  const h = new Headers(headers);
  return h.get(name) ?? undefined;
}

/**
 * The key of a request, or null when it must not be cached: the address, the siteaccess, the language of messages
 * and the exact JSON body (query, variables, operation) of an anonymous read.
 */
export function cacheKey(input: string, init: RequestInit): string | null {
  const method = (init.method ?? 'GET').toUpperCase();
  if (method !== 'POST' && method !== 'GET') return null;
  if (method === 'POST' && typeof init.body !== 'string') return null;
  if (headerOf(init.headers, 'Authorization') || headerOf(init.headers, 'Cookie')) return null;
  let query: unknown;
  try {
    if (method === 'POST') query = (JSON.parse(init.body as string) as { query?: unknown }).query;
    else query = new URL(input).searchParams.get('query');
  } catch {
    return null;
  }
  if (typeof query === 'string' && isMutationDocument(query)) return null;
  const parts = [method, input, headerOf(init.headers, 'X-Siteaccess') ?? '', headerOf(init.headers, 'Accept-Language') ?? '', method === 'POST' ? (init.body as string) : ''];
  return createHash('sha256').update(parts.join('\n')).digest('hex');
}

function toResponse(a: StoredAnswer, state: 'HIT' | 'MISS'): Response {
  const empty = a.status === 204 || a.status === 205 || a.status === 304;
  return new Response(empty ? null : a.body, { status: a.status, headers: { ...a.headers, 'X-Exp-SSR-API-Cache': state } });
}

/** Whether an answer may be kept: 200 and a GraphQL answer with data and without errors. */
export function cacheable(status: number, body: string): boolean {
  if (status !== 200) return false;
  try {
    const parsed = JSON.parse(body) as { data?: unknown; errors?: unknown };
    return parsed.data !== undefined && parsed.data !== null && (!Array.isArray(parsed.errors) || parsed.errors.length === 0);
  } catch {
    return false;
  }
}

/**
 * A fetch for createClient({ fetch }) that answers from the store when it can, and otherwise asks the API once per
 * key at a time (requests for the same key wait for that one) and keeps a cacheable answer.
 */
export function cachingFetch(options: CachingFetchOptions): FetchLike {
  const base: FetchLike = options.fetch ?? ((input, init) => fetch(input, init));
  const stats = options.stats ?? newStats();
  const inflight = new Map<string, Promise<StoredAnswer>>();
  return async (input, init) => {
    const key = cacheKey(input, init);
    if (key === null) {
      stats.bypassed++;
      return base(input, init);
    }
    const hit = await options.store.get(key).catch(() => {
      stats.storeErrors++;
      return null;
    });
    if (hit) {
      stats.hits++;
      return toResponse(hit, 'HIT');
    }
    stats.misses++;
    let p = inflight.get(key);
    if (!p) {
      p = (async () => {
        const response = await base(input, init);
        const body = await response.text();
        const headers: Record<string, string> = {};
        for (const name of KEPT_HEADERS) {
          const v = response.headers.get(name);
          if (v !== null) headers[name] = v;
        }
        const answer: StoredAnswer = { status: response.status, body, headers };
        if (cacheable(response.status, body)) {
          const tags = (headers[TAG_HEADER] ?? '').split(/[\s,]+/).filter((t) => t !== '');
          await options.store.set(key, answer, tags, options.ttlSeconds).then(
            () => {
              stats.stored++;
            },
            () => {
              stats.storeErrors++;
            },
          );
        }
        return answer;
      })().finally(() => inflight.delete(key));
      inflight.set(key, p);
    }
    return toResponse(await p, 'MISS');
  };
}

export interface ApiCacheConfig {
  enabled: boolean;
  valkeyUrl: string | null;
  prefix: string;
  ttlSeconds: number;
}

/**
 * EXP_SSR_API_CACHE (on; `off` switches it off), EXP_SSR_VALKEY_URL, EXP_SSR_VALKEY_PREFIX (`expssr:<siteaccess>:`),
 * EXP_SSR_API_CACHE_TTL (seconds; default 3600 with a webhook secret, whose purges keep it fresh, else 60).
 */
export function readApiCacheConfig(env: Record<string, string | undefined>, siteaccess: string): ApiCacheConfig {
  const hooked = (env['EXP_SSR_WEBHOOK_SECRET'] ?? '') !== '';
  const ttl = Number(env['EXP_SSR_API_CACHE_TTL'] ?? (hooked ? 3600 : 60));
  const valkeyUrl = (env['EXP_SSR_VALKEY_URL'] ?? '').trim();
  if (valkeyUrl !== '') parseRespUrl(valkeyUrl);
  return {
    enabled: !['off', '0', 'false', 'disabled'].includes((env['EXP_SSR_API_CACHE'] ?? 'on').toLowerCase()),
    valkeyUrl: valkeyUrl === '' ? null : valkeyUrl,
    prefix: env['EXP_SSR_VALKEY_PREFIX'] ?? `expssr:${siteaccess}:`,
    ttlSeconds: Number.isFinite(ttl) && ttl > 0 ? ttl : 60,
  };
}

export function makeStore(c: ApiCacheConfig): AnswerStore {
  return c.valkeyUrl ? ValkeyStore.fromUrl(c.valkeyUrl, c.prefix) : new MemoryStore();
}
