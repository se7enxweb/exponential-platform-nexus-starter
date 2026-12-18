/**
 * A minimal Valkey/Redis client: RESP2 over one TCP, TLS or Unix socket, pipelined, no dependency. It knows only what
 * the API cache needs (a command in, a reply out). Every failure rejects the command: the cache then answers "not
 * cached" and the page is rendered from the API, so an unreachable Valkey never fails a page.
 *
 * Addresses: `redis://[user:password@]host[:port][/db]`, `rediss://...` (TLS), `valkey://` and `valkeys://` the same,
 * `unix:///path/to/socket[?db=N]`.
 */

import { connect as netConnect, type Socket } from 'node:net';
import { connect as tlsConnect } from 'node:tls';

export type RespValue = string | number | null | RespError | RespValue[];

export class RespError extends Error {}

export interface RespAddress {
  host: string;
  port: number;
  path: string | null;
  tls: boolean;
  username: string | null;
  password: string | null;
  db: number;
}

/** Reads a Valkey address; throws on anything else. */
export function parseRespUrl(url: string): RespAddress {
  const u = new URL(url);
  const scheme = u.protocol.replace(/:$/, '');
  const db = (s: string | null) => {
    const n = Number(s ?? 0);
    if (!Number.isInteger(n) || n < 0) throw new Error(`EXP_SSR_VALKEY_URL: database "${s ?? ''}" is not a number`);
    return n;
  };
  if (scheme === 'unix') {
    return { host: '', port: 0, path: decodeURIComponent(u.pathname), tls: false, username: null, password: u.password ? decodeURIComponent(u.password) : null, db: db(u.searchParams.get('db')) };
  }
  if (!['redis', 'rediss', 'valkey', 'valkeys'].includes(scheme)) throw new Error(`EXP_SSR_VALKEY_URL: unknown scheme ${scheme} (redis://, rediss://, valkey://, unix://)`);
  return {
    host: u.hostname.replace(/^\[|\]$/g, '') || '127.0.0.1',
    port: u.port ? Number(u.port) : 6379,
    path: null,
    tls: scheme === 'rediss' || scheme === 'valkeys',
    username: u.username ? decodeURIComponent(u.username) : null,
    password: u.password ? decodeURIComponent(u.password) : null,
    db: db(u.pathname.replace(/^\//, '') || null),
  };
}

/** One command as RESP: an array of bulk strings. */
export function encodeCommand(args: readonly (string | number)[]): Buffer {
  const parts: Buffer[] = [Buffer.from(`*${args.length}\r\n`)];
  for (const a of args) {
    const b = Buffer.from(String(a), 'utf8');
    parts.push(Buffer.from(`$${b.length}\r\n`), b, Buffer.from('\r\n'));
  }
  return Buffer.concat(parts);
}

/** One reply from `pos`: the value and where the next one starts, or null when the buffer holds only a part of it. */
export function parseReply(buf: Buffer, pos: number): [RespValue, number] | null {
  if (pos >= buf.length) return null;
  const eol = buf.indexOf('\r\n', pos);
  if (eol < 0) return null;
  const type = String.fromCharCode(buf[pos] ?? 0);
  const line = buf.toString('utf8', pos + 1, eol);
  switch (type) {
    case '+':
      return [line, eol + 2];
    case '-':
      return [new RespError(line), eol + 2];
    case ':':
      return [Number(line), eol + 2];
    case '$': {
      const n = Number(line);
      if (n < 0) return [null, eol + 2];
      const end = eol + 2 + n;
      if (buf.length < end + 2) return null;
      return [buf.toString('utf8', eol + 2, end), end + 2];
    }
    case '*': {
      const n = Number(line);
      if (n < 0) return [null, eol + 2];
      const out: RespValue[] = [];
      let p = eol + 2;
      for (let i = 0; i < n; i++) {
        const r = parseReply(buf, p);
        if (!r) return null;
        out.push(r[0]);
        p = r[1];
      }
      return [out, p];
    }
    default:
      throw new RespError(`unexpected reply type ${JSON.stringify(type)}`);
  }
}

interface Pending {
  resolve: (v: RespValue) => void;
  reject: (e: Error) => void;
  timer: NodeJS.Timeout;
}

export interface RespClientOptions {
  /** Milliseconds a reply may take before the connection is dropped (default 500). */
  timeoutMs?: number;
  /** Milliseconds after a failed connection before the next try (default 2000); commands fail at once meanwhile. */
  retryAfterMs?: number;
}

export class RespClient {
  private socket: Socket | null = null;
  private ready = false;
  private queue: Pending[] = [];
  private buffer: Buffer = Buffer.alloc(0);
  private downUntil = 0;
  private readonly timeoutMs: number;
  private readonly retryAfterMs: number;

  constructor(private readonly address: RespAddress, options: RespClientOptions = {}) {
    this.timeoutMs = options.timeoutMs ?? 500;
    this.retryAfterMs = options.retryAfterMs ?? 2000;
  }

  /** Sends one command; the reply, or a rejection (an error reply of the server is a RespError). */
  command(args: readonly (string | number)[]): Promise<RespValue> {
    if (Date.now() < this.downUntil) return Promise.reject(new Error('valkey: unavailable'));
    const socket = this.socket ?? this.open();
    return new Promise<RespValue>((resolve, reject) => {
      let done = false;
      const timer = this.deadline(() => done);
      this.queue.push({
        resolve: (v) => {
          done = true;
          clearTimeout(timer);
          if (v instanceof RespError) reject(v);
          else resolve(v);
        },
        reject: (e) => {
          done = true;
          clearTimeout(timer);
          reject(e);
        },
        timer,
      });
      socket.write(encodeCommand(args));
    });
  }

  /** Several commands in one write; their replies in order. */
  async pipeline(commands: readonly (readonly (string | number)[])[]): Promise<RespValue[]> {
    return Promise.all(commands.map((c) => this.command(c)));
  }

  close(): void {
    this.socket?.destroy();
    this.socket = null;
  }

  get connected(): boolean {
    return this.ready;
  }

  private open(): Socket {
    const a = this.address;
    const socket = a.path ? netConnect(a.path) : a.tls ? tlsConnect({ host: a.host, port: a.port, servername: a.host }) : netConnect(a.port, a.host);
    socket.setNoDelay(true);
    // the connection never keeps the process alive on its own (the HTTP server does)
    socket.unref();
    this.socket = socket;
    this.buffer = Buffer.alloc(0);
    // an old socket's late events never touch the connection that replaced it
    socket.on('data', (chunk: Buffer) => {
      if (this.socket === socket) this.onData(chunk);
    });
    socket.on('error', (e) => {
      if (this.socket === socket) this.fail(e);
    });
    socket.on('close', () => {
      if (this.socket === socket) this.fail(new Error('valkey: connection closed'));
    });
    socket.once(a.tls && !a.path ? 'secureConnect' : 'connect', () => {
      if (this.socket === socket) this.ready = true;
    });
    // AUTH and SELECT go first; their replies are taken off the queue like any other (a refusal closes the socket).
    const setup: (string | number)[][] = [];
    if (a.password !== null) setup.push(a.username ? ['AUTH', a.username, a.password] : ['AUTH', a.password]);
    if (a.db > 0) setup.push(['SELECT', a.db]);
    for (const args of setup) {
      let done = false;
      const timer = this.deadline(() => done);
      this.queue.push({
        resolve: (v) => {
          done = true;
          clearTimeout(timer);
          if (v instanceof RespError) this.fail(new Error(`valkey: ${args[0]} refused: ${v.message}`));
        },
        reject: () => {
          done = true;
          clearTimeout(timer);
        },
        timer,
      });
      socket.write(encodeCommand(args));
    }
    return socket;
  }

  /**
   * The timer of one command. When it fires, the reply may already be waiting in the socket: a page render that held
   * the event loop delays both, and timers run before sockets are read. So the reply gets one more turn of the loop
   * (setImmediate runs after the sockets were read) before the connection is given up.
   */
  private deadline(answered: () => boolean): NodeJS.Timeout {
    return setTimeout(() => {
      setImmediate(() => {
        if (!answered()) this.fail(new Error('valkey: no reply in time'));
      });
    }, this.timeoutMs);
  }

  private onData(chunk: Buffer): void {
    this.buffer = this.buffer.length === 0 ? chunk : Buffer.concat([this.buffer, chunk]);
    let pos = 0;
    for (;;) {
      let r: [RespValue, number] | null;
      try {
        r = parseReply(this.buffer, pos);
      } catch (e) {
        this.fail(e instanceof Error ? e : new Error(String(e)));
        return;
      }
      if (!r) break;
      pos = r[1];
      this.queue.shift()?.resolve(r[0]);
    }
    this.buffer = pos >= this.buffer.length ? Buffer.alloc(0) : this.buffer.subarray(pos);
  }

  /** Drops the connection: every waiting command fails, the next one reconnects after retryAfterMs. */
  private fail(e: Error): void {
    if (this.socket === null && this.queue.length === 0) return;
    if (!this.ready) this.downUntil = Date.now() + this.retryAfterMs;
    this.ready = false;
    const s = this.socket;
    this.socket = null;
    s?.destroy();
    const waiting = this.queue;
    this.queue = [];
    for (const p of waiting) p.reject(e);
  }
}
