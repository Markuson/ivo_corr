// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://ivocorr.com',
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