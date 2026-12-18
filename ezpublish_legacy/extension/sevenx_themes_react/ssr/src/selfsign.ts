/**
 * The request shield's own-request signature (exp_request_shield, expRequestShield::selfHeader()): the installation's
 * own requests carry `X-Exp-Self: <time>.<hmac>`, an HMAC-SHA256 over the time, the method, the host and the path with
 * its query, made with the key only the installation has (var/request-shield/cache/self.key, readable by the site's
 * user). The shield lets such a request through before its checks, for two minutes and only for that address; the
 * kernel's own rules (policies, the session, form tokens) still apply in full. The SSR signs only its server-side
 * calls to the session endpoint; a visitor never sees the key or a signature it could reuse elsewhere.
 */
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const KEY_FILE = process.env['EXP_SSR_SELF_KEY_FILE'] || join(here, '..', '..', '..', '..', 'var', 'request-shield', 'cache', 'self.key');
let key: string | null | undefined;

function selfKey(file: string): string | null {
  if (key !== undefined && file === KEY_FILE) return key;
  let k: string | null = null;
  try {
    const v = readFileSync(file, 'utf8').trim();
    k = /^[0-9a-f]{64}$/.test(v) ? v : null;
  } catch {
    k = null;
  }
  if (file === KEY_FILE) key = k;
  return k;
}

/** The value of X-Exp-Self for this request, or null without a key (no shield installed: nothing to sign). */
export function ownRequestSignature(url: string, method: string, now = Math.floor(Date.now() / 1000), file = KEY_FILE): string | null {
  const k = selfKey(file);
  if (!k) return null;
  const u = new URL(url);
  const target = (u.pathname || '/') + u.search;
  const mac = createHmac('sha256', k).update(`${Math.trunc(now)}\n${method.toUpperCase()}\n${u.hostname.toLowerCase()}\n${target}`).digest('hex');
  return `${Math.trunc(now)}.${mac}`;
}
