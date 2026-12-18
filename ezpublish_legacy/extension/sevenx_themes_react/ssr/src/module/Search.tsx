/**
 * content/search.tpl of media: the kernel's content/front_search_page.tpl with media's search view of each result
 * (content/views/search.tpl, content/views/search/ng_video.tpl). The forms post to the kernel's content/search with
 * the same fields; it answers with a 303 to the view parameters, which this page draws again.
 */

import type { ReactElement } from 'react';
import { aliasHref, htmlAttr, viewParameter } from '../lib.js';
import type { PageData, SearchData, SearchHit } from '../types.js';
import { Navigator } from './Navigator.js';

const SORT_NAMES: Record<string, string> = {
  relevance: 'Relevance',
  name_asc: 'Name A–Z',
  name_desc: 'Name Z–A',
  modified_desc: 'Modified, newest first',
  modified_asc: 'Modified, oldest first',
  published_desc: 'Published, newest first',
  published_asc: 'Published, oldest first',
};

const CHIP_NAMES: Record<string, string> = { class: 'Content type', subtree: 'Location', section: 'Section', language: 'Language' };

const SUGGEST_CSS = '/design/standard/stylesheets/front_search.css';

/** parts/front_search_suggest.tpl: the type-ahead box the kernel's script fills. */
function Suggest({ id, prefix }: { id: string; prefix: string }): ReactElement {
  return (
    <>
      <link rel="stylesheet" href={SUGGEST_CSS} />
      <div
        className="exps-suggest"
        id={id}
        hidden
        data-suggest-box=""
        data-suggest-prefix="exps-suggest"
        data-suggest-url={aliasHref(prefix, 'content/sitesuggest')}
        data-suggest-min="3"
        data-text-all="View all results"
        data-text-count="%count results"
        data-text-count-one="One result"
        data-text-found="%count suggestions"
        data-text-none="No suggestions"
        data-text-failed="The suggestions could not be loaded."
      >
        <ul className="exps-suggest-list" id={`${id}-list`} role="listbox" aria-label="Suggestions"></ul>
      </div>
      <p className="exps-suggest-status exps-sr-only" id={`${id}-status`} role="status" aria-live="polite"></p>
      <script src="/design/standard/javascript/page/search_suggest.js" defer></script>
    </>
  );
}

/** content/views/search.tpl and search/ng_video.tpl. */
function Result({ hit }: { hit: SearchHit }): ReactElement {
  const linkTitle = `Read more about ${hit.name}`;
  const video = hit.classIdentifier === 'ng_video';
  const Title = video ? 'h3' : 'h2';
  return (
    <article className={`view-type view-type-search ${hit.classIdentifier.replace(/_/g, '-')} vl7`}>
      <div className="article-content">
        <div className="article-content-text">
          <header className="article-header">
            <Title className="title">
              <a href={hit.href} title={linkTitle}>
                {hit.name}
              </a>
            </Title>
            <div className="info">
              {hit.date && <time dateTime={hit.date.iso}>{hit.date.text}</time>}
              <span className="type">{hit.className}</span>
            </div>
          </header>
          {hit.shortText !== '' && <div className="short" dangerouslySetInnerHTML={{ __html: hit.shortText }} />}
        </div>
        {video ? (
          <figure className="image">
            {/* written as markup, not an <img> element: React would add a preload link to the head for an eager image */}
            <a href={hit.href} className="ratio ratio-16x9" title={linkTitle} dangerouslySetInnerHTML={{ __html: `<img src="${htmlAttr(hit.image?.src ?? '')}" alt="${htmlAttr(hit.name)}" />` }} />
            <i className="icon-play article-icon" aria-hidden="true"></i>
          </figure>
        ) : (
          hit.image && (
            <figure className="image">
              <a href={hit.href} className="ratio ratio-16x9" title={linkTitle}>
                <img src={hit.image.src} loading="lazy" alt={hit.image.alt} className="exp_image-field" />
              </a>
            </figure>
          )
        )}
      </div>
    </article>
  );
}

