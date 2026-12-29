// infra/ is still on ESLint 8 and sets ESLINT_USE_FLAT_CONFIG=false so that it
// doesn't pick this file up from the parent directory.
import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import prettierConfig from 'eslint-config-prettier/flat';
import prettierPlugin from 'eslint-plugin-prettier';

export default [
    js.configs.recommended,
    ...tsPlugin.configs['flat/recommended'],
    prettierConfig,
    {
        files: ['**/*.{ts,tsx}'],
        plugins: { prettier: prettierPlugin },
        rules: {
            'prettier/prettier': [
                'warn',
                {
                    semi: true,
                    singleQuote: true,
                    trailingComma: 'all',
                    tabWidth: 4,
                    printWidth: 80,
                },
            ],
        },
    },
];
