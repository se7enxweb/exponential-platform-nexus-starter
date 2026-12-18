# Bilder und responsive Varianten

> Stufe: Fortgeschritten · [Alle Leitfäden](index.md)

Exponential skaliert Bilder auf dem Server in benannte Aliase (Varianten). react_media fragt die API nach den Aliasen,
die die Templates von media verwenden, und schreibt dieselben `<img>`-Tags, mit `srcset` und `sizes`. Diese Seite
erklärt die Aliase, das Markup und wie ein Fork sie ändert.

## Die verwendeten Aliase

| Wo | Aliase | Abfrage |
|---|---|---|
| Einträge in Listen, Rastern, Overlays | `i480`, `i400`, `i320`, `i160` mit Breite und Höhe | `IMAGE_FIELDS` / `ITEM_SELECTION` in `ssr/src/data.ts` |
| Kinder einer Kategorie | `i480` (mit Größe), `i400`, `i320` | `LEAN_IMAGE` in `data.ts` |
| Bild der Vollansicht, Galerie-Slides | `i1320` | `pageQuery()`, `GALLERY_QUERY` |
| Video-Poster | `i480` | `ITEM_SELECTION` |

Die Abfrage fragt mit GraphQL-Aliasen ein Feld je Bild-Alias ab:

```ts
const IMAGE = (alias: string, name: string) =>
  `${name}: url(alias: "${alias}") ${name}W: width(alias: "${alias}") ${name}H: height(alias: "${alias}")`;
```

Der Kernel erzeugt eine Variante beim ersten Abruf; der erste Render nach einem Upload kann daher langsamer sein.

## Das Markup

`ItemImage` in `ssr/src/content/views.tsx` schreibt das `content/parts/item_image.tpl` von media nach:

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

- `srcset` ist `i320 320w, i400 400w, i480 480w`, und nur, wenn alle drei vorhanden sind (`image()` in `data.ts`).
- `sizes` ist `(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 28vw`.
- `width` und `height` werden gesetzt, wenn die API sie liefert; der Browser reserviert so den Platz (kein
  Layout-Sprung).
- `alt` ist der Name des Inhalts, denn die Eintragsansichten von media schreiben den Namen, nicht den Alternativtext
  des Bildes.
- Das Teaser-Bild hat wie bei media Vorrang vor dem Bild (`image(raw['teaser_image'], ...) ?? image(raw['image'], ...)`).

Adressen werden mit `stripOrigin()` relativ zur Site gemacht; Bilder sind statische Dateien und bekommen nie das
Präfix des Siteaccess.

## Video-Vorschauen

`ssr/src/videothumb.ts` wählt eine YouTube-Vorschau wie `video_thumbnail()` von media: die gespeicherte Kopie, sonst
die des Themes, sonst den Platzhalter. Es prüft das mit einem `HEAD`-Request an die Site und merkt sich die Antwort.

## Die Bildkomponente des SDK

`@exponentialcms/react` bietet für eigene Apps `<ExpImage image alias srcSetAliases sizes>`: Es rendert einen Alias mit
Breite und Höhe und ein `srcset` der übrigen, aus einem Bildfeld, das mit `variations(aliases: [...])` abgefragt wurde.
react_media verwendet es nicht, weil es das Markup von media exakt nachbildet.

## Im eigenen Fork

- **Aliase ändern** in `IMAGE_FIELDS` und in `image()`; die Aliase selbst stehen in der `image.ini` der Installation,
  nicht in der Erweiterung.
- **`sizes` ändern**, passend zum eigenen Raster. Ein falsches `sizes` lässt den Browser die größte Datei laden.
- **Das LCP-Bild.** Eintragsbilder sind `loading="lazy"`, das Bild der Vollansicht ebenso. Beginnt der erste
  Bildschirm mit einem Bild, sollte genau dieses ohne `loading="lazy"` gerendert werden, eventuell mit
  `fetchPriority="high"`.

## Stolperfallen

- Eine Abfrage mit einem Alias, den die Installation nicht kennt, scheitert.
- Bildadressen nie von Hand bauen: Nur die URLs der API sind stabil.

## Siehe auch

- [Performance](performance.md)
- [Komponenten und Props](komponenten-und-props.md)
- [Barrierefreiheit](barrierefreiheit.md)
- [GraphQL-Abfragen](graphql-abfragen.md)
