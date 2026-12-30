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
  redirects: { '/curriculum': '/', '/practice/p00-homework-night': '/practice/p07-homework-night' },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
