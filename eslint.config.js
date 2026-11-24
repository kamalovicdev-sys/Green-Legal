import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'dist-ssr', 'graphify-out', '.netlify']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^(?:[A-Z_]|m$)', argsIgnorePattern: '^_' }],
    },
  },
  {
    // Node muhitida ishlaydigan fayllar
    files: ['server/**', 'netlify/**', 'scripts/**', 'tests/**', 'vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Komponent bo'lmagan eksportlar normal holat
    files: ['src/entry-server.jsx', 'src/components/Toast.jsx', 'src/components/Header.jsx', 'src/pages/StaticPages.jsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
