// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://gamvou.github.io',
  base: '/leonelgamvou',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Exclut la page 404 et les redirections des anciennes adresses.
      filter: (page) => !/\/404\/?$/.test(page) && !/\.html$/.test(page) && !/\/leonelgamvou\/(en|projets|recherche|formation|distinctions)\//.test(page),
      i18n: { defaultLocale: 'en', locales: { en: 'en-CA', fr: 'fr-CA' } },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
