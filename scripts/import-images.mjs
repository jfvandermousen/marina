#!/usr/bin/env node
/**
 * Import des images depuis un dossier local.
 *   npm run import -- "/chemin/vers/le/dossier" [--date-fichier]
 * Les originaux ne sont jamais modifiés. Chaque image produit :
 *   - src/assets/collages/<slug>.jpg (optimisée, sans métadonnées)
 *   - src/content/oeuvres/<slug>.md  (fiche avec le champ image)
 * Un manifeste (empreinte SHA-256 de l'original) évite les doublons.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, readdir, stat, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXTENSIONS_IMAGES, formaterPoids, optimiserEnJpeg, slugifier } from './lib/optimize.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER_IMAGES = path.join(racine, 'src/assets/collages');
const DOSSIER_FICHES = path.join(racine, 'src/content/oeuvres');
const MANIFESTE = path.join(racine, 'scripts/import-manifest.json');
/** Chemin tel que l'écrit Pages CMS (relatif à la fiche) : voir .pages.yml (media.output). */
const PREFIXE_IMAGE = '../../assets/collages';

const args = process.argv.slice(2);
const source = args.find((a) => !a.startsWith('--'));
const avecDate = args.includes('--date-fichier');

if (!source) {
  console.error('Usage : npm run import -- "/chemin/vers/le/dossier" [--date-fichier]');
  process.exit(1);
}

const manifeste = existsSync(MANIFESTE) ? JSON.parse(await readFile(MANIFESTE, 'utf8')) : {};
await mkdir(DOSSIER_IMAGES, { recursive: true });
await mkdir(DOSSIER_FICHES, { recursive: true });

const fichiers = (await readdir(path.resolve(source), { withFileTypes: true }))
  .filter((f) => f.isFile() && EXTENSIONS_IMAGES.includes(path.extname(f.name).toLowerCase()))
  .map((f) => f.name)
  .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));

/** Choisit un slug libre (ni image ni fiche existante). */
function slugLibre(base) {
  let slug = base;
  for (
    let n = 2;
    existsSync(path.join(DOSSIER_IMAGES, `${slug}.jpg`)) ||
    existsSync(path.join(DOSSIER_FICHES, `${slug}.md`));
    n++
  ) {
    slug = `${base}-${n}`;
  }
  return slug;
}

let importees = 0;
let ignorees = 0;
let poidsAvant = 0;
let poidsApres = 0;

for (const nom of fichiers) {
  const chemin = path.join(path.resolve(source), nom);
  const original = await readFile(chemin);
  const empreinte = createHash('sha256').update(original).digest('hex');
  if (manifeste[empreinte]) {
    ignorees++;
    continue;
  }

  const slug = slugLibre(slugifier(path.parse(nom).name));
  try {
    const { buffer, width, height } = await optimiserEnJpeg(original);
    await writeFile(path.join(DOSSIER_IMAGES, `${slug}.jpg`), buffer);

    const lignes = ['---', `image: ${PREFIXE_IMAGE}/${slug}.jpg`];
    if (avecDate) {
      const { mtime } = await stat(chemin);
      lignes.push(`date: ${mtime.toISOString().slice(0, 10)}`);
    }
    lignes.push('---', '');
    await writeFile(path.join(DOSSIER_FICHES, `${slug}.md`), lignes.join('\n'));

    manifeste[empreinte] = { source: nom, image: `${slug}.jpg`, importe: new Date().toISOString() };
    poidsAvant += original.length;
    poidsApres += buffer.length;
    importees++;
    console.log(`✓ ${nom} → ${slug}.jpg (${width}×${height}, ${formaterPoids(buffer.length)})`);
  } catch (e) {
    console.error(`✗ ${nom} : ${e instanceof Error ? e.message : e}`);
  }
}

await writeFile(MANIFESTE, `${JSON.stringify(manifeste, null, 2)}\n`);

console.log('\nRécapitulatif');
console.log(`  Images trouvées   : ${fichiers.length}`);
console.log(`  Importées         : ${importees}`);
console.log(`  Déjà importées    : ${ignorees}`);
if (importees > 0) {
  const gain = Math.round((1 - poidsApres / poidsAvant) * 100);
  console.log(`  Poids avant       : ${formaterPoids(poidsAvant)}`);
  console.log(`  Poids après       : ${formaterPoids(poidsApres)} (−${gain} %)`);
}
