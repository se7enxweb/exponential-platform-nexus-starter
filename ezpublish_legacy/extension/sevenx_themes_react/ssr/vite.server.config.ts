import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// The version the service reports (/_ssr/health, the "listening" log line): the extension's, from ezinfo.php, the
// one place a release raises it (the upgrade step reads the installed version from there too).
function extensionVersion(): string {
  const info = readFileSync(new URL('../ezinfo.php', import.meta.url), 'utf8');
  const m = /['"]Version['"]\s*=>\s*['"]([0-9][0-9A-Za-z.\-]*)['"]/.exec(info);
  if (!m?.[1]) throw new Error('ezinfo.php states no Version');
  return m[1];
}

// The Node.js service: one ESM file per entry, React and the SDK bundled in so the deployed service needs
// no node_modules (only Node.js >= 22).
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  define: { 'process.env.NODE_ENV': JSON.stringify('production'), __EXP_REACT_VERSION__: JSON.stringify(extensionVersion()) },
  ssr: { noExternal: true, target: 'node' },
  build: {
    ssr: true,
    outDir: 'dist',
    emptyOutDir: false,
    target: 'node22',
    sourcemap: false,
    rollupOptions: {
      input: { server: 'src/server.ts', lib: 'src/lib.ts', apicache: 'src/apicache.ts', webhook: 'src/webhook.ts', selfsign: 'src/selfsign.ts', loadmore: 'src/explayouts/loadmore-markup.ts', render: 'src/render.ts', videothumb: 'src/videothumb.ts', components: 'src/explayouts/component-lib.ts', editform: 'src/module/editform/index.ts', persisted: 'src/persisted.ts' },
      output: { format: 'esm', entryFileNames: '[name].js', chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  },
});
