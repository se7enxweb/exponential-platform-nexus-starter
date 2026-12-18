/**
 * What media's script (index-noncritical.js) does with the component blocks, for the browser only, loaded when a
 * page has them: the quote swiper (SwiperBase with the quote options), the video modal (VideoModal,
 * utilities/video-modal/templates.js, utilities/bootstrap-modal-dynamic) and the form modal (FormModal,
 * utilities/form/submit.js). The same libraries as media's: Swiper 11.2 and Bootstrap 5.2's Modal (only the modal:
 * no data API of other Bootstrap plugins is switched on).
 */

import Modal from 'bootstrap/js/src/modal.js';
import { embedAnswer } from '../lib.js';
import { FORM_MODAL_REQUEST, uploadVideoTemplate, validateForm } from './component-lib.js';

interface VideoOptions {
  videoTitle: string;
  type: string;
  fileLink: string | null;
  mimeType: string | null;
  identifier: string;
  poster: string | null;
  autoplay: boolean;
  thumbnail?: string;
  id?: string;
  width?: string;
  controls?: string;
  preload?: string;
  class?: string;
}

/** SwiperBase on .quote-swiper with media's options for it. */
export async function startQuoteSwiper(el: HTMLElement): Promise<{ destroy: (a?: boolean, b?: boolean) => void }> {
  const { default: Swiper } = await import('swiper/bundle');
  const { loop, autoplay, effect, slidesPerView, slidesPerGroup } = el.dataset;
  return new Swiper(el, {
    navigation: { nextEl: el.querySelector<HTMLElement>('.swiper-button-next'), prevEl: el.querySelector<HTMLElement>('.swiper-button-prev') },
    pagination: { el: el.querySelector<HTMLElement>('.swiper-pagination'), clickable: true, type: 'fraction' },
    // media's SwiperBase passes the data attributes as they are (the string "true", "slide")
    loop: loop as unknown as boolean,
    effect: effect as 'slide',
    autoplay: autoplay ? { delay: Number(autoplay) * 1000 } : false,
    slidesPerView: slidesPerView ? parseInt(slidesPerView, 10) : 1,
    slidesPerGroup: slidesPerGroup ? parseInt(slidesPerGroup, 10) : parseInt(slidesPerView ?? '', 10) || 1,
    on: {
      lazyImageReady(this: { updateAutoHeight: () => void }) {
        this.updateAutoHeight();
      },
    } as Record<string, unknown>,
    // the quote swiper's own options
    preloadImages: false,
    watchSlidesVisibility: true,
    lazy: { loadPrevNext: true, loadPrevNextAmount: 1, loadOnTransitionStart: true },
    keyboard: { enabled: true },
  } as unknown as ConstructorParameters<typeof Swiper>[1]);
}

const modalTemplate = (modalCssClasses: string, dialogCssClasses: string, modalId = 'bootstrap-modal-placeholder', transition = 'fade') =>
  `<div id="${modalId}" class="modal ${transition} ${modalCssClasses}" tabindex="-1" role="dialog" aria-hidden="true" data-backdrop="static">\n    <div class="modal-dialog ${dialogCssClasses}" role="document">\n      <div class="modal-content">\n          <div class="modal-header">\n            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>\n          </div>\n          <div class="modal-body"></div>\n      </div>\n    </div>\n</div>`;

/** utilities/bootstrap-modal-dynamic: a modal around the content, removed again when it is closed. */
function openDynamicModal(content: string, modalCssClasses: string, dialogCssClasses: string, modalId: string, transition: string): void {
  const tempModal = document.createElement('tempModal');
  tempModal.innerHTML = modalTemplate(modalCssClasses, dialogCssClasses, modalId, transition);
  const modalElement = tempModal.firstChild as HTMLElement;
  const modal = new Modal(modalElement);
  const tempContent = document.createElement('tempContent');
  tempContent.innerHTML = content.trim();
  const contentElement = tempContent.firstChild;
  if (contentElement) modalElement.querySelector('.modal-body')?.appendChild(contentElement);
  modalElement.addEventListener('hidden.bs.modal', () => {
    modal.dispose();
    modalElement.remove();
  });
  document.body.appendChild(modalElement);
  modal.show();
}

const videoSourceTemplate = (o: VideoOptions) => `<source src="${o.fileLink}" type="${o.mimeType}" />`;
const iframeEmbedTemplate = (videoTitle: string, src: string, srcParameters: string, autoplayAttribute: string, type: string) =>
  `<div class="video-${type} iframe-video ratio ratio-16x9">\n      <iframe frameborder="0" src="${src}?${srcParameters}" title="${videoTitle}" ${autoplayAttribute} allowfullscreen></iframe>\n  </div>`;

