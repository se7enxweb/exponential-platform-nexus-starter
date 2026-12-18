# Migrating a page type, step by step

> Level: Advanced · [All guides](index.md)

This page walks through moving one content class from the PHP `media` design to React, the way every page type of
`react_media` was moved: query, data, component, switch, build, parity, deploy. The example is a class that already has
a full view in `media`; if your class needs a new design of its own, read
[Writing a new page type](writing-a-new-page-type.md) afterwards.

Until the last step nothing changes for visitors: a class React does not know is declined (`X-Exp-SSR: pass`) and PHP
answers.

## 0. Know what media renders

Open media's full view, `node/view/full/full_<class>.tpl` in `sevenx_themes_media`, and the parts it includes. Note
every field it reads, the class names it writes, and its order. Parity compares elements, significant attributes and
text, so the markup has to match, not only the look.

Check how the page answers today:

```bash
curl -sI https://www.example.com/react/some/page | grep -i '^x-exp'
# X-Exp-SSR-Reason: not ported: ng_myclass   (or "switched off: ng_myclass")
```

## 1. Ask for the fields (ssr/src/data.ts)

`pageQuery()` holds one inline fragment per class. Add yours, with only the fields the template reads:

```ts
... on ng_myclass { title main_topic { keyword url } tags { keyword url } image { alt url(alias: "i1320") } full_intro { html } body { html } }
```

A query that names a field the class does not have fails as a whole, so test against the real class definition
(`./console exp:graphql:enable` must be on for the siteaccess). Fields that only some installations have go into a
query of their own with a fallback, as `pageExtras()` does for `teaser_intro` and `sponsored_content_disclosure`.

## 2. Shape the data (toFull and FullData)

`toFull()` turns the raw node into `FullData` (`ssr/src/types.ts`). Reuse the shared fields (`title`, `mainTopic`,
`authors`, `date`, `image`, `introHtml`, `bodyHtml`, `tags`) where they fit. A field of your own goes into `FullData`
as an optional or nullable property, filled in `toFull()` for your class only, like `recipe` for `ng_recipe`.

Rich text arrives as the API's `html` and passes through `html()` (which calls `localizeHtml()` and `tocAnchors()`),
so links stay inside the siteaccess and table-of-contents anchors match media's.

## 3. Write the component (ssr/src/content/full.tsx)

Compose it from the existing parts, then register it in `FULL_VIEWS`:

```tsx
function MyClass({ full }: { full: FullData }): ReactElement {
  return (
    <article className="view-type view-type-full ng-myclass">
      <FullHeader full={full} name={full.title} />
      {full.image && <FullImage full={full} name={full.title} />}
      <div className="container container-narrow">
        <FullBody full={full} />
      </div>
    </article>
  );
}

export const FULL_VIEWS = { /* ... */ ng_myclass: MyClass };
```

A class whose page is only its layout (no full view) goes into `LAYOUT_PAGES` in `data.ts` instead. A class media
redirects goes into `REDIRECT_TO_ROOT`.

## 4. Check the layout and its blocks

`loadPage()` also reads the page's layout. If it holds a block React does not render (`RENDERED_BLOCKS` in
`ssr/src/lib.ts`), the page still goes to PHP with `block not ported: ...`. Port the block first
([Writing a block](writing-a-block.md)) or accept that those pages stay with PHP.

## 5. Build and test

```bash
cd ssr
npm run typecheck && npm test && npm run build
```

Add a test to `ssr/test/` when you add a pure helper to `lib.ts` (the tests run against `dist/lib.js`).

## 6. Switch it on for one address first

`ssr/site.config.json` is read again whenever it changes, so no restart is needed for the switch itself (a new build
does need a restart). Put the class into `enabledTypes`:

```json
"enabledTypes": ["ng_frontpage", "ng_article", "ng_myclass"]
```

To keep one known-bad address with PHP while you fix it, add it to `holdAliases` with a reason.

## 7. Compare with parity

```bash
./console exp:react:parity --url=https://www.example.com/react/some/page --ssr=http://127.0.0.1:7390 --min=99
```

Read the `only in media:` lines, fix, rebuild, repeat. Add `--screens=var/parity-screens` for the screenshot diff
(needs Playwright in `ssr/`). The parity workflow's floor is 96 % today and the goal is 99.9 %.

## 8. Deploy

Put the new `ssr/dist` on every node and restart the service (`vcc node restart <site>` or
`systemctl restart exp-react-ssr@<user>`). Purge the pages of that class, or everything:

```bash
curl -s -X POST http://127.0.0.1:7390/_ssr/purge -d '{}'
```

To roll back, remove the class from `enabledTypes`: the next request goes to PHP, even if the page cache still holds a
React copy.

## See also

- [Writing a new page type](writing-a-new-page-type.md)
- [Layouts and blocks](layouts-and-blocks.md)
- [GraphQL queries](graphql-queries.md)
- [Testing](testing.md)
- [Assumptions and limitations](assumptions-and-limitations.md)
