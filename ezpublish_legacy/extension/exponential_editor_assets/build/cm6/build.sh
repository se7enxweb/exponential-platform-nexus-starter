#!/usr/bin/env bash
# Builds design/standard/lib/exp-cm6/<version>/exp-cm6.js (CodeMirror 6) from package.json / package-lock.json
# (resolved with npm --before, so no package is younger than two weeks at the time of the lock).
set -eu
cd "$(dirname "$0")"
VERSION=1.0.0
OUT=../../design/standard/lib/exp-cm6/$VERSION
npm ci --no-audit --no-fund --silent
mkdir -p "$OUT"
npx esbuild entry.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile="$OUT/exp-cm6.js"
for p in codemirror @codemirror/view @codemirror/state @codemirror/language @lezer/common; do
  [ -f "node_modules/$p/LICENSE" ] && cp "node_modules/$p/LICENSE" "$OUT/LICENSE-$(echo "$p" | tr '/@' '__')"
done
echo "PASS built $OUT/exp-cm6.js ($(wc -c < "$OUT/exp-cm6.js") bytes)"
