/**
 * The component blocks of media (explayouts/block/exp_component_<type>.tpl): hero 1-3, lead 1-2, quote 1, logos 1-2,
 * features 1-7, about 1-5, each drawn as media's block/component/<view>.tpl draws it, with its partials
 * (_header, _picture, _link, _features_header, _feature_item, _logo_grid, _about_*, _lead_action, _lead_form).
 * What media's scripts do with them (the quote swiper, the video and form modals, the embedded form) is done once
 * hydrated: the swiper and the modals with the libraries media's script uses (Swiper 11, Bootstrap 5.2 Modal),
 * loaded only when a page has them.
 */

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from 'react';
import { embedAnswer, param } from '../lib.js';
import type { BlockData, CmpImage, CmpItem, CmpLink, ComponentData, PageData } from '../types.js';
import { componentId, featureLinkRel, firstAlias, linkTemplateHref, pictureSources, validateForm } from './component-lib.js';

interface Ctx {
  page: PageData;
}

/** block.tpl's attributes of a component block: data-component, data-content-id, data-location-id. */
export function componentAttrs(block: BlockData): Record<string, string> {
  if (!block.definition.startsWith('exp_component_') || componentId(block.parameters['content']) === null) return {};
  return { 'data-component': 'true', 'data-content-id': block.parameters['content'] ?? '', 'data-location-id': block.component?.locationId != null ? String(block.component.locationId) : '' };
}

/** The privacy policy page's address (site_url()), which the YouTube consent script of the video modal links. */
const PrivacyHref = createContext<string | null>(null);

/** Loads the modal behaviour of media's script (VideoModal, FormModal) once a trigger is on the page. */
function useModalBehaviours(link: CmpLink | null): void {
  const needed = link !== null && (link.video || link.formModal);
  const privacy = useContext(PrivacyHref);
  useEffect(() => {
    if (!needed) return;
    import('./component-behaviors.js').then((m) => m.installComponentBehaviours(privacy)).catch((e: unknown) => console.warn('react_media: component behaviours', e));
  }, [needed, privacy]);
}

