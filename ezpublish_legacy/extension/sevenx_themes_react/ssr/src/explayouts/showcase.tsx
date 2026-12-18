/**
 * design/media/templates/explayouts/block: product_highlight.tpl (content/views/product_card/product.tpl and
 * content/parts/product_buy_form.tpl), list/list_zigzag.tpl (content/views/zigzag/ng_banner.tpl),
 * list/list_accordion.tpl (content/views/accordion/ng_accordion_item.tpl) and gallery/{slider,thumb_gallery,
 * grid_gallery}.tpl (content/views/slide/_slide.tpl, gallery/_thumb_slide.tpl).
 *
 * The server writes media's markup; once hydrated, the browser does what media's scripts do with it: Swiper 11
 * (SwiperBase, SwiperThumb), PhotoSwipe 5 (GalleryBlock) and Bootstrap's collapse, with the same options.
 */

import { Fragment, useEffect, useRef, type ReactElement } from 'react';
import { classSlug, param, siteHref, truthy, type FocalPoint } from '../lib.js';
import type { BlockData, Item } from '../types.js';
import { youtubeThumbPath } from '../videothumb.js';
import { ItemView } from '../content/views.js';

const focalAttrs = (f: FocalPoint | null): Record<string, string> => (f ? { 'data-focal-x': String(f.x), 'data-focal-y': String(f.y) } : {});

/** video_thumbnail( 'youtube', identifier ) of an item with a video identifier, else null. */
function videoThumbSrc(item: Item): string | null {
  const v = item.video;
  if (!v || v.identifier === '') return null;
  return v.thumb ?? youtubeThumbPath(v.identifier);
}

/** content/parts/author.tpl, then the published date (the date line of a blog post's slide). */
function AuthorsAndTime({ item }: { item: Item }): ReactElement {
  return (
    <div className="date">
      {item.authors.map((a, i) => (
        <Fragment key={i}>
          {i > 0 ? ' ' : null}
          <a className="author" href={a.href}>
            {a.name}
          </a>
        </Fragment>
      ))}{' '}
      <time>{item.showcase?.published?.text ?? ''}</time>
    </div>
  );
}

/* ---------------------------------------------------------------- product highlight */

/** content/parts/product_buy_form.tpl, as an anonymous visitor gets it (no wish list button, no form token). */
function BuyForm({ item, prefix }: { item: Item; prefix: string }): ReactElement {
  const price = item.showcase?.product?.price ?? null;
  const fieldId = `Quantity-${item.locationId}`;
  return (
    <form method="post" action={siteHref(prefix, '/content/action')} className="product-buy-form">
      {price && (
        <div className="product-price">
          {price.was !== null && (
            <p className="product-price-was">
              <s>{price.was}</s>
            </p>
          )}
          <p className="product-price-now">{price.now}</p>
          {price.save !== null && <p className="product-price-save">{price.save}</p>}
          {price.vat !== null && <p className="product-price-vat">{`\n            ${price.vat}\n        `}</p>}
        </div>
      )}
      <div className="product-qty">
        <label htmlFor={fieldId}>Quantity</label>{' '}
        <input id={fieldId} className="form-control" type="number" name="Quantity" defaultValue="1" min="1" step="1" inputMode="numeric" />
      </div>
      <div className="product-actions">
        <input type="submit" className="btn btn-primary" name="ActionAddToBasket" value="Add to basket" />
      </div>
      <input type="hidden" name="ContentNodeID" value={item.locationId} />
      <input type="hidden" name="ContentObjectID" value={item.contentId} />
      <input type="hidden" name="ViewMode" value="full" />
    </form>
  );
}

