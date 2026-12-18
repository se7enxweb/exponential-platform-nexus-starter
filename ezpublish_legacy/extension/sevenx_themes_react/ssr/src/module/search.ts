/**
 * The search page (media's content/search.tpl, the kernel's content/front_search_page.tpl) from the API: the search
 * set's search.page answers the page as the template reads fetch( 'content', 'filtered_search' ) (engine, sort order,
 * page size, subtree, filter bar, chips, pager numbers, the page of hits); the fields media's search view shows of
 * each hit (intro, image, date) come from the content API.
 *
 * Which of those fields a class has is not public (the schema is for signed-in requests), so the service learns it
 * the first time a class appears among the hits, with one small query per field, and keeps the answer: a field the
 * API refuses with "Cannot query field" is not there. A class it cannot learn, a hit of a class the content API does
 * not serve, or a video media would draw with a thumbnail it fetches from Vimeo or Dailymotion leaves the page to PHP.
 */

import { ExponentialGraphQLError, type ExponentialClient } from '@exponentialcms/client';
import { aliasHref, formatDate, isSchemaMismatch, phpTrim, shorten, stripOrigin, stripTags, videoType, type ServiceConfig } from '../lib.js';
import { videoThumb } from '../videothumb.js';
import type { SearchData, SearchHit } from '../types.js';

type Raw = Record<string, unknown>;

/** Thrown when react_media cannot draw this search page as media does; the PHP page answers. */
export class SearchDeclined extends Error {}

const str = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const obj = (v: unknown): Raw | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const PAGE_QUERY = `query ReactMediaSearch($path: String!) {
  searchPage(path: $path) {
    requested engine text textShortened failed total offset limit sort sorts hasFilters query
    chips { type label query } spellcheck { type label query } subtrees
    classGroups { id name classes { id identifier name count selected } }
    hits { nodeId contentId name classIdentifier className urlAlias published exposed }
  }
}`;

/** The fields media's search view reads: the intro or body (rich text), the image, the date. */
const TEXT_FIELDS = ['teaser_intro', 'full_intro', 'body'] as const;
const IMAGE_FIELDS = ['teaser_image', 'image'] as const;
type Shape = 'rich' | 'scalar' | 'image' | 'absent';
interface ClassFields {
  typeName: string;
  fields: Record<string, Shape>;
}

const SELECTION: Record<Exclude<Shape, 'absent'>, string> = { rich: '{ xml }', scalar: '', image: '{ alt u480: url(alias: "i480") }' };
const VIDEO_SELECTION = 'video_type video_identifier poster { u480: url(alias: "i480") }';

const learned = new Map<string, Promise<ClassFields | null>>();

function missingField(e: unknown, field: string): boolean {
  return e instanceof ExponentialGraphQLError && e.message.includes(`Cannot query field "${field}"`);
}

/** One field of a class: the first shape the API takes, 'absent' when it has no such field, null when unsure. */
async function probe(client: ExponentialClient, nodeId: number, typeName: string, field: string, shapes: Exclude<Shape, 'absent'>[]): Promise<Shape | null> {
  for (const shape of shapes) {
    try {
      await client.execute(`{ node(id: ${Math.trunc(nodeId)}) { ... on ${typeName} { ${field} ${SELECTION[shape]} } } }`);
      return shape;
    } catch (e) {
      if (missingField(e, field)) return 'absent';
      // only a schema answer (VALIDATION) says the shape is wrong; a failed question (rate limited) learns nothing
      if (!isSchemaMismatch(e)) return null;
    }
  }
  return null;
}