const VIDEO_MODAL_STYLE =
  '.modal.video-modal .modal-content {\n    background-color: #000;\n  }\n  .modal.video-modal .modal-content .modal-header {\n    border: 0;\n    justify-content: center;\n  }\n  .modal.video-modal .modal-content .modal-header .btn-close {\n    margin: 0;\n    filter: brightness(0) saturate(100%) invert(100%) sepia(19%) saturate(0%) hue-rotate(206deg) brightness(103%) contrast(101%);\n  }\n  .modal.video-modal .modal-content .modal-body {\n    order: -1;\n    padding: 0;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n  }\n  .modal.video-modal .modal-content .modal-body .iframe-video {\n    max-height: 100%;\n  }\n  .modal.video-modal .modal-content .modal-body .video-js {\n    max-height: 100%;\n  }\n  .modal.video-modal .modal-content .modal-body .video-js .vjs-big-play-button {\n    left: 50%;\n    top: 50%;\n    transform: translate(-50%, -50%);\n    border: 0;\n    font-size: 5rem;\n    height: 2em;\n    width: 2em;\n    line-height: 2em;\n    border-radius: 50%;\n    filter: brightness(75%);\n  }';

const EXTERNAL_ASSETS = [
  { url: 'https://vjs.zencdn.net/7.20.3/video-js.min.css', type: 'text/css' },
  { url: 'https://vjs.zencdn.net/7.20.3/video.min.js', type: 'text/javascript' },
];

function loadResource(asset: { url: string; type: string }, data: string): void {
  const ref = document.createElement(asset.type === 'text/javascript' ? 'script' : 'style');
  ref.innerHTML = data;
  ref.setAttribute('data-id', `video-${asset.url}`);
  ref.setAttribute('type', asset.type);
  document.body.appendChild(ref);
}

/** media's YouTube consent script (exp-youtube-consent.js) draws a YouTube video in the modal: loaded once. */
let youtubeConsent: Promise<void> | null = null;
const YT_CONSENT_SCRIPT = '/extension/sevenx_themes_media/design/media/javascript/exp-youtube-consent.js';

declare global {
  interface Window {
    ExpYouTubeConsent?: { modalMarkup: (id: string, title: string, thumbnail?: string) => string };
  }
}

function loadYouTubeConsent(privacyHref: string | null): Promise<void> {
  if (window.ExpYouTubeConsent) return Promise.resolve();
  youtubeConsent ??= new Promise<void>((resolve) => {
    // the words and the privacy page media's pagelayout gives the script (pagelayout/head/script.tpl)
    if (!document.getElementById('exp-yt-config')) {
      const conf = document.createElement('script');
      conf.type = 'application/json';
      conf.id = 'exp-yt-config';
      conf.textContent = JSON.stringify({
        notice: 'Playing this video loads it from YouTube (Google). See our %privacy_link.',
        privacyLabel: 'Privacy policy',
        privacyUrl: privacyHref ?? '',
        play: 'Play video',
        playTitle: 'Play video: %title',
        always: 'Always allow YouTube videos on this site',
        stop: 'Stop loading YouTube automatically',
        frameTitle: 'YouTube video',
        placeholder: '/extension/sevenx_themes_media/design/media/images/video-placeholder.svg',
      });
      document.body.appendChild(conf);
    }
    const s = document.createElement('script');
    s.src = YT_CONSENT_SCRIPT;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.body.appendChild(s);
  });
  return youtubeConsent;
}

