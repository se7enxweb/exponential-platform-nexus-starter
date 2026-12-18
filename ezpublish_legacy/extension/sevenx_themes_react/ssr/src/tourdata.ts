/** The data of the showcase tour (content/tour.tsx), read on the server: the lead and the stops by priority. */

import type { ExponentialClient } from '@exponentialcms/client';
import type { TourData, TourStop } from './content/tour.js';
import { imageHref, localizeHtml, type ServiceConfig } from './lib.js';
import { getSiteConfig } from './siteconfig.js';

/** The remote id of the tour page's object (showcase_s1_tour.tpl is media's override for it). */
export const TOUR_REMOTE_ID = 'showcase-s1-tour';

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

const TOUR_QUERY = `query ReactMediaTour($alias: String!) { node(urlAlias: $alias) { ... on ng_landing_page { teaser_intro { html } }
  location { children(classes: ["ng_shortcut"], limit: 50, sortField: PRIORITY) { edges { node { remoteId ... on ng_shortcut { title teaser_title teaser_intro { html }
    image { a: url(alias: "i770") aw: width(alias: "i770") ah: height(alias: "i770") b: url(alias: "i1320") bw: width(alias: "i1320") o: url(alias: "original") ow: width(alias: "original") } } } } } } } }`;

/** The stops and the lead of the tour page at this alias. */
export async function loadTour(client: ExponentialClient, config: ServiceConfig, alias: string, version: string): Promise<TourData> {
  const siteaccesses = getSiteConfig().siteaccesses ?? [];
  const data = (await client.execute<Raw>(TOUR_QUERY, { alias })).data ?? {};
  const node = obj(data['node']) ?? {};
  const edges = obj(obj(obj(node['location'])?.['children']))?.['edges'];
  const stops: TourStop[] = (Array.isArray(edges) ? (edges as unknown[]) : []).flatMap((e) => {
    const n = obj(obj(e)?.['node']);
    if (!n) return [];
    const img = obj(n['image']);
    const href = (v: unknown) => imageHref(str(v), config.siteUrl, config.prefix);
    return [
      {
        remoteId: str(n['remoteId']),
        title: str(n['title']),
        where: str(n['teaser_title']),
        textHtml: localizeHtml(str(obj(n['teaser_intro'])?.['html']), config.siteUrl, config.prefix, siteaccesses),
        shot: img && str(img['a']) !== '' ? { src: href(img['a']), width: num(img['aw']), height: num(img['ah']), large: href(img['b']), largeWidth: num(img['bw']), original: href(img['o']), originalWidth: num(img['ow']) } : null,
      },
    ];
  });
  const lead = str(obj(node['teaser_intro'])?.['html']);
  return { leadHtml: lead !== '' ? localizeHtml(lead, config.siteUrl, config.prefix, siteaccesses) : null, version, stops };
}

