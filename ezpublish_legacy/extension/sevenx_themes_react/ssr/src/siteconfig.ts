/**
 * The site settings the service renders with (menus, site info, front page), read at run time from site.config.json
 * (written by `exp:react:config --siteaccess=<name>` from the siteaccess's INI), so one build serves any installation.
 * EXP_SSR_SITE_CONFIG names another file. Read again when the file changes.
 */

import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface MenuEntry {
  nodeId: number;
  displayId: number;
}

export interface SiteConfig {
  siteName: string;
  siteDescription: string;
  language: string;
  mainMenu: MenuEntry[];
  footerMenu: MenuEntry[];
  siteInfoRemoteId: string;
  footerLinksRemoteId: string;
  homeNodeId: number;
  cookiePolicyNodeId?: number;
  privacyPolicyNodeId?: number;
  /** shop.ini [BasketSettings] BasketViewName: the shop's basket page is /shop/<name>. Absent: basket. */
  basketViewName?: string;
  /** The footer line, as the siteaccess translates it (exp:react:config). */
  footerNotice?: string;
  /**
   * Pages that need a newer kernel, switched on once it is live: "shop/basket" renders the session's basket through
   * the session end point (commerce set, graphql/query for the visitor). Off by default.
   * Module pages and node views switch on here too, one by one as each passes parity: "user/forgotpassword",
   * "content/view/sitemap", "content/view/tagcloud". A page left out goes to PHP.
   */
  enabledModules?: string[];
  /**
   * Addresses (URL aliases, without the prefix) that stay with PHP for now, each with the reason: a page whose
   * React render is known to differ from media's waits here until the fix lands, rather than showing the difference.
   */
  holdAliases?: Record<string, string>;
  /**
   * The content classes React renders on this site, switched on one by one as each passes parity. Absent: every
   * class the service can render. A class left out goes to PHP at once (the file is read again when it changes).
   */
  enabledTypes?: string[];
  /** The version of Exponential the site runs (exp:react:config), as fetch('setup', 'version') gives it. */
  exponentialVersion?: string;
  /** The siteaccesses of the installation (site.ini AvailableSiteAccessList): links into another one stay as they are. */
  siteaccesses?: string[];
  /**
   * The modules PHP serves for the siteaccess (module.ini ModuleList and the module repositories of its extensions,
   * exp:react:config): an address in one of them that the API cannot resolve is PHP's, never a 404 drawn here.
   */
  phpModules?: string[];
  /**
   * The sites of site.ini RelatedSiteAccessList as media's enhanced_link() and site_url() see them (exp:react:config):
   * a link to a node of another site, or of a site this siteaccess is not one of, gets that site's address.
   */
  relatedSites?: RelatedSite[];
}

export interface RelatedSite {
  siteaccess: string;
  /** the address prefix that selects it ('' when it is matched by host) */
  prefix: string;
  /** ContentObjectLocale of the siteaccess, '' when it sets none */
  locale: string;
  /** the home node's path string (/1/2/89/) and URL alias ('' for the site root) */
  homePath: string;
  homeAlias: string;
}

const FILE = process.env['EXP_SSR_SITE_CONFIG'] || join(dirname(fileURLToPath(import.meta.url)), '..', 'site.config.json');
let cached: { mtime: number; config: SiteConfig } | null = null;

export function getSiteConfig(): SiteConfig {
  const mtime = statSync(FILE).mtimeMs;
  if (!cached || cached.mtime !== mtime) cached = { mtime, config: JSON.parse(readFileSync(FILE, 'utf8')) as SiteConfig };
  return cached.config;
}
