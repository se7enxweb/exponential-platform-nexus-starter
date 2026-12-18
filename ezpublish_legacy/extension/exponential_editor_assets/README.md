# exponential-editor-assets

The browser libraries of Exponential Code (extension `exp_code`), as an Exponential extension
(`exponential_editor_assets`): Monaco Editor 0.57.0, codicons 0.0.36, xterm.js 6.0.0 with its fit addon 0.11.0,
unchanged npm releases pinned and checked against the SHA-256 of their tarballs, and two bundles built from pinned
packages: `exp-collab.js` (Yjs, y-websocket, y-monaco) and `exp-cm6.js` (CodeMirror 6).

- `build/fetch.sh` fetches and unpacks the pinned versions; `build/fetch.sh --verify` checks every file against
  `MANIFEST.sha256`.
- Files: `design/standard/lib/<library>/<version>/`.
- Licenses: MIT (Monaco Editor, codicons code, xterm.js, Yjs and its packages, CodeMirror 6), CC-BY-4.0 (codicon
  icons); the full texts are in `THIRD_PARTY_LICENSES.txt`.

**Official status:** Officially Supported for Exponential 6.
