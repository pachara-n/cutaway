import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.SITE_URL || 'https://cutaway.example',
  output: 'static',
  devToolbar: { enabled: false },
  redirects: { '/curriculum': '/' },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
