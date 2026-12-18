/** The data of one page: everything the components render, serializable, sent to the browser for hydration. */

import type { TourData } from './content/tour.js';
import type { BasketView, SiteError, WishlistView } from './lib.js';

export interface ImageData {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  /** `i320 320w, i400 400w, i480 480w`, as media's content/parts/item_image.tpl writes it; empty without. */
  srcset: string;
}

export interface Person {
  name: string;
  href: string;
}

/** One content item of a block's collection, with the fields media's item views read. */
export interface Item {
  contentId: number;
  locationId: number;
  classIdentifier: string;
  name: string;
  href: string;
  authors: Person[];
  /** `2018-08-22` and `22 Aug 2018`, from publish_date. */
  date: { iso: string; text: string } | null;
  image: ImageData | null;
  imageMini: ImageData | null;
  imageLine: ImageData | null;
  preparationTime: number | null;
  servingCalories: number | null;
  introHtml: string | null;
  htmlCode: string | null;
  link: string | null;
  /**
   * type: the video_type selection's text ('' when none); poster: the poster's i480; thumb: the preview image media's
   * video_thumbnail() would write (stored copy, shipped copy, else the placeholder).
   */
  video: { type: string; identifier: string; poster: string | null; thumb?: string } | null;
  /** The first image child's i480 of a gallery (standard/ng_gallery.tpl). */
  galleryImage: ImageData | null;
  /** The keyword of the main topic (overlay/ng_video.tpl). */
  topic: string | null;
  /** What the showcase blocks (product highlight, zigzag, accordion, slider, thumb and grid gallery) read (showcase-data.ts). */
  showcase?: import('./lib.js').ShowcaseItem | null;
  /** What media's item view templates read beyond the layout query's item (data.ts resolveItemExtras()). */
  extra?: ItemExtra | null;
}

export interface BlockData {
  id: number;
  definition: string;
  viewType: string;
  itemViewType: string;
  placeholder: string | null;
  /** manual, dynamic (a query) or null (a block without a collection). */
  collectionType: 'manual' | 'dynamic' | null;
  /** All items of the collection (paging); null when the API does not give it. */
  total: number | null;
  parameters: Record<string, string>;
  items: Item[];
  children: BlockData[];
  /** exp_component_* blocks: the content object the block shows (component_content()), null when it is not found. */
  component?: ComponentData | null;
}

export interface ZoneData {
  identifier: string;
  blocks: BlockData[];
}

export interface MenuItem {
  id: number;
  name: string;
  href: string;
  active: boolean;
}

export interface FullData {
  classIdentifier: string;
  classSlug: string;
  title: string;
  mainTopic: { name: string; href: string } | null;
  authors: Person[];
  date: { iso: string; text: string } | null;
  image: { src: string; alt: string } | null;
  introHtml: string | null;
  bodyHtml: string | null;
  tags: { name: string; href: string }[];
  /** The page's absolute address, for the share buttons. */
  shareUrl: string;
  /** ng_recipe: the nutrition box (content/parts/full_recipe_info.tpl); null fields are empty. */
  /** content/parts/main_topic.tpl: a sponsored item's disclosure, shown instead of its main topic. */
  sponsored?: string | null;
  recipe: { calories: number | null; fat: number | null; carbs: number | null; protein: number | null; preparationTime: number | null } | null;
  /** ng_gallery: the slides of its swiper (image children, i1320). */
  gallery: { src: string; alt: string }[];
  /** ng_video: the YouTube player (content/parts/youtube_player.tpl); null when the id is not a YouTube one. */
  video: { id: string; thumb: string } | null;
  /** The privacy policy's address (site_url, no siteaccess prefix), for the video consent line; null without. */
  privacyHref: string | null;
  /** ng_category: its children (first page), as the category shows them. */
  children: Item[];
  childrenTotal: number;
  pageSize: number;
  childView: string;
  columns: string;
  /** ng_contact_form: the form (content/views/payload/ng_contact_form.tpl). */
  form?: ContactFormData | null;
}

/** An input of a form: a field of the content as `formFields(all: true)` of the API gives it. */
export interface FormInput {
  identifier: string;
  attributeId: number;
  name: string;
  datatype: string;
  required: boolean;
  rows: number | null;
  value: string;
  checked: boolean;
}