/** VideoModal: the trigger's options into the template of its type, in a full-screen modal. */
async function openVideoModal(trigger: HTMLElement): Promise<void> {
  const o = JSON.parse(trigger.getAttribute('data-video-options') ?? '{}') as VideoOptions;
  if (document.querySelector('[data-id="video-local-modal-style"]') === null) loadResource({ url: 'local-modal-style', type: 'text/css' }, VIDEO_MODAL_STYLE);
  if (o.type === 'upload') {
    for (const asset of EXTERNAL_ASSETS) {
      if (document.querySelector(`[data-id="video-${asset.url}"]`) !== null) continue;
      fetch(asset.url)
        .then((r) => {
          if (!r.ok) throw new Error();
          return r.text();
        })
        .then((data) => loadResource(asset, data))
        .catch((error: unknown) => console.error(`Failed to load resources: ${String(error)}`));
    }
  }
  o.id = `video-js-${o.type}`;
  o.width = '100%';
  o.controls = 'controls';
  o.preload = 'auto';
  o.class = 'vjs-fill';
  let autoplayAttribute = '';
  if (o.autoplay === true) {
    autoplayAttribute = 'autoplay';
    if (o.type !== 'upload') autoplayAttribute += ' allow="autoplay"';
  }
  let content: string;
  if (o.type === 'upload') content = uploadVideoTemplate({ id: o.id ?? '', class: o.class ?? '', controls: o.controls ?? '', preload: o.preload ?? '', width: o.width ?? '', poster: o.poster }, videoSourceTemplate(o), autoplayAttribute);
  else if (o.type === 'youtube') {
    await loadYouTubeConsent(pagePrivacyHref);
    content = window.ExpYouTubeConsent
      ? window.ExpYouTubeConsent.modalMarkup(o.identifier, o.videoTitle, o.thumbnail)
      : iframeEmbedTemplate(o.videoTitle, `https://www.youtube-nocookie.com/embed/${o.identifier}`, 'autoplay=1', autoplayAttribute, o.type);
  } else if (o.type === 'vimeo') content = iframeEmbedTemplate(o.videoTitle, `https://player.vimeo.com/video/${o.identifier}`, 'autoplay=1', autoplayAttribute, o.type);
  else if (o.type === 'dailymotion') content = iframeEmbedTemplate(o.videoTitle, `https://www.dailymotion.com/embed/video/${o.identifier}`, 'autoplay=1', autoplayAttribute, o.type);
  else {
    // media looks up `${type}VideoTemplate` and fails on a type it has no template for
    console.error(`TypeError: no video template for type "${o.type}"`);
    return;
  }
  openDynamicModal(content, 'video-modal', 'modal-dialog-centered modal-fullscreen', 'video-js-modal', 'fade');
}

/** utilities/form/submit.js for a form in the modal (FormModal). */
function submitModalForm(form: HTMLFormElement): void {
  const container = form.parentElement;
  if (!container || container.classList.contains('loading')) return;
  container.classList.add('loading');
  fetch(form.action, { method: 'POST', body: new FormData(form) })
    .then(async (response) => {
      const text = response.ok ? await response.text() : null;
      const kind = embedAnswer(response.status, response.headers.get('X-RS'), response.ok, text);
      if (kind === 'challenge') {
        container.classList.remove('loading');
        HTMLFormElement.prototype.submit.call(form);
        return;
      }
      if (kind === 'failed') throw new Error('Something went wrong');
      if (kind === 'page') {
        window.location.assign(response.url);
        return;
      }
      container.innerHTML = (text ?? '').trim();
      container.classList.remove('loading');
      container.scrollIntoView({ behavior: 'smooth' });
    })
    .catch((error: unknown) => {
      container.innerHTML = '<p>Something went wrong</p>';
      console.error(`Form type "modal" submit failed: ${String(error)}`);
      container.classList.remove('loading');
      container.scrollIntoView({ behavior: 'smooth' });
    });
}

/** FormModal: the form page of the trigger's data-url in a modal. */
function openFormModal(trigger: HTMLElement): void {
  const url = trigger.dataset['url'] ?? '';
  fetch(url, FORM_MODAL_REQUEST)
    .then((response) => {
      if (!response.ok) throw new Error();
      return response.text();
    })
    .then((text) => {
      const template = document.createElement('template');
      template.innerHTML = text.trim();
      const modalElement = template.content.firstElementChild as HTMLElement | null;
      if (!modalElement) throw new Error('no modal in the answer');
      const modal = new Modal(modalElement);
      const form = modalElement.querySelector('form');
      modalElement.addEventListener('hidden.bs.modal', () => {
        modal.dispose();
        modalElement.remove();
      });
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateForm(form)) submitModalForm(form);
      });
      document.body.appendChild(template.content);
      modal.show();
    })
    .catch((error: unknown) => console.error(`Failed to open modal form: ${String(error)}`));
}

let installed = false;
/** site_url() of the privacy policy page, for the YouTube consent script's notice */
let pagePrivacyHref: string | null = null;

/** The click handlers of media's VideoModal and FormModal, once per page. */
export function installComponentBehaviours(privacyHref: string | null = null): void {
  if (privacyHref !== null) pagePrivacyHref = privacyHref;
  if (installed) return;
  installed = true;
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const video = target?.closest<HTMLElement>('.js-modal-video-trigger');
    if (video) {
      event.preventDefault();
      void openVideoModal(video);
      return;
    }
    const form = target?.closest<HTMLElement>('.js-form-modal-trigger');
    if (form) {
      event.preventDefault();
      openFormModal(form);
    }
  });
}
