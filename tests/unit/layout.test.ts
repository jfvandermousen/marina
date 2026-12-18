import { describe, expect, it } from 'vitest';
import {
  BREAKPOINTS,
  HEROS_TOUS_LES,
  NB_IMAGES_PRIORITAIRES,
  SPANS,
  calculerGrille,
  classerRatio,
  formatPour,
  sizesPour,
  widthsPour,
  type Breakpoint,
} from '../../src/lib/layout';

describe('classerRatio', () => {
  it.each([
    [3, 'panorama'],
    [1.5, 'paysage'],
    [1, 'carre'],
    [1.3, 'carre'],
    [0.8, 'carre'],
    [0.66, 'portrait'],
  ])('ratio %s → %s', (ratio, attendu) => {
    expect(classerRatio(ratio)).toBe(attendu);
  });
});

describe('formatPour', () => {
  it('sans mise en avant : une image sur HEROS_TOUS_LES devient héros, de façon déterministe', () => {
    const heros = Array.from({ length: 24 }, (_, i) => formatPour(1.5, i, false, false)).map((f) =>
      f.startsWith('heros'),
    );
    expect(heros.filter(Boolean)).toHaveLength(24 / HEROS_TOUS_LES);
    expect(heros[0]).toBe(true);
  });

  it('avec au moins une mise en avant : seules celles-ci sont héros', () => {
    expect(formatPour(1.5, 0, false, true)).toBe('paysage');
    expect(formatPour(1.5, 3, true, true)).toBe('heros-paysage');
    expect(formatPour(0.7, 3, true, true)).toBe('heros-portrait');
  });
});

describe('SPANS', () => {
  const bps = Object.keys(BREAKPOINTS) as Breakpoint[];
  it('aucune case ne dépasse le nombre de colonnes', () => {
    for (const spans of Object.values(SPANS)) {
      for (const bp of bps) expect(spans[bp].col).toBeLessThanOrEqual(BREAKPOINTS[bp].columns);
    }
  });
  it('en mobile, seulement pleine largeur ou demi-largeur', () => {
    for (const spans of Object.values(SPANS)) expect([1, 2]).toContain(spans.mobile.col);
  });
});

describe('sizesPour / widthsPour', () => {
  it('sizes suit la largeur de la case', () => {
    expect(sizesPour('portrait')).toContain('25vw');
    expect(sizesPour('portrait').endsWith('50vw')).toBe(true);
    expect(sizesPour('paysage').endsWith('100vw')).toBe(true);
  });
  it('widths ne dépasse jamais la largeur source', () => {
    expect(Math.max(...widthsPour('heros-paysage', 900))).toBe(900);
    expect(widthsPour('portrait', 2800).every((w) => w <= 2800)).toBe(true);
  });
});

describe('calculerGrille', () => {
  it('marque les premières images comme prioritaires', () => {
    const g = calculerGrille(
      Array.from({ length: 6 }, () => ({ width: 1200, height: 800, miseEnAvant: false })),
    );
    expect(g.filter((c) => c.prioritaire)).toHaveLength(NB_IMAGES_PRIORITAIRES);
    expect(g[0]!.prioritaire).toBe(true);
  });
});
