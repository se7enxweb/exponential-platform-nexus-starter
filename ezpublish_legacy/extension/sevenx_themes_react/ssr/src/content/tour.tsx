/**
 * The showcase tour (node/view/full/showcase_s1_tour.tpl of media): the landing page whose object has the remote id
 * showcase-s1-tour. Its children (ng_shortcut, by priority) are the stops: title = headline, teaser_title = where it
 * is, teaser_intro = why it matters and the "try it" links, image = the screenshot. The speed card after the Velocity
 * stop is filled in the browser by media's own exp-showcase-tour.js, which the page loads as media does.
 */

import type { ReactElement } from 'react';

const SPEED_STOP = 'showcase-s1-stop-04';
const TOUR_SCRIPT = '/extension/sevenx_themes_media/design/media/javascript/exp-showcase-tour.js';
const DEFAULT_LEAD =
  '<p>A guided tour of Exponential 6 on this server: twelve stops, ten to fifteen minutes, real features and real speed. Every screenshot below is this installation, and every button opens the real thing.</p>';

export interface TourStop {
  remoteId: string;
  title: string;
  where: string;
  textHtml: string;
  shot: { src: string; width: number | null; height: number | null; large: string; largeWidth: number | null; original: string; originalWidth: number | null } | null;
}

export interface TourData {
  leadHtml: string | null;
  version: string;
  stops: TourStop[];
}

function Stop({ stop, no }: { stop: TourStop; no: number }): ReactElement {
  const s = stop.shot;
  return (
    <section className="exp-tour-stop" id={`stop-${no}`} aria-labelledby={`stop-${no}-title`}>
      {s ? (
        <figure className="exp-tour-shot">
          <a href={s.original} target="_blank" rel="noopener" title="Open the screenshot at full size">
            <img
              src={s.src}
              srcSet={`${s.src} ${s.width ?? ''}w, ${s.large} ${s.largeWidth ?? ''}w, ${s.original} ${s.originalWidth ?? ''}w`}
              sizes="(max-width: 991px) 100vw, 58vw"
              {...(s.width !== null ? { width: s.width } : {})}
              {...(s.height !== null ? { height: s.height } : {})}
              loading={no <= 2 ? 'eager' : 'lazy'}
              alt={`Screenshot: ${stop.title}`}
            />
          </a>
        </figure>
      ) : (
        <div className="exp-tour-shot is-empty" aria-hidden="true"></div>
      )}
      <div className="exp-tour-body">
        <span className="exp-tour-no" aria-hidden="true">
          {no}
        </span>
        <span className="exp-tour-where">{stop.where}</span>
        <h2 id={`stop-${no}-title`}>{stop.title}</h2>
        <div className="exp-tour-text" dangerouslySetInnerHTML={{ __html: stop.textHtml }} />
      </div>
    </section>
  );
}

function Speed({ prefix }: { prefix: string }): ReactElement {
  return (
    <section className="exp-tour-speed" id="exp-tour-speed" aria-labelledby="exp-tour-speed-title">
      <h2 id="exp-tour-speed-title">The same pages, Apache and Velocity</h2>
      <p>
        The same pages of this site, measured on this server through Apache with PHP-FPM and through Exponential Velocity: the median time until the page arrives, once from the cache and once
        rendered.
      </p>
      {/* filled by exp-showcase-tour.js in the browser, before or after hydration */}
      <div className="exp-tour-speed-out" aria-live="polite" data-exp-speed-url={`${prefix}/showcase/speed`} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '<p>Loading the last measurement...</p>' }} />
      <small>Measured from the server itself on demand of an administrator, never by your visit. Both servers run the same installation, the same database and the same caches.</small>
    </section>
  );
}

export function Tour({ tour, prefix }: { tour: TourData; prefix: string }): ReactElement {
  const count = tour.stops.length;
  return (
    <div className="view-type view-type-full exp-tour">
      <header className="exp-tour-hero">
        <div className="container">
          <p className="exp-tour-eyebrow">Exponential, live</p>
          <h1>See Exponential at its best, live on this server</h1>
          <div className="exp-tour-lead" dangerouslySetInnerHTML={{ __html: tour.leadHtml ?? DEFAULT_LEAD }} />
          <ul className="exp-tour-facts">
            <li>
              <strong>{count}</strong> stops
            </li>
            <li>
              <strong>10 to 15</strong> minutes
            </li>
            <li>
              Exponential <strong>{tour.version}</strong>
            </li>
            <li>
              PHP <strong>8.0 to 8.5</strong>
            </li>
            <li>No mock-ups</li>
          </ul>
          <div className="exp-tour-actions">
            {count > 0 && (
              <a className="exp-tour-btn is-primary" href="#stop-1">
                Start the tour
              </a>
            )}
            <a className="exp-tour-btn" href="#exp-tour-speed">
              Compare the speed
            </a>
            <a className="exp-tour-btn" href="/admin/content/dashboard">
              Open the admin
            </a>
          </div>
        </div>
      </header>
      {count > 0 && (
        <nav className="exp-tour-index" aria-label="Stops of the tour">
          <div className="container">
            <ol>
              {tour.stops.map((s, i) => (
                <li key={s.remoteId || i}>
                  <a href={`#stop-${i + 1}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}
      <div className="container exp-tour-stops">
        {tour.stops.flatMap((s, i) => {
          const parts = [<Stop key={`s${i}`} stop={s} no={i + 1} />];
          if (s.remoteId === SPEED_STOP) parts.push(<Speed key="speed" prefix={prefix} />);
          return parts;
        })}
      </div>
      <footer className="exp-tour-end">
        <div className="container">
          <h2>That was Exponential 6</h2>
          <p>Everything on this tour is the shipped product on an ordinary server: open source, installed in one command, and documented.</p>
          <div className="exp-tour-actions">
            <a className="exp-tour-btn is-primary" href="https://github.com/se7enxweb/exponential" rel="noopener">
              Exponential on GitHub
            </a>
            <a className="exp-tour-btn" href="https://latest.demo.exponential.earth/" rel="noopener">
              A fresh demo, rebuilt every two hours
            </a>
            <a className="exp-tour-btn" href="#stop-1">
              Back to the start
            </a>
          </div>
        </div>
      </footer>
      <script src={TOUR_SCRIPT} defer></script>
    </div>
  );
}
