/**
 * The preview image of a YouTube video, chosen as media's video_thumbnail() does
 * (sevenxThemesMediaYouTube::thumbnailUrl): the copy stored below storage/images, else the copy the theme
 * ships for the demo videos, else the placeholder. The SSR cannot read the cluster's shared store, so it asks
 * the site itself (HEAD) and remembers the answer: found for good, not found for ten minutes.
 */
import { fileAnswer, videoPreview } from './lib.js';
import type { BlockData } from './types.js';

/** Signs the service's own requests (selfsign.ts, handed in by the server: this module is also in the browser bundle). */
export type Signer = (url: string, method: string) => string | null;

/** mqdefault for the item views, hqdefault for the full view's player (content/parts/youtube_player.tpl). */
export type ThumbSize = 'mqdefault' | 'hqdefault';
export const VIDEO_PLACEHOLDER = '/extension/sevenx_themes_media/design/media/images/video-placeholder.svg';
export const youtubeThumbPath = (id: string, size: ThumbSize = 'mqdefault'): string => `/var/site/storage/images/_video-thumbnails/youtube-${id}-${size}.jpg`;
const shippedThumbPath = (id: string, size: ThumbSize): string => `/extension/sevenx_themes_media/design/media/images/video-thumbnails/youtube-${id}-${size}.jpg`;

/** sevenxThemesMediaYouTube::id(): the 11-character id of a stored identifier or a YouTube address, else ''. */
export function youtubeId(value: string): string {
  const v = value.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  const m = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtube-nocookie\.com\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/.exec(v);
  return m?.[1] ?? '';
}

const known = new Map<string, { path: string; until: number }>();
const NOT_FOUND_FOR = 10 * 60 * 1000;

/**
 * Whether the site has the file: true or false only when it says so (fileAnswer()); no answer (rate limited, a server
 * error, a timeout) is thrown, so the page is not drawn with the placeholder and the placeholder is not remembered.
 */
async function exists(siteUrl: string, path: string, sign?: Signer): Promise<boolean> {
  const url = siteUrl.replace(/\/$/, '') + path;
  const sig = sign ? sign(url, 'HEAD') : null;
  const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(3000), headers: { 'User-Agent': 'exp-react-ssr', ...(sig ? { 'X-Exp-Self': sig } : {}) } });
  const answer = fileAnswer(r.status, r.headers.get('content-type') ?? '');
  if (answer === 'unknown') throw new Error(`video thumbnail ${path}: no answer (HTTP ${r.status})`);
  return answer === 'found';
}

export async function videoThumb(id: string, siteUrl: string, now = Date.now(), sign?: Signer, size: ThumbSize = 'mqdefault'): Promise<string> {
  const key = `${id}-${size}`;
  const k = known.get(key);
  if (k && k.until > now) return k.path;
  for (const path of [youtubeThumbPath(id, size), shippedThumbPath(id, size)]) {
    if (await exists(siteUrl, path, sign)) {
      known.set(key, { path, until: Infinity });
      return path;
    }
  }
  known.set(key, { path: VIDEO_PLACEHOLDER, until: now + NOT_FOUND_FOR });
  return VIDEO_PLACEHOLDER;
}

/** Sets item.video.thumb on every YouTube item of the blocks (and their child blocks). */
export async function resolveVideoThumbs(blocks: BlockData[], siteUrl: string, sign?: Signer): Promise<void> {
  const jobs: Promise<void>[] = [];
  const walk = (bs: BlockData[]) => {
    for (const b of bs) {
      for (const it of b.items) {
        const v = it.video;
        if (v && videoPreview(v) === 'youtube') jobs.push(videoThumb(v.identifier, siteUrl, Date.now(), sign).then((t) => { v.thumb = t; }));
      }
      walk(b.children);
    }
  };
  walk(blocks);
  await Promise.all(jobs);
}
