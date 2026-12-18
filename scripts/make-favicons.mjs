#!/usr/bin/env node
/** Génère les favicons PNG (fallback + Apple) à partir de public/favicon.svg. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public');
const svg = path.join(pub, 'favicon.svg');
await sharp(svg, { density: 300 }).resize(32, 32).png().toFile(path.join(pub, 'favicon-32.png'));
await sharp(svg, { density: 600 })
  .resize(180, 180)
  .flatten({ background: '#9ec9ea' })
  .png()
  .toFile(path.join(pub, 'apple-touch-icon.png'));
console.log('Favicons générés.');