function RichText({ html }: { html: string }): ReactElement {
  return <div className="exp_richtext-field" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** _link.tpl: one enhanced-link action. */
function LinkAction({ link, btnClass, prefix }: { link: CmpLink | null; btnClass: string; prefix: string }): ReactElement | null {
  useModalBehaviours(link);
  if (!link) return null;
  let a: ReactElement;
  if (link.video) {
    a = (
      <a href="#" className={`${btnClass} js-modal-video-trigger`} data-video-options={link.videoOptions}>
        {link.text}
      </a>
    );
  } else if (link.formModal) {
    a = (
      <a href="#" className={`${btnClass} js-form-modal-trigger`} data-url={`${prefix}/info-collection/view-modal/${link.formObjectId}/${link.formNodeId}`}>
        {link.text}
      </a>
    );
  } else {
    a = (
      <a href={linkTemplateHref(link, prefix)} className={btnClass} {...(link.target !== '' ? { target: link.target } : {})} {...(link.rel !== '' ? { rel: link.rel } : {})}>
        {link.text}
      </a>
    );
  }
  return <div className="ngenhancedlink-field">{a}</div>;
}

/** _picture.tpl: the desktop source (srcset alias) and the <img> (src alias), with the focal point. */
function Picture({ image, picClass = '', srcsetAlias = 'original' }: { image: CmpImage | null; picClass?: string; srcsetAlias?: string }): ReactElement | null {
  const s = pictureSources(image, srcsetAlias, 'i1920');
  if (!image || !s) return null;
  return (
    <picture {...(picClass !== '' ? { className: picClass } : {})}>
      <source media="(min-width: 992px)" srcSet={s.srcset} />
      <img src={s.src} alt={image.alt} className="exp_image-field" {...(image.focal ? { 'data-focal-x': String(image.focal.x), 'data-focal-y': String(image.focal.y) } : {})} />
    </picture>
  );
}

/** _header.tpl: eyebrow, title (h1), short, both actions. */
function ComponentHeader({ cmp, prefix }: { cmp: ComponentData; prefix: string }): ReactElement {
  return (
    <>
      {cmp.eyebrowTitle !== '' && (
        <div className="eyebrow-title">
          <span className="exp_string-field">{cmp.eyebrowTitle}</span>
        </div>
      )}
      {cmp.title !== '' && (
        <h1 className="title">
          <span className="exp_string-field">{cmp.title}</span>
        </h1>
      )}
      {cmp.descriptionHtml !== null && (
        <div className="short">
          <RichText html={cmp.descriptionHtml} />
        </div>
      )}
      {(cmp.link1 || cmp.link2) && (
        <div className="actions">
          <LinkAction link={cmp.link1} btnClass="btn btn-primary" prefix={prefix} />
          <LinkAction link={cmp.link2} btnClass="btn btn-default" prefix={prefix} />
        </div>
      )}
    </>
  );
}

function Hero({ cmp, view, prefix }: { cmp: ComponentData; view: string; prefix: string }): ReactElement | null {
  const header = <ComponentHeader cmp={cmp} prefix={prefix} />;
  if (view === 'hero_style_1') {
    return (
      <article className={`view-component view-component-hero hero-style-1${cmp.image ? ' bg-with-media' : ''}`}>
        <div className="container">
          <div className="row">
            <div className="col-md-10 col-lg-8 col-xl-7">
              <header className="article-header">{header}</header>
            </div>
          </div>
        </div>
        {cmp.image && (
          <figure>
            <Picture image={cmp.image} />
            <span className="overlay"></span>
          </figure>
        )}
      </article>
    );
  }
  if (view === 'hero_style_2') {
    return (
      <article className="view-component view-component-hero hero-style-2">
        <div className="container">
          <header className="article-header">
            <div className="row justify-content-center">
              <div className="col-md-10 col-lg-8 col-xl-7">{header}</div>
            </div>
          </header>
          {cmp.image && (
            <figure>
              <Picture image={cmp.image} srcsetAlias="i1920" />
            </figure>
          )}
        </div>
      </article>
    );
  }
  if (view === 'hero_style_3') {
    return (
      <article className="view-component view-component-hero hero-style-3">
        <div className="container">
          <div className="row align-items-center">
            {cmp.image && (
              <div className="col-md-6 order-md-2">
                <Picture image={cmp.image} picClass="image ratio ratio-1x1" srcsetAlias="i1920" />
              </div>
            )}
            <div className="col-md-6 order-md-1">
              <header className="article-header">{header}</header>
            </div>
          </div>
        </div>
      </article>
    );
  }
  return null;
}

/** _about_short.tpl */
function AboutShort({ cmp }: { cmp: ComponentData }): ReactElement | null {
  return cmp.descriptionHtml !== null ? (
    <div className="short">
      <RichText html={cmp.descriptionHtml} />
    </div>
  ) : null;
}

/** _about_eyebrow_title.tpl */
function AboutEyebrowTitle({ cmp }: { cmp: ComponentData }): ReactElement {
  return (
    <>
      {cmp.eyebrowTitle !== '' && (
        <div className="eyebrow-title">
          <span className="exp_string-field">{cmp.eyebrowTitle}</span>
        </div>
      )}
      {cmp.title !== '' && (
        <h2 className="title">
          <span className="exp_string-field">{cmp.title}</span>
        </h2>
      )}
    </>
  );
}

/** _about_actions.tpl */
function AboutActions({ cmp, btnClass, prefix }: { cmp: ComponentData; btnClass: string; prefix: string }): ReactElement | null {
  if (!cmp.link1 && !cmp.link2) return null;
  return (
    <div className="actions">
      <LinkAction link={cmp.link1} btnClass={btnClass} prefix={prefix} />
      <LinkAction link={cmp.link2} btnClass="btn btn-default" prefix={prefix} />
    </div>
  );
}

function TitleH2({ cmp, className = 'title' }: { cmp: ComponentData; className?: string }): ReactElement | null {
  return cmp.title !== '' ? (
    <h2 className={className}>
      <span className="exp_string-field">{cmp.title}</span>
    </h2>
  ) : null;
}

function About({ cmp, view, prefix }: { cmp: ComponentData; view: string; prefix: string }): ReactElement | null {
  switch (view) {
    case 'about_style_1':
      return (
        <article className="view-component view-component-about about-style-1">
          <header className="article-header">
            <AboutEyebrowTitle cmp={cmp} />
          </header>
          <Picture image={cmp.image} picClass="image" />
          <div className="article-info">
            <AboutShort cmp={cmp} />
            <AboutActions cmp={cmp} btnClass="btn btn-secondary" prefix={prefix} />
          </div>
        </article>
      );
    case 'about_style_2':
      return (
        <article className="view-component view-component-about about-style-2">
          <div className="row align-items-center justify-content-center justify-content-lg-left">
            <div className="article-image col-lg-6 mb-4 mb-lg-0">
              <Picture image={cmp.image} picClass="image" />
            </div>
            <header className="article-header col-lg-5 offset-lg-1">
              <AboutEyebrowTitle cmp={cmp} />
              <AboutShort cmp={cmp} />
              <AboutActions cmp={cmp} btnClass="btn btn-primary" prefix={prefix} />
            </header>
          </div>
        </article>
      );
    case 'about_style_3':
      return (
        <article className="view-component view-component-about about-style-3">
          <div className="row">
            <header className="article-header col-lg-6 mb-3 mb-lg-0">
              <Picture image={cmp.image} picClass="image" />
              <AboutEyebrowTitle cmp={cmp} />
            </header>
            <div className="article-info col-lg-5 offset-lg-1">
              <AboutShort cmp={cmp} />
              {(cmp.descriptionHtml !== null || cmp.description2Html !== null) && <AboutActions cmp={cmp} btnClass="btn btn-primary" prefix={prefix} />}
            </div>
          </div>
        </article>
      );
    case 'about_style_4':
      return (
        <article className="view-component view-component-about about-style-4">
          <header className="article-header">
            <TitleH2 cmp={cmp} />
            <div className="text">
              <AboutShort cmp={cmp} />
              {cmp.description2Html !== null && (
                <div className="short">
                  <RichText html={cmp.description2Html} />
                </div>
              )}
            </div>
            <AboutActions cmp={cmp} btnClass="btn btn-primary" prefix={prefix} />
          </header>
        </article>
      );
    case 'about_style_5':
      return (
        <article className="view-component view-component-about about-style-5">
          <header className="article-header">
            <div className="row justify-content-center">
              <TitleH2 cmp={cmp} className="title col-lg-6" />
              {cmp.descriptionHtml !== null && (
                <div className="short col-lg-6">
                  <RichText html={cmp.descriptionHtml} />
                </div>
              )}
            </div>
          </header>
        </article>
      );
    default:
      return null;
  }
}

/** _features_header.tpl: eyebrow, title and short in .text, then the actions (btn-default unless given). */
function FeaturesHeader({ cmp, prefix, showActions = true, btn1 = 'btn btn-default', btn2 = 'btn btn-default' }: { cmp: ComponentData; prefix: string; showActions?: boolean; btn1?: string; btn2?: string }): ReactElement {
  return (
    <header className="article-header">
      <div className="text">
        {cmp.eyebrowTitle !== '' && (
          <div className="eyebrow-title">
            <span className="exp_string-field">{cmp.eyebrowTitle}</span>
          </div>
        )}
        <TitleH2 cmp={cmp} />
        {cmp.descriptionHtml !== null && (
          <div className="short">
            <RichText html={cmp.descriptionHtml} />
          </div>
        )}
      </div>
      {showActions && (cmp.link1 || cmp.link2) && (
        <div className="actions">
          <LinkAction link={cmp.link1} btnClass={btn1} prefix={prefix} />
          <LinkAction link={cmp.link2} btnClass={btn2} prefix={prefix} />
        </div>
      )}
    </header>
  );
}

/** _feature_item.tpl: one item of the features grid (kind icon, highlight or image). */
function FeatureItem({ item, kind, itemWrap, shortClass, prefix }: { item: CmpItem; kind: 'icon' | 'highlight' | 'image'; itemWrap: boolean; shortClass: string; prefix: string }): ReactElement {
  const link = item.link;
  const imgUrl = firstAlias(item.image, ['i770', 'large', 'original']);
  const rel = link ? featureLinkRel(link) : '';
  const body: ReactNode = (
    <>
      {link ? (
        <h3 className="item-title">
          <a href={linkTemplateHref(link, prefix)} {...(link.target !== '' ? { target: link.target } : {})} {...(rel !== '' ? { rel } : {})}>
            {item.title}
          </a>
        </h3>
      ) : (
        <h3 className="item-title">{item.title}</h3>
      )}
      {item.descriptionHtml !== null && (
        <div className={shortClass}>
          <RichText html={item.descriptionHtml} />
        </div>
      )}
      {link && (
        <div className="item-actions">
          <LinkAction link={link} btnClass="btn btn-link" prefix={prefix} />
        </div>
      )}
    </>
  );
  return (
    <div className="features-grid-item">
      {kind === 'icon' && item.icon && (
        <div className="item-icon">
          <img src={item.icon} alt="" aria-hidden="true" />
        </div>
      )}
      {kind === 'highlight' && item.highlightTitle !== '' && (
        <div className="item-highlight-title">
          <span className="exp_string-field">{item.highlightTitle}</span>
        </div>
      )}
      {kind === 'image' && imgUrl !== '' && (
        <div className="item-image">
          <img src={imgUrl} loading="lazy" alt={item.image?.alt ?? ''} className="exp_image-field" />
        </div>
      )}
      {itemWrap ? <div className="item-content">{body}</div> : body}
    </div>
  );
}

const FEATURE_GRID: Record<string, { kind: 'icon' | 'highlight' | 'image'; itemWrap: boolean; shortClass: string }> = {
  features_style_1: { kind: 'icon', itemWrap: false, shortClass: 'item-short' },
  features_style_2: { kind: 'highlight', itemWrap: false, shortClass: 'item-short' },
  features_style_3: { kind: 'image', itemWrap: true, shortClass: 'item-short' },
  features_style_4: { kind: 'icon', itemWrap: false, shortClass: 'item-short' },
  features_style_5: { kind: 'image', itemWrap: false, shortClass: 'item-short' },
  features_style_6: { kind: 'image', itemWrap: true, shortClass: 'item-description' },
};

/** features_style_7.tpl: the items as a zigzag list. */
function ZigzagItem({ item, prefix }: { item: CmpItem; prefix: string }): ReactElement {
  const link = item.link;
  const url = firstAlias(item.image, ['i770', 'large', 'original']);
  const img = <img src={url} loading="lazy" alt={item.image?.alt ?? ''} className="exp_image-field" />;
  return (
    <div className="list-item">
      <div className="view-type view-type-zigzag vl9">
        {url !== '' && (
          <figure className="image">
            {link ? (
              <a href={link.href} tabIndex={-1} aria-hidden="true">
                {img}
              </a>
            ) : (
              img
            )}
          </figure>
        )}
        <div className="article-content">
          <header className="article-header">
            {item.highlightTitle !== '' && <span className="eyebrow-title">{item.highlightTitle}</span>}
            {link ? (
              <h3 className="title">
                <a href={link.href}>{item.title}</a>
              </h3>
            ) : (
              <h3 className="title">{item.title}</h3>
            )}
          </header>
          {item.descriptionHtml !== null && (
            <div className="short">
              <RichText html={item.descriptionHtml} />
            </div>
          )}
          {link && (
            <div className="actions">
              <LinkAction link={link} btnClass="btn btn-link" prefix={prefix} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Features({ cmp, view, block, prefix }: { cmp: ComponentData; view: string; block: BlockData; prefix: string }): ReactElement | null {
  const n = view.replace('features_style_', '');
  if (view === 'features_style_7') {
    return (
      <article className="view-component view-component-features features-style-7">
        <FeaturesHeader cmp={cmp} prefix={prefix} />
        <div className="list-zigzag">{cmp.items.map((it, i) => (it ? <ZigzagItem key={i} item={it} prefix={prefix} /> : null))}</div>
      </article>
    );
  }
  const grid = FEATURE_GRID[view];
  if (!grid) return null;
  // first_set($block.parameters['number_of_columns'], 3): set means present, even when empty
  const cols = 'number_of_columns' in block.parameters ? param(block.parameters, 'number_of_columns') : '3';
  return (
    <article className={`view-component view-component-features features-style-${n}`}>
      <FeaturesHeader cmp={cmp} prefix={prefix} />
      <div className={`features-grid features-grid-col-${cols}`}>
        {cmp.items.map((it, i) => (it ? <FeatureItem key={i} item={it} kind={grid.kind} itemWrap={grid.itemWrap} shortClass={grid.shortClass} prefix={prefix} /> : null))}
      </div>
    </article>
  );
}

/** _logo_grid.tpl: the logos relation, the SVG file or the original image, up to a limit (0: all). */
function LogoGrid({ cmp, limit }: { cmp: ComponentData; limit: number }): ReactElement {
  return (
    <div className="logo-grid">
      {cmp.logos
        .filter((_, i) => limit === 0 || i < limit)
        .map((l, i) =>
          l.svg ? (
            <div key={i} className="logo-grid-item">
              <img src={l.svg} alt={l.name} />
            </div>
          ) : l.image ? (
            <div key={i} className="logo-grid-item">
              <img src={l.image} alt={l.name} />
            </div>
          ) : null,
        )}
    </div>
  );
}

function Logos({ cmp, view, prefix }: { cmp: ComponentData; view: string; prefix: string }): ReactElement | null {
  if (view === 'logos_style_1') {
    return (
      <article className="view-component view-component-logos logos-style-1">
        <FeaturesHeader cmp={cmp} prefix={prefix} showActions={false} />
        <LogoGrid cmp={cmp} limit={0} />
      </article>
    );
  }
  if (view === 'logos_style_2') {
    return (
      <article className="view-component view-component-logos logos-style-2">
        <div className="article-wrapper">
          <FeaturesHeader cmp={cmp} prefix={prefix} />
          <LogoGrid cmp={cmp} limit={6} />
        </div>
      </article>
    );
  }
  return null;
}

/** quote_style_1.tpl: the items as slides of the quote swiper (Swiper, as media's SwiperBase sets it up). */
function Quote({ cmp }: { cmp: ComponentData }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let destroyed = false;
    let swiper: { destroy: (a?: boolean, b?: boolean) => void } | null = null;
    import('./component-behaviors.js')
      .then((m) => m.startQuoteSwiper(el))
      .then((s) => {
        if (destroyed) s?.destroy(true, true);
        else swiper = s;
      })
      .catch((e: unknown) => console.warn('react_media: quote swiper', e));
    return () => {
      destroyed = true;
      swiper?.destroy(true, true);
    };
  }, []);
  return (
    <article className="view-component view-component-quote quote-style-1">
      <div ref={ref} className="quote-swiper swiper" data-effect="slide" data-loop="true" data-autoplay="5000">
        <div className="swiper-wrapper">
          {cmp.items.map((it, i) => {
            if (!it) return null;
            const person = firstAlias(it.personImage, ['i160', 'original']);
            return (
              <div key={i} className="swiper-slide">
                <div className="container container-narrow">
                  <div className="quote-item">
                    <img className="quote-icon" src="/extension/sevenx_themes_media/design/media/images/quote.svg" alt="" />
                    <h3 className="item-title">
                      <span className="exp_string-field">{it.title}</span>
                    </h3>
                    {it.descriptionHtml !== null && (
                      <div className="item-short">
                        <RichText html={it.descriptionHtml} />
                      </div>
                    )}
                    <div className="quote-person">
                      {person !== '' && (
                        <div className="quote-person-image">
                          <img src={person} loading="lazy" alt="" className="exp_image-field" />
                        </div>
                      )}
                      <div className="quote-person-info">
                        {it.personName !== '' && <div className="quote-person-info-name">{it.personName}</div>}
                        {it.personDescription !== '' && <span className="exp_string-field">{it.personDescription}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="swiper-button-prev"></div>
        <div className="swiper-button-next"></div>
      </div>
    </article>
  );
}

/** A mandatory field's label: the name, the star for the eye, the words for a screen reader. */
function Required({ text }: { text: string }): ReactElement {
  return (
    <>
      {`${text} `}
      <span aria-hidden="true">*</span>
      <span className="sr-only">Mandatory field</span>
    </>
  );
}

/**
 * _lead_form.tpl: the embedded information-collection lead form. It sends itself as media's FormEmbed does
 * (utilities/form/submit): by fetch(), its container showing the answer, a normal post when the request shield asks
 * for its browser check, the result page when the kernel answers with one.
 */
function LeadForm({ objectId, privacyHref, prefix }: { objectId: number; privacyHref: string | null; prefix: string }): ReactElement {
  const name = `information_collection_${objectId}`;
  const container = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  function settle(html: string): void {
    setAnswer(html);
    setLoading(false);
    container.current?.scrollIntoView({ behavior: 'smooth' });
  }
  function onSubmit(e: FormEvent<HTMLDivElement>): void {
    const target = e.target;
    if (!(target instanceof HTMLFormElement) || !target.classList.contains('js-form-embed')) return;
    e.preventDefault();
    if (loading || !validateForm(target)) return;
    setLoading(true);
    fetch(target.action, { method: 'POST', body: new FormData(target) })
      .then(async (response) => {
        const text = response.ok ? await response.text() : null;
        const kind = embedAnswer(response.status, response.headers.get('X-RS'), response.ok, text);
        if (kind === 'challenge') {
          setLoading(false);
          HTMLFormElement.prototype.submit.call(target);
          return;
        }
        if (kind === 'failed') throw new Error('Something went wrong');
        if (kind === 'page') {
          window.location.assign(response.url);
          return;
        }
        settle((text ?? '').trim());
      })
      .catch((error: unknown) => {
        console.error(`Form type "embed" submit failed: ${String(error)}`);
        settle('<p>Something went wrong</p>');
      });
  }
  if (answer !== null) return <div ref={container} className="ngenhancedlink-field" dangerouslySetInnerHTML={{ __html: answer }} />;
  const id = (field: string) => `${name}_${field}_value`;
  const privacy = privacyHref !== null ? <a href={privacyHref}>Privacy Policy</a> : 'Privacy Policy';
  return (
    <div ref={container} className={loading ? 'ngenhancedlink-field loading' : 'ngenhancedlink-field'} onSubmit={onSubmit}>
      <form name={name} method="post" action={`${prefix}/info-collection/submit/${objectId}`} data-gtm-event-prefix="form-lead" className="embed-form js-form-embed" noValidate>
        <div className="form-wrapper">
          <div className="form-group sender-first-name">
            <label htmlFor={id('sender_first_name')} className="form-label required">
              <Required text="First name" />
            </label>
            <input className="form-control" type="text" id={id('sender_first_name')} name={`${name}[sender_first_name][value]`} required autoComplete="given-name" aria-invalid="false" aria-errormessage={`error-${id('sender_first_name')}`} />
            <span id={`error-${id('sender_first_name')}`} className="error-message">Enter a valid First name</span>
          </div>
          <div className="form-group sender-middle-name">
            <label htmlFor={id('sender_middle_name')} className="form-label">Middle name</label>
            <input className="form-control" type="text" id={id('sender_middle_name')} name={`${name}[sender_middle_name][value]`} tabIndex={-1} aria-invalid="false" aria-errormessage={`error-${id('sender_middle_name')}`} />
            <span id={`error-${id('sender_middle_name')}`} className="error-message">Enter a valid Middle name</span>
          </div>
          <div className="form-group sender-last-name">
            <label htmlFor={id('sender_last_name')} className="form-label required">
              <Required text="Last name" />
            </label>
            <input className="form-control" type="text" id={id('sender_last_name')} name={`${name}[sender_last_name][value]`} required autoComplete="family-name" aria-invalid="false" aria-errormessage={`error-${id('sender_last_name')}`} />
            <span id={`error-${id('sender_last_name')}`} className="error-message">Enter a valid Last name</span>
          </div>
          <div className="form-group sender-email">
            <label htmlFor={id('sender_email')} className="form-label required">
              <Required text="E-mail" />
            </label>
            <input className="form-control" type="email" id={id('sender_email')} name={`${name}[sender_email][value]`} required autoComplete="email" aria-invalid="false" aria-errormessage={`error-${id('sender_email')}`} />
            <span id={`error-${id('sender_email')}`} className="error-message">Enter a valid E-mail</span>
          </div>
          <div className="form-group sender-message">
            <label htmlFor={id('sender_message')} className="form-label">Message</label>
            <textarea className="form-control" id={id('sender_message')} name={`${name}[sender_message][value]`} rows={5}></textarea>
          </div>
          <div className="form-group form-check gdpr-consent">
            <input type="checkbox" className="form-check-input" id={id('gdpr_consent')} name={`${name}[gdpr_consent][value]`} required value="1" />
            <label className="form-label" htmlFor={id('gdpr_consent')} aria-invalid="false" aria-errormessage={`error-${id('gdpr_consent')}`}>
              <p>
                {'I have read '}
                {privacy}
                {' and agree to its terms.'}
              </p>
            </label>
            <span id={`error-${id('gdpr_consent')}`} className="error-message">GDPR Consent not checked</span>
          </div>
          <div className="form-group form-check newsletter-1-consent">
            <input type="checkbox" className="form-check-input" id={id('newsletter_1_consent')} name={`${name}[newsletter_1_consent][value]`} value="1" />
            <label className="form-label" htmlFor={id('newsletter_1_consent')} aria-invalid="false" aria-errormessage={`error-${id('newsletter_1_consent')}`}>
              <p>I consent to receiving marketing and promotional materials. I understand that I can unsubscribe at any time.</p>
            </label>
            <span id={`error-${id('newsletter_1_consent')}`} className="error-message">Newsletter 1 Consent not checked</span>
          </div>
          <input className="form-control" type="hidden" id={id('referer')} name={`${name}[referer][value]`} value="" />
          <div className="form-submit">
            <button type="submit" className="btn btn-primary">
              Send form
            </button>
          </div>
        </div>
        <input className="form-control" type="hidden" id={`${name}_content_id`} name={`${name}[content_id]`} value={objectId} />
        <input className="form-control" type="hidden" id={`${name}_content_type_id`} name={`${name}[content_type_id]`} value="118" />
        <input className="form-control" type="hidden" id={`${name}_discriminator`} name={`${name}[discriminator]`} value={objectId} />
      </form>
    </div>
  );
}

/** _lead_action.tpl: the embedded form, a modal trigger, or a plain action. */
function LeadAction({ cmp, prefix }: { cmp: ComponentData; prefix: string }): ReactElement | null {
  const link = cmp.link1;
  useModalBehaviours(link);
  if (!link) return null;
  if (link.formEmbed) {
    return (
      <div className="embedded-form">
        <LeadForm objectId={link.formObjectId} privacyHref={cmp.privacyHref} prefix={prefix} />
      </div>
    );
  }
  if (link.formModal) {
    return (
      <div className="actions">
        <div className="ngenhancedlink-field">
          <a href="#" className="btn btn-primary js-form-modal-trigger" data-url={`${prefix}/info-collection/view-modal/${link.formObjectId}/${link.formNodeId}`}>
            {link.text}
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="actions">
      <LinkAction link={link} btnClass="btn btn-primary" prefix={prefix} />
    </div>
  );
}

function Lead({ cmp, view, prefix }: { cmp: ComponentData; view: string; prefix: string }): ReactElement | null {
  if (view === 'lead_style_1') {
    return (
      <article className="view-component view-component-lead lead-style-1">
        <header className="article-header">
          <TitleH2 cmp={cmp} />
        </header>
        <div className="article-info">
          <AboutShort cmp={cmp} />
          <LeadAction cmp={cmp} prefix={prefix} />
        </div>
      </article>
    );
  }
  if (view === 'lead_style_2') {
    return (
      <article className="view-component view-component-lead lead-style-2">
        <div className="row">
          <div className="col-lg-5">
            <header className="article-header">
              <TitleH2 cmp={cmp} />
            </header>
            <div className="article-info">
              <AboutShort cmp={cmp} />
            </div>
          </div>
          <div className="col-lg-5 offset-lg-1 mt-5 mt-lg-0">
            <LeadAction cmp={cmp} prefix={prefix} />
          </div>
        </div>
      </article>
    );
  }
  return null;
}

/** exp_component_<type>.tpl: the block's view of its content object; nothing when the object is not found. */
export function ExpComponent({ block, ctx }: { block: BlockData; ctx: Ctx }): ReactElement | null {
  const cmp = block.component;
  if (!cmp) return null;
  return (
    <PrivacyHref.Provider value={cmp.privacyHref}>
      <ComponentView block={block} cmp={cmp} prefix={ctx.page.prefix} />
    </PrivacyHref.Provider>
  );
}

function ComponentView({ block, cmp, prefix }: { block: BlockData; cmp: ComponentData; prefix: string }): ReactElement | null {
  const view = block.viewType;
  switch (block.definition) {
    case 'exp_component_hero':
      return <Hero cmp={cmp} view={view} prefix={prefix} />;
    case 'exp_component_about':
      return <About cmp={cmp} view={view} prefix={prefix} />;
    case 'exp_component_features':
      return <Features cmp={cmp} view={view} block={block} prefix={prefix} />;
    case 'exp_component_logos':
      return <Logos cmp={cmp} view={view} prefix={prefix} />;
    case 'exp_component_quote':
      return view === 'quote_style_1' ? <Quote cmp={cmp} /> : null;
    case 'exp_component_lead':
      return <Lead cmp={cmp} view={view} prefix={prefix} />;
    default:
      return null;
  }
}