/** What full_ng_contact_form.tpl and the payload ng_contact_form.tpl print. */
export interface ContactFormData {
  /** The title field (the page title; else the content's name). */
  title: string | null;
  /** `<siteaccess>/content/action` */
  action: string;
  nodeId: number;
  objectId: number;
  /** The full intro and the body as media prints them: the stored text without tags (HTML). */
  introText: string | null;
  bodyText: string | null;
  /** sender_first_name, sender_last_name, sender_email, sender_message: those the class has. */
  senders: FormInput[];
  /** The hidden field named by honeypot_field_name, posted under the id of honeypot_field_name itself. */
  honeypot: { name: string; label: string; attributeId: number } | null;
  /** The consent checkboxes and their labels (HTML). */
  gdpr: { input: FormInput; labelHtml: string } | null;
  newsletter: { input: FormInput; labelHtml: string } | null;
  /** The referer collector: its attribute id and the value media writes (the page's address in quotes). */
  referer: { attributeId: number; value: string } | null;
}

export interface PageData {
  /** The siteaccess's path prefix, `/react`; every internal link starts with it. */
  prefix: string;
  /** The page's own address in the siteaccess. */
  href: string;
  /**
   * The address as it was asked for, without the siteaccess prefix and its slashes, view parameters included (media's
   * $requested_uri_string): the footer's Print, OPML and Outline links name it. Set by server.ts for each request.
   */
  requestPath?: string;
  /** A node's view (sitemap, tag cloud): the node's own address, which media's share_metadata() names (og:url). */
  nodeHref?: string;
  siteName: string;
  language: string;
  /** introHtml: the full intro of a topic (content/parts/topic_header.tpl). */
  node: { locationId: number; contentId: number; name: string; classIdentifier: string; pathArray: number[]; introHtml?: string | null };
  layoutType: string;
  /** The showcase tour's stops (content/tour.tsx), on that page only. */
  tour?: TourData | null;
  /** layout.tpl's hidden page description: the first of description, teaser_intro and intro that has content. */
  descriptionHtml: string | null;
  /** pagelayout/head/meta.tpl: the meta description's source, the first of teaser_intro, intro, description. */
  metaIntroHtml?: string | null;
  /** Site root first, the page last (no link). Empty on the site root. */
  breadcrumb: Person[];
  full: FullData | null;
  zones: ZoneData[];
  mainMenu: MenuItem[];
  footerMenu: MenuItem[];
  footerLinks: MenuItem[];
  social: { facebook: string | null; twitter: string | null; instagram: string | null; linkedin: string | null };
  cookiePolicyHref: string;
  footerNotice: string;
  /** The basket page's view name (/shop/<name>), from shop.ini [BasketSettings] BasketViewName. */
  basketViewName: string;
  /** A page of a module (lib.ts moduleRoute, nodeViewRoute), drawn without a layout; null for content. */
  module: {
    kind: ModuleKind | 'sitemap' | 'tagcloud';
    title: string;
    /** error: media's error page (lib.ts kernelErrorPage) */
    error?: SiteError;
    sitemap?: SitemapData;
    tagCloud?: TagCloudData;
    /** basket: the session's basket (null: empty, as for a visitor without a session) */
    basket?: BasketView | null;
    /** wishlist: the signed-in user's wish list */
    wishlist?: WishlistView | null;
    /** search: the search page of content/search (module/search.ts) */
    search?: SearchData;
    /** userregister: the account form of the checkout (accountForms.shop.account) */
    shopAccount?: ShopAccountForm;
    /** confirmorder, orderview: the order; checkout (and a workflow's page): the page's content as the kernel drew it */
    shopStep?: ShopStepView;
  } | null;
  /**
   * The signed-in user of a page drawn for one session (user/edit): the header's user menu and the form token
   * ezformtoken writes into every POST form of the page. Absent or null on every page drawn for anyone.
   */
  account?: AccountChrome | null;
  /** The sign-in form of user/login, for the session it was drawn for (accountForms.login). */
  login?: LoginForm | null;
  /** The profile of user/edit (accountForms.profile). */
  profile?: ProfileData | null;
  /** The registration form of user/register (accountForms.register). */
  register?: RegisterForm | null;
  /** The edit form of content/edit/<id>/<version>/<language> (editorial.drafts.form), for the session it was drawn for. */
  editForm?: EditFormPage | null;
}

/**
 * content/edit/edit.tpl of media around the fields: the header, the language line and the form. The inside of the
 * form's .form-wrapper (the additional templates, the fields, the buttons) is markup made on the server
 * (module/editform/markup.tsx), kept out of the page data: the browser hydrates it from the page itself.
 */
