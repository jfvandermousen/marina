import { describe, expect, it } from 'vitest';
import {
  accrocher,
  COLONNES_ORDINATEUR,
  COLONNES_TABLETTE,
  MOTIF_ORDINATEUR,
  MOTIF_TABLETTE,
  type Position,
} from '../../src/lib/accrochage';
import { listerCollections, slugifier } from '../../src/lib/content';

/** Rejoue le placement automatique de la grille : renvoie la rangée de chaque œuvre. */
function rangees(motif: readonly Position[], n: number): number[] {
  let rangee = 0;
  let fin = 0;
  return Array.from({ length: n }, (_, i) => {
    const [debut, largeur] = motif[i % motif.length]!;
    if (debut <= fin) rangee += 1;
    fin = debut + largeur - 1;
    return rangee;
  });
}

describe('motifs', () => {
  it.each([
    ['ordinateur', MOTIF_ORDINATEUR, COLONNES_ORDINATEUR],
    ['tablette', MOTIF_TABLETTE, COLONNES_TABLETTE],
  ] as const)('%s : chaque position tient dans la grille', (_, motif, cols) => {
    for (const [debut, largeur, decalage] of motif) {
      expect(debut).toBeGreaterThanOrEqual(1);
      expect(debut + largeur - 1).toBeLessThanOrEqual(cols);
      expect(decalage).toBeGreaterThanOrEqual(0);
      expect(decalage).toBeLessThanOrEqual(3);
    }
  });

  it.each([
    ['ordinateur', MOTIF_ORDINATEUR],
    ['tablette', MOTIF_TABLETTE],
  ] as const)('%s : jamais plus de 2 œuvres par rangée', (_, motif) => {
    const r = rangees(motif, motif.length * 3);
    const parRangee = r.reduce<Record<number, number>>((acc, x) => {
      acc[x] = (acc[x] ?? 0) + 1;
      return acc;
    }, {});
    expect(Math.max(...Object.values(parRangee))).toBeLessThanOrEqual(2);
  });
});

describe('accrocher', () => {
  it('fait tourner les motifs', () => {
    expect(accrocher(0, 2000).ordinateur).toBe(0);
    expect(accrocher(MOTIF_ORDINATEUR.length, 2000).ordinateur).toBe(0);
    expect(accrocher(MOTIF_TABLETTE.length + 1, 2000).tablette).toBe(1);
  });

  it("ne propose jamais de largeur supérieure à l'image", () => {
    expect(accrocher(3, 469).widths).toEqual([400, 469]);
    expect(Math.max(...accrocher(0, 2800).widths)).toBe(2000);
  });

  it('charge en priorité les deux premières œuvres seulement', () => {
    expect(accrocher(1, 1000).prioritaire).toBe(true);
    expect(accrocher(2, 1000).prioritaire).toBe(false);
  });
});

describe('collections', () => {
  it('slugifier', () => {
    expect(slugifier('Été 2024 — Série n°1')).toBe('ete-2024-serie-n-1');
    expect(slugifier('  Rêves  ')).toBe('reves');
  });

  it("listerCollections : ordre d'apparition, sans doublon ni vide", () => {
    expect(
      listerCollections([
        { collection: 'Rêves' },
        { collection: undefined },
        { collection: 'Villes' },
        { collection: 'rêves' },
      ]),
    ).toEqual([
      { nom: 'Rêves', slug: 'reves' },
      { nom: 'Villes', slug: 'villes' },
    ]);
  });
});
