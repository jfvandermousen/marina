/**
 * Adresse publique du site — SEUL endroit où elle est définie.
 * Lu par astro.config.mjs ; le reste du code passe par import.meta.env.BASE_URL
 * ou le helper url() de src/lib/url.ts.
 */
export const SITE = 'https://jfvandermousen.github.io';
export const BASE = '/marina';

// Passage au domaine perso (voir README « Passer au domaine perso ») :
// export const SITE = 'https://[domaine]';
// export const BASE = '/';
