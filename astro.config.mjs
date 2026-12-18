// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE, BASE } from './src/config.ts';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  integrations: [sitemap()],
  image: {
    // Pas d'images distantes : tout vient de src/assets.
    domains: [],
  },
  security: {
    // CSP en <meta> : Astro calcule les hashes des scripts/styles qu'il émet.
    // NB : frame-ancestors, report-uri et sandbox sont ignorés en balise meta.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        'upgrade-insecure-requests',
      ],
    },
  },
});
