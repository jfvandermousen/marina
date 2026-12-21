import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Champs texte facultatifs : Pages CMS écrit parfois une chaîne vide → undefined. */
const optionalText = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() !== '' ? v.trim() : undefined));

const oeuvres = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/oeuvres' }),
  schema: ({ image }) =>
    z.object({
      image: image(),
      titre: optionalText,
      date: z.preprocess(
        (v) => (v === '' || v === null ? undefined : v),
        z.coerce.date().optional(),
      ),
      technique: optionalText,
      /** Nom de la collection (série) : alimente le menu. Facultatif. */
      collection: optionalText,
      texte: optionalText,
      afficher_infos: z
        .boolean()
        .nullish()
        .transform((v) => v ?? false),
      mise_en_avant: z
        .boolean()
        .nullish()
        .transform((v) => v ?? false),
      publie: z
        .boolean()
        .nullish()
        .transform((v) => v ?? true),
    }),
});

/** reglages.json est un objet unique : on l'emballe dans une entrée d'id « reglages ». */
const reglages = defineCollection({
  loader: file('src/content/site/reglages.json', {
    parser: (text) => [{ id: 'reglages', ...JSON.parse(text) }],
  }),
  schema: z.object({
    nom: z.string().min(1),
    description: z.string().min(1),
    email: optionalText.pipe(z.email().optional()),
    instagram: optionalText,
  }),
});

const aPropos = defineCollection({
  loader: glob({ pattern: 'a-propos.md', base: './src/content/site' }),
  schema: z.object({
    titre: optionalText,
  }),
});

export const collections = { oeuvres, reglages, aPropos };
