import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import {
  analyser,
  optimiserEnJpeg,
  optimiserMemeFormat,
  slugifier,
  REGLAGES,
} from '../../scripts/lib/optimize.mjs';

async function image(w: number, h: number, format: 'jpeg' | 'png' = 'jpeg') {
  const img = sharp({
    create: { width: w, height: h, channels: 3, background: '#88aacc' },
  }).withExif({
    IFD0: { Make: 'Test' },
    IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '48/1 51/1 0/1' },
  });
  return format === 'png' ? img.png().toBuffer() : img.jpeg().toBuffer();
}

describe('slugifier', () => {
  it('produit des noms lisibles', () => {
    expect(slugifier('Empire des Lumières (2)')).toBe('empire-des-lumieres-2');
    expect(slugifier("L'été")).toBe('lete');
    expect(slugifier('***')).toBe('image');
  });
});

describe('optimiserEnJpeg', () => {
  it('réduit à 2800 px, retire EXIF/GPS, sort du JPEG sRGB', async () => {
    const { buffer, width, height } = await optimiserEnJpeg(await image(4000, 2000));
    expect(Math.max(width, height)).toBe(REGLAGES.coteMax);
    const meta = await sharp(buffer).metadata();
    expect(meta.format).toBe('jpeg');
    expect(meta.exif).toBeUndefined();
    expect(meta.space).toBe('srgb');
  });

  it('n’agrandit jamais', async () => {
    const { width, height } = await optimiserEnJpeg(await image(800, 600));
    expect([width, height]).toEqual([800, 600]);
  });
});

describe('optimiserMemeFormat / analyser', () => {
  it('conserve le format PNG et retire les métadonnées', async () => {
    const original = await image(3000, 1000, 'png');
    const avant = await analyser(original, original.length);
    expect(avant.tropGrande).toBe(true);
    expect(avant.aDesMetadonnees).toBe(true);
    const { buffer } = await optimiserMemeFormat(original);
    expect((await sharp(buffer).metadata()).format).toBe('png');
    const apres = await analyser(buffer, buffer.length);
    expect(apres).toMatchObject({ tropGrande: false, aDesMetadonnees: false });
  });
});
