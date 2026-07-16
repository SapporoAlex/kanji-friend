// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Served from https://<user>.github.io/kanji-friend/ on GitHub Pages —
  // every internal link/asset path must go through withBase() (src/lib/paths.ts)
  // to pick this up, since Astro doesn't rewrite hardcoded strings for you.
  base: '/kanji-friend',

  // Keep the build output human-readable instead of minified.
  compressHTML: false,

  vite: {
    plugins: [tailwindcss()],
    build: {
      minify: false,
      cssMinify: false,
    },
  },
});