# Changelog

Releases of Exponential Admin UI (exp_adminui). Older releases are described on the
[GitHub releases page](https://github.com/se7enxweb/exp_adminui/releases).

## 1.0.0.67 (2026-12-19)

- Updated: The layouts tab of the node view is named Exponential Platform Layouts (it read Netgen Layouts until 1.0.0.66). The tab only appears on Exponential Platform Legacy, where the Symfony layouts permission nglayouts:ui:access grants it. The tab identifier, its URL and the translation context of its tooltip stay as they were.

## 1.0.0.66 (2026-12-13)

- Added: The location field (ezgmaplocation) uses the OpenStreetMap map of ezgmaplocation 6.1.8 or later when its provider is OpenStreetMap (the default without a Google Maps key): a Leaflet map with a draggable marker, "Find address" and the address of a dragged point, through ezgmaplocation's own script. The map and its buttons stay hidden until the script runs, so without JavaScript the fields are the editor. The address, latitude and longitude fields are labelled.

## 1.0.0.63 (2026-11-12)

- Updated: The pages a visitor sees before signing in look like the sign-in page: user/forgotpassword, user/success, user/activate and user/register have templates of their own in the adminui design (they were drawn with admin4's templates without admin4's stylesheets: no frame, full width, white buttons on white), and the sign-in page links "Forgot your password?" and "Register new account" when the visitor may open them. The placeholders and the register form's texts are readable on the dark background, and the register page loads jQuery for its field groups (before: "jQuery is not defined").

## 1.0.0.62 (2026-11-04)

- Added: The header's Help button is marked on the help's own pages (exphelp/*), as admin4 marks its "?"; the help views draw the kernel's help menu (menu.ini [Leftmenu_help]) in the left column.

## 1.0.0.61 (2026-11-04)

- Added: The left menu reads menu.ini CollapseAfter=<n>: the first <n> links show, the rest follow in a "More (count)" disclosure, open when it holds the current page (the kernel's Dashboard menu sets 10).

## 1.0.0.60 (2026-11-03)

- Updated: The system upgrade page and the role wizard's policy hint name Exponential, in the kernel's wording that every catalogue translates.
- Added: A German catalogue for the 102 texts of the design that the kernel's catalogue does not translate (menus, sign-in page, block editor, class and content views, preview panel).
- Updated: The image datatype's class edit template asks for 'Max file size' in the kernel's context (it had a trailing space).

## 1.0.0.59 (2026-11-03)

- Updated: The sign-in page keeps the view's passkey_options variable. The template redefined it and logged
  "Variable 'passkey_options' is already defined" on every sign-in page; it now uses its own name.

## 1.0.0.58 (2026-11-03)

- Updated: The search is the administration's search page (filter bar, chips, sorting, the search as view parameters); the design's own content/search.tpl and content/advancedsearch.tpl are gone. The header search is posted and suggests content, users, classes and admin pages while typing.
- Updated: Bootstrap's collapse, tooltip and scrollspy run without the jQuery APIs jQuery 4 removed, and the scripts bind and trigger events with .on() and .trigger().
- Updated: The product is called Exponential Layouts in the documentation.

## 1.0.0.57 (2026-10-29)

- Updated: One copyright notice, Exponential Foundation and 7x.

## 1.0.0.56 (2026-10-29)

- Updated: One copyright notice, Exponential Foundation and 7x.

## 1.0.0.55 (2026-10-29)

- Updated: The footer carries the kernel notice "Exponential Copyright © 1998-2026 Exponential Foundation and 7x" (the same message as the admin designs, so it is translated already), and its Exponential link goes to https://exponential.earth; the old "1998-today 7x and others" line is gone.

## 1.0.0.54 (2026-10-29)

- Updated: The admin stylesheets use the shared admin tokens for weights, durations, radii, table headers and muted text, with the old values as fallbacks where a design has no tokens.

## 1.0.0.53 (2026-10-28)

- Removed: The Admin UI's width rule for .a4-help, which no help page uses any more.

## 1.0.0.52 (2026-10-26)

- Updated: The Admin UI head loads ClassicBackendJavaScriptList after BackendJavaScriptList, from ekked's pull
  request #4.
- Updated: The login page offers passkey sign-in, as the admin design's does.
- Updated: The account page has the Passkeys and Your devices cards of the admin design.
- Fixed: The inline CSS test finds the login page's passkey classes in adminui.css.

## 1.0.0.51 (2026-10-24)

- Added: The login form has a Remember me box, checked by default (shown when site.ini [Session]
  RememberMeTimeout is set; Exponential 6.0.15 sets it to 360 days). Before, an Admin UI sign-in always ended
  with the browser session.
- Added: Change password at next sign-in. The account form has the kernel's checkbox, shown only when you edit
  someone else's account and ticked while the account is new; the password page tells a marked user why they
  are there. Needs Exponential 6.0.15.

## 1.0.0.50 (2026-10-21)

- Updated: The Media library, User accounts and Webshop tabs name their icons in the adminui siteaccess's
  menu.ini (`Icon=images`, `Icon=people`, `Icon=box-seam`), with the comment the kernel's menu.ini uses for the
  setting. They are the icons an admin4 header draws for these tabs; the adminui side bar keeps its own Font
  Awesome icons.
- Updated: A modern README: who the extension is for, requirements, installation with Composer and by hand,
  every setting with an example block, usage, permissions, upgrading, known limits, troubleshooting, tests and
  contributing.
- Updated: composer.json credits Netgen, links the documentation and names the extension directory for both
  installers; extension.xml lists the bundled third-party software and the dependencies on ezjscore and expui.
- Added: This changelog.
