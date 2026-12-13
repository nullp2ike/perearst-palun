import { defineConfig } from 'vite';

// Static build of the story map (report.html) into dist-report/. Not part of the game build.
export default defineConfig({
  base: './',
  publicDir: false,
  build: { outDir: 'dist-report', emptyOutDir: true, rollupOptions: { input: 'report.html' } },
});
