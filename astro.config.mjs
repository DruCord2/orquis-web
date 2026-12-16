// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// Served from the custom domain in public/CNAME, so the base path is "/".
export default defineConfig({
  site: 'https://orquis.org',
  // Clean URLs: /download is served from download.html, matching canonical links and the sitemap.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
