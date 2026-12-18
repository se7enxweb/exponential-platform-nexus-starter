# Outline, Where used and Timeline

![The Outline view of a template: blocks, includes and the timeline](../../images/view-outline-light.webp)

![The Outline view of a template: blocks, includes and the timeline, in the dark mode](../../images/view-outline-dark.webp)

Ctrl+Alt+O. For a template the outline lists its blocks nested as they are, `def`, `include` and the `*_gui`
functions; for INI the sections; for PHP the classes and functions. A click jumps
there; the breadcrumbs above the editor follow the cursor.

- **Where used** (templates): the templates that include this one, the nearest designs first, and the override
  rules that point at it.
- **Timeline** ("Show the commits, backups and publishes"): the file's commits, the backups made before each publish
  and the publishes it was part of. "Compare" opens one beside the file, "Restore" makes a backup your draft again,
  "Revert" takes a publish back.

Back to [the manual](../exponential-code.md) or [the start page](../index.md).
