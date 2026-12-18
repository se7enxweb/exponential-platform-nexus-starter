/**
 * pagelayout/header.tpl of media: logo, main menu, color mode, search and user menu (anonymous).
 *
 * The same DOM and the same behavior as media, whose header is driven by the design's header script
 * (index-noncritical.js) and javascript/exp-header-menu.js, which react_media does not load:
 * - the main menu and the search open through the classes mainnav-active and searchbox-active on <html>, which the
 *   media stylesheets read; the buttons' aria-expanded follows them;
 * - one header menu at a time; opening the menu keeps the scroll position and closing it goes back there;
 * - Escape closes the open one (user menu, then search, then main menu) and gives the focus back to its button;
 * - a click outside the user menu closes it; a click outside the header, or on the open main menu's empty space,
 *   closes the main menu;
 * - the color mode button is wired by media's javascript/exp-color-mode.js (loaded in <head>); without it the
 *   button does the same here.
 */

import { useCallback, useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { aliasHref, htmlAttr } from '../lib.js';
import type { MenuItem, PageData } from '../types.js';

const LOGO = '/extension/sevenx_themes_media/design/media/images/site-logo.svg';

export function SiteLogo({ page }: { page: PageData }): ReactElement {
  // A module's page or a node's view (sitemap, tag cloud): the image as markup, not an <img> element, for which React
  // would put a preload link at the top of the head. (The server also takes React's image preloads out of every head,
  // lib.ts stripImagePreloads(): media's head has none.)
  if (page.module) {
    return <a className="site-logo" href={aliasHref(page.prefix, '')} title={page.siteName} dangerouslySetInnerHTML={{ __html: `<img src="${LOGO}" alt="${htmlAttr(page.siteName)}" />` }} />;
  }
  return (
    <a className="site-logo" href={aliasHref(page.prefix, '')} title={page.siteName}>
      <img src={LOGO} alt={page.siteName} />
    </a>
  );
}

function menuClass(index: number, last: number, item: MenuItem): string | undefined {
  const c = [index === 0 ? 'firstli' : '', index === last ? 'lastli' : '', item.active ? 'active' : ''].filter(Boolean).join(' ');
  return c === '' ? undefined : c;
}

export function MainMenu({ items }: { items: MenuItem[] }): ReactElement {
  const last = items.length - 1;
  return (
    <nav className="main-navigation" id="mainNavigation" role="navigation">
      {items.length > 0 && (
        <ul className="nav navbar-nav">
          {items.map((item, i) => (
            <li key={item.id} id={`menu-item-main_menu-location-id-${item.id}`} className={menuClass(i, last, item)} data-location-id={item.id}>
              <a href={item.href}>{item.name}</a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}

type Mode = 'light' | 'dark' | 'darker' | 'system';
const MODES: Mode[] = ['light', 'dark', 'darker', 'system'];
const MODE_LABEL: Record<Mode, string> = { light: 'Color mode: Light', dark: 'Color mode: Dark', darker: 'Color mode: Darker', system: 'Color mode: Follow system' };

const NAV_OPEN = 'mainnav-active';
const SEARCH_OPEN = 'searchbox-active';

type Panel = 'nav' | 'search' | 'user' | null;

/** What media's exp-color-mode.js does on a press, for a page where that script is missing. */
function stepColorMode(button: HTMLButtonElement): void {
  if (button.getAttribute('data-wired')) return; // exp-color-mode.js handles the press
  const root = document.documentElement;
  const current = root.getAttribute('data-exp-theme-choice') as Mode | null;
  const value = MODES[(MODES.indexOf(current ?? 'system') + 1) % MODES.length] ?? 'system';
  try {
    window.localStorage.setItem('exp-media-theme', value);
  } catch {
    /* blocked storage: the cookie keeps it */
  }
  document.cookie = `exp_media_theme=${value}; Max-Age=31536000; Path=/; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
  const dark = value === 'dark' || value === 'darker' || (value === 'system' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  root.setAttribute('data-exp-theme', value === 'system' ? (dark ? 'dark' : 'light') : value);
  root.setAttribute('data-exp-theme-choice', value);
  const text = MODE_LABEL[value];
  button.setAttribute('title', text);
  button.setAttribute('data-choice', value);
  const label = button.querySelector('.header-theme-label');
  if (label) label.textContent = text;
  const status = document.getElementById('exp-theme-status');
  if (status) status.textContent = text;
}

/** The color mode button (pagelayout/header/color_mode.tpl). */
function ColorMode(): ReactElement {
  return (
    <div className="header-theme">
      <button type="button" className="header-theme-toggle" id="exp-theme-toggle" title={MODE_LABEL.system} data-label-light={MODE_LABEL.light} data-label-dark={MODE_LABEL.dark} data-label-darker={MODE_LABEL.darker} data-label-system={MODE_LABEL.system} onClick={(e) => stepColorMode(e.currentTarget)}>
        <svg className="header-theme-icon header-theme-icon-light" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
        </svg>
        <svg className="header-theme-icon header-theme-icon-dark" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
        <svg className="header-theme-icon header-theme-icon-darker" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
          <path d="M17 2l.9 2.1L20 5l-2.1.9L17 8l-.9-2.1L14 5l2.1-.9zM21 8.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" />
        </svg>
        <svg className="header-theme-icon header-theme-icon-system" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
        </svg>
        <span className="sr-only header-theme-label">{MODE_LABEL.system}</span>
      </button>
      <span className="sr-only" id="exp-theme-status" role="status" aria-live="polite"></span>
    </div>
  );
}

function SearchBox({ page, open, onToggle, buttonRef, inputRef }: { page: PageData; open: boolean; onToggle: () => void; buttonRef: RefObject<HTMLButtonElement | null>; inputRef: RefObject<HTMLInputElement | null> }): ReactElement {
  const [filled, setFilled] = useState(false);
  return (
    <div className={filled ? 'header-search filled' : 'header-search'}>
      <button type="button" className="searchbox-toggle" title="Search" aria-expanded={open} aria-controls="site-wide-search" ref={buttonRef} onClick={onToggle}>
        <i className="icon-search" aria-hidden="true"></i>
        <span className="sr-only">Search</span>
      </button>
      <form className="navbar-search" method="post" action={aliasHref(page.prefix, 'content/search')} id="site-wide-search" role="search">
        {page.account?.formToken && <input type="hidden" name={page.account.formTokenField} value={page.account.formToken} />}
        <label htmlFor="site-wide-search-field" className="sr-only">Search</label>
        <input className="search-query" type="search" name="SearchText" id="site-wide-search-field" placeholder="Search" ref={inputRef} onInput={(e) => setFilled(e.currentTarget.value !== '')} />
        <button type="submit" className="search-submit">Search</button>
        <link rel="stylesheet" href="/design/standard/stylesheets/front_search.css" />
        <div className="exps-suggest" id="site-search-suggest" hidden data-suggest-box="" data-suggest-prefix="exps-suggest" data-suggest-url={aliasHref(page.prefix, 'content/sitesuggest')} data-suggest-min="3" data-text-all="View all results" data-text-count="%count results" data-text-count-one="One result" data-text-found="%count suggestions" data-text-none="No suggestions" data-text-failed="The suggestions could not be loaded.">
          <ul className="exps-suggest-list" id="site-search-suggest-list" role="listbox" aria-label="Suggestions"></ul>
        </div>
        <p className="exps-suggest-status exps-sr-only" id="site-search-suggest-status" role="status" aria-live="polite"></p>
        <script src="/design/standard/javascript/page/search_suggest.js" defer></script>
      </form>
    </div>
  );
}

function UserMenu({ page, open, setOpen, buttonRef, wrapRef }: { page: PageData; open: boolean; setOpen: (state: boolean, focusButton: boolean) => void; buttonRef: RefObject<HTMLButtonElement | null>; wrapRef: RefObject<HTMLDivElement | null> }): ReactElement {
  const p = page.prefix;
  const account = page.account ?? null;
  const label = account ? `User menu (${account.name})` : 'User menu';
  const panelRef = useRef<HTMLDivElement>(null);
  const links = (): HTMLAnchorElement[] => Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []).filter((a) => a.offsetParent !== null);
  return (
    <div
      className="header-user"
      id="header-user"
      ref={wrapRef}
      onBlur={(e) => {
        const to = e.relatedTarget as Node | null;
        if (open && to && !e.currentTarget.contains(to)) setOpen(false, false);
      }}
    >
      <button
        type="button"
        className="header-user-toggle"
        id="header-user-toggle"
        aria-expanded={open}
        aria-controls="header-user-menu"
        title={label}
        ref={buttonRef}
        onClick={() => setOpen(!open, false)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return;
          e.preventDefault();
          setOpen(true, false);
          window.setTimeout(() => links()[0]?.focus(), 0);
        }}
      >
        <i className="icon-user" aria-hidden="true"></i>
        <span className="sr-only">{label}</span>
      </button>
      <div
        className="header-user-menu"
        id="header-user-menu"
        hidden={!open}
        ref={panelRef}
        onKeyDown={(e) => {
          const list = links();
          const i = list.indexOf(document.activeElement as HTMLAnchorElement);
          let next: HTMLAnchorElement | undefined;
          if (e.key === 'ArrowDown') next = list[Math.min(list.length - 1, i + 1)];
          else if (e.key === 'ArrowUp') next = i <= 0 ? undefined : list[i - 1];
          else if (e.key === 'Home') next = list[0];
          else if (e.key === 'End') next = list[list.length - 1];
          else return;
          e.preventDefault();
          if (next) next.focus();
          else if (e.key === 'ArrowUp') buttonRef.current?.focus();
        }}
      >
        {account ? (
          <>
            <p className="header-user-name">{account.name}</p>
            <ul className="header-user-links">
              {account.menu.profile && <li><a href={aliasHref(p, 'user/edit')} data-exp-um="profile">My profile</a></li>}
              {account.menu.edit && <li><a href={aliasHref(p, `content/edit/${account.contentId}/`)} data-exp-um="edit">Edit profile</a></li>}
              {account.menu.password && <li><a href={aliasHref(p, 'user/password')} data-exp-um="password">Change password</a></li>}
              {account.menu.basket && <li><a href={aliasHref(p, `shop/${page.basketViewName}`)} data-exp-um="basket">Cart</a></li>}
              {account.menu.adminHref && <li><a href={account.menu.adminHref} data-exp-um="admin">Administration</a></li>}
            </ul>
          </>
        ) : (
          <ul className="header-user-links">
            <li><a href={aliasHref(p, 'user/login')} data-exp-um="login">Sign in</a></li>
            <li><a href={aliasHref(p, 'user/register')} data-exp-um="register">Register</a></li>
            <li><a href={aliasHref(p, `shop/${page.basketViewName}`)} data-exp-um="basket">Cart</a></li>
          </ul>
        )}
        <ul className="header-user-links header-user-site">
          <li><a href={aliasHref(p, `content/view/sitemap/${page.node.pathArray[2] ?? page.node.locationId}`)} data-exp-um="sitemap">Sitemap</a></li>
          <li><a href={aliasHref(p, `content/view/tagcloud/${page.node.pathArray[2] ?? page.node.locationId}`)} data-exp-um="tagcloud">Tag cloud</a></li>
        </ul>
        {account && (
          <ul className="header-user-links header-user-session">
            <li><a href={aliasHref(p, 'user/logout')} data-exp-um="logout">Sign out</a></li>
          </ul>
        )}
      </div>
    </div>
  );
}

export function Header({ page }: { page: PageData }): ReactElement {
  const [panel, setPanel] = useState<Panel>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userButtonRef = useRef<HTMLButtonElement>(null);
  const userWrapRef = useRef<HTMLDivElement>(null);
  const scrollTop = useRef(0);
  const panelRef = useRef<Panel>(null);
  panelRef.current = panel;

  // the classes on <html> that media's stylesheets read; the menu keeps and gives back the scroll position
  const change = useCallback((next: Panel) => {
    const root = document.documentElement;
    const was = panelRef.current;
    if (next === 'nav' && was !== 'nav') scrollTop.current = window.scrollY;
    root.classList.toggle(NAV_OPEN, next === 'nav');
    root.classList.toggle(SEARCH_OPEN, next === 'search');
    if (was === 'nav' && next !== 'nav') window.scrollTo({ top: scrollTop.current, left: 0, behavior: 'instant' });
    panelRef.current = next;
    setPanel(next);
  }, []);

  const setUser = useCallback(
    (state: boolean, focusButton: boolean) => {
      change(state ? 'user' : null);
      if (!state && focusButton) userButtonRef.current?.focus();
    },
    [change],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const open = panelRef.current;
      const active = document.activeElement;
      if (open === 'user') {
        e.preventDefault();
        setUser(false, !!active && !!userWrapRef.current?.contains(active));
      } else if (open === 'search') {
        e.preventDefault();
        const inSearch = !!active && !!searchButtonRef.current?.parentElement?.contains(active);
        change(null);
        if (inSearch) searchButtonRef.current?.focus();
      } else if (open === 'nav') {
        e.preventDefault();
        change(null);
        navButtonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      const open = panelRef.current;
      if (!t || !t.closest) return;
      if (open === 'user' && !userWrapRef.current?.contains(t)) change(null);
      if (open === 'nav' && !navButtonRef.current?.contains(t)) {
        const inHeader = !!headerRef.current?.contains(t);
        const menuSpace = !!t.closest('.main-navigation') && !t.closest('a, button, .submenu-trigger');
        if (!inHeader || menuSpace) change(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      document.documentElement.classList.remove(NAV_OPEN, SEARCH_OPEN);
    };
  }, [change, setUser]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-content container">
        <SiteLogo page={page} />
        <button className="mainnav-toggle" aria-label="Menu" aria-controls="mainNavigation" aria-expanded={panel === 'nav'} ref={navButtonRef} onClick={(e) => { e.preventDefault(); change(panel === 'nav' ? null : 'nav'); }}>
          <span className="hamburger" aria-hidden="true"></span>
        </button>
        <MainMenu items={page.mainMenu} />
        <ColorMode />
        <SearchBox
          page={page}
          open={panel === 'search'}
          buttonRef={searchButtonRef}
          inputRef={searchInputRef}
          onToggle={() => {
            change(panel === 'search' ? null : 'search');
            searchInputRef.current?.focus();
          }}
        />
        <UserMenu page={page} open={panel === 'user'} setOpen={setUser} buttonRef={userButtonRef} wrapRef={userWrapRef} />
      </div>
    </header>
  );
}