export interface EditFormPage {
  objectName: string;
  className: string;
  classDescription: string;
  language: string;
  languageName: string;
  /** The form's action: <prefix>/content/edit/<object id>/<version>/<language> */
  action: string;
  /** ezformtoken's hidden field, the first child of the form */
  formToken: string | null;
  formTokenField: string;
  /** The inside of .form-wrapper; '' in the page data (client.tsx reads it from the document before hydrating). */
  wrapperHtml: string;
}

/** node/view/sitemap.tpl of media: the sections under a node, each with its first pages. */
export interface SitemapData {
  nodeId: number;
  name: string;
  parentNodeId: number;
  /** The first page of sections (media's page_limit), in the node's own sorting. */
  sections: { nodeId: number; name: string; href: string; pages: { name: string; href: string }[]; pageTotal: number }[];
  sectionTotal: number;
  pageLimit: number;
  sectionLimit: number;
}

/** node/view/tagcloud.tpl of media: the tags of the content under a node (eztagscloud()). */
export interface TagCloudData {
  nodeId: number;
  name: string;
  tags: { keyword: string; href: string; count: number; fontSize: number }[];
}

/** What only the server renders (the head and the end of the body); never hydrated. */
export interface DocumentData {
  title: string;
  description: string;
  /** og:description and twitter:description: always the site's description, as media's head writes them. */
  siteDescription: string;
  canonical: string;
  siteUrl: string;
  stylesheets: string[];
  headScripts: string[];
  /** media's head JSON data blocks (exp-yt-config), as media wrote them (theme.ts) */
  headConfigs?: { id: string; json: string }[];
  /** the scripts that end media's body (exp-sw-config, the service worker's and the image swap's packed scripts) */
  tailScripts?: ({ src: string } | { id: string; json: string })[];
  clientScript: string | null;
}

export type ModuleKind = 'forgotpassword' | 'login' | 'profile' | 'register' | 'basket' | 'wishlist' | 'search' | 'error' | 'userregister' | 'confirmorder' | 'checkout' | 'orderview' | 'edit';

/** accountForms.profile.menu with the user's name and the session's form token. */
export interface AccountChrome {
  name: string;
  contentId: number;
  formToken: string | null;
  formTokenField: string;
  menu: { profile: boolean; edit: boolean; password: boolean; basket: boolean; adminHref: string | null };
}

/** accountForms.login: the sign-in form as a visitor first sees it. */
export interface LoginForm {
  passkeyOptions: string | null;
  rememberMe: boolean;
  canRegister: boolean;
  socialLogin: boolean;
}

/** accountForms.profile: what user/edit.tpl of media shows. */
export interface ProfileData {
  id: number;
  login: string;
  email: string;
  name: string;
  /** The hidden RedirectIfDiscarded of the form: the page Cancel returns to; null for none. */
  redirectIfDiscarded: string | null;
  links: {
    apiKeysCanCreate: boolean;
    apiKeysTotal: number;
    apiKeysActive: number;
    twoFactorSetup: boolean;
    twoFactorPresent: boolean;
    twoFactorActive: boolean;
    twoFactorMethod: string | null;
    passkeys: boolean;
    sessions: boolean;
    security: boolean;
    bookmarks: boolean;
    drafts: boolean;
    orders: boolean;
    pendingList: boolean;
    notifications: boolean;
    shop: boolean;
    basketCount: number;
  };
}

/** accountForms.register: the registration form of the session, as user/register first draws it. */
export interface RegisterForm {
  attributes: { id: number; classAttributeId: number; identifier: string; name: string; dataType: string; classIdentifier: string }[];
  errorMessage: string | null;
  mailCategories: { identifier: string; name: string; description: string; doubleOptIn: boolean }[];
  requireConfirmEmail: boolean;
  socialLogin: boolean;
}

/** One result of the search page: what media's content/views/search.tpl (and search/ng_video.tpl) shows. */
export interface SearchHit {
  nodeId: number;
  classIdentifier: string;
  className: string;
  name: string;
  href: string;
  date: { iso: string; text: string } | null;
  /** The intro (teaser, full) or body as media writes it: tags stripped, shortened to 210, unescaped. */
  shortText: string;
  /** teaser_image, else image, at i480; ng_video: its poster (or preview image) instead. */
  image: { src: string; alt: string } | null;
}

/** The search page of media (content/front_search_page.tpl) as the API's search.page answers it. */
export interface SearchData {
  requested: boolean;
  text: string;
  textShortened: boolean;
  failed: boolean;
  total: number;
  offset: number;
  limit: number;
  sort: string;
  sorts: string[];
  hasFilters: boolean;
  query: string;
  chips: { type: string; label: string; query: string }[];
  spellcheck: { label: string; query: string } | null;
  subtrees: number[];
  classGroups: { id: number; name: string; classes: { id: number; name: string; count: number | null; selected: boolean }[] }[];
  hits: SearchHit[];
}

