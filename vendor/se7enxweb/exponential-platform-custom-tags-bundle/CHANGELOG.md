# Changelog

## 6.0.0 (2026-12-30)

- Added: 168 tags with the kernel's own markup, look and behavior, ported from the kernel templates to Twig: the 98
  tags with a script (accordion, tabs, countdowns, calculators, carousels, galleries, players, data_table, copy
  buttons ...) and 70 tags whose meaning lies in their elements (word_break gives <wbr> or a soft hyphen, abbr, kbd,
  mark, q, del/ins, ruby, details ...). Every one is compared with the kernel's rendering in the tests.
- Added: The kernel library's 54 scripts and its four family style sheets (layout, media, commerce, data), copied
  unchanged by exponential:custom-tags:sync and linked per tag (stylesheets in the library yaml); the stylesheets
  setting switches the bundle's style sheets off and keeps the scripts.
- Added: The Twig helpers exp_custom_tag (the kernel's $customtag: attr, value, id, label), exp_custom_tag_text,
  exp_custom_tag_date, exp_custom_tag_time, exp_custom_tag_int, exp_custom_tag_media, exp_custom_tag_media_labels
  and exp_custom_tag_jsonld (schema_properties in the library yaml).
- Added: Media\MediaResolver: the images and files of the media tags by location id, through the repository services
  of whichever Platform generation runs (wired by MediaServicesPass); empty without a repository.
- Added: Labels and template texts in 38 more languages, the kernel's catalogues Platform's locale conversion
  serves, as compact tables (<domain>.<locale>.exptable, read by the LabelTableLoader translation loader); the
  template texts in the custom_tags_texts domain.
- Updated: The parity check reports a kernel script or family style sheet the Platform library does not link or the
  bundle does not ship.
- Updated: exponential:custom-tags:sync also copies the kernel's scripts and style sheets and writes the template
  texts; languages other than English are written as tables.
- Removed: custom_tags.de.xliff, replaced by custom_tags.de.exptable (the same translations, a tenth of the size).

- Added: The Platform custom tag library: typed attributes (text, textarea, number, url, color, node, image,
  select, boolean, date), nesting rules, aliases with attribute aliases, curated default set, per-scope enabling.
- Added: Generated rich text configuration: custom_tags for every tag and alias, the offered list per scope and the
  CKEditor 5 custom_tags_group (AlloyEditor toolbars on 2.x and 3.x).
- Added: A rich text input validator for typed values (min, max, pattern, URL schemes, options, dates, location ids)
  and nesting, with the tag name and line in every message; tags outside the library are left alone.
- Added: Tags callout, collapsible_section (alias Ausklappbarer_Textabschnitt) and video_player (consent facade,
  nothing loaded from the provider until the reader chooses to), English and German labels.
- Added: exponential:custom-tags:list, :draft and :parity, and bin/exponential-custom-tags for library maintainers.
- Added: The 1,003 tags of the Exponential kernel library (layout, media, commerce, data) with English and German
  labels; parity with the kernel library is complete.
- Added: Consent facades for every third-party kind of the kernel library (embed with its provider table, frame,
  map, route, street view, weather) and the consent_frame_hosts setting.
- Added: exponential:custom-tags:sync takes over the translated labels and the consent providers from a kernel
  checkout with one command.
- Added: contains text (text only) and option_labels in the library yaml; the Twig helpers
  exp_custom_tag_consent, exp_custom_tag_attribute_label, exp_custom_tag_choice_label and exp_custom_tag_url.
- Updated: The draft generator writes templates with translated labels, safe addresses, select values as classes
  and the consent facade, maps kernel locales to bundle locales and leaves out scripts the bundle does not ship.
