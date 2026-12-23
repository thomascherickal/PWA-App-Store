import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'coverage/', 'playwright-report/', 'test-results/', 'reports/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, ...globals.node, ...globals.serviceworker } },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
      complexity: ['error', 20],
      'max-lines': ['error', { max: 100 }],
    },
  },
  {
    files: ['src/**/*.js', 'sw.js'],
    rules: { 'no-restricted-properties': ['error', { property: 'innerHTML', message: 'Build elements with h() so catalog text cannot inject markup.' }] },
  },
];
