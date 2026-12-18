/**
 * The content objects of a layout's component blocks (exp_component_*), read from the API as media's templates read
 * them: component_content() for the object, enhanced_link() for its links, the site of every linked node.
 * Anything the API cannot answer fails the page (it then goes to PHP media) rather than drawing a different block.
 */

import type { ExponentialClient } from '@exponentialcms/client';
import { getSiteConfig } from '../siteconfig.js';
import { imageHref, localizeHtml, tocAnchors, type ServiceConfig } from '../lib.js';
import { videoThumb, VIDEO_PLACEHOLDER, type Signer } from '../videothumb.js';
import { componentId, contentLookups, downloadLink, enhancedLink, lookupArgument, otherSiteHref, youtubeId, videoTypeOf, type LinkNode, type RawLink, type VideoFields } from './component-lib.js';
import type { BlockData, CmpImage, CmpItem, CmpLink, CmpLogo, ComponentData } from '../types.js';

type Raw = Record<string, unknown>;

function obj(v: unknown): Raw | null {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null;
}
function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}
function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

const LINK = '{ type url label target suffix rel reference }';
const IMG = (aliases: readonly string[], focal: boolean) =>
  `{ alt ${aliases.map((a) => `${a}: url(alias: "${a}")`).join(' ')}${focal ? ' focal: focalPoint(alias: "i1920") { x y }' : ''} }`;
const HEADER = `eyebrow_title title description { html } link_1 ${LINK} link_2 ${LINK}`;
const PICTURE = `image ${IMG(['original', 'large', 'i1920'], true)}`;
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const FEATURE_ITEM = (i: number) =>
  `item_${i}_title item_${i}_highlight_title item_${i}_description { html } item_${i}_icon { path } item_${i}_image ${IMG(['i770', 'large', 'original'], false)} item_${i}_link ${LINK}`;
const QUOTE_ITEM = (i: number) =>
  `item_${i}_title item_${i}_description { html } item_${i}_person_image ${IMG(['i160', 'original'], false)} item_${i}_person_name item_${i}_person_description`;

/** The fields of a component object that media's block/component/*.tpl read. */
export const COMPONENT_SELECTION = [
  'id classIdentifier mainLocation { id }',
  `... on ng_component_hero { ${HEADER} ${PICTURE} }`,
  `... on ng_component_about { ${HEADER} description_2 { html } ${PICTURE} }`,
  `... on ng_component_lead { title description { html } link_1 ${LINK} }`,
  `... on ng_component_logos { ${HEADER} logos { name ... on ng_logo { logo { original: url(alias: "original") } logo_svg { path } } } }`,
  `... on ng_component_features { ${HEADER} ${SLOTS.map(FEATURE_ITEM).join(' ')} }`,
  `... on ng_component_quote { ${SLOTS.map(QUOTE_ITEM).join(' ')} }`,
].join(' ');

/** What enhanced_link() reads of the node an internal link names. */
const TARGET_SELECTION =
  'id name classIdentifier mainLocation { id pathString urlAlias } ... on ng_video { video_type video_identifier video_file { url mimeType } poster { original: url(alias: "original") } autoplay }';

/** Refs per resolve query: four lookups each, so a page with many links stays under the API's complexity limit. */
const REFS_PER_QUERY = 6;

