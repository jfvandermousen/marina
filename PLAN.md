# PLAN — Portfolio Marina Ermanni

Légende : `- [ ]` à faire · `- [~]` en cours · `- [x]` terminé (avec résumé).

## Phase 1 — Socle

- [x] 1.1 Init Astro + TypeScript strict, `.nvmrc`, `engines`, `package-lock.json`
  - ✔ Astro 7.4.14, TS 6.0 (strictest), Node 24 (`.nvmrc`, `engines`), lock commité.
- [x] 1.2 `src/config.ts` (site + base, seul endroit) + `astro.config.mjs` + helper `src/lib/url.ts`
  - ✔ `SITE`/`BASE` uniquement dans `src/config.ts` ; `url()` + `BASE_URL` partout.
- [x] 1.3 Styles de base : `tokens.css`, `reset.css`, `global.css` (`.sr-only`, focus)
  - ✔ Tokens (couleurs, typo fluide `clamp()`, espacements, durées), reset, `.sr-only`, `:focus-visible`.
- [x] 1.4 Layout `Base.astro`, `SkipLink`, `Header`, `Footer`
  - ✔ `Base.astro` + SkipLink, Header (h1 = nom sur l'accueil), Footer.
- [x] 1.5 Outillage : ESLint (astro + jsx-a11y), Prettier, Stylelint (couleurs interdites hors tokens), Vitest
  - ✔ ESLint 10 + `eslint-plugin-jsx-a11y-x` (fork compatible), Prettier, Stylelint (hex/rgb… interdits hors tokens.css), Vitest.

## Phase 2 — Contenu et CMS

- [x] 2.1 `src/content.config.ts` (oeuvres, reglages, a-propos) avec Zod + `image()`
  - ✔ Schémas Zod ; champs vides de Pages CMS (`''`) → `undefined` ; `date: ''` géré.
- [x] 2.2 `src/lib/content.ts` (charge, filtre `publie`, tri inversible) + tests
  - ✔ `getOeuvres`/`getReglages`/`getAPropos` ; tri via `ORDRE_DATE` ; tests.
- [x] 2.3 `scripts/lib/optimize.mjs` (module partagé sharp) + tests
  - ✔ 2800 px max, JPEG q85, sRGB, aucune métadonnée ; variante « même format » pour la CI ; tests.
- [x] 2.4 `scripts/import-images.mjs` + manifeste + récapitulatif
  - ✔ Slug, fiche .md, `--date-fichier`, manifeste SHA-256, récapitulatif poids.
- [x] 2.5 `scripts/make-fixtures.mjs` (12 images) puis import
  - ✔ 12 fixtures (dont PNG et EXIF GPS) importées : 1,5 Mo → 427 Ko, GPS supprimé.
- [x] 2.6 `.pages.yml` (media, Œuvres, Réglages, À propos — en français)
  - ✔ Media `output: ../../assets/collages`, collection, Réglages (JSON), À propos (body rich-text).
- [x] 2.7 Vérification concrète du chemin média Pages CMS (fiche « comme Pages CMS » + build)
  - ✔ Fiche écrite comme Pages CMS (PNG 3600 px + EXIF, champs vides) → build OK, image résolue. À reconfirmer dans le vrai Pages CMS.

## Phase 3 — Grille

- [x] 3.1 `src/lib/layout.ts` (spans depuis le ratio, héros, constantes) + tests
  - ✔ Spans par ratio et point de rupture, héros 1/6 déterministe ou `mise_en_avant`, `sizes`/`widths` dérivés ; tests.
- [x] 3.2 `Galerie.astro` (ul/li, 12/6/2 colonnes, dense, `--gap`)
  - ✔ Container query, 2/6/12 colonnes, `dense`, `--gap` unique ; CSS des spans généré depuis layout.ts (data-attributes, compatibles CSP).
- [x] 3.3 `Oeuvre.astro` (`<Picture>` avif/webp/jpeg, `sizes`, eager/lazy, infos `.sr-only`, data-*)
  - ✔ `<Picture>` avif/webp + jpg, 3 eager/high, lazy ensuite, width/height, infos `.sr-only`, `data-*`.

## Phase 4 — Design

- [x] 4.1 Police serif auto-hébergée (@fontsource, latin, une graisse, préchargée)
  - ✔ Cormorant Garamond 500 latin (woff2 + woff), `swap`, préchargée, URL avec base. Fallback serif système.
- [x] 4.2 Couleurs (fond bleu ciel pâle), contrastes vérifiés ≥ 4,5:1
  - ✔ Fond `#f4f8fc` ; texte 14,4:1, texte atténué 6,5:1, liens/focus 6,5:1. Test automatique `tests/unit/contrast.test.ts`.
- [x] 4.3 Pied de page : e-mail obfusqué, Instagram, lien À propos ; page À propos conditionnelle
  - ✔ E-mail encodé en entités HTML (lisible par lecteurs d'écran), Instagram normalisé (`@pseudo` ou URL), `rel="noopener noreferrer"`. `/a-propos/` générée seulement si la bio a du texte (testé dans les deux cas, axe OK).

## Phase 5 — SEO et partage

- [x] 5.1 `SEO.astro` (title, description, canonical, OG, Twitter, og:image 1200×630)
  - ✔ og:image = première œuvre recadrée en JPEG 1200×630 (vérifié), URL absolue via `Astro.site`. 404 en `noindex`.
- [x] 5.2 JSON-LD (`Person`, `ImageGallery` / `VisualArtwork`)
  - ✔ `@graph` Person + ImageGallery ; VisualArtwork seulement pour les œuvres titrées (nom, image, technique, date, ancre `#oeuvre-…`). `<` échappé.
- [x] 5.3 Sitemap, `robots.txt` (endpoint), favicons SVG/PNG/Apple, page 404
  - ✔ `trailingSlash: 'always'` (supprimait un doublon dans le sitemap). robots.txt généré avec l'URL du sitemap. Favicon SVG (nuage sur ciel) + PNG 32 + Apple 180 (`npm run favicons`). 404 « Ceci n'est pas une page. »
- [x] 5.4 `scripts/check-base.mjs` (post-build : échoue si un lien interne ignore le base)
  - ✔ Lancé par `npm run build`. Contrôle href/src/srcset/content/url()/sitemap/robots. Testé : un `href="/a-propos/"` injecté fait échouer le build (exit 1).

## Phase 6 — Accessibilité

- [x] 6.1 Tests axe-core (Playwright) sur toutes les pages
  - ✔ `tests/e2e/a11y.spec.ts` : accueil, À propos (si générée), 404 — WCAG 2.2 AA, 0 violation. + skip link, h1 unique, console sans erreur CSP.
- [x] 6.2 Vérification 320 / 375 / 768 / 1280 / 1920 px et zoom 200 %
  - ✔ Pas de défilement horizontal aux 5 largeurs ni à 200 % (tests e2e). Captures : `node scripts/screenshots.mjs` (preview lancé). Panoramique desktop passé à 9 col. pour s'emboîter avec les portraits. Réglage fin à refaire avec les vraies œuvres.
- [x] 6.3 Lighthouse local (budgets)
  - ✔ `lighthouserc.json` (mobile, 3 passes) : 100/100/100/100, LCP 1,28 s, CLS 0, TBT 0 (INP non mesurable en labo → TBT). À remesurer avec les vraies images. `astro preview --ignore-lock` requis (Astro 7 = serveur unique en démon).

## Phase 7 — Sécurité

- [x] 7.1 CSP meta (support natif Astro, hashes), referrer, liens externes
  - ✔ `security.csp` d'Astro : `default-src 'self'`, hashes SHA-256 auto, aucun `unsafe-*` ; spans via data-attributes (pas de style inline). Aucune ressource tierce. Test e2e : 0 erreur CSP en console.
- [x] 7.2 Dependabot (npm + actions, groupé, hebdo)
  - ✔ `.github/dependabot.yml` : npm (groupes astro / outillage / production) + github-actions, le lundi. Les SHA épinglés des actions seront mis à jour par Dependabot.

## Phase 8 — CI et déploiement

- [x] 8.1 `scripts/optimize-images.mjs` (images > 2800 px ou > 2 Mo)
  - ✔ `scripts/optimize-images.mjs` : idempotent (2ᵉ passage = aucune modification).
- [x] 8.2 `ci.yml` (lint, check, tests, build, check-base, axe, LHCI, npm audit)
  - ✔ PR + `workflow_call(ref)` (push hors main retiré le 2026-12-19 : doublon). `permissions: {}` global, `contents: read` au job, SHA épinglés, `persist-credentials: false`. Chaîne complète rejouée en local : OK. Validé sur GitHub.
- [x] 8.3 `deploy.yml` (optimize-images → CI → build → deploy-pages, concurrency, SHA épinglés)
  - ✔ push main + `workflow_dispatch`, `concurrency: pages`. optimize-images (seul `contents: write`) → CI réutilisée sur le SHA recommité → `withastro/action` v6.1.4 → `deploy-pages` v5.0.1. Anti-boucle : GITHUB_TOKEN + idempotence + garde acteur bot. YAML validé ; actionlint non lancé ; pas encore exécuté sur GitHub.

## Phase 9 — Documentation

- [x] 9.1 `README.md` (dont « Passer au domaine perso »)
  - ✔ Installation, scripts, structure, réglages de la grille, images, mise en ligne, domaine perso (5 étapes, IP GitHub Pages), sécurité.
- [x] 9.2 `GUIDE-ARTISTE.md`
  - ✔ Connexion par l'invitation, ajout, champs, mise en avant, cacher/supprimer, À propos, réglages, délai 2–3 min. Contient `[PRÉNOM À COMPLÉTER]`.
- [x] 9.3 `CLAUDE.md` à jour
  - ✔ Lecture PLAN/NEXT-STEPS en début de session, méthode, décisions (dont `frame-ancestors` en meta), structure, commandes, reste à faire.
- [x] 9.4 Allègement de l'outillage (2026-12-18)
  - ✔ Retrait de Playwright, axe, Lighthouse CI (`tests/e2e`, `playwright.config.ts`, `lighthouserc.json`, `scripts/screenshots.mjs`, étapes CI). `node_modules` : 486 → 272 Mo. Vérifs a11y/perf désormais manuelles (README). Les étapes 6.1, 6.3 et 8.2 ne sont plus automatisées.

- [x] 9.5 Interrupteur « en construction » + repo public + Pages (2026-12-18)
  - ✔ `EN_CONSTRUCTION` dans `src/config.ts` : `noindex` partout, pas de sitemap dans robots.txt (pas de `Disallow`, pour que le `noindex` soit lu). Repo public, Pages en « GitHub Actions », workflows en écriture.

- [x] 9.6 Retrait d'ESLint et Stylelint (2026-12-18)
  - ✔ 9 dépendances et 2 fichiers de config en moins ; `npm run lint` = `prettier --check`. Restent : Prettier, Vitest, astro check, build + check-base. L'étape 1.5 n'est plus d'actualité.

## Phase 10 — Effets (plus tard)

- [ ] 10.1 Lightbox `<dialog>` accessible (piège de focus, Échap, retour du focus)
- [ ] 10.2 Apparitions au scroll (transform/opacity, reduced-motion)
- [ ] 10.3 Transitions de page

## Phase 11 — Domaine perso (plus tard)

- [ ] 11.1 `src/config.ts` + `public/CNAME` (une PR)
- [ ] 11.2 DNS, vérification du domaine GitHub, Enforce HTTPS, Search Console
