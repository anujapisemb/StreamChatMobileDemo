const eslint = require('@eslint/js');
const tseslint = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const pluginImport = require('eslint-plugin-import');
const globals = require('globals');

/**
 * Clean global keys to remove leading/trailing whitespaces
 * e.g., fixes "AudioWorkletGlobalScope " to "AudioWorkletGlobalScope"
 */
const cleanGlobalKeys = (globalsObj) =>
  Object.entries(globalsObj).reduce((acc, [key, value]) => {
    acc[key.trim()] = value;
    return acc;
  }, {});

/** @type {import('eslint').Linter.FlatConfig[]} */
module.exports = [
  // Base configuration
  {
    ignores: [
      '**/node_modules/**',
      '**/build/**',
      '**/dist/**',
      '**/.expo/**',
      '**/coverage/**',
      '**/*.d.ts',
      'eslint.config.cjs',
      'babel.config.js',
      'commitlint.config.js',
      'jest.config.js',
    ],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,jsx,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tsParser, // ✅ Add TypeScript parser
      parserOptions: {
        ecmaFeatures: { jsx: true }, // ✅ Enables JSX support
        project: './tsconfig.json', // ✅ Ensures TypeScript rules are applied
      },
      globals: {
        ...cleanGlobalKeys(globals.browser),
        ...cleanGlobalKeys(globals.node),
        jest: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      import: pluginImport,
    },
    rules: {
      ...eslint.configs.recommended.rules,
      ...tseslint.configs.recommended.rules, // ✅ Apply recommended TypeScript rules
      'no-unused-vars': 'off', // ⛔ turn off base rule to avoid conflict
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'no-undef': 'off', // ✅ Avoids unnecessary no-undef errors
      'jest/no-disabled-tests': 0,
      'global-require': 0,
      'sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
      'import/order': [
        'error',
        {
          groups: [['external', 'builtin'], 'internal', ['sibling', 'parent'], 'index'],
          pathGroups: [
            {
              pattern: '@(react|react-native)',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '@/**',
              group: 'internal',
            },
          ],
          pathGroupsExcludedImportTypes: ['internal', 'react'],
          'newlines-between': 'never',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
      'no-control-regex': 0,
    },
  },
  // Font scaling guard: raw Text/TextInput skip Poppins and the OS font-scale cap
  // (Typography.maxFontSizeMultiplier). Only the wrappers below may render them.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ThemedText.tsx', 'src/components/ThemedTextInput.tsx', 'src/providers/ToastProvider.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text', 'TextInput'],
              message:
                'Use ThemedText / ThemedTextInput from @/components — they apply Poppins and the font-scale cap (Typography.maxFontSizeMultiplier).',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXMemberExpression[object.name='Animated'][property.name=/^(Text|TextInput)$/]",
          message:
            'Animated.Text/TextInput bypass the font-scale cap. Use ThemedText, or pass maxFontSizeMultiplier={Typography.maxFontSizeMultiplier} and add the file to the eslint ignore list.',
        },
      ],
    },
  },
  // Jest mock factories must use require() — jest.mock() is hoisted above ES imports.
  {
    files: ['jest.setup.ts', '__tests__/**'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
];
