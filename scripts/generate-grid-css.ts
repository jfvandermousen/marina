/**
 * Génère src/components/Galerie.grid.css à partir des constantes de src/lib/layout.ts,
 * pour que la logique des spans reste dans un seul fichier TS.
 * Pourquoi des data-attributes et pas des styles inline : la CSP interdit les
 * attributs style="" (pas de 'unsafe-inline').
 * Lancé automatiquement avant dev / build / check (scripts npm « pre* »).
 */
import { writeFileSync } from 'node:fs';
import { BREAKPOINTS, SPANS, type Breakpoint } from '../src/lib/layout.ts';

const ordre: Breakpoint[] = ['mobile', 'tablet', 'desktop'];
const abr: Record<Breakpoint, string> = { mobile: 'm', tablet: 't', desktop: 'd' };

const maxRow = Math.max(...Object.values(SPANS).flatMap((s) => ordre.map((bp) => s[bp].row)));

let css = `/* FICHIER GÉNÉRÉ par scripts/generate-grid-css.ts — ne pas modifier à la main.
   Pour régler la grille : src/lib/layout.ts */\n`;

for (const bp of ordre) {
  const { columns, rowUnit, minWidth } = BREAKPOINTS[bp];
  const a = abr[bp];
  const regles: string[] = [];
  regles.push(
    `.galerie__liste {
  grid-template-columns: repeat(${columns}, minmax(0, 1fr));
  grid-auto-rows: calc((100cqi - ${columns - 1} * var(--gap)) / ${columns} * ${rowUnit});
}`,
  );
  for (let c = 1; c <= columns; c++) {
    regles.push(`.galerie__liste > [data-c${a}='${c}'] { grid-column: span ${c}; }`);
  }
  for (let r = 1; r <= maxRow; r++) {
    regles.push(`.galerie__liste > [data-r${a}='${r}'] { grid-row: span ${r}; }`);
  }
  const bloc = regles.join('\n');
  css +=
    minWidth === 0
      ? `\n/* ${bp} */\n${bloc}\n`
      : `\n/* ${bp} */\n@container galerie (min-width: ${minWidth}px) {\n${bloc}\n}\n`;
}

writeFileSync(new URL('../src/components/Galerie.grid.css', import.meta.url), css);
console.log('Galerie.grid.css généré.');
