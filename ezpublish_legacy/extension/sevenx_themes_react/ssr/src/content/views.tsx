/**
 * The item views of media (design/media/templates/content/views/<view>/<class>.tpl) used by layout blocks: overlay,
 * standard (and standard_with_intro), listitem, line and mini. One component per view, by class where media differs.
 */

import type { ReactElement, ReactNode } from 'react';
import { classSlug, videoPreview } from '../lib.js';
import type { ImageData, Item } from '../types.js';
import { youtubeThumbPath } from '../videothumb.js';

const SIZES = '(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 28vw';

/** content/parts/item_image.tpl */
function ItemImage({ item, image }: { item: Item; image: ImageData | null }): ReactElement | null {
  if (!image) return null;
  return (
    <figure className="image">
      <a href={item.href} title={`Read more about ${item.name}`}>
        <img
          src={image.src}
          {...(image.width && image.height ? { width: image.width, height: image.height } : {})}
          {...(image.srcset ? { srcSet: image.srcset, sizes: SIZES } : {})}
          loading="lazy"
          alt={image.alt}
          className="exp_image-field"
        />
      </a>
    </figure>
  );
}

/** content/parts/author.tpl */
function Authors({ item }: { item: Item }): ReactElement {
  return (
    <>
      {item.authors.map((a, i) => (
        <a key={i} className="author" href={a.href}>
          {a.name}
        </a>
      ))}
    </>
  );
}

function RecipeDetails({ item }: { item: Item }): ReactElement {
  return (
    <span className="recipe-details">
      {item.preparationTime !== null && (
        <span>
          <i className="icon-clock"></i> <span className="exp_integer-field">{item.preparationTime}</span> min
        </span>
      )}
      {item.servingCalories !== null && (
        <span>
          <i className="icon-fire"></i> <span className="exp_integer-field">{item.servingCalories}</span> cal
        </span>
      )}
    </span>
  );
}

function Info({ item }: { item: Item }): ReactElement {
  return (
    <div className="info">
      <Authors item={item} />
      {item.date && <time dateTime={item.date.iso}>{item.date.text}</time>}
      {item.classIdentifier === 'ng_recipe' && <RecipeDetails item={item} />}
    </div>
  );
}

