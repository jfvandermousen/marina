/** Vérifie les contrastes WCAG AA des couleurs définies dans tokens.css. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const token = (nom: string) => {
  const m = css.match(new RegExp(`--${nom}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!m) throw new Error(`token --${nom} introuvable`);
  return m[1]!;
};
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1! + 0.05) / (l2! + 0.05);
};

describe('contrastes (WCAG 2.2 AA)', () => {
  it.each([
    ['color-text', 'color-bg', 4.5],
    ['color-text-muted', 'color-bg', 4.5],
    ['color-accent', 'color-bg', 4.5],
    ['color-text', 'color-surface', 4.5],
    ['color-focus', 'color-bg', 3], // indicateur de focus : 3:1 (SC 1.4.11)
  ])('%s sur %s ≥ %s:1', (fg, bg, min) => {
    expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
  });
});
