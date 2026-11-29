import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Every supported browser reads WOFF2, so drop the WOFF fallbacks Fontsource lists.
const woff2Only: Plugin = {
  name: 'woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@fontsource/') || !id.endsWith('.css')) return;
    return code.replace(/,\s*url\([^)]+\.woff\)\s*format\('woff'\)/g, '');
  },
};

// The browser-tab and home-screen icons in public/ are for the website only; the app has its own icon.
const dropWebIcons: Plugin = {
  name: 'drop-web-icons',
  transformIndexHtml: html => html.replace(/\s*<link rel="(?:apple-touch-icon|icon)"[^>]*>/g, ''),
};

// `--mode app` builds only the game for the Capacitor app: no guide page and none of the archived art and music it shows.
export default defineConfig(({ mode }) => {
  const app = mode === 'app';
  return {
    base: './',
    plugins: [woff2Only, react(), ...(app ? [dropWebIcons] : [])],
    publicDir: app ? false : 'public',
    build: {
      outDir: app ? 'dist-app' : 'dist',
      rollupOptions: {
        input: {
          game: resolve(import.meta.dirname, 'index.html'),
          ...(app ? {} : { guide: resolve(import.meta.dirname, 'guide/index.html') }),
        },
      },
    },
  };
});
