/**
 * The pure parts of media's component blocks (explayouts/block/exp_component_*.tpl and block/component/*.tpl) and of
 * the operators they call (sevenxThemesMediaOperators: component_content(), enhanced_link(), videoOptions(),
 * otherSiteHref(); sevenxThemesMediaYouTube::id()). Built as dist/components.js for the tests.
 */

import type { RelatedSite } from '../siteconfig.js';
import type { CmpImage, CmpLink } from '../types.js';

/** A component block's content parameter as component_content() reads it: a positive integer, else null. */
export function componentId(value: string | undefined): number | null {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** A content object by remote id or by id, in the order media's operators try them. */
export type ContentLookup = { remoteId: string } | { id: number };

/**
 * component_content() and the internal links of enhanced_link(): an id of the installation the demo content came
 * from, looked up as remote id media-o-<id+776>, then media-o-<id>, then as content id <id+776>, then <id>.
 */
export function contentLookups(id: number): ContentLookup[] {
  return [{ remoteId: `media-o-${id + 776}` }, { remoteId: `media-o-${id}` }, { id: id + 776 }, { id }];
}

/** The GraphQL argument of a lookup: `remoteId: "..."` or `id: N`. */
export function lookupArgument(l: ContentLookup): string {
  return 'remoteId' in l ? `remoteId: ${JSON.stringify(l.remoteId)}` : `id: ${Math.trunc(l.id)}`;
}

/** A target node as the link operators read it. */
export interface LinkNode {
  name: string;
  classIdentifier: string;
  objectId: number;
  locationId: number;
  pathString: string;
  urlAlias: string;
  /** ng_video only: the options media writes into data-video-options (videoOptionsJson()) */
  video?: VideoFields;
}

export interface VideoFields {
  /** the selection's identifiers (video_type), may be empty */
  type: string[];
  identifier: string;
  /** /content/download/<object>/<attribute> of video_file, or null */
  fileLink: string | null;
  mimeType: string | null;
  /** the poster's original as media's image alias gives it, or null */
  poster: string | null;
  autoplay: boolean;
  /** the YouTube thumbnail video_thumbnail() gives (hqdefault), resolved by the loader */
  thumbnail?: string;
}

/**
 * otherSiteHref(): the address of a node that belongs to another site than the current siteaccess's, or null when
 * it belongs to this one or to none. The deepest home node the node sits under wins; among siteaccesses of one site
 * the first whose locale the object has (languages), else the first.
 */
export function otherSiteHref(node: { pathString: string; urlAlias: string; languages?: readonly string[] }, sites: readonly RelatedSite[], current: string): string | null {
  const path = `/${node.pathString.replace(/^\/+|\/+$/g, '')}/`;
  let owners: RelatedSite[] = [];
  let depth = -1;
  for (const s of sites) {
    const home = `/${s.homePath.replace(/^\/+|\/+$/g, '')}/`;
    if (!path.startsWith(home)) continue;
    const d = home.split('/').length - 1;
    if (d > depth) {
      depth = d;
      owners = [];
    }
    if (d === depth) owners.push(s);
  }
  if (owners.length === 0 || owners.some((o) => o.siteaccess === current)) return null;
  const chosen = owners.find((o) => o.locale !== '' && (node.languages ?? []).includes(o.locale)) ?? owners[0];
  if (!chosen) return null;
  const nodeAlias = node.urlAlias.replace(/^\/+|\/+$/g, '');
  const homeAlias = chosen.homeAlias.replace(/^\/+|\/+$/g, '');
  let inSite = nodeAlias;
  if (homeAlias !== '' && `${nodeAlias}/`.startsWith(`${homeAlias}/`)) inSite = nodeAlias.slice(homeAlias.length).replace(/^\/+|\/+$/g, '');
  const href = chosen.prefix + (inSite === '' ? '/' : `/${inSite}`);
  return href === '' ? '/' : href;
}

/** PHP's json_encode() with its default flags: slashes and every non-ASCII character escaped. */
export function phpJsonEncode(value: unknown): string {
  return JSON.stringify(value)
    .replace(/\//g, '\\/')
    .replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

/** sevenxThemesMediaYouTube::id(): an 11 character id, or the id inside a YouTube address; '' otherwise. */
export function youtubeId(value: string): string {
  const v = value.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  const m = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtube-nocookie\.com\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/].*)?$/.exec(v);
  return m?.[1] ?? '';
}

/**
 * The video type of an ng_video as videoOptions() reads it: the selection's text; with an empty selection (the demo
 * package's options are empty) media maps the stored index (0 upload, 1 youtube, 2 vimeo, 3 dailymotion), which the
 * API does not give: it is told from what the video has (a file: upload; a numeric id: vimeo; x...: dailymotion; an
 * id: youtube).
 */
export function videoTypeOf(v: VideoFields): string {
  const chosen = v.type.find((t) => t !== '');
  if (chosen !== undefined) return chosen;
  if (v.fileLink) return 'upload';
  const id = v.identifier.trim();
  if (id === '') return 'upload';
  if (/^\d+$/.test(id)) return 'vimeo';
  if (/^x[0-9a-z]+$/i.test(id) && !/^[A-Za-z0-9_-]{11}$/.test(id)) return 'dailymotion';
  return 'youtube';
}

/** videoOptions(): the JSON of a video modal trigger, key for key as media writes it. */
export function videoOptionsJson(video: VideoFields | null, title: string): string {
  const o: Record<string, unknown> = { videoTitle: title, type: '', fileLink: null, mimeType: null, identifier: '', poster: null, autoplay: false };
  if (!video) return phpJsonEncode(o);
  const type = videoTypeOf(video);
  o['type'] = type;
  if (type === 'upload') {
    if (video.fileLink) {
      o['fileLink'] = video.fileLink;
      o['mimeType'] = video.mimeType ?? '';
    }
  } else if (['youtube', 'vimeo', 'dailymotion'].includes(type)) {
    o['identifier'] = video.identifier;
    if (type === 'youtube') {
      o['identifier'] = youtubeId(video.identifier);
      o['thumbnail'] = video.thumbnail ?? '';
    }
  }
  if (video.poster) o['poster'] = video.poster;
  o['autoplay'] = video.autoplay;
  // videoOptions() adds the thumbnail after identifier; json_encode keeps the order the keys were set in
  const ordered: Record<string, unknown> = {};
  for (const k of ['videoTitle', 'type', 'fileLink', 'mimeType', 'identifier', 'poster', 'autoplay', 'thumbnail']) if (k in o) ordered[k] = o[k];
  return phpJsonEncode(ordered);
}

/** /content/download/<object>/<attribute> of a file's download address (media writes it without the file name). */
export function downloadLink(url: string | null | undefined, origin: string): string | null {
  if (!url) return null;
  const path = url.startsWith(`${origin}/`) ? url.slice(origin.length) : url;
  const m = /^(?:\/[^/]+)*?(\/content\/download\/\d+\/\d+)(?:\/|$)/.exec(path);
  return m?.[1] ?? null;
}

/** An ngenhancedlink value as the API gives it. */
export interface RawLink {
  type: string;
  url: string | null;
  label: string | null;
  target: string | null;
  suffix: string | null;
  rel: string | null;
  reference: string | null;
}

/** What enhanced_link() needs besides the value: the node an internal reference resolves to, and the site. */
export interface LinkContext {
  /** the resolved target of an internal link (null: not found) */
  node: LinkNode | null;
  sites: readonly RelatedSite[];
  siteaccess: string;
}

/** enhanced_link(): an ngenhancedlink value as media's templates read it, or null where media has false. */
export function enhancedLink(raw: RawLink | null, ctx: LinkContext): CmpLink | null {
  if (!raw || !raw.type) return null;
  const base = { rel: '', video: false, videoOptions: '', formEmbed: false, formModal: false, formObjectId: 0, formNodeId: 0 };
  const target = raw.target ?? '';
  let href = '';
  let absolute = false;
  let text = raw.label ?? '';
  if (raw.type === 'external') {
    href = raw.url ?? raw.reference ?? '';
    if (href.length > 1 && href[0] === '/' && href[1] !== '/') absolute = true;
    if (target !== 'modal' && target !== 'embed') text = href;
    else if (text === '') text = href;
  } else {
    const node = ctx.node;
    if ((target === 'embed' || target === 'modal') && node && node.classIdentifier !== 'ng_video') {
      return { ...base, href: '#', absolute: false, text: node.name, target: '', formEmbed: target === 'embed', formModal: target === 'modal', formObjectId: node.objectId, formNodeId: node.locationId };
    }
    if (target === 'modal' || (node && node.classIdentifier === 'ng_video')) {
      const title = node ? node.name : text;
      return { ...base, href: '#', absolute: false, text: text !== '' ? text : title, target: '', video: true, videoOptions: videoOptionsJson(node?.video ?? null, title) };
    }
    if (node) {
      const other = otherSiteHref(node, ctx.sites, ctx.siteaccess);
      if (other !== null) {
        href = other;
        absolute = true;
      } else href = `/${node.urlAlias}`;
      text = node.name;
    } else {
      href = '#';
      if (text === '') text = '#';
    }
  }
  if (href === '') return null;
  if (raw.suffix) href += raw.suffix;
  return { ...base, href, absolute, text, target: target === 'link_new_tab' || target === '_blank' ? '_blank' : '', rel: raw.rel ?? '' };
}

/**
 * _link.tpl and _feature_item.tpl: a finished address as it is; a path of the site through ezurl (the siteaccess's
 * prefix); anything else (an address, #) as it is.
 */
export function linkTemplateHref(link: CmpLink, prefix: string): string {
  if (link.absolute) return link.href;
  if (link.href.startsWith('/') && !link.href.startsWith('//')) return link.href === '/' ? prefix || '/' : `${prefix}${link.href}`;
  return link.href;
}

/** _feature_item.tpl: rel for a link that opens an address of another host in a new tab. */
export function featureLinkRel(link: CmpLink): string {
  return link.target === '_blank' && (link.href.includes('http://') || link.href.includes('https://')) ? 'nofollow noopener noreferrer' : '';
}

/** The first alias of a list the image has (is_set($img[alias])), '' when none. */
export function firstAlias(image: CmpImage | null, aliases: readonly string[]): string {
  if (!image) return '';
  for (const a of aliases) {
    const u = image.urls[a];
    if (u) return u;
  }
  return '';
}

/** _picture.tpl: the desktop source and the <img> address for a srcset alias and a src alias. */
export function pictureSources(image: CmpImage | null, srcsetAlias = 'original', srcAlias = 'i1920'): { srcset: string; src: string } | null {
  if (!image) return null;
  const aliases = [srcsetAlias];
  if (srcsetAlias !== 'original') aliases.push('large');
  if (srcsetAlias !== 'large') aliases.push('large');
  aliases.push('original');
  const srcset = firstAlias(image, aliases);
  const src = firstAlias(image, [srcAlias, 'large', 'original']);
  return srcset !== '' && src !== '' ? { srcset, src } : null;
}

/** utilities/form/validate.js: the first invalid field is marked and focused. */
export function validateForm(form: HTMLFormElement): boolean {
  const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));
  fields.forEach((f) => f.removeAttribute('aria-invalid'));
  const invalid = fields.find((f) => !f.checkValidity());
  if (invalid) {
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
    return false;
  }
  return true;
}

