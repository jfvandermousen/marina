# CLAUDE.md — Portfolio Marina Ermanni

**Au début de chaque session : lire `PLAN.md` puis `NEXT-STEPS.md`.**
Méthode : une étape de `PLAN.md` à la fois, sans sous-agents. Après chaque étape : `npm run build`,
corriger, cocher dans `PLAN.md` (avec une ligne de résumé), mettre à jour `NEXT-STEPS.md`.

## Projet

Portfolio offert à une artiste (collages surréalistes, esprit Magritte). Images au premier plan,
très peu de texte. 100 % statique sur GitHub Pages (`https://jfvandermousen.github.io/marina/`),
contenu géré par l'artiste dans Pages CMS (hébergé, invitation par e-mail).

Stack : Astro 7.4 · TypeScript 6 (`strictest`) · CSS natif + custom properties · content
collections (Zod, `image()`) · sharp · `@astrojs/sitemap` · Node 24.

## Décisions prises

- **SITE/BASE** : uniquement dans `src/config.ts`. Tout chemin interne passe par `url()`
  (`src/lib/url.ts`) ou `import.meta.env.BASE_URL`. `scripts/check-base.mjs` fait échouer le build
  sinon. `trailingSlash: 'always'`.
- **Images** : dans `src/assets/collages/` (pas `public/`). Originaux dans `creations/` (ignoré
  par Git : repo public, EXIF/GPS) → `npm run import -- creations`. `.pages.yml` → `media.output:
../../assets/collages` (chemin relatif à la fiche, résolu par `image()`).
- **Données** : seul `src/lib/content.ts` lit `astro:content`. Champs vides de Pages CMS (`''`)
  → `undefined` dans le schéma.
- **Grille** : logique dans `src/lib/layout.ts`. Le CSS des spans (`Galerie.grid.css`, gitignoré)
  est **généré** par `scripts/generate-grid-css.ts` (scripts npm `pre*`). Spans exprimés en
  data-attributes (`data-cm/rm/ct/rt/cd/rd`) car la CSP interdit les `style=""` inline. Hauteur de
  ligne = fraction de la largeur de colonne via `cqi` (container query `galerie`).
- **CSP** : `security.csp` d'Astro (meta + hashes). Pas de `unsafe-inline`. **`frame-ancestors`
  ne fonctionne pas en balise meta** (ni `report-uri`, ni `sandbox`) ; GitHub Pages ne permet pas
  d'en-têtes HTTP. La CSP n'est pas active en `astro dev` : tester sur `build` + `preview`.
- **En construction** : `EN_CONSTRUCTION` (`src/config.ts`) → `noindex` sur toutes les pages et
  robots.txt sans sitemap. Le passer à `false` au lancement, puis déclarer le site dans Search Console.
- **E-mail** : encodé en entités HTML (pas de JS).
- **Police** : Cormorant Garamond 500, sous-ensemble latin, `@fontsource`, préchargée.
- **TypeScript 6.0** et non 7 : `@astrojs/check` ne supporte pas encore 7.
- **`astro preview`** est un démon unique en Astro 7. Arrêter un preview resté actif :
  `npx astro preview stop`.
- **Allègement (2026-12-18)** : Playwright, axe et Lighthouse CI retirés (ils embarquaient
  Chrome). Accessibilité et performances se vérifient à la main (Lighthouse DevTools, axe DevTools)
  sur `build` + `preview`. Gardés : Prettier, Vitest, astro check.
  ESLint et Stylelint retirés aussi (même jour) : `npm run lint` = `prettier --check`. Sans
  Stylelint, rien n'empêche plus une couleur en dur : n'en écrire que dans `tokens.css`.
- **Optimisation CI** (`scripts/optimize-images.mjs`) : garde le format et le nom (les fiches y
  font référence), idempotente (seuil de gain 10 %), traite aussi les petites images qui ont des
  EXIF/GPS.
- **Workflows** : `deploy.yml` = optimize-images (seul job `contents: write`) → `ci.yml` en
  `workflow_call` sur le SHA recommité → `withastro/action` → `deploy-pages`. Actions épinglées
  par SHA (Dependabot les met à jour).
- **Page À propos** : route dynamique `src/pages/[page].astro`, générée seulement si
  `a-propos.md` a un contenu.

## Structure

```
src/config.ts · src/content.config.ts · src/lib/{content,layout,url,email,jsonld}.ts
src/components/{Galerie,Oeuvre,SEO,Header,Footer,SkipLink}.astro + Galerie.css
src/layouts/Base.astro · src/pages/{index,[page],404}.astro · src/pages/robots.txt.ts
src/styles/{tokens,reset,global}.css
scripts/{import-images,optimize-images,make-fixtures,make-favicons,check-base}.mjs
scripts/generate-grid-css.ts · scripts/lib/optimize.mjs
tests/unit/*.test.ts (Vitest)
.pages.yml · .github/workflows/{ci,deploy}.yml · .github/dependabot.yml
```

## Commandes

```sh
npm run dev | build | preview | check | lint | test
npm run import -- "/dossier" [--date-fichier]
npm run optimize-images | fixtures | favicons | grid-css
```

## Reste à faire

- Effets (phase 10) : lightbox `<dialog>` (piège de focus, Échap, retour du focus) alimentée par
  `.oeuvre__infos` et les `data-*` de `Oeuvre.astro` ; apparitions au scroll ; transitions. Uniquement
  `transform`/`opacity`, respect de `prefers-reduced-motion` (les durées des tokens passent à 0).
  Scripts minimes, en différé : la CSP les hashe automatiquement s'ils sont traités par Astro.
- Réglage fin de la grille avec les vraies œuvres.
- Domaine perso (phase 11) : voir README.
