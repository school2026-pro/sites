import {defineConfig} from 'vite';

// GitHub Pages の https://school2026-pro.github.io/sites/ で動かす。
// 出力先はリポジトリの直下（index.html と static/）。scripts/build.mjs が古い static/ を消してから書き出す。
export default defineConfig({
  base: './',
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'static',
    chunkSizeWarningLimit: 900,
  },
});