/**
 * FormModal's request for the pop-up (media 1.5.101): the pop-up is a fragment of the PHP view
 * info-collection/view-modal, so "X-Exp-SSR: off" asks the front to answer it from PHP under the prefix the server-side
 * renderer serves too (/react/); on any other siteaccess the header changes nothing.
 */
export const FORM_MODAL_REQUEST: RequestInit = { headers: { 'X-Exp-SSR': 'off' } };

/**
 * utilities/video-modal/templates.js uploadVideoTemplate of media 1.5.101: the <video> of an uploaded video; the poster
 * attribute only when the video has a poster image (poster="null" made the browser request /null).
 */
export function uploadVideoTemplate(o: { id: string; class: string; controls: string; preload: string; width: string; poster: string | null | undefined }, videoSource: string, autoplayAttribute: string): string {
  const poster = o.poster;
  const posterAttribute = typeof poster === 'string' && poster !== '' && poster !== 'null' && poster !== 'undefined' ? `\n    poster="${poster}"` : '';
  return `<video\n    id="${o.id}"\n    data-setup='{}'\n    class="video-js ${o.class}"\n    ${o.controls}\n    preload="${o.preload}"\n    width="${o.width}"${posterAttribute}\n    ${autoplayAttribute}>\n    ${videoSource}\n  </video>`;
}