function Results({ s, prefix }: { s: SearchData; prefix: string }): ReactElement {
  const searchUri = aliasHref(prefix, 'content/search');
  const hasText = s.text.trim() !== '';
  if (s.failed) {
    return (
      <p className="exps-notice exps-notice-bad" role="alert">
        The search could not be run. Try fewer or simpler words, or search again later.
      </p>
    );
  }
  if (!s.requested) return <p className="exps-search-empty">Type the words to search for.</p>;
  if (s.total === 0) {
    return (
      <div className="exps-search-empty">
        <p>
          <strong>{hasText ? `No results were found for “${s.text}”.` : 'No results were found.'}</strong>
        </p>
        <p>Search tips</p>
        <ul>
          <li>Check spelling of keywords.</li>
          <li>Try more general keywords.</li>
          {s.chips.length > 0 && <li>Remove a filter above.</li>}
        </ul>
      </div>
    );
  }
  if (s.hits.length === 0) {
    return (
      <p className="exps-notice" role="status">
        There are no matches on this page. <a href={`${searchUri}${s.query}`}>Go to the first page</a>
      </p>
    );
  }
  return (
    <>
      <ol className="exps-plain exps-search-results">
        {s.hits.map((hit) => (
          <li key={hit.nodeId} className="exps-search-result">
            <Result hit={hit} />
          </li>
        ))}
      </ol>
      <nav className="exps-search-pager" aria-label="Pages">
        <Navigator pageUri={searchUri} suffix={s.query} itemCount={s.total} itemLimit={s.limit} offset={s.offset} />
      </nav>
    </>
  );
}

export function Search({ page }: { page: PageData }): ReactElement | null {
  const s = page.module?.search;
  if (!s) return null;
  const searchUri = aliasHref(page.prefix, 'content/search');
  const hasText = s.text.trim() !== '';
  const heading = !s.requested ? 'Search' : hasText ? `Results for “${s.text}” (${s.total})` : `Results (${s.total})`;
  return (
    <div className="full-search-results exp-site-search">
      <div className="container">
        <link rel="stylesheet" href={SUGGEST_CSS} />
        <div className="exps-search" id="search-page">
          <h1 className="exps-search-title">Search</h1>
          <form className="exps-search-form" id="search-form" action={searchUri} method="post" role="search" aria-label="Search">
            <div className="exps-search-row">
              <label className="exps-sr-only" htmlFor="Search">
                Search for
              </label>
              <input className="exps-search-input" type="search" name="SearchText" id="Search" defaultValue={s.text} maxLength={1024} />
              <button type="submit" className="exps-btn exps-btn-primary" name="SearchButton">
                Search
              </button>
              <Suggest id="search-page-suggest" prefix={page.prefix} />
            </div>
            <div className="exps-search-columns">
              <details className="exps-search-filters" open>
                <summary>Filters</summary>
                <fieldset className="exps-search-filter">
                  <legend>Content type</legend>
                  <ul className="exps-plain">
                    {s.classGroups.flatMap((g) =>
                      g.classes.map((c) => (
                        <li key={`${g.id}-${c.id}`}>
                          <label className="exps-check">
                            <input type="checkbox" name="ClassID[]" value={c.id} defaultChecked={c.selected} /> <span>{c.name}</span>
                            {c.count !== null && (
                              <>
                                {' '}
                                <span className="exps-count">({c.count})</span>
                              </>
                            )}
                          </label>
                        </li>
                      )),
                    )}
                  </ul>
                </fieldset>
                <div className="exps-search-filter">
                  <label htmlFor="search-sort">Sort by</label>
                  <select id="search-sort" name="SortBy" defaultValue={s.sort}>
                    {s.sorts.map((sort) => (
                      <option key={sort} value={sort}>
                        {SORT_NAMES[sort] ?? sort}
                      </option>
                    ))}
                  </select>
                </div>
                {s.subtrees.map((id) => (
                  <input key={id} type="hidden" name="SubTreeArray[]" value={id} />
                ))}
                <div className="exps-actions">
                  <button type="submit" className="exps-btn exps-btn-primary">
                    Apply
                  </button>
                  {s.hasFilters && (
                    <a className="exps-btn" href={`${searchUri}${hasText ? `/(text)/${viewParameter(s.text)}` : ''}`}>
                      Reset
                    </a>
                  )}
                </div>
              </details>
              <section className="exps-search-main" aria-labelledby="search-results-title">
                {s.textShortened && (
                  <p className="exps-notice" role="status">
                    The search text was too long and was shortened.
                  </p>
                )}
                <h2 className="exps-search-count" id="search-results-title">
                  {heading}
                </h2>
                {s.chips.length > 0 && (
                  <ul className="exps-plain exps-search-chips" aria-label="Active filters">
                    {s.chips.map((chip) => (
                      <li key={`${chip.type}${chip.query}${chip.label}`}>
                        <a className="exps-chip" href={`${searchUri}${chip.query}`} title="Remove this filter">
                          <span>
                            {`${CHIP_NAMES[chip.type] ?? 'Filters'}: `}<bdi>{chip.label}</bdi>
                          </span>{' '}
                          <span aria-hidden="true">×</span>
                          <span className="exps-sr-only">Remove this filter</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {s.spellcheck && (
                  <p className="exps-notice">
                    Did you mean: <a href={`${searchUri}${s.spellcheck.query}`}>{s.spellcheck.label}</a>
                  </p>
                )}
                <Results s={s} prefix={page.prefix} />
              </section>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
