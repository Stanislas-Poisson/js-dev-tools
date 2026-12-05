/**
 * Default ESLint configuration for @stanislas-poisson projects.
 */
import { includeIgnoreFile } from '@eslint/compat'
import pluginJs from '@eslint/js'
import pluginTypeScript from '@typescript-eslint/eslint-plugin'
import parserTypeScript from '@typescript-eslint/parser'
import eslintConfigPrettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'
import { existsSync } from 'node:fs'
import path from 'node:path'

const gitignorePath = path.resolve(process.cwd(), '.gitignore')
const gitignoreConfig = existsSync(gitignorePath)
  ? [includeIgnoreFile(gitignorePath)]
  : []

// Shared by `no-unused-vars` and `@typescript-eslint/no-unused-vars`
const unusedVarsOptions = {
  argsIgnorePattern: '^_',
  varsIgnorePattern: '^_',
  caughtErrorsIgnorePattern: '^_',
}

export default [
  ...gitignoreConfig,

  // Base JavaScript rules
  pluginJs.configs.recommended,

  // Vue flat config (sets up vue-eslint-parser as the Vue file parser)
  ...pluginVue.configs['flat/strongly-recommended'],

  // Base configuration for all files
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2025,
      },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    rules: {
      // No yoda conditions (ESLint default)
      yoda: ['error', 'never'],

      // Code quality
      'no-unused-vars': ['error', unusedVarsOptions],
      'no-unused-expressions': [
        'error',
        {
          allowShortCircuit: true,
          allowTernary: true,
          allowTaggedTemplates: true,
        },
      ],
      'no-console': [
        'warn',
        {
          allow: ['warn', 'error', 'info', 'debug'],
        },
      ],
      'no-debugger': 'error',

      // Best practices
      eqeqeq: [
        'error',
        'always',
        {
          null: 'ignore',
        },
      ],
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',

      // Import rules
      'sort-imports': [
        'error',
        {
          ignoreDeclarationSort: true,
          ignoreMemberSort: false,
          memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
        },
      ],

      // Vue specific rules (relaxed for flexibility)
      'vue/multi-word-component-names': 'off',
      'vue/require-default-prop': 'off',
      'vue/valid-template-root': 'off',
      'vue/no-v-html': 'warn',
      'vue/require-v-for-key': 'error',
      'vue/no-unused-components': 'warn',
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/attribute-hyphenation': ['error', 'always'],
      'vue/v-on-event-hyphenation': ['error', 'always'],
    },
  },

  // No yoda conditions in the templates: `yoda` only reads the script. A literal or `undefined` on the left of a
  // comparison is reported (no automatic fix: the operands are swapped by hand, and the operator reversed for < and >).
  {
    files: ['**/*.vue'],
    rules: {
      'vue/no-restricted-syntax': [
        'error',
        {
          selector:
            "BinaryExpression[operator=/^(===|!==|==|!=|<|>|<=|>=)$/]:matches([left.type='Literal'], [left.type='Identifier'][left.name='undefined'])",
          message:
            'No yoda comparison: put the variable on the left (the base sets `yoda: never`).',
        },
      ],
    },
  },

  // TypeScript parser for .ts / .tsx files
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: parserTypeScript,
      parserOptions: {
        projectService: true,
      },
    },
  },

  // TypeScript parser for .vue files
  // vue-eslint-parser (set by pluginVue above) must remain the primary parser.
  // TypeScript parser is passed as parserOptions.parser for <script> blocks only.
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: parserTypeScript,
        projectService: true,
        extraFileExtensions: ['.vue'],
      },
    },
  },

  // TypeScript rules for .ts / .tsx / .vue files
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.vue'],
    plugins: {
      '@typescript-eslint': pluginTypeScript,
    },
    rules: {
      'no-unused-vars': 'off',
      'no-undef': 'off',
      '@typescript-eslint/no-unused-vars': ['error', unusedVarsOptions],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': [
        'error',
        {
          // Boolean OR (e.g. combining two route-guard flags) is not the same
          // operation as null-coalescing: `??` only falls through on
          // null/undefined, so `false ?? true` stays `false` where
          // `false || true` correctly yields `true`. Forcing `??` here would
          // silently break any logic relying on an explicit `false`.
          ignorePrimitives: { boolean: true },
        },
      ],
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/no-non-null-assertion': 'warn',
    },
  },

  // Scripts and tools of the project: they run in Node.js, unlike the code of the package, which is made for the web
  {
    files: ['**/bin/**', '**/scripts/**', '**/tools/**'],
    languageOptions: {
      globals: globals.node,
    },
  },

  // Test files: they run in Node.js
  {
    files: ['**/*.test.{js,ts}', '**/*.spec.{js,ts}', '**/tests/**/*'],
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
    },
  },

  // Config files: they run in Node.js
  {
    files: ['**/*.config.{js,ts}', '**/.*rc.{js,ts}'],
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },

  // Ignore patterns
  {
    ignores: [
      'build/**',
      'coverage/**',
      'dist/**',
      // The documentation site (VitePress) has its own tools and is not part of the package.
      'docs/**',
      'node_modules/**',
      'public/**',
      'storybook-static/**',
      'vendor/**',
      '.nuxt/**',
      '.output/**',
      '**/*.min.js',
    ],
  },

  // Prettier: must come after the rules that format, to disable them
  eslintConfigPrettier,

  // After Prettier on purpose: it turns these off as "special" rules. They are about the reading of the code (a block
  // that always has its braces, a blank line before a return), not about the formatting that Prettier owns.
  {
    rules: {
      curly: ['error', 'all'],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
    },
  },
]