function Article({ item, view, level, extra, children }: { item: Item; view: string; level: string; extra?: string; children: ReactNode }): ReactElement {
  return (
    <article data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type view-type-${view} ${classSlug(item.classIdentifier)} ${level}${extra ?? ''}`}>
      {children}
    </article>
  );
}

const ICON: Record<string, string> = { ng_video: 'icon-play', ng_gallery: 'icon-camera', ng_audio: 'icon-headphones' };

function Banner({ item, view, level }: { item: Item; view: string; level: string }): ReactElement {
  // overlay/ng_banner.tpl: links only with a link (enhanced_link() of the link field); the figure only with an image
  const href = item.link;
  const img = item.image && <img src={item.image.src} loading="lazy" alt="" className="exp_image-field" />;
  return (
    <Article item={item} view={view} level={level}>
      {item.image && (
        <figure className="image">
          <span>
            {href ? (
              <a href={href} target="_blank" rel="nofollow noopener noreferrer" title={item.name}>
                {img}
              </a>
            ) : (
              img
            )}
          </span>
        </figure>
      )}
      <header className="article-header">
        <h3 className="title">
          {href ? (
            <a href={href} target="_blank" rel="nofollow noopener noreferrer">
              {item.name}
            </a>
          ) : (
            item.name
          )}
        </h3>
      </header>
    </Article>
  );
}

function Overlay({ item, view }: { item: Item; view: string }): ReactElement | null {
  if (item.classIdentifier === 'ng_banner') return <Banner item={item} view={view} level="vl2" />;
  if (item.classIdentifier === 'ng_video') {
    // overlay/ng_video.tpl: nothing without a video
    if (!item.video) return null;
    return (
      <Article item={item} view={view} level="vl2">
        <i className="icon-play article-icon" aria-hidden="true"></i>
        <VideoThumb item={item} />
        <header className="article-header">
          <h3 className="title">
            <a href={item.href}>{item.name}</a>
          </h3>
          <div className="info">{item.topic !== null && <span>{item.topic}</span>}</div>
        </header>
      </Article>
    );
  }
  return (
    <Article item={item} view={view} level="vl2">
      <ItemImage item={item} image={item.image} />
      <header className="article-header">
        <h3 className="title">
          <a href={item.href}>{item.name}</a>
        </h3>
        <Info item={item} />
      </header>
    </Article>
  );
}

/** The figure of views/{overlay,standard}/ng_video.tpl: the YouTube thumbnail or the poster (videoPreview()). */
function VideoThumb({ item }: { item: Item }): ReactElement | null {
  if (!item.video) return null;
  const preview = videoPreview(item.video);
  return (
    <figure className="image">
      <a href={item.href} className="ratio ratio-16x9" title={`Read more about ${item.name}`}>
        {preview === 'youtube' && <img src={item.video.thumb ?? youtubeThumbPath(item.video.identifier)} alt="" className="youtube-thumb" />}
        {preview === 'poster' && <img src={item.video.poster ?? ''} loading="lazy" alt="" className="exp_image-field" />}
      </a>
    </figure>
  );
}

function Standard({ item, view, withIntro }: { item: Item; view: string; withIntro: boolean }): ReactElement {
  if (item.classIdentifier === 'ng_htmlbox') {
    return (
      <Article item={item} view={view} level="vl1">
        <header className="article-header" dangerouslySetInnerHTML={{ __html: item.htmlCode ?? '' }} />
      </Article>
    );
  }
  if (item.classIdentifier === 'ng_video') {
    if (!item.video) return <></>;
    return (
      <Article item={item} view={view} level="vl1">
        <i className="icon-play article-icon" aria-hidden="true"></i>
        <VideoThumb item={item} />
        <header className="article-header">
          <h3 className="title">
            <a href={item.href}>{item.name}</a>
          </h3>
        </header>
      </Article>
    );
  }
  if (item.classIdentifier === 'image') {
    // standard/image.tpl: the camera icon, the i480 with the name as alt, an h2 title
    return (
      <Article item={item} view={view} level="vl1">
        <i className="icon-camera article-icon" aria-hidden="true"></i>
        <figure className="image">
          {item.image && (
            <a href={item.href} title={item.name}>
              <img src={item.image.src} loading="lazy" alt={item.name} className="exp_image-field" />
            </a>
          )}
        </figure>
        <header className="article-header">
          <h2 className="title">
            <a href={item.href}>
              <span className="exp_string-field">{item.name}</span>
            </a>
          </h2>
        </header>
      </Article>
    );
  }
  if (item.classIdentifier === 'ng_gallery') {
    // standard/ng_gallery.tpl: the camera icon, the first image's i480, the title (no info)
    return (
      <Article item={item} view={view} level="vl1">
        <i className="icon-camera article-icon" aria-hidden="true"></i>
        {item.galleryImage && (
          <figure className="image">
            <a href={item.href} title={`Read more about ${item.name}`}>
              <img src={item.galleryImage.src} loading="lazy" alt="" className="exp_image-field" />
            </a>
          </figure>
        )}
        <header className="article-header">
          <h3 className="title">
            <a href={item.href}>{item.name}</a>
          </h3>
        </header>
        {withIntro && item.introHtml && (
          <div className="short">
            <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: item.introHtml }} />
          </div>
        )}
      </Article>
    );
  }
  return (
    <Article item={item} view={view} level="vl1">
      <ItemImage item={item} image={item.image} />
      <header className="article-header">
        <h3 className="title">
          <a href={item.href}>{item.name}</a>
        </h3>
        <Info item={item} />
      </header>
      {withIntro && item.introHtml && (
        <div className="short">
          <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: item.introHtml }} />
        </div>
      )}
    </Article>
  );
}

function ListItem({ item, view }: { item: Item; view: string }): ReactElement {
  const icon = ICON[item.classIdentifier];
  if (icon) {
    return (
      <article data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={`view-type-${view} ${classSlug(item.classIdentifier)} vl6 t1`}>
        <h3 className="title">
          <a href={item.href}>
            <i className={`${icon} article-icon`} aria-hidden="true"></i>
            {item.name}
          </a>
        </h3>
      </article>
    );
  }
  return (
    <Article item={item} view={view} level="vl6">
      <h3 className="title">
        <a href={item.href}>{item.name}</a>
      </h3>
      <Info item={item} />
    </Article>
  );
}

function Line({ item, view }: { item: Item; view: string }): ReactElement {
  const icon = ICON[item.classIdentifier];
  // title() writes the content's name as stored (the class name pattern already limits it), never shortened again
  const name = item.name;
  return (
    <Article item={item} view={view} level="vl4">
      {icon && <i className={`${icon} article-icon`} aria-hidden="true"></i>}
      <ItemImage item={item} image={item.imageLine} />
      <div className="article-content">
        <header className="article-header">
          <h3 className="title">
            <a href={item.href}>{name}</a>
          </h3>
          {!icon && <Info item={item} />}
        </header>
        {item.introHtml && (
          <div className="short">
            <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: item.introHtml }} />
          </div>
        )}
      </div>
    </Article>
  );
}

function Mini({ item, view }: { item: Item; view: string }): ReactElement {
  return (
    <Article item={item} view={view} level="vl5">
      <ItemImage item={item} image={item.imageMini} />
      <header className="article-header">
        <h3 className="title">
          <a href={item.href}>{item.name}</a>
        </h3>
        <div className="info">
          <Authors item={item} />
          {item.classIdentifier === 'ng_recipe' && <RecipeDetails item={item} />}
        </div>
      </header>
    </Article>
  );
}

/* ------------------------------------------------------------------ the other item views of media
   content/views/{standard,listitem,line,mini,overlay}/<class>.tpl for the classes and views the code above does not
   draw, and media's generic <view>.tpl for a class without templates of its own (product). `label` is the view type
   the article's class names (list.tpl writes standard_with_intro, listitem_with_intro, line_with_intro there). */

/** intro(): the item's teaser intro, else its full intro (a banner: its description), in media's two divs. */
function Intro({ item }: { item: Item }): ReactElement | null {
  const h = ['ng_article', 'ng_recipe', 'ng_gallery'].includes(item.classIdentifier) ? item.introHtml : (item.extra?.introHtml ?? null);
  return h ? (
    <div className="short">
      <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: h }} />
    </div>
  ) : null;
}

/** content/parts/time.tpl: the publish date, else the published date. */
function Time({ item }: { item: Item }): ReactElement | null {
  const d = item.date ?? item.extra?.published ?? null;
  return d ? <time dateTime={d.iso}>{d.text}</time> : null;
}

/** The info line: content/parts/author.tpl, and time.tpl or the recipe details. */
function InfoLine({ item, time }: { item: Item; time: boolean }): ReactElement {
  return (
    <div className="info">
      <Authors item={item} />
      {time && <Time item={item} />}
      {item.classIdentifier === 'ng_recipe' && <RecipeDetails item={item} />}
    </div>
  );
}

const TimedClasses = ['ng_blog_post', 'ng_news'];
const InfoClasses = ['ng_article', 'ng_blog_post', 'ng_news', 'ng_recipe'];

/** A banner's image as media's banner views write it: in a span, unlinked, no alt. */
function BannerImage({ src }: { src: string | null | undefined }): ReactElement | null {
  return src ? (
    <figure className="image">
      <span>
        <img src={src} loading="lazy" alt="" className="exp_image-field" />
      </span>
    </figure>
  ) : null;
}

const titleLink = (item: Item, Tag: 'h2' | 'h3') => (
  <Tag className="title">
    <a href={item.href}>{item.name}</a>
  </Tag>
);

/** video_thumbnail( 'youtube', identifier ) */
const youtubeThumb = (item: Item) => item.video?.thumb ?? youtubeThumbPath(item.video?.identifier ?? '');

function MediaStandard({ item, label, withIntro }: { item: Item; label: string; withIntro: boolean }): ReactElement | null {
  const c = item.classIdentifier;
  const intro = withIntro ? <Intro item={item} /> : null;
  if (c === 'file') {
    return (
      <Article item={item} view={label} level="vl1">
        <header className="article-header">{titleLink(item, 'h3')}</header>
      </Article>
    );
  }
  if (c === 'ng_audio') {
    return (
      <Article item={item} view={label} level="vl1">
        <i className="icon-volume-up article-icon" aria-hidden="true"></i>
        <ItemImage item={item} image={item.extra?.image ?? null} />
        <header className="article-header">{titleLink(item, 'h3')}</header>
        {intro}
      </Article>
    );
  }
  if (c === 'ng_banner') {
    return (
      <Article item={item} view={label} level="vl1">
        <BannerImage src={item.image?.src} />
        <header className="article-header">
          <h3 className="title">{item.name}</h3>
        </header>
        {intro}
      </Article>
    );
  }
  if (c === 'ng_category' || c === 'ng_contact_form' || c === 'ng_landing_page') {
    return (
      <Article item={item} view={label} level="vl1">
        <header className="article-header">{titleLink(item, 'h3')}</header>
        {intro}
      </Article>
    );
  }
  if (c === 'ng_blog_post' || c === 'ng_news') {
    return (
      <Article item={item} view={label} level="vl1">
        <ItemImage item={item} image={item.image} />
        <header className="article-header">
          {titleLink(item, 'h3')}
          <InfoLine item={item} time />
        </header>
        {intro}
      </Article>
    );
  }
  if (c === 'ng_video') {
    // standard/ng_video.tpl: nothing without a video; the intro inside the article
    if (!item.video) return null;
    return (
      <Article item={item} view={label} level="vl1">
        <i className="icon-play article-icon" aria-hidden="true"></i>
        <VideoThumb item={item} />
        <header className="article-header">{titleLink(item, 'h3')}</header>
        {intro}
      </Article>
    );
  }
  // standard.tpl: a class without a template of its own (no image, no intro for it)
  return (
    <Article item={{ ...item, classIdentifier: '' }} view={label} level="vl1">
      <header className="article-header">{titleLink(item, 'h2')}</header>
    </Article>
  );
}

function MediaListItem({ item, label, withIntro }: { item: Item; label: string; withIntro: boolean }): ReactElement {
  const c = item.classIdentifier;
  const intro = withIntro ? <Intro item={item} /> : null;
  if (c === 'file') {
    return (
      <Article item={item} view={label} level="vl6">
        <h3 className="title">
          <a href={item.href}>
            <span className="exp_string-field">{item.name}</span>
          </a>
        </h3>
      </Article>
    );
  }
  if (c === 'ng_audio' || c === 'ng_gallery' || c === 'ng_video') {
    const icon = c === 'ng_audio' ? 'icon-volume-up' : c === 'ng_gallery' ? 'icon-camera' : 'icon-play';
    // listitem/ng_{gallery,video}.tpl write the view type without the view-type class, ng_audio.tpl with it
    const cls = `${c === 'ng_audio' ? 'view-type ' : ''}view-type-${label} ${classSlug(c)} vl6 t1`;
    return (
      <article data-item="true" data-content-id={item.contentId} data-location-id={item.locationId} className={cls}>
        <h3 className="title">
          <a href={item.href}>
            <i className={`${icon} article-icon`} aria-hidden="true"></i>
            {item.name}
          </a>
        </h3>
        {intro}
      </article>
    );
  }
  if (c === 'ng_banner') {
    return (
      <Article item={item} view={label} level="vl6">
        <h3 className="title">{item.name}</h3>
        {intro}
      </Article>
    );
  }
  if (InfoClasses.includes(c)) {
    return (
      <Article item={item} view={label} level="vl6">
        {titleLink(item, 'h3')}
        <InfoLine item={item} time={TimedClasses.includes(c)} />
        {intro}
      </Article>
    );
  }
  if (c === 'image' || c === 'ng_htmlbox' || c === 'ng_landing_page') {
    return (
      <Article item={item} view={label} level="vl6">
        {titleLink(item, 'h2')}
      </Article>
    );
  }
  if (c === 'ng_category' || c === 'ng_contact_form') {
    return (
      <Article item={item} view={label} level="vl6">
        {titleLink(item, 'h2')}
        {intro}
      </Article>
    );
  }
  // listitem.tpl
  return (
    <Article item={{ ...item, classIdentifier: '' }} view={label} level="vl6">
      {titleLink(item, 'h2')}
    </Article>
  );
}

function MediaLine({ item, label }: { item: Item; label: string }): ReactElement | null {
  const c = item.classIdentifier;
  const content = (title: ReactElement, rest?: ReactNode) => (
    <div className="article-content">
      <header className="article-header">{title}</header>
      {rest}
    </div>
  );
  const emptyShort = <div className="short"></div>;
  if (c === 'file') return <Article item={item} view={label} level="vl4">{content(titleLink(item, 'h2'))}</Article>;
  if (c === 'image' || c === 'ng_htmlbox') {
    return (
      <Article item={item} view={label} level="vl4">
        {c === 'image' && <ItemImage item={item} image={item.imageLine} />}
        {content(titleLink(item, 'h2'), emptyShort)}
      </Article>
    );
  }
  if (c === 'ng_category' || c === 'ng_contact_form' || c === 'ng_landing_page') {
    return <Article item={item} view={label} level="vl4">{content(titleLink(item, 'h3'))}</Article>;
  }
  if (c === 'ng_audio') {
    return (
      <Article item={item} view={label} level="vl4">
        <i className="icon-volume-up article-icon" aria-hidden="true"></i>
        {content(titleLink(item, 'h3'), <Intro item={item} />)}
      </Article>
    );
  }
  if (c === 'ng_banner') {
    return (
      <Article item={item} view={label} level="vl4">
        <BannerImage src={item.image?.src} />
        {content(<h3 className="title">{item.name}</h3>, <Intro item={item} />)}
      </Article>
    );
  }
  if (InfoClasses.includes(c)) {
    return (
      <Article item={item} view={label} level="vl4">
        <ItemImage item={item} image={item.imageLine} />
        <div className="article-content">
          <header className="article-header">
            {titleLink(item, 'h3')}
            <InfoLine item={item} time={TimedClasses.includes(c)} />
          </header>
          <Intro item={item} />
        </div>
      </Article>
    );
  }
  if (c === 'ng_gallery') {
    return (
      <Article item={item} view={label} level="vl4">
        <i className="icon-camera article-icon" aria-hidden="true"></i>
        {item.imageLine && (
          <figure className="image">
            <a href={item.href} title={`Read more about ${item.name}`}>
              <img src={item.imageLine.src} loading="lazy" alt="" className="exp_image-field" />
            </a>
          </figure>
        )}
        {content(titleLink(item, 'h3'), <Intro item={item} />)}
      </Article>
    );
  }
  if (c === 'ng_video') {
    if (!item.video || item.video.identifier === '') return null;
    return (
      <Article item={item} view={label} level="vl4">
        <i className="icon-play article-icon" aria-hidden="true"></i>
        <figure className="image">
          <a href={item.href} className="ratio ratio-16x9" title={`Read more about ${item.name}`}>
            <img src={youtubeThumb(item)} alt="" />
          </a>
        </figure>
        {content(titleLink(item, 'h3'), <Intro item={item} />)}
      </Article>
    );
  }
  // line.tpl: the intro's short div, empty for a class without intro
  return <Article item={{ ...item, classIdentifier: '' }} view={label} level="vl4">{content(titleLink(item, 'h2'), emptyShort)}</Article>;
}

function MediaMini({ item, label }: { item: Item; label: string }): ReactElement | null {
  const c = item.classIdentifier;
  const head = (title: ReactElement, info?: ReactNode) => (
    <header className="article-header">
      {title}
      {info}
    </header>
  );
  if (c === 'file') {
    return (
      <Article item={item} view={label} level="vl5">
        {head(
          <h3 className="title">
            <a href={item.href}>
              <span className="exp_string-field">{item.name}</span>
            </a>
          </h3>,
        )}
      </Article>
    );
  }
  if (c === 'image') {
    return (
      <Article item={item} view={label} level="vl5">
        <ItemImage item={item} image={item.imageMini} />
        {head(titleLink(item, 'h2'))}
      </Article>
    );
  }
  if (InfoClasses.includes(c)) {
    return (
      <Article item={item} view={label} level="vl5">
        <ItemImage item={item} image={item.imageMini} />
        {head(titleLink(item, 'h3'), <InfoLine item={item} time={TimedClasses.includes(c)} />)}
      </Article>
    );
  }
  if (c === 'ng_audio') {
    const img = item.extra?.imageMini ?? null;
    return (
      <Article item={item} view={label} level="vl5">
        <figure className="image">
          <i className="icon-volume-up article-icon" aria-hidden="true"></i>
          {img && (
            <a href={item.href} title={`Read more about ${item.name}`}>
              <img src={img.src} loading="lazy" alt="" className="exp_image-field" />
            </a>
          )}
        </figure>
        {head(titleLink(item, 'h2'))}
      </Article>
    );
  }
  if (c === 'ng_banner') {
    return (
      <Article item={item} view={label} level="vl5">
        <BannerImage src={item.imageMini?.src} />
        {head(<h3 className="title">{item.name}</h3>)}
      </Article>
    );
  }
  if (c === 'ng_gallery') {
    const child = item.extra?.childName ?? '';
    return (
      <Article item={item} view={label} level="vl5">
        {item.galleryImage && (
          <figure className="image">
            <i className="icon-camera article-icon" aria-hidden="true"></i>
            <a href={item.href} title={child}>
              <img src={item.galleryImage.src} loading="lazy" alt={child} className="exp_image-field" />
            </a>
          </figure>
        )}
        {head(titleLink(item, 'h3'))}
      </Article>
    );
  }
  if (c === 'ng_video') {
    if (!item.video || item.video.identifier === '') return null;
    return (
      <Article item={item} view={label} level="vl5">
        <figure className="image">
          <i className="icon-play article-icon" aria-hidden="true"></i>
          <a href={item.href} className="ratio ratio-1x1" title={`Read more about ${item.name}`}>
            <img src={youtubeThumb(item)} alt="" />
          </a>
        </figure>
        {head(titleLink(item, 'h3'))}
      </Article>
    );
  }
  if (c === 'ng_category' || c === 'ng_contact_form' || c === 'ng_htmlbox' || c === 'ng_landing_page') {
    return <Article item={item} view={label} level="vl5">{head(titleLink(item, 'h2'))}</Article>;
  }
  // mini.tpl
  return <Article item={{ ...item, classIdentifier: '' }} view={label} level="vl5">{head(titleLink(item, 'h2'))}</Article>;
}

function MediaOverlay({ item, label }: { item: Item; label: string }): ReactElement | null {
  if (item.classIdentifier === 'image') {
    return (
      <Article item={item} view={label} level="vl2">
        <ItemImage item={item} image={item.image} />
        <header className="article-header">{titleLink(item, 'h2')}</header>
      </Article>
    );
  }
  // overlay/ng_gallery.tpl writes the article class ng-article
  const child = item.extra?.childName ?? '';
  return (
    <Article item={{ ...item, classIdentifier: 'ng_article' }} view={label} level="vl2">
      <i className="icon-camera article-icon" aria-hidden="true"></i>
      {item.galleryImage && (
        <figure className="image">
          <a href={item.href} aria-label={child}>
            <img src={item.galleryImage.src} alt={child} className="exp_image-field" />
          </a>
        </figure>
      )}
      <header className="article-header">{titleLink(item, 'h3')}</header>
    </Article>
  );
}

/** The pairs the views above the code draw as media does already, which stay with them (they passed their gates). */
const EARLIER: Record<string, readonly string[]> = {
  overlay: ['ng_article', 'ng_banner', 'ng_blog_post', 'ng_news', 'ng_recipe', 'ng_video'],
  standard: ['image', 'ng_article', 'ng_blog_post', 'ng_gallery', 'ng_htmlbox', 'ng_news', 'ng_video', 'ng_recipe'],
  standard_with_intro: ['image', 'ng_article', 'ng_recipe', 'ng_gallery', 'ng_htmlbox'],
  listitem: ['ng_blog_post', 'ng_gallery', 'ng_recipe', 'ng_video'],
  line: ['ng_article', 'ng_gallery'],
  mini: ['ng_recipe'],
};

/** media's template for a view / class pair the earlier views do not draw; undefined: theirs. */
function mediaItemView(item: Item, view: string): ReactElement | null | undefined {
  const c = item.classIdentifier;
  if ((EARLIER[view] ?? []).includes(c)) return undefined;
  const base = view.replace(/_with_intro$/, '');
  const withIntro = view !== base;
  switch (base) {
    case 'standard':
      return <MediaStandard item={item} label={view} withIntro={withIntro} />;
    case 'listitem':
      return <MediaListItem item={item} label={view} withIntro={withIntro} />;
    case 'line':
      return <MediaLine item={item} label={view} />;
    case 'mini':
      return <MediaMini item={item} label={view} />;
    case 'overlay':
      return c === 'image' || c === 'ng_gallery' ? <MediaOverlay item={item} label={view} /> : undefined;
    default:
      return undefined;
  }
}

/** The item view a block asks for (item_view_template() of media). */
export function ItemView({ item, view }: { item: Item; view: string }): ReactElement {
  const media = mediaItemView(item, view);
  if (media !== undefined) return media ?? <></>;
  switch (view) {
    case 'overlay':
      return <Overlay item={item} view={view} />;
    case 'listitem':
    case 'listitem_with_intro':
      return <ListItem item={item} view="listitem" />;
    case 'line':
    case 'line_with_intro':
      return <Line item={item} view="line" />;
    case 'mini':
      return <Mini item={item} view={view} />;
    case 'standard_with_intro':
      return <Standard item={item} view={view} withIntro />;
    default:
      return <Standard item={item} view={view === '' ? 'standard' : view} withIntro={false} />;
  }
}
