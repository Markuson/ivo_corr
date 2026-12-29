// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// On Vercel this is the production custom domain, or the *.vercel.app one until
// a domain is assigned. Share images and canonical URLs need a live domain.
const productionHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'ivocorr.com';

// https://astro.build/config
export default defineConfig({
  site: `https://${productionHost}`,
  // Static output with per-route SSR for the Keystatic admin at /keystatic.
  output: 'static',
  adapter: vercel(),
  security: {
    allowedDomains: [
      { hostname: 'ivocorr.com', protocol: 'https' },
      { hostname: '**.vercel.app', protocol: 'https' },
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap(),
    react(),
    markdoc({
      allowHTML: false, // SECURITY: Prevent XSS from CMS content
    }),
    keystatic(),
  ],
});