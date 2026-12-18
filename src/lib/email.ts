/** Encode chaque caractère en entité HTML décimale (&#109;…). */
export function encoderEntites(texte: string): string {
  return Array.from(texte, (c) => `&#${c.codePointAt(0)};`).join('');
}
