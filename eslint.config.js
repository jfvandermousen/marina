// @ts-check
import eslintPluginAstro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default [
  {
    ignores: ['dist/', '.astro/', 'node_modules/'],
  },
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  // Règles d'accessibilité (fork maintenu de jsx-a11y, compatible ESLint 10).
  ...eslintPluginAstro.configs['jsx-a11y-strict'],
  {
    rules: {
      // role="list" volontaire : Safari/VoiceOver retire la sémantique de liste
      // quand list-style vaut none.
      'astro/jsx-a11y/no-redundant-roles': ['error', { ul: ['list'] }],
    },
  },
  {
    files: ['scripts/**/*.{js,mjs,ts}', '*.config.{js,mjs,ts}', 'tests/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
];
