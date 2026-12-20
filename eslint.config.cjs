const eslint = require('@eslint/js');
const tseslint = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const pluginImport = require('eslint-plugin-import');
const pluginA11y = require('eslint-plugin-react-native-a11y');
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

const rawTextImport = {
  name: 'react-native',
  importNames: ['Text', 'TextInput'],
  message:
    'Use ThemedText / ThemedTextInput from @/components — they apply Poppins and the font-scale cap (MAX_FONT_SIZE_MULTIPLIER).',
};

const iconLibraryImport = {
  name: '@expo/vector-icons',
  message: 'Use AppIcon from @/components. Type icon names with AppIconName.',
};

// `paths` matches the package root only; this covers '@expo/vector-icons/Ionicons' and the like.
const iconLibraryDeepImport = {
  group: ['@expo/vector-icons/*'],
  message: iconLibraryImport.message,
};

const mockImport = {
  group: ['@/mocks', '@/mocks/**', '**/mocks/*'],
  message:
    'Views and routes never import mock data. Use it in the ViewModel, data hook or slice (CLAUDE.md, "Mock data").',
};

const rawColourMessage =
  'No raw colours. Use useThemeColors().colors; add a token to src/constants/Colors.ts if none fits.';

/** @type {import('eslint').Linter.FlatConfig[]} */
module.exports = [
  // Base configuration
  {
    ignores: [
      'packages/',
      'scripts/*.mjs', // standalone Node scripts, outside the app's tsconfig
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
      'react-native-a11y': pluginA11y,
    },
    rules: {
      ...eslint.configs.recommended.rules,
      ...tseslint.configs.recommended.rules, // ✅ Apply recommended TypeScript rules
      // Accessibility gate. has-accessibility-hint is off: it wants a hint on every labelled element, and a hint is
      // optional extra context, not a WCAG requirement.
      ...pluginA11y.configs.all.rules,
      'react-native-a11y/has-accessibility-hint': 'off',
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
  // Design-system guards. Flat config REPLACES a rule's options when a later block sets the
  // same rule, so each file gets exactly one `no-restricted-imports` block: the general one
  // for .ts or .tsx, or the narrower one for the wrappers that must import the raw primitive.
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [rawTextImport, iconLibraryImport], patterns: [iconLibraryDeepImport] },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [rawTextImport, iconLibraryImport], patterns: [iconLibraryDeepImport, mockImport] },
      ],
    },
  },
  {
    files: ['src/components/ThemedText.tsx', 'src/components/ThemedTextInput.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: [iconLibraryImport], patterns: [iconLibraryDeepImport, mockImport] }],
    },
  },
  {
    files: ['src/components/AppIcon.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: [rawTextImport], patterns: [mockImport] }],
    },
  },
  // Tokens are defined in src/constants, so raw values are allowed there and nowhere else.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/constants/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXMemberExpression[object.name='Animated'][property.name=/^(Text|TextInput)$/]",
          message:
            'Animated.Text/TextInput bypass Poppins and the font-scale cap. Put ThemedText inside an Animated.View.',
        },
        {
          selector: "JSXAttribute[name.name='allowFontScaling'] Literal[value=false]",
          message:
            "allowFontScaling={false} ignores the device's text size, smaller sizes included. Remove it; maxFontSizeMultiplier already limits large sizes.",
        },
        {
          selector: 'Literal[value=/^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|hsl)a?\\(.*)$/i]',
          message: rawColourMessage,
        },
        {
          selector: 'TemplateElement[value.raw=/^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|hsl)a?\\(.*)$/i]',
          message: rawColourMessage,
        },
        // Named colours ('white'), only where the key or prop is a colour. 'transparent' is fine.
        {
          selector: 'Property[key.name=/color$/i] > Literal[value=/^(?!transparent$)[a-z]+$/i]',
          message: rawColourMessage,
        },
        {
          selector: 'JSXAttribute[name.name=/color$/i] > Literal[value=/^(?!transparent$)[a-z]+$/i]',
          message: rawColourMessage,
        },
        {
          selector: "Property:matches([key.name='fontWeight'], [key.value='fontWeight'])",
          message:
            'fontWeight is unreliable with static Poppins files. Use a ThemedText variant or Typography.fontFamily.*.',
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
