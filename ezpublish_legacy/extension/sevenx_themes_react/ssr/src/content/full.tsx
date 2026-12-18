/** The full views media renders in a layout's full_view block (node/view/full/full_<class>.tpl). */

import { Fragment, useEffect, useRef, useState, type ReactElement } from 'react';
import { phpUrlencode } from '../lib.js';
import { ItemView } from './views.js';
import { ContactForm } from './ContactForm.js';
import { useMediaSwiper } from '../explayouts/showcase.js';
import type { FullData } from '../types.js';

function Html({ html, className }: { html: string; className?: string }): ReactElement {
  return <div className={className ?? 'exp_richtext-field'} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The share buttons of a blog post (content/parts/social_share.tpl, static buttons). */
function SocialShare({ full, id }: { full: FullData; id?: string }): ReactElement {
  const u = phpUrlencode(full.shareUrl);
  const t = phpUrlencode(full.title);
  const links: [string, string, string][] = [
    ['Twitter', 'twitter', `https://twitter.com/intent/tweet?url=${u}`],
    ['LinkedIn', 'linkedin', `https://www.linkedin.com/shareArticle?mini=true&url=${u}&title=${t}`],
    ['Facebook', 'facebook', `https://www.facebook.com/sharer.php?u=${u}&t=${t}`],
  ];
  return (
    <div className="sticky-sidebar-wrapper">
      <div {...(id ? { id } : {})} className="sticky-sidebar">
        <div className="sticky-sidebar-inner">
          <div className="social-share-wrapper">
            <div className="social-share static-social-buttons">
              <ul className="social">
                {links.map(([label, icon, href]) => (
                  <li key={icon}>
                    <a className="static-social-button" aria-label={`Share on ${label}`} target="_blank" rel="nofollow" href={href}>
                      <i className={`icon-${icon}`}></i>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** content/parts/main_topic.tpl: a sponsored item's disclosure, else its main topic. */
function Eyebrow({ full }: { full: FullData }): ReactElement | null {
  if (full.sponsored) {
    return (
      <div className="full-page-eyebrow">
        <span className="important-notice">{full.sponsored}</span>
      </div>
    );
  }
  if (!full.mainTopic) return null;
  return (
    <div className="full-page-eyebrow">
      <a className="main-topic" href={full.mainTopic.href}>
        {full.mainTopic.name}
      </a>
    </div>
  );
}

function Article({ full }: { full: FullData }): ReactElement {
  return (
    <article className={`view-type view-type-full ${full.classSlug}${full.classIdentifier === 'ng_blog_post' ? ' vf1' : ''}`}>
      <header className="full-page-header">
        <div className="container">
          <Eyebrow full={full} />
          <h1 className="full-page-title">
            <span className="exp_string-field">{full.title}</span>
          </h1>
          <div className="full-page-info">
            {full.authors.map((a, i) => (
              <a key={i} className="author" href={a.href} rel="author" itemProp="author">
                {a.name}
              </a>
            ))}
            {full.date && (
              <time itemProp="datePublished" dateTime={full.date.iso}>
                {full.date.text}
              </time>
            )}
          </div>
        </div>
      </header>
      {full.image && (
        <div className="full-page-image" {...(full.classIdentifier === 'ng_news' ? { itemProp: 'image' } : {})}>
          <div className="container container-wide">
            <div>
              <figure className="image-wrapper">
                <img src={full.image.src} loading="lazy" alt={full.image.alt} />
              </figure>
            </div>
          </div>
        </div>
      )}
      <div className="container container-narrow">
        <div className="full-page-body">
          {full.introHtml && (
            <div className="full-page-intro">
              <Html html={full.introHtml} />
            </div>
          )}
          {full.bodyHtml && <Html html={full.bodyHtml} />}
          {full.tags.length > 0 && (
            <div className="full-page-tags" role="list" aria-label="Related tags">
              {/* tags.tpl writes whitespace before every tag and after the last: the gap between the tags */}
              {full.tags.map((t) => (
                <Fragment key={t.href}>
                  {' '}
                  <a href={t.href} aria-label={`Tag ${t.name}`} role="listitem">
                    {t.name}
                  </a>
                </Fragment>
              ))}{' '}
            </div>
          )}
          {full.classIdentifier === 'ng_blog_post' && <SocialShare full={full} />}
          {full.classIdentifier === 'ng_news' && <SocialShare full={full} id="sticky-sidebar" />}
        </div>
      </div>
    </article>
  );
}

/** content/parts/full_header.tpl (tpl_block article_header): eyebrow, the name as h1, the author line. */
export function FullHeader({ full, name }: { full: FullData; name: string }): ReactElement {
  return (
    <header className="full-page-header">
      <div className="container">
        <Eyebrow full={full} />
        <h1 className="full-page-title">
          <span className="exp_string-field">{name}</span>
        </h1>
        <div className="full-page-info">
          {full.authors.map((a, i) => (
            <a key={i} className="author" href={a.href}>
              {a.name}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}

/** content/parts/full_image.tpl (tpl_block article_media). */
export function FullImage({ full, name }: { full: FullData; name: string }): ReactElement | null {
  if (!full.image) return null;
  // full_image.tpl: alternative_text|first_set($node.name), which in practice writes the content's name
  return (
    <div className="full-page-image">
      <div>
        <figure className="image-wrapper">
          <img src={full.image.src} loading="lazy" alt={name} />
        </figure>
      </div>
    </div>
  );
}

function Tags({ full }: { full: FullData }): ReactElement | null {
  if (full.tags.length === 0) return null;
  return (
    <div className="full-page-tags" role="list" aria-label="Related tags">
      {/* tags.tpl writes whitespace before every tag and after the last: the gap between the tags */}
      {full.tags.map((t) => (
        <Fragment key={t.href}>
          {' '}
          <a href={t.href} aria-label={`Tag ${t.name}`} role="listitem">
            {t.name}
          </a>
        </Fragment>
      ))}{' '}
    </div>
  );
}

/** content/parts/full_body.tpl (tpl_block article_body): intro, body, tags. */
export function FullBody({ full }: { full: FullData }): ReactElement {
  return (
    <div className="full-page-body">
      {full.introHtml && (
        <div className="full-page-intro">
          <Html html={full.introHtml} />
        </div>
      )}
      {full.bodyHtml && <Html html={full.bodyHtml} />}
      <Tags full={full} />
    </div>
  );
}

function ShareButtons({ full }: { full: FullData }): ReactElement {
  const u = phpUrlencode(full.shareUrl);
  const t = phpUrlencode(full.title);
  const links: [string, string, string][] = [
    ['Twitter', 'twitter', `https://twitter.com/intent/tweet?url=${u}`],
    ['LinkedIn', 'linkedin', `https://www.linkedin.com/shareArticle?mini=true&url=${u}&title=${t}`],
    ['Facebook', 'facebook', `https://www.facebook.com/sharer.php?u=${u}&t=${t}`],
  ];
  return (
    <div className="social-share-wrapper">
      <div className="social-share static-social-buttons">
        <ul className="social">
          {links.map(([label, icon, href]) => (
            <li key={icon}>
              <a className="static-social-button" aria-label={`Share on ${label}`} target="_blank" rel="nofollow" href={href}>
                <i className={`icon-${icon}`}></i>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const Int = ({ n }: { n: number }): ReactElement => <span className="exp_integer-field">{n}</span>;

/** content/parts/full_recipe_info.tpl (tpl_block recipe_info): calories, fat, carbs, protein, time, share. */
export function RecipeInfo({ full }: { full: FullData }): ReactElement | null {
  const r = full.recipe;
  if (!r) return null;
  const serving: [number | null, string][] = [[r.fat, 'fat'], [r.carbs, 'carbs'], [r.protein, 'protein']];
  return (
    <div className="full-recipe-info">
      {r.calories !== null && (
        <div className="recipe-calories">
          <Int n={r.calories} /> cal
        </div>
      )}
      <ul className="recipe-serving-info">
        {serving.filter(([n]) => n !== null).map(([n, label]) => (
          <li key={label}>
            <Int n={n as number} /> <span className="tt">{label}</span>
          </li>
        ))}
      </ul>
      {r.preparationTime !== null && (
        <div className="recipe-time">
          Preparation time{' '}
          <time>
            <Int n={r.preparationTime} /> min
          </time>
        </div>
      )}
      <ShareButtons full={full} />
    </div>
  );
}

/** views/full/ng_recipe.tpl, for a layout that shows the recipe in one full_view block. */
function Recipe({ full }: { full: FullData }): ReactElement {
  return (
    <article className="view-type view-type-full ng-recipe">
      <FullHeader full={full} name={full.title} />
      {full.image && <FullImage full={full} name={full.title} />}
      <div className="container container-narrow">
        <FullBody full={full} />
        <RecipeInfo full={full} />
      </div>
    </article>
  );
}

/** The class names Swiper gives a slide of media's gallery (one per view). */
export function gallerySlideClass(i: number, index: number): string {
  const cls = ['swiper-slide'];
  if (i === index) cls.push('swiper-slide-active');
  if (i === index + 1) cls.push('swiper-slide-next');
  if (i === index - 1) cls.push('swiper-slide-prev');
  return cls.join(' ');
}

/**
 * The gallery's swiper: Swiper 11 with media's SwiperBase options for .related-multimedia.swiper (index-noncritical.js):
 * navigation, the fraction pagination, one slide per view. The server writes media's plain markup.
 */
function GallerySwiper({ images }: { images: FullData['gallery'] }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useMediaSwiper(
    ref,
    (el) => ({
      navigation: { nextEl: el.querySelector('.swiper-button-next'), prevEl: el.querySelector('.swiper-button-prev') },
      pagination: { el: el.querySelector('.swiper-pagination'), clickable: true, type: 'fraction' },
      loop: el.dataset['loop'],
      effect: el.dataset['effect'],
      autoplay: false,
      slidesPerView: 1,
      slidesPerGroup: 1,
    }),
    'gallery',
  );
  return (
    <div className="related-multimedia swiper" ref={ref}>
      <div className="swiper-wrapper">
        {images.map((img, i) => (
          <div key={i} className="swiper-slide">
            <figure className="image-wrapper">
              <img src={img.src} loading="lazy" alt={img.alt} />
            </figure>
          </div>
        ))}
      </div>
      <div className="swiper-navigation">
        <div className="swiper-pagination"></div>
        <div className="swiper-button-prev"></div>
        <div className="swiper-button-next"></div>
      </div>
    </div>
  );
}

const YT_KEY = 'exp-youtube-always';
const YT_EVENT = 'exp-yt-allowed';
const YT_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

function ytAllowed(): boolean {
  try {
    return window.localStorage.getItem(YT_KEY) === '1';
  } catch {
    return false;
  }
}

/** exp-youtube-consent.js's one switch: remembered in localStorage, told to every player and to the cookie banner. */
function ytSetAllowed(on: boolean, tellBanner: boolean): void {
  try {
    if (on) window.localStorage.setItem(YT_KEY, '1');
    else window.localStorage.removeItem(YT_KEY);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
  window.dispatchEvent(new CustomEvent(YT_EVENT, { detail: on }));
  const banner = (window as unknown as { ExpCookieConsent?: { setCategory?: (c: string, on: boolean) => void } }).ExpCookieConsent;
  if (tellBanner && typeof banner?.setCategory === 'function') banner.setCategory('youtube', on);
}

/**
 * content/parts/youtube_player.tpl with exp-youtube-consent.js's behaviour: the server draws the link to YouTube;
 * once hydrated it becomes a button that swaps in the player from youtube-nocookie.com, and "always allow" loads
 * every player as the page opens.
 */
function YouTubePlayer({ id, title, thumb, privacyHref }: { id: string; title: string; thumb: string; privacyHref: string | null }): ReactElement {
  const label = title !== '' ? `Play video: ${title}` : 'Play video';
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  // null: the poster; 'play': started with its own button; 'auto': loaded because YouTube is always allowed
  const [loaded, setLoaded] = useState<null | 'play' | 'auto'>(null);
  const stopRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLInputElement>(null);
  const focusNext = useRef<'stop' | 'box' | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (loaded === 'play') frameRef.current?.focus();
  }, [loaded]);
  useEffect(() => {
    const apply = (on: boolean) => {
      setAllowed(on);
      setLoaded((l) => (on ? (l ?? 'auto') : l === 'auto' ? null : l));
    };
    setReady(true);
    apply(ytAllowed());
    const onEvent = (e: Event) => apply((e as CustomEvent<boolean>).detail === true);
    window.addEventListener(YT_EVENT, onEvent);
    // the cookie banner's "Embedded videos (YouTube)" category drives the same switch
    const w = window as unknown as { expCookieConsentHandlers?: Record<string, unknown> };
    w.expCookieConsentHandlers = w.expCookieConsentHandlers ?? {};
    w.expCookieConsentHandlers['youtube'] = { isGranted: ytAllowed, apply: (on: boolean) => ytSetAllowed(on, false) };
    return () => window.removeEventListener(YT_EVENT, onEvent);
  }, []);
  useEffect(() => {
    if (focusNext.current === 'stop') stopRef.current?.focus();
    if (focusNext.current === 'box') boxRef.current?.focus();
    focusNext.current = null;
  }, [allowed]);
  const posterInner = (
    <>
      <img src={thumb} alt="" width="480" height="360" decoding="async" />
      <span className="exp-yt-play" aria-hidden="true"></span>
      {title !== '' && (
        <span className="exp-yt-title" aria-hidden="true">
          {title}
        </span>
      )}
    </>
  );
  return (
    <div
      className={`exp-yt js-exp-yt${loaded ? ' is-loaded' : ''}${loaded === 'auto' ? ' is-automatic' : ''}`}
      data-exp-yt-id={id}
      data-exp-yt-title={title}
      {...(ready ? { 'data-exp-yt-ready': '1' } : {})}
    >
      <div className="exp-yt-frame video-youtube ratio ratio-16x9">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}${loaded === 'play' ? '?autoplay=1' : ''}`}
            title={title || 'YouTube video'}
            width="770"
            height="433"
            frameBorder="0"
            allow={YT_ALLOW}
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            ref={frameRef}
            {...(loaded === 'play' ? {} : { loading: 'lazy' as const })}
          />
        ) : ready ? (
          <button type="button" className="exp-yt-poster js-exp-yt-play" aria-label={label} onClick={() => setLoaded('play')}>
            {posterInner}
          </button>
        ) : (
          <a className="exp-yt-poster js-exp-yt-play" href={`https://www.youtube.com/watch?v=${id}`} aria-label={label} data-exp-yt-label={label}>
            {posterInner}
          </a>
        )}
      </div>
      <div className="exp-yt-consent">
        <p className="exp-yt-notice">
          Playing this video loads it from YouTube (Google). See our {privacyHref ? <a href={privacyHref}>Privacy policy</a> : 'Privacy policy'}.
        </p>
        <label className="exp-yt-always" hidden={!ready || allowed}>
          <input
            ref={boxRef}
            type="checkbox"
            className="js-exp-yt-always"
            checked={allowed}
            onChange={(e) => {
              focusNext.current = e.target.checked ? 'stop' : null;
              ytSetAllowed(e.target.checked, true);
            }}
          />{' '}
          Always allow YouTube videos on this site
        </label>
        <button
          ref={stopRef}
          type="button"
          className="exp-yt-stop js-exp-yt-stop"
          hidden={!allowed}
          onClick={() => {
            focusNext.current = 'box';
            ytSetAllowed(false, true);
          }}
        >
          Stop loading YouTube automatically
        </button>
      </div>
    </div>
  );
}

/** full/ng_gallery.tpl: header (no author, no itemprop), the swiper of its images (related_multimedia), intro, description, tags. */
function Gallery({ full }: { full: FullData }): ReactElement {
  return (
    <div className="view-type view-type-full ng-gallery">
      <header className="full-page-header">
        <div className="container">
          <Eyebrow full={full} />
          <h1 className="full-page-title">
            <span className="exp_string-field">{full.title}</span>
          </h1>
          <div className="full-page-info">
            {full.authors.map((a, i) => (
              <a key={i} className="author" href={a.href}>
                {a.name}
              </a>
            ))}
            {full.date && <time dateTime={full.date.iso}>{full.date.text}</time>}
          </div>
        </div>
      </header>
      {full.gallery.length > 0 && (
        <div className="full-page-image">
          <div className="container container-wide">
            <GallerySwiper images={full.gallery} />
          </div>
        </div>
      )}
      <div className="container container-narrow">
        <FullBody full={full} />
      </div>
    </div>
  );
}

/** node/view/full/full_ng_video.tpl: the player, the centered header (name, date), the description. */
function Video({ full }: { full: FullData }): ReactElement {
  return (
    <div className="view-type view-type-full ng-video vf3">
      <div className="container">
        <div className="full-video-player">
          {full.video && <YouTubePlayer id={full.video.id} title={full.title} thumb={full.video.thumb} privacyHref={full.privacyHref} />}
        </div>
        <header className="full-video-header">
          <h1 className="title">
            <span className="exp_string-field">{full.title}</span>
          </h1>
          <time>{full.date?.text ?? ''}</time>
        </header>
        {full.bodyHtml && (
          <div className="body">
            <Html html={full.bodyHtml} />
          </div>
        )}
      </div>
    </div>
  );
}

const COLUMN_CLASS: Record<string, string> = { '1': 'col-12', '2': 'col-sm-6', '3': 'col-md-4 col-sm-6', '4': 'col-lg-3 col-md-4 col-sm-6' };

/** pagerfanta's ngsite view, page 1 (later pages are media's until view parameters are rendered here). */
function Pager({ full, href }: { full: FullData; href: string }): ReactElement | null {
  const pages = Math.ceil(full.childrenTotal / full.pageSize);
  if (pages < 2) return null;
  return (
    <nav className="page-navigation" role="navigation" aria-label="Pagination navigation">
      <ul>
        <li className="page-item current">
          <span className="page-link">
            1<span className="d-inline d-sm-none">{` of ${pages}`}</span>
          </span>
        </li>
        {Array.from({ length: pages - 1 }, (_, i) => i + 2).map((p) => (
          <li key={p} className="page-item d-none d-sm-block">
            <a className="page-link" href={`${href}/(page)/${p}`} aria-label={`Go to page ${p}`}>
              {p}
            </a>
          </li>
        ))}
        <li className="page-item">
          <a className="page-link" href={`${href}/(page)/2`} rel="next" aria-label="Go to next page">
            Next
          </a>
        </li>
      </ul>
    </nav>
  );
}

function Category({ full, href }: { full: FullData; href: string }): ReactElement {
  return (
    <div className="view-type view-type-full ng-category">
      <header className="full-page-header no-breadcrumbs text-center">
        <div className="container">
          <h1 className="full-page-title">
            <span className="exp_string-field">{full.title}</span>
          </h1>
          {full.introHtml && (
            <div className="full-page-header-text">
              <div className="row">
                <div className="container container-narrow">
                  <Html html={full.introHtml} />
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
      <div className="container">
        {full.bodyHtml && (
          <div className="full-page-body">
            <Html html={full.bodyHtml} />
          </div>
        )}
        {full.children.length > 0 && (
          <div className="category-children">
            {full.childView === 'listitem' ? (
              <ul className="listitem-list">
                {full.children.map((item) => (
                  <li key={item.locationId}>
                    <ItemView item={item} view="listitem" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="row">
                {full.children.map((item) => (
                  <div key={item.locationId} className={COLUMN_CLASS[full.columns] ?? COLUMN_CLASS['3']}>
                    <ItemView item={item} view={full.childView} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <Pager full={full} href={href} />
      </div>
    </div>
  );
}

/** The classes whose full view react_media renders; every other page is declined to PHP. */
export const FULL_VIEWS: Record<string, (props: { full: FullData; href: string }) => ReactElement> = {
  ng_article: Article,
  ng_blog_post: Article,
  ng_news: Article,
  ng_gallery: Gallery,
  ng_category: Category,
  ng_recipe: Recipe,
  ng_contact_form: ContactForm,
  ng_video: Video,
};

export function FullView({ full, href }: { full: FullData | null; href: string }): ReactElement | null {
  if (!full) return null;
  const View = FULL_VIEWS[full.classIdentifier];
  return View ? <View full={full} href={href} /> : null;
}
