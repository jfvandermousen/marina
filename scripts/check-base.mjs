#!/usr/bin/env node
/**
 * Vérification post-build : échoue si un lien interne ou une ressource
 * ignore le `base` (ex. href="/a-propos/" au lieu de "/marina/a-propos/").
 * Contrôle aussi les URL absolues du site (canonical, og:image, sitemap…).
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(racine, 'dist');
const config = await readFile(path.join(racine, 'src/config.ts'), 'utf8');
const SITE = config.match(/^export const SITE = '([^']+)'/m)?.[1];
const BASE = config.match(/^export const BASE = '([^']+)'/m)?.[1];
if (!SITE || !BASE) throw new Error('SITE/BASE introuvables dans src/config.ts');
const base = BASE.endsWith('/') ? BASE : `${BASE}/`;
const origine = new URL(SITE).origin;

async function* fichiers(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* fichiers(p);
    else if (/\.(html|xml|txt|css|webmanifest)$/.test(e.name)) yield p;
  }
}

const erreurs = [];
// href, src, srcset, content (meta), url(...) en CSS, <loc> du sitemap, lignes Sitemap:
const motifs = [
  /\s(?:href|src|action|poster|content)="([^"]*)"/g,
  /\ssrcset="([^"]*)"/g,
  /url\(\s*['"]?([^'")]+)['"]?\s*\)/g,
  /<loc>([^<]+)<\/loc>/g,
  /^Sitemap:\s*(\S+)/gm,
];

for await (const f of fichiers(dist)) {
  const texte = await readFile(f, 'utf8');
  for (const motif of motifs) {
    for (const m of texte.matchAll(motif)) {
      const valeurs = motif.source.includes('srcset')
        ? m[1].split(',').map((s) => s.trim().split(/\s+/)[0])
        : [m[1]];
      for (const v of valeurs) {
        if (!v) continue;
        let chemin;
        if (v.startsWith('//')) continue;
        if (v.startsWith('/')) chemin = v;
        else if (v.startsWith(origine)) chemin = new URL(v).pathname;
        else continue;
        if (!(chemin + '/').startsWith(base) && chemin !== base.slice(0, -1)) {
          erreurs.push(`${path.relative(dist, f)} : « ${v} » ne commence pas par ${base}`);
        }
      }
    }
  }
}

if (erreurs.length) {
  console.error(
    `✗ ${erreurs.length} lien(s) interne(s) ignorent le base :\n  ${erreurs.join('\n  ')}`,
  );
  process.exit(1);
}
console.log(`✓ Tous les liens internes respectent le base « ${base} ».`);
