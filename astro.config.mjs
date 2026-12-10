// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // The site's own domain, served by GitHub Pages at its root. The address
  // it had before, olivg92.github.io/portfolio-site/, redirects here.
  site: 'https://oguandalini.com',
  // Every page is a folder with an index.html, so links end with a slash and
  // GitHub Pages never answers them with a redirect first.
  trailingSlash: 'always',
  i18n: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    routing: {
      // English at the root, French under /fr/.
      prefixDefaultLocale: false,
    },
  },
  // The list of pages search engines read, sitemap-index.xml, named in
  // robots.txt. Each page comes with its other language, as the pages' own
  // hreflang links say. The 404 page and the CV's print-only pages stay out:
  // they ask not to be indexed.
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } },
      filter: (page) => !/^\/(404|(fr\/)?cv\/print)/.test(new URL(page).pathname),
    }),
  ],
  // The three faces of the film « D'un seul trait », served by this site
  // rather than by a font CDN: Inter Tight for every sentence and heading,
  // Instrument Serif for the name and the contact's last word, as the film
  // writes the name, and Geist Mono for the small labels in capitals, the
  // clock and the terminal transcripts. The files come from the Fontsource
  // packages, Latin subset only: it covers English and French. Astro adds the
  // preload links, and fallback faces sized like each font so the text does
  // not jump when it arrives.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter Tight',
      cssVariable: '--font-inter-tight',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Instrument Serif',
      cssVariable: '--font-instrument-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: ['@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'],
            weight: '400',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
