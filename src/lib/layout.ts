/**
 * Calcul de la mise en page de la grille — indépendant du CSS.
 *
 * Principe : la grille a des cellules dont la hauteur est proportionnelle à la
 * largeur d'une colonne (ROW_UNIT). Une case de `col` colonnes × `row` lignes a
 * donc un ratio ≈ col / (row × ROW_UNIT). On classe chaque image selon son ratio
 * réel (largeur / hauteur) puis on lui attribue une taille par point de rupture.
 *
 * Les hauteurs « standard » sont alignées par point de rupture (4 lignes en
 * desktop, 3 en tablette) pour que grid-auto-flow: dense comble bien les trous.
 * Tout se règle avec les constantes ci-dessous.
 */

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';
export type Format =
  'panorama' | 'paysage' | 'carre' | 'portrait' | 'heros-paysage' | 'heros-portrait';

export interface Span {
  col: number;
  row: number;
}

/** Colonnes, rapport hauteur de ligne / largeur de colonne, et largeur min. (px). */
export const BREAKPOINTS: Record<
  Breakpoint,
  { columns: number; rowUnit: number; minWidth: number }
> = {
  mobile: { columns: 2, rowUnit: 0.5, minWidth: 0 },
  tablet: { columns: 6, rowUnit: 1, minWidth: 600 },
  desktop: { columns: 12, rowUnit: 1, minWidth: 1024 },
};

/** Seuils de ratio (largeur / hauteur). */
export const SEUILS = {
  panorama: 1.9, // au-dessus : panoramique
  paysage: 1.3, // au-dessus : paysage large
  portrait: 0.8, // en dessous : portrait
} as const;

/** Sans aucune mise en avant manuelle : une image sur HEROS_TOUS_LES devient héros. */
export const HEROS_TOUS_LES = 6;
/** Index de la première image héros automatique (0 = la première). */
export const HEROS_DECALAGE = 0;

/** Nombre d'images chargées en priorité (eager + fetchpriority high). */
export const NB_IMAGES_PRIORITAIRES = 3;

/** Taille de chaque format, par point de rupture. En mobile : pleine (2) ou demi (1) largeur. */
export const SPANS: Record<Format, Record<Breakpoint, Span>> = {
  'heros-paysage': {
    mobile: { col: 2, row: 3 },
    tablet: { col: 6, row: 4 },
    desktop: { col: 9, row: 6 },
  },
  'heros-portrait': {
    mobile: { col: 2, row: 5 },
    tablet: { col: 4, row: 6 },
    desktop: { col: 6, row: 8 },
  },
  panorama: {
    mobile: { col: 2, row: 2 },
    tablet: { col: 6, row: 3 },
    desktop: { col: 9, row: 4 },
  },
  paysage: {
    mobile: { col: 2, row: 3 },
    tablet: { col: 4, row: 3 },
    desktop: { col: 6, row: 4 },
  },
  carre: {
    mobile: { col: 2, row: 4 },
    tablet: { col: 3, row: 3 },
    desktop: { col: 4, row: 4 },
  },
  portrait: {
    mobile: { col: 1, row: 3 },
    tablet: { col: 2, row: 3 },
    desktop: { col: 3, row: 4 },
  },
};

/** Largeur maximale de la galerie en px (doit correspondre à --page-max). */
export const LARGEUR_MAX_PX = 1760;

/** Largeurs candidates pour le srcset. */
export const LARGEURS_SRCSET = [320, 480, 640, 800, 1024, 1280, 1600, 2000, 2400];

export function classerRatio(ratio: number): Exclude<Format, `heros-${string}`> {
  if (ratio > SEUILS.panorama) return 'panorama';
  if (ratio > SEUILS.paysage) return 'paysage';
  if (ratio < SEUILS.portrait) return 'portrait';
  return 'carre';
}

/**
 * Détermine le format d'une image.
 * - Si au moins une œuvre est mise en avant, seules celles-ci sont héros.
 * - Sinon, règle déterministe sur l'index (pas de hasard → rendu stable).
 */
export function formatPour(
  ratio: number,
  index: number,
  miseEnAvant: boolean,
  auMoinsUneMiseEnAvant: boolean,
): Format {
  const heros = auMoinsUneMiseEnAvant
    ? miseEnAvant
    : index >= HEROS_DECALAGE && (index - HEROS_DECALAGE) % HEROS_TOUS_LES === 0;
  if (heros) return ratio < 1 ? 'heros-portrait' : 'heros-paysage';
  return classerRatio(ratio);
}

/** Attribut `sizes` dérivé de la largeur réelle de la case à chaque point de rupture. */
export function sizesPour(format: Format): string {
  const parts: string[] = [];
  const d = SPANS[format].desktop.col / BREAKPOINTS.desktop.columns;
  const t = SPANS[format].tablet.col / BREAKPOINTS.tablet.columns;
  const m = SPANS[format].mobile.col / BREAKPOINTS.mobile.columns;
  parts.push(`(min-width: ${LARGEUR_MAX_PX}px) ${Math.ceil(d * LARGEUR_MAX_PX)}px`);
  parts.push(`(min-width: ${BREAKPOINTS.desktop.minWidth}px) ${Math.ceil(d * 100)}vw`);
  parts.push(`(min-width: ${BREAKPOINTS.tablet.minWidth}px) ${Math.ceil(t * 100)}vw`);
  parts.push(`${Math.ceil(m * 100)}vw`);
  return parts.join(', ');
}

/**
 * Largeurs du srcset : jusqu'à 2× la plus grande largeur affichée (écrans haute densité),
 * sans jamais dépasser la largeur de l'image source.
 */
export function widthsPour(format: Format, largeurSource: number): number[] {
  const maxAffiche = Math.max(
    (SPANS[format].desktop.col / BREAKPOINTS.desktop.columns) * LARGEUR_MAX_PX,
    // en mobile/tablette la case peut occuper tout l'écran d'une tablette (~1024 px)
    (SPANS[format].tablet.col / BREAKPOINTS.tablet.columns) * BREAKPOINTS.desktop.minWidth,
  );
  const plafond = Math.min(largeurSource, Math.ceil(maxAffiche * 2));
  const widths = LARGEURS_SRCSET.filter((w) => w < plafond);
  widths.push(plafond);
  return [...new Set(widths)];
}

export interface CaseGrille {
  format: Format;
  spans: Record<Breakpoint, Span>;
  sizes: string;
  widths: number[];
  prioritaire: boolean;
}

/** Calcule la mise en page complète d'une liste d'images. */
export function calculerGrille(
  images: ReadonlyArray<{ width: number; height: number; miseEnAvant: boolean }>,
): CaseGrille[] {
  const auMoinsUne = images.some((i) => i.miseEnAvant);
  return images.map((img, index) => {
    const format = formatPour(img.width / img.height, index, img.miseEnAvant, auMoinsUne);
    return {
      format,
      spans: SPANS[format],
      sizes: sizesPour(format),
      widths: widthsPour(format, img.width),
      prioritaire: index < NB_IMAGES_PRIORITAIRES,
    };
  });
}
