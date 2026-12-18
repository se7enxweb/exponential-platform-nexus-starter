# Changelog

## 0.1.23 (2026-12-15)

- Updated: The YouTube preview of a video in a gallery of the design starter loads in an installation below a subdirectory; its URL stays HTML-escaped (pull request #18).
- Added: Names for the view types of the starter design in the layout editor (pull request #19).
- Updated: The thumbnails of a thumb gallery of the design starter have one height (4:3) (pull request #20).
- Updated: A Vimeo video in a slider of the design starter opens in the slider's fancyBox like its images, with its poster, else the service's thumbnail, else the design's video poster (pull request #21).
- Added: The fixed grid galleries in the starter design (gallery view types grid_gallery_fixed_height and grid_gallery_fixed_width, laid out by javascript/cjw_gallery_fixed.js), opening their images in fancyBox when the block's lightbox is on (pull request #22).

## 0.1.22 (2026-12-04)

- Updated: The breadcrumb has some room after its separators (pull request #15).
- Updated: A video without a poster and without a video type shows the design's video poster instead of an empty tile, in an item view and in a gallery (pull request #16).
- Updated: The sushi bar's previous and next buttons sit inside the row again, at the middle of the images, and show only while the pointer is over it; upright phones and tablets show none (pull request #17).

## 0.1.19 (2026-11-28)

- Updated: Vimeo and Dailymotion videos load only when the visitor plays them, in the full view of a video, its slide view without a poster and an article's gallery (content/parts/video_click_player.tpl, javascript/exp-video-click.js). The preview is the video's poster, else a local copy of the service's thumbnail (video_thumbnail), else the design's video poster, with a play button and the title; a click or Enter puts in the service's player and moves the focus to it. Without JavaScript the preview is a link to the video. Nothing is requested from the service before that; no inline style.
- Checked in Chromium, desktop 1440 and mobile 390, light and dark: no request to vimeo.com or dailymotion.com before a click, the preview is a labelled 16:9 button reached with Tab, Enter swaps in the player with the focus on it, and without JavaScript it links to the video.

## 0.1.18 (2026-11-28)

- Updated: The previous and next buttons of an article's gallery sit at one height; its navigation (counter and buttons) sits on the bottom of the image, also under an image with a caption, and the caption takes the whole width of the image (pull request #13).
- Updated: A Vimeo or Dailymotion video in an article's gallery is drawn as a preview, like the YouTube player's: the video's poster, else a local copy of the service's thumbnail (video_thumbnail), else the design's video poster, with a play button and the title; the browser loads nothing from the service until the visitor follows the link (pull request #13).
- Checked on the CJW demo in Chromium, desktop and mobile, light and dark: the buttons of the article galleries were 28 px apart before and sit at one height now; the other sliders of the design (thumb gallery, sushi bar) had them at one height already.

## 0.1.17 (2026-11-25)

- Updated: The slider of the starter design follows its settings in the Design tab (thumbnails per slide, next and previous buttons, pagination, infinite loop, fade, autoplay and its time) instead of fixed slick settings; every slide image has one height (4:3, cut at the edges where needed) (pull request #11).
- Updated: The slider's settings come from explayouts (the operator explayouts_slider_settings, explayouts 1.4.53 or later) instead of template code: the same slick settings, drawn in 0.42 ms instead of 1.05 ms per render on a site without the template cache (0.30 ms with v0.1.16's fixed settings).
- Added: The template block "image" draws the image of the page (field "image", alias cjw_i1200), as v2's block "Content field" did; the layout preview draws a layout of the starter design as its page does, without a second header or footer (pull request #12).

## 0.1.16 (2026-11-25)

- Updated: The starter design offers each view type the item views it draws, Grid (featured), the buttons and the sushi bar of the media site reference again (pull request #10).
- Fixed: The sushi bar takes its items per view from data-slides-per-view through starter.css (1 to 12, else 6) instead of an inline style on the row and the frame.
- Added: A CI workflow (php -l on PHP 7.4 and 8.0 to 8.5, extension.xml, version parity).

## 0.1.15 (2026-11-14)

Pull requests #2 (Marco-JAC) and #3 to #8 (vmeyke), merged and completed. The view types, item views and settings
are described in [doc/layouts-view-types.md](doc/layouts-view-types.md).

- Added: The starter settings offer the item views the design draws in the editor's "Item view type" select
  (`ItemViewTypes[]` of `[BlockDefinition_list]` and the gallery blocks; needs explayouts 1.4.51 or later): event,
  flexline, tile, button, the teasers, every line variant, card and card with intro, zig-zag and accordion for the
  list; carousel, gallery grid, slide and gallery thumb next to standard, card, line and overlay for the galleries
  (#2, completed). The labels are English.
- Added: The list view types "Zig-zag" and "Accordion" in the starter design (`list/list_zigzag.tpl`,
  `list/list_accordion.tpl`, the item views `content/views/zigzag.tpl` and `accordion.tpl`, `starter.css`): image and
  text side by side with every second item mirrored and stacked on the phone; panels that open one at a time (#7).
  The list block names both view types in the starter settings.
- Added: The item views "Card" and "Card (with intro)" (`content/views/card.tpl`, `card_with_intro.tpl`): the image on
  top in 16:9, the title and the intro below on a light ground, the cards of a grid row equally high (#8).
- Added: The toolbox's Zig-Zag, Accordion, Slider, Grid gallery and Thumb gallery blocks are drawn by the starter's
  list and gallery templates and carry the class `ngl-list` or `ngl-gallery`, so they look like the list and gallery
  blocks with that view type.
- Added: The offcanvas menu closes its top list with the nodes of `cjw_jumper.ini [Menu] AdditionalNodeIDs[]`, set
  per siteaccess (#6); the settings file shows an example.
- Updated: The header image slider slides again: the starter pages load jQuery Migrate 4.0.2 after jQuery, which
  ezjscore 6.0.15 no longer adds to `ezjsc::jquery` (#3).
- Updated: "Use vertical whitespace" works: the block wrapper prints `whitespace-top-<On top>`,
  `whitespace-bottom-<On bottom>` and `item-view-<item view type>` as the v2 site's wrapper does (#4). A list or
  gallery block that stores no item view prints the one it draws (standard, slide).
- Updated: The carousel shows each image once in fancyBox, one fancyBox group per gallery block, and turns to the
  image shown last when fancyBox closes; the carousel slides carry a label for screen readers and load lazily (#5).
  `app.js` skips the carousel and initialised sliders in its second slick call; its header names that change.
- Updated: A view type that can draw one item view only (grid tiles, zig-zag, accordion, the galleries) draws that
  one whatever item view the block kept from an earlier view type; a block that stores none draws its view type's
  own (#2, #7).
- Updated: The starter templates take their fixed styles from `starter.css` instead of `style=""` (clearing divs,
  the video slide link, the static custom button, the form honeypot); computed values and the mail templates stay
  inline.

## 0.1.14 (2026-11-09)

- Updated: The sign-up form of the starter design (user/register) leaves out Meta Data and the other attributes of the user class's "meta" category: a new member has nothing to enter there.
- Updated: The product is called Exponential Layouts in the documentation.

## 0.1.13 (2026-10-29)

- Updated: One copyright notice, Exponential Foundation and 7x.

## 0.1.12 (2026-10-29)

- Updated: One copyright notice, Exponential Foundation and 7x.

## 0.1.11 (2026-10-28)

- Updated: The login page offers passkey sign-in.

## 0.1.10

- Updated: Remember me is checked by default on the starter design's login form, as on the kernel's login forms
  in Exponential 6.0.15 (site.ini [Session] RememberMeTimeout, now 360 days).

## 0.1.5

- Fixed: The starter design passes the contrast, target size and link name checks (axe, WCAG 2.2 AA). The small
  logo link of the top navigation is named by its image ("Go to home page"). `starter.css` darkens, in the same
  hue, the v2 colours that carried white text or sat as text on white below 4.5:1 (the footer, the coloured tiles,
  the single tile's title backdrop below the desktop width, the event teasers, the orange of rich text links, a
  light orange on the dark grey teasers) and makes the footer menu links 24px high; the v2 stylesheets stay
  unchanged. Related multimedia images and linked event images fall back to the object's name for their alt text.

## 0.1.4

- Fixed: The single-location map (`content/parts/leaflet_map_single.tpl`) escapes the address and the title for
  HTML before it escapes them for JavaScript (`|wash|wash( 'javascript' )`). Both go into
  `L.popup().setContent()`, which reads HTML, so markup in an address or a title ran in the popup. Pull request
  #1 by ekked (address), title fixed alongside. ezgmaplocation 6.0.8 stores the address as typed; run its
  upgrade step (`decodeaddressentities.php`) so that older addresses do not show their HTML entities.

## 0.1.3

- Updated: The login page shows the register link only to a visitor who may open `user/register`
  (`fetch( 'user', 'can_open' )`): unchanged on a site that keeps `user/register` in the policy omit list,
  hidden on a new Exponential 6.0.15 installation until the Anonymous role gets the `user/register` policy. The
  idea comes from LoveStack, Mugo Web's distribution (commit 98854ab935), with thanks.

## 0.1.2

- Added: Open Graph and Twitter tags on every page of the design `starter` (`pagelayout/head/opengraph.tpl`):
  `og:title`, `og:description`, `og:url` (with the siteaccess path), `og:type` (`article` for the classes of
  `cjw_jumper.ini [OpenGraph] ArticleClasses`), `og:site_name`, `og:locale` (from the siteaccess locale),
  `twitter:card` and exactly one `og:image` with `twitter:image`.
- Added: `og:image` is the image of the metadata field (its own or the class default, with xrowmetadata 1.4.7 and
  later), else the page's image field or its first related multimedia item in `cjw_i1200_16-9`, else the new
  design image `images/opengraph/starter_default.png` (1200 x 630). Settings in `cjw_jumper.ini [OpenGraph]`.

## 0.1.1

- Updated: The map tiles `osm_proxy` caches get the mode of `site.ini [FileSettings] StorageFilePermissions`
  within the limit for new files of the kernel (`EZP_FILE_MODE_MAX` in `config.php`, Exponential 6.0.15). Without
  that limit, or on an older kernel, they get exactly the mode they got before.

## 0.1.0

The first release: the design `starter`, a port of the Nexus v2 CJW starter look to Exponential 6.

- Added: The design `starter` with the stylesheets, fonts, images and scripts of the v2 starter site, the scripts
  running on the jQuery of ezjscore.
- Added: The page layout, header, offcanvas menu, breadcrumb, cookie banner, pre-footer and footer.
- Added: Templates for the layouts, zones and blocks of the starter layouts, with v2's view types; paged list and
  grid blocks load their later pages through the module `cjw_paging`.
- Added: The full, line, list, event, tile, teaser, button, slide, gallery and embed views of the starter classes.
- Added: The search, sign-in, registration, password and error pages.
- Added: The feedback forms, with a honeypot field that drops automated submissions, and the video and audio pages.
- Added: The custom XML tags of the starter content, with plain renderings for the admin and every other design.
- Added: The image aliases `cjw_i30` ... `cjw_i1920` and their 16:9 crops, drawn in v2's sizes and pixels.
- Added: The module `osm_proxy`, cached map tiles for the Leaflet maps.
- Added: The German design strings.
- Added: The original images and files of the starter content in `share/`.
- Added: The event container page shows its events when the extension `cjw_tmv` is active.