/** shop/userregister before anything is posted (accountForms.shop.account): the values and the country select. */
export interface ShopAccountForm {
  firstName: string;
  lastName: string;
  email: string;
  street1: string;
  street2: string;
  zip: string;
  city: string;
  state: string;
  phone: string;
  country: string;
  comment: string;
  countryGroups: { label: string; countries: { alpha2: string; name: string; repeated: boolean }[] }[];
}

/** An order as shop/confirmorder.tpl and shop/orderview.tpl show it; every amount formatted by the kernel. */
export interface ShopOrderView {
  id: number;
  orderNr: number;
  statusName: string;
  account: { firstName: string; lastName: string; email: string; phone: string; street1: string; street2: string; zip: string; city: string; state: string; country: string; comment: string };
  productItems: { id: number; name: string; href: string | null; count: string; vat: string; discount: string; priceIncVat: string; totalPriceExVat: string; totalPriceIncVat: string; options: { name: string; value: string; price: string }[] }[];
  orderItems: { description: string; priceExVat: string; priceIncVat: string }[];
  productTotalExVat: string;
  productTotalIncVat: string;
  totalExVat: string;
  totalIncVat: string;
  history: { modified: string; statusName: string }[];
}

/** What a checkout page draws: the order (confirmorder, orderview), or the content the kernel drew (a workflow's page, the checkout's templates; '' for none). */
export interface ShopStepView {
  order: ShopOrderView | null;
  html: string | null;
}

/** An image field of a component as media's component templates read it: the aliases they use, as written. */
export interface CmpImage {
  alt: string;
  /** alias -> address as media writes it (ezroot); only the aliases the API gave */
  urls: Record<string, string>;
  /** exp_focal_point() for the alias the picture's <img> loads (i1920), whole percent */
  focal: { x: number; y: number } | null;
}

/** enhanced_link() of media's operators: what an ngenhancedlink field links to and how. */
export interface CmpLink {
  href: string;
  /** a finished address (another site's page, an external path from the host): never put into the siteaccess */
  absolute: boolean;
  text: string;
  target: string;
  rel: string;
  video: boolean;
  /** data-video-options: PHP json_encode() of the video's options */
  videoOptions: string;
  formEmbed: boolean;
  formModal: boolean;
  formObjectId: number;
  formNodeId: number;
}

/** One of the eight item slots of a features or quote component (item_<n>_*). */
export interface CmpItem {
  title: string;
  highlightTitle: string;
  descriptionHtml: string | null;
  /** item_<n>_icon: the stored file as media links it (/var/site/storage/original/image/<name>) */
  icon: string | null;
  image: CmpImage | null;
  link: CmpLink | null;
  personImage: CmpImage | null;
  personName: string;
  personDescription: string;
}

export interface CmpLogo {
  name: string;
  /** logo_svg: the stored file */
  svg: string | null;
  /** logo: the original image */
  image: string | null;
}

/** The content object of an exp_component_* block (ng_component_<type>), as its templates read it. */
export interface ComponentData {
  /** the block's content parameter (data-content-id) */
  contentId: string;
  /** the object's main location (data-location-id) */
  locationId: number | null;
  classIdentifier: string;
  eyebrowTitle: string;
  title: string;
  descriptionHtml: string | null;
  description2Html: string | null;
  image: CmpImage | null;
  link1: CmpLink | null;
  link2: CmpLink | null;
  /** item_1 .. item_8; null where the slot has no title */
  items: (CmpItem | null)[];
  logos: CmpLogo[];
  /** the lead form's privacy policy link (site_url of menu.ini PrivacyPolicyID), null without one */
  privacyHref: string | null;
}

/** An item's fields for media's item views that the layout query does not ask for (lib.ts itemExtraNeed()). */
export interface ItemExtra {
  /** intro(): the teaser intro, else the full intro (a banner: its description), as HTML; null without one */
  introHtml: string | null;
  /** parts/time.tpl without a publish date: the published date */
  published: { iso: string; text: string } | null;
  /** an audio's image (item_image.tpl): i480, i320 and i160 */
  image: ImageData | null;
  imageLine: ImageData | null;
  imageMini: ImageData | null;
  /** a gallery's first image's name (mini and overlay views write it) */
  childName: string | null;
}

