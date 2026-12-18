#!/usr/bin/env node
/**
 * Étape CI : optimise les images ajoutées via Pages CMS (qui ne passent pas
 * par le script d'import). Traite dans src/assets/collages/ les images :
 *   - de plus de 2800 px sur le grand côté, ou
 *   - de plus de 2 Mo, ou
 *   - contenant des métadonnées (EXIF/GPS/XMP/IPTC).
 * Le format et le nom de fichier sont conservés (les fiches y font référence).
 * Idempotent : une image déjà optimisée n'est pas réécrite (évite la perte de
 * qualité par recompressions successives).
 */
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyser, formaterPoids, optimiserMemeFormat } from './lib/optimize.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dossier = path.join(racine, process.argv[2] ?? 'src/assets/collages');
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/** Un gain de poids inférieur à ce seuil ne justifie pas de réécrire l'image. */
const GAIN_MIN = 0.1;

let modifiees = 0;
for (const nom of (await readdir(dossier)).sort()) {
  if (!EXTENSIONS.includes(path.extname(nom).toLowerCase())) continue;
  const chemin = path.join(dossier, nom);
  const original = await readFile(chemin);
  const a = await analyser(original, original.length);
  if (!a.tropGrande && !a.tropLourde && !a.aDesMetadonnees) continue;

  const { buffer, width, height } = await optimiserMemeFormat(original);
  const gainSuffisant = buffer.length < original.length * (1 - GAIN_MIN);
  if (!a.tropGrande && !a.aDesMetadonnees && !gainSuffisant) continue;

  await writeFile(chemin, buffer);
  modifiees++;
  const raisons = [
    a.tropGrande && 'trop grande',
    a.tropLourde && 'trop lourde',
    a.aDesMetadonnees && 'métadonnées',
  ]
    .filter(Boolean)
    .join(', ');
  console.log(
    `✓ ${nom} (${raisons}) : ${a.width}×${a.height} ${formaterPoids(original.length)} → ${width}×${height} ${formaterPoids(buffer.length)}`,
  );
}

console.log(modifiees ? `${modifiees} image(s) optimisée(s).` : 'Aucune image à optimiser.');
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `modifiees=${modifiees}\n`);
}