function chunks<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** Every component block of a layout (containers' children included) with its content id. */
function componentBlocks(blocks: BlockData[]): BlockData[] {
  return blocks.flatMap((b) => [...(b.definition.startsWith('exp_component_') ? [b] : []), ...componentBlocks(b.children)]);
}

/** The first of the four lookups that finds an object, per id: one query for all ids (fields: selection). */
async function resolveIds(client: ExponentialClient, ids: number[], selection: string): Promise<Map<number, Raw>> {
  const found = new Map<number, Raw>();
  await Promise.all(
    chunks(ids, REFS_PER_QUERY).map(async (part) => {
      const q = `{ ${part.flatMap((id) => contentLookups(id).map((l, k) => `r${id}_${k}: content(${lookupArgument(l)}) { ${selection} }`)).join(' ')} }`;
      const data = (await client.execute<Raw>(q)).data ?? {};
      for (const id of part) {
        for (let k = 0; k < 4; k++) {
          const o = obj(data[`r${id}_${k}`]);
          if (o) {
            found.set(id, o);
            break;
          }
        }
      }
    }),
  );
  return found;
}

function image(raw: unknown, config: ServiceConfig): CmpImage | null {
  const img = obj(raw);
  if (!img) return null;
  const urls: Record<string, string> = {};
  for (const a of ['original', 'large', 'i1920', 'i770', 'i160']) {
    const u = str(img[a]);
    if (u !== '') urls[a] = imageHref(u, config.siteUrl, config.prefix);
  }
  if (Object.keys(urls).length === 0) return null;
  const f = obj(img['focal']);
  const x = num(f?.['x']);
  const y = num(f?.['y']);
  return { alt: str(img['alt']), urls, focal: x !== null && y !== null ? { x, y } : null };
}

function richText(v: unknown, config: ServiceConfig): string | null {
  const h = str(obj(v)?.['html']);
  return h.trim() === '' ? null : localizeHtml(tocAnchors(h), config.siteUrl, config.prefix, getSiteConfig().siteaccesses ?? []);
}

function rawLink(v: unknown): RawLink | null {
  const l = obj(v);
  if (!l) return null;
  const s = (k: string) => (typeof l[k] === 'string' ? (l[k] as string) : null);
  return { type: s('type') ?? '', url: s('url'), label: s('label'), target: s('target'), suffix: s('suffix'), rel: s('rel'), reference: s('reference') };
}

/** The numeric reference of an internal link (enhanced_link() resolves it), or null. */
function internalRef(l: RawLink | null): number | null {
  return l && l.type !== 'external' ? componentId(l.reference ?? '') : null;
}

function linkNode(raw: Raw, config: ServiceConfig): LinkNode {
  const loc = obj(raw['mainLocation']);
  const node: LinkNode = {
    name: str(raw['name']),
    classIdentifier: str(raw['classIdentifier']),
    objectId: num(raw['id']) ?? 0,
    locationId: num(loc?.['id']) ?? 0,
    pathString: str(loc?.['pathString']),
    urlAlias: str(loc?.['urlAlias']),
  };
  if (node.classIdentifier === 'ng_video') {
    const type = Array.isArray(raw['video_type']) ? (raw['video_type'] as unknown[]).filter((t): t is string => typeof t === 'string') : typeof raw['video_type'] === 'string' ? [raw['video_type']] : [];
    const file = obj(raw['video_file']);
    const poster = str(obj(raw['poster'])?.['original']);
    node.video = {
      type,
      identifier: str(raw['video_identifier']),
      fileLink: downloadLink(str(file?.['url']), config.siteUrl),
      mimeType: file ? str(file['mimeType']) : null,
      // media writes the alias's url as the image handler gives it: the storage path without a leading slash
      poster: poster === '' ? null : poster.replace(`${config.siteUrl}/`, '').replace(/^\//, ''),
      autoplay: raw['autoplay'] === true,
    };
  }
  return node;
}

/**
 * Reads the component objects of the layout's exp_component_* blocks into block.component (null when the content
 * parameter names nothing the API finds, as component_content() answers false).
 */
export async function loadComponents(client: ExponentialClient, config: ServiceConfig, blocks: BlockData[], sign?: Signer): Promise<void> {
  const list = componentBlocks(blocks);
  if (list.length === 0) return;
  const site = getSiteConfig();
  const ids = [...new Set(list.map((b) => componentId(b.parameters['content'])).filter((n): n is number => n !== null))];
  const objects = await resolveIds(client, ids, 'id');
  const objectIds = [...new Set([...objects.values()].map((o) => num(o['id'])).filter((n): n is number => n !== null))];
  const full = new Map<number, Raw>();
  await Promise.all(
    objectIds.map(async (oid) => {
      const r = await client.execute<Raw>(`{ c: content(id: ${Math.trunc(oid)}) { ${COMPONENT_SELECTION} } }`);
      const o = obj(r.data?.['c']);
      if (o) full.set(oid, o);
    }),
  );
  // every link of every component, then the nodes the internal ones name (one round for all)
  const linkKeys = ['link_1', 'link_2', ...SLOTS.map((i) => `item_${i}_link`)];
  const refs = new Set<number>();
  for (const o of full.values()) for (const k of linkKeys) {
    const r = internalRef(rawLink(o[k]));
    if (r !== null) refs.add(r);
  }
  const targets = refs.size > 0 ? await resolveIds(client, [...refs], TARGET_SELECTION) : new Map<number, Raw>();
  const nodes = new Map<number, LinkNode>();
  for (const [ref, raw] of targets) nodes.set(ref, linkNode(raw, config));
  // videoOptions(): a YouTube video's hqdefault thumbnail, as video_thumbnail() finds it
  await Promise.all(
    [...nodes.values()].map(async (n) => {
      if (!n.video || videoTypeOf(n.video) !== 'youtube') return;
      const id = youtubeId(n.video.identifier);
      n.video.thumbnail = id === '' ? VIDEO_PLACEHOLDER : await videoThumb(id, config.siteUrl, Date.now(), sign, 'hqdefault');
    }),
  );
  const ctxFor = (l: RawLink | null) => ({ node: (() => { const r = internalRef(l); return r === null ? null : (nodes.get(r) ?? null); })(), sites: site.relatedSites ?? [], siteaccess: config.siteaccess });
  const link = (v: unknown): CmpLink | null => {
    const l = rawLink(v);
    return enhancedLink(l, ctxFor(l));
  };
  // _lead_form.tpl and the YouTube consent words of the video modal: the privacy policy page's site_url()
  let privacyHref: string | null = null;
  if (full.size > 0 && site.privacyPolicyNodeId) {
    const r = await client.execute<Raw>(`{ p: node(id: ${Math.trunc(site.privacyPolicyNodeId)}) { urlAlias location { pathString } } }`);
    const p = obj(r.data?.['p']);
    if (p) {
      const node = { pathString: str(obj(p['location'])?.['pathString']), urlAlias: str(p['urlAlias']) };
      privacyHref = otherSiteHref(node, site.relatedSites ?? [], config.siteaccess) ?? `${config.prefix}/${node.urlAlias}`;
    }
  }
  for (const b of list) {
    const id = componentId(b.parameters['content']);
    const found = id === null ? undefined : objects.get(id);
    const o = found ? full.get(num(found['id']) ?? 0) : undefined;
    if (!o) {
      b.component = null;
      continue;
    }
    const items: (CmpItem | null)[] = SLOTS.map((i) => {
      const title = str(o[`item_${i}_title`]);
      if (title === '') return null;
      return {
        title,
        highlightTitle: str(o[`item_${i}_highlight_title`]),
        descriptionHtml: richText(o[`item_${i}_description`], config),
        icon: str(obj(o[`item_${i}_icon`])?.['path']) || null,
        image: image(o[`item_${i}_image`], config),
        link: link(o[`item_${i}_link`]),
        personImage: image(o[`item_${i}_person_image`], config),
        personName: str(o[`item_${i}_person_name`]),
        personDescription: str(o[`item_${i}_person_description`]),
      };
    });
    const logos: CmpLogo[] = Array.isArray(o['logos'])
      ? (o['logos'] as unknown[]).map(obj).filter((l): l is Raw => l !== null).map((l) => ({
          name: str(l['name']),
          svg: str(obj(l['logo_svg'])?.['path']) || null,
          image: (() => {
            const u = str(obj(l['logo'])?.['original']);
            return u === '' ? null : imageHref(u, config.siteUrl, config.prefix);
          })(),
        }))
      : [];
    const data: ComponentData = {
      contentId: b.parameters['content'] ?? '',
      locationId: num(obj(o['mainLocation'])?.['id']),
      classIdentifier: str(o['classIdentifier']),
      eyebrowTitle: str(o['eyebrow_title']),
      title: str(o['title']),
      descriptionHtml: richText(o['description'], config),
      description2Html: richText(o['description_2'], config),
      image: image(o['image'], config),
      link1: link(o['link_1']),
      link2: link(o['link_2']),
      items,
      logos,
      privacyHref,
    };
    b.component = data;
  }
}
