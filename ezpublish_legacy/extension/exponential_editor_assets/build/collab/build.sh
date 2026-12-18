#!/usr/bin/env bash
# Builds design/standard/lib/exp-collab/<version>/exp-collab.js from the pinned packages of package.json
# (npm ci uses package-lock.json). y-monaco's import of monaco-editor is mapped to the page's Monaco (monaco-shim.js),
# so Monaco is not bundled twice.
set -eu
cd "$(dirname "$0")"
VERSION=1.0.0
OUT=../../design/standard/lib/exp-collab/$VERSION
npm ci --no-audit --no-fund --silent
mkdir -p "$OUT"
npx esbuild entry.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof \
  --alias:monaco-editor/esm/vs/editor/editor.api.js=./monaco-shim.js --outfile="$OUT/exp-collab.js"
for p in yjs y-websocket y-monaco y-protocols lib0; do cp "node_modules/$p/LICENSE" "$OUT/LICENSE-$p" 2>/dev/null || true; done
echo "PASS built $OUT/exp-collab.js ($(wc -c < "$OUT/exp-collab.js") bytes)"
