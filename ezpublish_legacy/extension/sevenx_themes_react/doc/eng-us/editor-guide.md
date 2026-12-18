# Editing a react_media site

The administration stays as it is (admin4l): every content, layout and setting is edited there, and preview and
version view work as for media.

The site's own edit form (`<prefix>/content/edit/<object id>`) is
media's PHP form on a react_media site too: the SSR service hands every `content/edit` address to PHP before it
looks anything up (reason `edit form`), so the form, its draft, Publish, Store and Discard work exactly as on media,
and the page is never cached.

With `content/edit` in `enabledModules` (site.config.json), React draws the form of a signed-in editor's own draft
(`<prefix>/content/edit/<object id>/<version>/<language>`, where the kernel goes once it has opened the draft) for the
classes it ports, the HTML box (`ng_htmlbox`: text line, text block, metadata) first. The form is media's, field for
field; it posts to the kernel's `content/edit` with the same names, buttons and form token, so publishing, storing,
discarding, validation errors and workflows stay the kernel's. What it shows comes from the API operation
`editorial.drafts.form` (the set `editorial`, switched on for the react siteaccess), read with the editor's own
session on every request and never cached. Every other class or datatype, a draft another user holds the edit lock
of, a translation and any visitor without a session get media's PHP form, with the reason (`edit form: <class> not
ported`, `edit form: locked`, ...). An editor with the editor sidebar (expwt, policy `expwt/use`) gets it on the
React form: the service reads the kernel's own copy of the same form with the editor's session and puts its sidebar
element and script into the page byte for byte, before </body> as the kernel does (the form goes to PHP when that copy
cannot be read or its sidebar has a shape the service does not know, reasons `editor sidebar: kernel page <status>`,
`editor sidebar: unknown markup`). The `data-render` timings expwt adds for `expwt/performance` belong to the kernel's
own render and are left out.

## Editing in place

Sign in on the site itself (the user menu, Sign in). On a page you may edit, the editor bar appears:

1. Click the page's title or intro: it becomes editable. Type; Escape gives the field its text back.
2. Each change is saved as a **draft** a moment after you stop typing. Visitors keep seeing the published page.
3. **Publish** publishes the drafts. The content's workflows (approval and the like) run as for any publish.
   **Discard** throws the drafts away.

The bar refuses to publish over a change another editor published in the meantime; reload the page and edit again.

What can be edited in place today: the title and the intro of articles, blog posts and categories. Every other
field, and layout blocks, are edited in the administration.

The editor works with your own session: nothing on the page holds a key, and visitors never load the editor.
