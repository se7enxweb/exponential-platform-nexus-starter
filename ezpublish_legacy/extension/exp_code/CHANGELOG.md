# Changelog

## 0.0.0.4 (2026-12-01)

### Added

- Added: A read-only mode, `code.ini [CodeSettings] ReadOnly=enabled` (default `disabled`). Files are shown, searched
  and compared, but never saved as drafts, published, committed, reverted or restored; secret files stay closed;
  the terminal and code-server are off whatever `[ShellSettings]` and the policies say. The server refuses every
  other action with 403 (`expCodeApi::READ_ONLY_ACTIONS` lists the ones left), and the workbench says it is
  read-only.
- Added: The kernel's demo mode (`EXP_DEMO_MODE=1`, a public demo whose administrator password everybody knows)
  makes Exponential Code read-only and keeps the terminal off by itself, without a setting.

## 0.0.0.2 (2026-12-01)

### Fixed

- Fixed: The code workbench's frame has its own class, `.a4-code-workbench`. 0.0.0.1 styled the shared admin class
  `.a4-code` as the workbench frame (flex, 70vh, at least 360px high), and the admin stylesheet bundle applied that
  to every `.a4-code` in the administration, so monospace snippets on other admin pages (ezupdate, git_manager, the
  App Store) became large empty boxes. The shared `.a4-code` is monospace text again; the workbench looks and works
  as before.

## 0.0.0.1 (2026-11-29)

The first version of Exponential Code.

### Added

- Added: The workbench at `visual/code`, `visual/templatelist` and `visual/templateedit/<path>`: an explorer over
  several workspace roots, tabs, the Monaco editor, a command palette, a status bar, focus mode, user settings and
  key bindings.
- Added: Drafts per user (`exp_code_draft`, upgrade step `6.0.15-exp-code-draft-table`, every supported database
  engine) and publishing with a lint gate, a backup, a git commit and the matching cache clears.
- Added: Policies `visual/read`, `edit`, `publish` (scope: design files or the whole installation), `git`, `shell`,
  `secrets`, and the Designer role (`./console exp:addcodepolicies`).
- Added: Masked secrets in secret files and in values whose names look like secrets; "Verify it's you" for revealing
  and publishing them.
- Added: Language services for templates (completion, hover with the reference, go to definition, live diagnostics,
  formatting), INI and translation files, the outline, where used and the override wizard.
- Added: The draft preview on any siteaccess, compare with the overridden template, the asset viewer and the token
  panel.
- Added: Source Control (changes, blame, timeline, commit), named changesets published all or nothing and reverted
  as a whole, search and replace across files as drafts, `./console exp:code:rollback`.
- Added: Soft locks, the 3-way merge of an outdated draft, co-editing and an optional terminal (off by default)
  through `./console exp:code:ws`, after a security review.
- Added: Pull requests, issues, comments, reviews and proposals on GitHub, GitLab and Gitea; code-server behind a
  single sign-on proxy (`./console exp:code:install`, `./console exp:code:server`).
- Added: PHP completion, hover and go to definition through Phpactor.
- Added: Contribution points for other extensions (`[ContributionSettings]`, `window.ExpCode.register()`).
- Added: An optional AI panel through expai, off by default.
- Added: Entry points: `(line)`, `(node)` and `(siteaccess)` in the addresses, the node tab "Templates", log lines
  that open their file at the line.
- Added: CodeMirror 6 on touch screens, a high-contrast mode reaching WCAG AAA contrast and an accessibility
  statement.
- Added: The manual in English and German: a page per view, how-tos, generated reference pages for settings,
  console commands, policies and shortcuts (`build/reference-docs.py`), figures in light and dark, context help.

### Fixed (during development)

- Fixed: Monaco's workers start under a Content Security Policy with `worker-src 'self'`.
- Fixed: Secret values of PHP constants, variables and properties are masked, also in Phpactor's answers.
- Fixed: Where used keeps its own list in the Outline view, apart from the Timeline.
- Fixed: A side bar title is no longer squeezed by the forge view's repository chooser; numbers in lists keep their
  width.
