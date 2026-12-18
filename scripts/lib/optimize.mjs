/**
 * Module partagé d'optimisation d'images (script d'import + étape CI).
 * Réglages : 2800 px max sur le grand côté (jamais d'agrandissement), JPEG q85,
 * profil sRGB, AUCUNE métadonnée conservée (EXIF, GPS, XMP, IPTC).
 */
import sharp from 'sharp';

export const REGLAGES = Object.freeze({
  coteMax: 2800,
  qualiteJpeg: 85,
  poidsMax: 2 * 1024 * 1024,
});

export const EXTENSIONS_IMAGES = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.tif',
  '.tiff',
  '.heic',
  '.avif',
];

/** « Mon Collage (2).JPG » → « mon-collage-2 » */
export function slugifier(nom) {
  return (
    nom
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'image'
  );
}

/** Pipeline commun : orientation appliquée, redimension, sRGB, métadonnées retirées. */
function pipeline(entree) {
  return sharp(entree, { failOn: 'none' })
    .rotate() // applique l'orientation EXIF avant de la supprimer
    .resize({
      width: REGLAGES.coteMax,
      height: REGLAGES.coteMax,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .toColorspace('srgb')
    .withIccProfile('srgb'); // n'embarque QUE le profil sRGB (pas d'EXIF/XMP/IPTC)
}

/** Convertit n'importe quelle image en JPEG optimisé. */
export async function optimiserEnJpeg(entree) {
  const { data, info } = await pipeline(entree)
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: REGLAGES.qualiteJpeg, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

/**
 * Optimise en conservant le format d'origine (utile en CI : le chemin écrit
 * dans les fiches par Pages CMS ne doit pas changer d'extension).
 */
export async function optimiserMemeFormat(entree) {
  const meta = await sharp(entree).metadata();
  let p = pipeline(entree);
  switch (meta.format) {
    case 'png':
      p = p.png({ compressionLevel: 9, adaptiveFiltering: true });
      break;
    case 'webp':
      p = p.webp({ quality: REGLAGES.qualiteJpeg });
      break;
    default:
      p = p.jpeg({ quality: REGLAGES.qualiteJpeg, mozjpeg: true });
  }
  const { data, info } = await p.toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

/** Une image doit-elle passer par l'optimisation ? */
export async function analyser(entree, poids) {
  const meta = await sharp(entree).metadata();
  const w = meta.autoOrient?.width ?? meta.width ?? 0;
  const h = meta.autoOrient?.height ?? meta.height ?? 0;
  const tropGrande = Math.max(w, h) > REGLAGES.coteMax;
  const tropLourde = poids > REGLAGES.poidsMax;
  const aDesMetadonnees = Boolean(meta.exif || meta.xmp || meta.iptc);
  return { tropGrande, tropLourde, aDesMetadonnees, width: w, height: h };
}

export function formaterPoids(octets) {
  if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(0)} Ko`;
  return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
}
