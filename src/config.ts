/**
 * Adresse publique du site — SEUL endroit où elle est définie.
 * Lu par astro.config.mjs ; le reste du code passe par import.meta.env.BASE_URL
 * ou le helper url() de src/lib/url.ts.
 */
export const SITE = 'https://jfvandermousen.github.io';
export const BASE = '/marina';

/**
 * Site en construction : toutes les pages en `noindex` et pas de sitemap annoncé
 * dans robots.txt. Passer à `false` le jour du lancement (puis Search Console).
 * NB : on ne bloque pas les robots (Disallow) — ils doivent lire le `noindex`.
 */
export const EN_CONSTRUCTION = true;

// Passage au domaine perso (voir README « Passer au domaine perso ») :
// export const SITE = 'https://[domaine]';
// export const BASE = '/';