async function learn(client: ExponentialClient, classIdentifier: string, nodeId: number): Promise<ClassFields | null> {
  const typed = await client.execute<Raw>(`{ node(id: ${Math.trunc(nodeId)}) { __typename } }`);
  const typeName = str(obj(typed.data?.['node'])?.['__typename']);
  if (!typeName || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(typeName)) return null;
  const checks: [string, Exclude<Shape, 'absent'>[]][] = [
    ...TEXT_FIELDS.map((f): [string, Exclude<Shape, 'absent'>[]] => [f, ['rich', 'scalar']]),
    ...IMAGE_FIELDS.map((f): [string, Exclude<Shape, 'absent'>[]] => [f, ['image']]),
    ['publish_date', ['scalar']],
  ];
  const shapes = await Promise.all(checks.map(([f, s]) => probe(client, nodeId, typeName, f, s)));
  if (shapes.some((s) => s === null)) return null;
  const fields: Record<string, Shape> = {};
  checks.forEach(([f], i) => (fields[f] = shapes[i] as Shape));
  return { typeName, fields };
}

/** The fields of a class, learned once per process (a failed attempt is tried again next time). */
function classFields(client: ExponentialClient, classIdentifier: string, nodeId: number): Promise<ClassFields | null> {
  let p = learned.get(classIdentifier);
  if (!p) {
    p = learn(client, classIdentifier, nodeId).catch(() => null);
    learned.set(classIdentifier, p);
    p.then((r) => {
      if (r === null) learned.delete(classIdentifier);
    });
  }
  return p;
}

function hitSelection(known: ClassFields, classIdentifier: string): string {
  const parts = Object.entries(known.fields).filter(([, s]) => s !== 'absent').map(([f, s]) => `${f} ${SELECTION[s as Exclude<Shape, 'absent'>]}`);
  if (classIdentifier === 'ng_video') parts.push(VIDEO_SELECTION);
  return parts.length ? `... on ${known.typeName} { ${parts.join(' ')} }` : '';
}

/** content/views/search.tpl: the first of teaser_intro, full_intro, body that is not empty, its XML stripped and shortened. */
export function shortText(raw: Raw, fields: Record<string, Shape>): string {
  for (const f of TEXT_FIELDS) {
    const shape = fields[f];
    if (shape === 'rich') {
      const xml = str(obj(raw[f])?.['xml']);
      const text = xml === null ? '' : phpTrim(stripTags(xml));
      if (text !== '') return shorten(text, 210);
    } else if (shape === 'scalar') {
      // a plain text field has no XML: media's .value.xml is empty, and the chain stops at it
      if ((str(raw[f]) ?? '') !== '') return '';
    }
  }
  return '';
}

/** search/ng_video.tpl's poster: the poster's i480, else the YouTube preview, else the theme's placeholder. */
async function videoPoster(raw: Raw, config: ServiceConfig): Promise<string> {
  const poster = str(obj(raw['poster'])?.['u480']);
  if (poster) return stripOrigin(poster, config.siteUrl);
  const id = str(raw['video_identifier']) ?? '';
  if (id !== '') {
    const type = videoType(raw['video_type']);
    if (type.includes('vimeo') || type.includes('dailymotion')) throw new SearchDeclined('vimeo or dailymotion video');
    if (type !== 'upload') return videoThumb(id, config.siteUrl);
  }
  return '/extension/sevenx_themes_media/design/media/images/video_poster.png';
}

