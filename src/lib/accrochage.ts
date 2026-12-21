/**
 * Présentation « Accrochage » : les œuvres sont accrochées comme sur un mur,
 * avec des largeurs et des décalages verticaux variés (asymétrie), sans
 * recadrage. Sur mobile : une colonne, pleine largeur.
 *
 * Les positions forment des motifs qui se répètent. Chaque position est
 * traduite en CSS par Accrochage.css via data-d (ordinateur) et data-t
 * (tablette) : pas de style inline (CSP).
 */

/** [colonne de départ, nombre de colonnes, niveau de décalage vertical 0-3] */
export type Position = readonly [debut: number, largeur: number, decalage: number];

/** Ordinateur : grille de 12 colonnes, motif de 7 œuvres (2 ou 1 par rangée). */
export const MOTIF_ORDINATEUR: readonly Position[] = [
  [1, 5, 0],
  [8, 4, 3],
  [2, 4, 0],
  [7, 5, 2],
  [4, 6, 0],
  [1, 4, 1],
  [7, 3, 3],
];

/** Tablette : grille de 8 colonnes, motif de 4 œuvres. */
export const MOTIF_TABLETTE: readonly Position[] = [
  [1, 5, 0],
  [6, 3, 2],
  [2, 4, 0],
  [6, 3, 3],
];

export const COLONNES_ORDINATEUR = 12;
export const COLONNES_TABLETTE = 8;

/** Points de rupture (px), identiques à Accrochage.css. */
export const RUPTURE_TABLETTE = 640;
export const RUPTURE_ORDINATEUR = 1024;
/** Largeur maximale du contenu (px), identique à --page-max (90rem). */
export const LARGEUR_MAX = 1440;

const LARGEURS_CANDIDATES = [400, 640, 900, 1200, 1600, 2000];

export interface Accroche {
  /** Index dans MOTIF_ORDINATEUR. */
  ordinateur: number;
  /** Index dans MOTIF_TABLETTE. */
  tablette: number;
  sizes: string;
  widths: number[];
  prioritaire: boolean;
}

function largeurs(largeurNaturelle: number): number[] {
  const w = LARGEURS_CANDIDATES.filter((l) => l < largeurNaturelle);
  return [...w, Math.min(largeurNaturelle, 2000)];
}

export function accrocher(index: number, largeurNaturelle: number): Accroche {
  const ordinateur = index % MOTIF_ORDINATEUR.length;
  const tablette = index % MOTIF_TABLETTE.length;
  const colsO = MOTIF_ORDINATEUR[ordinateur]![1];
  const colsT = MOTIF_TABLETTE[tablette]![1];
  const pctO = Math.round((colsO / COLONNES_ORDINATEUR) * 100);
  const pctT = Math.round((colsT / COLONNES_TABLETTE) * 100);
  const maxO = Math.round((colsO / COLONNES_ORDINATEUR) * LARGEUR_MAX);
  return {
    ordinateur,
    tablette,
    sizes: [
      `(min-width: ${LARGEUR_MAX}px) ${maxO}px`,
      `(min-width: ${RUPTURE_ORDINATEUR}px) ${pctO}vw`,
      `(min-width: ${RUPTURE_TABLETTE}px) ${pctT}vw`,
      '100vw',
    ].join(', '),
    widths: largeurs(largeurNaturelle),
    prioritaire: index < 2,
  };
}
