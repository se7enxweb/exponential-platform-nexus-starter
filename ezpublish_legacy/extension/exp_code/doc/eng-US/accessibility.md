# Exponential Code: accessibility statement

Statement date: 2026-11-29. Applies to the workbench of `exp_code` 0.0.0.1 (`visual/code`, `visual/templatelist`,
`visual/templateedit`) in every admin design.

## Target

- **WCAG 2.2 level AA** everywhere, in light and dark mode.
- **WCAG 2.2 level AAA contrast** (1.4.6 Contrast (Enhanced), 7:1 for text) in the high-contrast mode: "High contrast
  (AAA)" in the command palette, or `"workbench.contrast": "aaa"` in `settings.json`. The mode darkens secondary
  text to the main text colour, strengthens borders, widens the focus ring to 3 px and switches the editor to
  Monaco's high-contrast theme (dark or light, following the administration).

## How it is checked

Every package of the extension ends with browser checks (Playwright with axe-core 4.10.3) on a throwaway
installation:

- axe with the rules `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`:
  - the workbench in each admin design (admin, admin3, admin4, admin4l, adminui), light and dark, at 1440 px and at
    960 px with 200 % zoom;
  - in admin4l (the default admin design): every view of the side bar, the panels, the dialogs (command palette, publish, override wizard,
    merge), the terminal, the forge view, the AI view, touch mode and the node tab "Templates".
  Result on 2026-11-29: 0 violations.
- axe with the rules `wcag2aaa` in the high-contrast mode: 0 violations.
- Violations inside Monaco's own rendering of code lines are reported by the checks but not counted: they concern
  the colours of syntax highlighting in the regular themes; the high-contrast mode has none.

## What works

- Everything is reachable and usable by keyboard; the shortcuts are listed in the manual and can be changed in
  `keybindings.json`. The explorer is a tree (arrow keys, Home, End, Enter); tabs move with the arrow keys.
- Dialogs keep the focus inside, close with Esc and give it back to where it was.
- Results, errors and progress are announced through a live region; the Problems panel lists every error as text.
- The editor runs with Monaco's screen reader support (`accessibilitySupport: auto`); Alt+F1 shows its help.
- Touch screens get CodeMirror 6, which uses the platform's own text selection and screen reader behaviour.
- Text scales with the browser's zoom; the workbench reflows at 960 px with 200 % zoom without horizontal page
  scrolling.

## Known limits

- In the regular themes, the colours of syntax highlighting reach AA, not AAA; use the high-contrast mode.
- Monaco's minimap is a visual aid without a text equivalent; it can be switched off (`editor.minimap.enabled`).
- The terminal shows what the shell prints; programs that draw full-screen interfaces are only as accessible as
  they are themselves.
- code-server, which can be opened from the workbench, is a separate program and is not covered by this statement.
- No audit by people with disabilities has been done yet.

## Feedback

Report barriers in the issue tracker of the extension's repository; they are treated as defects.