/** The search page of the view parameters `path` (searchViewPath()). */
export async function loadSearch(client: ExponentialClient, config: ServiceConfig, path: string): Promise<{ search: SearchData; cacheTags: string[] }> {
  const answer = await client.execute<Raw>(PAGE_QUERY, { path });
  const p = obj(answer.data?.['searchPage']);
  if (!p) throw new SearchDeclined('no search.page');
  const rawHits = list(p['hits']).map(obj).filter((h): h is Raw => h !== null);
  if (rawHits.some((h) => h['exposed'] !== true)) throw new SearchDeclined('a hit of a class the content API does not serve');
  // the fields of each class on the page, then the hits' fields in one query
  const firstOf = new Map<string, number>();
  for (const h of rawHits) if (!firstOf.has(str(h['classIdentifier']) ?? '')) firstOf.set(str(h['classIdentifier']) ?? '', num(h['nodeId']) ?? 0);
  const known = new Map<string, ClassFields>();
  await Promise.all(
    [...firstOf].map(async ([cls, nodeId]) => {
      const k = await classFields(client, cls, nodeId);
      if (!k) throw new SearchDeclined(`fields of ${cls} unknown`);
      known.set(cls, k);
    }),
  );
  const selections = rawHits.map((h, i) => {
    const cls = str(h['classIdentifier']) ?? '';
    const sel = hitSelection(known.get(cls) as ClassFields, cls);
    return `h${i}: node(id: ${Math.trunc(num(h['nodeId']) ?? 0)}) { id ${sel} }`;
  });
  const fieldsAnswer: { data?: Raw | null; cacheTags: string[] } = selections.length
    ? await client.execute<Raw>(`query ReactMediaSearchHits { ${selections.join(' ')} }`)
    : { data: {}, cacheTags: [] };
  const hits: SearchHit[] = await Promise.all(
    rawHits.map(async (h, i): Promise<SearchHit> => {
      const cls = str(h['classIdentifier']) ?? '';
      const k = known.get(cls) as ClassFields;
      const raw = obj(fieldsAnswer.data?.[`h${i}`]);
      if (!raw) throw new SearchDeclined('a hit could not be read');
      const name = str(h['name']) ?? '';
      let image: SearchHit['image'] = null;
      if (cls === 'ng_video') image = { src: await videoPoster(raw, config), alt: name };
      else {
        for (const f of IMAGE_FIELDS) {
          const img = k.fields[f] === 'image' ? obj(raw[f]) : null;
          const src = img ? str(img['u480']) : null;
          if (img && src) {
            image = { src: stripOrigin(src, config.siteUrl), alt: str(img['alt']) ?? '' };
            break;
          }
        }
      }
      const publishDate = k.fields['publish_date'] === 'scalar' ? str(raw['publish_date']) : null;
      return {
        nodeId: num(h['nodeId']) ?? 0,
        classIdentifier: cls,
        className: str(h['className']) ?? '',
        name,
        href: aliasHref(config.prefix, str(h['urlAlias']) ?? ''),
        date: formatDate(publishDate || str(h['published'])),
        shortText: shortText(raw, k.fields),
        image,
      };
    }),
  );
  const spell = obj(p['spellcheck']);
  const search: SearchData = {
    requested: p['requested'] === true,
    text: str(p['text']) ?? '',
    textShortened: p['textShortened'] === true,
    failed: p['failed'] === true,
    total: num(p['total']) ?? 0,
    offset: num(p['offset']) ?? 0,
    limit: num(p['limit']) ?? 10,
    sort: str(p['sort']) ?? '',
    sorts: list(p['sorts']).filter((s): s is string => typeof s === 'string'),
    hasFilters: p['hasFilters'] === true,
    query: str(p['query']) ?? '',
    chips: list(p['chips']).map(obj).filter((c): c is Raw => c !== null).map((c) => ({ type: str(c['type']) ?? '', label: str(c['label']) ?? '', query: str(c['query']) ?? '' })),
    spellcheck: spell ? { label: str(spell['label']) ?? '', query: str(spell['query']) ?? '' } : null,
    subtrees: list(p['subtrees']).filter((n): n is number => typeof n === 'number'),
    classGroups: list(p['classGroups']).map(obj).filter((g): g is Raw => g !== null).map((g) => ({
      id: num(g['id']) ?? 0,
      name: str(g['name']) ?? '',
      classes: list(g['classes']).map(obj).filter((c): c is Raw => c !== null).map((c) => ({ id: num(c['id']) ?? 0, name: str(c['name']) ?? '', count: num(c['count']), selected: c['selected'] === true })),
    })),
    hits,
  };
  return { search, cacheTags: [...new Set([...answer.cacheTags, ...fieldsAnswer.cacheTags])] };
}
