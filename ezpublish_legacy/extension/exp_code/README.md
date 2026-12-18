# exp_code - Exponential Code

The code and template workbench of the Exponential administration, at `visual/code`, `visual/templatelist` and
`visual/templateedit/<path>`: an explorer over several workspace roots, tabs, the Monaco editor (CodeMirror 6 on
touch screens), a command palette, drafts per user, publishing with a lint gate, backup and git commit, override
chains both ways and an override wizard, policies with a Designer role and masked secrets; language services for
templates, INI and translation files and, through Phpactor, PHP; a draft preview, compare with the overridden
template, an asset viewer and a token panel; Source Control (changes, blame, timeline, commit), named changesets
published all or nothing and reverted as a whole, search and replace across files as drafts; soft locks, 3-way merge,
co-editing and an optional terminal; pull requests, issues and reviews on GitHub, GitLab and Gitea, and code-server
behind a single sign-on proxy; contribution points for other extensions, an optional AI panel through expai and a
high-contrast mode.

- Documentation: [doc/eng-US/index.md](doc/eng-US/index.md), German: [doc/ger-DE/index.md](doc/ger-DE/index.md)
- Changes: [CHANGELOG.md](CHANGELOG.md)
- Requires the extension `exponential_editor_assets` (se7enxweb/exponential-editor-assets).
- Tests: `EXP_ROOT=<installation> vendor/bin/phpunit -c extension/exp_code/tests/phpunit/phpunit.xml`;
  the reference pages are checked with `build/reference-docs.py --check`, the release manifest with
  `build/filelist.py --check`.
- License: GNU General Public License v2.0 (or any later version); third-party notes in THIRD_PARTY_LICENSES.txt.
