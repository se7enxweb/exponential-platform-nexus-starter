# Overrides

![The Overrides view with the template sources and the rules of the open file](../../images/view-overrides-light.webp)

![The Overrides view with the template sources and the rules of the open file, in the dark mode](../../images/view-overrides-dark.webp)

Overrides in both directions, for the siteaccess chosen in the status bar.

- **Sources**: every template that can be overridden (`/node/view/full.tpl` ...) with its number of rules; open one to
  see the chain in the order the rules are tried, with their conditions and files.
- **Rules of the open file**: where the open file stands, as a base template or as the file of a rule, with the whole
  chain. They are fetched when this view shows them.
- **New override** (Ctrl+Alt+N): the override wizard writes the rule (`override.ini.append.php` of the siteaccess) and
  the new template as drafts, published together.
- **Go to the template of a page** (Ctrl+Alt+G): an address, URL alias or node id opens the file that renders it.

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
