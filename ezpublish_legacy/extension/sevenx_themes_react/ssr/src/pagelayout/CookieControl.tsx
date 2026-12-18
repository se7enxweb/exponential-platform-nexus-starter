/** pagelayout/cookie_control.tpl of media, with the behavior of its exp-cookie-consent.js (same cookie, same values). */

import { useEffect, useState, type ReactElement } from 'react';

const COOKIE = 'ng-cc-consent';
const VERSION = '1';
const MAX_AGE = 60 * 60 * 24 * 182;

function storedChoice(): string | null {
  for (const part of (document.cookie || '').split(';')) {
    const p = part.replace(/^\s+/, '');
    if (p.startsWith(`${COOKIE}=`)) {
      const m = /^v([0-9A-Za-z_-]+)\.([a-z0-9_+-]+)$/.exec(p.slice(COOKIE.length + 1));
      return m && m[1] === VERSION ? (m[2] ?? null) : null;
    }
  }
  return null;
}

function write(categories: string[]): void {
  const value = `v${VERSION}.${categories.length ? [...categories].sort().join('+') : 'rejected'}`;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE}=${value}; Path=/; SameSite=Lax; Max-Age=${MAX_AGE}; Expires=${new Date(Date.now() + MAX_AGE * 1000).toUTCString()}${secure}`;
}

export function CookieControl({ policyHref }: { policyHref: string }): ReactElement {
  // Hidden on the server and without JavaScript, as media's banner is: nothing is stored without a script.
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  // is-open is what slides the banner in (exp-cookie-consent.css); media's script adds it a frame after unhiding
  const [shown, setShown] = useState(false);
  // media's script, once it runs: the YouTube row is shown (exp-youtube-consent.js registers its handler on every
  // page), and every "Cookie settings" link names the banner it opens (aria-controls)
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (storedChoice() === null || window.location.hash === '#cookie-settings') setOpen(true);
    setReady(true);
    document.querySelectorAll('.js-open-ng-cc').forEach((a) => a.setAttribute('aria-controls', 'exp-cc'));
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('exp-cc-open', open);
    if (!open) {
      setShown(false);
      return;
    }
    const frame = window.requestAnimationFrame(() => setShown(true));
    try {
      document.getElementById('exp-cc')?.focus({ preventScroll: true });
    } catch {
      /* older browsers */
    }
    return () => window.cancelAnimationFrame(frame);
  }, [open]);
  const choose = (categories: string[]) => {
    write(categories);
    setOpen(false);
  };
  return (
    <>
      <script type="application/json" id="exp-cc-config" dangerouslySetInnerHTML={{ __html: '{"version":"1"}' }} />
      <section id="exp-cc" className={['exp-cc', open && storedChoice() !== null ? 'has-choice' : '', shown ? 'is-open' : ''].filter(Boolean).join(' ')} role="dialog" aria-modal="false" tabIndex={-1} aria-labelledby="exp-cc-title" aria-describedby="exp-cc-text" hidden={!open}>
        <div className="exp-cc-inner">
          <div className="exp-cc-head">
            <h2 id="exp-cc-title" className="exp-cc-title">Cookies on this website</h2>
            <button type="button" className="exp-cc-close" data-exp-cc-action="close" aria-label="Close without changes" onClick={() => setOpen(false)}>
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="exp-cc-body">
            <p id="exp-cc-text" className="exp-cc-text">
              This website stores only what it needs to work: a session cookie when you sign in, and copies of the pages you visit, kept in your browser so they open faster. YouTube videos load only when you press play. &quot;Accept all&quot; lets them load as soon as a page opens; YouTube (Google) may then store data in your browser. Your choice is kept in a cookie for 6 months. Details are in our <a href={policyHref.replace(/#.*$/, '')}>Cookie Policy</a>.
            </p>
            <div className="exp-cc-actions">
              <button type="button" className="btn btn-primary exp-cc-btn" data-exp-cc-action="reject" onClick={() => choose([])}>Reject all</button>
              <button type="button" className="btn btn-primary exp-cc-btn" data-exp-cc-action="accept" onClick={() => choose(['youtube'])}>Accept all</button>
              <button type="button" className="btn btn-outline-primary exp-cc-btn exp-cc-btn-settings" data-exp-cc-action="settings" aria-expanded={settings} aria-controls="exp-cc-panel" onClick={() => setSettings(!settings)}>Settings</button>
            </div>
          </div>
          <div id="exp-cc-panel" className="exp-cc-panel" hidden={!settings}>
            <ul className="exp-cc-categories">
              <li className="exp-cc-category">
                <div className="exp-cc-category-head">
                  <input type="checkbox" id="exp-cc-cat-necessary" defaultChecked disabled aria-describedby="exp-cc-cat-necessary-text" />
                  <label htmlFor="exp-cc-cat-necessary">Strictly necessary</label>
                  <span className="exp-cc-always">Always on</span>
                </div>
                <p id="exp-cc-cat-necessary-text">The session cookie for signing in and for forms, the cookie that keeps this choice, and the copies of pages you visited that let them open faster. They stay on because the website needs them; you can delete them in your browser settings at any time.</p>
              </li>
              <li className="exp-cc-category" data-exp-cc-category="youtube" hidden={!ready}>
                <div className="exp-cc-category-head">
                  <input type="checkbox" id="exp-cc-cat-youtube" aria-describedby="exp-cc-cat-youtube-text" />
                  <label htmlFor="exp-cc-cat-youtube">Embedded videos (YouTube)</label>
                </div>
                <p id="exp-cc-cat-youtube-text">Load YouTube videos as soon as a page opens, from www.youtube-nocookie.com. YouTube (Google) may then store data in your browser. When this is off, each video shows a picture and loads only when you press its play button. This is the same as &quot;Always allow YouTube videos on this site&quot; under a video.</p>
              </li>
            </ul>
            <div className="exp-cc-panel-actions">
              <button type="button" className="btn btn-outline-primary exp-cc-btn" data-exp-cc-action="save" hidden>Save my choice</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
