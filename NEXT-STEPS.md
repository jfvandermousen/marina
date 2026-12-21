# NEXT STEPS

_Mis à jour le 2026-12-18 — phases 1 à 9 terminées ; site en ligne « en construction » (9.5)._

## 1. Pour Claude Code

0. Branche `design-v2` (variante à valider, non fusionnée) : fond blanc, Italiana + Hanken
   Grotesk, présentation « Accrochage » (`Accrochage.astro`, `src/lib/accrochage.ts` : asymétrique
   sans recadrage, une colonne sur mobile, nom de l'œuvre sous l'image), menu des collections
   (champ `collection`, pages `/collections/<slug>/`). Collections « A/B/C » provisoires dans les
   fiches : à remplacer par les vrais noms. `Galerie.astro` reste disponible.

1. Premier run de `deploy.yml` (2026-12-18, repo privé) : optimisation, CI, build OK ; seul
   « Déployer » échoue (Pages non activé, normal). Après activation de Pages : vérifier le
   déploiement, un recommit d'images et l'absence de boucle.
2. Après le premier ajout réel dans Pages CMS : confirmer le chemin écrit par Pages CMS
   (`image: ../../assets/collages/…`), les miniatures dans la liste et le nom de fichier généré.
3. Avec les vraies œuvres : régler `SPANS` / `SEUILS` dans `src/lib/layout.ts` (trous de la
   grille), puis vérifier à la main sur `build` + `preview` : largeurs 320→1920 px, zoom 200 %,
   Lighthouse DevTools (mobile), axe DevTools.
4. ✔ (2026-12-19) Œuvres de test supprimées ; 20 vraies œuvres importées depuis `creations/`
   (dossier ignoré par Git : originaux jamais publiés). Fiches `1.md`…`20.md` sans titre ni date
   (tri par nom). Images 469 à 2000 px de large (la 16 est petite).
5. Phase 10 — effets : lightbox `<dialog>` d'abord, puis apparitions au scroll, puis transitions.

## 2. Pour moi

- Travail à distance (jusqu'à début janvier 2027) : sessions cloud sur claude.ai/code, repo
  `jfvandermousen/marina`. `.claude/settings.json` lance `npm ci` au démarrage d'une session cloud.

- Vérifier une fois à la main l'accessibilité et Lighthouse (DevTools) avant la mise en ligne
  (les tests automatiques axe/Lighthouse ont été retirés).
- Lancer `actionlint` sur `.github/workflows/` (je n'ai pas pu le télécharger).
- Connecter le repo sur app.pagescms.org et inviter l'artiste par e-mail.
- Au lancement : `EN_CONSTRUCTION = false` dans `src/config.ts`, puis déclarer
  `https://jfvandermousen.github.io/marina/` dans Google Search Console.
- Nouvelles images : les déposer dans `creations/` puis `npm run import -- creations`.
- Compléter titres, dates et techniques des 20 œuvres (Pages CMS ou fiches `.md`).
- Remplir `reglages.json` (e-mail, Instagram) et `a-propos.md`, ou laisser l'artiste le faire.
- Remplacer `[PRÉNOM À COMPLÉTER]` dans `GUIDE-ARTISTE.md`.
- Valider le design : police Cormorant Garamond 500, fond ciel `#f4f8fc`, favicon (nuage).

## 3. Questions ouvertes et idées

- Nom des fiches créées dans Pages CMS : `AAAA-MM-JJ-HHMMSS.md` (toujours unique). Un nom basé
  sur le titre serait plus lisible, mais le titre est facultatif. À revoir après essai.
- Les images carrées « héros » utilisent le format héros paysage (recadrage). Faut-il un format
  héros carré ?
- Lightbox : navigation précédent/suivant au clavier et par balayage ? Afficher les infos
  seulement si `afficher_infos` ?
- Apparitions au scroll : fondu léger via `IntersectionObserver`, ou en CSS pur avec
  `animation-timeline: view()` (sans JS, mais support navigateur partiel) ?
- Thème sombre (`prefers-color-scheme`) : les tokens sont prêts à recevoir une variante.
- Statistiques respectueuses de la vie privée, sans cookies (GoatCounter, Plausible…) si besoin
  un jour. Il faudra alors ajouter le domaine à la CSP.
