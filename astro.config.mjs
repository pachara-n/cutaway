import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const site =
  process.env.SITE_URL ||
  (process.env.CF_PAGES_BRANCH &&
    process.env.CF_PAGES_BRANCH !== 'main' &&
    process.env.CF_PAGES_URL) ||
  'https://cutaway.pachara.app';

export default defineConfig({
  site,
  output: 'static',
  devToolbar: { enabled: false },
  redirects: { '/curriculum': '/', '/learn': '/#map', '/practice/p00-homework-night': '/practice/p07-homework-night' },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Vite copies small files into the stylesheet every page waits for. For fonts that includes alphabets we never use
    build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
    // astro check pre-bundles React in production mode; sharing its cache breaks a running dev server
    cacheDir: process.argv.includes('dev') ? 'node_modules/.vite-dev' : 'node_modules/.vite',
  },
});
