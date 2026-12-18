import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:content', () => ({
  getCollection: vi.fn(),
  getEntry: vi.fn(),
  render: vi.fn(),
}));

const { comparerOeuvres, normaliserInstagram } = await import('../../src/lib/content');

const d = (s: string) => new Date(s);

describe('comparerOeuvres', () => {
  const entrees = [
    { id: 'b-sans-date' },
    { id: 'ancienne', date: d('2020-01-01') },
    { id: 'a-sans-date' },
    { id: 'recente', date: d('2024-05-01') },
  ];

  it('plus récente d’abord, sans date à la fin triées par nom', () => {
    const ids = [...entrees].sort((a, b) => comparerOeuvres(a, b, 'desc')).map((e) => e.id);
    expect(ids).toEqual(['recente', 'ancienne', 'a-sans-date', 'b-sans-date']);
  });

  it('le tri s’inverse facilement', () => {
    const ids = [...entrees].sort((a, b) => comparerOeuvres(a, b, 'asc')).map((e) => e.id);
    expect(ids).toEqual(['ancienne', 'recente', 'a-sans-date', 'b-sans-date']);
  });
});

describe('normaliserInstagram', () => {
  it.each(['@marina.collages', 'marina.collages', 'https://www.instagram.com/marina.collages/'])(
    '%s',
    (v) => {
      expect(normaliserInstagram(v)).toEqual({
        url: 'https://www.instagram.com/marina.collages/',
        label: '@marina.collages',
      });
    },
  );
  it('ignore une valeur vide ou invalide', () => {
    expect(normaliserInstagram(undefined)).toBeUndefined();
    expect(normaliserInstagram('pas valide !')).toBeUndefined();
  });
});