/** content/views/product_card/product.tpl */
function ProductCard({ item, view, prefix }: { item: Item; view: string; prefix: string }): ReactElement {
  const product = item.showcase?.product ?? null;
  const img = product?.image ?? null;
  return (
    <article data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type view-type-${view} product product-card`}>
      <div className="product-card-media">
        {img ? (
          <a href={item.href} tabIndex={-1} aria-hidden="true">
            <img src={img.src} {...(img.width && img.height && img.width > 0 && img.height > 0 ? { width: img.width, height: img.height } : {})} alt={item.name} className="exp_image-field" />
          </a>
        ) : (
          <div className="product-gallery-empty">
            <div className="image-wrapper"></div>
          </div>
        )}
      </div>
      <div className="product-card-body">
        <h2 className="product-card-title">
          <a href={item.href}>{item.name}</a>
        </h2>
        {product?.number && <p className="product-card-number">{`Item ${product.number}`}</p>}
        {product?.introHtml && <div className="product-card-intro exp_richtext-field" dangerouslySetInnerHTML={{ __html: product.introHtml }} />}
        <div className="product-buy product-card-buy">
          <BuyForm item={item} prefix={prefix} />
        </div>
        <p className="product-card-more">
          <a href={item.href}>View product details</a>
        </p>
      </div>
    </article>
  );
}

/** explayouts/block/product_highlight.tpl */
export function ProductHighlight({ block, prefix }: { block: BlockData; prefix: string }): ReactElement {
  const view = block.itemViewType !== '' && block.itemViewType !== 'standard' ? block.itemViewType : 'product_card';
  return (
    <div className="product-highlight">
      {block.items.map((item) => (
        <div className="product-highlight-item" key={item.locationId}>
          <ProductCard item={item} view={view} prefix={prefix} />
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- zigzag and accordion lists */

/** content/views/zigzag/ng_banner.tpl (a banner with a link goes to PHP: showcase-data.ts). */
function ZigzagBanner({ item }: { item: Item }): ReactElement {
  const s = item.showcase ?? null;
  return (
    <article data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className="view-type view-type-zigzag ng-banner vl9">
      {s?.zigzagImage && (
        <figure className="image">
          <span>
            <img src={s.zigzagImage} loading="lazy" alt="" className="exp_image-field" />
          </span>
        </figure>
      )}
      <div className="article-content">
        <header className="article-header">
          {s?.eyebrow && <span className="eyebrow-title">{s.eyebrow}</span>}
          <h3 className="title">{`\n    ${item.name}\n            `}</h3>
        </header>
        {s?.descriptionHtml && (
          <div className="short">
            <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: s.descriptionHtml }} />
          </div>
        )}
      </div>
    </article>
  );
}

/** explayouts/block/list/list_zigzag.tpl */
export function ListZigzag({ block }: { block: BlockData }): ReactElement {
  return (
    <div className="list-row">
      {block.items.map((item) => (
        <div className="list-item" key={item.locationId}>
          <ZigzagBanner item={item} />
        </div>
      ))}
    </div>
  );
}

/** Milliseconds of an element's CSS transition (Bootstrap's getTransitionDurationFromElement). */
function transitionMs(el: HTMLElement): number {
  const cs = window.getComputedStyle(el);
  const d = Number.parseFloat(cs.transitionDuration.split(',')[0] ?? '0') || 0;
  const delay = Number.parseFloat(cs.transitionDelay.split(',')[0] ?? '0') || 0;
  return (d + delay) * 1000;
}

function afterTransition(el: HTMLElement, done: () => void): void {
  const ms = transitionMs(el);
  if (ms <= 0) return done();
  let called = false;
  const end = () => {
    if (called) return;
    called = true;
    el.removeEventListener('transitionend', end);
    done();
  };
  el.addEventListener('transitionend', end);
  window.setTimeout(end, ms + 5);
}

/** Bootstrap 5.2's Collapse: shows or hides a collapse, closing the others of its data-bs-parent. */
export function toggleCollapse(trigger: HTMLElement, target: HTMLElement): void {
  if (target.classList.contains('collapsing')) return;
  const shown = target.classList.contains('show');
  const setTriggers = (el: HTMLElement, open: boolean) => {
    document.querySelectorAll<HTMLElement>(`[data-bs-toggle="collapse"][href="#${el.id}"]`).forEach((t) => {
      t.classList.toggle('collapsed', !open);
      t.setAttribute('aria-expanded', String(open));
    });
  };
  const hide = (el: HTMLElement) => {
    el.style.height = `${el.getBoundingClientRect().height}px`;
    void el.offsetHeight;
    el.classList.add('collapsing');
    el.classList.remove('collapse', 'show');
    setTriggers(el, false);
    el.style.height = '';
    afterTransition(el, () => {
      el.classList.remove('collapsing');
      el.classList.add('collapse');
    });
  };
  if (shown) return hide(target);
  const parentSel = target.dataset['bsParent'];
  const parent = parentSel ? trigger.closest<HTMLElement>(parentSel) : null;
  parent?.querySelectorAll<HTMLElement>('.collapse.show').forEach((el) => {
    if (el !== target) hide(el);
  });
  target.classList.remove('collapse');
  target.classList.add('collapsing');
  target.style.height = '0px';
  setTriggers(target, true);
  afterTransition(target, () => {
    target.classList.remove('collapsing');
    target.classList.add('collapse', 'show');
    target.style.height = '';
  });
  target.style.height = `${target.scrollHeight}px`;
}

/** content/views/accordion/ng_accordion_item.tpl */
function AccordionItem({ item }: { item: Item }): ReactElement {
  const id = item.locationId;
  const desc = item.showcase?.descriptionHtml ?? null;
  return (
    <article data-item="true" data-content-id={item.contentId} data-location-id={id} className="view-type view-type-accordion ng-accordion-item vl10">
      <h3 className="title">
        <a
          role="button"
          href={`#collapse-${id}`}
          className="collapsed"
          data-bs-toggle="collapse"
          aria-expanded="false"
          aria-controls={`collapse-${id}`}
          onClick={(e) => {
            e.preventDefault();
            const target = document.getElementById(`collapse-${id}`);
            if (target) toggleCollapse(e.currentTarget, target);
          }}
        >
          <span className="exp_string-field">{item.name}</span>
        </a>
      </h3>
      <div id={`collapse-${id}`} className="collapse" aria-labelledby={`heading-${id}`} data-bs-parent=".list-accordion">
        {desc && (
          <div className="short">
            <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: desc }} />
          </div>
        )}
      </div>
    </article>
  );
}

