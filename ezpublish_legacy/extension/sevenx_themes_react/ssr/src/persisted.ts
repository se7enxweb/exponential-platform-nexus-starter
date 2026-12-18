/**
 * Automatic persisted queries for the service's own reads: the queries whose text never changes from page to page
 * (PERSISTED_OPERATIONS: the page, the layout, the chrome; their variables carry the address) are sent with their
 * SHA-256 (Apollo's extensions.persistedQuery), so the kernel stores them once and answers them from its response
 * cache (graphql.ini ResponseCache) until content or a layout is published. A query built for one page (the items of a
 * block, a breadcrumb) is sent as it is: it would only fill the store.
 *
 * The kernel decides what it keeps: per siteaccess, schema, the reader's rights and the variables, so a signed-in
 * visitor's read (the session end point) is kept for the visitor's roles, never for the visitor. An installation that
 * refuses persisted queries (PersistedQueries=disabled) gets the plain query again, and none for PERSISTED_RETRY_MS.
 * EXP_SSR_PERSISTED_QUERIES=off sends every query as it is.
 */
import { createHash } from 'node:crypto';
import type { FetchLike } from '@exponentialcms/client';

/** The operations whose document is the same for every page (the address is a variable). */
export const PERSISTED_OPERATIONS: ReadonlySet<string> = new Set([
  'ExponentialLayout',
  'ExponentialLayoutLinks',
  'ReactMediaPage',
  'ReactMediaChrome',
  'ReactMediaPageExtras',
  'ReactMediaResolve',
  'ReactMediaTopics',
  'ReactMediaGallery',
  'ReactMediaChildren',
  'ReactMediaNodeView',
  'ReactMediaSitemap',
  'ReactMediaTagCloud',
]);

/** How long an installation that refused a persisted query is sent plain queries before it is tried again. */
export const PERSISTED_RETRY_MS = 5 * 60_000;

const OPERATION = /^\s*query\s+([A-Za-z_][A-Za-z0-9_]*)/;

/** The name of the query operation a document starts with, or null. */
export function operationOf(query: string): string | null {
  return OPERATION.exec(query)?.[1] ?? null;
}

/** The body with the persisted query extension, or null when the request is not one to persist (pure). */
export function persistedBody(body: unknown): string | null {
  if (typeof body !== 'string') return null;
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(body) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object' || typeof parsed['query'] !== 'string' || parsed['extensions'] !== undefined) return null;
  const query = parsed['query'];
  const name = operationOf(query);
  if (name === null || !PERSISTED_OPERATIONS.has(name)) return null;
  const sha256Hash = createHash('sha256').update(query).digest('hex');
  return JSON.stringify({ ...parsed, extensions: { persistedQuery: { version: 1, sha256Hash } } });
}

/** Whether an answer says the installation takes no persisted queries. */
export function refusesPersisted(text: string): boolean {
  return text.includes('PersistedQueryNotSupported') || text.includes('PERSISTED_QUERY_NOT_SUPPORTED');
}

/** A fetch that sends the persisted operations' POST bodies as automatic persisted queries. */
export function persistedFetch(inner: FetchLike, env: Record<string, string | undefined> = process.env, now: () => number = Date.now): FetchLike {
  if ((env['EXP_SSR_PERSISTED_QUERIES'] ?? 'on') === 'off') return inner;
  let refusedUntil = 0;
  return async (input, init) => {
    const method = (init?.method ?? 'GET').toUpperCase();
    const body = method === 'POST' && now() >= refusedUntil ? persistedBody(init?.body) : null;
    if (body === null) return inner(input, init);
    const response = await inner(input, { ...init, body });
    if (response.status !== 200 && response.status !== 400) return response;
    // the kernel's response cache answered (HIT) or kept it (MISS): taken as a persisted query
    const state = response.headers.get('X-GraphQL-Cache');
    if (state === 'HIT' || state === 'MISS') return response;
    const text = await response.clone().text();
    if (!refusesPersisted(text)) return response;
    refusedUntil = now() + PERSISTED_RETRY_MS;
    return inner(input, init);
  };
}
