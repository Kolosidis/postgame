import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist', 'public', 'test-results'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    plugins: { 'react-hooks': hooks },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    // The effects listed in eslint-suppressions.json leave values out on purpose; new ones fail.
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
  // `use` is a helper there, not the React hook.
  { files: ['src/content/more-openings.js'], rules: { 'react-hooks/rules-of-hooks': 'off' } },
  // vite.config.js puts the list of files in front of the service worker.
  { files: ['src/sw.js'], languageOptions: { globals: { ...globals.serviceworker, FILES: 'readonly' } } },
];
