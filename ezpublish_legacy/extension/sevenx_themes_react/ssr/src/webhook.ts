/**
 * The receiver of the kernel's webhooks (`POST /_ssr/webhook`): Exponential sends `publish`, `update`, `trash`, `move`
 * ... with the cache tags they made stale, signed with the end point's secret (EXP_SSR_WEBHOOK_SECRET). The receiver of
 * @exponentialcms/client checks the signature over the raw body and the timestamp (verifyWebhook), drops a delivery
 * it has handled already, and hands the event's tags (tagsForEvent) to `invalidate`, which drops the pages and the API
 * answers that showed them.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { createWebhookReceiver, type WebhookOutcome } from '@exponentialcms/client';

export const MAX_WEBHOOK_BODY = 1_048_576;

export interface WebhookHandlerOptions {
  secret: string;
  /** Drops what showed the tags; a failure answers 500, and Exponential retries the delivery. */
  invalidate: (tags: string[]) => Promise<void>;
  /** Told about every outcome (logging). */
  onOutcome?: (outcome: WebhookOutcome, info: { event: string | null; delivery: string | null }) => void;
}

/** A Node.js request as a Web Request with its body, or null when the body is larger than the limit. */
async function toWebRequest(req: IncomingMessage): Promise<Request | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    size += b.length;
    // past the limit the rest is read and dropped, so the sender gets the answer instead of a reset connection
    if (size <= MAX_WEBHOOK_BODY) chunks.push(b);
  }
  if (size > MAX_WEBHOOK_BODY) return null;
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  const method = req.method ?? 'POST';
  return new Request('http://localhost/_ssr/webhook', { method, headers, ...(method === 'GET' || method === 'HEAD' ? {} : { body: new Uint8Array(Buffer.concat(chunks)) }) });
}

export function makeWebhookHandler(options: WebhookHandlerOptions): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  const receive = createWebhookReceiver({ secret: options.secret, invalidate: (tags) => options.invalidate(tags) });
  return async (req, res) => {
    const info = { event: typeof req.headers['x-exponential-event'] === 'string' ? req.headers['x-exponential-event'] : null, delivery: typeof req.headers['x-exponential-delivery'] === 'string' ? req.headers['x-exponential-delivery'] : null };
    const request = await toWebRequest(req);
    let outcome: WebhookOutcome;
    if (request === null) outcome = { status: 413, reason: 'body too large' };
    else {
      try {
        outcome = await receive(request);
      } catch (e) {
        options.onOutcome?.({ status: 400, reason: `invalidate failed: ${e instanceof Error ? e.message : String(e)}` }, info);
        res.writeHead(500, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
        res.end('purge failed\n');
        return;
      }
    }
    options.onOutcome?.(outcome, info);
    if (outcome.status === 204) {
      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
    } else if (outcome.status === 200) {
      res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end('duplicate\n');
    } else {
      res.writeHead(outcome.status, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end(`${outcome.reason}\n`);
    }
  };
}
