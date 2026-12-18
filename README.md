# Marina Ermanni — portfolio

Site statique (Astro 7, zéro JS client) des collages de Marina Ermanni, hébergé sur GitHub Pages
et géré par l'artiste avec [Pages CMS](https://app.pagescms.org).

Adresse actuelle : <https://jfvandermousen.github.io/marina/>

## Installation

```sh
nvm use          # Node 24 (.nvmrc)
npm ci
npm run dev      # http://localhost:4321/marina/
```

## Scripts

| Commande                                        | Rôle                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`                                   | Serveur de développement (la CSP n'y est pas active)                               |
| `npm run build`                                 | Build dans `dist/` + vérification que tous les liens internes respectent le `base` |
| `npm run preview`                               | Sert `dist/`                                                                       |
| `npm run check`                                 | `astro check` (TypeScript strict)                                                  |
| `npm run lint` / `npm run format`               | Prettier (vérification / correction de la mise en forme)                           |
| `npm test`                                      | Tests unitaires Vitest (grille, données, images, contrastes)                       |
| `npm run import -- "/dossier" [--date-fichier]` | Importe des images depuis le disque (voir plus bas)                                |
| `npm run optimize-images`                       | Optimise `src/assets/collages/` (lancé par la CI)                                  |
| `npm run fixtures`                              | Génère 12 images de test dans `scripts/fixtures/`                                  |
| `npm run favicons`                              | Régénère les PNG depuis `public/favicon.svg`                                       |

> Accessibilité et performances : vérification manuelle sur le build (`npm run build && npm run
preview`), avec Lighthouse (onglet de Chrome DevTools, mode mobile) et l'extension axe DevTools.
> Vérifier aussi 320 / 768 / 1920 px et le zoom 200 % (pas de défilement horizontal), et la
> console (aucune erreur CSP). La CSP n'est pas active en `npm run dev`.

## Structure

```
src/
  config.ts               SITE et BASE — seul endroit où l'adresse du site est définie
  content.config.ts       schémas des contenus (Zod)
  content/oeuvres/*.md    une fiche par œuvre (écrite par Pages CMS ou le script d'import)
  content/site/           reglages.json, a-propos.md
  assets/collages/        toutes les images (optimisées par Astro au build)
  lib/content.ts          SEULE couche d'accès aux données (filtre, tri, normalisation)
  lib/layout.ts           calcul de la grille (spans, sizes, srcset) — réglages ici
  lib/url.ts              helper url() basé sur BASE_URL
  components/             Galerie (présentation remplaçable), Oeuvre, SEO, Header, Footer…
  styles/tokens.css       design tokens (seul fichier avec des couleurs en dur)
scripts/                  import, optimisation, fixtures, check-base, génération du CSS de grille
tests/unit                Vitest
.pages.yml                configuration Pages CMS
```

Principe : **contenu** (fiches, réglages, images) ↔ **données** (`lib/content.ts`) ↔
**mise en page** (`lib/layout.ts`) ↔ **présentation** (composants + CSS). Changer de design ne
touche jamais aux fiches ni à `.pages.yml`. Une autre présentation (une œuvre à la fois,
masonry…) = un nouveau composant qui reçoit la même liste `oeuvres`.

## Régler la grille

Tout est dans **`src/lib/layout.ts`** :

- `SEUILS` : ratios qui séparent panorama / paysage / carré / portrait ;
- `SPANS` : colonnes × lignes de chaque format, par point de rupture (mobile 2 col., tablette 6,
  desktop 12) ;
- `HEROS_TOUS_LES`, `HEROS_DECALAGE` : fréquence des images « héros » automatiques (ignorée dès
  qu'une œuvre a `mise_en_avant: true`) ;
- `NB_IMAGES_PRIORITAIRES` : images chargées en priorité ;
- `BREAKPOINTS` : colonnes, hauteur de ligne relative et largeurs de bascule.

Le CSS des spans (`src/components/Galerie.grid.css`) est **généré** depuis ces constantes
(`npm run grid-css`, lancé automatiquement avant `dev`, `build` et `check`). Il utilise des
data-attributes plutôt que des styles inline, car la CSP interdit `style=""`.

Autres réglages : l'espacement unique `--gap` dans `tokens.css` ; `cover`/`contain` avec la
constante `AJUSTEMENT` dans `Oeuvre.astro` ; l'ordre de tri avec `ORDRE_DATE` dans
`lib/content.ts`.

## Images

### Import depuis le disque

Déposer les originaux dans `creations/` (à la racine, **ignoré par Git** : le repo est public et
les originaux peuvent contenir des métadonnées), puis :

```sh
npm run import -- creations                  # sans date
npm run import -- creations --date-fichier   # date = date de modification du fichier
```

Les originaux ne sont jamais modifiés. Chaque image est réduite à 2800 px max (sans
agrandissement), convertie en JPEG q85 sRGB, **débarrassée de toutes ses métadonnées (EXIF, GPS)**,
puis écrite dans `src/assets/collages/<slug>.jpg` avec une fiche `src/content/oeuvres/<slug>.md`.
`scripts/import-manifest.json` (empreintes SHA-256) évite les doublons.

### Images ajoutées par l'artiste

Pages CMS les dépose telles quelles. Au déploiement, `optimize-images` réduit et recompresse
celles qui font plus de 2800 px ou plus de 2 Mo, ou qui contiennent des métadonnées, **en gardant
le même format et le même nom** (les fiches y font référence), puis recommite.

### Chemin des images dans Pages CMS

`.pages.yml` → `media.output: ../../assets/collages`. Pages CMS écrit donc
`image: ../../assets/collages/x.jpg` dans la fiche, chemin relatif résolu par le helper `image()`
d'Astro. Vérifié au build avec une fiche écrite à la main au même format ; **à reconfirmer lors du
premier ajout réel dans Pages CMS.**

## Mise en ligne

1. Créer le repo `jfvandermousen/marina` et pousser `main`.
2. **Settings > Pages > Source** : « GitHub Actions ».
3. **Settings > Actions > General > Workflow permissions** : « Read and write permissions »
   (nécessaire au recommit des images optimisées ; les jobs déclarent quand même leurs
   permissions minimales).
4. Connecter le repo sur <https://app.pagescms.org>, puis inviter l'artiste par e-mail
   depuis les réglages de collaboration du projet. Elle n'a pas besoin de compte GitHub.
5. Au lancement : passer `EN_CONSTRUCTION` à `false` dans `src/config.ts` (tant qu'il vaut
   `true`, toutes les pages sont en `noindex`), puis déclarer
   `https://jfvandermousen.github.io/marina/` dans Google Search Console.

Workflows :

- `ci.yml` : PR et branches hors `main` (lint, types, tests, build, `npm audit`) ;
- `deploy.yml` : push sur `main` → optimisation des images → CI → build → déploiement.

## Passer au domaine perso

Les étapes 1 et 2 tiennent dans une seule pull request.

1. **`src/config.ts`** : remplacer par la configuration commentée.
   ```ts
   export const SITE = 'https://mondomaine.fr';
   export const BASE = '/';
   ```
2. **`public/CNAME`** : un fichier contenant seulement le domaine, par ex. `mondomaine.fr`.
3. **DNS chez le registrar** :
   - `A` sur `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` sur `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`,
     `2606:50c0:8003::153`
   - `CNAME` sur `www` → `jfvandermousen.github.io`
4. **GitHub** : vérifier le domaine dans les paramètres du compte (**Settings > Pages >
   Add a domain**, enregistrement `TXT` à créer chez le registrar). Cela protège contre le
   détournement du domaine. Puis, dans le repo, **Settings > Pages > Custom domain** : saisir le
   domaine et activer **Enforce HTTPS** (une fois le certificat émis).
5. **Google Search Console** : ajouter la nouvelle propriété et utiliser l'outil de changement
   d'adresse. L'ancienne adresse `jfvandermousen.github.io/marina/` redirige automatiquement vers
   le domaine.

Vérifier les IP sur la documentation GitHub (« Managing a custom domain for your GitHub Pages
site ») au moment du changement. Avec `BASE = '/'`, `robots.txt` sera à la racine du domaine et
pris en compte par les moteurs (sous `/marina/`, il est ignoré).

## Sécurité

- CSP en `<meta>` générée par Astro (`security.csp`) : `default-src 'self'`, hashes, aucun
  `unsafe-inline`. `frame-ancestors` n'est pas utilisable en balise meta (GitHub Pages ne permet
  pas d'en-têtes HTTP).
- Aucune ressource tierce (police auto-hébergée, pas d'analytics).
- Actions épinglées par SHA, permissions par job, Dependabot hebdomadaire groupé.
