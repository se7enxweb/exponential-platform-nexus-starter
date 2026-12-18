import { defineConfig } from 'vite';

// The browser bundle: hydrates the page the SSR service rendered. Served by the SSR service from
// <prefix>/_ssr/assets/, never by PHP.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
    manifest: true,
    sourcemap: false,
    rollupOptions: { input: 'src/client.tsx', output: { entryFileNames: 'assets/[name]-[hash].js', chunkFileNames: 'assets/[name]-[hash].js' } },
  },
});