/** explayouts/block/list/list_accordion.tpl */
export function ListAccordion({ block }: { block: BlockData }): ReactElement {
  return (
    <div className="list-row">
      {block.items.map((item) => (
        <div className="list-item" key={item.locationId}>
          <AccordionItem item={item} />
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- galleries */

/** content/views/slide/<class>.tpl: _slide.tpl's with_link, show_info and date_mode by class. */
const SLIDE: Record<string, { link: boolean; info: boolean; date: '' | 'author_time' | 'time_first' }> = {
  image: { link: true, info: false, date: '' },
  ng_article: { link: true, info: true, date: '' },
  ng_banner: { link: false, info: true, date: '' },
  ng_blog_post: { link: true, info: true, date: 'author_time' },
  ng_news: { link: true, info: true, date: 'time_first' },
  ng_video: { link: true, info: true, date: '' },
};

/** content/views/slide/_slide.tpl */
function Slide({ item }: { item: Item }): ReactElement {
  const mode = SLIDE[item.classIdentifier] ?? { link: true, info: true, date: '' };
  const img = item.showcase?.image ?? null;
  const video = videoThumbSrc(item);
  const url = img ? (img.i1320 ?? img.original) : null;
  return (
    <div data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type view-type-slide ${classSlug(item.classIdentifier)} vl3`}>
      {video !== null ? <img src={video} alt="" /> : url && <img src={url} alt="" className="exp_image-field" {...focalAttrs(img?.focal1320 ?? null)} />}
      {mode.info && (
        <div className="info">
          {mode.date === 'time_first' && (
            <div className="date">
              <time>{item.showcase?.published?.text ?? ''}</time>
            </div>
          )}
          {mode.link ? (
            <h3 className="title">
              <a href={item.href}>{item.name}</a>
            </h3>
          ) : (
            <h3 className="title">{`\n    ${item.name}\n            `}</h3>
          )}
          {mode.date === 'author_time' && <AuthorsAndTime item={item} />}
        </div>
      )}
    </div>
  );
}

/* Swiper is loaded in the browser only, on the first gallery that needs it (media's swiper/bundle, 11.2.10). */
type SwiperInstance = { destroy: (deleteInstance?: boolean, cleanStyles?: boolean) => void; update: () => void; controller: { control: unknown } };

/**
 * On media's page Swiper starts before the images are there and lays the slider out again when they arrive (its
 * resize observer), which writes the wrapper's translate. Here the images are often there first: the same update,
 * once, so the wrapper ends in the same state (its translate makes it a layer of its own, which the pixels show).
 */
const settle = (s: SwiperInstance): void => s.update();
type SwiperClass = new (el: HTMLElement, options: Record<string, unknown>) => SwiperInstance;
const loadSwiper = (): Promise<SwiperClass> => import('swiper/bundle').then((m) => m.default as unknown as SwiperClass);

/** The lazy-image hook of media's Swiper components: the height follows the image once it is there. */
const AUTO_HEIGHT_ON = {
  lazyImageReady(this: { updateAutoHeight: () => void }) {
    this.updateAutoHeight();
  },
};

/** Starts Swiper 11 on the element once hydrated, with the options media's script gives it; destroyed on unmount. */
export function useMediaSwiper(ref: { current: HTMLElement | null }, options: (el: HTMLElement) => Record<string, unknown>, what: string): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let swiper: SwiperInstance | null = null;
    let gone = false;
    loadSwiper()
      .then((Swiper) => {
        if (gone) return;
        swiper = new Swiper(el, { ...options(el), on: AUTO_HEIGHT_ON });
      })
      .catch((e: unknown) => console.warn(`react_media: ${what}`, e));
    return () => {
      gone = true;
      swiper?.destroy(true, true);
    };
    // the options are read once, from the server's markup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** SwiperBase's options for a .default-swiper (index-noncritical.js), read from the element's data attributes. */
export function defaultSwiperOptions(data: { loop?: string; autoplay?: string; effect?: string; slidesPerView?: string; slidesPerGroup?: string }): Record<string, unknown> {
  return {
    loop: data.loop,
    effect: data.effect,
    autoplay: data.autoplay ? { delay: Number(data.autoplay) * 1000 } : false,
    slidesPerView: data.slidesPerView ? Number.parseInt(data.slidesPerView, 10) : 1,
    slidesPerGroup: data.slidesPerGroup ? Number.parseInt(data.slidesPerGroup, 10) : Number.parseInt(data.slidesPerView ?? '', 10) || 1,
    // swiperConfig of '.default-swiper'
    preloadImages: false,
    watchSlidesVisibility: true,
    lazy: { loadPrevNext: true, loadPrevNextAmount: 1, loadOnTransitionStart: true },
    keyboard: { enabled: true },
    autoHeight: true,
  };
}

/** explayouts/block/gallery/slider.tpl */
export function GallerySlider({ block }: { block: BlockData }): ReactElement | null {
  const ref = useRef<HTMLDivElement>(null);
  const p = block.parameters;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let swiper: SwiperInstance | null = null;
    let gone = false;
    loadSwiper()
      .then((Swiper) => {
        if (gone) return;
        const base = defaultSwiperOptions(el.dataset);
        swiper = new Swiper(el, {
          navigation: { nextEl: el.querySelector('.swiper-button-next'), prevEl: el.querySelector('.swiper-button-prev') },
          pagination: { el: el.querySelector('.swiper-pagination'), clickable: true, type: 'fraction' },
          ...base,
          on: AUTO_HEIGHT_ON,
          // swiperConfig's slidesPerView and breakpoints come last, as media spreads swiperConfig over the rest
          slidesPerView: 1.2,
          breakpoints: { 1199: { slidesPerView: 1, spaceBetween: 30 } },
        });
        settle(swiper);
      })
      .catch((e: unknown) => console.warn('react_media: slider', e));
    return () => {
      gone = true;
      swiper?.destroy(true, true);
    };
  }, []);
  if (block.items.length === 0) return null;
  const data: Record<string, string> = { 'data-effect': param(p, 'transition') || 'slide' };
  if (truthy(param(p, 'infinite_loop'))) data['data-loop'] = 'true';
  if (truthy(param(p, 'autoplay'))) data['data-autoplay'] = param(p, 'autoplay_time');
  const pagination = truthy(param(p, 'show_pagination'));
  const nav = truthy(param(p, 'next_and_previous'));
  return (
    <div className="default-swiper swiper" {...data} ref={ref}>
      <div className="swiper-wrapper">
        {block.items.map((item) => (
          <div className="swiper-slide" key={item.locationId}>
            <Slide item={item} />
          </div>
        ))}
      </div>
      {(pagination || nav) && (
        <div className="swiper-navigation">
          {pagination && <div className="swiper-pagination"></div>}
          {nav && (
            <>
              <div className="swiper-button-prev"></div>
              <div className="swiper-button-next"></div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * explayouts/block/gallery/sushi_bar.tpl. Media starts Swiper on .sushi-swiper with SwiperBase: navigation, bullet
 * pagination, the data attributes, then swiperConfig (watchSlidesProgress, spaceBetween 30, slidesPerView 1.2 / 2.2
 * from 767 px / 3 from 1199 px).
 */
export function SushiBarSwiper({ block }: { block: BlockData }): ReactElement | null {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let swiper: SwiperInstance | null = null;
    let gone = false;
    loadSwiper()
      .then((Swiper) => {
        if (gone) return;
        const base = defaultSwiperOptions(el.dataset);
        const s = new Swiper(el, {
          navigation: { nextEl: el.querySelector('.swiper-button-next'), prevEl: el.querySelector('.swiper-button-prev') },
          pagination: { el: el.querySelector('.swiper-pagination'), clickable: true, type: 'bullets' },
          loop: base['loop'],
          effect: base['effect'],
          autoplay: base['autoplay'],
          slidesPerGroup: base['slidesPerGroup'],
          on: AUTO_HEIGHT_ON,
          watchSlidesProgress: true,
          spaceBetween: 30,
          preventClicks: false,
          preventClicksPropagation: false,
          // swiperConfig of '.sushi-swiper', spread over the rest
          slidesPerView: 1.2,
          breakpoints: { 767: { slidesPerView: 2.2 }, 1199: { slidesPerView: 3 } },
        });
        swiper = s;
      })
      .catch((e: unknown) => console.warn('react_media: sushi bar', e));
    return () => {
      gone = true;
      swiper?.destroy(true, true);
    };
  }, []);
  if (block.items.length === 0) return null;
  const p = block.parameters;
  const view = block.itemViewType || 'overlay';
  const data: Record<string, string> = { 'data-effect': 'slide' };
  if (truthy(param(p, 'infinite_loop'))) data['data-loop'] = 'true';
  if (truthy(param(p, 'autoplay'))) data['data-autoplay'] = param(p, 'autoplay_time');
  if (truthy(param(p, 'number_of_thumbnails'))) data['data-slides-per-view'] = param(p, 'number_of_thumbnails');
  if (truthy(param(p, 'thumbnails_to_move'))) data['data-slides-per-group'] = param(p, 'thumbnails_to_move');
  return (
    <div className="sushi-swiper swiper" {...data} ref={ref}>
      <div className="swiper-wrapper">
        {block.items.map((item) => (
          <div className="swiper-slide" key={item.locationId}>
            <ItemView item={item} view={view} />
          </div>
        ))}
      </div>
      {truthy(param(p, 'show_pagination')) && <div className="swiper-pagination"></div>}
      {truthy(param(p, 'next_and_previous')) && (
        <>
          <div className="swiper-button-prev"></div>
          <div className="swiper-button-next"></div>
        </>
      )}
    </div>
  );
}

/** explayouts/block/gallery/_thumb_slide.tpl */
function ThumbSlide({ item, big }: { item: Item; big: boolean }): ReactElement {
  const img = item.showcase?.image ?? null;
  const video = videoThumbSrc(item);
  const url = img ? ((big ? img.i1320 : img.i320) ?? img.original) : null;
  const focal = img ? (big ? img.focal1320 : img.focal320) : null;
  const cls = item.classIdentifier;
  return (
    <div data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type view-type-gallery_thumb ${classSlug(cls)} vl3 `}>
      {video !== null ? <img src={video} alt="" /> : url && <img src={url} {...(big ? { loading: 'lazy' as const } : {})} alt="" className="exp_image-field" {...focalAttrs(focal)} />}
      {big && cls !== 'image' && (
        <div className="info">
          {cls === 'ng_news' && (
            <div className="date">
              <time>{item.showcase?.published?.text ?? ''}</time>
            </div>
          )}
          {cls === 'ng_banner' ? (
            <h2 className="title">{`\n    ${item.name}\n            `}</h2>
          ) : (
            <h2 className="title">
              <a href={item.href}>{item.name}</a>
            </h2>
          )}
          {cls === 'ng_blog_post' && <AuthorsAndTime item={item} />}
        </div>
      )}
    </div>
  );
}

/** explayouts/block/gallery/thumb_gallery.tpl, with SwiperThumb's two synchronised swipers. */
export function ThumbGallery({ block }: { block: BlockData }): ReactElement | null {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const top = el?.querySelector<HTMLElement>('.gallery-top');
    const thumbs = el?.querySelector<HTMLElement>('.gallery-thumbs');
    if (!el || !top || !thumbs) return;
    const made: SwiperInstance[] = [];
    let gone = false;
    loadSwiper()
      .then((Swiper) => {
        if (gone) return;
        const { loop, autoplay, effect, length } = top.dataset;
        const galleryTop = new Swiper(top, {
          navigation: { nextEl: el.querySelector('.swiper-button-next'), prevEl: el.querySelector('.swiper-button-prev') },
          loop,
          effect,
          autoplay: autoplay ? { delay: Number(autoplay) * 1000 } : false,
          loopedSlides: loop ? length : null,
          on: AUTO_HEIGHT_ON,
          spaceBetween: 10,
          preloadImages: false,
          watchSlidesVisibility: true,
          lazy: { loadPrevNext: true, loadPrevNextAmount: 1, loadOnTransitionStart: true },
          autoHeight: true,
        });
        const galleryThumbs = new Swiper(thumbs, { loop, spaceBetween: 10, centeredSlides: true, slidesPerView: '4', touchRatio: 0.2, slideToClickedSlide: true });
        galleryTop.controller.control = galleryThumbs;
        galleryThumbs.controller.control = galleryTop;
        settle(galleryTop);
        made.push(galleryTop, galleryThumbs);
      })
      .catch((e: unknown) => console.warn('react_media: thumb gallery', e));
    return () => {
      gone = true;
      for (const s of made) s.destroy(true, true);
    };
  }, []);
  if (block.items.length === 0) return null;
  return (
    <div className="thumb-swiper" ref={ref}>
      <div className="gallery-top swiper" data-effect={param(block.parameters, 'transition') || 'slide'} data-length={block.items.length}>
        <div className="swiper-wrapper">
          {block.items.map((item) => (
            <div className="swiper-slide" key={item.locationId}>
              <ThumbSlide item={item} big />
            </div>
          ))}
        </div>
        <div className="swiper-button-prev"></div>
        <div className="swiper-button-next"></div>
      </div>
      <div className="swiper gallery-thumbs">
        <div className="swiper-wrapper">
          {block.items.map((item) => (
            <div className="swiper-slide" key={item.locationId}>
              <ThumbSlide item={item} big={false} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** explayouts/block/gallery/grid_gallery.tpl, with GalleryBlock's PhotoSwipe lightbox (5.4.4). */
export function GridGallery({ block }: { block: BlockData }): ReactElement | null {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lightbox: { init: () => void; destroy: () => void } | null = null;
    let gone = false;
    import('photoswipe/lightbox')
      .then(({ default: PhotoSwipeLightbox }) => {
        if (gone) return;
        const lb = new PhotoSwipeLightbox({ gallery: el, children: '.js-lightbox-item', pswpModule: () => import('photoswipe') });
        lb.init();
        lightbox = lb;
      })
      .catch((e: unknown) => console.warn('react_media: lightbox', e));
    return () => {
      gone = true;
      lightbox?.destroy();
    };
  }, []);
  if (block.items.length === 0) return null;
  return (
    <div className="row flex-row explayouts-flex-row js-lightbox-enabled" ref={ref}>
      {block.items.map((item) => {
        const img = item.showcase?.image ?? null;
        const video = videoThumbSrc(item);
        const url = img ? (img.i1320 ?? img.original) : null;
        return (
          <div className="explayouts-as-flex" key={item.locationId}>
            <div data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type view-type-gallery_grid ${classSlug(item.classIdentifier)} vl3`}>
              {video !== null ? (
                <a href="#" className="js-lightbox-item js-video-poster" title={item.name}>
                  <img src={video} alt="" />
                </a>
              ) : (
                url && (
                  <a href={url} title={item.name} className="js-lightbox-item" data-pswp-width={img?.width ?? ''} data-pswp-height={img?.height ?? ''}>
                    <img src={url} loading="lazy" alt={item.name} className="exp_image-field" {...focalAttrs(img?.focal1320 ?? null)} />
                  </a>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
