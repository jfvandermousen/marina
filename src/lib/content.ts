/**
 * Couche d'accès aux données — la SEULE à lire `astro:content`.
 * Les composants reçoivent des objets déjà filtrés, triés et normalisés.
 */
import { getCollection, getEntry, render } from 'astro:content';
import type { ImageMetadata } from 'astro';

/** Ordre du tri par date : 'desc' = plus récente d'abord. Mettre 'asc' pour inverser. */
export const ORDRE_DATE: 'desc' | 'asc' = 'desc';

export const ALT_PAR_DEFAUT = 'Collage de Marina Ermanni';

export interface Oeuvre {
  id: string;
  image: ImageMetadata;
  alt: string;
  titre?: string | undefined;
  date?: Date | undefined;
  technique?: string | undefined;
  texte?: string | undefined;
  collection?: string | undefined;
  afficherInfos: boolean;
  miseEnAvant: boolean;
}

export interface Reglages {
  nom: string;
  description: string;
  email?: string | undefined;
  instagram?: { url: string; label: string } | undefined;
}

interface EntreeTriable {
  id: string;
  date?: Date | undefined;
}

/**
 * Tri : par date (ORDRE_DATE), les fiches sans date à la fin, triées par nom de fichier.
 */
export function comparerOeuvres(
  a: EntreeTriable,
  b: EntreeTriable,
  ordre: 'desc' | 'asc' = ORDRE_DATE,
): number {
  const da = a.date?.getTime();
  const db = b.date?.getTime();
  if (da !== undefined && db !== undefined && da !== db) {
    return ordre === 'desc' ? db - da : da - db;
  }
  if (da !== undefined && db === undefined) return -1;
  if (da === undefined && db !== undefined) return 1;
  return a.id.localeCompare(b.id, 'fr', { numeric: true });
}

/** Accepte « @pseudo », « pseudo » ou une URL complète. */
export function normaliserInstagram(valeur: string | undefined): Reglages['instagram'] {
  if (!valeur) return undefined;
  const v = valeur.trim();
  const m = v.match(/instagram\.com\/([^/?#]+)/i);
  const pseudo = (m?.[1] ?? v).replace(/^@/, '');
  if (!/^[\w.]+$/.test(pseudo)) return undefined;
  return { url: `https://www.instagram.com/${pseudo}/`, label: `@${pseudo}` };
}

export async function getOeuvres(): Promise<Oeuvre[]> {
  const entrees = await getCollection('oeuvres', ({ data }) => data.publie);
  return entrees
    .map(({ id, data }) => ({
      id,
      image: data.image,
      alt: data.titre ?? ALT_PAR_DEFAUT,
      titre: data.titre,
      date: data.date,
      technique: data.technique,
      texte: data.texte,
      collection: data.collection,
      afficherInfos: data.afficher_infos,
      miseEnAvant: data.mise_en_avant,
    }))
    .sort((a, b) => comparerOeuvres(a, b));
}

export async function getReglages(): Promise<Reglages> {
  const entree = await getEntry('reglages', 'reglages');
  if (!entree) throw new Error('src/content/site/reglages.json est introuvable.');
  const { nom, description, email, instagram } = entree.data;
  return { nom, description, email, instagram: normaliserInstagram(instagram) };
}

/** Renvoie la page « À propos » seulement si elle a un vrai contenu. */
export async function getAPropos() {
  const [entree] = await getCollection('aPropos');
  if (!entree || !entree.body || entree.body.trim() === '') return undefined;
  const { Content } = await render(entree);
  return { titre: entree.data.titre ?? 'À propos', Content };
}

export interface Collection {
  nom: string;
  slug: string;
}

/** « Été 2024 — Série n°1 » → « ete-2024-serie-n-1 ». */
export function slugifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Collections présentes dans les œuvres publiées, dans l'ordre de première
 * apparition (donc l'ordre des œuvres). Les noms identiques à la casse près
 * sont fusionnés ; le premier nom rencontré est gardé.
 */
export function listerCollections(oeuvres: Pick<Oeuvre, 'collection'>[]): Collection[] {
  const vues = new Map<string, Collection>();
  for (const { collection } of oeuvres) {
    if (!collection) continue;
    const slug = slugifier(collection);
    if (slug && !vues.has(slug)) vues.set(slug, { nom: collection, slug });
  }
  return [...vues.values()];
}
