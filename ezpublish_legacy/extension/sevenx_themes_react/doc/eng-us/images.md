# Images and responsive variants

> Level: Intermediate · [All guides](index.md)

Exponential scales images on the server into named aliases (variations). react_media asks the API for the aliases
media's templates use and writes the same `<img>` tags, including `srcset` and `sizes`. This page explains the
aliases, the markup, and how to change them in a fork.

## The aliases in use

| Where | Aliases | Query |
|---|---|---|
| Items in lists, grids, overlays | `i480`, `i400`, `i320`, `i160` with width and height | `IMAGE_FIELDS` / `ITEM_SELECTION` in `ssr/src/data.ts` |
| Category children | `i480` (with size), `i400`, `i320` | `LEAN_IMAGE` in `data.ts` |
| Full view image, gallery slides | `i1320` | `pageQuery()`, `GALLERY_QUERY` |
| Video posters | `i480` | `ITEM_SELECTION` |

The query asks one field per alias, with GraphQL aliases:

```ts
const IMAGE = (alias: string, name: string) =>
  `${name}: url(alias: "${alias}") ${name}W: width(alias: "${alias}") ${name}H: height(alias: "${alias}")`;
```

The kernel creates a variation the first time it is asked for, so the first render after an upload can be slower.

## The markup

`ItemImage` in `ssr/src/content/views.tsx` writes media's `content/parts/item_image.tpl`:

```tsx
<img
  src={image.src}
  {...(image.width && image.height ? { width: image.width, height: image.height } : {})}
  {...(image.srcset ? { srcSet: image.srcset, sizes: SIZES } : {})}
  loading="lazy"
  alt={image.alt}
  className="exp_image-field"
/>
```

- `srcset` is `i320 320w, i400 400w, i480 480w`, and only when all three exist (`image()` in `data.ts`).
- `sizes` is `(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 28vw`.
- `width` and `height` are set when the API gives them, so the browser reserves space (no layout shift).
- `alt` is the content's name, because media's item views write the name, not the image's own alternative text.
- The teaser image wins over the image, as in media (`image(raw['teaser_image'], ...) ?? image(raw['image'], ...)`).

Addresses are made site-relative with `stripOrigin()`; images are static files and never get the siteaccess prefix.

## Video previews

`ssr/src/videothumb.ts` picks a YouTube preview as media's `video_thumbnail()` does: the stored copy, else the copy
the theme ships, else the placeholder. It checks with a `HEAD` request to the site and remembers the answer.

## The SDK's image component

`@exponentialcms/react` has `<ExpImage image alias srcSetAliases sizes>` for apps of your own: it renders one alias
with width and height and a `srcset` of the others, from an image field queried with `variations(aliases: [...])`.
react_media does not use it, because it reproduces media's exact markup.

## In your fork

- **Change the aliases** in `IMAGE_FIELDS` and in `image()`; the aliases themselves are defined in the
  installation's `image.ini`, not in the extension.
- **Change `sizes`** to match your grid. A wrong `sizes` makes the browser download the largest file.
- **The LCP image.** Item images are `loading="lazy"`, the full view image too. If your first screen starts with an
  image, render that one without `loading="lazy"` and consider `fetchPriority="high"`.

## Pitfalls

- A query naming an alias the installation does not define fails.
- Do not build image addresses by hand: the API's URLs are the only stable ones.

## See also

- [Performance](performance.md)
- [Components and props](components-and-props.md)
- [Accessibility](accessibility.md)
- [GraphQL queries](graphql-queries.md)
