#!/usr/bin/env node
/**
 * Génère 12 images de test aux ratios variés dans scripts/fixtures/.
 * Certaines sont volontairement très grandes, une est en PNG, une contient
 * de faux EXIF GPS (pour vérifier leur suppression).
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dossier = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
await mkdir(dossier, { recursive: true });

// [nom, largeur, hauteur, couleur ciel, couleur sol]
const images = [
  ['Ciel et pomme', 4000, 2667, '#9ec9ea', '#3d5a3a'], // paysage 3:2
  ['La fenêtre', 2400, 3600, '#b8d8f0', '#7a5c44'], // portrait 2:3
  ['Chapeau melon', 3000, 3000, '#cfe3f3', '#2b2b2b'], // carré
  ['Horizon double', 5400, 1800, '#88b8e0', '#c9b48a'], // panoramique 3:1
  ['Nuage en cage', 3840, 2160, '#a9cde9', '#5e4b3c'], // 16:9
  ['Oiseau de jour', 2160, 3840, '#d9ebf7', '#3e5468'], // 9:16
  ['Pipe absente', 2000, 2500, '#c2dcf0', '#8a3b2e'], // 4:5
  ['Rocher suspendu', 1800, 1700, '#94c1e6', '#6b6b6b'], // ~carré, petite
  ['Rideaux', 3200, 2400, '#e3eff9', '#4f2d4a'], // 4:3
  ['Les amants', 1500, 2250, '#bcd6ec', '#22344a'], // portrait, petite
  ['Empire des lumières', 6000, 2000, '#2a3d5c', '#e8d38a'], // panoramique
  ['Golconde', 2800, 2100, '#a6cbe8', '#7d7468'], // 4:3 pile 2800
];

for (const [i, [nom, w, h, ciel, sol]] of images.entries()) {
  const r = Math.min(w, h) * 0.18;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${ciel}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect y="${h * 0.72}" width="100%" height="${h * 0.28}" fill="${sol}"/>
    <ellipse cx="${w * 0.3}" cy="${h * 0.25}" rx="${r * 1.6}" ry="${r * 0.7}" fill="#ffffff" opacity="0.9"/>
    <circle cx="${w * 0.62}" cy="${h * 0.5}" r="${r}" fill="${sol}"/>
    <text x="${w * 0.05}" y="${h * 0.95}" font-family="serif" font-size="${r * 0.5}" fill="#ffffff">${i + 1}</text>
  </svg>`;
  let img = sharp(Buffer.from(svg));
  const fichier = path.join(dossier, `${nom}${i === 7 ? '.png' : '.jpg'}`);
  if (i === 7) {
    await img.png().toFile(fichier);
  } else if (i === 0) {
    await img
      .withExif({
        IFD0: { Make: 'TestCam', Model: 'Fixture' },
        IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '50/1 50/1 0/1' },
      })
      .jpeg({ quality: 95 })
      .toFile(fichier);
  } else {
    await img.jpeg({ quality: 95 }).toFile(fichier);
  }
  console.log(`${path.basename(fichier)} (${w}×${h})`);
}
