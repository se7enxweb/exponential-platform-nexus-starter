/** design/media/templates/explayouts: layout.tpl, zone.tpl, block/block.tpl and the block templates the front page uses. */

import { Fragment, type ReactElement } from 'react';
import { FullBody, FullHeader, FullImage, FullView, RecipeInfo } from '../content/full.js';
import { Tour } from '../content/tour.js';
import { ItemView } from '../content/views.js';
import { GallerySlider, GridGallery, ListAccordion, ListZigzag, ProductHighlight, SushiBarSwiper, ThumbGallery } from './showcase.js';
import { LoadMore } from './LoadMore.js';
import { componentAttrs, ExpComponent } from './components.js';
import { blockClassName, buttonClass, layoutTitle, layoutTypeClass, param, siteHref, totalPages, truthy } from '../lib.js';
import { Footer } from '../pagelayout/Footer.js';
import { Header } from '../pagelayout/Header.js';
import type { BlockData, PageData, ZoneData } from '../types.js';

interface Ctx {
  page: PageData;
}

/** pagelayout/breadcrumbs.tpl: nothing on the site root. */
function Breadcrumb({ page }: { page: PageData }): ReactElement | null {
  // media shows it from the second level below the site root on (home, section, page)
  if (page.breadcrumb.length < 3) return null;
  const last = page.breadcrumb.length - 1;
  // The block's own container (set_container) wraps it, as in media.
  return (
    <>
      <nav className="breadcrumb-wrapper" aria-label="Breadcrumbs">
        {/* media's template leaves whitespace between the items and inside the first: it shows between them */}
        <ol>
          {' '}
          {page.breadcrumb.map((c, i) => (
            <Fragment key={i}>
              {i === 0 ? (
                <li className="breadcrumb-item">
                  {' '}
                  <a href={c.href}>
                    {' '}
                    <i className="icon-home" aria-hidden="true"></i> <span>{c.name}</span>{' '}
                  </a>{' '}
                </li>
              ) : i === last ? (
                <li className="breadcrumb-item breadcrumb-item--no-link">
                  <span aria-current="location">{c.name}</span>
                </li>
              ) : (
                <li className="breadcrumb-item breadcrumb-item--link">
                  <a href={c.href}>
                    <span>{c.name}</span>
                  </a>
                </li>
              )}{' '}
            </Fragment>
          ))}
        </ol>
      </nav>
    </>
  );
}

/** Whether media has a template for a tpl_block of this name on this page (else block.tpl writes nothing at all). */
function tplBlockHasTemplate(name: string, page: PageData): boolean {
  if (name === 'page_header' || name === 'topic_header') return page.node.classIdentifier === 'ng_topic';
  if (name === 'header' || name === 'footer' || name === 'breadcrumb') return true;
  // the parts of a full view: only where the page has one (a topic's imported "body" renders nothing)
  return ['article_header', 'article_media', 'image', 'article_body', 'body', 'recipe_info'].includes(name) && page.full !== null;
}

/** tpl_block: the template a block names (block_name), as tpl_block_template() resolves it. */
function TplBlock({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  const name = param(block.parameters, 'block_name');
  if (name === 'header') return <Header page={ctx.page} />;
  if (name === 'footer') return <Footer page={ctx.page} />;
  if (name === 'breadcrumb') return <Breadcrumb page={ctx.page} />;
  // content/parts/topic_header.tpl, which media maps the topic layout's page header to
  if (name === 'page_header' || name === 'topic_header') return ctx.page.node.classIdentifier === 'ng_topic' ? <TopicHeader page={ctx.page} /> : null;
  // the parts of a full view that a layout places one by one (explayouts/tpl_block/<name>.tpl)
  const full = ctx.page.full;
  if (!full) return null;
  if (name === 'article_header') return <FullHeader full={full} name={ctx.page.node.name} />;
  if (name === 'article_media' || name === 'image') return <FullImage full={full} name={ctx.page.node.name} />;
  if (name === 'article_body' || name === 'body') return <FullBody full={full} />;
  if (name === 'recipe_info') return <RecipeInfo full={full} />;
  return null;
}

/** content/parts/topic_header.tpl: the topic's name, centered, and its full intro. */
function TopicHeader({ page }: { page: PageData }): ReactElement {
  return (
    <header className="full-page-header no-breadcrumbs text-center">
      <div className="container">
        <h1 className="full-page-title">
          <span className="exp_string-field">{page.node.name}</span>
        </h1>
        {page.node.introHtml && (
          <div className="full-page-header-text">
            <div className="row">
              <div className="container container-narrow">
                <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: page.node.introHtml }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/** block/title/*.tpl: the heading level of the tag parameter (h2 by default), the optional icon, an optional link. */
function Title({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement {
  const title = layoutTitle(param(block.parameters, 'title'), ctx.page.node.name);
  // data.ts resolves the link (a node by reference, a URL, an address) into link:href
  const link = param(block.parameters, 'link:href');
  const Tag = (/^h[1-6]$/.test(param(block.parameters, 'tag')) ? param(block.parameters, 'tag') : 'h2') as 'h1';
  const icon = truthy(param(block.parameters, 'title_icon:enabled')) && param(block.parameters, 'title_icon:css_class') !== '' ? (
    <div className="title-icon">
      <i className={param(block.parameters, 'title_icon:css_class')}></i>
    </div>
  ) : null;
  const text = param(block.parameters, 'use_link') === '1' && link !== '' ? <a href={link}>{title}</a> : title;
  return (
    <Tag className="title">
      {icon}
      {text}
    </Tag>
  );
}

/** block/button.tpl: a link with the style's class, or the text alone without a link (data.ts resolves link:href). */
function Button({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  const text = layoutTitle(param(block.parameters, 'text') || param(block.parameters, 'label'), ctx.page.node.name);
  const href = param(block.parameters, 'link:href');
  const className = buttonClass(param(block.parameters, 'style'));
  if (text === '') return null;
  return href !== '' ? <a href={href} className={className}>{text}</a> : <span className={className}>{text}</span>;
}

function ListItems({ block, view }: { block: BlockData; view: string }): ReactElement {
  let items = block.items;
  const limit = Number(param(block.parameters, 'limit'));
  // list.tpl: no limit for the listitem view (listitem_with_intro included)
  if (view.replace(/_with_intro$/, '') !== 'listitem' && limit > 0) items = items.slice(0, limit);
  return (
    <div className="list-row">
      {items.map((item) => (
        <div className="list-item" key={item.locationId}>
          <ItemView item={item} view={view} />
        </div>
      ))}
    </div>
  );
}

function GridFeatured({ block }: { block: BlockData }): ReactElement | null {
  if (block.items.length === 0) return null;
  const view = block.itemViewType || 'overlay';
  return (
    <div className="grid-featured">
      {block.items.map((item, i) => (
        <div className={i === 0 ? 'item primary-item' : 'item secondary-item'} key={item.locationId}>
          <ItemView item={item} view={view} />
        </div>
      ))}
    </div>
  );
}

const GRID_COLUMNS: Record<string, string> = {
  '2': 'col-sm-6 col-md-6 col-lg-6',
  '3': 'col-sm-6 col-md-6 col-lg-4',
  '4': 'col-sm-6 col-md-4 col-lg-3',
  '6': 'col-sm-4 col-md-3 col-lg-2',
};

function Grid({ block, rowClass }: { block: BlockData; rowClass?: string }): ReactElement {
  const cols = GRID_COLUMNS[param(block.parameters, 'number_of_columns') || '2'] ?? GRID_COLUMNS['2'];
  const view = block.itemViewType || 'overlay';
  return (
    <div className={rowClass ?? 'row'}>
      {block.items.map((item) => (
        <div className={cols} key={item.locationId}>
          <ItemView item={item} view={view} />
        </div>
      ))}
    </div>
  );
}

/**
 * A paged collection (paged_collections:enabled): media's ajax-collection wrapper and its navigation (list.tpl): the
 * pages from the collection's total, and the "Load more" link of the next page when there is one (LoadMore: it appends
 * the next pages in the browser as media's ajax-load-more.js does).
 */
function Paged({ block, rowClass, ctx, children }: { block: BlockData; rowClass: string | null; ctx: Ctx; children: ReactElement }): ReactElement {
  const inner = rowClass === null ? <div className="ajax-container">{children}</div> : children;
  const pages = totalPages(block.total, block.items.length);
  return (
    <div className="ajax-collection">
      {inner}
      <LoadMore totalPages={pages} type={param(block.parameters, 'paged_collections:type')} blockId={String(block.id)} nodeId={String(ctx.page.node.locationId)} url={siteHref(ctx.page.prefix, '/ezjscore/call/expajaxloadmore::loadMore')} />
    </div>
  );
}

function List({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  const vt = block.viewType || 'list';
  const paged = truthy(param(block.parameters, 'paged_collections:enabled'));
  if (vt === 'grid_featured') return <GridFeatured block={block} />;
  if (vt === 'grid') return paged ? <Paged block={block} rowClass="ajax-container row" ctx={ctx}><Grid block={block} rowClass="ajax-container row" /></Paged> : <Grid block={block} />;
  if (paged && vt === 'list') return <Paged block={block} rowClass={null} ctx={ctx}><ListItems block={block} view={block.itemViewType || 'standard'} /></Paged>;
  if (vt === 'list_zigzag') return <ListZigzag block={block} />;
  if (vt === 'list_accordion') return <ListAccordion block={block} />;
  if (vt === 'mini') return <ListItems block={{ ...block, items: block.items.filter((i) => i.classIdentifier === 'ng_recipe').slice(0, 6) }} view="mini" />;
  return <ListItems block={block} view={block.itemViewType || 'standard'} />;
}

/** gallery/sushi_bar.tpl, with media's SwiperBase options for .sushi-swiper (explayouts/showcase.tsx). */
function SushiBar({ block }: { block: BlockData }): ReactElement | null {
  return <SushiBarSwiper block={block} />;
}

const TWO_COLUMNS: Record<string, [string, string]> = {
  two_columns_33_66: ['col-md-4', 'col-md-8'],
  two_columns_50_50: ['col-md-6', 'col-md-6'],
  two_columns_50_50_1: ['col-md-6', 'col-md-6'],
};

function Children({ block, placeholder, ctx }: { block: BlockData; placeholder: string; ctx: Ctx }): ReactElement {
  return (
    <>
      {block.children
        .filter((c) => c.placeholder === placeholder && c.definition !== '')
        .map((c) => (
          <Block key={c.id} block={c} ctx={ctx} />
        ))}
    </>
  );
}

function TwoColumns({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement {
  const [left, right] = TWO_COLUMNS[block.viewType] ?? ['col-md-8', 'col-md-4'];
  return (
    <div className="row">
      <div className={left}>
        <Children block={block} placeholder="left" ctx={ctx} />
      </div>
      <div className={right}>
        <Children block={block} placeholder="right" ctx={ctx} />
      </div>
    </div>
  );
}

function BlockBody({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  switch (block.definition) {
    case 'tpl_block':
      return <TplBlock block={block} ctx={ctx} />;
    case 'title':
      return <Title block={block} ctx={ctx} />;
    case 'list':
      return <List block={block} ctx={ctx} />;
    case 'gallery':
      // gallery.tpl: gallery/<view type>.tpl (lib.ts RENDERED_BLOCKS lets only these through)
      if (block.viewType === 'slider') return <GallerySlider block={block} />;
      if (block.viewType === 'thumb_gallery') return <ThumbGallery block={block} />;
      if (block.viewType === 'grid_gallery') return <GridGallery block={block} />;
      return <SushiBar block={block} />;
    case 'product_highlight':
      return <ProductHighlight block={block} prefix={ctx.page.prefix} />;
    case 'column':
      return <Children block={block} placeholder="main" ctx={ctx} />;
    case 'two_columns':
      return <TwoColumns block={block} ctx={ctx} />;
    case 'button':
      return <Button block={block} ctx={ctx} />;
    case 'rich_text':
      return <div dangerouslySetInnerHTML={{ __html: param(block.parameters, 'content') }} />;
    case 'full_view':
      return ctx.page.tour ? <Tour tour={ctx.page.tour} prefix={ctx.page.prefix} /> : <FullView full={ctx.page.full} href={ctx.page.href} />;
    default:
      if (block.definition.startsWith('exp_component_')) return <ExpComponent block={block} ctx={ctx} />;
      return null;
  }
}

/** block/block.tpl: the wrapper div with media's classes, and the container when the block asks for one. */
export function Block({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  const p = block.parameters;
  // block.tpl: a tpl_block without a template (tpl_block_template() answers '') leaves no wrapper either
  if (block.definition === 'tpl_block' && !tplBlockHasTemplate(param(p, 'block_name'), ctx.page)) return null;
  const cssId = param(p, 'css_id');
  const size = param(p, 'set_container:size');
  if (block.definition === 'rich_text' && !truthy(param(p, 'set_container'))) {
    // block/rich_text.tpl: the editor's HTML straight inside the block
    return <div className={blockClassName(block.definition, block.viewType, p)} {...(cssId ? { id: cssId } : {})} dangerouslySetInnerHTML={{ __html: param(p, 'content') }} />;
  }
  const body = <BlockBody block={block} ctx={ctx} />;
  return (
    <div className={blockClassName(block.definition, block.viewType, p)} {...(cssId ? { id: cssId } : {})} {...componentAttrs(block)}>
      {truthy(param(p, 'set_container')) ? <div className={size ? `container container-${size}` : 'container'}>{body}</div> : body}
    </div>
  );
}

function Zone({ zone, ctx }: { zone: ZoneData; ctx: Ctx }): ReactElement {
  return (
    <section className={`zone zone-${zone.identifier}`}>
      {zone.blocks
        .filter((b) => b.definition !== '')
        .map((b) => (
          <Block key={b.id} block={b} ctx={ctx} />
        ))}
    </section>
  );
}

/** layout.tpl, layout_4 (full views): post_header, then left and right in a bootstrap row, then the other zones. */
function Layout4({ mid, ctx }: { mid: ZoneData[]; ctx: Ctx }): ReactElement {
  const zone = (id: string) => mid.filter((z) => z.identifier === id).map((z) => <Zone key={z.identifier} zone={z} ctx={ctx} />);
  return (
    <>
      {zone('post_header')}
      <div className="container">
        <div className="row">
          <div className="col-lg-8">{zone('left')}</div>
          <div className="col-lg-4">{zone('right')}</div>
        </div>
      </div>
      {mid.filter((z) => !['post_header', 'left', 'right'].includes(z.identifier)).map((z) => (
        <Zone key={z.identifier} zone={z} ctx={ctx} />
      ))}
    </>
  );
}

/** layout.tpl: header zones, <main> with the content zones, footer zones. */
export function Layout({ page }: { page: PageData }): ReactElement {
  const ctx: Ctx = { page };
  const pre = page.zones.filter((z) => z.identifier === 'header');
  const post = page.zones.filter((z) => z.identifier === 'footer');
  const mid = page.zones.filter((z) => z.identifier !== 'header' && z.identifier !== 'footer');
  return (
    <div className={`zone-layout-${layoutTypeClass(page.layoutType)}`}>
      {pre.map((z) => (
        <Zone key={z.identifier} zone={z} ctx={ctx} />
      ))}
      <main className="main-content-block" itemScope itemType="http://schema.org/WebPage">
        <header className="visually-hidden">
          <h1 itemProp="name">{page.node.name}</h1>
          {page.descriptionHtml && <div itemProp="description" dangerouslySetInnerHTML={{ __html: page.descriptionHtml }} />}
        </header>
        {page.layoutType === 'layout_4' ? <Layout4 mid={mid} ctx={ctx} /> : mid.map((z) => <Zone key={z.identifier} zone={z} ctx={ctx} />)}
      </main>
      {post.map((z) => (
        <Zone key={z.identifier} zone={z} ctx={ctx} />
      ))}
    </div>
  );
}
